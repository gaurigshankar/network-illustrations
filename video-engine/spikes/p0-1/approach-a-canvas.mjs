// P0-1 validation: virtual clock on a Canvas/rAF-driven page (lte-site-isometric: performance.now loop).
import { openPage, sha } from './lib.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { root } from './lib.mjs';
const html = fs.readFileSync(path.resolve(root, '../docs/lte-site-isometric.html'), 'utf8');
const FRAMES = Number(process.argv[2] || 90), FPS = 30;
async function run() {
  const h = await openPage({ html, viewport: { width: 540, height: 960 }, dpr: 2, clock: true, seed: 99 });
  await h.page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
  await h.page.clock.runFor(300);
  const hashes = [], times = []; let shot0;
  for (let i = 0; i < FRAMES; i++) {
    await h.page.clock.runFor(1000 / FPS);
    const t = Date.now(); const buf = await h.page.screenshot({ type: 'png' }); times.push(Date.now() - t);
    hashes.push(sha(buf)); if (i === 45) shot0 = buf;
  }
  const errs = h.errors.slice(); await h.cleanup(); return { hashes, times, errs, shot0 };
}
const a = await run(), b = await run();
const diff = a.hashes.filter((x, i) => x !== b.hashes[i]).length;
if (process.argv[3]) fs.writeFileSync(path.join(process.argv[3], 'canvas-frame.png'), a.shot0);
console.log(JSON.stringify({ frames: FRAMES, deterministic: diff === 0, differingFrames: diff, distinctFrames: new Set(a.hashes).size, msPerShot: Math.round(a.times.reduce((s, v) => s + v, 0) / a.times.length), pageErrors: a.errs }, null, 1));
