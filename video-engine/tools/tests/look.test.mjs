// Brand colours in every scene, and one look (2D or 3D) per video.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { offBrand, brandProblems } from '../lib/brand.mjs'; import { lookProblems } from '../studio/make.mjs';
test('every scene uses only brand colours', () => assert.deepEqual(brandProblems(), []));
test('a colour outside the list is found, however it is written', () => { assert.deepEqual(offBrand("fill:'#38bdf8' stroke:'rgba(56,189,248,0.06)'"), []); assert.equal(offBrand("'#ff8800' '#fff' 'rgba(1,2,3,.5)' 'hsl(20 50% 50%)'").length, 4); });
const sb = (style, ...s) => ({ look: { style, reason: 'x' }, cover: { scene_module: s[0] }, beats: s.map((m, i) => ({ beat_id: `b0${i + 1}`, scene_module: m })) });
test('one look per video', () => {
  assert.deepEqual(lookProblems(sb('2d', 'core-map', 'led-panel')), []); assert.match(lookProblems(sb('2d', 'core-map', 'rake-3d')).join(), /b02: rake-3d is a 3D scene/);
  assert.deepEqual(lookProblems(sb('3d', 'city-3d', 'power-stack', 'rake-3d', 'city-3d')), []); assert.match(lookProblems(sb('3d', 'city-3d', 'core-map')).join(), /last beat must be a 3D scene/);
  assert.match(lookProblems(sb('3d', 'city-3d', 'core-map', 'core-map', 'core-map', 'city-3d')).join(), /at most 2/); assert.match(lookProblems(sb('2d', 'core-map'), '3d').join(), /already fixed as 3d/);
});
