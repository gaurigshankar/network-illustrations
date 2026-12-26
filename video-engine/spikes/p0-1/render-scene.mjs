// Render a seek(t) scene: Playwright seeks + screenshots each frame, ffmpeg encodes, then muxes a test tone.
// usage: node render-scene.mjs <fmt:png|jpeg> <fps> <outdir>
import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [fmt = 'png', fps = '30', outdir = 'spikes/p0-1/out'] = process.argv.slice(2);
const FPS = Number(fps); fs.mkdirSync(outdir, { recursive: true });
const params = JSON.parse(fs.readFileSync(path.join(root, 'scenes/hop-path/example.json'), 'utf8'));
const scene = fs.readFileSync(path.join(root, 'scenes/hop-path/scene.js'), 'utf8');
const host = `<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:#000}</style><div id=r></div><script type=module>${scene}
window.S = mount(document.getElementById('r'), ${JSON.stringify(params)}); window.ready = true;</script>`;
const hostFile = path.join(outdir, 'host.html'); fs.writeFileSync(hostFile, host);

const t0 = Date.now();
const b = await chromium.launch();
const page = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
await page.goto('file://' + path.resolve(hostFile)); await page.waitForFunction('window.ready');
const dur = await page.evaluate('window.S.duration'); const N = Math.round(dur * FPS);
const video = path.join(outdir, `silent-${fmt}-${FPS}.mp4`);
const enc = spawn(ffmpeg, ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', fmt === 'png' ? 'png' : 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '20', '-movflags', '+faststart', video], { stdio: ['pipe', 'inherit', 'inherit'] });
const hashes = []; let cap = 0;
for (let i = 0; i < N; i++) {
  await page.evaluate((t) => window.S.seek(t), i / FPS);
  const t1 = Date.now();
  const buf = await page.screenshot({ type: fmt, ...(fmt === 'jpeg' ? { quality: 92 } : {}) });
  cap += Date.now() - t1;
  hashes.push(crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12));
  if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
  if (i === Math.round(N * 0.5)) fs.writeFileSync(path.join(outdir, 'mid.png'), await page.screenshot({ type: 'png' }));
}
enc.stdin.end(); await new Promise((r) => enc.on('close', r)); await b.close();
const captureAndEncode = Date.now() - t0;
const final = path.join(outdir, `final-${fmt}-${FPS}.mp4`);
execFileSync(ffmpeg, ['-v', 'error', '-y', '-i', video, '-f', 'lavfi', '-i', `sine=frequency=440:duration=${dur}`, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest', final]);
const probe = execFileSync(ffmpeg.replace(/ffmpeg$/, 'ffmpeg'), ['-v','error','-i',final,'-f','null','-'],{encoding:'utf8'}); // decode check: any error text means a corrupt file
console.log(JSON.stringify({ fmt, fps: FPS, frames: N, seconds: dur, captureMsPerFrame: Math.round(cap / N), totalWallSec: +(captureAndEncode / 1000).toFixed(1), mp4MB: +(fs.statSync(final).size / 1e6).toFixed(2), distinctFrames: new Set(hashes).size, decodeErrors: probe.trim() || 'none', hashDigest: crypto.createHash('sha256').update(hashes.join()).digest('hex').slice(0, 16) }));
