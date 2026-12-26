// form-chain: one packet travels down a chain of stations and changes form (packet, radio wave, I/Q samples).
// Pure function of t (seconds); no timers, CSS animation or randomness. Illustrative only.
// params: { title?, stations?:[labels], stops:[{t, station:index, form:'packet'|'wave'|'samples'}], duration? }
// Motion: the dot moves from the previous stop's station to this stop's station during [t-1.2, t]; the form switches at t.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const clamp = (x) => Math.max(0, Math.min(1, x));
const FORMS = { packet: { name: 'IP packet', color: '#38bdf8' }, wave: { name: 'Radio wave', color: '#fbbf24' }, samples: { name: 'I/Q samples', color: '#2dd4bf' } };
export function mount(root, params = {}) {
  const W = 1080, H = 1920, X = 200, TX = 800, TY = 800, MOVE = 1.2, FADE = 0.5;
  const stations = params.stations ?? ['Phone', 'Antenna', 'Radio unit', 'Baseband unit', 'Core network'];
  const stops = params.stops ?? [{ t: 0, station: 0, form: 'packet' }, { t: 2, station: 1, form: 'wave' }, { t: 4, station: 2, form: 'samples' }], natural = params.duration ?? ((stops.at(-1)?.t ?? 0) + 3);
  const Y = stations.map((_, i) => 420 + i * (880 / Math.max(1, stations.length - 1)));
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 250, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 60, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  el('line', { x1: X, y1: Y[0], x2: X, y2: Y.at(-1), stroke: '#334155', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg);
  const nodes = stations.map((s, i) => { const c = el('circle', { cx: X, cy: Y[i], r: 44, fill: '#1e293b', stroke: '#475569', 'stroke-width': 6 }, svg); el('text', { x: X + 80, y: Y[i] + 14, fill: '#cbd5e1', 'font-size': 40 }, svg).textContent = s; return c; });
  const dot = el('circle', { r: 26, stroke: '#0f172a', 'stroke-width': 6 }, svg);
  // token drawings, one group per form
  const G = {}; for (const k in FORMS) G[k] = el('g', {}, svg);
  el('rect', { x: TX - 150 + 130, y: TY - 115, width: 300, height: 230, rx: 26, fill: '#1e293b', stroke: FORMS.packet.color, 'stroke-width': 8, transform: 'translate(-130 0)' }, G.packet);
  el('rect', { x: TX - 150, y: TY - 115, width: 300, height: 64, rx: 26, fill: FORMS.packet.color }, G.packet);
  el('text', { x: TX, y: TY - 70, 'text-anchor': 'middle', fill: '#0f172a', 'font-size': 38, 'font-weight': 700 }, G.packet).textContent = 'IP header';
  [-10, 40, 90].forEach((dy, i) => el('rect', { x: TX - 110, y: TY + dy, width: i === 2 ? 120 : 220, height: 18, rx: 9, fill: '#64748b' }, G.packet));
  let d = ''; for (let i = 0; i <= 60; i++) { const x = TX - 150 + i * 5, y = TY - 10 + Math.sin(i / 60 * Math.PI * 4) * 80; d += (i ? ' L ' : 'M ') + x + ' ' + y; }
  el('path', { d, fill: 'none', stroke: FORMS.wave.color, 'stroke-width': 12, 'stroke-linecap': 'round' }, G.wave);
  ['+3  -1', '-2  +4', '+1  +2', '-4  -3'].forEach((s, i) => { const t = el('text', { x: TX, y: TY - 70 + i * 62, 'text-anchor': 'middle', fill: FORMS.samples.color, 'font-size': 52, 'font-weight': 700, 'font-family': '"DejaVu Sans Mono",monospace' }, G.samples); t.textContent = s; });
  const name = el('text', { x: TX, y: TY + 190, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 52, 'font-weight': 700 }, svg);
  function seek(t) {
    let i = 0; for (let k = 0; k < stops.length; k++) if (t >= stops[k].t) i = k;
    // position
    let st = stops[0].station, k = 0; while (k < stops.length - 1 && t >= stops[k + 1].t - MOVE) k++;
    const a = stops[k], b = stops[k + 1];
    let y = Y[a.station]; if (b) { const f = ease((t - (b.t - MOVE)) / MOVE); y = Y[a.station] + (Y[b.station] - Y[a.station]) * f; }
    dot.setAttribute('cx', X); dot.setAttribute('cy', y);
    const cur = stops[i].form, prev = i > 0 ? stops[i - 1].form : cur, f = i > 0 ? ease((t - stops[i].t) / FADE) : 1;
    dot.setAttribute('fill', FORMS[cur].color);
    for (const kf in G) G[kf].setAttribute('opacity', (kf === cur ? f : 0) + (kf === prev && prev !== cur ? 1 - f : 0));
    name.textContent = FORMS[f > 0.5 ? cur : prev].name; name.setAttribute('fill', FORMS[f > 0.5 ? cur : prev].color);
    const reached = stops.filter((s) => t >= s.t).map((s) => s.station); nodes.forEach((c, n) => { const on = reached.includes(n); c.setAttribute('fill', on ? '#0369a1' : '#1e293b'); c.setAttribute('stroke', on ? '#38bdf8' : '#475569'); });
  }
  seek(0);
  return { seek, duration: natural };
}
