// net-map: illustrated 3G access-and-core map (phones, towers with sector panels, RNC rack, CS and PS cores).
// Pure function of t. Phone-safe: content in x 90..990, y 300..1440.
// params: { title, reveal?:{id:seconds}, focus?:[{t, ids:[...]}], labels?:{uu,iub,iucs,iups,rnc,towers,cs,ps,utran}, duration? }
// ids: phones uu towers iub rnc iucs iups cs ps utran. Before the first focus entry everything revealed is lit; after it, unfocused items dim.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const IDS = ['utran', 'phones', 'uu', 'towers', 'iub', 'rnc', 'iucs', 'iups', 'cs', 'ps', 'iur', 'rnc2'];
export function mount(root, params = {}) {
  const two = !!params.twoRnc;
  const W = 1080, H = 1920, natural = params.duration ?? 6;
  const reveal = Object.fromEntries(IDS.map((k) => [k, params.reveal?.[k] ?? 0]));
  const focus = params.focus ?? [];
  const L = { uu: 'Uu', iub: 'Iub', iucs: 'Iu-CS', iups: 'Iu-PS', rnc: two ? 'RNC 1' : 'RNC', rnc2: 'RNC 2', iur: 'Iur', towers: 'Node B', cs: 'CS core', ps: 'PS core', utran: 'UTRAN', ...(params.labels ?? {}) };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 330, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 56, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  const dots = el('g', {}, svg);
  const G = {}; IDS.forEach((k) => { G[k] = el('g', {}, svg); });
  const TX = [270, 540, 810], RX = two ? [330, 330, 750] : [440, 540, 640];
  // UTRAN boundary
  el('rect', { x: 110, y: 575, width: 860, height: 545, rx: 36, fill: 'rgba(56,189,248,0.06)', stroke: '#38bdf8', 'stroke-width': 4, 'stroke-dasharray': '18 14' }, G.utran);
  el('text', { x: 140, y: two ? 1113 : 1092, fill: '#38bdf8', 'font-size': two ? 30 : 38, 'font-weight': 700 }, G.utran).textContent = L.utran;
  // phones
  TX.forEach((x) => { el('rect', { x: x - 30, y: 430, width: 60, height: 98, rx: 12, fill: '#1e293b', stroke: '#94a3b8', 'stroke-width': 5 }, G.phones); el('rect', { x: x - 21, y: 444, width: 42, height: 64, rx: 5, fill: '#0f172a' }, G.phones); el('circle', { cx: x, cy: 517, r: 4, fill: '#94a3b8' }, G.phones); });
  // Uu radio links (dashed) + chip
  const uuLines = TX.map((x) => el('line', { x1: x, y1: 535, x2: x, y2: 640, stroke: '#38bdf8', 'stroke-width': 6, 'stroke-dasharray': '10 12', 'stroke-linecap': 'round' }, G.uu));
  chip(G.uu, 540, 588, L.uu, 110);
  // towers: lattice mast + three sector panels
  TX.forEach((x) => { const y = 650;
    el('path', { d: `M ${x - 38} ${y + 150} L ${x} ${y + 20} L ${x + 38} ${y + 150} M ${x - 24} ${y + 100} L ${x + 24} ${y + 100} M ${x - 14} ${y + 60} L ${x + 14} ${y + 60}`, fill: 'none', stroke: '#cbd5e1', 'stroke-width': 6, 'stroke-linejoin': 'round' }, G.towers);
    [[-34, 0], [0, -8], [34, 0]].forEach(([dx, dy]) => el('rect', { x: x + dx - 9, y: y + 4 + dy, width: 18, height: 40, rx: 4, fill: '#38bdf8' }, G.towers));
    el('text', { x, y: y + 200, 'text-anchor': 'middle', fill: '#cbd5e1', 'font-size': 38 }, G.towers).textContent = L.towers; });
  // Iub links
  const iub = TX.map((x, i) => ({ x1: x, y1: 870, x2: RX[i], y2: 965 }));
  iub.forEach((l) => el('line', { ...pt(l), stroke: '#475569', 'stroke-width': 8, 'stroke-linecap': 'round' }, G.iub));
  chip(G.iub, 540, 915, L.iub, 130);
  // RNC rack(s)
  const rack = (g, cx, label) => { el('rect', { x: cx - 140, y: 965, width: 280, height: 125, rx: 18, fill: '#1e293b', stroke: '#38bdf8', 'stroke-width': 6 }, g);
    [0, 1, 2].forEach((i) => el('circle', { cx: cx - 104 + i * 26, cy: 1000, r: 7, fill: i === 1 ? '#fbbf24' : '#34d399' }, g));
    el('text', { x: cx, y: 1066, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 46, 'font-weight': 700 }, g).textContent = label; };
  rack(G.rnc, two ? 330 : 540, L.rnc);
  if (two) { rack(G.rnc2, 750, L.rnc2); el('line', { x1: 470, y1: 1028, x2: 610, y2: 1028, stroke: '#475569', 'stroke-width': 8, 'stroke-linecap': 'round' }, G.iur); chip(G.iur, 540, 1028, L.iur, 120); }
  // Iu links
  const iucs = { x1: 470, y1: 1090, x2: 330, y2: 1262 }, iups = { x1: 610, y1: 1090, x2: 750, y2: 1262 };
  el('line', { ...pt(iucs), stroke: '#475569', 'stroke-width': 8, 'stroke-linecap': 'round' }, G.iucs); chip(G.iucs, 372, 1176, L.iucs, 150);
  el('line', { ...pt(iups), stroke: '#475569', 'stroke-width': 8, 'stroke-linecap': 'round' }, G.iups); chip(G.iups, 708, 1176, L.iups, 150);
  // cores
  core(G.cs, 330, L.cs); core(G.ps, 750, L.ps);
  function core(g, cx, label) { el('path', { d: `M ${cx - 130} 1385 a 36 36 0 0 1 14 -66 a 56 56 0 0 1 104 -22 a 44 44 0 0 1 68 28 a 34 34 0 0 1 2 60 z`, fill: '#1e293b', stroke: '#a78bfa', 'stroke-width': 6, 'stroke-linejoin': 'round' }, g); el('text', { x: cx, y: 1364, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 34, 'font-weight': 700 }, g).textContent = label; }
  function chip(g, cx, cy, text, w0) { const w = Math.max(w0, text.length * 24 + 48); el('rect', { x: cx - w / 2, y: cy - 28, width: w, height: 52, rx: 26, fill: '#0f172a', stroke: '#fbbf24', 'stroke-width': 4 }, g); el('text', { x: cx, y: cy + 12, 'text-anchor': 'middle', fill: '#fbbf24', 'font-size': 38, 'font-weight': 700 }, g).textContent = text; }
  function pt(l) { return { x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2 }; }
  // traffic dots
  const iurL = { x1: 470, y1: 1028, x2: 610, y2: 1028 };
  const paths = { ...(two ? { iur: [iurL] } : {}), uu: TX.map((x) => ({ x1: x, y1: 535, x2: x, y2: 640 })), iub, iucs: [iucs], iups: [iups] };
  const dotEls = {}; Object.keys(paths).forEach((k) => { dotEls[k] = paths[k].map(() => [0, 1].map(() => el('circle', { r: 10, fill: '#fbbf24' }, dots))); });
  function seek(t) {
    let act = null; for (const f of focus) if (t >= f.t) act = new Set(f.ids);
    const lit = (id) => (act ? act.has(id) : true);
    IDS.forEach((k) => { if (k === 'rnc2' && !two) { G[k].setAttribute('opacity', 0); return; } const a = clamp((t - reveal[k]) / 0.45); G[k].setAttribute('opacity', a * (lit(k) ? 1 : 0.3)); });
    uuLines.forEach((ln) => ln.setAttribute('stroke-dashoffset', (-t * 30).toFixed(1)));
    Object.keys(paths).forEach((k) => { const on = t >= reveal[k] + 0.4 && lit(k);
      paths[k].forEach((l, i) => dotEls[k][i].forEach((c, j) => { const p = ((t * 0.65 + j * 0.5 + i * 0.17) % 1 + 1) % 1; c.setAttribute('cx', l.x1 + (l.x2 - l.x1) * p); c.setAttribute('cy', l.y1 + (l.y2 - l.y1) * p); c.setAttribute('opacity', on ? 1 : 0); })); });
  }
  seek(0);
  return { seek, duration: natural };
}
