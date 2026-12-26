// tunnel-view: two nodes joined by one to three tunnels, packets moving inside them, and a cut-away packet. Use it for GTP tunnels, TEIDs and "a packet inside a packet".
// Views: 'setup' (request goes from top node to bottom node, reply returns, then the tunnels appear), 'flow' (each tunnel carries its own colour of packets), 'inside' (one packet opened: outer layer first, the user's packet in the middle).
// layers go from the outermost to the innermost, two to four of them; use them only with the 'inside' view. outer names what all tunnels share, for example "UDP port 2152". One tunnel shows one direction, because each receiving end gives out its own TEID.
// text is one short line per stage (up to 28 characters). Tunnel labels up to 9 characters, layer labels up to 22.
// params: { title?, top?:{kind,label?}, bottom?:{kind,label?}, tunnels?:[{label}], outer?, direction?:'down'|'up', layers?:[strings], stages:[{t, view, text}], duration? }
import { el, words, stage, icon, parcel, strip, fontFor, clamp, ease, lerp, NAME, BODY, BG, GOLD, GREY, INK } from '../../scene-lib/net-art.js';
const COLS = ['#38bdf8', '#fbbf24', '#34d399'], VIEWS = ['setup', 'flow', 'inside'];
export function mount(root, params = {}) {
  const P = { title: 'One tunnel per session', top: { kind: 'sgsn' }, bottom: { kind: 'ggsn' }, tunnels: [{ label: 'TEID A' }, { label: 'TEID B' }], direction: 'down', layers: ['Outer IP', 'UDP', 'GTP: TEID', "Phone's IP packet"], ...params }, stages = P.stages ?? [{ t: 0, view: 'setup', text: 'Set up the tunnels' }, { t: 3, view: 'flow', text: 'Each session has its own' }, { t: 6, view: 'inside', text: 'A packet inside a packet' }];
  if (P.tunnels.length < 1 || P.tunnels.length > 3) throw new Error('tunnels: use one to three'); if (P.layers.length < 2 || P.layers.length > 4) throw new Error('layers: use two to four'); stages.forEach((s) => { if (!VIEWS.includes(s.view)) throw new Error(`unknown view "${s.view}"; use ${VIEWS.join(', ')}`); });
  if (!['down', 'up'].includes(P.direction)) throw new Error('direction must be down or up');
  const svg = stage(root, P.title), duration = P.duration ?? stages.at(-1).t + 3, flow = el('g', {}, svg), Y0 = 610, Y1 = 1080, n = P.tunnels.length, X = P.tunnels.map((_, i) => 540 + (i - (n - 1) / 2) * 270);
  const node = (o, y, ly) => { icon(flow, o.kind).setAttribute('transform', `translate(540 ${y}) scale(1.1)`); const t = o.label ?? NAME[o.kind]; words(flow, 790, ly, t, fontFor(t, 46, 300)); }; node(P.top, 458, 474); node(P.bottom, 1215, 1231);
  const half = (n * 270) / 2 + 22, share = P.outer ? el('g', {}, flow) : null; if (share) { el('rect', { x: 540 - half, y: Y0 - 36, width: 2 * half, height: Y1 - Y0 + 72, rx: 40, fill: 'rgba(148,163,184,0.08)', stroke: '#94a3b8', 'stroke-width': 4, 'stroke-dasharray': '16 12' }, share); }
  const T = P.tunnels.map((t, i) => { const g = el('g', {}, flow), c = COLS[i], x = X[i]; el('rect', { x: x - 95, y: Y0, width: 190, height: Y1 - Y0, rx: 44, fill: c, 'fill-opacity': 0.12, stroke: c, 'stroke-width': 7 }, g); el('ellipse', { cx: x, cy: Y0 + 12, rx: 74, ry: 18, fill: BG, stroke: c, 'stroke-width': 5 }, g); el('ellipse', { cx: x, cy: Y1 - 12, rx: 74, ry: 18, fill: BG, stroke: c, 'stroke-width': 5 }, g);
    const dots = [0, 1, 2].map((k) => { const d = el('g', {}, g); el('rect', { x: -33, y: -23, width: 66, height: 46, rx: 8, fill: c, stroke: BG, 'stroke-width': 5 }, d); el('path', { d: 'M -25 -14 L 0 6 L 25 -14', fill: 'none', stroke: BG, 'stroke-width': 5 }, d); return { d, k, down: P.direction === 'down' }; });
    el('rect', { x: x - 86, y: 813, width: 172, height: 64, rx: 18, fill: BG, stroke: c, 'stroke-width': 5 }, g); words(g, x, 858, t.label, fontFor(t.label, 38, 158, 24), { fill: c }); return { g, x, dots }; });
  if (P.outer) { const w = Math.min(620, P.outer.length * 25 + 60); el('rect', { x: 540 - w / 2, y: Y0 - 62, width: w, height: 52, rx: 26, fill: BG, stroke: '#94a3b8', 'stroke-width': 4 }, share); words(share, 540, Y0 - 25, P.outer, fontFor(P.outer, 32, w - 30), { fill: '#cbd5e1' }); flow.appendChild(share); }
  const line = el('line', { x1: 540, y1: 550, x2: 540, y2: 1130, stroke: GOLD, 'stroke-width': 8, 'stroke-dasharray': '4 20', 'stroke-linecap': 'round' }, flow), req = parcel(flow, 'ask'), rep = parcel(flow, 'ok');
  // the opened packet: nested boxes
  const inside = el('g', {}, svg), m = P.layers.length, H = P.layers.map((s, i) => { const g = el('g', {}, inside), pad = i * 44, last = i === m - 1, y = 480 + i * 122, h = 760 - i * 166, c = last ? GOLD : ['#94a3b8', '#38bdf8', '#a78bfa'][i]; el('rect', { x: 110 + pad, y, width: 860 - 2 * pad, height: h, rx: 32, fill: BODY, stroke: c, 'stroke-width': 7 }, g); words(g, 540, last ? y + h / 2 + 18 : y + 78, s, fontFor(s, 50, 800 - 2 * pad), { fill: last ? GOLD : INK }); return g; });
  const say = strip(svg, stages), firstSetup = stages.find((s) => s.view === 'setup')?.t;
  function seek(t) {
    let i = 0; stages.forEach((s, k) => { if (t >= s.t) i = k; }); const s = stages[i], u = t - s.t, end = stages[i + 1]?.t ?? duration, isIn = s.view === 'inside', cross = i ? ease(u / 0.35) : 1, wasIn = stages[i - 1]?.view === 'inside';
    inside.setAttribute('opacity', isIn ? cross : wasIn ? 1 - cross : 0); flow.setAttribute('opacity', isIn ? (i && !wasIn ? 1 - cross : 0) : i && wasIn ? cross : 1);
    const step = Math.min(0.8, (end - s.t - 0.6) / m); H.forEach((g, k) => g.setAttribute('opacity', isIn ? ease((u - 0.1 - k * step) / 0.35).toFixed(3) : wasIn ? 1 : 0));
    const setting = s.view === 'setup', leg = Math.min(1.1, (end - s.t) / 3.2), a = u / leg, open = setting ? ease((u - 2 * leg) / 0.5) : firstSetup === undefined || t >= firstSetup ? 1 : 0;
    line.setAttribute('opacity', setting ? (1 - open).toFixed(3) : 0); req.setAttribute('transform', `translate(540 ${lerp(585, 1115, ease(a)).toFixed(1)})`); req.setAttribute('opacity', setting && a < 1 ? 1 : 0); rep.setAttribute('transform', `translate(540 ${lerp(1115, 585, ease(a - 1)).toFixed(1)})`); rep.setAttribute('opacity', setting && a >= 1 && a < 2.1 ? 1 : 0);
    if (share) share.setAttribute('opacity', open.toFixed(3));
    T.forEach((x, j) => { x.g.setAttribute('opacity', open.toFixed(3)); x.dots.forEach(({ d, k, down }) => { const p = ((t * 0.32 + k / 3 + j * 0.13) % 1 + 1) % 1, q = down ? p : 1 - p; d.setAttribute('transform', `translate(${x.x} ${lerp(Y0 + 45, Y1 - 45, q).toFixed(1)})`); d.setAttribute('opacity', s.view === 'flow' || isIn ? Math.min(1, p * 8, (1 - p) * 8).toFixed(3) : 0); }); });
    say(t);
  }
  seek(0); return { seek, duration };
}
