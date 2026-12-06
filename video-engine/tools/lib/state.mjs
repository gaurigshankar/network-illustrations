// Episode state machine: derives the next step purely from files. Pure functions, easy to test.
import { hashJson } from './hash.mjs';
const ART = { script: 'script', storyboard: 'storyboard' };
export function nextStep(a, { insightRequired = false, checksFailed = [] } = {}) {
  const g = a.gates?.gates; const step = (who, what, cmd) => ({ who, what, cmd });
  if (!a.research) return step('claude', 'research', 'prompts/01-research.md');
  if (!a.hooks) return step('claude', 'hooks', 'prompts/02-hook.md');
  if (!a.script) return step('claude', 'script', 'prompts/03-script.md');
  if (insightRequired && !a.script.author_insight) return step('author', 'write author_insight in script.json (field experience; cannot be generated)', 'edit episodes/<ep>/script.json');
  if (checksFailed.length) return step('claude', `fix failing checks: ${checksFailed.join(', ')}`, 'npm run check -- <ep>');
  const approved = (k) => g?.[k]?.status === 'approved' && g[k].approved_hash === hashJson(a[ART[k]]);
  if (!approved('script')) return step('author', 'review and approve the script (gate 1)', 'AUTHOR_APPROVAL=1 npm run approve -- <ep> script');
  if (!a.storyboard) return step('claude', 'storyboard', 'prompts/04-storyboard.md');
  if (!a.review) return step('claude', 'storyboard review round 1 (four lenses)', 'prompts/review/README.md');
  if (a.review.inputs_hash !== hashJson(a.storyboard)) return step('claude', 'storyboard changed since review: re-review (delta)', 'npm run review:plan -- <ep>/storyboard-review.json');
  if (a.review.lenses.some((l) => l.findings.some((f) => f.status === 'open' && f.severity !== 'minor'))) return step(a.review.round >= 2 ? 'author' : 'claude', a.review.round >= 2 ? 'round cap reached: fix, waive or drop open findings' : 'fix open findings, then delta re-review', 'npm run review:plan -- <ep>/storyboard-review.json');
  if (!approved('storyboard')) return step('author', 'review and approve the storyboard (gate 2)', 'AUTHOR_APPROVAL=1 npm run approve -- <ep> storyboard');
  if (!a.words) return step('claude', 'voice', 'npm run voice -- <ep>');
  if (!a.manifest) return step('claude', 'render', 'npm run render -- <ep> <voice-run>');
  if (!a.qa) return step('claude', 'QA', 'prompts/05-qa.md');
  if (g?.final_video?.status !== 'approved') return step('author', 'listen/watch, phone check, approve final video (gate 4)', 'AUTHOR_APPROVAL=1 npm run approve -- <ep> final_video');
  if (!a.publish) return step('claude', 'publish package', 'prompts/06-publish.md');
  return step('author', 'upload (manual), record URL in workbook', '');
}
