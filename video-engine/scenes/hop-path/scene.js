// hop-path scene: a packet travels node to node. Pure function of t (seconds): no timers, no CSS animation, no randomness.
// params: { nodes:[{id,label}], hopTimes:[seconds each node is reached], title, showHop?:boolean (default true; false hides the Hop n of m line) }
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));

export function mount(root, params) {
  const DEF = ['Laptop', 'Wi-Fi AP', 'Home router', 'ISP', 'Server'];
  const nodes = params.nodes ?? DEF.slice(0, Math.max(2, Math.min(DEF.length, params.hops ?? DEF.length))).map((label, i) => ({ id: 'n' + i, label }));
  const natural = params.duration ?? 8;
  const hopTimes = params.hopTimes ?? nodes.map((_, i) => 0.5 + (i * (natural - 2)) / (nodes.length - 1));
  const title = params.title ?? '';
  const W = 1080, H = 1920;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 330, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 60, 'font-weight': 700 }, svg).textContent = title;
  // a vertical path with labels beside the stops, so a link can never cross a label
  const span = nodes.length < 4 ? 560 : 800, top = 470 + (800 - span) / 2, px = 250, lx = 360, room = 620;
  const pos = nodes.map((_, i) => [px, top + i * (span / (nodes.length - 1))]);
  const segs = pos.slice(1).map((p, i) => el('line', { x1: pos[i][0], y1: pos[i][1], x2: p[0], y2: p[1], stroke: '#334155', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg));
  const lit = pos.slice(1).map((p, i) => el('line', { x1: pos[i][0], y1: pos[i][1], x2: pos[i][0], y2: pos[i][1], stroke: '#38bdf8', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg));
  const circles = nodes.map((n, i) => { const g = el('g', {}, svg); const c = el('circle', { cx: pos[i][0], cy: pos[i][1], r: 54, fill: '#1e293b', stroke: '#475569', 'stroke-width': 6 }, g);
    el('text', { x: lx, y: pos[i][1] + 20, fill: '#f1f5f9', 'font-size': Math.min(60, room / (0.68 * Math.max(1, String(n.label).length))), 'font-weight': 700 }, g).textContent = n.label; return c; });
  const pkt = el('circle', { r: 22, fill: '#fbbf24' }, svg);
  const hop = el('text', { x: W / 2, y: 1390, 'text-anchor': 'middle', fill: '#fbbf24', 'font-size': 56, 'font-weight': 700 }, svg);

  function seek(t) {
    let seg = 0; // segment index the packet is on; hopTimes[i] = time at nodes[i]
    while (seg < nodes.length - 2 && t >= hopTimes[seg + 1]) seg++;
    const f = ease((t - hopTimes[seg]) / (hopTimes[seg + 1] - hopTimes[seg]));
    const a = pos[seg], b = pos[seg + 1];
    const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
    const started = t >= hopTimes[0];
    pkt.setAttribute('cx', started ? x : pos[0][0]); pkt.setAttribute('cy', started ? y : pos[0][1]);
    pkt.setAttribute('r', 22 + 4 * Math.sin(t * 6));
    lit.forEach((l, i) => { const g = i < seg ? 1 : i === seg ? (started ? f : 0) : 0; l.setAttribute('x2', pos[i][0] + (pos[i + 1][0] - pos[i][0]) * g); l.setAttribute('y2', pos[i][1] + (pos[i + 1][1] - pos[i][1]) * g); });
    circles.forEach((c, i) => { const on = t >= hopTimes[i]; c.setAttribute('fill', on ? '#0369a1' : '#1e293b'); c.setAttribute('stroke', on ? '#38bdf8' : '#475569'); });
    const reached = hopTimes.filter((h) => t >= h).length;
    hop.textContent = reached && params.showHop !== false ? `Hop ${Math.max(0, reached - 1)} of ${nodes.length - 1}` : '';
  }
  seek(0);
  return { seek, duration: hopTimes[hopTimes.length - 1] + 1.5 };
}
