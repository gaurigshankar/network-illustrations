import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runChecks, summarize } from '../lib/checks.mjs';
import { hashJson } from '../lib/hash.mjs';
const dir = new URL('../../fixtures/episode-valid/', import.meta.url);
const ld = (n) => JSON.parse(fs.readFileSync(new URL(`${n}.json`, dir), 'utf8'));
const base = () => ({ research: ld('research'), hooks: ld('hooks'), script: ld('script'), storyboard: ld('storyboard'), words: ld('words'), gates: ld('gates'), review: ld('storyboard-review'), qa: ld('qa'), publish: ld('publish') });
const ctx = { sceneModules: ['hop-path'], lexicon: {} };
const failing = (a, c = ctx) => runChecks(a, c).filter((x) => x.result === 'fail').map((x) => x.name);

test('valid fixture passes every check', () => assert.deepEqual(failing(base()), []));
test('stale hash chain detected', () => { const a = base(); a.script.beats[1].narration += ' Extra words.'; assert.ok(failing(a).includes('hash_chain')); });
test('stale approval detected after script edit', () => { const a = base(); a.script.beats[1].narration += ' Extra.'; assert.ok(failing(a).includes('gates_consistent')); });
test('unknown claim id', () => { const a = base(); a.script.beats[0].claim_ids = ['c77']; assert.ok(failing(a).includes('claim_ids_exist')); });
test('explanation beat without claims', () => { const a = base(); a.script.beats[1].claim_ids = []; assert.ok(failing(a).includes('factual_beats_cite_claims')); });
test('unhedged hypothesis', () => { const a = base(); a.research.claims[0].kind = 'hypothesis'; assert.ok(failing(a).includes('hypothesis_claims_not_stated_as_fact')); });
test('unverified fact', () => { const a = base(); a.research.claims[0].verification = 'unverified'; assert.ok(failing(a).includes('claims_have_sources')); });
test('over 60 s estimate', () => { const a = base(); a.script.beats[1].narration = 'word '.repeat(170); assert.ok(failing(a).includes('estimated_duration_le_60s')); });
test('storyboard beat missing / extra', () => { const a = base(); a.storyboard.beats[3].beat_id = 'b09'; assert.ok(failing(a).includes('beat_ids_script_storyboard')); });
test('scene module not found', () => { const a = base(); a.storyboard.beats[0].scene_module = 'nope'; assert.ok(failing(a).includes('scene_modules_exist')); });
test('long on-screen text', () => { const a = base(); a.storyboard.beats[0].on_screen_text = 'w '.repeat(15).trim(); assert.ok(failing(a).includes('on_screen_text_short')); });
test('open major finding blocks', () => { const a = base(); a.review.lenses[0].findings[0] = { ...a.review.lenses[0].findings[0], severity: 'major', status: 'open' }; assert.ok(failing(a).includes('no_open_blocker_or_major')); });
test('author insight required but missing', () => { const a = base(); delete a.script.author_insight; assert.ok(failing(a, { ...ctx, authorInsightRequired: true }).includes('author_insight_present')); });
test('jargon without pronunciation', () => { const a = base(); a.script.beats[0].narration = 'The eNodeB talks to the S1-U link.'; assert.ok(failing(a).includes('jargon_has_pronunciation')); });
test('template similarity (>=2 identical sequences)', () => { const a = base(); const o = [{ id: 'T001', sb: a.storyboard }, { id: 'T002', sb: a.storyboard }]; assert.ok(failing(a, { ...ctx, otherStoryboards: o }).includes('template_similarity')); });
test('gate order violated', () => { const a = base(); a.gates.gates.script = { status: 'pending' }; a.gates.gates.storyboard = { status: 'approved', approved_hash: hashJson(a.storyboard), approved_at: '2026-12-05T10:00:00Z', by: 'author' }; assert.ok(failing(a).includes('gates_consistent')); });
test('summarize counts', () => { const s = summarize(runChecks(base(), ctx)); assert.equal(s.failed, 0); assert.ok(s.passed > 20); });

import { planRereview } from '../review-plan.mjs';
const rv = (round, findings) => ({ round, lenses: [{ lens: 'accuracy', findings: findings.accuracy ?? [] }, { lens: 'pedagogy_cold_viewer', findings: findings.ped ?? [] }, { lens: 'hook_retention_payoff', findings: [] }, { lens: 'originality_accessibility', findings: findings.orig ?? [] }] });
const f = (severity, status = 'fixed') => ({ id: 'x', severity, status });
test('delta re-review: only lenses with non-minor findings, plus accuracy if narration changed', () => {
  assert.deepEqual(planRereview(rv(1, { ped: [f('major')] })).rerun, ['pedagogy_cold_viewer']);
  assert.deepEqual(planRereview(rv(1, { ped: [f('major')] }), { narrationChanged: true }).rerun, ['accuracy', 'pedagogy_cold_viewer']);
  assert.deepEqual(planRereview(rv(1, { orig: [f('minor')] })).rerun, []);
});
test('delta re-review: round 2 escalates to the author', () => { const p = planRereview(rv(2, { ped: [f('major')] })); assert.equal(p.escalate, true); assert.deepEqual(p.rerun, []); });

test('schema-invalid input is reported, not thrown', () => { const a = base(); a.storyboard.beats[0].claim_ids = 'oops'; const r = runChecks(a, ctx); assert.ok(r.some((c) => c.name === 'schema:storyboard' && c.result === 'fail')); assert.ok(r.some((c) => c.name === 'cross_checks' && c.result === 'skipped')); });
