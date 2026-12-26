// Records which video is live where, in data/uploads.json. Reads the uploader's own records (never its tokens); uploads nothing.
import fs from 'node:fs'; import path from 'node:path'; import { root, readJson, writeJson } from '../lib/run.mjs'; import { UPLOADS, uploads } from './status.mjs';
export function mergeRecords(rec, yt = {}, ig = {}) {
  for (const [k, e] of Object.entries(yt)) { const id = /(T\d{3,})\.mp4$/.exec(e.file ?? '')?.[1]; if (!id) continue; const v = (rec.videos[id] ??= {});
    if (e.status === 'completed' && e.videoId && !(v.youtube ??= []).some((x) => x.video_id === e.videoId)) { v.youtube.forEach((x) => { x.current = false; }); v.youtube.push({ video_id: e.videoId, via: 'youtube-uploader' }); }
    const m = ig[k]; if (m?.status === 'published' && m.mediaId && !(v.instagram ??= []).some((x) => x.media_id === m.mediaId)) v.instagram.push({ media_id: m.mediaId, via: 'youtube-uploader' }); }
  return rec;
}
export async function syncUploads() {
  const L = path.join(root, '../youtube-uploader/.local'), rd = (n) => (fs.existsSync(path.join(L, n)) ? readJson(path.join(L, n)) : {}), rec = mergeRecords(uploads(), rd('state.json'), rd('instagram-state.json')); rec.synced_at = new Date().toISOString();
  rec.videos = Object.fromEntries(Object.entries(rec.videos).sort()); writeJson(UPLOADS, rec); const n = (k) => Object.values(rec.videos).filter((v) => v[k]?.length).length; console.log(`Recorded: ${n('youtube')} episodes on YouTube, ${n('instagram')} on Instagram`);
}
