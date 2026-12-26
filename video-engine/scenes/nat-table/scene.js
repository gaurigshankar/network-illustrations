// nat-table: private devices behind a router that rewrites addresses and keeps a translation table. Pure function of t.
// params: { title?, stages:[{t, view:'out'|'back'|'blocked'|'idle'}], rows?:0|1|2 (table rows shown), duration? }
// Illustrative only: addresses are documentation examples (192.168.0.x private, 203.0.113.5 public).
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const clamp = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, f) => a + (b - a) * f;
const PRIV = 'from 192.168.0.10', PUB = 'from 203.0.113.5', PUBTO = 'to 203.0.113.5', PRIVTO = 'to 192.168.0.10';
export function mount(root, params = {}) {
  const W = 1080, H = 1920, DUR = 3, PH = [300, 540], RT = [540, 700], WEB = [540, 1250];
  const stages = params.stages ?? [{ t: 0, view: 'out' }, { t: 4, view: 'back' }], rows = params.rows ?? 2, natural = params.duration ?? ((stages.at(-1)?.t ?? 0) + 4);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 250, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 60, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  const box = (x, y, w, h, label, stroke) => { el('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 24, fill: '#1e293b', stroke, 'stroke-width': 8 }, svg); el('text', { x, y: y + 14, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 42, 'font-weight': 700 }, svg).textContent = label; };
  el('line', { x1: 300, y1: 535, x2: RT[0], y2: RT[1] - 50, stroke: '#334155', 'stroke-width': 8 }, svg); el('line', { x1: 780, y1: 535, x2: RT[0], y2: RT[1] - 50, stroke: '#334155', 'stroke-width': 8 }, svg); el('line', { x1: RT[0], y1: RT[1] + 50, x2: WEB[0], y2: WEB[1] - 55, stroke: '#334155', 'stroke-width': 8, 'stroke-dasharray': '4 18' }, svg);
  box(300, 480, 240, 110, 'Phone', '#38bdf8'); box(780, 480, 240, 110, 'Laptop', '#38bdf8'); box(RT[0], RT[1], 640, 100, 'Router', '#fbbf24'); box(WEB[0], WEB[1], 360, 110, 'Website', '#a78bfa');
  const card = el('g', {}, svg); el('rect', { x: 200, y: 790, width: 680, height: 190, rx: 22, fill: '#0b1220', stroke: '#334155', 'stroke-width': 6 }, card);
  const trows = ['Phone  ↔  connection 1', 'Laptop  ↔  connection 2'].map((s, i) => { const t = el('text', { x: 540, y: 860 + i * 68, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 42, 'font-weight': 700 }, card); t.textContent = s; return t; });
  const tok = el('g', {}, svg); const plate = el('rect', { height: 54, rx: 12, fill: '#0f172a', 'fill-opacity': 0.9 }, tok); const tl = el('text', { 'text-anchor': 'middle', fill: '#fbbf24', 'font-size': 40, 'font-weight': 700 }, tok), dot = el('circle', { r: 24, fill: '#fbbf24', stroke: '#0f172a', 'stroke-width': 6 }, tok);
  const no = el('text', { x: W / 2, y: 1070, 'text-anchor': 'middle', fill: '#f87171', 'font-size': 52, 'font-weight': 700 }, svg);
  function seek(t) {
    let i = 0; for (let k = 0; k < stages.length; k++) if (t >= stages[k].t) i = k; const v = stages[i].view, ts = t - stages[i].t, p = clamp(ts / DUR);
    trows.forEach((r, k) => r.setAttribute('opacity', k < rows ? 1 : 0)); card.setAttribute('opacity', rows > 0 ? 1 : 0);
    let pos = null, label = '';
    if (v === 'out') { if (p < 0.4) { const f = p / 0.4; pos = [lerp(PH[0], RT[0], f), lerp(PH[1], RT[1] - 55, f)]; label = PRIV; } else { const f = (p - 0.4) / 0.6; pos = [RT[0], lerp(RT[1] + 55, WEB[1] - 70, f)]; label = PUB; } }
    else if (v === 'back') { if (p < 0.6) { const f = p / 0.6; pos = [RT[0], lerp(WEB[1] - 70, RT[1] + 55, f)]; label = PUBTO; } else { const f = (p - 0.6) / 0.4; pos = [lerp(RT[0], PH[0], f), lerp(RT[1] - 55, PH[1], f)]; label = PRIVTO; } }
    else if (v === 'blocked') { const f = clamp(ts / 2); pos = [RT[0], lerp(WEB[1] - 70, RT[1] + 55, f)]; label = PUBTO; }
    tok.setAttribute('opacity', pos ? 1 : 0); if (pos) { dot.setAttribute('cx', pos[0]); dot.setAttribute('cy', pos[1]); const lx = pos[0] + 45; tl.setAttribute('text-anchor', 'start'); tl.setAttribute('x', lx); tl.setAttribute('y', pos[1] + 14); tl.textContent = label; plate.setAttribute('x', lx - 10); plate.setAttribute('y', pos[1] - 28); plate.setAttribute('width', label.length * 23 + 20); }
    no.textContent = v === 'blocked' && ts >= 2 ? 'No entry in the table: dropped' : '';
    trows[0].setAttribute('fill', v === 'back' && p >= 0.6 ? '#fbbf24' : '#e2e8f0');
  }
  seek(0);
  return { seek, duration: natural };
}
