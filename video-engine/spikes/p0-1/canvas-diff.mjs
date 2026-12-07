import { openPage, root } from './lib.mjs';
import fs from 'node:fs'; import path from 'node:path';
const html = fs.readFileSync(path.resolve(root, '../docs/lte-site-isometric.html'), 'utf8');
const out = process.argv[2]; const N = Number(process.argv[3] || 20);
for (const tag of ['x', 'y']) {
  const h = await openPage({ html, viewport: { width: 540, height: 960 }, dpr: 2, clock: true, seed: 99 });
  await h.page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
  await h.page.clock.runFor(300);
  for (let i = 0; i < N; i++) await h.page.clock.runFor(1000 / 30);
  fs.writeFileSync(`${out}/cv-${tag}.png`, await h.page.screenshot({ type: 'png' }));
  await h.cleanup();
}
