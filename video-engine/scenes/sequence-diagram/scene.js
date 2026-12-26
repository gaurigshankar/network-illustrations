// sequence-diagram: two lifelines, messages appear (and travel) at given times; optional per-actor state labels.
// The diagram is centred and scales to the number of messages. Put details in a message's sub line (up to 26 characters); states are short tags under an actor.
// params: { title?, actors:[a,b], messages:[{t, from:0|1, to:0|1, label, sub?, kind?:'old'|'reset'}], states?:[{t, actor, label}], duration? }
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
export function mount(root, params = {}) {
  const actors = params.actors ?? ['Client', 'Server'], msgs = params.messages ?? [{ t: 0.5, from: 0, to: 1, label: 'Request' }, { t: 2.5, from: 1, to: 0, label: 'Reply' }], states = params.states ?? [], W = 1080, H = 1920;
  const natural = params.duration ?? ((msgs.at(-1)?.t ?? 1) + 3), TRAVEL = 1.0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 330, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 56, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  const n = Math.max(1, msgs.length), step = Math.min(300, 700 / n), len = n * step + 60, extra = states.length ? 100 : 0;
  const X = [250, 830], Y0 = 450 + Math.max(0, 900 - len - extra) * 0.45, Y1 = Y0 + 45 + len, top = Y0 + step * 0.55 - 20;
  actors.forEach((a, i) => { el('rect', { x: X[i] - 130, y: Y0 - 50, width: 260, height: 90, rx: 20, fill: '#1e293b', stroke: '#38bdf8', 'stroke-width': 6 }, svg); el('text', { x: X[i], y: Y0 + 10, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': Math.min(46, 232 / (0.7 * Math.max(1, String(a).length))), 'font-weight': 700 }, svg).textContent = a; el('line', { x1: X[i], y1: Y0 + 40, x2: X[i], y2: Y1, stroke: '#334155', 'stroke-width': 8, 'stroke-dasharray': '4 18', 'stroke-linecap': 'round' }, svg); });
  const COL = { old: '#94a3b8', reset: '#f87171' };
  const rows = msgs.map((m, k) => { const y = top + 90 + k * step; const x1 = X[m.from], x2 = X[m.to], dir = Math.sign(x2 - x1), c = COL[m.kind] ?? '#38bdf8';
    const line = el('line', { x1, y1: y, x2: x1, y2: y, stroke: c, 'stroke-width': 10, 'stroke-linecap': 'round', ...(m.kind === 'old' ? { 'stroke-dasharray': '24 16' } : {}) }, svg);
    const head = el('path', { d: '', fill: c }, svg); const lab = el('text', { x: (x1 + x2) / 2, y: y - 26, 'text-anchor': 'middle', fill: '#fbbf24', 'font-size': 48, 'font-weight': 700 }, svg); lab.textContent = m.label;
    const sub = el('text', { x: (x1 + x2) / 2, y: y + 52, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 42 }, svg); sub.textContent = m.sub ?? ''; return { m, y, x1, x2, dir, line, head, lab, sub }; });
  const st = states.map((s) => { const y = Y1 + 8; const g = el('g', {}, svg); el('rect', { x: X[s.actor] - 155, y, width: 310, height: 80, rx: 20, fill: '#1e293b', stroke: '#fbbf24', 'stroke-width': 5 }, g); const t = el('text', { x: X[s.actor], y: y + 53, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': Math.min(40, 285 / (0.68 * Math.max(1, s.label.length))), 'font-weight': 700 }, g); t.textContent = s.label; return { s, t: g }; });
  const stateRows = [0, 1].map((a) => states.filter((s) => s.actor === a));
  function seek(t) {
    rows.forEach((r) => { const f = ease((t - r.m.t) / TRAVEL), shown = t >= r.m.t; const x = r.x1 + (r.x2 - r.x1) * f;
      r.line.setAttribute('x2', x); r.line.setAttribute('opacity', shown ? 1 : 0); r.lab.setAttribute('opacity', shown ? 1 : 0); r.sub.setAttribute('opacity', shown ? 1 : 0);
      r.head.setAttribute('d', shown ? `M ${x} ${r.y} l ${-r.dir * 34} -22 l 0 44 z` : ''); });
    [0, 1].forEach((a) => { let cur = null; stateRows[a].forEach((s) => { if (t >= s.t) cur = s; }); stateRows[a].forEach((s) => { const it = st.find((q) => q.s === s); it.t.setAttribute('opacity', s === cur ? 1 : 0); }); });
  }
  seek(0);
  return { seek, duration: natural };
}
