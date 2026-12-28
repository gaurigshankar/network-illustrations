// power-stack: received powers piled on top of each other, in real proportion. One part can stay exactly the same while another grows, and the total visibly rises. Use it for RSCP against RSSI, Ec/No, noise rise, interference on top of thermal noise, load against a limit. Use this, not radio-band share, whenever the total changes.
// parts: 2 or 3 names from the bottom up (up to 10 characters). total names the bracket around the filled part (up to 12). Empty space above the stack is headroom and is never coloured.
// bars: 1 or 2 stacks; with 2, give each a label (up to 10). Each stage gives values: one list per bar, one number per part, each at least 0.1, each list adding up to 1 at most. Keep a number the same in every stage and bar if that power does not change. text is one short line (up to 28).
// line: optional dashed level, for example a limit or a starting level: {at: 0 to 1, label (up to 12)}; only with one bar.
// params: { title?, parts:[strings], total?, bars?:[{label}], line?:{at,label}, stages:[{t, values:[[numbers]], text?}], duration? }
import { el, words, stage, strip, fontFor, clamp, ease, lerp, GOLD, GREY, RED } from '../../scene-lib/net-art.js';
const COLS = ['#38bdf8', '#a78bfa', '#f472b6'];
export function mount(root, params = {}) {
  const P = { title: 'Same pilot, more total', parts: ['Pilot', 'Rest'], total: 'Total', bars: [{}], stages: [{ t: 0.3, values: [[0.25, 0.3]] }, { t: 2, values: [[0.25, 0.65]] }], ...params };
  const n = P.parts.length, m = P.bars.length; if (n < 2 || n > 3) throw new Error('parts: use two or three'); if (m < 1 || m > 2) throw new Error('bars: use one or two'); if (!P.stages.length) throw new Error('stages: give at least one'); if (m === 2 && P.line) throw new Error('line works with one bar only');
  P.stages.forEach((s) => { if (s.values?.length !== m || s.values.some((v) => v.length !== n || v.some((x) => !(x >= 0.1)) || v.reduce((a, x) => a + x, 0) > 1.001)) throw new Error(`values at ${s.t}s: one list per bar, one number per part, each at least 0.1, adding up to 1 at most`); });
  const svg = stage(root, P.title), Y = 1170, H = 660, W = m === 1 ? 320 : 250, cx = m === 1 ? [540] : [330, 800];
  el('path', { d: `M110 ${Y}H970`, stroke: '#e2e8f0', 'stroke-width': 6 }, svg);
  const stacks = cx.map((c, b) => {
    const seg = P.parts.map((nm, i) => ({ r: el('rect', { x: c - W / 2, width: W, fill: COLS[i], 'fill-opacity': 0.5, stroke: COLS[i], 'stroke-width': 6 }, svg), l: words(svg, c, 0, nm, fontFor(nm, 44, W - 20)) }));
    const x = c - W / 2 - 36, br = el('path', { fill: 'none', stroke: GOLD, 'stroke-width': 6 }, svg), tl = words(svg, c, 0, P.total, fontFor(P.total, 46, W + 60), { fill: GOLD });
    if (P.bars[b].label) words(svg, c, Y + 60, P.bars[b].label, fontFor(P.bars[b].label, 44, 320)); return { seg, br, tl, x };
  });
  if (P.line) { const y = Y - H * P.line.at; el('path', { d: `M110 ${y}H970`, stroke: RED, 'stroke-width': 5, 'stroke-dasharray': '18 12' }, svg); words(svg, 845, y - 22, P.line.label, fontFor(P.line.label, 42, 260), { fill: RED }); }
  words(svg, 540, Y + 124, 'Not to scale', 34, { fill: '#94a3b8' });
  const say = strip(svg, P.stages), seek = (t) => {
    let i = 0; P.stages.forEach((s, j) => { if (t >= s.t) i = j; }); const c = P.stages[i], o = P.stages[Math.max(0, i - 1)], p = i ? ease((t - c.t) / 1.1) : 1;
    stacks.forEach((k, b) => { let y = Y; k.seg.forEach((g, j) => { const h = H * lerp(o.values[b][j], c.values[b][j], p); y -= h; g.r.setAttribute('y', (y + 4).toFixed(2)); g.r.setAttribute('height', (h - 8).toFixed(2)); g.l.setAttribute('y', (y + h / 2 + 16).toFixed(2)); }); k.br.setAttribute('d', `M${k.x + 20} ${Y - 3}H${k.x}V${y.toFixed(2)}H${k.x + 20}`); k.tl.setAttribute('y', (y - 26).toFixed(2)); }); say(t);
  };
  seek(0); return { seek, duration: P.duration ?? P.stages.at(-1).t + 3 };
}
