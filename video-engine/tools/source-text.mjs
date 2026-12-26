// usage: node tools/source-text.mjs <http(s) url> <search words or /regex/> [--max N]
// Prints passages of a web page or PDF exactly as the citation checker sees them, so excerpts can be copied word for word.
import { loadSource, normalise } from './lib/citations.mjs';
const [url, q] = process.argv.slice(2), mi = process.argv.indexOf('--max'), max = mi > 0 ? Number(process.argv[mi + 1]) : 6;
if (!/^https?:\/\//.test(url ?? '') || !q) { console.error('usage: node tools/source-text.mjs <http(s) url> "<search words>"'); process.exit(2); }
const r = await loadSource({ url }).catch((e) => ({ error: e.message })); if (r.error) { console.log('ERROR ' + r.error); process.exit(1); }
const pages = r.text.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').split('\f'); let n = 0;
const m = /^\/(.*)\/$/.exec(q), re = new RegExp(m ? m[1] : q.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\S]{0,40}?'), 'gi');
console.log(`${pages.length > 1 ? pages.length + ' pages' : 'web page'}, ${r.text.length} characters`);
for (const [i, p] of pages.entries()) { const t = normalise(p); let last = -1e9; for (const h of t.matchAll(re)) { if (h.index - last < 400) continue; last = h.index; console.log(`\n[${pages.length > 1 ? 'PDF page ' + (i + 1) : 'match'}] ...${t.slice(Math.max(0, h.index - 250), h.index + 450)}...`); if (++n >= max) process.exit(0); } }
if (!n) console.log('no match');
