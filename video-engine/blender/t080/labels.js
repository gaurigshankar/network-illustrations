// Titles, labels and banners for the 3D T080. Same words as the 2D version wherever the picture allows. Times are seconds in the finished video.
// draw(svg, helpers, frame, anchors): redraws everything for one frame.
export const SHOTS = [['s1', 0, 153], ['s2', 154, 436], ['s3', 437, 668], ['s4', 669, 879], ['s5', 880, 1100]];
export const shotOf = (f) => SHOTS.find((s) => f >= s[1] && f <= s[2])[0];
const DIP = { 151: 0.67, 152: 0.33, 153: 0, 154: 0, 155: 0.33, 156: 0.67, 877: 0.67, 878: 0.33, 879: 0, 880: 0, 881: 0.33, 882: 0.67 };
export const dim = (f) => DIP[f] ?? 1;
const TITLE = { s1: ['One signal, many arrivals', 'Not to scale'], s2: ['Test model: four paths', 'Height = RMS amplitude, dB = mean power'], s3: ['Hypothetical example', "Illustrative: not the evaluation's counts"], s4: ['Combine the echoes', (t) => (t < 24.85 ? 'Disc radius = amplitude, pointer = phase' : 'Radius and height = weighted share')], s5: ['RAKE is not the only one', 'Not to scale'] };
const BANNER = { s1: [[0.35, 'Sent once by the Node B'], [2.2, 'Longer paths arrive later'], [3.94, 'Can the receiver use them?']], s2: [[5.5, 'Four paths in a test model'], [9.07, 'Last: 781 ns late, -9 dB'], [11.8, 'A model, not a real street']], s3: [[14.8, 'Hypothetical path timings'], [20.25, 'Strongest ones get a finger']],
  s4: [[22.4, 'Fingers despread each delay'], [23.3, 'Line up the symbol timing'], [24.3, 'Align phase, weight symbols'], [25.3, 'Sum: max ratio combining'], [26.9, 'Multipath gives diversity']], s5: [] };
export function draw(svg, { el, words, fontFor, ease, clamp }, frame, a) {
  svg.replaceChildren(); const t = frame / 30, s = shotOf(frame), g = el('g', { style: 'paint-order:stroke;stroke:#0f172a;stroke-linejoin:round' }, svg), INK = '#e2e8f0', GOLD = '#fbbf24';
  const txt = (x, y, str, size, fill = INK, from = -9, to = 1e9) => { const o = clamp((t - from) / 0.2) * clamp((to - t) / 0.2); if (o > 0) words(g, x, y, str, size, { fill, opacity: o, 'stroke-width': size > 45 ? 10 : 7 }); };
  const [title, note] = TITLE[s], sub = typeof note === 'function' ? note(t) : note; txt(540, 340, title, 56); txt(540, 398, sub, fontFor(sub, 34, 880), '#cbd5e1');
  if (s === 's1' || s === 's5') { txt(a.node_b[0] - 128, a.node_b[1] - 36, 'Node B', 36); s === 's1' ? txt(a.phone[0], a.phone[1] + 168, 'Phone', 36) : txt(a.phone[0] - 150, a.phone[1] + 92, 'Phone', 36); }
  if (s === 's1') txt(790, 1010, '?', 150, GOLD, 3.94);
  if (s === 's2') { ['0 dB', '-3 dB', '-6 dB', '-9 dB'].forEach((d, i) => { const hot = i === 3 && t >= 12.29; txt(a['top' + i][0], a['top' + i][1] - 34, d, hot ? 50 : 40, hot ? GOLD : INK, 6.35 + i * 0.55); }); ['0 ns', '260 ns', '521 ns', '781 ns'].forEach((d, i) => { const hot = i === 3 && t >= 9.67; txt(a['foot' + i][0], a['foot' + i][1] + 62, d, hot ? 46 : 38, hot ? GOLD : INK, 5.6 + i * 0.15); }); txt(540, 1314, 'Arrives later →', 32, '#cbd5e1', 6.4); }
  if (s === 's3') { for (let i = 0; i < 4; i++) txt(Math.max(155, a['tine' + i][0] - 9), a['tine' + i][1] + 10, 'Finger ' + (i + 1), 27, '#e2e8f0', 17.19); txt(540, 1312, 'Arrives later →', 34, '#cbd5e1', 14.8); }
  if (s === 's4') { const u = (a.tine2[1] - a.tine0[1]) / 5; for (let i = 0; i < 4; i++) { txt(a['tine' + i][0] - 1.25 * u, a['tine' + i][1] + 14, String(i + 1), 42, '#e2e8f0'); txt(a['tine' + i][0] + 30, a['tine' + i][1] - 28, 'Finger', 30, INK, 24.0); } txt(a.sum_top[0], a.sum_top[1] - 74, 'Combined', 42, '#34d399', 26.0); txt(a.sum_top[0], a.sum_top[1] - 34, 'ideal, no noise', 28, '#cbd5e1', 26.0); }
  const card = (y, h, d, c, c2, from) => { const o = ease((t - from) / 0.3); if (o <= 0) return; const k = el('g', { opacity: o }, svg); el('rect', { x: 95, y, width: 890, height: 114, rx: 24, fill: '#1e293b', 'fill-opacity': 0.95, stroke: c, 'stroke-width': 4 }, k); words(k, 540, y + 50, h, 40); words(k, 540, y + 94, d, 34, { fill: c2 }); };
  if (s === 's5') { card(1206, 'RAKE receiver', 'Yes: it can use echoes', '#34d399', '#34d399', 30.8); card(1328, 'HSDPA type 2 requirements', 'equaliser-based', '#a78bfa', '#a78bfa', 31.33); }
  const b = BANNER[s].filter((x) => t >= x[0]).at(-1); if (b) { const k = el('g', { opacity: ease((t - b[0]) / 0.25) }, svg); el('rect', { x: 95, y: 1338, width: 890, height: 92, rx: 24, fill: '#1e293b', stroke: GOLD, 'stroke-width': 4 }, k); words(k, 540, 1399, b[1], fontFor(b[1], 44, 850)); }
}
