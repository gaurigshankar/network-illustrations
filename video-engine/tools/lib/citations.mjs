// Citation checker (P1-7): confirms each claim's excerpt really occurs in its source and the stored hash matches.
// Sources: repo-relative file path, or http(s) URL fetched once and cached in data/source-cache/ (RFC text URLs preferred).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { sha256 } from './hash.mjs'; import { root } from './run.mjs';
const unescapeJs = (s) => s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
export const normalise = (s) => unescapeJs(s).replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
export const rfcUrl = (title) => { const m = /RFC\s*(\d{1,5})/i.exec(title ?? ''); return m ? `https://www.rfc-editor.org/rfc/rfc${m[1]}.txt` : null; };
const cachePath = (url) => path.join(root, 'data/source-cache', crypto.createHash('sha256').update(url).digest('hex').slice(0, 16) + '.txt');
export async function loadSource(src, { offline = false, fetchImpl = fetch } = {}) {
  const url = src.url || rfcUrl(src.title); if (!url) return { error: 'no url or RFC number to retrieve' };
  if (!/^https?:/.test(url)) { const p = path.join(root, '..', url); return fs.existsSync(p) ? { text: fs.readFileSync(p, 'utf8'), url, origin: 'file' } : { error: `file not found: ${url}` }; }
  const cp = cachePath(url); fs.mkdirSync(path.dirname(cp), { recursive: true });
  if (fs.existsSync(cp)) return { text: fs.readFileSync(cp, 'utf8'), url, origin: 'cache' };
  if (offline) return { error: `not cached and offline: ${url}` };
  const res = await fetchImpl(url, { headers: { 'user-agent': 'video-engine-citation-check' } });
  if (!res.ok) return { error: `HTTP ${res.status} for ${url}` };
  const text = await res.text(); fs.writeFileSync(cp, text); return { text, url, origin: 'network' };
}
/** @returns [{id, result: 'verified'|'excerpt_missing'|'hash_mismatch'|'error', detail}] */
export async function checkCitations(research, opts = {}) {
  const out = [];
  for (const c of research.claims) {
    const r = await loadSource(c.source, opts);
    if (r.error) { out.push({ id: c.id, result: 'error', detail: r.error }); continue; }
    const hit = normalise(r.text).includes(normalise(c.source.excerpt));
    if (!hit) { out.push({ id: c.id, result: 'excerpt_missing', detail: `excerpt not found in ${r.url}` }); continue; }
    if (c.source.content_hash && c.source.content_hash !== sha256(r.text)) { out.push({ id: c.id, result: 'hash_mismatch', detail: `source changed since retrieval (${r.origin})` }); continue; }
    out.push({ id: c.id, result: 'verified', detail: `${r.origin}: ${r.url}` });
  }
  return out;
}
