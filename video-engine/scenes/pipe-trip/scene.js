// pipe-trip: a pipe between "You" and "Server" to separate bandwidth (pipe width) from latency (trip time).
// Pure function of t (seconds); no timers, CSS animation or randomness. Illustrative only: no real speeds are implied.
// Horizontal safe margin: keep content within x 90..990 (phones crop the sides of 9:16 video). Title at y>=300 clears the app's top icons.
// params: { title?, stages:[{t, view:'pipe'|'wide'|'requests'|'setup'}], labelPipe?, labelTrip?, duration? }
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const clamp = (x) => Math.max(0, Math.min(1, x));
const X0 = 285, X1 = 780, TT = 2.0, LANE = 62;
const ROWS = ['HTML', 'script', 'image', 'image'];
export function mount(root, params = {}) {
  const W = 1080, H = 1920, CY = 800;
  const stages = params.stages ?? [{ t: 0, view: 'pipe' }, { t: 1, view: 'wide' }], natural = params.duration ?? ((stages.at(-1)?.t ?? 0) + 4);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 340, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 56, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  // flow group: one pipe whose width changes
  const flow = el('g', {}, svg);
  const pipe = el('rect', { x: X0, rx: 30, fill: '#1e293b', stroke: '#64748b', 'stroke-width': 8 }, flow);
  const box = (x, label, y) => { el('rect', { x: x - 85, y: y - 70, width: 170, height: 140, rx: 24, fill: '#1e293b', stroke: '#38bdf8', 'stroke-width': 8 }, flow); el('text', { x, y: y + 14, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 36, 'font-weight': 700 }, flow).textContent = label; };
  box(180, 'You', CY); box(900, 'Server', CY);
  const dots = []; for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) dots.push({ l, k, e: el('circle', { r: 20, fill: '#38bdf8' }, flow) });
  const gold = el('circle', { r: 26, fill: '#fbbf24', stroke: '#0f172a', 'stroke-width': 6 }, flow);
  const barBg = el('rect', { x: X0, y: 1130, width: X1 - X0, height: 28, rx: 14, fill: '#1e293b' }, flow), bar = el('rect', { x: X0, y: 1130, height: 28, rx: 14, fill: '#fbbf24' }, flow);
  const lp = el('text', { x: W / 2, y: 1050, 'text-anchor': 'middle', fill: '#38bdf8', 'font-size': 48, 'font-weight': 700 }, flow); lp.textContent = params.labelPipe ?? '';
  const lt = el('text', { x: W / 2, y: 1230, 'text-anchor': 'middle', fill: '#fbbf24', 'font-size': 48, 'font-weight': 700 }, flow); lt.textContent = params.labelTrip ?? '';
  // rows group: separate requests, each with its own trip
  const rowsG = el('g', {}, svg), RY = [520, 720, 920, 1120];
  const rows = ROWS.map((name, i) => { el('rect', { x: X0, y: RY[i] - 36, width: X1 - X0, height: 72, rx: 22, fill: '#1e293b', stroke: '#64748b', 'stroke-width': 6 }, rowsG); const lab = el('text', { x: 175, y: RY[i] + 14, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 36, 'font-weight': 700 }, rowsG); lab.textContent = name;
    return { lab, p: el('circle', { r: 24, fill: '#fbbf24', stroke: '#0f172a', 'stroke-width': 6 }, rowsG), ok: el('text', { x: 900, y: RY[i] + 14, 'text-anchor': 'middle', fill: '#34d399', 'font-size': 44, 'font-weight': 700 }, rowsG) }; });
  rows.forEach((r) => { r.ok.textContent = 'OK'; });
  const setup = el('circle', { r: 24, fill: '#38bdf8', stroke: '#0f172a', 'stroke-width': 6 }, rowsG);
  const note = el('text', { x: W / 2, y: 1300, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 46 }, rowsG);
  const cur = (t) => { let i = 0; for (let k = 0; k < stages.length; k++) if (t >= stages[k].t) i = k; return i; };
  const trip = (t0, t) => clamp((t - t0) / TT);
  function seek(t) {
    const i = cur(t), view = stages[i].view, ts = t - stages[i].t, isRows = view === 'requests' || view === 'setup';
    flow.setAttribute('opacity', isRows ? 0 : 1); rowsG.setAttribute('opacity', isRows ? 1 : 0);
    if (!isRows) {
      const target = view === 'wide' ? 4 : 1, prev = i > 0 && stages[i - 1].view === 'wide' ? 4 : 1, lanes = i === 0 ? target : prev + (target - prev) * ease(ts / 1.0);
      const h = lanes * LANE + 28; pipe.setAttribute('y', CY - h / 2); pipe.setAttribute('width', X1 - X0); pipe.setAttribute('height', h);
      const len = X1 - X0, sp = len / TT;
      dots.forEach(({ l, k, e }) => { const o = clamp(lanes - l), x = X0 + ((t * sp + k * (len / 4)) % len); e.setAttribute('cx', x); e.setAttribute('cy', CY - (lanes - 1) * LANE / 2 + l * LANE); e.setAttribute('opacity', o); });
      const cyc = TT + 1.0, ph = t % cyc, f = clamp(ph / TT); gold.setAttribute('cx', X0 + f * len); gold.setAttribute('cy', CY - (lanes - 1) * LANE / 2);
      bar.setAttribute('width', f * len); lt.setAttribute('opacity', 1);
    } else {
      note.textContent = view === 'setup' ? 'Set up once, then reuse' : 'Each request waits for its trip';
      const starts = view === 'requests' ? [0, 0.7, 1.4, 2.1] : [1.6, 2.4, 2.8, 3.2];
      rows.forEach((r, k) => { const f = trip(starts[k], ts); r.p.setAttribute('cx', X0 + f * (X1 - X0)); r.p.setAttribute('cy', RY[k]); r.p.setAttribute('opacity', ts >= starts[k] && f < 1 ? 1 : 0); r.ok.setAttribute('opacity', f >= 1 ? 1 : 0); r.lab.textContent = view === 'setup' ? (k === 0 ? 'first' : 'later') : ROWS[k]; });
      if (view === 'setup') { const g = ts / 0.8, f = g < 1 ? g : g < 2 ? 2 - g : 0; setup.setAttribute('cx', X0 + clamp(f) * (X1 - X0)); setup.setAttribute('cy', RY[0]); setup.setAttribute('opacity', ts < 1.6 ? 1 : 0); } else setup.setAttribute('opacity', 0);
    }
  }
  seek(0);
  return { seek, duration: natural };
}
