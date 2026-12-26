import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync, spawnSync } from 'node:child_process';
import { nextStep } from '../lib/state.mjs'; import { hashJson } from '../lib/hash.mjs'; import { status } from '../episode.mjs'; import { root } from '../lib/run.mjs';
const fx = (n) => JSON.parse(fs.readFileSync(`${root}/fixtures/episode-valid/${n}.json`, 'utf8'));
const A = () => ({ research: fx('research'), hooks: fx('hooks'), script: fx('script'), storyboard: fx('storyboard'), words: fx('words'), gates: fx('gates'), review: fx('storyboard-review'), qa: fx('qa'), publish: fx('publish'), manifest: 'm.json' });
test('walks the pipeline in order', () => {
  const a = A(); const seq = [];
  for (const drop of ['research', 'hooks', 'script']) { const b = { ...a }; delete b[drop]; seq.push(nextStep(b).what); } assert.deepEqual(seq, ['research', 'hooks', 'script']);
  assert.match(nextStep({ ...a, gates: { ...a.gates, gates: { ...a.gates.gates, script: { status: 'pending' } } } }).what, /gate 1/);
  assert.equal(nextStep(a).what, 'review and approve the storyboard (gate 2)');
});
test('author insight blocks before gate 1', () => { const a = A(); delete a.script.author_insight; const n = nextStep(a, { insightRequired: true }); assert.equal(n.who, 'author'); assert.match(n.what, /author_insight/); });
test('stale script approval sends the author back to gate 1', () => { const a = A(); a.script.beats[0].narration += ' edit'; assert.match(nextStep(a).what, /gate 1/); });
test('open major finding routes to claude, then to author at round 2', () => {
  const a = A(); a.gates.gates.script.approved_hash = hashJson(a.script); a.review.inputs_hash = hashJson(a.storyboard); a.review.lenses[0].findings[0] = { ...a.review.lenses[0].findings[0], severity: 'major', status: 'open' };
  assert.equal(nextStep(a).who, 'claude'); a.review.round = 2; assert.equal(nextStep(a).who, 'author');
});
test('real episode T001 waits for the author insight', () => { const s = status(`${root}/episodes/T001-mains-failure`); assert.equal(s.next.who, 'author'); assert.match(s.next.what, /author_insight/); });
test('approve refuses without AUTHOR_APPROVAL and binds hash with it', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ep-')); for (const n of ['script', 'storyboard', 'gates']) fs.copyFileSync(`${root}/fixtures/episode-valid/${n}.json`, `${d}/${n}.json`);
  const r = spawnSync('node', [`${root}/tools/approve.mjs`, d, 'storyboard'], { encoding: 'utf8', env: { ...process.env, AUTHOR_APPROVAL: '' } }); assert.equal(r.status, 2);
  execFileSync('node', [`${root}/tools/approve.mjs`, d, 'storyboard'], { env: { ...process.env, AUTHOR_APPROVAL: '1' } });
  const g = JSON.parse(fs.readFileSync(`${d}/gates.json`, 'utf8')); assert.equal(g.gates.storyboard.approved_hash, hashJson(JSON.parse(fs.readFileSync(`${d}/storyboard.json`, 'utf8'))));
});
