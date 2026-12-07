// waterfall: rows of steps that run one after another (like a page-load waterfall). Pure function of t (seconds).
// params: { title?, labels?:[4 strings], steps?:[{t0,t1}], segmented?:index (row drawn as small chunks), doneAt?, doneText?, duration? }
// Illustrative only: bar lengths are not measured times.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const clamp = (x) => Math.max(0, Math.min(1, x));
const COLS = ['#a78bfa', '#38bdf8', '#2dd4bf', '#fbbf24'];
export function mount(root, params = {}) {
  const W = 1080, H = 1920, X0 = 340, X1 = 990, RH = 170, Y0 = 470, SEG = 8;
  const labels = params.labels ?? ['Look up', 'Ask', 'Receive', 'Assemble'];
  const steps = params.steps ?? [{ t0: 0.3, t1: 1.5 }, { t0: 1.5, t1: 2.7 }, { t0: 2.7, t1: 5.0 }, { t0: 5.0, t1: 6.0 }];
  const seg = params.segmented ?? 2, natural = params.duration ?? ((steps.at(-1)?.t1 ?? 6) + 2);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 250, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 60, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  const rows = labels.map((l, i) => {
    const y = Y0 + i * RH;
    el('text', { x: 60, y: y + 16, fill: '#e2e8f0', 'font-size': 44, 'font-weight': 700 }, svg).textContent = l;
    el('rect', { x: X0, y: y - 30, width: X1 - X0, height: 60, rx: 18, fill: '#1e293b', stroke: '#334155', 'stroke-width': 4 }, svg);
    if (i === seg) { const bars = Array.from({ length: SEG }, (_, k) => el('rect', { x: X0 + 6 + k * ((X1 - X0 - 12) / SEG), y: y - 24, width: (X1 - X0 - 12) / SEG - 8, height: 48, rx: 10, fill: COLS[i] }, svg)); return { y, bars }; }
    return { y, bar: el('rect', { x: X0 + 6, y: y - 24, height: 48, rx: 14, fill: COLS[i] }, svg) };
  });
  const done = el('text', { x: W / 2, y: Y0 + labels.length * RH + 20, 'text-anchor': 'middle', fill: '#34d399', 'font-size': 56, 'font-weight': 700 }, svg);
  function seek(t) {
    rows.forEach((r, i) => { const s = steps[i] ?? { t0: 0, t1: 1 }, f = clamp((t - s.t0) / (s.t1 - s.t0));
      if (r.bars) r.bars.forEach((b, k) => b.setAttribute('opacity', f * SEG > k ? 1 : 0)); else r.bar.setAttribute('width', Math.max(0, f * (X1 - X0 - 12))); });
    done.textContent = t >= (params.doneAt ?? (steps.at(-1)?.t1 ?? 6)) ? (params.doneText ?? 'Page ready') : '';
  }
  seek(0);
  return { seek, duration: natural };
}
