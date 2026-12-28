// radio-band: a picture of the radio signal itself. View 'spread': a narrow, tall block of signal widens into a low, wide band on a frequency axis; use it for spreading, chip rate, wideband. View 'share': one fixed total split between users; use it for shared downlink power.
// The spread picture keeps the block's area the same (same total power, lower density). Widths and shares are illustrative, and the picture says "Not to scale".
// spread: before and after are {t, label (up to 22 characters), text?}; width names the final band, for example "about 5 MHz" (up to 16).
// share: total names the whole bar (up to 22); names are 2 to 4 users (up to 8 characters); each stage gives one share per user, adding up to 1, none under 0.16. text is one short line (up to 28 characters).
// params: { title?, view:'spread'|'share', before?, after?, width?, total?, names?:[strings], stages?:[{t, shares:[numbers], text?}], duration? }
import { el, words, stage, strip, fontFor, clamp, ease, lerp, INK, BODY, GOLD, GREY } from '../../scene-lib/net-art.js';
const COLS = ['#38bdf8', '#2dd4bf', '#a78bfa', '#f472b6'];
export function mount(root, params = {}) {
  const P = { title: 'Spreading', view: 'spread', before: { t: 0.3, label: 'Before spreading' }, after: { t: 1.8, label: 'After spreading' }, width: 'wide band', total: 'Total power', names: ['A', 'B', 'C'], stages: [{ t: 0.3, shares: [0.34, 0.33, 0.33] }], ...params };
  if (!['spread', 'share'].includes(P.view)) throw new Error(`unknown view "${P.view}"`);
  const svg = stage(root, P.title); let draw, last;
  if (P.view === 'spread') {
    if (!(P.after.t > P.before.t)) throw new Error('after must come later than before');
    const Y = 1150, W0 = 76, W1 = 760, H0 = 520, H1 = H0 * W0 / W1; last = P.after.t;
    const ghost = el('rect', { x: 540 - W0 / 2, y: Y - H0, width: W0, height: H0, fill: 'none', stroke: GREY, 'stroke-width': 4, 'stroke-dasharray': '10 10' }, svg), band = el('rect', { fill: COLS[0], 'fill-opacity': 0.45, stroke: COLS[0], 'stroke-width': 6 }, svg);
    el('path', { d: `M110 ${Y}H965M945 ${Y - 16}L968 ${Y}L945 ${Y + 16}`, fill: 'none', stroke: INK, 'stroke-width': 6 }, svg); words(svg, 540, Y + 62, 'Frequency', 36); words(svg, 540, Y + 108, 'Not to scale', 28, { fill: '#94a3b8' });
    const a = words(svg, 540, Y - H0 - 50, P.before.label, fontFor(P.before.label, 44, 860)), b = words(svg, 540, Y - H0 - 50, P.after.label, fontFor(P.after.label, 44, 860), { fill: COLS[0] });
    const br = el('g', {}, svg), y = Y - H1 - 60, tag = String(P.width), size = fontFor(tag, 46, 560), w = 0.7 * size * tag.length + 40; el('path', { d: `M160 ${y - 24}V${y + 24}M160 ${y}H920M920 ${y - 24}V${y + 24}`, fill: 'none', stroke: GOLD, 'stroke-width': 6 }, br); el('rect', { x: 540 - w / 2, y: y - 34, width: w, height: 68, fill: '#0f172a' }, br); words(br, 540, y + 16, tag, size, { fill: GOLD });
    draw = (t) => { const s = clamp((t - P.before.t) / 0.5), p = ease((t - P.after.t) / 1.2), W = lerp(W0, W1, p), H = H0 * W0 / W; for (const [k, v] of Object.entries({ x: 540 - W / 2, y: Y - H, width: W, height: H, opacity: s })) band.setAttribute(k, v.toFixed(2)); ghost.setAttribute('opacity', p > 0.02 ? 0.8 : 0); a.setAttribute('opacity', p > 0 ? 0 : s); b.setAttribute('opacity', clamp(p * 2)); br.setAttribute('opacity', clamp((t - P.after.t - 1.1) / 0.4)); };
  } else {
    const n = P.names.length; if (n < 2 || n > 4) throw new Error('names: use two to four users'); if (!P.stages.length) throw new Error('stages: give at least one');
    P.stages.forEach((s) => { if (s.shares?.length !== n || s.shares.some((x) => x < 0.16) || Math.abs(s.shares.reduce((q, x) => q + x, 0) - 1) > 0.011) throw new Error(`shares at ${s.t}s: one per user, each at least 0.16, adding up to 1`); }); last = P.stages.at(-1).t;
    const X = 140, W = 800, Y = 760, H = 210; words(svg, 540, Y - 130, P.total, fontFor(P.total, 46, 800), { fill: GOLD }); el('path', { d: `M${X} ${Y - 76}V${Y - 28}M${X} ${Y - 52}H${X + W}M${X + W} ${Y - 76}V${Y - 28}`, fill: 'none', stroke: GOLD, 'stroke-width': 6 }, svg); el('rect', { x: X, y: Y, width: W, height: H, fill: BODY }, svg);
    const seg = P.names.map((nm, i) => ({ r: el('rect', { y: Y, height: H, fill: COLS[i], 'fill-opacity': 0.5, stroke: COLS[i], 'stroke-width': 6 }, svg), l: words(svg, 540, Y + H + 62, nm, fontFor(nm, 42, 0.16 * W, 22)) })); words(svg, 540, Y + H + 140, 'Not to scale', 28, { fill: '#94a3b8' });
    draw = (t) => { let i = 0; P.stages.forEach((s, j) => { if (t >= s.t) i = j; }); const c = P.stages[i], o = P.stages[Math.max(0, i - 1)], p = i ? ease((t - c.t) / 0.9) : 1; let x = X; seg.forEach((g, j) => { const w = W * lerp(o.shares[j], c.shares[j], p); g.r.setAttribute('x', (x + 4).toFixed(2)); g.r.setAttribute('width', (w - 8).toFixed(2)); g.l.setAttribute('x', (x + w / 2).toFixed(2)); x += w; }); };
  }
  const say = strip(svg, P.view === 'spread' ? [P.before, P.after] : P.stages);
  const seek = (t) => { draw(t); say(t); }; seek(0); return { seek, duration: P.duration ?? last + 3 };
}
