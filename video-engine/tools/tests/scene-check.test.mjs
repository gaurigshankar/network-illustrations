import { test } from 'node:test'; import assert from 'node:assert/strict'; import { sceneProblems } from '../lib/scene-check.mjs'; import { studioRules } from '../studio/make.mjs';
const N = [{ id: 'a', kind: 'sgsn', at: [0, 0] }, { id: 'b', kind: 'dns', at: [1, 0] }, { id: 'c', kind: 'ggsn', at: [2, 0] }], map = (x) => ({ where: 'b01', scene: 'core-map', seconds: 5, params: { title: 'T', nodes: N, links: [{ from: 'a', to: 'b' }], ...x } });
test('illustrated scenes explain layout mistakes in words', { timeout: 60000 }, async () => {
  const cases = [
    [map({}), null], [map({ links: [{ from: 'a', to: 'c' }] }), /passes through "b"/], [map({ steps: [{ t: 1, route: ['b', 'c'], text: 'x' }] }), /no link between "b" and "c"/],
    [map({ nodes: [N[0], { ...N[1], at: [0.2, 0] }], links: [] }), /overlap/], [map({ nodes: [{ id: 'a', kind: 'toaster', at: [0, 0] }], links: [] }), /unknown kind "toaster"/],
    [map({ steps: [{ t: 1, route: ['a', 'b'], text: 'A sentence that is far too long to ever fit on this one line' }] }), /too long/], [map({ steps: [{ t: 9, route: ['a', 'b'], text: 'late' }] }), /starts at 9 s/], [map({ zone: { label: 'Core', ids: ['a', 'c'] } }), /"b" would sit inside the zone/],
    [{ where: 'b02', scene: 'area-move', params: { stages: [{ t: 0, view: 'fly' }] } }, /unknown view "fly"/], [{ where: 'b02', scene: 'tunnel-view', params: { direction: 'both' } }, /direction must be/], [{ where: 'b02', scene: 'path-spans', params: { spans: [{ t: 0, from: 'g', to: 'p', label: 'x' }] } }, /from must be left of to/],
    [{ where: 'b02', scene: 'radio-band', seconds: 5, params: {} }, null], [{ where: 'b02', scene: 'radio-band', seconds: 5, params: { view: 'share' } }, null], [{ where: 'b02', scene: 'radio-band', params: { view: 'share', stages: [{ t: 0, shares: [0.9, 0.9, 0.9] }] } }, /adding up to 1/],
  ];
  const all = await sceneProblems(cases.map(([p], i) => ({ ...p, where: `case${i}` })));
  cases.forEach(([, want], i) => { const mine = all.filter((m) => m.startsWith(`case${i} `)); if (want) assert.match(mine.join(), want); else assert.deepEqual(mine, []); });
});
test('at most half of the beats may be plain diagrams', () => { const sb = (m) => ({ storyboard: { beats: m.map((s, i) => ({ beat_id: `b0${i + 1}`, scene_module: s, params: { actors: ['a', 'b'] } })) } }); assert.match(studioRules(sb(['sequence-diagram', 'sequence-diagram', 'state-timeline', 'core-map'])).join(), /plain diagrams/); assert.deepEqual(studioRules(sb(['sequence-diagram', 'core-map', 'area-move', 'state-timeline'])), []); });
