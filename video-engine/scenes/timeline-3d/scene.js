// timeline-3d: time running from left to right as solid 3D blocks on a dark shiny floor. Two views.
// view 'rows': 2 to 4 rows; each bar shows when something is on, for example radio links during a handover. A gold marker moves along the time axis from play[0] to play[1] and the bars grow behind it. from and to are parts of the axis, 0 to 1. Row labels up to 8 characters. Use it for order and overlap, never for measured times.
// view 'slots': one frame cut into count equal slots (2 to 20). frame is the text above the frame (up to 24), slot the text under the one slot that turns gold (up to 24). at gives the seconds for: frame appears, slots split, one slot turns gold.
// steps: banner lines up to 28 characters; notes: the small line under the title.
// params: { title?, view:'rows'|'slots', rows?:[{label, from, to}], play?:[start,end], count?, frame?, slot?, at?:[t,t,t], steps?:[{t,text}], notes?:[{t,text}], duration? }
import { el, words, fontFor, clamp, ease } from '../../scene-lib/net-art.js';
import { T, B, V, FPS, col, track, mat, box, rod, lamps, camera, shinyFloor, mount3d, frameText } from '../../scene-lib/three-kit.js';
const SIG = [B.cyan, B.violet, B.pink, B.teal], need = (ok, why) => { if (!ok) throw new Error(why); }, F = (t) => t * FPS;
const base = (dur, z) => { const scene = new T.Scene(), g = new T.Group(); scene.background = col(B.background); scene.add(g); lamps(scene, [-14, -26, 30], 1.5, 0.7, 14).shadow.radius = 5; const r = T.MathUtils.degToRad, at = (a) => [-60 * Math.sin(r(a)) * Math.cos(r(15)), -60 * Math.cos(r(a)) * Math.cos(r(15)), z + 60 * Math.sin(r(15))], e = F(dur);
  return { scene, root: g, run: [], keys: {}, add: (...o) => (g.add(...o), o[0]), floor: shinyFloor(scene, g), safe: [0, e], cam: camera([[0, at(14), [0, 0, z]], [e, at(8), [0, 0, z]]], { ortho: [[0, 31], [e, 30.4]] }) }; };
function rows(P, dur) {
  const c = base(dur, 4.6), n = P.rows.length, x0 = -4.6, wide = 10.9, gap = 9 / n, [p0, p1] = P.play, head = track([[F(p0), 0], [F(p1), 1]], 'linear');
  c.add(rod([x0, 0, 0.12], [x0 + wide + 0.3, 0, 0.12], 0.1, mat(B.ink, 0.7)), rod([x0 + wide + 0.2, 0, 0.12], [x0 + wide + 0.9, 0, 0.12], 0.32, mat(B.ink, 0.7), 0.001)); c.keys.axis = V(x0 + wide / 2, 0, 0);
  P.rows.forEach((r, i) => { const z = 0.9 + (n - 1 - i) * gap + gap / 2 - 0.3, tall = Math.min(1.7, gap * 0.62), b = c.add(box([0, 0, z], [1, 1.5, tall], mat(SIG[i], 0.5), 0.08)); c.add(rod([x0, 0.2, z], [x0 + wide, 0.2, z], 0.05, mat(B.grey, 0.4))); c.keys['row' + i] = V(x0 - 0.35, -0.75, z);
    c.run.push((f) => { const to = Math.min(r.to, head(f)), k = to - r.from; b.visible = k > 0.002; b.scale.x = Math.max(k, 0.002) * wide; b.position.x = x0 + (r.from + k / 2) * wide; }); });
  const m = c.add(box([0, -0.95, 4.9], [0.14, 0.12, 9.6], mat(B.gold, 0.8), 0.04)); c.run.push((f) => { m.position.x = x0 + head(f) * wide; }); return c;
}
function slots(P, dur) {
  const c = base(dur, 4.2), n = P.count, wide = 13.4, w = wide / n, x0 = -wide / 2, [ta, tb, tc] = P.at.map(F), pick = Math.floor(n / 2), grow = track([[ta, 0.01], [ta + 14, 1]]), cut = track([[tb, 0], [tb + 14, 1]]), up = track([[tc, 0], [tc + 12, 1]]);
  for (let i = 0; i < n; i++) { const m = mat(B.cyan, 0.45), b = c.add(box([0, 0, 0], [1, 2.4, 3], m, 0.05)), a = col(B.cyan), g = col(B.gold); c.run.push((f) => { const k = grow(f), s = cut(f), u = i === pick ? up(f) : 0; b.visible = f >= ta; b.scale.set(w * k * (1.01 - 0.17 * s), 1, 1); b.position.set((x0 + (i + 0.5) * w) * k, -1.1 * u, 4.2 + 0.5 * u); m.color.copy(a).lerp(g, u); m.emissive.copy(m.color); }); }
  c.keys.left = V(x0, -1.2, 5.9); c.keys.right = V(-x0, -1.2, 5.9); c.keys.pick = V(x0 + (pick + 0.5) * w, -2.3, 3.2); return c;
}
export function mount(root, params = {}) {
  const P = { title: 'Links during a handover', view: 'rows', rows: [{ label: 'Link A', from: 0, to: 0.6 }, { label: 'Link B', from: 0.35, to: 1 }], count: 15, frame: 'One frame', slot: 'One slot', notes: [], steps: [], ...params }, duration = P.duration ?? 6; P.play ??= [0.3, duration - 1]; P.at ??= [0.2, 1.2, 2.8];
  need(['rows', 'slots'].includes(P.view), `unknown view "${P.view}"; use rows or slots`); if (P.view === 'rows') { need(P.rows.length >= 2 && P.rows.length <= 4, 'rows: use 2 to 4'); P.rows.forEach((r) => need(r.from >= 0 && r.to <= 1 && r.from < r.to, `row "${r.label}": from and to must be between 0 and 1`)); need(P.play[0] < P.play[1] && P.play[1] <= duration, 'play must end before the picture does'); } else { need(Number.isInteger(P.count) && P.count >= 2 && P.count <= 20, 'count: 2 to 20'); need(P.at.length === 3 && P.at[0] < P.at[1] && P.at[1] < P.at[2] && P.at[2] < duration, 'at: three rising times inside the picture'); }
  return mount3d(root, { from: 0, duration, shot: () => (P.view === 'rows' ? rows(P, duration) : slots(P, duration)), draw: (svg, t, a) => {
    const txt = frameText(svg, t, P); if (P.view === 'rows') { P.rows.forEach((r, i) => { const [x, y] = a['row' + i], s = fontFor(r.label, 36, 170), g = el('g', {}, svg); words(g, x, y + 13, r.label, s, { 'text-anchor': 'end', fill: SIG[i] }); }); txt(a.axis[0], a.axis[1] + 62, 'Time →', 34, { fill: B.steel }); return; }
    const o = clamp((t - P.at[0] - 0.4) / 0.3), [x0, y0] = a.left, [x1, y1] = a.right; if (o > 0) el('path', { d: `M${x0} ${y0 - 14}V${y0 - 40}L${x1} ${y1 - 40}V${y1 - 14}`, fill: 'none', stroke: B.ink, 'stroke-width': 5, opacity: o }, svg); txt(540, Math.min(y0, y1) - 78, P.frame, fontFor(P.frame, 44, 850), { from: P.at[0] + 0.4 });
    const [u, v] = a.pick; if (t >= P.at[2] + 0.3) el('path', { d: `M${u} ${v + 16}V${v + 66}`, stroke: B.gold, 'stroke-width': 5 }, svg); txt(540, v + 116, P.slot, fontFor(P.slot, 42, 850), { fill: B.gold, from: P.at[2] + 0.3 });
  } });
}
