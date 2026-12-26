import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validate, SCHEMAS } from '../lib/validate.mjs';
import { hashJson } from '../lib/hash.mjs';
const dir = new URL('../../fixtures/episode-valid/', import.meta.url);
const load = (n) => JSON.parse(fs.readFileSync(new URL(`${n}.json`, dir), 'utf8'));
const fx = SCHEMAS.filter((s) => s !== 'common');

test('every schema has a valid fixture', () => {
  for (const n of fx) { const r = validate(n, load(n)); assert.ok(r.ok, `${n}: ${r.errors.join('; ')}`); }
});
const bad = (name, mutate, re) => test(`rejects: ${name}`, () => {
  const d = structuredClone(load(name.split(':')[0])); mutate(d);
  const r = validate(name.split(':')[0], d); assert.ok(!r.ok, 'expected failure'); assert.match(r.errors.join('\n'), re);
});
bad('script:no hook first', (d) => { d.beats[0].role = 'context'; }, /first beat/);
bad('script:duplicate beat id', (d) => { d.beats[1].id = 'b01'; }, /duplicate beat id/);
bad('script:over 60 s', (d) => { d.approx_duration_s = 75; }, /<= 60/);
bad('script:missing inputs_hash', (d) => { delete d.inputs_hash; }, /inputs_hash/);
bad('script:bad topic id', (d) => { d.topic_id = 'X1'; }, /pattern/);
bad('script:insight beat unknown', (d) => { d.author_insight.beat_id = 'b09'; }, /author_insight/);
bad('research:no locator', (d) => { delete d.claims[0].source.locator; }, /locator/);
bad('research:bad hash', (d) => { d.claims[0].source.content_hash = 'abc'; }, /pattern/);
bad('research:duplicate claim', (d) => { d.claims[1].id = 'c01'; }, /duplicate claim/);
bad('hooks:selected not candidate', (d) => { d.selected_id = 'zz'; }, /not a candidate/);
bad('hooks:too few candidates', (d) => { d.candidates.length = 3; }, /fewer than 5/);
bad('storyboard:absolute ms rejected', (d) => { d.beats[0].start_ms = 0; }, /start_ms/);
bad('storyboard:both module and missing', (d) => { d.beats[0].missing_module = { name: 'x', reason: 'r', effort: 'S' }; }, /exactly one/);
bad('storyboard:neither module nor missing', (d) => { delete d.beats[0].scene_module; }, /exactly one/);
bad('storyboard:wrong resolution', (d) => { d.width = 1920; }, /constant/);
bad('words:end before start', (d) => { d.beats[0].end = 0; }, /end/);
bad('words:out of order', (d) => { d.beats[0].words[1].t0 = 0; d.beats[0].words[0].t0 = 0.3; d.beats[0].words[1].t1 = 0.2; }, /order|t1/);
bad('gates:approved without hash', (d) => { delete d.gates.script.approved_hash; }, /approved needs/);
bad('gates:hash while pending', (d) => { d.gates.storyboard.approved_hash = d.gates.script.approved_hash; }, /status is pending/);
bad('gates:skip without reason', (d) => { d.gates.draft_render = { status: 'pending', skipped: true }; }, /skip_reason/);
bad('storyboard-review:author-less waiver', (d) => { d.lenses[0].findings[0].status = 'waived'; }, /waiver needs/);
bad('storyboard-review:waived blocker', (d) => { Object.assign(d.lenses[0].findings[0], { severity: 'blocker', status: 'waived', waived_by: 'author', waiver_reason: 'x' }); }, /blocker cannot/);
bad('storyboard-review:round 3', (d) => { d.round = 3; }, /allowed values/);
bad('render-manifest:bad run id', (d) => { d.run_id = 'x'; }, /pattern/);
bad('publish:missing disclosures', (d) => { delete d.disclosures; }, /disclosures/);
bad('publish:hashtag without #', (d) => { d.hashtags = ['net']; }, /pattern/);

test('hash is stable under key order and whitespace', () => {
  assert.equal(hashJson({ a: 1, b: [1, { d: 2, c: 3 }] }), hashJson({ b: [1, { c: 3, d: 2 }], a: 1 }));
  assert.notEqual(hashJson({ a: 1 }), hashJson({ a: 2 }));
});
test('fixture hash chain is consistent', () => {
  assert.equal(load('hooks').inputs_hash, hashJson(load('research')));
  assert.equal(load('script').inputs_hash, hashJson(load('hooks')));
  assert.equal(load('storyboard').inputs_hash, hashJson(load('script')));
  assert.equal(load('gates').gates.script.approved_hash, hashJson(load('script')));
});
