import { openPage, patchedCabinetHtml } from './lib.mjs';
import fs from 'node:fs';
const html = patchedCabinetHtml(); const out = process.argv[2]; const N = Number(process.argv[3] || 10);
for (const tag of ['x', 'y']) {
  const h = await openPage({ html, viewport: { width: 540, height: 960 }, dpr: 2, clock: true, seed: 1234 });
  await h.page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
  await h.page.clock.runFor(200);
  await h.page.click('#sim-toggle'); await h.page.click('#sim-play');
  for (let i = 0; i < N; i++) await h.page.clock.runFor(1000 / 30);
  fs.writeFileSync(`${out}/diff-${tag}.png`, await h.page.screenshot({ type: 'png' }));
  await h.cleanup();
}
