// city-3d: a real 3D night city. One transmission leaves the Node B and reaches a large phone by three paths: straight, and off two buildings; longer paths arrive later. Everything is calculated (one speed, mirror-rule bounces, no path through a building). Not to scale. view 'paths' shows the echoes arriving; view 'answer' shows the same city with a green tick over the phone and up to two cards.
// full-bleed: the city fills the picture to the edges on purpose; labels and the phone are kept in the phone-safe area by the scene itself.
// question: the second at which a large gold question mark appears beside the phone.
// Use it for the idea of multipath only. It has no distances and no nanoseconds. Pulses land about 1.85, 2.35 and 2.95 s after send.
// steps: banner lines (up to 28 characters); cards (view 'answer' only, replace the banner): {t, head, text, tone:'yes'|'info'}.
// params: { title?, view:'paths'|'answer', send?, notes?:[{t,text}], steps?:[{t,text}], cards?:[{t,head,text,tone}], tick?, question?, duration? }
import { el, words, fontFor, clamp, ease } from '../../scene-lib/net-art.js';
import { T, B, V, FPS, col, seeded, track, mat, box, ball, rod, merged, halo, lamps, camera, mount3d, frameText } from '../../scene-lib/three-kit.js';
const F = (t) => t * FPS, SIG = [B.cyan, B.violet, B.pink, B.teal], rad = T.MathUtils.degToRad;
const need = (ok, why) => { if (!ok) throw new Error(why); };
const base = () => { const s = new T.Scene(), root = new T.Group(); s.background = col(B.background); s.add(root); return [s, root, []]; };

function city(send) {
  const [scene, root, run] = base(); scene.fog = new T.Fog(B.background, 75, 170); const add = (...o) => (root.add(...o), o[0]), M = { matt: true };
  const TX = V(-9, 16, 15.6), RX = V(2, -14, 4.2), late = [1.85, 2.35, 2.95], speed = RX.distanceTo(TX) / late[0];     // one speed; walls are placed so that each echo lands on its word
  const wall = (t, side) => (TX.x + RX.x + side * Math.sqrt((speed * t) ** 2 - (RX.y - TX.y) ** 2 - (RX.z - TX.z) ** 2)) / 2;
  const bounce = (w) => { const im = V(2 * w - TX.x, TX.y, TX.z), k = (w - im.x) / (RX.x - im.x); need(k > 0 && k < 1, 'bounce point is not between the two ends'); return im.lerp(RX, k); };
  const WE = wall(late[1], 1), WW = wall(late[2], -1), P1 = bounce(WE), P2 = bounce(WW), routes = [[TX, RX], [TX, P1, RX], [TX, P2, RX]];
  const big = [{ p: [WE + 2.5, P1.y, 7.5], d: [5, 11, 15] }, { p: [WW - 2.5, P2.y, 8], d: [5, 11, 16] }], site = { p: [TX.x, TX.y, 5], d: [6.4, 6.4, 10] }, solid = [...big, site];
  const near = (x, y, w) => routes.some((q) => q.slice(1).some((b, i) => { for (let k = 0; k <= 60; k++) { const p = q[i].clone().lerp(b, k / 60); if (Math.abs(p.x - x) < w && Math.abs(p.y - y) < w) return true; } return false; }));
  const R = seeded(80), U = (a, b) => a + (b - a) * R(), dark = [site], mid = [], roof = [], lit = [], dim = [];
  for (let x = -74; x < 79; x += 8) for (let y = -52; y < 125; y += 8) {
    if (big.some((w) => Math.abs(x - w.p[0]) < 6.6 && Math.abs(y - w.p[1]) < 9.5) || near(x, y, 4.6) || (Math.abs(x - RX.x) < 7 && y > -34 && y < -10)) continue;     // an open square, so nothing hides the phone
    const h = y < -14 ? U(1.6, 3.2) : U(3.5, 10) + Math.max(0, y - 40) * 0.08, b = { p: [x, y, h / 2], d: [5.6, 5.6, h] }; (R() < 0.68 ? dark : mid).push(b); solid.push(b);
    if (R() < 0.6) roof.push({ p: [x + U(-1.4, 1.4), y + U(-1.4, 1.4), h + 0.35], d: [1.5, 1.2, 0.8], bev: 0.05 });
    for (let l = 0; l < Math.floor((h - 0.8) / 1.5); l++) for (const c of [-1.8, -0.6, 0.6, 1.8]) if (y < 75 && R() < 0.5) (R() < 0.42 ? lit : dim).push({ p: [x + c, y - 2.82, 1 + l * 1.5], d: [0.62, 0.05, 0.72], bev: 0 });
  }
  for (const w of big) for (let l = 0; l < 8; l++) dim.push({ p: [w.p[0], w.p[1] - 5.52, 1.4 + l * 1.7], d: [4, 0.05, 0.7], bev: 0 });
  add(merged(dark, mat(B.surface, 0.45, M)), merged(mid, mat(B.idle, 0.4, M)), merged(big, mat(B.idle, 0.6, M)), merged(roof, mat(B.surface, 0.5, M)), merged(lit, mat(B.grey_light, 0.5, M)), merged(dim, mat(B.grey, 0.35, M)));
  const ground = new T.Mesh(new T.PlaneGeometry(420, 420), mat(B.background, 0.6, M)); ground.position.y = 60; ground.receiveShadow = true; add(ground);
  add(merged(Array.from({ length: 25 }, (_, k) => ({ p: [RX.x - 6.8, (k - 9) * 4 - 14, 0.03], d: [0.16, 1.8, 0.04], bev: 0 })), mat(B.grey, 0.4, M)));
  const st = mat(B.steel, 0.15), leg = (a, z) => { const t = (a * Math.PI * 2) / 3 + 0.5, r = 1.1 - (z - 10) * 0.121; return [TX.x + r * Math.cos(t), TX.y + r * Math.sin(t), z]; };           // Node B: lattice mast with three panels
  for (let a = 0; a < 3; a++) { add(rod(leg(a, 10), leg(a, 17), 0.11, st)); for (const z of [11.2, 12.6, 14]) add(rod(leg(a, z), leg(a + 1, z), 0.06, st)); const t = (a * Math.PI * 2) / 3 - Math.PI / 2, p = add(box([TX.x + 1.25 * Math.cos(t), TX.y + 1.25 * Math.sin(t), 15.6], [0.75, 0.3, 3], mat(B.cyan, 0.5), 0.1)); p.rotation.z = t + Math.PI / 2; }
  const phone = add(new T.Group()); phone.position.copy(RX); phone.rotation.set(rad(-28), 0, rad(5), 'ZYX'); const sm = mat(B.background, 0.6); sm.emissive = col(B.idle);
  phone.add(box([0, 0, 0], [3.9, 0.42, 7.4], mat(B.muted, 0.25), 0.2, 5), box([0, -0.23, 0], [3.4, 0.05, 6.7], sm, 0.02)); for (let k = 0; k < 4; k++) phone.add(box([-0.9 + k * 0.6, -0.29, -0.6 + k * 0.22], [0.38, 0.05, 0.7 + k * 0.44], mat(B.green, 0.7), 0.02));
  const flash = [], got = [];
  routes.forEach((q, i) => {
    const L = [0]; q.slice(1).forEach((b, k) => L.push(L[k] + b.distanceTo(q[k]))); const f = L.map((d) => (send + d / speed) * FPS), end = f.at(-1); need(Math.abs(end - (send + late[i]) * FPS) < 0.01, 'arrival time is wrong'); got.push(+(end / FPS).toFixed(2));
    const m = mat(SIG[i], 0.8), legs = q.slice(1).map((b, k) => add(rod(q[k], b, 0.11, m))), joints = q.slice(1, -1).map((b) => add(ball(b, 0.11, m))), pulse = add(ball(TX, 0.85, mat(SIG[i], 0.8))), h = add(halo(SIG[i], 4.6)), pos = track(f.map((x, k) => [x, q[k].toArray()]), 'linear');
    legs.concat(joints).forEach((o) => (o.castShadow = false));
    run.push((x) => { const p = V(...pos(x)), on = x >= Math.ceil(f[0]) && x < Math.ceil(end) + 1; pulse.visible = h.visible = on; pulse.position.copy(p); h.position.copy(p); legs.forEach((o, k) => { o.visible = x > f[k]; if (o.visible) o.to(q[k].toArray(), x >= f[k + 1] ? q[k + 1].toArray() : p.toArray()); }); joints.forEach((o, k) => (o.visible = x > f[k + 1])); }); flash.push(track([[end - 1, 0], [end + 2, 1], [end + 9, 0]], 'linear'));
  });
  run.push((x) => { sm.emissiveIntensity = 0.6 + 2 * Math.max(...flash.map((g) => g(x))); });
  // the whole pulse must fit past every building; only the bounce wall may be touched, at the bounce
  routes.forEach((q, i) => q.slice(1).forEach((b, k) => { const a = q[k], ln = a.distanceTo(b), d = b.clone().sub(a).divideScalar(ln); for (let s = 0; s <= ln; s += 0.1) { const p = a.clone().addScaledVector(d, s); solid.forEach((w, n) => { const g = Math.hypot(...['x', 'y', 'z'].map((c, j) => Math.max(0, Math.abs(p[c] - w.p[j]) - w.d[j] / 2))); need(g >= 0.95 || (n === i - 1 && p.distanceTo(q[1]) <= 0.95 / Math.abs(d.x) + 0.2), `path ${i}: the pulse touches building ${n}`); }); } }));
  lamps(scene, [-30, -50, 60], 1.75, 0.35, 85); return { scene, root, run, add, TX, RX, P1, P2, note: `arrivals ${got.join(' / ')} s, clear of ${solid.length} buildings` };
}

const paths = (send) => { const c = city(send); return { ...c, cam: camera([[0, [16, -64, 50], [-6, -1, 3.5]], [153, [9, -60, 44], [-6, -1, 3.5]]], { lens: 29 }), keys: { node_b: c.TX, phone: c.RX, bounce_1: c.P1, bounce_2: c.P2 }, safe: [0, 153] }; };
const answer = (send, tick) => { const c = city(send), k = tick * FPS, g = c.add(new T.Group()), m = mat(B.green, 0.8), P = [[-1.15, 0, 0.1], [-0.3, 0, -0.85], [1.35, 0, 1.15]], up = V(0, 0, 6.6); g.add(rod(P[0], P[1], 0.27, m), rod(P[1], P[2], 0.27, m), ...P.map((p) => ball(p, 0.27, m))); g.position.copy(c.RX).add(up); const s = track([[k, 0.001], [k + 6, 1.1], [k + 10, 1]]); c.run.push((f) => { g.visible = f >= k; g.scale.setScalar(s(f)); });
  return { ...c, cam: camera([[0, [9, -60, 44], [-6, -1, 3.5]], [42, [1, -60, 41], [-5, -9, 4]], [220, [0.6, -59.6, 40.6], [-5, -9, 4]]], { lens: 29 }), keys: { node_b: c.TX, phone: c.RX, bounce_1: c.P1, bounce_2: c.P2, tick: c.RX.clone().add(up) }, safe: [44, 220] }; };
export function mount(root, params = {}) {
  const { title = 'One signal, many arrivals', view = 'paths', send = view === 'answer' ? -1.475 : 0.35, notes = [{ t: 0, text: 'Not to scale' }], steps = [], cards = [], tick = 1.275, question, duration = view === 'answer' ? 7.3 : 5.1 } = params;
  need(['paths', 'answer'].includes(view), `unknown view "${view}"; use paths or answer`); need(cards.length <= 2 && (view === 'answer' || !cards.length), 'cards: up to two, and only in view answer'); need(!(cards.length && steps.length), 'use steps or cards, not both'); for (const c of cards) need(['yes', 'info'].includes(c.tone), `unknown tone "${c.tone}"; use yes or info`);
  return mount3d(root, { from: 0, duration, shot: () => (view === 'paths' ? paths(send) : answer(send, tick)), dim: (f) => (view === 'paths' ? clamp((duration * FPS - 1 - f) / 3) : clamp(f / 3)), draw: (svg, t, a) => {
    const txt = frameText(svg, t, { title, notes, steps }); txt(a.node_b[0] - 128, a.node_b[1] - 36, 'Node B', 36); if (view === 'paths') txt(a.phone[0], a.phone[1] + 168, 'Phone', 36); else txt(a.phone[0] - 150, a.phone[1] + 92, 'Phone', 36);
    if (question !== undefined) txt(790, 1010, '?', 150, { fill: B.gold, from: question });
    cards.forEach((c, i) => { const o = ease((t - c.t) / 0.3), y = 1328 - (cards.length - 1 - i) * 122, k = c.tone === 'yes' ? B.green : B.violet; if (o <= 0) return; const g = el('g', { opacity: o }, svg); el('rect', { x: 95, y, width: 890, height: 112, rx: 24, fill: B.surface, 'fill-opacity': 0.95, stroke: k, 'stroke-width': 4 }, g); words(g, 540, y + 49, c.head, fontFor(c.head, 40, 850)); words(g, 540, y + 93, c.text, fontFor(c.text, 34, 850), { fill: k }); });
  } });
}
