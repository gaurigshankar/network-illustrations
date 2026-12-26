import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const d3src = fs.readFileSync(path.join(root, 'node_modules/d3/dist/d3.min.js'), 'utf8');
export const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);

// In-memory patch of the cabinet explainer: its script calls setView('physical') before
// `const canvas` is initialised (temporal dead zone), which aborts the script and leaves the
// simulation controls unwired. The source file is NOT modified; this patch is for the spike only.
export function patchedCabinetHtml() {
  let html = fs.readFileSync(path.resolve(root, '../docs/cabinet-interior.html'), 'utf8');
  const early = "setView('physical');\n";
  if (!html.includes(early)) throw new Error('expected early setView call not found');
  html = html.replace(early, '/* spike patch: deferred */\n');
  const ctxLine = "const ctx = canvas.getContext('2d');";
  if (!html.includes(ctxLine)) throw new Error('canvas ctx line not found');
  html = html.replace(ctxLine, ctxLine + "\nsetView('physical');");
  return html;
}

export async function openPage({ html, viewport, dpr = 1, clock = false, seed = null }) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: dpr });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route(/d3(\.min)?\.js|d3@7/, (r) => r.fulfill({ contentType: 'application/javascript', body: d3src }));
  if (seed != null) await page.addInitScript((s) => { let a = s >>> 0; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  if (clock) { await page.clock.install({ time: 0 }); }
  const tmp = path.join(root, '.spike-tmp'); fs.mkdirSync(tmp, { recursive: true });
  const file = path.join(tmp, `page-${process.pid}-${Date.now()}.html`);
  fs.writeFileSync(file, html);
  await page.goto('file://' + file, { waitUntil: 'load' });
  if (clock) await page.clock.pauseAt(1000); // stop real-time ticking; only runFor() advances time
  return { browser, page, errors, cleanup: async () => { await browser.close(); fs.rmSync(file, { force: true }); } };
}
