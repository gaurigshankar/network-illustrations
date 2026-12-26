// Shared drawings for illustrated network scenes. Pure functions: they only add SVG shapes. Inlined into a scene by tools/lib/scene-source.mjs.
export const NS = 'http://www.w3.org/2000/svg';
export const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
export const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const lerp = (a, b, f) => a + (b - a) * f;
export const INK = '#e2e8f0', BODY = '#1e293b', BG = '#0f172a', GOLD = '#fbbf24', GREEN = '#34d399', RED = '#f87171', GREY = '#475569';
export const COLOR = { phone: '#94a3b8', tower: '#38bdf8', rnc: '#38bdf8', msc: '#2dd4bf', mgw: '#2dd4bf', sgsn: '#a78bfa', ggsn: '#a78bfa', vlr: '#f472b6', hlr: '#f472b6', auc: '#f472b6', dns: '#f472b6', internet: '#94a3b8', phonenet: '#94a3b8', server: '#94a3b8' };
export const NAME = { phone: 'Phone', tower: 'Node B', rnc: 'RNC', msc: 'MSC', mgw: 'MGW', sgsn: 'SGSN', ggsn: 'GGSN', vlr: 'VLR', hlr: 'HLR', auc: 'AuC', dns: 'DNS', internet: 'Internet', phonenet: 'PSTN', server: 'Server' };
/** Font size that keeps bold text inside a width. Refuses text that would become unreadable. */
export const fontFor = (text, max, width, min = 26) => { const s = Math.min(max, width / (0.7 * Math.max(1, String(text).length))); if (s < min) throw new Error(`text too long for its place: "${text}"`); return s; };
export const words = (p, x, y, text, size, a = {}) => { const t = el('text', { x, y, 'text-anchor': 'middle', fill: INK, 'font-size': size, 'font-weight': 700, ...a }, p); t.textContent = text; return t; };
export function stage(root, title) {
  const svg = el('svg', { viewBox: '0 0 1080 1920', width: 1080, height: 1920, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  words(svg, 540, 340, title ?? '', 56); return svg;
}
/** Draws one network element centred on 0,0 inside about 170 x 140. */
export function icon(p, kind) {
  const c = COLOR[kind]; if (!c) throw new Error(`unknown kind "${kind}"; use one of ${Object.keys(COLOR).join(', ')}`);
  const g = el('g', {}, p), box = (x, y, w, h, r = 14, a = {}) => el('rect', { x, y, width: w, height: h, rx: r, fill: BODY, stroke: c, 'stroke-width': 6, ...a }, g), line = (d, a = {}) => el('path', { d, fill: 'none', stroke: c, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...a }, g);
  const leds = (x, y) => [GREEN, GOLD, GREEN].forEach((f, i) => el('circle', { cx: x + i * 22, cy: y, r: 6, fill: f }, g));
  if (kind === 'phone') { box(-38, -66, 76, 132, 16); el('rect', { x: -26, y: -48, width: 52, height: 84, rx: 5, fill: BG }, g); [14, 24, 34].forEach((h, i) => el('rect', { x: -18 + i * 13, y: -2 - h + 14, width: 9, height: h, rx: 2, fill: GREEN }, g)); el('circle', { cx: 0, cy: 51, r: 6, fill: c }, g); }
  else if (kind === 'tower') { line('M -42 66 L 0 -40 L 42 66 M -28 30 L 28 30 M -16 0 L 16 0 M -28 30 L 16 0 M 28 30 L -16 0', { stroke: '#cbd5e1', 'stroke-width': 5 }); [[-34, 0], [0, -8], [34, 0]].forEach(([x, y]) => el('rect', { x: x - 9, y: y - 64, width: 18, height: 40, rx: 4, fill: c }, g)); }
  else if (kind === 'rnc') { box(-80, -58, 160, 116); leds(-56, -32); line('M 0 32 L 0 8 M 0 8 L -44 -8 M 0 8 L 44 -8 M 0 8 L 0 -10', { 'stroke-width': 5 }); [[-44, -8], [44, -8], [0, 34]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 9, fill: c }, g)); }
  else if (kind === 'msc') { box(-82, -64, 164, 128); [-30, 0, 30].forEach((y) => line(`M -56 ${y} L 56 ${y}`, { stroke: GREY, 'stroke-width': 5 })); [-36, 0, 36].forEach((x) => line(`M ${x} -46 L ${x} 46`, { stroke: GREY, 'stroke-width': 5 })); line('M -56 30 L 0 30 L 0 -30 L 56 -30', { stroke: c, 'stroke-width': 8 }); [[0, 30], [0, -30]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 10, fill: GOLD }, g)); }
  else if (kind === 'mgw') { box(-82, -50, 164, 100); [-22, 0, 22].forEach((y) => line(`M -60 ${y} L -14 ${y}`, { 'stroke-width': 5 })); line('M -14 -22 L 20 0 L -14 22 M 20 0 L 60 0', { 'stroke-width': 7 }); }
  else if (kind === 'sgsn') { [-64, -20, 24].forEach((y, i) => { box(-80, y, 160, 38, 8, { 'stroke-width': 5 }); el('circle', { cx: -58, cy: y + 19, r: 6, fill: i === 1 ? GOLD : GREEN }, g); [0, 1, 2].forEach((k) => el('rect', { x: -22 + k * 32, y: y + 13, width: 22, height: 12, rx: 3, fill: c, opacity: 0.8 }, g)); }); }
  else if (kind === 'ggsn') { box(-82, -64, 164, 128); el('path', { d: 'M -34 64 L -34 -8 A 34 34 0 0 1 34 -8 L 34 64 Z', fill: BG, stroke: c, 'stroke-width': 5 }, g); line('M -60 26 L 54 26 M 34 8 L 56 26 L 34 44', { stroke: GOLD, 'stroke-width': 8 }); }
  else if (['vlr', 'hlr', 'auc', 'dns'].includes(kind)) { el('path', { d: 'M -62 -44 L -62 44 A 62 20 0 0 0 62 44 L 62 -44', fill: BODY, stroke: c, 'stroke-width': 6 }, g); el('ellipse', { cx: 0, cy: -44, rx: 62, ry: 20, fill: BODY, stroke: c, 'stroke-width': 6 }, g); line('M -62 0 A 62 20 0 0 0 62 0', { 'stroke-width': 5 });
    if (kind === 'auc') { el('circle', { cx: -14, cy: 38, r: 11, fill: 'none', stroke: GOLD, 'stroke-width': 6 }, g); line('M -2 38 L 32 38 M 24 38 L 24 48', { stroke: GOLD }); } }
  else if (kind === 'server') { box(-46, -66, 92, 132); leds(-22, -40); [-10, 12, 34].forEach((y) => line(`M -24 ${y} L 24 ${y}`, { 'stroke-width': 5 })); }
  else { el('path', { d: 'M -58 48 A 34 34 0 0 1 -62 -18 A 44 44 0 0 1 20 -40 A 36 36 0 0 1 66 -10 A 30 30 0 0 1 58 48 Z', fill: BODY, stroke: c, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
    if (kind === 'internet') { el('circle', { cx: 2, cy: 8, r: 28, fill: 'none', stroke: '#38bdf8', 'stroke-width': 4 }, g); el('ellipse', { cx: 2, cy: 8, rx: 12, ry: 28, fill: 'none', stroke: '#38bdf8', 'stroke-width': 4 }, g); line('M -26 8 L 30 8', { stroke: '#38bdf8', 'stroke-width': 4 }); } else line('M -26 0 Q 2 -22 30 0 M -26 0 L -22 14 M 30 0 L 26 14', { stroke: '#2dd4bf', 'stroke-width': 10 }); }
  return g;
}
/** The thing that travels: a small envelope. kind: 'packet' | 'ask' | 'ok' | 'reject'. */
export function parcel(p, kind = 'packet') {
  const c = { packet: GOLD, ask: GOLD, ok: GREEN, reject: RED }[kind]; if (!c) throw new Error(`unknown step kind "${kind}"; use packet, ask, ok or reject`);
  const g = el('g', {}, p); el('rect', { x: -31, y: -23, width: 62, height: 46, rx: 8, fill: c, stroke: BG, 'stroke-width': 5 }, g);
  if (kind === 'packet') el('path', { d: 'M -24 -15 L 0 5 L 24 -15', fill: 'none', stroke: BG, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g); else if (kind === 'ask') words(g, -11, 14, '?', 38, { fill: BG, 'text-anchor': 'start' }); else el('path', { d: kind === 'ok' ? 'M -14 0 L -4 10 L 15 -10' : 'M -11 -11 L 11 11 M 11 -11 L -11 11', fill: 'none', stroke: BG, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  return g;
}
/** One line of explanation at the bottom of the picture; one entry per time. Returns a function of t. */
export function strip(p, entries) {
  const list = entries.filter((e) => e.text).map((e) => { const g = el('g', { opacity: 0 }, p); el('rect', { x: 95, y: 1338, width: 890, height: 92, rx: 24, fill: BODY, stroke: { reject: RED, ok: GREEN }[e.kind] ?? GOLD, 'stroke-width': 4 }, g); words(g, 540, 1399, e.text, fontFor(e.text, 44, 850)); return { t: e.t, g }; });
  return (t) => { let cur = -1; list.forEach((e, i) => { if (t >= e.t) cur = i; }); list.forEach((e, i) => e.g.setAttribute('opacity', i === cur ? ease((t - e.t) / 0.25) : 0)); };
}
