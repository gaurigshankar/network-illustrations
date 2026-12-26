// P0-1 approach (a): capture the (patched) page under Playwright's virtual clock.
// Measures: determinism (two runs, frame hashes), time per frame, bytes per frame.
import { openPage, patchedCabinetHtml, sha } from './lib.mjs';
import fs from 'node:fs';
import path from 'node:path';

const FRAMES = Number(process.argv[2] || 150), FPS = 30, OUT = process.argv[3];
const html = patchedCabinetHtml();

async function run(tag) {
  const t0 = Date.now();
  const h = await openPage({ html, viewport: { width: 540, height: 960 }, dpr: 2, clock: true, seed: 1234 });
  const { page } = h;
  if (process.env.NOANIM) await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
  if (process.env.WAAPI) await page.addStyleTag({ content: '*,*::before,*::after{animation-play-state:paused!important}' });
  await page.clock.runFor(200); // let load-time timers settle
  await page.click('#sim-toggle');
  await page.click('#sim-play');
  const setup = Date.now() - t0;
  const hashes = [], bytes = [], times = [];
  for (let i = 0; i < FRAMES; i++) {
    await page.clock.runFor(1000 / FPS);
    if (process.env.WAAPI) await page.evaluate((now) => {
      // drive CSS animations/transitions from the virtual timeline instead of the compositor clock
      window.__seen ??= new Map();
      for (const a of document.getAnimations()) {
        if (!window.__seen.has(a)) window.__seen.set(a, now);
        a.pause(); a.currentTime = now - window.__seen.get(a);
      }
    }, i * (1000 / FPS));
    const t1 = Date.now();
    const buf = await page.screenshot({ type: 'png' });
    times.push(Date.now() - t1);
    hashes.push(sha(buf)); bytes.push(buf.length);
    if (OUT && tag === 'A' && (i === 0 || i === 60 || i === FRAMES - 1)) fs.writeFileSync(path.join(OUT, `a-frame-${i}.png`), buf);
  }
  const label = await page.evaluate(() => document.getElementById('sim-stagelabel')?.textContent);
  const errors = h.errors.slice();
  await h.cleanup();
  return { hashes, bytes, times, setup, label, errors };
}
const a = await run('A'), b = await run('B');
const diff = a.hashes.map((x, i) => (x === b.hashes[i] ? -1 : i)).filter((i) => i >= 0);
const avg = (x) => Math.round(x.reduce((s, v) => s + v, 0) / x.length);
console.log(JSON.stringify({
  frames: FRAMES, resolution: '1080x1920 (540x960 @2x)',
  deterministic: diff.length === 0, differingFrames: diff.length, firstDiff: diff[0] ?? null,
  distinctFramesInRunA: new Set(a.hashes).size,
  screenshotMsAvg: avg(a.times), setupMs: a.setup, kbPerFrameAvg: Math.round(avg(a.bytes) / 1024),
  finalStageLabel: a.label, pageErrors: a.errors,
}, null, 1));
