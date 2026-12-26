// Source tiers. Tier is decided here by code, never by the model that wants to use the source.
import fs from 'node:fs'; import path from 'node:path'; import { root } from './run.mjs';
const strip = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/[#?].*$/, '').replace(/\/$/, '').toLowerCase();
const hostOf = (u) => { try { return new URL(u).hostname.toLowerCase(); } catch { return ''; } };
export function loadPolicy(base = root) {
  const mp = path.join(base, 'data/sources/master-sources.json');
  return { domains: JSON.parse(fs.readFileSync(path.join(base, 'config/source-tiers.json'), 'utf8')), master: fs.existsSync(mp) ? JSON.parse(fs.readFileSync(mp, 'utf8')) : { sources: [] } };
}
/** @returns 1|2|3; an unknown site is 3 (leads only) */
export function tierOf(url, policy) {
  const hit = (policy.master.sources ?? []).find((s) => s.url && strip(s.url) === strip(url)); if (hit && [1, 2, 3].includes(Number(hit.tier))) return Number(hit.tier);
  const h = hostOf(url); for (const t of [1, 2, 3]) if (policy.domains[t].some((d) => h === d || h.endsWith('.' + d))) return t;
  return 3;
}
/** Problems with one claim under the author's rule: a fact needs a Tier 1 source. Missing cross-check is a note, not a failure. */
export function claimProblems(c, policy) {
  if (c.kind !== 'fact') return [];
  const t = tierOf(c.source.url ?? '', policy); return t === 1 ? [] : [`${c.id}: main source is Tier ${t} (${c.source.url}); an official Tier 1 source is required`];
}
/** ETSI publishes the 3GPP specifications, so the two count as one voice. */
const voice = (u) => { const h = hostOf(u).split('.').slice(-2).join('.'); return ['etsi.org', '3gpp.org'].includes(h) ? '3gpp' : ['rfc-editor.org', 'ietf.org'].includes(h) ? 'ietf' : hostOf(u).replace(/^www\./, ''); };
export const independentCheck = (c, policy) => (c.cross_checks ?? []).some((x) => tierOf(x.url ?? '', policy) <= 2 && voice(x.url) !== voice(c.source.url));
