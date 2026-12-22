// Horizontal safe-zone check: phones crop the sides of 9:16 video. Samples a frame every 0.5 s and fails if any non-background pixel
// sits in x<MARGIN or x>1080-MARGIN within y 200..1440 (scene area; captions are checked separately). Usage: node tools/edge-check.mjs <final.mp4> [margin=70]
import { spawnSync } from 'node:child_process'; import ffmpeg from 'ffmpeg-static';
const [,, file, m = '70'] = process.argv, MARGIN = +m, W = 1080, H = 1920;
const r = spawnSync(ffmpeg, ['-v', 'error', '-i', file, '-vf', 'fps=2', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 30 });
const buf = r.stdout, fr = W * H * 3, n = Math.floor(buf.length / fr); let bad = [];
for (let f = 0; f < n; f++) { const o = f * fr, bg = [buf[o + (1000 * W + 5) * 3], buf[o + (1000 * W + 5) * 3 + 1], buf[o + (1000 * W + 5) * 3 + 2]]; let cnt = 0;
  for (let y = 200; y < 1440; y++) for (let x = 0; x < W; x++) { if (x >= MARGIN && x < W - MARGIN) { x = W - MARGIN - 1; continue; } const i = o + (y * W + x) * 3; if (Math.abs(buf[i] - bg[0]) + Math.abs(buf[i + 1] - bg[1]) + Math.abs(buf[i + 2] - bg[2]) > 60) cnt++; }
  if (cnt > 20) bad.push(`${(f / 2).toFixed(1)}s:${cnt}px`); }
console.log(bad.length ? `FAIL edge_margin ${MARGIN}px: ${bad.slice(0, 8).join(' ')}${bad.length > 8 ? ' ...' : ''} (${bad.length}/${n} frames)` : `PASS edge_margin ${MARGIN}px (${n} frames)`);
process.exit(bad.length ? 1 : 0);
