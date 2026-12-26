// Decides which lenses must re-run after a review round (delta re-review, plan 5.5).
// usage: node tools/review-plan.mjs <storyboard-review.json> [--narration-changed]
import fs from 'node:fs';
export const ALL = ['accuracy', 'pedagogy_cold_viewer', 'hook_retention_payoff', 'originality_accessibility'];
export function planRereview(review, { narrationChanged = false } = {}) {
  if (review.round >= 2) return { rerun: [], escalate: true, reason: 'round cap reached: author decides (fix, waive or drop)' };
  const raised = review.lenses.filter((l) => l.findings.some((f) => f.status !== 'waived' && f.severity !== 'minor' || f.status === 'fixed' && f.severity !== 'minor')).map((l) => l.lens);
  const rerun = new Set(raised);
  if (narrationChanged) rerun.add('accuracy');
  const open = review.lenses.flatMap((l) => l.findings.filter((f) => f.status === 'open' && f.severity === 'blocker'));
  return { rerun: ALL.filter((l) => rerun.has(l)), escalate: false, reason: rerun.size ? 'lenses that raised non-minor findings' + (narrationChanged ? ' plus accuracy (narration changed)' : '') : 'no lens raised non-minor findings; no re-review needed', openBlockers: open.length };
}
if (process.argv[1]?.endsWith('review-plan.mjs')) console.log(JSON.stringify(planRereview(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), { narrationChanged: process.argv.includes('--narration-changed') }), null, 1));
