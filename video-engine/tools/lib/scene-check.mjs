// Draws every storyboard picture at several moments and reports mistakes in words: wrong parameters, text outside the phone-safe area, text on top of other text.
import { chromium } from 'playwright'; import { sceneSource, browserArgs } from './scene-source.mjs';
/** pictures: [{where, scene, params, seconds?}] -> list of problems (empty when all is well). Text checks apply to scenes built on scene-lib. */
export async function sceneProblems(pictures) {
  const b = await chromium.launch(browserArgs([...new Set(pictures.map((p) => p.scene))].filter((s) => /^[a-z0-9-]+$/.test(s)))), out = [];
  try {
    const page = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    for (const { where, scene, params, seconds } of pictures) {
      const src = sceneSource(scene), illustrated = src.includes('Shared drawings for illustrated network scenes'); await page.setContent('<body style="margin:0"><div id=r></div>');
      const r = await page.evaluate(async ({ src, params, seconds, illustrated }) => {
        const root = document.getElementById('r'), found = new Set(), url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })); let inst;
        try { inst = (await import(url)).mount(root, params ?? {}); } catch (e) { return [e.message]; }
        const last = Math.max(0, ...['steps', 'stages', 'spans', 'marks', 'messages', 'states', 'focus'].flatMap((k) => (Array.isArray(params?.[k]) ? params[k] : []).map((x) => x.t ?? 0)));
        if (seconds && last >= seconds) found.add(`something starts at ${last} s but the beat lasts ${seconds} s`);
        const shown = (t, svg) => { for (let e = t; e !== svg; e = e.parentNode) if (+(e.getAttribute('opacity') ?? 1) < 0.2) return false; return !!t.textContent; };
        if (illustrated) for (let i = 0; i <= 12; i++) {
          inst.seek((inst.duration * i) / 12); const svg = root.querySelector('svg'), T = [...svg.querySelectorAll('text')].filter((t) => shown(t, svg) && t.textContent !== '?').map((t) => { const q = t.getBoundingClientRect(); return { s: t.textContent, l: q.left, r: q.right, t: q.top, b: q.bottom }; });
          T.forEach((a, j) => { if (a.l < 88 || a.r > 992 || a.b > 1445) found.add(`text "${a.s}" is outside the phone-safe area`); T.slice(j + 1).forEach((c) => { if (a.l < c.r - 4 && c.l < a.r - 4 && a.t < c.b - 12 && c.t < a.b - 12) found.add(`text "${a.s}" is on top of "${c.s}"`); }); });
        }
        return [...found];
      }, { src, params, seconds, illustrated }).catch((e) => [e.message.split('\n')[0]]);
      out.push(...r.map((p) => `${where} (${scene}): ${p}`));
    }
  } finally { await b.close(); }
  return out;
}
export const storyboardPictures = (sb) => [{ where: 'cover', scene: sb.cover.scene_module, params: { title: sb.cover.title_text, ...(sb.cover.params ?? {}) } }, ...sb.beats.filter((x) => x.scene_module).map((x) => ({ where: x.beat_id, scene: x.scene_module, params: { ...x.params, title: x.params?.title ?? x.on_screen_text }, seconds: x.duration_hint_s }))];
