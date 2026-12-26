import { readFile, stat, mkdir, rmdir } from 'node:fs/promises';
import { basename, dirname, extname, resolve, isAbsolute } from 'node:path';
import { createHash } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { readEnv, requiredEnv } from './env.js';
import { save } from './state.js';

const graph = 'https://graph.facebook.com/v27.0/';
const mimeTypes: Record<string,string> = { '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.bmp':'image/bmp', '.gif':'image/gif', '.tif':'image/tiff', '.tiff':'image/tiff' };

export interface FacebookPost {
  id: string;
  message: string;
  images: string[];
  ready: boolean;
  scheduledAt?: string;
}
export interface FacebookManifest { version: 1; posts: FacebookPost[] }
export interface FacebookRecord {
  pageId: string;
  fingerprint: string;
  status: 'preparing' | 'publishing' | 'published' | 'scheduled' | 'uncertain' | 'failed';
  photoIds: string[];
  postId?: string;
  scheduledAt?: string;
  permalink?: string;
  error?: string;
}
export type FacebookState = Record<string, FacebookRecord>;
type Api = <T>(path: string, options?: RequestInit) => Promise<T>;
type Page = { id: string; name: string };

export async function validateFacebook(input: unknown, folder: string, media = true): Promise<FacebookManifest> {
  const m = input as FacebookManifest;
  if (!m || m.version !== 1 || !Array.isArray(m.posts)) throw new Error('Expected Facebook manifest version 1 with a posts array.');
  const ids = new Set<string>();
  for (const post of m.posts) {
    if (!post || typeof post.id !== 'string' || !/^[\w-]{1,100}$/.test(post.id) || ids.has(post.id)) throw new Error('Invalid or duplicate Facebook post ID.');
    ids.add(post.id);
    if (Object.keys(post).some(k => !['id','message','images','ready','scheduledAt'].includes(k))) throw new Error(`Unknown Facebook field for ${post.id}.`);
    if (typeof post.message !== 'string' || !Array.isArray(post.images) || typeof post.ready !== 'boolean' || !post.message.trim())
      throw new Error(`Invalid Facebook message, images or ready setting: ${post.id}`);
    if (post.scheduledAt !== undefined && (typeof post.scheduledAt !== 'string' || !/(Z|[+-]\d{2}:\d{2})$/.test(post.scheduledAt) || !Number.isFinite(Date.parse(post.scheduledAt))))
      throw new Error(`Use an ISO-8601 time with a timezone for ${post.id}.`);
    const unique = new Set<string>();
    let totalBytes = 0;
    for (const image of post.images) {
      if (typeof image !== 'string' || !mimeTypes[extname(image).toLowerCase()]) throw new Error(`Unsupported image type for ${post.id}.`);
      const absolute = isAbsolute(image) ? image : resolve(folder,image);
      if (unique.has(absolute)) throw new Error(`Duplicate photo for ${post.id}.`);
      unique.add(absolute);
      if (media) {
        const s = await stat(absolute);
        if (!s.isFile() || !s.size || s.size > 10_000_000) throw new Error(`Image must be a local file up to 10 MB: ${image}`);
        totalBytes += s.size;
        if (totalBytes > 50_000_000) throw new Error('Combined photos must be at most 50 MB per post.');
      }
    }
    post.images = [...unique];
  }
  return m;
}

function apiClient(token: string): Api {
  return async <T>(path: string, options: RequestInit = {}) => {
    let response: Response;
    try {
      response = await fetch(graph + path, { ...options, redirect:'error', signal:AbortSignal.timeout(120000),
        headers:{Authorization:'Bearer '+token,...options.headers} });
    } catch { throw new Error('Facebook request interrupted; verify the Page before retrying.'); }
    const data = await response.json().catch(()=>({}));
    if (!response.ok || data.error) throw new Error(`Facebook API HTTP ${response.status}, code ${Number(data.error?.code)||'unknown'}, subcode ${Number(data.error?.error_subcode)||'none'}`);
    return data as T;
  };
}
async function connect(root:string) {
  const env = await readEnv(root);
  const token = requiredEnv(env, 'FACEBOOK_PAGE_ACCESS_TOKEN'), pageId = requiredEnv(env, 'FACEBOOK_PAGE_ID');
  if (!/^\d+$/.test(pageId)) throw new Error('Configure a numeric FACEBOOK_PAGE_ID in .env.');
  const api = apiClient(token);
  const page = await api<Page>('me?fields=id,name');
  if (page.id !== pageId || !page.name) throw new Error('Token does not identify the configured Facebook Page.');
  return {api,page};
}
function validateSchedule(post:FacebookPost, remainingPhotos = post.images.length) {
  const delay = Date.parse(post.scheduledAt ?? '')-Date.now();
  if (!Number.isFinite(delay) || delay < 10*60_000 + (remainingPhotos + 1)*120_000 || delay > 75*86400_000)
    throw new Error(`Scheduled time for ${post.id} must allow the 10-minute Meta minimum plus two minutes per remaining request, up to 75 days.`);
}

export async function submitFacebook(api:Api,page:Page,post:FacebookPost,state:FacebookState,persist:()=>Promise<void>,schedule:boolean) {
  if (state[post.id]) throw new Error('Post already has a local record; review before retrying.');
  if (schedule) validateSchedule(post);
  else if (post.scheduledAt) throw new Error('Use facebook-schedule for a post with scheduledAt.');
  const photos: Buffer[] = [];
  let total = 0;
  for (const file of post.images) {
    const data = await readFile(file);
    total += data.length;
    if (!data.length || data.length > 10_000_000 || total > 50_000_000) throw new Error('Photo payload exceeds local limits.');
    photos.push(data);
  }
  const instant = post.scheduledAt ? Math.floor(Date.parse(post.scheduledAt)/1000) : null;
  const fingerprintFor = (scheduledAt: string | number | null) => {
    const hash = createHash('sha256').update(JSON.stringify({message:post.message,scheduledAt}));
    for (const data of photos) hash.update(createHash('sha256').update(data).digest());
    return hash.digest('hex');
  };
  const fingerprint = fingerprintFor(instant);
  // Match records written by the previous release, including equivalent timestamps.
  if (Object.values(state).some(r=>r.pageId===page.id && (r.fingerprint===fingerprint ||
    (r.scheduledAt ? Math.floor(Date.parse(r.scheduledAt)/1000) : null) === instant &&
    r.fingerprint===fingerprintFor(r.scheduledAt??null))))
    throw new Error('An identical post is already recorded for this Page.');
  const record:FacebookRecord = state[post.id] = {pageId:page.id,fingerprint,status:'preparing',photoIds:[],...(schedule?{scheduledAt:post.scheduledAt}:{})};
  await persist();
  try {
    for (let i=0;i<photos.length;i++) {
      if (schedule) validateSchedule(post, photos.length-i);
      const form=new FormData();
      form.set('source',new Blob([new Uint8Array(photos[i])],{type:mimeTypes[extname(post.images[i]).toLowerCase()]}),basename(post.images[i]));
      form.set('published','false');
      if(schedule) form.set('temporary','true');
      const photo=await api<{id:string}>(`${page.id}/photos`,{method:'POST',body:form});
      if(!/^\d+$/.test(photo.id??'')) throw new Error('Facebook did not return a photo ID.');
      record.photoIds.push(photo.id);
      await persist();
    }
    if(schedule) validateSchedule(post, 0);
    const form=new URLSearchParams({message:post.message,published:schedule?'false':'true'});
    for(let i=0;i<record.photoIds.length;i++)form.set(`attached_media[${i}]`,JSON.stringify({media_fbid:record.photoIds[i]}));
    if(schedule){
      form.set('scheduled_publish_time',String(Math.floor(Date.parse(post.scheduledAt!)/1000)));
      form.set('unpublished_content_type','SCHEDULED');
    }
    record.status='publishing';
    await persist();
    const result=await api<{id:string}>(`${page.id}/feed`,{method:'POST',body:form});
    if(!/^\d+(?:_\d+)?$/.test(result.id??'')) throw new Error('Facebook did not return a post ID.');
    record.postId=result.id;
    record.status=schedule?'scheduled':'published';
    await persist();
  } catch(error) {
    if (!record.postId) record.status=record.status==='publishing'?'uncertain':'failed';
    record.error=error instanceof Error?error.message:'Facebook submission failed.';
    await persist();
    throw error;
  }
  return record;
}
async function loadState(path:string):Promise<FacebookState>{
  try {
    const data=JSON.parse(await readFile(path,'utf8'));
    if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Invalid Facebook state.');
    for(const record of Object.values(data) as FacebookRecord[]){
      if(!record||!['preparing','publishing','published','scheduled','uncertain','failed'].includes(record.status)||!Array.isArray(record.photoIds))throw new Error('Invalid Facebook state record.');
      if(record.status==='preparing'||record.status==='publishing')record.status='uncertain';
    }
    return Object.assign(Object.create(null),data);
  } catch(error) {
    if((error as NodeJS.ErrnoException).code==='ENOENT')return Object.create(null);
    throw error;
  }
}
async function confirm(message:string){
  if(!process.stdin.isTTY)throw new Error('Use an interactive terminal for Facebook actions.');
  const rl=createInterface({input:process.stdin,output:process.stdout});
  try{return await rl.question(message+' Type YES to continue: ')==='YES';}
  finally{rl.close();}
}

export async function facebookCLI(command:string,path:string|undefined,dryRun:boolean,root:string){
  if(command==='facebook-auth'){
    const {page}=await connect(root);
    console.log(`Authorized Facebook Page: ${page.name} (${page.id})`);
    return;
  }
  if(!['facebook-validate','facebook-report','facebook-publish','facebook-schedule','facebook-check'].includes(command))throw new Error('Unknown Facebook command.');
  if(!path)throw new Error('Specify a Facebook manifest.');
  const m=await validateFacebook(JSON.parse(await readFile(path,'utf8')),dirname(resolve(path)), !['facebook-report','facebook-check'].includes(command));
  const statePath=resolve(root,'.local/facebook-state.json'),lock=resolve(root,'.local/facebook-lock');
  const snapshot=await loadState(statePath);
  for(const post of m.posts){
    const r=snapshot[post.id];
    console.log(`${post.id} | ${post.ready?'ready':'held'} | ${r?.status??'pending'} | ${post.scheduledAt??'immediate'} | ${post.images.length} image(s)${r?.postId?' | '+(r.permalink??r.postId):''}${r?.error?' | '+r.error:''}`);
    if(dryRun){console.log(post.message);for(const image of post.images)console.log(image);}
  }
  console.log(`Validated ${m.posts.length} Facebook post(s); ${m.posts.filter(p=>p.ready&&!snapshot[p.id]).length} ready and pending.`);
  if(dryRun||command==='facebook-validate'||command==='facebook-report')return;
  await mkdir(resolve(root,'.local'),{recursive:true,mode:0o700});
  await mkdir(lock,{mode:0o700}).catch(()=>{throw new Error('Facebook lock exists; verify no process is running before removing it.');});
  try{
    const state=await loadState(statePath),{api,page}=await connect(root);
    if(command==='facebook-check'){
      for(const post of m.posts){
        const r=state[post.id];
        if(!r?.postId||r.pageId!==page.id)continue;
        const result=await api<{id:string;is_published?:boolean;permalink_url?:string}>(`${r.postId}?fields=id,is_published,permalink_url`);
        if(result.is_published===true)r.status='published';
        if(result.permalink_url)r.permalink=result.permalink_url;
        await save(statePath,state);
        console.log(`${post.id}: ${r.status} ${r.permalink??r.postId}`);
      }
      return;
    }
    const schedule=command==='facebook-schedule';
    const selected=m.posts.filter(p=>p.ready&&!state[p.id]&&Boolean(p.scheduledAt)===schedule);
    if(schedule)for(const p of selected)validateSchedule(p);
    for(const p of selected)console.log(`${p.id} | ${p.scheduledAt??'publish now'}\n${p.message}\n${p.images.join('\n')}`);
    console.log(`${selected.length} eligible posts. Existing records and other publication mode are held.`);
    if(!selected.length||!await confirm(`${schedule?'SCHEDULE':'PUBLISH PUBLICLY'} ${selected.length} posts as ${page.name} (${page.id})?`))return;
    let stopped=false;
    const stop=()=>{stopped=true;console.log('Stopping after the current Facebook post settles.');};
    process.on('SIGINT',stop);process.on('SIGTERM',stop);
    try{
      for(const p of selected){
        if(stopped)break;
        const r=await submitFacebook(api,page,p,state,()=>save(statePath,state),schedule);
        console.log(`${p.id}: ${r.status} ${r.postId}`);
      }
    }finally{process.off('SIGINT',stop);process.off('SIGTERM',stop);}
  }finally{await rmdir(lock);}
}
