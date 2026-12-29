import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { previewSheets, framesAsk } from '../studio/make.mjs'; import { planTopics, similar } from '../studio/plan.mjs'; import { root, readJson } from '../lib/run.mjs';
test('preview stills: two per beat, tiled, no voice needed, and a different picture at each moment', { timeout: 60000 }, async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-')), N = [{ id: 'a', kind: 'sgsn', at: [0, 0] }, { id: 'b', kind: 'ggsn', at: [1, 0] }], beat = (id) => ({ beat_id: id, duration_hint_s: 5, scene_module: 'core-map', on_screen_text: 'x', animation: 'a packet moves', params: { title: 'T', nodes: N, links: [{ from: 'a', to: 'b' }], steps: [{ t: 2, route: ['a', 'b'], text: 'go' }] } });
  try {
    const sb = { beats: ['b01', 'b02', 'b03', 'b04'].map(beat) }, r = await previewSheets(sb, out); assert.equal(r.list.length, 8); assert.equal(r.sheets.length, 2); for (const f of r.sheets) assert.ok(fs.statSync(f).size > 5000);
    assert.notDeepEqual(fs.readFileSync(path.join(out, 'f00.png')), fs.readFileSync(path.join(out, 'f01.png'))); assert.match(r.list[2], /^b02 at 6\.8s$/);
    const A = { script: { beats: [{ id: 'b01', narration: 'n' }] }, storyboard: sb }; assert.match(framesAsk(r.sheets, r.list, A, true), /previews drawn before the voice/); assert.doesNotMatch(framesAsk(r.sheets, r.list, A), /previews/);
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});
test('plan: names a close earlier video and a missing brief, and writes nothing', () => {
  const eps = [{ id: 'T1', title: 'a', w: new Set(['circuit', 'burst', 'slot', 'web']) }, { id: 'T2', title: 'b', w: new Set(['handover', 'cell']) }, { id: 'T3', title: 'c', w: new Set(['codec', 'speech']) }]; assert.equal(similar('Bursts on a circuit slot', eps)[0].id, 'T1');
  const f = path.join(root, 'data/topic-candidates.json'), b = fs.readFileSync(f, 'utf8'), [p] = planTopics(['T136']); assert.equal(p.near[0].id, 'T121'); assert.match(p.ask.join(), /repeat T121/); assert.equal(fs.readFileSync(f, 'utf8'), b);
});
test('every early step has a model, a spending limit and instructions', () => { const c = readJson(path.join(root, 'config/studio.json')); for (const s of ['storycheck', 'preview']) assert.ok(c.models[s].model && c.models[s].max_usd > 0); assert.ok(c.max_preview_rounds >= 1); assert.ok(fs.existsSync(path.join(root, 'prompts/studio/storycheck.md'))); });
