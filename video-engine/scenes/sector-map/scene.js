// sector-map: top-down view of a tower and its sectors. Pure function of t (seconds); no timers, CSS animation or randomness.
// params: { title?, stages:[{t, view:'omni'|'sectors'|'beam'|'tune'|'cells'}], duration? }
// Illustrative only: wedge sizes are pictures, not coverage predictions. Azimuth 0 = up, clockwise.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const lerp = (a, b, f) => a + (b - a) * f;
const COLS = ['#2dd4bf', '#fbbf24', '#a78bfa'];
const RAD = Math.PI / 180;
// per-view targets: omniR, hexOp, and per sector {r, hw (half width deg), rot (deg), op}
const S = (r, hw, rot, op) => ({ r, hw, rot, op });
const VIEWS = {
  none: { omniR: 0, hexOp: 0, s: [S(0, 60, 0, 0), S(0, 60, 0, 0), S(0, 60, 0, 0)] },
  omni: { omniR: 330, hexOp: 0, s: [S(0, 60, 0, 0), S(0, 60, 0, 0), S(0, 60, 0, 0)] },
  sectors: { omniR: 0, hexOp: 0, s: [S(330, 58, 0, 0.9), S(330, 58, 0, 0.9), S(330, 58, 0, 0.9)] },
  beam: { omniR: 0, hexOp: 0, s: [S(400, 33, 0, 1), S(330, 58, 0, 0.18), S(330, 58, 0, 0.18)] },
  tune: { omniR: 0, hexOp: 0, s: [S(250, 48, 0, 0.9), S(400, 48, 12, 0.9), S(320, 48, -10, 0.9)] },
  cells: { omniR: 0, hexOp: 1, s: [S(160, 50, 0, 0.9), S(160, 50, 0, 0.9), S(160, 50, 0, 0.9)] },
};
export function mount(root, params = {}) {
  const W = 1080, H = 1920, CX = 540, CY = 820, TRANS = 0.8, HEXR = 230;
  const stages = params.stages ?? [{ t: 0, view: 'omni' }, { t: 2, view: 'sectors' }], natural = params.duration ?? ((stages.at(-1)?.t ?? 0) + 4);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 250, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 60, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  const pt = (az, r) => [CX + r * Math.sin(az * RAD), CY - r * Math.cos(az * RAD)];
  const hexG = el('g', {}, svg), hexes = [0, 120, 240].map((az, i) => el('polygon', { fill: COLS[i], stroke: '#64748b', 'stroke-width': 6 }, hexG));
  hexes.forEach((h, i) => { const az = i * 120, c = pt(az, HEXR); h.setAttribute('points', [0, 1, 2, 3, 4, 5].map((k) => { const a = (az + 180 + 60 * k) * RAD; return `${c[0] + HEXR * Math.sin(a)},${c[1] - HEXR * Math.cos(a)}`; }).join(' ')); });
  const omni = el('circle', { cx: CX, cy: CY, fill: '#38bdf8', 'fill-opacity': 0.3, stroke: '#38bdf8', 'stroke-width': 8 }, svg);
  const wedges = [0, 1, 2].map((i) => el('path', { fill: COLS[i], stroke: '#0f172a', 'stroke-width': 6 }, svg));
  const nums = [0, 1, 2].map((i) => el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: '#0f172a', 'font-size': 64, 'font-weight': 700 }, svg));
  nums.forEach((n, i) => { n.textContent = String(i + 1); });
  el('circle', { cx: CX, cy: CY, r: 26, fill: '#e2e8f0', stroke: '#0f172a', 'stroke-width': 6 }, svg);
  const tgt = (v) => VIEWS[v] ?? VIEWS.none;
  function seek(t) {
    let i = -1; for (let k = 0; k < stages.length; k++) if (t >= stages[k].t) i = k;
    const cur = tgt(stages[Math.max(i, 0)].view), prev = i <= 0 ? cur : tgt(stages[i - 1].view); // first stage shows its view at once
    const f = i <= 0 ? 1 : ease((t - stages[i].t) / TRANS);
    omni.setAttribute('r', Math.max(0, lerp(prev.omniR, cur.omniR, f))); omni.setAttribute('opacity', lerp(prev.omniR ? 1 : 0, cur.omniR ? 1 : 0, f));
    hexG.setAttribute('opacity', lerp(prev.hexOp, cur.hexOp, f)); hexes.forEach((h) => h.setAttribute('fill-opacity', 0.22));
    wedges.forEach((w, k) => {
      const a = prev.s[k], b = cur.s[k], r = lerp(a.r, b.r, f), hw = lerp(a.hw, b.hw, f), rot = lerp(a.rot, b.rot, f), op = lerp(a.op, b.op, f), az = k * 120 + rot;
      const p1 = pt(az - hw, r), p2 = pt(az + hw, r);
      w.setAttribute('d', r < 1 ? '' : `M ${CX} ${CY} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 1 ${p2[0]} ${p2[1]} Z`); w.setAttribute('opacity', op);
      const m = pt(az, r * 0.62); nums[k].setAttribute('x', m[0]); nums[k].setAttribute('y', m[1]); nums[k].setAttribute('opacity', r < 1 ? 0 : op);
    });
  }
  seek(0);
  return { seek, duration: natural };
}
