import { readFile, stat, mkdir, rmdir, realpath } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { createReadStream } from 'node:fs';
import { readEnv, requiredEnv } from './env.js';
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
  publishAttempted?: boolean;
  publishedAt?: number;
  abandonedContainerIds?: string[];
};
type State = { [id: string]: Record };
type Quota = { data: { quota_usage: number; config: { quota_total: number; quota_duration: number } }[] };

export function instagramWaitMs(lastAttempt: number, now: number): number {
  if (!Number.isFinite(lastAttempt) || !Number.isFinite(now) || lastAttempt > now) throw new Error('Invalid Instagram pacing time.');
  return Math.max(0, lastAttempt + 300_000 - now);
}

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
  return requiredEnv(await readEnv(root), 'INSTAGRAM_ACCESS_TOKEN');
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
export async function validateInstagram(manifest: Manifest, media = true) {
  if (manifest?.version !== 1 || !Array.isArray(manifest.entries)) throw new Error('Invalid manifest');
  const ids = new Set<string>(), paths = new Set<string>();
  for (const e of manifest.entries) {
    if (!e || typeof e.id !== 'string' || !/^[\w-]{1,100}$/.test(e.id) || ids.has(e.id)) throw new Error('Invalid or duplicate entry ID');
    ids.add(e.id);
    if (!e.instagram) continue;
    const ig = e.instagram;
    if (typeof ig.ready !== 'boolean' || typeof ig.caption !== 'string' || [...ig.caption].length > 2200 ||
        typeof ig.shareToFeed !== 'boolean' || (ig.isAiGenerated != null && typeof ig.isAiGenerated !== 'boolean'))
      throw new Error(`Invalid Instagram metadata for ${e.id}`);
    const file = ig.file ?? e.file;
    if (typeof file !== 'string' || !['.mp4','.mov'].includes(extname(file).toLowerCase())) throw new Error(`Reels require MP4/MOV: ${e.id}`);
    if (!media) continue;
    const canonical = await realpath(file);
    if (paths.has(canonical)) throw new Error('Duplicate Reel file path: ' + e.id);
    paths.add(canonical);
    const s = await stat(canonical);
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
function metadataFingerprint(e: Entry, hash: ReturnType<typeof createHash>) {
  const ig = e.instagram!;
  return hash.update(JSON.stringify({
    caption: ig.caption, shareToFeed: ig.shareToFeed, isAiGenerated: ig.isAiGenerated
  })).digest('hex');
}
async function fingerprint(e: Entry) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(e.instagram?.file ?? e.file)) hash.update(chunk);
  return metadataFingerprint(e, hash);
}
function ensureUnique(state: State, a: Account, id: string, key: string) {
  if (Object.entries(state).some(([other, r]) => other !== id && r.accountId === a.id && r.fingerprint === key))
    throw new Error('Identical Reel already recorded for this account; review entry IDs.');
}
export async function preflightInstagram(entries: Entry[], state: State, a: Account) {
  const fingerprints = new Set<string>();
  for (const e of entries) {
    const key = await fingerprint(e);
    ensureUnique(state, a, e.id, key);
    if (fingerprints.has(key)) throw new Error('Duplicate Reels in selected batch.');
    fingerprints.add(key);
    const r = state[e.id];
    if (r && (r.accountId !== a.id || r.fingerprint !== key)) throw new Error('Existing Instagram record has different account or metadata.');
  }
}
async function confirm(message: string) {
  if (!process.stdin.isTTY) throw new Error('Use an interactive terminal for Instagram actions.');
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try { return await rl.question(message + ' Type YES to continue: ') === 'YES'; }
  finally { rl.close(); }
}
export async function prepare(api: Api, a: Account, e: Entry, state: State, persist: () => Promise<void>) {
  const key = await fingerprint(e);
  ensureUnique(state, a, e.id, key);
  let record = state[e.id];
  if (record) {
    if (record.accountId !== a.id || record.fingerprint !== key) throw new Error('Existing Instagram record has different account or metadata; review before continuing.');
    if (record.status === 'published' || record.status === 'publishing' || record.status === 'uncertain' ||
        record.status === 'failed' || record.status === 'expired') return;
    if (!record.containerId) { record.status = 'uncertain'; await persist(); throw new Error('Container creation is ambiguous; manually reconcile before retrying.'); }
    await checkContainer(api, record, persist);
    if (record.status === 'processing' && record.error) throw new Error('Interrupted Reel transfer; use instagram-recover after checking Instagram.');
    return;
  } else {
    record = state[e.id] = { status: 'creating', accountId: a.id, fingerprint: key, publishAttempted: false };
    await persist();
    const ig = e.instagram!;
    try {
      const data = await readFile(e.instagram?.file ?? e.file);
      if (!data.length || data.length > 300_000_000) throw new Error('Invalid Reel file size.');
      if (metadataFingerprint(e, createHash('sha256').update(data)) !== key) throw new Error('Reel changed during preparation.');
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
      record.error = undefined;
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
  if (!Object.hasOwn(statuses, result.status_code)) throw new Error('Unknown Instagram container state');
  const next = statuses[result.status_code];
  if (record.status === 'published') return;
  if (record.status === 'publishing' || record.publishAttempted || (record.status === 'uncertain' && record.containerId)) {
    record.publishAttempted = true;
    record.status = next === 'published' ? 'published' : 'uncertain';
  } else {
    if (record.status === 'uploading' && next === 'processing') {
      record.publishAttempted = false;
      record.error = 'Transfer interrupted or incomplete; check again or use instagram-recover.';
    }
    record.status = next;
  }
  if (record.status === 'prepared' || record.status === 'published') record.error = undefined;
  await persist();
}
export async function publish(api: Api, a: Account, e: Entry, record: Record, persist: () => Promise<void>) {
  if (record.accountId !== a.id || record.fingerprint !== await fingerprint(e)) throw new Error('Instagram file or metadata changed since preparation.');
  if (record.status !== 'prepared') return;
  await checkContainer(api, record, persist);
  if (record.status !== 'prepared') return;
  const q = await quota(api, a);
  if (q.quota_usage >= q.config.quota_total) throw new Error('Instagram publishing limit reached.');
  record.status = 'publishing';
  record.publishAttempted = true;
  await persist();
  try {
    const result = await api<{id:string;config_issue?:string}>(`${a.id}/media_publish`, {
      method:'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ creation_id: record.containerId })
    });
    if (!/^\d+$/.test(result.id ?? '')) throw new Error('No published media ID returned.');
    record.mediaId = result.id;
    record.status = 'published';
    record.publishedAt = Date.now();
    record.error = result.config_issue ? 'Published with a configuration issue; review in Instagram.' : undefined;
    await persist();
  } catch (error) {
    if (!record.mediaId) record.status = 'uncertain';
    record.error = 'Uncertain publishing result; review Instagram and check container status.';
    await persist();
    throw error;
  }
}
// Recovery abandons only a verified unpublished container. No undocumented offset endpoint is assumed.
export async function recoverInstagram(api: Api, a: Account, e: Entry, state: State, persist: () => Promise<void>) {
  const r = state[e.id];
  if (!r || r.accountId !== a.id || r.fingerprint !== await fingerprint(e)) throw new Error('Recovery requires matching account and Reel metadata.');
  ensureUnique(state, a, e.id, r.fingerprint);
  if (r.publishAttempted || ['published','publishing','uncertain'].includes(r.status) || !r.containerId)
    throw new Error('Cannot recreate a container with an ambiguous publication or creation result.');
  const old = r.containerId;
  const before = r.status;
  await checkContainer(api, r, persist);
  if (!['failed','expired'].includes(r.status) && !(r.status === 'processing' && (before === 'uploading' || r.publishAttempted === false && r.error)))
    throw new Error('Container is still usable or publication cannot be ruled out.');
  const abandoned = [...(r.abandonedContainerIds ?? []), old];
  // Preserve the old record until the replacement is durably recorded.
  delete state[e.id];
  await prepare(api, a, e, state, async () => {
    state[e.id].abandonedContainerIds = abandoned;
    await persist();
  });
}
export async function instagramCLI(command: string, path: string | undefined, dryRun: boolean, root: string) {
  const statePath = resolve(root,'.local/instagram-state.json');
  const lock = resolve(root,'.local/instagram-lock');
  if (command === 'instagram-auth') {
    const api = apiClient(await tokenFrom(root)), a = await account(api), q = await quota(api,a);
    console.log(`Authorized @${a.username} (${a.id}), quota ${q.quota_usage}/${q.config.quota_total}`); return;
  }
  if (!['instagram-validate','instagram-report','instagram-prepare','instagram-publish','instagram-check','instagram-recover'].includes(command)) throw new Error('Unknown Instagram command');
  if (!path) throw new Error('Specify manifest path.');
  const manifest = JSON.parse(await readFile(path,'utf8')) as Manifest;
  await validateInstagram(manifest, !['instagram-report','instagram-check'].includes(command));
  const readState = async (): Promise<State> => {
    try {
      const data = JSON.parse(await readFile(statePath,'utf8'));
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid Instagram state.');
      for (const r of Object.values(data) as Record[]) {
        if (!r || !['creating','uploading','processing','prepared','publishing','published','failed','uncertain','expired'].includes(r.status) ||
          typeof r.accountId !== 'string' || typeof r.fingerprint !== 'string') throw new Error('Invalid Instagram state record.');
      }
      return Object.assign(Object.create(null), data);
    }
    catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return Object.create(null); throw error; }
  };
  const entries = manifest.entries.filter(e => e.instagram);
  const snapshot = await readState();
  for (const e of entries) console.log(`${e.id} | ${snapshot[e.id]?.status ?? 'pending'} | ${e.instagram!.ready ? 'ready' : 'held'} | ${e.title} | ${e.instagram?.file ?? e.file}${snapshot[e.id]?.mediaId ? ' | media ' + snapshot[e.id].mediaId : ''}`);
  if (dryRun) for (const e of entries.filter(e => e.instagram!.ready)) console.log(`${e.title}\n${e.instagram!.caption}\nShare to feed: ${e.instagram!.shareToFeed}; AI disclosure: ${e.instagram!.isAiGenerated ?? 'review'}`);
  if (dryRun || command === 'instagram-report' || command === 'instagram-validate') return;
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
    if (command === 'instagram-publish' && Object.values(state).some(r => r.accountId === a.id && ['publishing','uncertain'].includes(r.status)))
      throw new Error('An Instagram publication is uncertain; reconcile it before publishing more Reels.');
    const candidates = selected.filter(e => command === 'instagram-recover' ? ['uploading','failed','expired'].includes(state[e.id]?.status) || (state[e.id]?.status === 'processing' && state[e.id]?.publishAttempted === false && !!state[e.id]?.error) : command === 'instagram-publish' ? state[e.id]?.status === 'prepared' :
      !state[e.id] || ['creating','uploading','processing','prepared'].includes(state[e.id].status));
    await preflightInstagram(candidates, state, a);
    for (const e of candidates) console.log(`${e.title}\n${e.instagram!.caption}\nShare to feed: ${e.instagram!.shareToFeed}; AI disclosure: ${e.instagram!.isAiGenerated ?? 'review'}`);
    if (!candidates.length || !await confirm(`${command === 'instagram-publish' ? 'PUBLISH publicly' : command === 'instagram-recover' ? 'Recreate verified unpublished containers for' : 'Prepare unpublished containers for'} ${candidates.length} Reels on @${a.username}?`)) return;
    for (const e of candidates) {
      if (command === 'instagram-recover') await recoverInstagram(api,a,e,state,()=>save(statePath,state));
      else if (command === 'instagram-publish') {
        const pacingPath = resolve(root,'.local/instagram-pacing.json');
        let pacing: { accountId: string; attemptedAt: number } | undefined;
        try { pacing = JSON.parse(await readFile(pacingPath,'utf8')); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
        if (pacing && (pacing.accountId !== a.id || !Number.isFinite(pacing.attemptedAt))) throw new Error('Invalid Instagram pacing state.');
        const lastPublished = Object.values(state).filter(r => r.accountId === a.id && r.publishedAt != null).map(r => r.publishedAt!);
        if (lastPublished.some(t => !Number.isFinite(t))) throw new Error('Invalid Instagram publication time.');
        const last = Math.max(pacing?.attemptedAt ?? 0, ...lastPublished);
        const wait = last ? instagramWaitMs(last, Date.now()) : 0;
        if (wait) { console.log(`Waiting ${Math.ceil(wait / 1000)} seconds before the next Reel.`); await new Promise(resolve => setTimeout(resolve, wait)); }
        await save(pacingPath,{accountId:a.id,attemptedAt:Date.now()});
        await publish(api,a,e,state[e.id],()=>save(statePath,state));
        if (state[e.id].status !== 'published') throw new Error('Reel was not published; stopping the batch.');
        await save(pacingPath,{accountId:a.id,attemptedAt:Date.now()});
      } else await prepare(api,a,e,state,()=>save(statePath,state));
      console.log(`${e.id}: ${state[e.id]?.status}`);
    }
  } finally { await rmdir(lock); }
}
