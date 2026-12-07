// slice-lanes: one physical path of five stages, split into logical slice lanes that must run through every stage.
// Pure function of t (seconds); no timers, CSS animation or randomness. Illustrative only: stage names are generic.
// params: { title?, names?:[stage labels], stages:[{t, view:'physical'|'split'|'e2e'|'broken'}], duration? }
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export function mount(root, params = {}) {
  const W = 1080, H = 1920, NAMES = params.names ?? ['RAN', 'Edge transport', 'Transport', 'Edge service', 'Core'], ROW0 = 440, GAP = 720 / (NAMES.length - 1), BH = 110, LX = [500, 650, 800], COL = ['#38bdf8', '#fbbf24', '#2dd4bf'];
  const stages = params.stages ?? [{ t: 0, view: 'physical' }, { t: 2, view: 'split' }, { t: 4, view: 'e2e' }, { t: 7, view: 'broken' }], natural = params.duration ?? ((stages.at(-1)?.t ?? 0) + 3);
  const Y0 = ROW0 - 40, YE = ROW0 + GAP * (NAMES.length - 1) + BH / 2 + 30, L = YE - Y0, STOP = (ROW0 + GAP * Math.min(2, NAMES.length - 1) + BH / 2 - Y0) / L;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 250, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 56, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  NAMES.forEach((n, i) => { const y = ROW0 + GAP * i; el('rect', { x: 330, y: y - BH / 2, width: 600, height: BH, rx: 22, fill: '#1e293b', stroke: '#64748b', 'stroke-width': 6 }, svg); el('text', { x: 300, y: y + 14, 'text-anchor': 'end', fill: '#e2e8f0', 'font-size': 36, 'font-weight': 700 }, svg).textContent = n; });
  const lanes = LX.map((x, k) => ({ line: el('line', { x1: x, y1: Y0, x2: x, y2: Y0, stroke: COL[k], 'stroke-width': 18, 'stroke-linecap': 'round' }, svg), dot: el('circle', { cx: x, r: 22, fill: '#f8fafc', stroke: '#0f172a', 'stroke-width': 6 }, svg) }));
  const cap = el('text', { x: W / 2, y: 1300, 'text-anchor': 'middle', fill: '#fbbf24', 'font-size': 46, 'font-weight': 700 }, svg);
  const stop = el('text', { x: LX[1], y: ROW0 + GAP * Math.min(2, NAMES.length - 1) + BH / 2 + 62, 'text-anchor': 'middle', fill: '#f87171', 'font-size': 56, 'font-weight': 700 }, svg); stop.textContent = '✗';
  const ext = (v, k) => v === 'physical' ? 0 : v === 'broken' && k === 1 ? STOP : 1, CAPS = { physical: 'One physical path', split: 'Split into logical slices', e2e: 'Slices span the domains', broken: 'Stops early: not end to end' };
  function seek(t) {
    let i = 0; for (let k = 0; k < stages.length; k++) if (t >= stages[k].t) i = k; const v = stages[i].view, ts = t - stages[i].t, pv = i > 0 ? stages[i - 1].view : v, f = i > 0 ? ease(ts / 0.9) : 1;
    lanes.forEach((ln, k) => { const e = ext(pv, k) + (ext(v, k) - ext(pv, k)) * f; ln.line.setAttribute('y2', Y0 + e * L); ln.line.setAttribute('opacity', e > 0.001 ? 1 : 0);
      const run = (v === 'e2e' || v === 'broken') && e > 0.05; ln.dot.setAttribute('opacity', run ? 1 : 0); ln.dot.setAttribute('cy', Y0 + (((ts * 0.22 + k * 0.31) % 1) * e * L)); });
    stop.setAttribute('opacity', v === 'broken' ? ease((ts - 0.5) / 0.5) : 0); cap.textContent = CAPS[v] ?? '';
  }
  seek(0);
  return { seek, duration: natural };
}
