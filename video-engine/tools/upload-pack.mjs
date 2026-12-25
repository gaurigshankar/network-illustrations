// Builds renders/upload-pack/: per-episode video, cover and copy-paste text, plus index.html with copy buttons and tick boxes.
// Never uploads. Only episodes with all three gates approved are included; --uploaded=T006,T008 skips ones already on the channel.
import fs from 'node:fs'; import path from 'node:path';
const skip = new Set((process.argv.find(a => a.startsWith('--uploaded='))?.slice(11) || '').split(',').filter(Boolean));
const out = 'renders/upload-pack'; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const order = []; const seen = new Set();
const add = id => { if (!seen.has(id)) { seen.add(id); order.push(id); } };
for (const v of rd('data/playlists/telecom-interview-basics.json').videos) add(v.id);
for (const e of fs.readdirSync('episodes').sort()) add(e.slice(0, 4));
const eps = Object.fromEntries(fs.readdirSync('episodes').map(e => [e.slice(0, 4), e]));
const strip = t => t.replace(/\s*\(\d+\/12[ab]?\)\s*$/, '');
const rows = [];
for (const id of order) {
  const e = eps[id]; if (!e || skip.has(id)) continue;
  let g, p; try { g = rd(`episodes/${e}/gates.json`); p = rd(`episodes/${e}/publish.json`); } catch { continue; }
  if (Object.values(g.gates).filter(x => x.status === 'approved').length !== 3) continue;
  const runs = fs.existsSync(`renders/${e}`) ? fs.readdirSync(`renders/${e}`).filter(r => fs.existsSync(`renders/${e}/${r}/final.mp4`)).sort() : [];
  if (!runs.length) { console.log('no render', id); continue; }
  const run = runs.at(-1), n = String(rows.length + 1).padStart(2, '0'), dir = `${out}/${n}-${id}`;
  fs.mkdirSync(dir);
  fs.copyFileSync(`renders/${e}/${run}/final.mp4`, `${dir}/${id}.mp4`);
  if (fs.existsSync(`renders/${e}/${run}/cover.png`)) fs.copyFileSync(`renders/${e}/${run}/cover.png`, `${dir}/${id}-cover.png`);
  const title = strip(p.titles[0]);
  const yt = p.descriptions.youtube.trim() + '\n\n' + p.hashtags.join(' ');
  const ig = p.descriptions.instagram.trim() + '\n\n' + p.hashtags.join(' ');
  const t = { title, description: yt, instagram: ig, pinned: p.pinned_comment };
  for (const [k, v] of Object.entries(t)) fs.writeFileSync(`${dir}/${k}.txt`, v + '\n');
  rows.push({ n, id, ...t, file: `${n}-${id}/${id}.mp4`, mb: (fs.statSync(`${dir}/${id}.mp4`).size / 1e6).toFixed(1), run });
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const box = (label, k, r) => `<div class=f><b>${label}</b><button onclick="cp(this)">Copy</button><pre>${esc(r[k])}</pre></div>`;
fs.writeFileSync(`${out}/index.html`, `<!doctype html><meta charset=utf-8><title>Hop by Bit upload pack</title>
<style>body{font:15px system-ui;max-width:900px;margin:20px auto;padding:0 12px}.v{border:1px solid #ccc;border-radius:8px;padding:12px;margin:14px 0}.v.done{opacity:.4}
pre{white-space:pre-wrap;background:#f4f4f4;padding:8px;margin:4px 0}button{margin-left:8px}h2{margin:0 0 6px}.f{margin:8px 0}</style>
<h1>Hop by Bit upload pack (${rows.length} videos)</h1>
<p>YouTube Studio: Create, Upload videos, pick the file. Paste title and description. <b>Audience: not made for kids. Altered content: Yes (synthetic voice).</b> Set the cover as thumbnail if offered. Tick the box when done (saved in this browser).</p>
${rows.map(r => `<div class=v id=v${r.id}><h2><input type=checkbox onchange="tk('${r.id}',this)"> ${r.n} · ${r.id} · ${esc(r.title)}</h2>
<div>File: <code>${r.file}</code> (${r.mb} MB)</div>${box('Title', 'title', r)}${box('YouTube description', 'description', r)}${box('Instagram caption', 'instagram', r)}${box('Pinned comment (post after upload)', 'pinned', r)}</div>`).join('\n')}
<script>function cp(b){navigator.clipboard.writeText(b.nextElementSibling.textContent);b.textContent='Copied';setTimeout(()=>b.textContent='Copy',900)}
function tk(id,c){localStorage['d'+id]=c.checked?1:'';document.getElementById('v'+id).classList.toggle('done',c.checked)}
document.querySelectorAll('.v').forEach(v=>{const id=v.id.slice(1);if(localStorage['d'+id]){v.classList.add('done');v.querySelector('input').checked=true}})</script>`);
console.log(rows.length, 'videos ->', out); console.log(rows.map(r => r.n + ' ' + r.id + ' ' + r.mb + 'MB').join('\n'));
