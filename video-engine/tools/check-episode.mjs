// usage: node tools/check-episode.mjs episodes/T001-slug   (exit 1 on any failed check)
import fs from 'node:fs'; import path from 'node:path';
import { runChecks, summarize } from './lib/checks.mjs';
const dir = path.resolve(process.argv[2] ?? '.');
const rd = (n) => { const p = path.join(dir, `${n}.json`); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : undefined; };
const a = Object.fromEntries(['research', 'hooks', 'script', 'storyboard', 'words', 'qa', 'publish', 'gates'].map((n) => [n, rd(n)]).filter(([, v]) => v));
a.review = rd('storyboard-review');
const root = path.resolve(import.meta.dirname, '..');
const sceneModules = fs.existsSync(path.join(root, 'scenes')) ? fs.readdirSync(path.join(root, 'scenes')) : [];
const cand = JSON.parse(fs.readFileSync(path.join(root, 'data/topic-candidates.json'), 'utf8')).topics;
const id = (a.script ?? a.research)?.topic_id;
const lexPath = path.join(root, 'spikes/p0-5/lexicon.json');
const others = fs.existsSync(path.join(root, 'episodes')) ? fs.readdirSync(path.join(root, 'episodes')).filter((d) => path.resolve(root, 'episodes', d) !== dir).flatMap((d) => { const p = path.join(root, 'episodes', d, 'storyboard.json'); return fs.existsSync(p) ? [{ id: d, sb: JSON.parse(fs.readFileSync(p, 'utf8')) }] : []; }) : [];
const checks = runChecks(a, { sceneModules, authorInsightRequired: cand.find((t) => t.id === id)?.author_insight === 'required', lexicon: fs.existsSync(lexPath) ? JSON.parse(fs.readFileSync(lexPath, 'utf8')) : undefined, otherStoryboards: others });
for (const c of checks) console.log(`${c.result === 'pass' ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? '  ' + c.detail : ''}`);
const s = summarize(checks); console.log(`\n${s.passed} passed, ${s.failed} failed`); process.exit(s.failed ? 1 : 0);
