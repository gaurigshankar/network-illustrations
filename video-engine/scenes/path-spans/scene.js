// path-spans: the nodes on a path in a row, with coloured bars below showing which stretch each thing covers. Use it for "radio bearer vs RAB vs PDP context", who talks to whom, or where one connection ends.
// Every bar is a claim: from and to must be the real end points in the sources. Two to five nodes, left to right; one to four spans. Nodes with links:false are shown without a line between them.
// Kinds: phone tower rnc msc mgw sgsn ggsn vlr hlr auc dns server internet phonenet. Labels: node up to 8 characters, span up to 20, text one short line per span (up to 28 characters).
// params: { title?, nodes:[{id, kind, label?}], links?:boolean, spans:[{t, from, to, label, text?}], traffic?:boolean, duration? }
import { el, words, stage, icon, strip, fontFor, clamp, ease, lerp, NAME, GOLD, GREY, BG } from '../../scene-lib/net-art.js';
const COLS = ['#38bdf8', '#2dd4bf', '#a78bfa', '#fbbf24'];
export function mount(root, params = {}) {
  const P = { title: 'Which stretch is it?', nodes: [{ id: 'p', kind: 'phone' }, { id: 't', kind: 'tower' }, { id: 'r', kind: 'rnc' }, { id: 's', kind: 'sgsn' }, { id: 'g', kind: 'ggsn' }], spans: [{ t: 0.5, from: 'p', to: 'r', label: 'First part' }, { t: 2, from: 'p', to: 'g', label: 'Whole path' }], traffic: true, links: true, ...params }, n = P.nodes.length;
  if (n < 2 || n > 5) throw new Error('nodes: use two to five'); if (!P.spans.length || P.spans.length > 4) throw new Error('spans: use one to four');
  const svg = stage(root, P.title), duration = P.duration ?? P.spans.at(-1).t + 3, pitch = Math.min(260, 720 / (n - 1)), sc = Math.min(1.1, (pitch - 14) / 172), X = P.nodes.map((_, i) => 540 + (i - (n - 1) / 2) * pitch), Y = 540, at = (id) => { const i = P.nodes.findIndex((x) => x.id === id); if (i < 0) throw new Error(`no node called "${id}"`); return i; };
  if (P.links) for (let i = 1; i < n; i++) el('line', { x1: X[i - 1], y1: Y, x2: X[i], y2: Y, stroke: GREY, 'stroke-width': 9 }, svg);
  const lead = el('g', {}, svg), SLIM = { phone: 46, server: 54, tower: 56 }; P.nodes.forEach((o, i) => { const r = (SLIM[o.kind] ?? 90) * sc; el('rect', { x: X[i] - r, y: Y - 74 * sc, width: 2 * r, height: 148 * sc, fill: BG }, svg); });
  const nodes = P.nodes.map((o, i) => { const g = el('g', {}, svg); icon(g, o.kind).setAttribute('transform', `translate(${X[i]} ${Y}) scale(${sc.toFixed(3)})`); const t = o.label ?? NAME[o.kind]; words(g, X[i], Y + 126, t, fontFor(t, 38, pitch + 10, 24)); return g; });
  const k = P.spans.length, step = Math.min(210, 560 / k), y0 = 1010 - ((k - 1) * step) / 2;
  const S = P.spans.map((s, i) => { const a = at(s.from), b = at(s.to); if (a >= b) throw new Error(`span "${s.label}": from must be left of to`); const y = y0 + i * step, c = COLS[i], g = el('g', {}, svg), x1 = X[a], x2 = X[b];
    [x1, x2].forEach((x) => el('line', { x1: x, y1: Y + 146, x2: x, y2: y, stroke: c, 'stroke-width': 4, 'stroke-dasharray': '4 12', opacity: 0.55 }, lead)); const bar = el('rect', { x: x1, y: y - 20, width: x2 - x1, height: 40, rx: 20, fill: c, 'fill-opacity': 0.28, stroke: c, 'stroke-width': 6 }, g);
    const size = Math.min(42, 860 / (0.7 * s.label.length)), w = 0.7 * size * s.label.length, cx = Math.min(985 - w / 2, Math.max(95 + w / 2, (x1 + x2) / 2)); if (size < 26) throw new Error(`text too long for its place: "${s.label}"`);
    const plate = el('rect', { x: cx - w / 2, y: y + 32, width: w, height: 54, fill: BG }, g); words(g, cx, y + 73, s.label, size, { fill: c });
    return { ...s, a, b, x1, x2, y, g, bar, plate, leads: [lead.childNodes[i * 2], lead.childNodes[i * 2 + 1]], dots: [0, 1].map(() => el('circle', { r: 11, cy: y, fill: GOLD }, g)) }; });
  const say = strip(svg, P.spans);
  function seek(t) {
    let i = -1; S.forEach((s, j) => { if (t >= s.t) i = j; }); const cur = S[i];
    S.forEach((s, j) => { const p = ease((t - s.t) / 0.6), dim = j === i ? 1 : 0.55; s.g.setAttribute('opacity', p > 0 ? dim : 0); s.bar.setAttribute('width', Math.max(1, (s.x2 - s.x1) * p).toFixed(1)); s.leads.forEach((l) => l.setAttribute('opacity', (0.55 * dim * clamp(p * 2)).toFixed(3))); s.dots.forEach((d, q) => { const f = (((t - s.t) * 0.45 + q / 2) % 1 + 1) % 1; d.setAttribute('cx', lerp(s.x1 + 20, s.x2 - 20, f).toFixed(1)); d.setAttribute('opacity', P.traffic && j === i && p >= 1 ? 1 : 0); }); });
    nodes.forEach((g, j) => g.setAttribute('opacity', !cur || (j >= cur.a && j <= cur.b) ? 1 : 0.4)); say(t);
  }
  seek(0); return { seek, duration };
}
