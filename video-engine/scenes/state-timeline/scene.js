// state-timeline: a vertical list of states; the current one is highlighted and a progress bar fills between them.
// params: { title?, states:[{t, label, detail?}], duration? }
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
export function mount(root, params = {}) {
  const states = params.states ?? [{ t: 0.5, label: 'State A' }, { t: 2.5, label: 'State B' }, { t: 4.5, label: 'State C' }], natural = params.duration ?? states.at(-1).t + 2.5, W = 1080, H = 1920;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 250, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 60, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  const n = states.length, y0 = 420, gap = Math.min(190, 960 / n), x = 200;
  el('line', { x1: x, y1: y0, x2: x, y2: y0 + gap * (n - 1), stroke: '#334155', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg);
  const fill = el('line', { x1: x, y1: y0, x2: x, y2: y0, stroke: '#38bdf8', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg);
  const items = states.map((s, i) => { const y = y0 + gap * i; const c = el('circle', { cx: x, cy: y, r: 28, fill: '#1e293b', stroke: '#475569', 'stroke-width': 6 }, svg);
    const t = el('text', { x: x + 70, y: y + 14, fill: '#cbd5e1', 'font-size': 44, 'font-weight': 600 }, svg); t.textContent = s.label;
    const d = el('text', { x: x + 70, y: y + 58, fill: '#94a3b8', 'font-size': 32 }, svg); d.textContent = s.detail ?? ''; return { c, t, d }; });
  function seek(t) {
    let k = -1; states.forEach((s, i) => { if (t >= s.t) k = i; });
    const nxt = states[k + 1]; const f = k < 0 ? 0 : nxt ? Math.min(1, (t - states[k].t) / (nxt.t - states[k].t)) : 0;
    const yEnd = k < 0 ? y0 : y0 + gap * (k + f); fill.setAttribute('y2', yEnd);
    items.forEach((it, i) => { const on = i <= k, cur = i === k; it.c.setAttribute('fill', cur ? '#fbbf24' : on ? '#0369a1' : '#1e293b'); it.c.setAttribute('stroke', on ? '#38bdf8' : '#475569'); it.t.setAttribute('fill', cur ? '#fbbf24' : on ? '#e2e8f0' : '#64748b'); it.d.setAttribute('opacity', cur ? 1 : 0); });
  }
  seek(0);
  return { seek, duration: natural };
}
