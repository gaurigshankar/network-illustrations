// led-panel: a status-LED window whose lights follow a schedule, with a readout line. Pure function of t (seconds).
// params: { title?, note?, labels?:[3 strings], leds:[{steps:[{t, color:'off'|'green'|'red'|'amber', blink?:bool}]}], readout?:[{t, text}], next?:[{t, text}], duration? }
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const COL = { off: '#334155', green: '#34d399', red: '#f87171', amber: '#fbbf24' };
export function mount(root, params = {}) {
  const W = 1080, H = 1920, labels = params.labels ?? ['RUN', 'ALM', 'RF'], leds = params.leds ?? [{ steps: [{ t: 0, color: 'off' }, { t: 0.5, color: 'green' }] }, { steps: [{ t: 0, color: 'off' }, { t: 2, color: 'red', blink: true }] }, { steps: [{ t: 0, color: 'off' }] }];
  const readout = params.readout ?? [], next = params.next ?? [], natural = params.duration ?? 8;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 250, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 60, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  el('text', { x: W / 2, y: 325, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 44 }, svg).textContent = params.note ?? '';
  el('rect', { x: 100, y: 600, width: 880, height: 400, rx: 36, fill: '#1e293b', stroke: '#64748b', 'stroke-width': 8 }, svg);
  el('rect', { x: 140, y: 640, width: 800, height: 320, rx: 24, fill: '#0b1220', stroke: '#334155', 'stroke-width': 6 }, svg);
  const X = [300, 540, 780];
  const lamps = leds.map((l, i) => { const halo = el('circle', { cx: X[i], cy: 760, r: 78, fill: 'none', 'stroke-width': 10 }, svg), c = el('circle', { cx: X[i], cy: 760, r: 56, stroke: '#0f172a', 'stroke-width': 6 }, svg); el('text', { x: X[i], y: 890, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 46, 'font-weight': 700 }, svg).textContent = labels[i]; return { l, c, halo }; });
  const rt = el('text', { x: W / 2, y: 1130, 'text-anchor': 'middle', fill: '#fbbf24', 'font-size': 52, 'font-weight': 700 }, svg);
  const nt = el('text', { x: W / 2, y: 1260, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 48 }, svg);
  const cur = (arr, t) => { let c = null; for (const s of arr) if (t >= s.t) c = s; return c; };
  function seek(t) {
    lamps.forEach(({ l, c, halo }) => { const s = cur(l.steps, t) ?? { color: 'off' }; const on = !s.blink || Math.floor(t * 2) % 2 === 0; const col = on ? COL[s.color] : COL.off; c.setAttribute('fill', col); halo.setAttribute('stroke', on && s.color !== 'off' ? col : 'none'); halo.setAttribute('opacity', 0.35); });
    rt.textContent = cur(readout, t)?.text ?? ''; nt.textContent = cur(next, t)?.text ?? '';
  }
  seek(0);
  return { seek, duration: natural };
}
