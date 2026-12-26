import { parseArgs } from 'node:util';
import { readFile, writeFile, mkdir, rmdir, realpath } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { scan, validate, type Manifest } from './manifest.js';
import { authorize, manageScope, verifiedUploadScope } from './auth.js';
import { load, save, eligible, runBatch, UploadFailure } from './state.js';
import { uploadVideo } from './upload.js';
import { inspectComments, postComment } from './comments.js';
import { instagramCLI } from './instagram.js';
import { facebookCLI } from './facebook.js';
import { listPlaylists, resolvePlaylist, applySetup, type Playlist } from './setup.js';
import { readEnv, requiredEnv } from './env.js';
import type { OAuth2Client } from 'google-auth-library';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const local = resolve(root, '.local');
const stateFile = resolve(local, 'state.json');
const credentials = resolve(local, 'credentials.json');
const token = resolve(local, 'token.json');
const managementToken = resolve(local, 'management-token.json');
const lock = resolve(local, 'lock');
let stopped = false;
async function confirm(prompt: string) {
  if (!process.stdin.isTTY) throw new Error('Real actions require an interactive terminal.');
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try { return (await rl.question(prompt + ' Type YES to continue: ')) === 'YES'; }
  finally { rl.close(); }
}
async function main() {
  const { positionals: [command, arg, extra], values } = parseArgs({ allowPositionals: true, options: {
    'dry-run': { type: 'boolean' }, 'probe': { type: 'boolean' }, 'upload-pack': { type: 'boolean' }, delay: { type: 'string', default: '0' }
  } });
  const dryRunCommands = ['upload','setup','comments','validate','report','instagram-validate','instagram-report','instagram-prepare','instagram-publish','instagram-check','instagram-recover','facebook-validate','facebook-report','facebook-publish','facebook-schedule','facebook-check'];
  if (values['dry-run'] && !dryRunCommands.includes(command ?? '')) throw new Error('--dry-run is unsupported for this command.');
  if (command?.startsWith('facebook-')) { await facebookCLI(command, arg, !!values['dry-run'], root); return; }
  if (command?.startsWith('instagram-')) { await instagramCLI(command, arg, !!values['dry-run'], root); return; }
  if (command === 'generate') {
    if (!arg) throw new Error('Specify video directory.');
    const m = await scan(arg, values['upload-pack']);
    const output = resolve(extra ?? resolve(local, 'manifest.json'));
    await mkdir(dirname(output), { recursive: true, mode: 0o700 });
    await writeFile(output, JSON.stringify(m, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    console.log(`Generated ${m.entries.length} entries in ${output}`);
    for (const e of m.entries) if ([...e.title].length > 100) console.log(`Fix overlong title: ${e.file}`);
    return;
  }
  if (!['validate','upload','report','auth','auth-manage','playlists','setup','comments','reset','record'].includes(command ?? '')) {
    console.log('generate DIRECTORY [OUTPUT] [--upload-pack]\nvalidate MANIFEST [--probe]\nupload MANIFEST [--dry-run] [--delay SECONDS]\nreport MANIFEST\nauth\nauth-manage\nplaylists\nsetup MANIFEST [--dry-run]\ncomments MANIFEST [--dry-run]\nreset ENTRY_ID\nrecord ENTRY_ID VIDEO_ID\ninstagram-auth\ninstagram-validate MANIFEST\ninstagram-prepare MANIFEST [--dry-run]\ninstagram-check MANIFEST\ninstagram-recover MANIFEST\ninstagram-publish MANIFEST\ninstagram-report MANIFEST\nfacebook-auth\nfacebook-validate MANIFEST\nfacebook-publish MANIFEST [--dry-run]\nfacebook-schedule MANIFEST [--dry-run]\nfacebook-check MANIFEST\nfacebook-report MANIFEST');
    if (command && command !== 'help') process.exitCode = 1;
    return;
  }
  const state = await load(stateFile);
  let manifest: Manifest | undefined;
  if (['validate','upload','report','setup','comments'].includes(command)) {
    if (!arg) throw new Error('Specify a manifest path.');
    manifest = JSON.parse(await readFile(arg, 'utf8'));
    const result = await validate(manifest, values.probe, ['comments','report'].includes(command) ? 'none' : command === 'setup' ? 'thumbnail' : 'all');
    for (const line of [...result.info, ...result.warnings, ...result.errors]) console.log(line);
    if (result.errors.length) throw new Error(`Validation failed with ${result.errors.length} error(s).`);
    console.log('Manifest validated.');
    if (command === 'validate') return;
    if (command === 'comments' && values['dry-run']) {
      for (const e of manifest!.entries) if (e.ready && e.pinnedComment) console.log(`${e.title} | ${state[e.id]?.comment?.status ?? 'pending'}\n${e.pinnedComment}`);
      return;
    }
    for (const e of manifest!.entries) {
      const r = state[e.id];
      e.file = await realpath(e.file).catch(() => e.file);
      if (r && r.file !== e.file) throw new Error(`State path mismatch for ${e.id}; do not reuse entry IDs.`);
      const status = r?.status ?? 'pending';
      console.log(`${status} | ${e.ready ? 'ready' : 'held'} | ${e.id} | ${e.file} | ${e.title} | madeForKids=${e.madeForKids} | synthetic=${e.containsSyntheticMedia ?? 'review'} | ${e.privacyStatus}${e.playlist ? ' | playlist=' + e.playlist.title + ' (' + (r?.playlist ? 'assigned' : 'pending') + ')' : ''}${e.thumbnailFile ? ' | thumbnail=' + e.thumbnailFile + ' (' + (r?.thumbnail ? 'set' : 'pending') + ')' : ''}${r?.setupError ? ' | setup: ' + r.setupError : ''}${r?.videoId ? ' | https://studio.youtube.com/video/' + r.videoId + '/edit' : ''}${r?.error ? ' | ' + r.error : ''}`);
    }
    const counts = { completed: 0, failed: 0, uncertain: 0, pending: 0 };
    for (const e of manifest!.entries) {
      const status = state[e.id]?.status ?? 'pending';
      counts[status === 'uploading' ? 'uncertain' : status]++;
    }
    console.log(`Completed: ${counts.completed}, failed: ${counts.failed}, uncertain: ${counts.uncertain}, pending: ${counts.pending}`);
    if (command === 'report' || values['dry-run']) return;
  }
  await mkdir(local, { recursive: true, mode: 0o700 });
  try { await mkdir(lock, { mode: 0o700 }); }
  catch { throw new Error('Another action owns the local lock. If a crash left it behind, verify no process is running before removing .local/lock.'); }
  try {
    const current = await load(stateFile);
    const channelId = requiredEnv(await readEnv(root), 'YOUTUBE_CHANNEL_ID');
    if (!/^UC[\w-]{22}$/.test(channelId)) throw new Error('Configure a valid YOUTUBE_CHANNEL_ID.');
    const bindingFile = resolve(local, 'youtube-channel.json');
    let bound: string | undefined;
    try { bound = JSON.parse(await readFile(bindingFile, 'utf8')).channelId; }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
    if ((bound && bound !== channelId) || Object.values(current).some(r => r.channelId && r.channelId !== channelId))
      throw new Error('Local YouTube state belongs to a different channel. Use a separate workspace.');
    const connect = async (file: string, interactive: boolean, scope = verifiedUploadScope) => {
      const client = await authorize(credentials, file, interactive, scope, channelId);
      if (!bound) {
        const legacy = Object.values(current).filter(r => !r.channelId && r.videoId);
        for (let start = 0; start < legacy.length; start += 50) {
          const ids = legacy.slice(start, start + 50).map(r => r.videoId!);
          const response = await client.request<{items?: {id:string;snippet:{channelId:string}}[]}>({
            url:'https://www.googleapis.com/youtube/v3/videos',params:{part:'snippet',id:ids.join(',')},retry:false
          });
          const videos = new Map(response.data.items?.map(v => [v.id, v]));
          if (ids.some(id => videos.get(id)?.snippet.channelId !== channelId))
            throw new Error('Cannot verify ownership of legacy video records. Reconcile these records in Studio before binding the workspace.');
        }
        await save(bindingFile, { channelId });
        bound = channelId;
      }
      return client;
    };
    if (command === 'comments') {
      const manager = await connect(managementToken, false, manageScope);
      const candidates = await inspectComments(options => manager.request(options), manifest!.entries, current);
      const selected = candidates.filter(c=>!c.reason);
      for (const c of candidates) {
        console.log(`${c.entry.title} | ${c.reason ?? 'Will post'}\n${c.entry.pinnedComment}`);
        if (c.existing) c.record.comment={id:c.existing,status:c.record.comment?.status === 'posted' ? 'posted' : 'existing',text:c.entry.pinnedComment!.trim().replace(/\r\n/g, '\n')};
        else if (c.reason?.startsWith('Different channel comment')) c.record.comment={status:'conflict'};
        if (c.existing || !c.reason) c.record.channelId = channelId;
      }
      await save(stateFile,current);
      if (!selected.length || !await confirm(`Post ${selected.length} public comments on ${channelId}? Pinning remains manual in Studio.`)) return;
      for (const c of selected) {
        const id=await postComment(options=>manager.request(options),c.entry,c.record,c.channel,()=>save(stateFile,current));
        console.log(`Posted: https://www.youtube.com/watch?v=${c.record.videoId}&lc=${id}`);
      }
      return;
    }
    if (command === 'auth-manage') {
      if (!await confirm('Grant broader YouTube management permission (youtube.force-ssl) for playlist assignment and video processing checks?')) return;
      await connect(managementToken, true, manageScope);
      console.log('Management authorization saved separately.'); return;
    }
    if (command === 'playlists') {
      const manager = await connect(managementToken, false, manageScope);
      for (const p of await listPlaylists(options => manager.request(options))) console.log(`${p.id} | ${p.snippet.title}`);
      return;
    }
    if (command === 'auth') { await connect(token, true); console.log('Authorization saved.'); return; }
    if (command === 'reset' || command === 'record') {
      if (!arg || !current[arg]) throw new Error('Unknown state entry.');
      if (command === 'record' && (!extra || !/^[\w-]{11}$/.test(extra))) throw new Error('Specify the verified YouTube video ID.');
      const client = await connect(token, false);
      if (command === 'record') {
        if (Object.entries(current).some(([id, r]) => id !== arg && r.videoId === extra)) throw new Error('Video ID is already recorded for another entry.');
        const response = await client.request<{items?: {snippet:{channelId:string};status:{privacyStatus:string}}[]}>({
          url:'https://www.googleapis.com/youtube/v3/videos',params:{part:'snippet,status',id:extra},retry:false
        });
        const video = response.data.items?.[0];
        if (!video || video.snippet.channelId !== channelId || video.status.privacyStatus !== 'private') throw new Error('Recorded video must be private on the configured channel.');
      }
      if (!await confirm(command === 'reset' ? 'After checking Studio, allow this entry to upload again (duplicate risk, including completed entries)?' : 'Confirm you verified this is the matching PRIVATE video on the intended channel in Studio?')) return;
      if (command === 'reset') delete current[arg];
      else current[arg] = { file: current[arg].file, channelId, status: 'completed', videoId: extra };
      await save(stateFile, current); return;
    }
    const delay = Number(values.delay);
    if (!Number.isFinite(delay) || delay < 0 || delay > 86400) throw new Error('Delay must be 0–86400 seconds.');
    for (const e of manifest!.entries) {
      if (current[e.id] && current[e.id].file !== e.file) throw new Error('State path mismatch.');
      const canonical = command === 'setup' ? await realpath(e.file).catch(() => e.file) : await realpath(e.file);
      if (Object.entries(current).some(([id, r]) => id !== e.id && r.file === canonical)) throw new Error('Another entry ID already has state for this file.');
      e.file = canonical;
    }
    const selected = command === 'setup'
      ? manifest!.entries.filter(e => e.ready && current[e.id]?.status === 'completed' && (e.playlist || e.thumbnailFile))
      : eligible(manifest!.entries, current);
    // Preserve the source playlist sequence within each batch; existing playlist items are left in place.
    const groups = [...new Set(selected.map(e => e.playlist?.title ?? ''))];
    selected.sort((a, b) => groups.indexOf(a.playlist?.title ?? '') - groups.indexOf(b.playlist?.title ?? '') ||
      (a.playlist?.order ?? 0) - (b.playlist?.order ?? 0));
    for (const e of selected) console.log(`${command === 'setup' ? 'Will configure' : 'Will upload'}: ${e.id} | ${e.title} | ${e.playlist?.title ?? 'No playlist'} | ${e.thumbnailFile ?? 'No thumbnail'}`);
    if (!selected.length) { console.log('No eligible entries.'); return; }
    const needsSetup = selected.some(e => e.playlist || e.thumbnailFile);
    let manager: OAuth2Client | undefined;
    const destinations = new Map<string, Playlist | undefined>();
    if (needsSetup) {
      manager = await connect(managementToken, false, manageScope);
      const lists = selected.some(e => e.playlist) ? await listPlaylists(options => manager!.request(options)) : [];
      for (const e of selected) destinations.set(e.id, resolvePlaylist(e, lists));
    }
    const client = await connect(token, false);
    if (!await confirm(command === 'setup' ? 'Assign playlists and covers to these existing private videos on ' + channelId + '?' :
      `Upload ${selected.length} private videos and apply the listed playlists and covers on ${channelId}?`)) return;
    const stop = () => { stopped = true; console.log('Stopping after the current operation settles.'); };
    process.on('SIGINT', stop); process.on('SIGTERM', stop);
    try {
      if (command !== 'setup') await runBatch(selected, current, () => save(stateFile, current),
        e => uploadVideo(options => client.request(options), e), () => stopped, delay * 1000, channelId);
      if (manager) for (const e of selected) {
        if (stopped) break;
        if (!e.playlist && !e.thumbnailFile) continue;
        const record = current[e.id];
        if (record?.status !== 'completed') continue;
        try {
          const done = await applySetup(options => manager!.request(options), options => client.request(options),
            e, record, destinations.get(e.id), () => save(stateFile, current), channelId);
          record.channelId = channelId;
          record.setupError = done ? undefined : 'Thumbnail pending video processing; rerun setup.';
          console.log(`${e.id}: ${done ? 'Playlist/thumbnail setup complete' : record.setupError}`);
          await save(stateFile, current);
        } catch (error) {
          record.setupError = error instanceof Error && !('config' in error) ? error.message : 'YouTube setup request failed; verify access and retry setup.';
          await save(stateFile, current);
          throw new Error(record.setupError);
        }
      }
    } finally { process.off('SIGINT', stop); process.off('SIGTERM', stop); }
  } finally { await rmdir(lock); }
}
main().catch(error => {
  // API client errors may include credentials or resumable URLs. Only print controlled messages.
  console.error(error instanceof UploadFailure ? error.message : error instanceof Error && !('config' in error) ? error.message : 'Google API request failed. Check authorization and local configuration.');
  process.exitCode = 1;
});
