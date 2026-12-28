// usage: node tools/render.mjs <episode dir> <voice-run-id> [--draft]
// storyboard.json + words.json + voice run (voice.wav, captions.ass) -> renders/<ep>/<run>/{final|draft}.mp4 + manifest
import { chromium } from 'playwright'; import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { hashJson, sha256 } from './lib/hash.mjs'; import { validate } from './lib/validate.mjs';
import { sceneSource, browserArgs } from './lib/scene-source.mjs'; import { root, newRunId, readJson, writeJson, episodeRenderDir, ffmpegPath } from './lib/run.mjs';

export async function render(episodeDir, voiceRunId, { draft = false } = {}) {
  const sb = readJson(path.join(episodeDir, 'storyboard.json')), words = readJson(path.join(episodeDir, 'words.json'));
  for (const [n, d] of [['storyboard', sb], ['words', words]]) { const v = validate(n, d); if (!v.ok) throw new Error(`${n} invalid: ${v.errors.join('; ')}`); }
  const missing = sb.beats.filter((b) => b.missing_module); if (missing.length) throw new Error(`cannot render: missing modules ${missing.map((b) => b.missing_module.name).join(', ')}`);
  const vdir = episodeRenderDir(episodeDir, voiceRunId), runId = newRunId(), out = episodeRenderDir(episodeDir, runId); fs.mkdirSync(out, { recursive: true });
  const FPS = draft ? 15 : 30, SCALE = draft ? 0.5 : 1, W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), kind = draft ? 'draft' : 'final';
  const audio = path.join(vdir, 'voice.wav'), ass = path.join(vdir, 'captions.ass');
  // beat windows from word timings: beat i runs from its start to the next beat's start (first from 0)
  const wb = Object.fromEntries(words.beats.map((b) => [b.beat_id, b])); const order = sb.beats.map((b) => b.beat_id);
  const total = words.beats.at(-1).end + 0.5;
  const win = order.map((id, i) => ({ id, start: i === 0 ? 0 : wb[id].start, end: i === order.length - 1 ? total : wb[order[i + 1]].start }));
  const scenes = [...new Set(sb.beats.map((b) => b.scene_module).concat(sb.cover.scene_module))];
  const src = Object.fromEntries(scenes.map((s) => [s, sceneSource(s)]));
  const host = `<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:#000;overflow:hidden}.l{position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;transform:scale(${SCALE})}</style><div id=r></div>`;
  const hostFile = path.join(out, 'host.html'); fs.writeFileSync(hostFile, host);
  const browser = await chromium.launch(browserArgs(scenes)); const t0 = Date.now();
  const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e))); await page.goto('file://' + hostFile);
  const info = await page.evaluate(async ({ src, beats, cover, win }) => {
    const mods = {}; for (const [k, s] of Object.entries(src)) mods[k] = await import(URL.createObjectURL(new Blob([s], { type: 'text/javascript' })));
    // Safe-margin fitter: shrink any centered SVG text that would cross x 90..990 (phones crop the sides of 9:16 video). Pure function of the text, so renders stay deterministic.
    window.fit = (d) => { for (const t of d.querySelectorAll('svg text')) { if (t.getAttribute('text-anchor') !== 'middle') continue; if (!t.dataset.fs0) t.dataset.fs0 = t.getAttribute('font-size'); t.setAttribute('font-size', t.dataset.fs0); const x = +t.getAttribute('x'), bb = t.getBBox(); if (!bb.width) continue; const half = Math.min(x - 90, 990 - x); if (bb.width / 2 > half) t.setAttribute('font-size', (+t.dataset.fs0 * (half * 2) / bb.width * 0.98).toFixed(2)); } };
    const root = document.getElementById('r'); window.L = [];
    const mk = (mod, params) => { const d = document.createElement('div'); d.className = 'l'; d.style.display = 'none'; root.appendChild(d); const inst = mods[mod].mount(d, params ?? {}); return { d, inst }; };
    window.cover = mk(cover.scene_module, { title: cover.title_text, ...(cover.params ?? {}) });
    beats.forEach((b, i) => { const l = mk(b.scene_module, { ...(b.params ?? {}), title: b.params?.title ?? b.on_screen_text }); l.win = win[i]; window.L.push(l); });
    return window.L.map((l) => l.inst.duration);
  }, { src, beats: sb.beats, cover: sb.cover, win });
  const warnings = []; info.forEach((nat, i) => { const w = win[i].end - win[i].start, sp = nat / w; if (sp < 0.5 || sp > 2) warnings.push(`${win[i].id}: scene natural ${nat.toFixed(1)}s vs window ${w.toFixed(1)}s needs ${sp.toFixed(2)}x speed (clamped)`); });
  const video = path.join(out, `${kind}-silent.mp4`), N = Math.ceil(total * FPS);
  const enc = spawn(ffmpegPath(), ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', draft ? '28' : '20', video], { stdio: ['pipe', 'inherit', 'inherit'] });
  const hashes = [];
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    await page.evaluate(({ t, info, win }) => { let k = win.findIndex((w) => t >= w.start && t < w.end); if (k < 0) k = win.length - 1; window.L.forEach((l, j) => { l.d.style.display = j === k ? 'block' : 'none'; }); const sp = Math.min(2, Math.max(0.5, info[k] / (win[k].end - win[k].start))); window.L[k].inst.seek(Math.min(info[k], (t - win[k].start) * sp)); window.fit(window.L[k].d); }, { t, info, win });
    const buf = await page.screenshot({ type: 'png' }); hashes.push(crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16));
    if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
  }
  enc.stdin.end(); await new Promise((r) => enc.on('close', r));
  // cover (full-res frame at t=0 of the cover scene)
  if (!draft) { await page.evaluate(() => { window.L.forEach((l) => { l.d.style.display = 'none'; }); window.cover.d.style.display = 'block'; window.cover.inst.seek(2); window.fit(window.cover.d); }); fs.writeFileSync(path.join(out, 'cover.png'), await page.screenshot({ type: 'png' })); }
  const chromiumV = browser.version(); await browser.close();
  const final = path.join(out, `${kind}.mp4`);
  const vf = `ass=${ass}${draft ? ',scale=540:960' : ''}`;
  // captions burn-in needs full-res PlayRes; for draft scale the ASS PlayRes via scale after burn
  execFileSync(ffmpegPath(), ['-v', 'error', '-y', '-i', video, '-i', audio, '-vf', draft ? `scale=1080:1920,ass=${ass},scale=${W}:${H}` : `ass=${ass}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', draft ? '28' : '20', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', final]);
  const ffv = execFileSync(ffmpegPath(), ['-version'], { encoding: 'utf8' }).split('\n')[0];
  const manifest = { schema_version: 1, topic_id: sb.topic_id, run_id: runId, kind, inputs_hash: hashJson(sb), storyboard_hash: hashJson(sb), words_hash: hashJson(words), audio_hash: sha256(fs.readFileSync(audio)),
    tools: { chromium: chromiumV, ffmpeg: ffv, node: process.version, tts: 'kokoro-v1.0 af_heart' }, fps: 30, width: 1080, height: 1920, duration_s: +total.toFixed(2), frame_digest: sha256(hashes.join()),
    output: { file: `${kind}.mp4`, sha256: sha256(fs.readFileSync(final)), bytes: fs.statSync(final).size }, render_wall_s: +((Date.now() - t0) / 1000).toFixed(1), created_at: new Date().toISOString().replace(/\.\d+Z$/, 'Z') };
  if (draft) { manifest.width = 1080; manifest.height = 1920; manifest.fps = 30; manifest.note = undefined; }
  const v = validate('render-manifest', manifest); if (!v.ok) throw new Error('manifest invalid: ' + v.errors.join('; '));
  fs.mkdirSync(path.join(episodeDir, 'manifests'), { recursive: true }); writeJson(path.join(episodeDir, 'manifests', `${runId}.json`), manifest);
  return { runId, out, final, manifest, warnings, pageErrors: errs };
}
if (process.argv[1]?.endsWith('render.mjs')) {
  const r = await render(path.resolve(process.argv[2]), process.argv[3], { draft: process.argv.includes('--draft') });
  console.log(JSON.stringify({ runId: r.runId, file: r.final, wall_s: r.manifest.render_wall_s, duration_s: r.manifest.duration_s, warnings: r.warnings, pageErrors: r.pageErrors }, null, 1));
}
