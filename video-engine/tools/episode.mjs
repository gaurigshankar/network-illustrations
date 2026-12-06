// usage: node tools/episode.mjs status <episode dir>   -> prints the next step and who owns it
import fs from 'node:fs'; import path from 'node:path';
import { nextStep } from './lib/state.mjs'; import { runChecks } from './lib/checks.mjs'; import { root, readJson } from './lib/run.mjs';
export function load(dir) {
  const rd = (n) => { const p = path.join(dir, `${n}.json`); return fs.existsSync(p) ? readJson(p) : undefined; };
  const a = Object.fromEntries(['research', 'hooks', 'script', 'storyboard', 'words', 'qa', 'publish', 'gates'].map((n) => [n, rd(n)])); a.review = rd('storyboard-review');
  const md = path.join(dir, 'manifests'); a.manifest = fs.existsSync(md) && fs.readdirSync(md).length ? fs.readdirSync(md).sort().at(-1) : undefined; return a;
}
export function status(dir) {
  const a = load(dir); const cand = readJson(path.join(root, 'data/topic-candidates.json')).topics; const id = (a.script ?? a.research)?.topic_id;
  const insightRequired = cand.find((t) => t.id === id)?.author_insight === 'required';
  const checks = a.script ? runChecks(a, { authorInsightRequired: false, sceneModules: fs.readdirSync(path.join(root, 'scenes')), lexicon: readJson(path.join(root, 'config/lexicon.json')) }) : [];
  return { episode: path.basename(dir), next: nextStep(a, { insightRequired, checksFailed: checks.filter((c) => c.result === 'fail' && c.name !== 'no_open_blocker_or_major').map((c) => c.name) }), gates: Object.fromEntries(Object.entries(a.gates?.gates ?? {}).map(([k, v]) => [k, v.status])) };
}
if (process.argv[1]?.endsWith('episode.mjs') && process.argv[2] === 'status') console.log(JSON.stringify(status(path.resolve(process.argv[3])), null, 1));
