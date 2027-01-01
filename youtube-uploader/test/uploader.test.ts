import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scan, validate } from '../src/manifest.js';
import { instagramWaitMs } from '../src/instagram.js';

test('Instagram pacing enforces five minutes and rejects invalid clocks', () => {
  assert.equal(instagramWaitMs(1000, 1000), 300000);
  assert.equal(instagramWaitMs(1000, 301000), 0);
  assert.equal(instagramWaitMs(1000, 61000), 240000);
  assert.throws(() => instagramWaitMs(1001, 1000));
});
import { load, save, runBatch, eligible, UploadFailure, type State } from '../src/state.js';
import { uploadVideo } from '../src/upload.js';
import { Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

async function fixture() {
  const dir = await mkdtemp(join(tmpdir(), 'youtube-test-'));
  await writeFile(join(dir, 'example.mp4'), Buffer.alloc(4096));
  const manifest = await scan(dir);
  const entry = manifest.entries[0];
  entry.madeForKids = false;
  entry.ready = true;
  return { dir, manifest, entry };
}
test('scan is stable and validation requires explicit audience and private privacy', async () => {
  const { dir, manifest, entry } = await fixture();
  try {
    assert.equal((await scan(dir)).entries[0].id, entry.id);
    assert.equal((await scan(dir)).entries[0].ready, false);
    assert.deepEqual((await validate(manifest)).errors, []);
    entry.title = 'a'.repeat(101);
    entry.madeForKids = null;
    Object.assign(entry, { privacyStatus: 'public', publishAt: 'tomorrow' });
    assert.equal((await validate(manifest)).errors.length, 4);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
test('state skips completed and interrupted records, and failure stops the batch', async () => {
  const { dir, entry } = await fixture();
  try {
    const path = join(dir, 'state.json');
    const state: State = Object.create(null);
    await runBatch([entry], state, () => save(path, state), async () => 'abcdefghijk', () => false, 0);
    assert.equal(eligible([entry], await load(path)).length, 0);
    state[entry.id].status = 'uploading';
    await save(path, state);
    assert.equal((await load(path))[entry.id].status, 'uncertain');
    assert.equal(eligible([entry], await load(path)).length, 0);
    delete state[entry.id];
    await assert.rejects(runBatch([entry], state, () => save(path, state), async () => {
      throw new UploadFailure('quota', false);
    }, () => false, 0), /quota/);
    assert.equal((await load(path))[entry.id].status, 'failed');
  } finally { await rm(dir, { recursive: true, force: true }); }
});
test('mock resumable upload sends private metadata and returns the ID', async () => {
  const { dir, entry } = await fixture();
  try {
    let calls = 0;
    const id = await uploadVideo(async options => {
      calls++;
      if (calls === 1) {
        assert.equal(options.method, 'POST');
        assert.equal((options.data as {status:{privacyStatus:string}}).status.privacyStatus, 'private');
        assert.equal((options.data as {status:{selfDeclaredMadeForKids:boolean}}).status.selfDeclaredMadeForKids, false);
        return { status: 200, headers: new Headers({ location: 'https://www.googleapis.com/upload/session' }), data: {} };
      }
      assert.equal(options.method, 'PUT');
      await pipeline(options.data as NodeJS.ReadableStream, new Writable({write(_chunk, _encoding, done) { done(); }}));
      return { status: 201, headers: new Headers(), data: { id: 'abcdefghijk', status: { privacyStatus: 'private' } } };
    }, entry);
    assert.equal(id, 'abcdefghijk');
    assert.equal(calls, 2);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
test('quota stops at session creation without sending media', async () => {
  const { dir, entry } = await fixture();
  try {
    let calls = 0;
    await assert.rejects(uploadVideo(async () => {
      calls++;
      return { status: 403, headers: new Headers(), data: { error: { errors: [{ reason: 'quotaExceeded' }] } } };
    }, entry), /quotaExceeded/);
    assert.equal(calls, 1);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
test('interrupted transfer probes the same session and resumes at the confirmed offset', async () => {
  const { dir, entry } = await fixture();
  try {
    let calls = 0;
    const location = 'https://www.googleapis.com/upload/session';
    const result = await uploadVideo(async options => {
      calls++;
      if (calls === 1) return { status: 200, headers: new Headers({ location }), data: {} };
      assert.equal(options.url, location);
      if (calls === 2) {
        (options.data as NodeJS.ReadableStream & { destroy(): void }).destroy();
        throw new Error('network');
      }
      if (calls === 3) {
        assert.equal(new Headers(options.headers as Record<string, string>).get('content-range'), 'bytes */4096');
        return { status: 308, headers: new Headers({ range: 'bytes=0-1023' }), data: {} };
      }
      assert.equal(new Headers(options.headers as Record<string, string>).get('content-range'), 'bytes 1024-4095/4096');
      await pipeline(options.data as NodeJS.ReadableStream, new Writable({write(_chunk, _encoding, done) { done(); }}));
      return { status: 201, headers: new Headers(), data: { id: 'abcdefghijk', status: { privacyStatus: 'private' } } };
    }, entry);
    assert.equal(result, 'abcdefghijk');
    assert.equal(calls, 4);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('playlist setup matches exact IDs and checks existing membership before insert; thumbnail waits for processing', async () => {
  const { dir, entry } = await fixture();
  try {
    const { resolvePlaylist, applySetup } = await import('../src/setup.js');
    entry.playlist = { title: 'Series' };
    entry.thumbnailFile = join(dir, 'cover.png');
    await writeFile(entry.thumbnailFile, Buffer.from('mock image'));
    const playlist = { id: 'PLexample', snippet: { title: 'Series', channelId: 'channel' } };
    assert.equal(resolvePlaylist(entry, [playlist]), playlist);
    assert.throws(() => resolvePlaylist(entry, []), /existing playlist/);
    assert.throws(() => resolvePlaylist(entry, [playlist, { ...playlist, id: 'other' }]), /2 matches/);
    const record: import('../src/state.js').RecordState = { file: entry.file, status: 'completed', videoId: 'abcdefghijk' };
    let processed = false, inserts = 0, thumbnails = 0;
    const request: Parameters<typeof applySetup>[0] = async <T>(options: Parameters<import('google-auth-library').OAuth2Client['request']>[0]) => {
      if (String(options.url).endsWith('/videos')) return { data: { items: [{ snippet: { channelId: 'channel' }, status: { privacyStatus: 'private' }, processingDetails: { processingStatus: processed ? 'succeeded' : 'processing' } }] } as T };
      if (options.method === 'POST') { inserts++; return { data: { id: 'item' } as T }; }
      return { data: { items: inserts ? [{ id: 'item' }] : [] } as T };
    };
    const thumbnail: Parameters<typeof applySetup>[1] = async <T>() => { thumbnails++; return { data: {} as T }; };
    assert.equal(await applySetup(request, thumbnail, entry, record, playlist, async () => {}), false);
    assert.equal(inserts, 1);
    assert.equal(thumbnails, 0);
    processed = true;
    assert.equal(await applySetup(request, thumbnail, entry, record, playlist, async () => {}), true);
    assert.equal(inserts, 1);
    assert.equal(thumbnails, 1);
    await applySetup(request, thumbnail, entry, record, playlist, async () => {});
    assert.equal(thumbnails, 1);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('Instagram prepare uses direct upload and cannot publish; explicit publish checks quota and status', async () => {
  const { dir, entry } = await fixture();
  try {
    const { prepare, publish } = await import('../src/instagram.js');
    entry.instagram = { caption: 'Reviewed caption', ready: true, shareToFeed: true, isAiGenerated: false };
    const account = { id: '12345', username: 'example' };
    const calls: string[] = [];
    const state: Parameters<typeof prepare>[3] = {};
    const api: Parameters<typeof prepare>[0] = async <T>(path: string, options?: RequestInit) => {
      calls.push(path);
      if (path.endsWith('/media')) {
        assert.equal(JSON.parse(String(options?.body)).upload_type, 'resumable');
        return { id: '98765' } as T;
      }
      if (path.startsWith('https://rupload.facebook.com/')) return { success: true } as T;
      if (path.includes('status_code')) return { status_code: 'FINISHED' } as T;
      if (path.includes('content_publishing_limit')) return { data: [{ quota_usage: 0, config: { quota_total: 100 } }] } as T;
      if (path.endsWith('/media_publish')) return { id: '56789' } as T;
      throw new Error('Unexpected mock request');
    };
    await prepare(api, account, entry, state, async () => {});
    assert.equal(state[entry.id].status, 'prepared');
    assert.equal(calls.some(p => p.endsWith('/media_publish')), false);
    await publish(api, account, entry, state[entry.id], async () => {});
    assert.equal(state[entry.id].status, 'published');
    assert.ok(Number.isFinite(state[entry.id].publishedAt));
    assert.equal(state[entry.id].mediaId, '56789');
    await publish(api, account, entry, state[entry.id], async () => {});
    assert.equal(calls.filter(p => p.endsWith('/media_publish')).length, 1);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('comments only on public owned videos and existing channel comments are skipped', async () => {
  const {dir, entry} = await fixture();
  try {
    const {inspectComments,postComment} = await import('../src/comments.js');
    entry.pinnedComment='Source and context.';
    const state: State = {[entry.id]:{file:entry.file,status:'completed',videoId:'abcdefghijk'}};
    let publicVideo=true, existing=false, commentText=entry.pinnedComment, writes=0;
    const request: Parameters<typeof inspectComments>[0] = async <T>(options: Parameters<import('google-auth-library').OAuth2Client['request']>[0]) => {
      if(String(options.url).endsWith('/channels')) return {data:{items:[{id:'owned'}]} as T};
      if(String(options.url).endsWith('/videos')) return {data:{items:[{id:'abcdefghijk',snippet:{channelId:'owned'},status:{privacyStatus:publicVideo?'public':'private'}}]} as T};
      if(options.method==='POST'){
        writes++;
        return {data:{id:'thread',snippet:{topLevelComment:{id:'comment',snippet:{}}}} as T};
      }
      return {data:{items:existing?[{id:'thread',snippet:{topLevelComment:{id:'comment',snippet:{authorChannelId:{value:'owned'},textOriginal:commentText}}}}]:[]} as T};
    };
    assert.equal((await inspectComments(request,[entry],state))[0].reason,undefined);
    publicVideo=false;
    assert.match((await inspectComments(request,[entry],state))[0].reason!,/nonpublic/);
    publicVideo=true;existing=true;
    assert.equal((await inspectComments(request,[entry],state))[0].existing,'comment');
    commentText='Another discussion';
    const conflict=(await inspectComments(request,[entry],state))[0];
    assert.match(conflict.reason!,/Different channel comment/);
    assert.equal(conflict.existing,undefined);
    entry.ready=false;
    assert.deepEqual(await inspectComments(request,[entry],state),[]);
    await assert.rejects(postComment(request,entry,state[entry.id],'owned',async()=>{}),/not eligible/);
    entry.ready=true;
    existing=false;
    await postComment(request,entry,state[entry.id],'owned',async()=>{});
    assert.equal(writes,1);
    assert.equal(state[entry.id].comment?.id,'comment');
    await assert.rejects(postComment(request,entry,state[entry.id],'owned',async()=>{}),/not eligible/);
    assert.equal(writes,1);
  } finally {await rm(dir,{recursive:true,force:true});}
});

test('Facebook queue validates local images and submits one reviewed photo post with staged attachments', async () => {
  const {dir} = await fixture();
  try {
    const {validateFacebook,submitFacebook}=await import('../src/facebook.js');
    await writeFile(join(dir,'cover.png'),Buffer.from('mock PNG'));
    const manifest=await validateFacebook({version:1,posts:[{id:'fb1',message:'Reviewed lesson',images:['cover.png'],ready:true}]},dir);
    const post=manifest.posts[0],state:import('../src/facebook.js').FacebookState={};
    assert.equal(post.images[0],join(dir,'cover.png'));
    const calls:string[]=[];
    const api:Parameters<typeof submitFacebook>[0]=async <T>(path:string,opts?:RequestInit)=>{
      calls.push(path);
      if(path.endsWith('/photos')){
        const form=opts?.body as FormData;
        assert.equal(form.get('published'),'false');
        assert.ok(form.get('source') instanceof Blob);
        return {id:'12345'} as T;
      }
      const form=opts?.body as URLSearchParams;
      assert.equal(form.get('published'),'true');
      assert.equal(form.get('message'),'Reviewed lesson');
      assert.deepEqual(JSON.parse(form.get('attached_media[0]')!),{media_fbid:'12345'});
      return {id:'10_20'} as T;
    };
    await submitFacebook(api,{id:'10',name:'Test Page'},post,state,async()=>{},false);
    assert.equal(state.fb1.status,'published');
    assert.equal(state.fb1.postId,'10_20');
    await assert.rejects(submitFacebook(api,{id:'10',name:'Test Page'},post,state,async()=>{},false),/already/);
    assert.deepEqual(calls,['10/photos','10/feed']);
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('Facebook scheduling explicitly sets Meta schedule parameters and preserves an uncertain publish', async () => {
  const {submitFacebook}=await import('../src/facebook.js');
  const post={id:'scheduled',message:'Scheduled lesson',images:[],ready:true,scheduledAt:new Date(Date.now()+3600000).toISOString()};
  const state:import('../src/facebook.js').FacebookState={};
  const api:Parameters<typeof submitFacebook>[0]=async <T>(path:string,opts?:RequestInit)=>{
    assert.equal(path,'10/feed');
    const form=opts?.body as URLSearchParams;
    assert.equal(form.get('published'),'false');
    assert.equal(form.get('unpublished_content_type'),'SCHEDULED');
    assert.equal(form.get('scheduled_publish_time'),String(Math.floor(Date.parse(post.scheduledAt)/1000)));
    return {id:'10_21'} as T;
  };
  await submitFacebook(api,{id:'10',name:'Test Page'},post,state,async()=>{},true);
  assert.equal(state.scheduled.status,'scheduled');
  await assert.rejects(submitFacebook(async()=>{throw new Error('connection lost');},{id:'10',name:'Test Page'},
    {id:'uncertain',message:'Another lesson',images:[],ready:true},state,async()=>{},false),/connection lost/);
  assert.equal(state.uncertain.status,'uncertain');
});

test('dotenv parser isolates empty and quoted credentials', async () => {
  const {dir} = await fixture();
  try {
    const {readEnv,requiredEnv} = await import('../src/env.js');
    await writeFile(join(dir,'.env'),'INSTAGRAM_ACCESS_TOKEN=\r\n# comment\r\nFACEBOOK_PAGE_ACCESS_TOKEN="fake#value"\r\nFACEBOOK_PAGE_ID=123 # comment\r\n');
    const env=await readEnv(dir);
    assert.throws(()=>requiredEnv(env,'INSTAGRAM_ACCESS_TOKEN'),/Configure INSTAGRAM/);
    assert.equal(requiredEnv(env,'FACEBOOK_PAGE_ACCESS_TOKEN'),'fake#value');
    assert.equal(requiredEnv(env,'FACEBOOK_PAGE_ID'),'123');
  } finally { await rm(dir,{recursive:true,force:true}); }
});

test('YouTube grants require exact scopes and a single matching destination', async () => {
  const {verifyChannel,sameScopes,uploadScope,readonlyScope,verifiedUploadScope}=await import('../src/auth.js');
  assert.equal(sameScopes(readonlyScope+' '+uploadScope,verifiedUploadScope),true);
  assert.equal(sameScopes(uploadScope,verifiedUploadScope),false);
  const request:Parameters<typeof verifyChannel>[0]=async <T>()=>({data:{items:[{id:'owned',snippet:{title:'Example'}}]} as T});
  await verifyChannel(request,'owned');
  await assert.rejects(verifyChannel(request,'different'),/configured channel/);
});

test('Instagram rejects duplicates and recovers an interrupted unpublished transfer', async () => {
  const {dir,entry}=await fixture();
  try {
    const {prepare,preflightInstagram,recoverInstagram,publish,checkContainer}=await import('../src/instagram.js');
    entry.instagram={caption:'Caption',ready:true,shareToFeed:true};
    const a={id:'123',username:'example'},state:Parameters<typeof prepare>[3]={};
    const duplicate={...entry,id:'other'};
    await assert.rejects(preflightInstagram([entry,duplicate],state,a),/Duplicate Reels/);
    let creates=0, transfers=0, publications=0, status='IN_PROGRESS';
    const api:Parameters<typeof prepare>[0]=async <T>(path:string)=>{
      if (path.endsWith('/media')) return {id:String(++creates)} as T;
      if (path.startsWith('https://rupload')) {
        if (++transfers===1) throw new Error('lost transfer');
        status='FINISHED';
        return {success:true} as T;
      }
      if (path.includes('status_code')) return {status_code:status} as T;
      if (path.includes('content_publishing_limit')) return {data:[{quota_usage:0,config:{quota_total:100}}]} as T;
      if (path.endsWith('/media_publish')) { publications++; throw new Error('lost publication'); }
      throw new Error('Unexpected request');
    };
    await assert.rejects(prepare(api,a,entry,state,async()=>{}),/lost transfer/);
    await assert.rejects(prepare(api,a,duplicate,state,async()=>{}),/Identical Reel/);
    await assert.rejects(prepare(api,a,entry,state,async()=>{}),/instagram-recover/);
    await recoverInstagram(api,a,entry,state,async()=>{});
    assert.equal(creates,2);
    assert.deepEqual(state[entry.id].abandonedContainerIds,['1']);
    assert.equal(state[entry.id].status,'prepared');
    await assert.rejects(publish(api,a,entry,state[entry.id],async()=>{}),/lost publication/);
    await checkContainer(api,state[entry.id],async()=>{});
    assert.equal(state[entry.id].status,'uncertain');
    await assert.rejects(recoverInstagram(api,a,entry,state,async()=>{}),/ambiguous/);
    assert.equal(publications,1);
  } finally { await rm(dir,{recursive:true,force:true}); }
});

test('Facebook detects equivalent scheduled times and holds incomplete staging', async () => {
  const {dir}=await fixture();
  try {
    const {submitFacebook,validateFacebook}=await import('../src/facebook.js');
    const page={id:'10',name:'Page'};
    const state:import('../src/facebook.js').FacebookState={};
    const instant=new Date(Date.now()+3600000).toISOString();
    const post={id:'first',message:'Same post',images:[],ready:true,scheduledAt:instant};
    const api:Parameters<typeof submitFacebook>[0]=async <T>()=>({id:'10_20'} as T);
    await submitFacebook(api,page,post,state,async()=>{},true);
    await assert.rejects(submitFacebook(api,page,{...post,id:'second',scheduledAt:instant.replace('Z','+00:00')},state,async()=>{},true),/identical/);
    const legacyHash=(await import('node:crypto')).createHash('sha256').update(JSON.stringify({message:post.message,scheduledAt:instant})).digest('hex');
    state.first.fingerprint=legacyHash;
    await assert.rejects(submitFacebook(api,page,{...post,id:'third',scheduledAt:instant.replace('Z','+00:00')},state,async()=>{},true),/identical/);
    const image=join(dir,'cover.png');
    await writeFile(image,'image');
    const failed={id:'failed',message:'Other post',images:[image],ready:true};
    await assert.rejects(submitFacebook(async()=>{throw new Error('lost photo');},page,failed,state,async()=>{},false),/lost photo/);
    assert.equal(state.failed.status,'failed');
    await assert.rejects(submitFacebook(api,page,failed,state,async()=>{},false),/already/);
    await assert.rejects(submitFacebook(api,page,{...post,id:'tooSoon',scheduledAt:new Date(Date.now()+11*60000).toISOString()},state,async()=>{},true),/remaining request/);
    await rm(image);
    await validateFacebook({version:1,posts:[failed]},dir,false);
    await assert.rejects(validateFacebook({version:1,posts:[failed]},dir),/ENOENT/);
  } finally { await rm(dir,{recursive:true,force:true}); }
});

test('nested upload packs find playlist definitions in the project ancestor', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'youtube-pack-'));
  try {
    const defs = join(dir, 'data/playlists');
    const pack = join(dir, 'renders/upload-packs/2026-12-29/01-T099');
    await mkdir(defs, {recursive:true}); await mkdir(pack, {recursive:true});
    await writeFile(join(defs, 'chapter.json'), JSON.stringify({title:'Chapter',videos:[{id:'T099',position:5}]}));
    await writeFile(join(pack,'T099.mp4'), Buffer.alloc(8));
    for (const f of ['title','description','pinned','instagram']) await writeFile(join(pack,f+'.txt'), f);
    const entry = (await scan(join(dir, 'renders/upload-packs/2026-12-29'), true)).entries[0];
    assert.deepEqual(entry.playlist, {title:'Chapter',order:5});
    assert.equal(entry.ready, false); assert.equal(entry.instagram?.ready, false);
  } finally { await rm(dir, {recursive:true,force:true}); }
});
