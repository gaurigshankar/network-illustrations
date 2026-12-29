// state-timeline: up to 6 large stacked cards, lit one after another; earlier cards keep their detail, so items can be compared.
// focus moves the highlight back to an earlier card (0 is the top) once all cards are lit, for example to end on the middle one.
// params: { title?, states:[{t, label, detail?}], focus?:[{t, card}], duration? }  Label up to 20 characters, detail up to 30.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
export function mount(root, params = {}) {
  const states = params.states ?? [{ t: 0.5, label: 'State A' }, { t: 2.5, label: 'State B' }, { t: 4.5, label: 'State C' }], natural = params.duration ?? states.at(-1).t + 2.5, W = 1080, H = 1920;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 330, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 56, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  // cards share y 410..1400 and sit in the middle of it when there are few
  const n = states.length, gap = 36, h = Math.min(270, (990 - gap * (n - 1)) / n), y0 = 410 + (990 - n * h - gap * (n - 1)) / 2, x = 110, w = 860, cx = x + 90, tx = x + 170, room = w - 210;
  const size = (s, max) => Math.min(max, room / (0.68 * Math.max(1, String(s).length)));   // DejaVu Sans Bold is about 0.68 em a character
  const items = states.map((s, i) => { const y = y0 + i * (h + gap), mid = y + h / 2, lf = size(s.label, Math.min(66, h * 0.36)), df = s.detail ? size(s.detail, Math.min(48, h * 0.26)) : 0;
    const link = i ? el('line', { x1: cx, y1: y - gap, x2: cx, y2: y, stroke: '#38bdf8', 'stroke-width': 10 }, svg) : null;
    const r = el('rect', { x, y, width: w, height: h, rx: 28, 'stroke-width': 6 }, svg), c = el('circle', { cx, cy: mid, r: Math.min(38, h * 0.24), 'stroke-width': 6 }, svg);
    const t = el('text', { x: tx, y: df ? mid - 4 : mid + lf * 0.36, 'font-size': lf, 'font-weight': 700 }, svg); t.textContent = s.label;
    const d = el('text', { x: tx, y: mid + df + 14, 'font-size': df || 1, fill: '#e2e8f0' }, svg); d.textContent = s.detail ?? ''; return { link, r, c, t, d }; });
  const focus = params.focus ?? []; focus.forEach((f) => { if (!states[f.card]) throw new Error(`focus: there is no card ${f.card}`); if (f.t < states.at(-1).t) throw new Error('focus must come after the last card is lit'); });
  function seek(t) {
    let k = -1; states.forEach((s, i) => { if (t >= s.t) k = i; }); let cur0 = k; focus.forEach((f) => { if (t >= f.t) cur0 = f.card; });
    items.forEach((it, i) => { const on = i <= k, cur = i === cur0; it.link?.setAttribute('opacity', on ? 1 : 0.15);
      it.r.setAttribute('fill', on ? '#1e293b' : '#0f172a'); it.r.setAttribute('stroke', cur ? '#fbbf24' : on ? '#38bdf8' : '#334155'); it.c.setAttribute('fill', cur ? '#fbbf24' : on ? '#334155' : '#1e293b'); it.c.setAttribute('stroke', on ? '#38bdf8' : '#475569');
      it.t.setAttribute('fill', cur ? '#fbbf24' : on ? '#e2e8f0' : '#64748b'); it.d.setAttribute('opacity', on ? 1 : 0); });
  }
  seek(0);
  return { seek, duration: natural };
}
