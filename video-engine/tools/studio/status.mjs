// One view of every episode, from files only.
import fs from 'node:fs'; import path from 'node:path'; import { root, readJson, latestFinal } from '../lib/run.mjs'; import { workDir } from './make.mjs';
export const UPLOADS = path.join(root, 'data/uploads.json'); export const uploads = () => (fs.existsSync(UPLOADS) ? readJson(UPLOADS) : { schema_version: 1, videos: {} });
export function statusAll() {
  const up = uploads().videos, eps = fs.readdirSync(path.join(root, 'episodes')).filter((d) => /^T\d+-/.test(d)).sort(), seen = new Set();
  const rows = eps.map((d) => { const id = d.split('-')[0], dir = path.join(root, 'episodes', d), gp = path.join(dir, 'gates.json'), g = fs.existsSync(gp) ? readJson(gp).gates : {}, m = latestFinal(dir), wp = path.join(workDir(id), 'status.json'), w = fs.existsSync(wp) ? readJson(wp) : null; seen.add(id);
    const ok = ['script', 'storyboard', 'final_video'].every((k) => g[k]?.status === 'approved'), f = g.final_video ?? {}, stale = ok && f.approved_video_sha256 && m?.output.sha256 !== f.approved_video_sha256, yt = up[id]?.youtube ?? [];
    const state = yt.some((v) => v.current !== false) && (ok || !yt.some((v) => v.replace)) ? 'uploaded' : stale ? 'video changed after approval' : ok ? 'approved, not uploaded' : w?.state && w.state !== 'ready for review' ? w.state : m ? 'waiting for your review' : 'not built';
    return { id, dir: d, title: fs.existsSync(path.join(dir, 'publish.json')) ? readJson(path.join(dir, 'publish.json')).titles[0] : d, state, reason: w?.reason, replace: yt.some((v) => v.replace), studio: !!w && fs.existsSync(path.join(dir, 'factcheck.json')) }; });
  const S = path.join(root, 'renders/studio'); if (fs.existsSync(S)) for (const id of fs.readdirSync(S)) if (!seen.has(id) && fs.existsSync(path.join(S, id, 'status.json'))) { const w = readJson(path.join(S, id, 'status.json')); rows.push({ id, title: w.episode, state: w.state, reason: w.reason }); }
  return rows;
}
export function printStatus() {
  const rows = statusAll(), by = {}; for (const r of rows) (by[r.state] ??= []).push(r); for (const [k, v] of Object.entries(by)) { console.log(`\n${k.toUpperCase()} (${v.length})`); if (k === 'uploaded') console.log('  ' + v.map((r) => r.id).join(' ')); else for (const r of v) console.log(`  ${r.id}  ${r.title}${r.reason && !/waiting|approved/.test(k) ? `\n        ${r.reason.slice(0, 300)}` : ''}`); }
  const rep = rows.filter((r) => r.replace); if (rep.length) console.log(`\nREPLACE ON YOUTUBE (an old version is public; reasons in data/uploads.json): ${rep.map((r) => r.id).join(' ')}`);
}
