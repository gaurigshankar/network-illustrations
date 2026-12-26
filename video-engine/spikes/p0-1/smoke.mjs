import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const d3src = fs.readFileSync(path.join(root, 'node_modules/d3/dist/d3.min.js'), 'utf8');
const page_url = 'file://' + path.resolve(root, '../docs/cabinet-interior.html');
const out = process.argv[2];
const browser = await chromium.launch();
for (const [name, vp] of [['desktop', { width: 1280, height: 800 }], ['portrait', { width: 540, height: 960 }]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: name === 'portrait' ? 2 : 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.route(/d3(\.min)?\.js|d3@7/, (r) => r.fulfill({ contentType: 'application/javascript', body: d3src }));
  await page.goto(page_url, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(out, `smoke-${name}.png`) });
  console.log(name, 'errors:', errs.length ? errs : 'none');
  await ctx.close();
}
await browser.close();
