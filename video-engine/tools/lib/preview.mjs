// Still pictures of a storyboard, straight from the scenes: no voice, no render. Lets the picture reviewer look before anything slow or paid is done.
// Timing is estimated from the seconds in the storyboard, so the final frame review of the real video still decides.
import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path'; import { sceneSource, browserArgs } from './scene-source.mjs';
export const MOMENTS = (i) => [i ? 0.35 : 0.08, 0.88];   // the same two moments of each beat as the final frame review
export async function previewFrames(sb, out) {
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true }); const list = []; let at = 0;
  const b = await chromium.launch(browserArgs([...new Set(sb.beats.map((x) => x.scene_module))]));
  try {
    const page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 0.4 });
    for (const [i, x] of sb.beats.entries()) {
      await page.setContent('<style>body{margin:0;background:#000}#r{position:relative;width:1080px;height:1920px}</style><div id=r></div>');
      await page.evaluate(async ({ src, params }) => { window.inst = (await import(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })))).mount(document.getElementById('r'), params); }, { src: sceneSource(x.scene_module), params: { ...(x.params ?? {}), title: x.params?.title ?? x.on_screen_text } });
      for (const f of MOMENTS(i)) {
        // same speed rule and side-margin fit as tools/render.mjs
        await page.evaluate(({ f, len }) => { const d = window.inst.duration, sp = Math.min(2, Math.max(0.5, d / len)); window.inst.seek(Math.min(d, f * len * sp));
          for (const t of document.querySelectorAll('svg text')) { if (t.getAttribute('text-anchor') !== 'middle') continue; const w = t.getBBox().width, c = +t.getAttribute('x'), half = Math.min(c - 90, 990 - c); if (w && w / 2 > half) t.setAttribute('font-size', (+t.getAttribute('font-size') * (half * 2) / w * 0.98).toFixed(2)); } }, { f, len: x.duration_hint_s });
        fs.writeFileSync(path.join(out, `f${String(list.length).padStart(2, '0')}.png`), await page.screenshot({ type: 'png' })); list.push(`${x.beat_id} at ${(at + f * x.duration_hint_s).toFixed(1)}s`);
      }
      at += x.duration_hint_s;
    }
  } finally { await b.close(); }
  return list;
}
