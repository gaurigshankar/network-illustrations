// Contract test: every scene mounts in a real browser, is a pure function of t, and stays inside the safe zone.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright'; import { root } from '../lib/run.mjs'; import { sceneSource, ownSource, browserArgs } from '../lib/scene-source.mjs';
const scenes = fs.readdirSync(path.join(root, 'scenes')).filter((d) => fs.existsSync(path.join(root, 'scenes', d, 'scene.js')));
test('scene contract', { timeout: 120000 }, async () => {
  const b = await chromium.launch(browserArgs(scenes)); const errs = [];
  try {
  for (const s of scenes) {
    const src = sceneSource(s);
    assert.ok(!/setTimeout|setInterval|requestAnimationFrame|Math\.random|Date\.now|performance\.now|https?:\/\//.test(ownSource(s).replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')), `${s}: forbidden API or URL in source`);
    const page = await b.newPage({ viewport: { width: 1080, height: 1920 } }); page.on('pageerror', (e) => errs.push(`${s}: ${e}`));
    await page.setContent('<div id=r></div>');
    const r = await page.evaluate(async (src) => {
      const m = await import(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      const inst = m.mount(document.getElementById('r'), {}); const snap = (t) => { inst.seek(t); const c = document.querySelector('canvas'); return document.getElementById('r').innerHTML + (c ? c.toDataURL() : ''); };
      const ts = [0, 1.3, inst.duration / 2, inst.duration]; const a = ts.map(snap); const b2 = ts.slice().reverse().map(snap).reverse();
      const box = document.querySelector('svg').getBBox(); inst.seek(inst.duration);
      let maxY = 0; document.querySelectorAll('svg *').forEach((e) => { if (e.getBBox && e.tagName !== 'svg') { const bb = e.getBBox(); if (bb.width || bb.height) maxY = Math.max(maxY, bb.y + bb.height); } });
      const tiny = [...document.querySelectorAll('svg text')].filter((e) => e.getAttribute('text-anchor') === 'middle' && !(+e.getAttribute('x') > 90 && +e.getAttribute('x') < 990)).map((e) => e.textContent); return { tiny, dur: inst.duration, pure: JSON.stringify(a) === JSON.stringify(b2), distinct: new Set(a).size, maxY };
    }, src);
    assert.deepEqual(r.tiny, [], `${s}: centred text with a local x is wrongly shrunk by the renderer; use text-anchor start`); assert.ok(r.dur > 0, `${s}: duration`); assert.ok(r.pure, `${s}: seek is not order-independent`); assert.ok(r.distinct > 1, `${s}: nothing changes over time`);
    assert.ok(r.maxY <= 1440, `${s}: content reaches y=${r.maxY.toFixed(0)}, over safe zone 1440`);
    await page.close();
  }
  } finally { await b.close(); }
  assert.deepEqual(errs, []);
});
