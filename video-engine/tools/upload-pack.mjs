// Builds a new dated folder in renders/upload-packs/ (older packs are kept: the uploader refers to their files): per-episode video, cover and copy-paste text, plus index.html with copy buttons and tick boxes.
// Never uploads. Only episodes with all three gates approved, whose approved video is unchanged, and which data/uploads.json does not list as uploaded (or marks for replacement). --uploaded=T006,T008 skips more.
import fs from 'node:fs'; import path from 'node:path'; import { finalVideo } from './lib/gates.mjs'; import { reelLinks } from './lib/reel-links.mjs';
const skip = new Set((process.argv.find(a => a.startsWith('--uploaded='))?.slice(11) || '').split(',').filter(Boolean));
const out = `renders/upload-packs/${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}`; fs.mkdirSync(out, { recursive: true });
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const uploaded = fs.existsSync('data/uploads.json') ? rd('data/uploads.json').videos : {};
const order = []; const seen = new Set();
const add = id => { if (!seen.has(id)) { seen.add(id); order.push(id); } };
const place = {};
for (const f of ['telecom-interview-basics', ...[1, 2, 3, 4, 5, 6].map(n => `3g-chapter-${n}`)]) { const p = rd(`data/playlists/${f}.json`); p.videos.forEach((v, i) => { add(v.id); place[v.id] = { playlist: p.title, after: p.videos[i - 1]?.id ?? null, position: i + 1 }; }); }
const { hold, links } = reelLinks(), link = Object.fromEntries(links.map(l => [l.from, l]));
for (const e of fs.readdirSync('episodes').sort()) add(e.slice(0, 4));
const eps = Object.fromEntries(fs.readdirSync('episodes').map(e => [e.slice(0, 4), e]));
const strip = t => t.replace(/\s*\(\d+\/12[ab]?\)\s*$/, '');
const rows = [];
for (const id of order) {
  const e = eps[id]; if (!e || skip.has(id)) continue;
  let g, p; try { g = rd(`episodes/${e}/gates.json`); p = rd(`episodes/${e}/publish.json`); } catch { continue; }
  if (Object.values(g.gates).filter(x => x.status === 'approved').length !== 3) continue;
  const up = uploaded[id]?.youtube ?? []; if (up.some((v) => v.current !== false && !v.replace)) continue;
  let fv; try { fv = finalVideo(`episodes/${e}`); } catch (x) { console.log('SKIPPED', id, x.message); continue; }
  if (g.gates.final_video.approved_video_sha256 && g.gates.final_video.approved_video_sha256 !== fv.sha) { console.log('SKIPPED', id, 'video changed after approval'); continue; }
  const run = fv.runId, n = String(rows.length + 1).padStart(2, '0'), dir = `${out}/${n}-${id}${hold[id] ? '-HOLD' : ''}`;
  fs.mkdirSync(dir);
  fs.copyFileSync(`renders/${e}/${run}/final.mp4`, `${dir}/${id}.mp4`);
  if (fs.existsSync(`renders/${e}/${run}/cover.png`)) fs.copyFileSync(`renders/${e}/${run}/cover.png`, `${dir}/${id}-cover.png`);
  const title = strip(p.titles[0]);
  const yt = p.descriptions.youtube.trim() + '\n\n' + p.hashtags.join(' ');
  const ig = p.descriptions.instagram.trim() + '\n\n' + p.hashtags.join(' ');
  const t = { title, description: yt, instagram: ig, pinned: p.pinned_comment };
  for (const [k, v] of Object.entries(t)) fs.writeFileSync(`${dir}/${k}.txt`, v + '\n');
  rows.push({ n, id, ...t, file: `${path.basename(dir)}/${id}.mp4`, hold: hold[id], place: place[id], link: link[id], mb: (fs.statSync(`${dir}/${id}.mp4`).size / 1e6).toFixed(1), run });
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const box = (label, k, r) => `<div class=f><b>${label}</b><button onclick="cp(this)">Copy</button><pre>${esc(r[k])}</pre></div>`;
fs.writeFileSync(`${out}/index.html`, `<!doctype html><meta charset=utf-8><title>Hop by Bit upload pack</title>
<style>body{font:15px system-ui;max-width:900px;margin:20px auto;padding:0 12px}.v{border:1px solid #ccc;border-radius:8px;padding:12px;margin:14px 0}.v.done{opacity:.4}
pre{white-space:pre-wrap;background:#f4f4f4;padding:8px;margin:4px 0}button{margin-left:8px}h2{margin:0 0 6px}.f{margin:8px 0}</style>
<h1>Hop by Bit upload pack (${rows.length} videos)</h1>
<p>YouTube Studio: Create, Upload videos, pick the file. Paste title and description. <b>Audience: not made for kids. Altered content: Yes (synthetic voice).</b> Set the cover as thumbnail if offered. Tick the box when done (saved in this browser).</p>
${rows.map(r => `<div class=v id=v${r.id}><h2><input type=checkbox onchange="tk('${r.id}',this)"> ${r.n} · ${r.id} · ${esc(r.title)}</h2>
${r.hold ? `<p><b>HOLD, do not upload yet.</b> ${esc(r.hold)}</p>` : ''}<div>File: <code>${r.file}</code> (${r.mb} MB)</div>${r.place ? `<div>Playlist: ${esc(r.place.playlist)}, place ${r.place.position}${r.place.after ? `, right after ${r.place.after}` : ''}</div>` : ''}${r.link ? `<div>Instagram: link this Reel to ${r.link.to}, label "${esc(r.link.label)}"</div>` : ''}${box('Title', 'title', r)}${box('YouTube description', 'description', r)}${box('Instagram caption', 'instagram', r)}${box('Pinned comment (post after upload)', 'pinned', r)}</div>`).join('\n')}
<script>function cp(b){navigator.clipboard.writeText(b.nextElementSibling.textContent);b.textContent='Copied';setTimeout(()=>b.textContent='Copy',900)}
function tk(id,c){localStorage['d'+id]=c.checked?1:'';document.getElementById('v'+id).classList.toggle('done',c.checked)}
document.querySelectorAll('.v').forEach(v=>{const id=v.id.slice(1);if(localStorage['d'+id]){v.classList.add('done');v.querySelector('input').checked=true}})</script>`);
console.log(rows.length, 'videos ->', out); console.log(rows.map(r => r.n + ' ' + r.id + ' ' + r.mb + 'MB').join('\n'));
