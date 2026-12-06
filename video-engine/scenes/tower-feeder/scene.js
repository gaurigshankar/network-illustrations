// tower-feeder: radio on the ground vs at the tower top. Pure function of t (seconds); no timers, CSS animation or randomness.
// params: { title?, note?, stages:[{t, layout:'ground'|'top'}], meter?:true, highlight?:'fibre', duration? }
// Illustrative only: the signal-strength bar is a qualitative picture, not a measured value.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const lerp = (a, b, f) => a + (b - a) * f;
export function mount(root, params = {}) {
  const W = 1080, H = 1920, CX = 540, TRANS = 1.4, N = 4;
  const stages = params.stages ?? [{ t: 0, layout: 'top' }], showMeter = params.meter !== false, natural = params.duration ?? ((stages.at(-1)?.t ?? 0) + 4);
  const Y = { ground: 1330, top: 790 }, ANT_BOTTOM = 690, CAB_TOP = 1270, RH = 90;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 250, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 60, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  el('text', { x: W / 2, y: 325, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 44 }, svg).textContent = params.note ?? '';
  // tower lattice
  const tl = el('g', { stroke: '#334155', 'stroke-width': 8, 'stroke-linecap': 'round' }, svg);
  el('line', { x1: 440, y1: 730, x2: 440, y2: CAB_TOP, }, tl); el('line', { x1: 640, y1: 730, x2: 640, y2: CAB_TOP }, tl);
  for (let y = 730; y < CAB_TOP - 60; y += 120) { el('line', { x1: 440, y1: y, x2: 640, y2: y + 120 }, tl); el('line', { x1: 640, y1: y, x2: 440, y2: y + 120 }, tl); }
  // antenna and cabinet
  el('rect', { x: 470, y: 520, width: 140, height: ANT_BOTTOM - 520, rx: 14, fill: '#1e293b', stroke: '#38bdf8', 'stroke-width': 6 }, svg);
  el('text', { x: 760, y: 615, 'text-anchor': 'start', fill: '#e2e8f0', 'font-size': 44, 'font-weight': 700 }, svg).textContent = 'Antenna';
  el('rect', { x: 330, y: CAB_TOP, width: 420, height: 150, rx: 18, fill: '#1e293b', stroke: '#64748b', 'stroke-width': 6 }, svg);
  el('text', { x: 780, y: CAB_TOP + 100, 'text-anchor': 'start', fill: '#e2e8f0', 'font-size': 44, 'font-weight': 700 }, svg).textContent = 'Cabinet';
  // cables, radio
  const coax = el('line', { x1: CX, x2: CX, stroke: '#fb923c', 'stroke-width': 16, 'stroke-linecap': 'round' }, svg);
  const fibre = el('line', { x1: CX, x2: CX, stroke: '#2dd4bf', 'stroke-width': params.highlight === 'fibre' ? 14 : 6, 'stroke-linecap': 'round' }, svg);
  const radio = el('rect', { x: CX - 120, width: 240, height: RH, rx: 16, fill: '#0b3b4f', stroke: '#fbbf24', 'stroke-width': 7 }, svg);
  const radioTxt = el('text', { x: CX, 'text-anchor': 'middle', fill: '#fbbf24', 'font-size': 48, 'font-weight': 700 }, svg); radioTxt.textContent = 'Radio';
  const cLab = el('text', { x: 700, fill: '#fb923c', 'font-size': 40, 'font-weight': 700, 'text-anchor': 'start' }, svg), fLab = el('text', { x: 700, fill: '#2dd4bf', 'font-size': 40, 'font-weight': 700, 'text-anchor': 'start' }, svg);
  const dotsC = Array.from({ length: N }, () => el('circle', { r: 14, fill: '#fed7aa', cx: CX }, svg)), dotsF = Array.from({ length: N }, () => el('circle', { r: 9, fill: '#99f6e4', cx: CX }, svg));
  // meter
  const mg = el('g', {}, svg);
  el('text', { x: 140, y: 405, fill: '#e2e8f0', 'font-size': 40, 'font-weight': 700 }, mg).textContent = 'Signal reaching the antenna';
  el('rect', { x: 140, y: 425, width: 800, height: 44, rx: 10, fill: '#1e293b', stroke: '#475569', 'stroke-width': 4 }, mg);
  const bar = el('rect', { x: 144, y: 429, height: 36, rx: 7 }, mg); if (!showMeter) mg.setAttribute('opacity', 0);
  const maxLen = Y.ground - RH / 2 - ANT_BOTTOM;
  const radioY = (t) => { let cur = stages[0], prev = stages[0]; for (const s of stages) if (t >= s.t) { prev = cur; cur = s; } const f = cur === stages[0] ? 1 : ease((t - cur.t) / TRANS); return lerp(Y[(cur === prev ? cur : prev).layout], Y[cur.layout], f); };
  function seek(t) {
    const ry = radioY(t), top = ry - RH / 2, bottom = ry + RH / 2;
    radio.setAttribute('y', top); radioTxt.setAttribute('y', ry + 17);
    coax.setAttribute('y1', top); coax.setAttribute('y2', ANT_BOTTOM);
    const clen = top - ANT_BOTTOM, flen = CAB_TOP - bottom, remaining = 1 - 0.78 * Math.min(1, clen / maxLen);
    fibre.setAttribute('y1', bottom); fibre.setAttribute('y2', CAB_TOP); fibre.setAttribute('opacity', flen > 12 ? 1 : 0);
    cLab.setAttribute('y', (top + ANT_BOTTOM) / 2 + 14); cLab.textContent = clen > 160 ? 'Coax cable' : clen > 20 ? 'Short jumper' : '';
    fLab.setAttribute('y', (bottom + CAB_TOP) / 2 + 14); fLab.textContent = flen > 160 ? 'Fibre' : '';
    const ph = (t * 0.45) % 1;
    dotsC.forEach((d, i) => { const s = (ph + i / N) % 1; d.setAttribute('cy', top - s * clen); d.setAttribute('opacity', clen > 8 ? 1 - (1 - remaining) * s : 0); });
    dotsF.forEach((d, i) => { const s = (ph + i / N) % 1; d.setAttribute('cy', CAB_TOP - s * flen); d.setAttribute('opacity', flen > 12 ? 1 : 0); });
    bar.setAttribute('width', 792 * remaining); bar.setAttribute('fill', remaining > 0.7 ? '#34d399' : remaining > 0.4 ? '#fbbf24' : '#f87171');
  }
  seek(0);
  return { seek, duration: natural };
}
