// Horizontal safe-zone check: phones taller than 9:16 crop about 50 px off each side of a Short.
// Samples 2 frames a second; fails if non-background pixels sit in x<margin or x>1080-margin within y 200..1440.
import { spawnSync } from 'node:child_process'; import ffmpeg from 'ffmpeg-static';
// skip: [[from, to] in seconds] where the picture fills the screen on purpose (see fullBleed in scene-source.mjs); those scenes check their own labels.
export function edgeMargin(file, margin = 70, skip = []) {
  const W = 1080, H = 1920, r = spawnSync(ffmpeg, ['-v', 'error', '-i', file, '-vf', 'fps=2', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 30 });
  const buf = r.stdout, fr = W * H * 3, n = Math.floor(buf.length / fr), bad = []; let left = 0;
  for (let f = 0; f < n; f++) { if (skip.some(([a, b]) => f / 2 > a - 0.3 && f / 2 < b + 0.3)) { left++; continue; } const o = f * fr, b0 = o + (1000 * W + 5) * 3, bg = [buf[b0], buf[b0 + 1], buf[b0 + 2]]; let cnt = 0;
    for (let y = 200; y < 1440; y++) for (let x = 0; x < W; x++) { if (x >= margin && x < W - margin) { x = W - margin - 1; continue; } const i = o + (y * W + x) * 3; if (Math.abs(buf[i] - bg[0]) + Math.abs(buf[i + 1] - bg[1]) + Math.abs(buf[i + 2] - bg[2]) > 60) cnt++; }
    if (cnt > 20) bad.push(`${(f / 2).toFixed(1)}s:${cnt}px`); }
  if (!n) return { ok: false, detail: 'no frames decoded from ' + file };
  return { ok: !bad.length, detail: bad.length ? `${margin}px margin: ${bad.slice(0, 6).join(' ')}${bad.length > 6 ? ' ...' : ''} (${bad.length}/${n} frames)` : `${margin}px margin clear (${n - left} frames${left ? `; ${left} full-screen 3D frames checked by the scene instead` : ''})` };
}
