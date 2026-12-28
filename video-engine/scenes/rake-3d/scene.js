// rake-3d: the RAKE receiver as a real 3D rake, on a dark shiny floor. For T080 and other RAKE receiver topics only; the shapes and timings are fixed.
// view 'model' (9.4 s): the 3GPP four-path test model, TS 25.101 Annex B case 3. Columns stand at 0, 260, 521 and 781 ns and are labelled 0, -3, -6 and -9 dB (mean power). Column heights are the exact RMS amplitudes 1, 0.708, 0.501, 0.355. The last pair of labels turns gold near the end.
// view 'fingers' (7.8 s): five made-up path timings; a rake labelled Finger 1 to Finger 4 comes down (1.4 s), opens its rings (2.6 s) and locks onto the four strongest (5.7 s); the weakest goes dark. Always say in notes that it is an example.
// view 'combine' (7 s): four fingers, each on its own delay. Chips are turned by the code and added into one symbol (0.2 to 0.9 s), the symbols wait for each other (1.1 s), their phases line up (2 s), each is weighted (2.6 s) and they stack into one block marked Combined, "ideal, no noise" (3 s). Disc radius is amplitude, then weighted share; block height is weighted share.
// notes: the small line under the title, up to 44 characters; steps: banner lines, up to 28.
// params: { title?, view:'model'|'fingers'|'combine', notes?:[{t,text}], steps?:[{t,text}], duration? }
import { el, words, fontFor, clamp, ease } from '../../scene-lib/net-art.js';
import { T, B, V, FPS, col, track, mat, box, ball, ring, rod, lamps, camera, shinyFloor, mount3d, frameText } from '../../scene-lib/three-kit.js';
const F = (t) => t * FPS, SIG = [B.cyan, B.violet, B.pink, B.teal], rad = T.MathUtils.degToRad;
const need = (ok, why) => { if (!ok) throw new Error(why); };
const base = () => { const s = new T.Scene(), root = new T.Group(); s.background = col(B.background); s.add(root); return [s, root, []]; };
const studio = () => { const [scene, root, run] = base(), l = lamps(scene, [-14, -26, 30], 1.5, 0.7, 14); l.shadow.radius = 5; return { scene, root, run, add: (...o) => (root.add(...o), o[0]), floor: shinyFloor(scene, root), keys: {} }; };

const rail = (c, x0, x1, t0, t1) => { const m = mat(B.ink, 0.7), r = c.add(rod([x0, 0, 0.12], [x1, 0, 0.12], 0.1, m)), a = c.add(rod([x1 - 0.05, 0, 0.12], [x1 + 0.65, 0, 0.12], 0.32, m, 0.001)), g = track([[F(t0), x0 + 0.01], [F(t1), x1]]); c.run.push((f) => { r.to([x0, 0, 0.12], [g(f), 0, 0.12]); a.visible = f >= F(t1); }); };
function s2() {
  const c = studio(), X = [-4.5, -1.5, 1.5, 4.5], A = [1, 0.708, 0.501, 0.355]; rail(c, -5.7, 6.1, 5.2, 6.4);                 // heights: 0, -3, -6, -9 dB as amplitude, exact
  X.forEach((x, i) => { const h = 6.6 * A[i], t = F(5.3 + i * 0.15), d = c.add(rod([x, 0, 0], [x, 0, 0.3], 1, mat(B.grey_light))), g = track([[t, 0.01], [t + 10, 1]]), m = mat(SIG[i], 0.5), b = c.add(box([x, 0, 0], [1.35, 1.35, h], m, 0.16, 4)), u = F(5.8 + i * 0.55), z = track([[u, -h / 2 - 0.1], [u + 18, 0.3 + h / 2]]), e = track([[F(9), 0.5], [F(9.4), i < 3 ? 0.35 : 0.65]]);
    c.run.push((f) => { d.visible = f >= t; d.scale.x = d.scale.z = g(f); b.visible = f >= u; b.position.z = z(f); m.emissiveIntensity = e(f); }); c.keys['top' + i] = [x, 0, h + 0.3]; c.keys['foot' + i] = [x, -1.3, 0]; }); c.keys.edge_l = [-5.8, 0, 0.12]; c.keys.edge_r = [6.75, 0, 0.12];
  const a = rad(16), b = rad(13), p = (a) => [0.45 - 60 * Math.sin(a) * Math.cos(b), -60 * Math.cos(a) * Math.cos(b), 2.6 + 60 * Math.sin(b)]; return { ...c, cam: camera([[154, p(a + 0.07), [0.45, 0, 2.6]], [436, p(a - 0.03), [0.45, 0, 2.6]]], { ortho: [[154, 27.8], [436, 26.8]] }), safe: [154, 436] };
}
const STR = [1, 0.8, 0.6, 0.45, 0.3];
function s3() {
  const c = studio(), X = [0, 1, 2, 3, 4].map((k) => -4.8 + 2.4 * k), Z = STR.map((a) => 0.9 + 4.4 * a), top = 8.6, mid = (X[0] + X[3]) / 2, st = mat(B.grey_light, 0.2), dk = mat(B.grey, 0.2); rail(c, -6.1, 6.3, 14.4, 14.5);
  const rake = c.add(new T.Group()), drop = track([[F(15.95), 14], [F(16.9), 0]]); rake.add(box([mid, 0, top + 0.3], [X[3] - X[0] + 2.4, 0.9, 0.95], st, 0.2, 4), rod([mid, 0, top + 0.7], [mid, 2, top + 2.1], 0.33, dk)); c.run.push((f) => { rake.visible = f >= F(15.95); rake.position.set(-0.13, -0.85, drop(f)); });
  X.forEach((x, i) => { const z = Z[i], m = mat(i < 4 ? SIG[i] : B.muted, 0.5), g = c.add(new T.Group()), t = F(14.62 + i * 0.26), up = track([[t, -z - 1], [t + 15, 0]]); g.add(rod([x, 0, -0.4], [x, 0, z], 0.13, m), ball([x, 0, z], 0.72, m)); c.run.push((f) => { g.visible = f >= t; g.position.z = up(f); }); c.keys['foot' + i] = [x, -1, 0];
    if (i === 4) { const from = col(B.muted), to = col(B.idle), k = track([[F(20.3), 0], [F(20.9), 1]]); c.run.push((f) => { m.color.copy(from).lerp(to, k(f)); m.emissive.copy(m.color); m.emissiveIntensity = 0.5 - 0.3 * k(f); }); return; }      // the one that gets no finger goes dark
    const hang = top - 1.35, a = F(17.19), b = F(20.2) + i * 3, q = ring([x, 0, z], 0.98, 0.15, st), n = rod([x, 0, z + 1.14], [x, 0, top], 0.2, st), s = track([[a, 0.3], [a + 14, 1]]), cz = track([[a, top - 0.45], [a + 14, hang], [b, hang], [b + 13, z + 0.16]]); rake.add(q, n);
    c.run.push((f) => { const k = s(f), y = cz(f); q.scale.setScalar(k); q.position.z = y; n.to([x, 0, Math.min(y + 0.98 * k, top - 0.02)], [x, 0, top]); }); c.keys['tine' + i] = [x, -1.35, top + 0.3]; }); Object.assign(c.keys, { edge_l: [X[0] - 1.33, -1.3, top + 0.3], edge_ring: [X[0] - 1.27, -0.85, Z[0]], edge_r: [6.95, 0, 0.12] });
  return { ...c, cam: camera([[437, [-7.6, -34.5, 10], [-0.05, 0, 4]], [668, [-5.6, -32.6, 9.3], [-0.05, 0, 4]]], { lens: 41.5 }), safe: [437, 668] };
}
function s4() {
  const c = studio(), Y = [8.9, 6.4, 3.9, 1.4], xh = -5.4, xm = -0.4, px = 4.1, ANG = [35, -80, 125, -150], CODE = [1, -1, -1, 1, -1, 1, 1], st = mat(B.grey_light, 0.2), dk = mat(B.grey, 0.2); let z0 = 0.35;
  c.add(box([xh, 0, 5.2], [0.95, 0.9, 9.4], st, 0.2, 4), box([px, 0, 0.16], [2.9, 2.6, 0.32], dk, 0.1));
  Y.forEach((z, i) => { const a = STR[i], w = a * a, xs = xm - (3 - i) * 0.72, mv = track([[F(23.35), xs], [F(24.1), xm]]), m = mat(SIG[i], 0.55), n = c.add(rod([xh, 0, z], [0, 0, z], 0.2, st)), q = c.add(ring([xm, 0, z], 1.16, 0.07, dk));     // different delays at first; all wait for the latest one
    const hub = c.add(new T.Group()), s = track([[F(22.85), 0.001], [F(23.25), a], [F(24.85), a], [F(25.25), w]]), r = track([[F(24.3), rad(ANG[i])], [F(24.8), 0]]); hub.add(rod([0, 0.22, 0], [0, -0.22, 0], 1.05, m), rod([0, -0.36, 0], [0, -0.36, 0.92], 0.1, mat(B.ink, 0.7), 0.03));
    c.run.push((f) => { const x = mv(f); n.to([xh + 0.4, 0, z], [x - 1.16, 0, z]); q.position.x = x; hub.visible = f >= F(22.85); hub.position.set(x, 0, z); hub.scale.setScalar(s(f)); hub.rotation.y = r(f); });
    CODE.forEach((v, k) => { const x0 = xs + (k - 3) * 0.3, d = 0.34 * a, o = c.add(box([x0, 0, z], [0.2, 0.2, 0.42 * a + 0.1], m, 0.03)), p = track([[F(22.45), [x0, z + v * d]], [F(22.8), [x0, z + d]], [F(23.2), [xs, z]]]); c.run.push((f) => { o.visible = f < F(23.2); const [x, y] = p(f); o.position.set(x, 0, y); }); });     // multiply by the code (all turn the same way), then add up into one symbol
    const h = 3.3 * w, t = F(25.3) + i * 3, b = c.add(box([px, 0, z0 + h / 2], [2.1, 1.8, h - 0.04], mat(SIG[i], 0.5), Math.min(0.07, h * 0.15), 3)), bp = track([[t, [xm, -0.6, z]], [t + 14, [px, 0, z0 + h / 2]]]), bs = track([[t, 0.12], [t + 14, 1]]); c.run.push((f) => { b.visible = f >= t; b.position.set(...bp(f)); b.scale.setScalar(bs(f)); }); z0 += h; c.keys['tine' + i] = [xh + 1.25, 0, z]; });
  Object.assign(c.keys, { sum_top: [px, 0, z0], edge_l: [xh - 0.48, -0.45, 5], edge_r: [px + 1.45, -1.3, 0.2] }); return { ...c, cam: camera([[669, [-5.6, -36, 9.4], [-0.4, 0, 4.3]], [879, [-4.2, -34.6, 8.8], [-0.4, 0, 4.3]]], { lens: 47 }), safe: [669, 879] };
}

// each view keeps the frame numbers it was timed with; start and end are its place in that timing
const VIEW = { model: { shot: s2, start: 153.21, end: 436.35, title: 'Test model: four paths' }, fingers: { shot: s3, start: 436.35, end: 668.94, title: 'Hypothetical example' }, combine: { shot: s4, start: 668.94, end: 879.75, title: 'Combine the echoes' } };
export function mount(root, params = {}) {
  const { view = 'model', notes = [], steps = [] } = params, v = VIEW[view]; need(v, `unknown view "${view}"; use model, fingers or combine`); const { title = v.title, duration = (v.end - v.start) / FPS } = params;
  return mount3d(root, { from: v.start, duration, shot: v.shot, dim: (f) => Math.min(view === 'model' ? clamp((f - v.start) / 3) : 1, view === 'combine' ? clamp((v.end - 1 - f) / 3) : 1), draw: (svg, local, a) => {
    const txt = frameText(svg, local, { title, notes, steps }), T0 = v.start / FPS, on = (abs, o = {}) => ({ ...o, from: abs - T0 }), t = local + T0;
    if (view === 'model') { ['0 dB', '-3 dB', '-6 dB', '-9 dB'].forEach((d, i) => { const hot = i === 3 && t >= 12.29; txt(a['top' + i][0], a['top' + i][1] - 34, d, hot ? 50 : 40, on(6.35 + i * 0.55, hot ? { fill: B.gold } : {})); }); ['0 ns', '260 ns', '521 ns', '781 ns'].forEach((d, i) => { const hot = i === 3 && t >= 9.67; txt(a['foot' + i][0], a['foot' + i][1] + 62, d, hot ? 46 : 38, on(5.6 + i * 0.15, hot ? { fill: B.gold } : {})); }); txt(540, 1314, 'Arrives later →', 32, on(6.4, { fill: B.steel })); }
    if (view === 'fingers') { for (let i = 0; i < 4; i++) txt(Math.max(155, a['tine' + i][0] - 9), a['tine' + i][1] + 10, 'Finger ' + (i + 1), 27, on(17.19)); txt(540, 1312, 'Arrives later →', 34, on(14.8, { fill: B.steel })); }
    if (view === 'combine') { const u = (a.tine2[1] - a.tine0[1]) / 5; for (let i = 0; i < 4; i++) { txt(a['tine' + i][0] - 1.25 * u, a['tine' + i][1] + 14, String(i + 1), 42); txt(a['tine' + i][0] + 30, a['tine' + i][1] - 28, 'Finger', 30, on(24)); } txt(a.sum_top[0], a.sum_top[1] - 74, 'Combined', 42, on(26, { fill: B.green })); txt(a.sum_top[0], a.sum_top[1] - 34, 'ideal, no noise', 28, on(26, { fill: B.steel })); }
  } });
}
