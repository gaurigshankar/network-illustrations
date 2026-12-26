import { readFile, stat, mkdir, rmdir } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { createHash } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { spawnSync } from 'node:child_process';
import type { Entry, Manifest } from './manifest.js';
import { save } from './state.js';

const graph = 'https://graph.facebook.com/v27.0/';
type Account = { id: string; username: string };
type Api = <T>(path: string, options?: RequestInit) => Promise<T>;
type Record = {
  status: 'creating' | 'uploading' | 'processing' | 'prepared' | 'publishing' | 'published' | 'failed' | 'uncertain' | 'expired';
  accountId: string;
  fingerprint: string;
  containerId?: string;
  mediaId?: string;
  error?: string;
};
type State = { [id: string]: Record };
type Quota = { data: { quota_usage: number; config: { quota_total: number; quota_duration: number } }[] };

function apiClient(token: string): Api {
  return async <T>(path: string, options: RequestInit = {}) => {
    const url = path.startsWith('https://') ? path : graph + path;
    if (!url.startsWith(graph) && !url.startsWith('https://rupload.facebook.com/ig-api-upload/')) throw new Error('Unexpected Meta endpoint');
    let response: Response;
    try {
      response = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(120000),
        headers: { Authorization: (url.startsWith(graph) ? 'Bearer ' : 'OAuth ') + token, ...options.headers } });
    } catch { throw new Error('Meta request interrupted; check container status before retrying.'); }
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.error) {
      const type = data.debug_info?.type;
      const detail = typeof type === 'string' && /^[a-zA-Z0-9_]+$/.test(type) ? `, upload error ${type}` : '';
      const retry = typeof data.debug_info?.retriable === 'boolean' ? `, retriable=${data.debug_info.retriable}` : '';
      throw new Error(`Meta API HTTP ${response.status}, error code ${Number(data.error?.code) || 'unknown'}, subcode ${Number(data.error?.error_subcode) || 'none'}${detail}${retry}`);
    }
    return data as T;
  };
}
async function tokenFrom(root: string) {
  const text = await readFile(resolve(root, '.env'), 'utf8');
  const token = text.match(/^\s*(?:export\s+)?INSTAGRAM_ACCESS_TOKEN\s*=\s*(.+)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
  if (!token) throw new Error('Save the Meta dashboard token as INSTAGRAM_ACCESS_TOKEN in .env.');
  return token;
}
async function account(api: Api) {
  const response = await api<{ data: Account[] }>('me/assigned_instagram_accounts?fields=id,username');
  if (response.data.length !== 1) throw new Error('Expected exactly one authorized Instagram account; configure a single-account token.');
  return response.data[0];
}
async function quota(api: Api, a: Account) {
  const result = await api<Quota>(`${a.id}/content_publishing_limit?fields=config,quota_usage`);
  const q = result.data[0];
  if (!q || !Number.isFinite(q.quota_usage) || !Number.isFinite(q.config?.quota_total)) throw new Error('Could not establish Instagram publishing quota.');
  return q;
}
export async function validateInstagram(manifest: Manifest) {
  if (manifest?.version !== 1 || !Array.isArray(manifest.entries)) throw new Error('Invalid manifest');
  const ids = new Set<string>();
  for (const e of manifest.entries) {
    if (!e || typeof e.id !== 'string' || !/^[\w-]{1,100}$/.test(e.id) || ids.has(e.id)) throw new Error('Invalid or duplicate entry ID');
    ids.add(e.id);
    if (!e.instagram) continue;
    const ig = e.instagram;
    if (typeof ig.ready !== 'boolean' || typeof ig.caption !== 'string' || [...ig.caption].length > 2200 ||
        typeof ig.shareToFeed !== 'boolean' || (ig.isAiGenerated != null && typeof ig.isAiGenerated !== 'boolean'))
      throw new Error(`Invalid Instagram metadata for ${e.id}`);
    if (!['.mp4','.mov'].includes(extname(e.instagram?.file ?? e.file).toLowerCase())) throw new Error(`Reels require MP4/MOV: ${e.id}`);
    const s = await stat(e.instagram?.file ?? e.file);
    if (!s.isFile() || !s.size || s.size > 300_000_000) throw new Error(`Invalid Reel file size: ${e.id}`);
    const probe = spawnSync('ffprobe', ['-v','error','-show_entries','format=duration:stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,sample_rate,channels,bit_rate,field_order','-of','json',e.instagram?.file ?? e.file], { encoding: 'utf8', timeout: 15000 });
    if (probe.status !== 0) throw new Error('ffprobe is required for Instagram video validation.');
    const info = JSON.parse(probe.stdout);
    const v = info.streams.find((s: {codec_type:string}) => s.codec_type === 'video');
    const a = info.streams.find((s: {codec_type:string}) => s.codec_type === 'audio');
    const [n,d] = String(v?.r_frame_rate).split('/').map(Number);
    const duration = Number(info.format.duration);
    if (!v || !['h264','hevc'].includes(v.codec_name) || v.width > 1920 || v.pix_fmt !== 'yuv420p' || !Number.isFinite(n/d) || n/d < 23 || n/d > 60 ||
        !Number.isFinite(duration) || duration < 3 || duration > 900 ||
        (a && (a.codec_name !== 'aac' || Number(a.sample_rate) > 48000 || a.channels > 2)))
      throw new Error(`Reel encoding or duration outside Meta specifications: ${e.id}`);
  }
}
function fingerprint(e: Entry, data: Buffer) {
  const ig = e.instagram!;
  return createHash('sha256').update(data).update(JSON.stringify({
    caption: ig.caption, shareToFeed: ig.shareToFeed, isAiGenerated: ig.isAiGenerated
  })).digest('hex');
}
async function confirm(message: string) {
  if (!process.stdin.isTTY) throw new Error('Use an interactive terminal for Instagram actions.');
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try { return await rl.question(message + ' Type YES to continue: ') === 'YES'; }
  finally { rl.close(); }
}
export async function prepare(api: Api, a: Account, e: Entry, state: State, persist: () => Promise<void>) {
  const data = await readFile(e.instagram?.file ?? e.file);
  const key = fingerprint(e, data);
  let record = state[e.id];
  if (record) {
    if (record.accountId !== a.id || record.fingerprint !== key) throw new Error('Existing Instagram record has different account or metadata; review before continuing.');
    if (record.status === 'published' || record.status === 'publishing' || record.status === 'uncertain' ||
        record.status === 'failed' || record.status === 'expired') return;
    if (!record.containerId) { record.status = 'uncertain'; await persist(); return; }
  } else {
    record = state[e.id] = { status: 'creating', accountId: a.id, fingerprint: key };
    await persist();
    const ig = e.instagram!;
    try {
      const body = { media_type: 'REELS', upload_type: 'resumable', caption: ig.caption, share_to_feed: ig.shareToFeed,
        ...(typeof ig.isAiGenerated === 'boolean' ? { is_ai_generated: ig.isAiGenerated } : {}) };
      const created = await api<{ id: string; uri?: string }>(`${a.id}/media`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      if (!/^\d+$/.test(created.id ?? '')) throw new Error('No valid media container ID returned.');
      record.containerId = created.id;
      record.status = 'uploading';
      await persist();
      const result = await api<{success?:boolean}>(`https://rupload.facebook.com/ig-api-upload/v27.0/${created.id}`, {
        method: 'POST', headers: { offset: '0', file_size: String(data.length), 'Content-Type': 'application/octet-stream' },
        body: new Uint8Array(data)
      });
      if (!result.success) throw new Error('Meta did not confirm media upload.');
      record.status = 'processing';
      await persist();
    } catch (error) {
      record.status = record.containerId ? 'uploading' : 'uncertain';
      record.error = error instanceof Error ? error.message : 'Instagram upload interrupted';
      await persist();
      throw error;
    }
  }
  await checkContainer(api, record, persist);
}
export async function checkContainer(api: Api, record: Record, persist: () => Promise<void>) {
  if (!record.containerId) return;
  const result = await api<{status_code:string}>(`${record.containerId}?fields=status_code`);
  const statuses: { [key: string]: Record['status'] } = { FINISHED: 'prepared', IN_PROGRESS: 'processing', ERROR: 'failed', EXPIRED: 'expired', PUBLISHED: 'published' };
  if (!statuses[result.status_code]) throw new Error('Unknown Instagram container state');
  record.status = statuses[result.status_code];
  if (record.status === 'prepared' || record.status === 'published') record.error = undefined;
  await persist();
}
export async function publish(api: Api, a: Account, e: Entry, record: Record, persist: () => Promise<void>) {
  if (record.accountId !== a.id || record.fingerprint !== fingerprint(e, await readFile(e.instagram?.file ?? e.file))) throw new Error('Instagram file or metadata changed since preparation.');
  if (record.status !== 'prepared') return;
  await checkContainer(api, record, persist);
  if (record.status !== 'prepared') return;
  const q = await quota(api, a);
  if (q.quota_usage >= q.config.quota_total) throw new Error('Instagram publishing limit reached.');
  record.status = 'publishing';
  await persist();
  try {
    const result = await api<{id:string;config_issue?:string}>(`${a.id}/media_publish`, {
      method:'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ creation_id: record.containerId })
    });
    if (!/^\d+$/.test(result.id ?? '')) throw new Error('No published media ID returned.');
    record.mediaId = result.id;
    record.status = 'published';
    record.error = result.config_issue ? 'Published with a configuration issue; review in Instagram.' : undefined;
    await persist();
  } catch (error) {
    record.status = 'uncertain';
    record.error = 'Uncertain publishing result; review Instagram and check container status.';
    await persist();
    throw error;
  }
}
export async function instagramCLI(command: string, path: string | undefined, dryRun: boolean, root: string) {
  const statePath = resolve(root,'.local/instagram-state.json');
  const lock = resolve(root,'.local/instagram-lock');
  if (command === 'instagram-auth') {
    const api = apiClient(await tokenFrom(root)), a = await account(api), q = await quota(api,a);
    console.log(`Authorized @${a.username} (${a.id}), quota ${q.quota_usage}/${q.config.quota_total}`); return;
  }
  if (!path) throw new Error('Specify manifest path.');
  const manifest = JSON.parse(await readFile(path,'utf8')) as Manifest;
  await validateInstagram(manifest);
  const readState = async (): Promise<State> => {
    try { return Object.assign(Object.create(null), JSON.parse(await readFile(statePath,'utf8'))); }
    catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return Object.create(null); throw error; }
  };
  const entries = manifest.entries.filter(e => e.instagram);
  const snapshot = await readState();
  for (const e of entries) console.log(`${e.id} | ${snapshot[e.id]?.status ?? 'pending'} | ${e.instagram!.ready ? 'ready' : 'held'} | ${e.title} | ${e.instagram?.file ?? e.file}${snapshot[e.id]?.mediaId ? ' | media ' + snapshot[e.id].mediaId : ''}`);
  if (dryRun) for (const e of entries.filter(e => e.instagram!.ready)) console.log(`${e.title}\n${e.instagram!.caption}\nShare to feed: ${e.instagram!.shareToFeed}; AI disclosure: ${e.instagram!.isAiGenerated ?? 'review'}`);
  if (dryRun || command === 'instagram-report' || command === 'instagram-validate') return;
  if (!['instagram-prepare','instagram-publish','instagram-check'].includes(command)) throw new Error('Unknown Instagram command');
  await mkdir(resolve(root,'.local'),{recursive:true,mode:0o700});
  await mkdir(lock,{mode:0o700}).catch(() => { throw new Error('Instagram lock exists; verify no process is running before removing it.'); });
  try {
    const state = await readState(), api = apiClient(await tokenFrom(root)), a = await account(api);
    const selected = entries.filter(e => e.instagram!.ready);
    if (command === 'instagram-check') {
      for (const e of entries) {
        const record = state[e.id];
        if (record?.containerId && record.accountId === a.id && record.status !== 'published') {
          await checkContainer(api,record,()=>save(statePath,state));
          console.log(`${e.id}: ${record.status}`);
        }
      }
      return;
    }
    const candidates = selected.filter(e => command === 'instagram-publish' ? state[e.id]?.status === 'prepared' :
      !state[e.id] || ['creating','uploading','processing','prepared'].includes(state[e.id].status));
    for (const e of candidates) console.log(`${e.title}\n${e.instagram!.caption}\nShare to feed: ${e.instagram!.shareToFeed}; AI disclosure: ${e.instagram!.isAiGenerated ?? 'review'}`);
    if (!candidates.length || !await confirm(`${command === 'instagram-publish' ? 'PUBLISH publicly' : 'Prepare unpublished containers for'} ${candidates.length} Reels on @${a.username}?`)) return;
    for (const e of candidates) {
      if (command === 'instagram-publish') await publish(api,a,e,state[e.id],()=>save(statePath,state));
      else await prepare(api,a,e,state,()=>save(statePath,state));
      console.log(`${e.id}: ${state[e.id]?.status}`);
    }
  } finally { await rmdir(lock); }
}
