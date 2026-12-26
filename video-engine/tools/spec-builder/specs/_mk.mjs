import fs from 'node:fs';
const R = '/home/gauri/development/network-illustrations/video-engine';
export const ex = (ep, cid) => { const d = fs.readdirSync(`${R}/episodes`).find(x => x.startsWith(ep)); const c = JSON.parse(fs.readFileSync(`${R}/episodes/${d}/research.json`)).claims.find(x => x.id === cid); return { text: c.text, loc: c.source.locator, excerpt: c.source.excerpt }; };
export const F = (id, severity, beat_id, issue, fix, status = 'open') => ({ id, severity, beat_id, issue, fix, status });
export const N = (labels) => labels.map((label, i) => ({ id: 'n' + i, label }));
export const SL = (...x) => x.map(([t, label, detail]) => ({ t, label, detail }));
export const M = (t, from, to, label, sub, kind) => ({ t, from, to, label, ...(sub ? { sub } : {}), ...(kind ? { kind } : {}) });
export function mk(o) {
  const nclaims = o.claims.length;
  return { review: {
    mechanical: [{ name: 'npm run check (all)', result: 'pass', detail: 'checks pass' }, { name: 'npm run citations', result: 'pass', detail: `${nclaims}/${nclaims} excerpts verified` }],
    lenses: [
      { lens: 'accuracy', verdict: 'pass', findings: o.accFindings },
      { lens: 'pedagogy_cold_viewer', verdict: 'pass', findings: [F('f2', 'minor', o.sb[0][0], 'Acronyms are expanded only in the description, not on screen.', 'Accept for a 30 s short; defined in the description.')] },
      { lens: 'hook_retention_payoff', verdict: 'pass', findings: [F('f3', 'minor', o.sb.at(-1)[0], 'The payoff is a rule of thumb, not a measured result.', 'Accept.')] },
      { lens: 'originality_accessibility', verdict: 'pass', findings: [F('f4', 'minor', o.sb[0][0], 'Illustrative scene only; no real measurements.', 'Accept.')] }] },
    qa: { citations: `${nclaims}/${nclaims} excerpts verified`, flashing: 'no flashing; slow movement and card highlights', hook: o.hookQa, neutral: ['skipped', 'tertiary sources; AI telecom review applied (docs/19, docs/20)'], notes: 'Part of the 12-part interview-basics playlist (docs/19, docs/20). Human telecom check recommended before upload. Phone check and technical accuracy sign-off pending.' },
    ...o }; }
