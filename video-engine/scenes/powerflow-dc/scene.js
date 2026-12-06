// powerflow-dc: mains -> rectifiers -> DC bus -> load, battery on the bus. Stages drive which links carry power.
// params: { title?, stages:[{t, label, mains:bool, rect:bool, batt:'charge'|'discharge'|'idle', load:bool, volts?:string}], duration? }
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const DEFAULT = [
  { t: 0.5, label: 'Normal: mains feeds everything', mains: true, rect: true, batt: 'charge', load: true },
  { t: 3, label: 'Mains fails', mains: false, rect: true, batt: 'idle', load: true },
  { t: 4.5, label: 'Rectifiers drop out', mains: false, rect: false, batt: 'idle', load: true },
  { t: 6, label: 'Batteries take the load', mains: false, rect: false, batt: 'discharge', load: true },
  { t: 9.5, label: 'Low-voltage disconnect sheds load', mains: false, rect: false, batt: 'discharge', load: false },
];
export function mount(root, params = {}) {
  const stages = params.stages ?? DEFAULT, natural = params.duration ?? stages.at(-1).t + 2.5, W = 1080, H = 1920;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 250, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 60, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  // layout: column of boxes, power flows top to bottom; battery to the side of the bus
  const box = (x, y, w, h, label) => { const g = el('g', {}, svg); const r = el('rect', { x, y, width: w, height: h, rx: 22, fill: '#1e293b', stroke: '#475569', 'stroke-width': 6 }, g); el('text', { x: x + w / 2, y: y + h / 2 + 15, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 44, 'font-weight': 600 }, g).textContent = label; return r; };
  const B = { mains: [160, 400, 400, 120], rect: [160, 640, 400, 120], bus: [160, 880, 400, 120], load: [160, 1120, 400, 120], batt: [700, 880, 240, 120] };
  const boxes = { mains: box(...B.mains, 'Mains AC'), rect: box(...B.rect, 'Rectifiers'), bus: box(...B.bus, 'DC bus'), load: box(...B.load, 'Radio load'), batt: box(...B.batt, 'Battery') };
  const link = (x1, y1, x2, y2) => ({ base: el('line', { x1, y1, x2, y2, stroke: '#334155', 'stroke-width': 12, 'stroke-linecap': 'round' }, svg), x1, y1, x2, y2 });
  const L = { m: link(360, 520, 360, 640), r: link(360, 760, 360, 880), l: link(360, 1000, 360, 1120), b: link(560, 940, 700, 940) };
  const dots = [0, 1, 2].map(() => ({ m: el('circle', { r: 14, fill: '#fbbf24' }, svg), r: el('circle', { r: 14, fill: '#fbbf24' }, svg), l: el('circle', { r: 14, fill: '#fbbf24' }, svg), b: el('circle', { r: 14, fill: '#fbbf24' }, svg) }));
  const status = el('text', { x: W / 2, y: 1360, 'text-anchor': 'middle', fill: '#fbbf24', 'font-size': 50, 'font-weight': 700 }, svg);
  const sub = el('text', { x: W / 2, y: 1425, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 36 }, svg);
  const place = (c, l, f, rev) => { const p = rev ? 1 - f : f; c.setAttribute('cx', l.x1 + (l.x2 - l.x1) * p); c.setAttribute('cy', l.y1 + (l.y2 - l.y1) * p); };
  function seek(t) {
    let k = -1; stages.forEach((s, i) => { if (t >= s.t) k = i; });
    const s = k >= 0 ? stages[k] : { label: '', mains: true, rect: true, batt: 'charge', load: true };
    const on = { m: s.mains, r: s.rect && true, l: s.load, b: s.batt !== 'idle' };
    const col = (ok, alarm) => (ok ? '#38bdf8' : alarm ? '#7f1d1d' : '#334155');
    L.m.base.setAttribute('stroke', col(on.m)); L.r.base.setAttribute('stroke', col(on.r)); L.l.base.setAttribute('stroke', col(on.l)); L.b.base.setAttribute('stroke', col(on.b));
    boxes.mains.setAttribute('stroke', s.mains ? '#38bdf8' : '#ef4444'); boxes.rect.setAttribute('stroke', s.rect ? '#38bdf8' : '#ef4444');
    boxes.bus.setAttribute('stroke', '#38bdf8'); boxes.load.setAttribute('stroke', s.load ? '#38bdf8' : '#ef4444'); boxes.batt.setAttribute('stroke', s.batt === 'discharge' ? '#fbbf24' : '#38bdf8');
    const ph = (t * 0.9) % 1;
    dots.forEach((d, i) => { const f = (ph + i / 3) % 1;
      const show = (c, v) => c.setAttribute('opacity', v ? 1 : 0);
      place(d.m, L.m, f); show(d.m, on.m); place(d.r, L.r, f); show(d.r, on.r); place(d.l, L.l, f); show(d.l, on.l); place(d.b, L.b, f, s.batt === 'discharge'); show(d.b, on.b); });
    status.textContent = s.label; sub.textContent = s.volts ?? '';
  }
  seek(0);
  return { seek, duration: natural };
}
