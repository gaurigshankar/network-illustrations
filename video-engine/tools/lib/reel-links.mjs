// Which Instagram Reel links to which. Instagram allows one linked Reel per Reel and its publishing API has no field for it, so the links are added by hand in the app.
// Order: the interview playlist on its own, then 3G chapters 1 to 6 as one chain. A video on hold is stepped over, so the chain never points at a Reel that is not there.
import fs from 'node:fs'; import path from 'node:path'; import { root, readJson } from './run.mjs';
export const CHAINS = [['3g-chapter-1', '3g-chapter-2', '3g-chapter-3', '3g-chapter-4', '3g-chapter-5', '3g-chapter-6'], ['telecom-interview-basics']];
const list = (f) => readJson(path.join(root, 'data/playlists', `${f}.json`));
export const playlists = () => CHAINS.flat().map((f) => ({ file: f, ...list(f) }));
export function reelLinks({ hold } = {}) {
  const lab = readJson(path.join(root, 'data/reel-labels.json')), skip = new Set(hold ?? Object.keys(lab.hold)), out = [];
  for (const chain of CHAINS) {
    const all = chain.flatMap((f) => { const p = list(f); return p.videos.map((v) => ({ id: v.id, playlist: p.title })); }).filter((v) => !skip.has(v.id));
    all.forEach((v, i) => { const n = all[i + 1]; if (n) out.push({ from: v.id, to: n.id, label: lab.labels[n.id], playlist: v.playlist, next_playlist: n.playlist === v.playlist ? null : n.playlist }); });
  }
  return { links: out, hold: lab.hold, max: lab.max_length };
}
