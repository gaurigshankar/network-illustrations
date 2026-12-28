// stack-3d: received powers piled up as solid 3D blocks on a dark shiny floor, in the exact proportions given. The 3D partner of power-stack, with the same parameters. Colours from the bottom up are cyan, violet, pink unless tones says otherwise.
// tones: one name per part: cyan, violet, pink, teal, muted or grey. Give a quantity the same tone in every beat of the video, and do not reuse the colour of a cell or tower shown in another beat for something else; use muted for noise and grey for the rest.
// parts: 2 or 3 names from the bottom up (up to 10 characters). total names the bracket around the filled part (up to 12).
// bars: 1 or 2 stacks; with 2, give each a label (up to 10). Each stage gives values: one list per bar, one number per part, each at least 0.1, each list adding up to 1 at most. Keep a number the same in every stage and bar if that power does not change. text is one short line (up to 28).
// line: optional dashed level, for example a limit or a starting level: {at: 0 to 1, label (up to 12)}; only with one bar.
// params: { title?, parts:[strings], tones?:[strings], total?, bars?:[{label}], line?:{at,label}, stages:[{t, values:[[numbers]], text?}], notes?:[{t,text}], duration? }
import { el, words, fontFor, clamp, ease, lerp } from '../../scene-lib/net-art.js';
import { T, B, V, FPS, col, mat, box, lamps, camera, shinyFloor, mount3d, frameText } from '../../scene-lib/three-kit.js';
const TONES = { cyan: B.cyan, violet: B.violet, pink: B.pink, teal: B.teal, muted: B.muted, grey: B.grey_light }, TALL = 9.4, need = (ok, why) => { if (!ok) throw new Error(why); };
export function mount(root, params = {}) {
  const P = { title: 'Same pilot, more total', parts: ['Pilot', 'Rest'], total: 'Total', bars: [{}], stages: [{ t: 0.3, values: [[0.25, 0.3]] }, { t: 2, values: [[0.25, 0.65]] }], notes: [{ t: 0, text: 'Not to scale' }], ...params }, n = P.parts.length, m = P.bars.length, duration = P.duration ?? P.stages.at(-1).t + 3;
  need(n >= 2 && n <= 3, 'parts: use two or three'); need(m === 1 || m === 2, 'bars: use one or two'); need(P.stages.length, 'stages: give at least one'); need(!(m === 2 && P.line), 'line works with one bar only'); need(P.stages.at(-1).t < duration, 'the last stage starts after the end');
  P.stages.forEach((s) => need(s.values?.length === m && s.values.every((v) => v.length === n && v.every((x) => x >= 0.1) && v.reduce((a, x) => a + x, 0) <= 1.001), `values at ${s.t}s: one list per bar, one number per part, each at least 0.1, adding up to 1 at most`));
  const tones = P.tones ?? ['cyan', 'violet', 'pink'].slice(0, n), COLS = tones.map((t) => TONES[t]); need(tones.length === n && COLS.every(Boolean), 'tones: one per part, from cyan, violet, pink, teal, muted, grey');
  const wide = m === 1 ? 4.8 : 3.7, X = m === 1 ? [0] : [-3.6, 3.9], now = (t, b) => { let i = 0; P.stages.forEach((s, j) => { if (t >= s.t) i = j; }); const c = P.stages[i], o = P.stages[Math.max(0, i - 1)], p = i ? ease((t - c.t) / 1.1) : 1; return c.values[b].map((v, j) => lerp(o.values[b][j], v, p) * TALL); };
  const shot = () => {
    const scene = new T.Scene(), g = new T.Group(), run = [], keys = {}, F0 = -wide / 2 - 0.02; scene.background = col(B.background); scene.add(g); lamps(scene, [-14, -26, 30], 1.5, 0.7, 14).shadow.radius = 5;
    X.forEach((x, b) => { g.add(box([x, 0, 0.12], [wide + 0.9, wide + 0.9, 0.24], mat(B.grey, 0.2), 0.08)); const parts = P.parts.map((_, j) => { const q = box([x, 0, 0], [wide, wide, 1], mat(COLS[j], 0.45), 0.06, 2); g.add(q); return q; });
      for (const k of ['mid0', 'mid1', 'mid2', 'low', 'high', 'top', 'foot']) keys[b + k] = V(x, F0, 0); if (n < 3) delete keys[b + 'mid2'];
      run.push((f) => { let z = 0.24; now(f / FPS, b).forEach((h, j) => { parts[j].scale.z = Math.max(h - 0.08, 0.01); parts[j].position.z = z + h / 2; keys[`${b}mid${j}`].z = z + h / 2; z += h; }); keys[b + 'low'].set(x - wide / 2 - 0.45, wide / 2, 0.24); keys[b + 'high'].set(x - wide / 2 - 0.45, wide / 2, z); keys[b + 'top'].set(x, 0, z); keys[b + 'foot'].z = 0; }); });
    if (P.line) { const z = 0.24 + P.line.at * TALL; keys.line0 = V(-5.2, F0, z); keys.line1 = V(6.2, F0, z); }
    const at = (a) => { const q = T.MathUtils.degToRad(a), e = T.MathUtils.degToRad(13); return [-60 * Math.sin(q) * Math.cos(e), -60 * Math.cos(q) * Math.cos(e), 2.9 + 60 * Math.sin(e)]; }, e = duration * FPS;
    return { scene, root: g, run, keys, floor: shinyFloor(scene, g), safe: [0, e], cam: camera([[0, at(23), [0, 0, 2.9]], [e, at(15), [0, 0, 2.9]]], { ortho: [[0, 30.5], [e, 30]] }) };
  };
  return mount3d(root, { from: 0, duration, shot, draw: (svg, t, a) => {
    const txt = frameText(svg, t, { title: P.title, notes: P.notes, steps: P.stages.filter((s) => s.text) }), room = wide * 58;
    X.forEach((x, b) => { P.parts.forEach((nm, j) => { const [u, v] = a[`${b}mid${j}`]; txt(u, v + 14, nm, fontFor(nm, 42, room)); }); const [lx, ly] = a[b + 'low'], [hx, hy] = a[b + 'high']; el('path', { d: `M${lx + 20} ${ly}H${lx}L${hx} ${hy}H${hx + 20}`, fill: 'none', stroke: B.gold, 'stroke-width': 6 }, svg); txt(a[b + 'top'][0], a[b + 'top'][1] - 62, P.total, fontFor(P.total, 44, room + 90), { fill: B.gold }); if (P.bars[b].label) txt(a[b + 'foot'][0], a[b + 'foot'][1] + 74, P.bars[b].label, fontFor(P.bars[b].label, 40, 320)); });
    if (P.line) { const [x0, y0] = a.line0, [x1, y1] = a.line1; el('path', { d: `M${x0} ${y0}L${x1} ${y1}`, stroke: B.red, 'stroke-width': 5, 'stroke-dasharray': '18 12' }, svg); txt(x1 - 95, y1 - 24, P.line.label, fontFor(P.line.label, 38, 250), { fill: B.red }); }
  } });
}
