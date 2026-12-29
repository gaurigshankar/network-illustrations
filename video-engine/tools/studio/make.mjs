// The production line for one topic: research -> story -> storyboard -> independent fact-check -> judge -> voice/render -> frame review -> ready for the author.
// Deterministic apart from saved AI answers (see ai.mjs), so running it again continues where it stopped. It cannot approve or upload anything.
import { sceneSource, is3d } from '../lib/scene-source.mjs'; import { brandProblems } from '../lib/brand.mjs'; import { sceneProblems, storyboardPictures } from '../lib/scene-check.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process';
import { hashJson, sha256 } from '../lib/hash.mjs'; import { root, readJson, writeJson, latestFinal, episodeRenderDir, ffmpegPath } from '../lib/run.mjs'; import { validate } from '../lib/validate.mjs';
import { runChecks, contentHash } from '../lib/checks.mjs'; import { checkCitations, loadSource, normalise } from '../lib/citations.mjs'; import { loadPolicy, tierOf, claimProblems, independentCheck } from '../lib/source-policy.mjs';
import { claude, codex, NeedsAuthor, OutOfAllowance, childEnv } from './ai.mjs'; import { previewFrames } from '../lib/preview.mjs'; import * as SHAPE from './shapes.mjs'; import { sourceHints } from './hints.mjs';
const cfg = readJson(path.join(root, 'config/studio.json')), MAKER = 'Hop by Bit studio';
const promptText = (n) => fs.readFileSync(path.join(root, 'prompts/studio', `${n}.md`), 'utf8').replaceAll('{{ROOT}}', root).replaceAll('{{MAX_CARDS}}', cfg.max_text_card_beats);
const J = (x) => JSON.stringify(x, null, 1), today = () => new Date().toISOString().slice(0, 10), serious = (f) => f.severity !== 'minor';
export const workDir = (id) => path.join(root, 'renders/studio', id);
export const readNotes = (id) => { const p = path.join(workDir(id), 'notes.json'); return fs.existsSync(p) ? readJson(p) : []; };
export function addNote(id, text) { const w = workDir(id), sp = path.join(w, 'status.json'); fs.mkdirSync(w, { recursive: true }); const n = readNotes(id); n.push({ text, after_round: fs.existsSync(sp) ? readJson(sp).judge_rounds ?? 0 : 0, at: new Date().toISOString() }); writeJson(path.join(w, 'notes.json'), n); }

export function sceneGuide(skip = '') {
  const eg = {}; for (const d of fs.readdirSync(path.join(root, 'episodes')).filter((x) => !skip || !x.startsWith(skip))) { const p = path.join(root, 'episodes', d, 'storyboard.json'); if (fs.existsSync(p)) for (const b of readJson(p).beats) if (b.scene_module && b.params) { const t = JSON.stringify(b.params); if (t.length < 700 && t.length > (eg[b.scene_module]?.length ?? 0)) eg[b.scene_module] = t; } }
  return fs.readdirSync(path.join(root, 'scenes')).map((s) => { const c = fs.readFileSync(path.join(root, 'scenes', s, 'scene.js'), 'utf8').split('\n'); const end = c.findIndex((l) => !l.startsWith('//')); return `${c.slice(0, end).join('\n')}\nexample params: ${eg[s] ?? 'none'}`; }).join('\n\n');
}
const recentOrders = (id) => fs.readdirSync(path.join(root, 'episodes')).filter((d) => !d.startsWith(id)).sort().slice(-12).flatMap((d) => { const p = path.join(root, 'episodes', d, 'storyboard.json'); return fs.existsSync(p) ? [readJson(p).beats.map((b) => b.scene_module).join(' > ')] : []; });
const toClaim = (c, policy) => { const src = ({ version, release, ...s }) => ({ ...s, ...(version ? { version } : {}), ...(release ? { release } : {}), tier: tierOf(s.url, policy), retrieved: today() }); return { id: c.id, text: c.text, kind: 'fact', source: src(c.source), ...(c.cross_checks.length ? { cross_checks: c.cross_checks.map(src) } : {}), verification: 'excerpt_checked', confidence: c.confidence }; };
/** Keeps claims whose quote is really in an official source. Returns the reasons for the rest. A bad cross-check is dropped, not fatal. */
export async function verifyClaims(raw, policy, opts = {}) {
  const claims = raw.map((c) => toClaim(c, policy)), res = await checkCitations({ claims }, opts), bad = [], good = [];
  for (const c of claims) {
    const main = res.find((r) => r.id === c.id), words = c.source.excerpt.split(/\s+/).length;
    const why = [...claimProblems(c, policy), ...(main.result === 'verified' ? [] : [`${c.id}: ${main.detail}`]), ...(words < 4 ? [`${c.id}: excerpt too short to prove anything`] : [])];
    if (c.cross_checks) { c.cross_checks = c.cross_checks.filter((_, i) => { const r = res.find((q) => q.id === `${c.id}/x${i + 1}`); if (r.result !== 'verified') bad.push(`${c.id} cross-check ${i + 1} dropped: ${r.detail}`); return r.result === 'verified'; }); if (!c.cross_checks.length) delete c.cross_checks; }
    if (why.length) bad.push(...why); else { const t = await loadSource(c.source, opts); c.source.content_hash = sha256(t.text); good.push(c); }
  }
  return { good, bad };
}
export function assemble(topic, slug, research, story, sb) {
  const id = topic.id, H = { schema_version: 1, topic_id: id }, bid = (i) => `b${String(i + 1).padStart(2, '0')}`;
  const hooks = { ...H, inputs_hash: hashJson(research), candidates: story.hooks.map((h, i) => ({ id: `h${i + 1}`, text: h.text, framework: h.framework, payoff_beat: h.payoff, supporting_claim_ids: h.claim_ids, scores: h.scores })), selected_id: 'h1', rationale: story.rationale };
  const words = story.beats.reduce((n, b) => n + b.narration.split(/\s+/).length, 0);
  const script = { ...H, inputs_hash: hashJson(hooks), learning_outcome: story.learning_outcome, approx_duration_s: Math.min(60, Math.round(words / 2.6 + 0.35 * (story.beats.length - 1))), beats: story.beats.map((b, i) => ({ id: bid(i), role: b.role, narration: b.narration, claim_ids: b.claim_ids, ...(b.pronunciation.length ? { pronunciation: b.pronunciation } : {}) })) };
  if (!sb) return { hooks, script };
  const storyboard = { ...H, inputs_hash: hashJson(script), fps: 30, width: 1080, height: 1920, ...(sb.look ? { look: { style: sb.look, reason: sb.look_reason } } : {}), cover: { title_text: sb.cover.title_text, scene_module: sb.cover.scene_module, params: JSON.parse(sb.cover.params_json) }, beats: sb.beats.map((b) => ({ beat_id: b.beat_id, duration_hint_s: b.seconds, scene_module: b.scene_module, params: JSON.parse(b.params_json), on_screen_text: b.on_screen_text, visual: b.visual, animation: b.animation, caption_style: 'default', claim_ids: script.beats.find((x) => x.id === b.beat_id)?.claim_ids ?? [] })) };
  const refs = [...new Set(research.claims.filter((c) => script.beats.some((b) => b.claim_ids.includes(c.id))).flatMap((c) => [c.source, ...(c.cross_checks ?? [])]).map((s) => `${s.title}${s.locator ? ', ' + s.locator : ''}: ${s.url}`))];
  const publish = { ...H, inputs_hash: hashJson(storyboard), titles: story.titles, descriptions: { youtube: story.youtube_description, instagram: story.instagram_caption }, hashtags: story.hashtags.map((h) => '#' + h.replace(/^#/, '').replace(/\s/g, '')), pinned_comment: story.pinned_comment, engagement_question: story.engagement_question, references: refs, disclosures: { synthetic_voice: true, altered_content_label: true } };
  return { hooks, script, storyboard, publish };
}
/** One look per video (docs/41): a 2D video has no 3D picture; a 3D video opens and ends in 3D, and at most two beats in between stay 2D. want = the look the author fixed for the topic, if any. */
export function lookProblems(sb, want) {
  const look = sb.look?.style, e = [], flat = sb.beats.filter((b) => !is3d(b.scene_module)); if (want && look !== want) e.push(`the look of this video is already fixed as ${want}; set look to ${want}`);
  if (look === '2d') for (const [n, s] of [['cover', sb.cover.scene_module], ...sb.beats.map((b) => [b.beat_id, b.scene_module])]) if (is3d(s)) e.push(`${n}: ${s} is a 3D scene but this video's look is 2d; use one look for the whole video`);
  if (look === '3d') { for (const [n, s] of [['cover', sb.cover.scene_module], ['the first beat', sb.beats[0].scene_module], ['the last beat', sb.beats.at(-1).scene_module]]) if (!is3d(s)) e.push(`${n} must be a 3D scene, because this video's look is 3d`); if (flat.length > 2) e.push(`${flat.length} beats are 2D; a 3D video may have at most 2. If the 3D scenes cannot show this topic, choose look 2d`); }
  return e;
}
/** Rules on top of the mechanical checks. */
export function studioRules(a) {
  const e = []; if (a.script) { const w = a.script.beats.reduce((n, b) => n + b.narration.split(/\s+/).length, 0); if (w > 95 || w < 40) e.push(`narration is ${w} words; aim for 60 to 85`); if (normalise(a.hooks.candidates[0].text) !== normalise(a.script.beats[0].narration)) e.push('first hook must equal beat 1 word for word'); for (const b of a.script.beats) if (['hook', 'takeaway'].includes(b.role) && !b.claim_ids.length) e.push(`${b.id}: ${b.role} must cite its claims`); }
  if (a.storyboard) { const cards = a.storyboard.beats.filter((b) => b.scene_module === 'state-timeline').length; if (cards > cfg.max_text_card_beats) e.push(`${cards} beats are plain text cards; at most ${cfg.max_text_card_beats}`); const plain = a.storyboard.beats.filter((b) => cfg.plain_scenes.includes(b.scene_module)).length, room = Math.floor(a.storyboard.beats.length / 2); if (plain > room) e.push(`${plain} beats use plain diagrams (${cfg.plain_scenes.join(', ')}); at most ${room} here, draw the rest with illustrated scenes`); if (a.storyboard.look?.style !== '3d' && new Set(a.storyboard.beats.map((b) => b.scene_module)).size < 2) e.push('use at least two different scenes'); for (const b of a.storyboard.beats) { if ((b.params?.title ?? '').length > 30) e.push(`${b.beat_id}: title over 30 characters`); if (b.scene_module === 'sequence-diagram' && b.params?.actors?.length !== 2) e.push(`${b.beat_id}: sequence-diagram needs exactly 2 actors`); } }
  if (a.publish) for (const t of a.publish.titles) if (t.length > 70) e.push(`title over 70 characters: ${t}`);
  return e;
}
const others = (dir) => fs.readdirSync(path.join(root, 'episodes')).filter((d) => d !== path.basename(dir)).flatMap((d) => { const p = path.join(root, 'episodes', d, 'storyboard.json'); return fs.existsSync(p) ? [{ id: d, sb: readJson(p) }] : []; });
const problems = (a, dir) => [...runChecks(a, { sceneModules: fs.readdirSync(path.join(root, 'scenes')), lexicon: readJson(path.join(root, 'config/lexicon.json')), otherStoryboards: others(dir) }).filter((c) => c.result === 'fail').map((c) => `${c.name}: ${c.detail}`), ...studioRules(a)];
const node = (args) => new Promise((res) => { const p = spawn('node', args, { cwd: root, env: childEnv() }); let out = '', err = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err = (err + d).slice(-4000); }); p.on('close', (code) => res({ code, out, err })); });

/** Voice and render, saved by content. Returns {runId} or {error}. */
async function build(dir, work, log) {
  const rd = (n) => readJson(path.join(dir, `${n}.json`)), sb = rd('storyboard'), scenes = [...new Set([sb.cover, ...sb.beats].map((b) => b.scene_module))].map((s) => sha256(sceneSource(s)));
  const key = sha256(JSON.stringify([rd('script'), sb, scenes, readJson(path.join(root, 'config/lexicon.json')), readJson(path.join(root, 'config/voice.json')), ...['tools/render.mjs', 'tools/voice/synth.py', 'tools/voice/align.py'].map((f) => sha256(fs.readFileSync(path.join(root, f))))])).slice(7, 23), saved = path.join(work, 'builds', key + '.json'); fs.mkdirSync(path.dirname(saved), { recursive: true });
  if (fs.existsSync(saved)) { const s = readJson(saved); if (fs.existsSync(path.join(episodeRenderDir(dir, s.runId), 'final.mp4'))) { writeJson(path.join(dir, 'words.json'), s.words); fs.mkdirSync(path.join(dir, 'manifests'), { recursive: true }); writeJson(path.join(dir, 'manifests', `${s.runId}.json`), s.manifest); return s; } }
  log('voice and render'); const v = await node(['tools/voice.mjs', dir]); if (v.code) throw new Error('voice failed: ' + v.err.slice(-400));
  const vr = JSON.parse(v.out.slice(v.out.indexOf('{'))), r = await node(['tools/render.mjs', dir, vr.runId]); if (r.code) return { error: 'render failed, check scene params: ' + r.err.slice(-500) };
  const info = JSON.parse(r.out.slice(r.out.indexOf('{'))); if (info.pageErrors.length) return { error: 'scene error: ' + info.pageErrors.join('; ').slice(0, 500) };
  const s = { runId: info.runId, words: rd('words'), manifest: readJson(path.join(dir, 'manifests', `${info.runId}.json`)) }; writeJson(saved, s); return s;
}
const ff = (args) => { const r = spawnSync(ffmpegPath(), ['-v', 'error', '-y', ...args]); if (r.status) throw new Error('ffmpeg: ' + r.stderr); };
/** f00.png, f01.png, ... tiled six to a sheet. */
const tile = (out, n) => { const sheets = []; for (let k = 0; k < n; k += 6) { const f = path.join(out, `sheet${sheets.length + 1}.png`); ff(['-start_number', String(k), '-framerate', '1', '-i', path.join(out, 'f%02d.png'), '-frames:v', '1', '-vf', `trim=end_frame=${Math.min(6, n - k)},tile=3x2:padding=12:color=white`, f]); sheets.push(f); } return sheets; };
/** The picture reviewer's question. preview = stills drawn before the voice exists. */
export const framesAsk = (sheets, list, A, preview) => `IMAGES: ${sheets.map((s) => path.basename(s)).join(', ')} (six tiles per sheet, three per row)\n${preview ? 'These are previews drawn before the voice is recorded: there are no captions yet and times are estimates, so do not report missing captions or small timing differences.\n' : ''}TILES IN ORDER:\n${list.map((l, i) => `${i + 1}. ${l}`).join('\n')}\n\nNARRATION:\n${A.script.beats.map((b) => `${b.id}: ${b.narration}`).join('\n')}\n\nWHAT MOVES IN EACH BEAT (you see only two moments of it):\n${A.storyboard.beats.map((b) => `${b.beat_id}: ${b.animation}`).join('\n')}`;
export async function previewSheets(sb, out) { const list = await previewFrames(sb, out); return { list, sheets: tile(out, list.length) }; }
/** Two frames per beat, tiled six to a sheet. */
function contactSheets(dir, work, runId, sb, words) {
  const out = path.join(work, 'frames', runId), mp4 = path.join(episodeRenderDir(dir, runId), 'final.mp4'), list = []; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  sb.beats.forEach((b, i) => { const w = words.beats[i], end = words.beats[i + 1]?.start ?? w.end, s = i ? w.start : 0; for (const f of [i ? 0.35 : 0.08, 0.88]) { const t = +(s + (end - s) * f).toFixed(2); ff(['-ss', String(t), '-i', mp4, '-frames:v', '1', '-vf', 'scale=432:768', path.join(out, `f${String(list.length).padStart(2, '0')}.png`)]); list.push(`${b.beat_id} at ${t}s`); } });
  return { sheets: tile(out, list.length), list };
}

export async function make(topic, { slug, log = console.log, remake = false, pictures = false } = {}) {
  const id = topic.id, old = fs.readdirSync(path.join(root, 'episodes')).find((d) => d.startsWith(id + '-')), dir = path.join(root, 'episodes', old ?? `${id}-${slug}`), work = workDir(id), policy = loadPolicy(), P = Object.fromEntries(['research', 'story', 'storyboard', 'factcheck', 'judge', 'frames', 'storycheck'].map((n) => [n, promptText(n)]));
  if (!remake && old && fs.existsSync(path.join(dir, 'gates.json')) && Object.values(readJson(path.join(dir, 'gates.json')).gates).some((g) => g.status === 'approved')) throw new NeedsAuthor('you already approved this episode; remaking it would discard that approval, so nothing was touched. If you want that, add --remake');
  const off = brandProblems(); if (off.length) throw new Error('colours outside config/brand-colors.json: ' + off.join('; '));
  if (topic.author_insight === 'required') throw new NeedsAuthor('this topic needs your own field insight, which cannot be generated');
  fs.mkdirSync(work, { recursive: true }); const say = (m) => log(`[${id}] ${m}`), st = { id, episode: path.basename(dir), state: 'working', judge_rounds: 0 }, save = (x) => writeJson(path.join(work, 'status.json'), Object.assign(st, x, { updated: new Date().toISOString() }));
  const lock = path.join(work, 'lock'); if (fs.existsSync(lock)) { let alive = true; try { process.kill(Number(fs.readFileSync(lock, 'utf8')), 0); } catch { alive = false; } if (alive) throw new Error(`${id} is already being made by process ${fs.readFileSync(lock, 'utf8')}`); } fs.writeFileSync(lock, String(process.pid));
  let keep = () => {};
  try {
    // start.json: the last story and pictures of a stopped or finished topic. A new note continues from there, so older versions are not drawn and fact-checked again.
    const stp = path.join(work, 'start.json'); if (remake) fs.rmSync(stp, { force: true });
    // redraw.json: checked words to keep, and pictures to start from. It stays, so a resumed run asks the same questions.
    const rp = path.join(work, 'redraw.json'), fp = path.join(work, 'final.json'); if (pictures && !(fs.existsSync(rp) && readJson(rp).open)) { if (!fs.existsSync(fp)) throw new NeedsAuthor('there is no finished studio version to redraw; run make without --pictures'); writeJson(rp, { ...readJson(fp), at: new Date().toISOString(), open: true }); }
    const redraw = fs.existsSync(rp) ? readJson(rp) : null, begin = fs.existsSync(stp) ? readJson(stp) : null, start = begin && (!redraw || begin.at > redraw.at) ? begin : null, seed = start ?? redraw, notesNow = () => readNotes(id).filter((n) => !seed || n.at > seed.at);
    if (start?.stopped && !notesNow().length) throw new NeedsAuthor(start.stopped);
    save({ step: 'research' }); say(start ? 'continuing from the last version' : seed ? 'keeping the checked facts and words; redrawing the pictures' : 'research (Sonnet)');
    // the first research request is kept, so a growing source list does not silently restart a finished topic
    const ap = path.join(work, 'ask.json'); if (!fs.existsSync(ap)) writeJson(ap, { system: P.research, text: `TOPIC: ${topic.title}\nIDEA: ${topic.idea ?? topic.hook_seed ?? ''}\nKNOWN ACCURACY RISK: ${topic.accuracy_risk ?? 'unknown'}\n\nWHERE TO START (trusted master list):\n${sourceHints(topic, policy.master)}` });
    const ask = readJson(ap).text; P.research = readJson(ap).system; let research, story, sb, why = [];
    if (seed) research = seed.research; else for (let k = 0; ; k++) {
      const r = await claude(work, 'research', { system: P.research, tools: 'research', schema: SHAPE.RESEARCH, prompt: ask + (why.length ? `\n\nYOUR LAST ANSWER FAILED THESE CHECKS. Return a full corrected list; replace or drop what cannot be proven:\n${why.join('\n')}\n\nLAST ANSWER:\n${J(research)}` : '') });
      const v = await verifyClaims(r.claims, policy); if (v.good.length >= 4 || (k >= cfg.max_fix_retries && v.good.length >= 3)) { research = { schema_version: 1, topic_id: id, inputs_hash: sha256('topic:' + topic.title), claims: v.good, misconceptions: r.misconceptions, surprising_facts: r.surprising_facts, visual_opportunities: r.visual_opportunities }; break; }
      if (k >= cfg.max_fix_retries) throw new NeedsAuthor(`could not prove enough facts from official sources (${v.good.length} proven). ${v.bad.join('; ').slice(0, 600)}`); why = v.bad; research = r; say(`research retry: ${v.good.length} claims proven`);
    }
    say(`${research.claims.length} claims proven word for word; ${research.claims.filter((c) => independentCheck(c, policy)).length} also cross-checked on an independent site`);
    const lex = Object.keys(readJson(path.join(root, 'config/lexicon.json'))).join(', '), claimsText = () => J(research.claims.map((c) => ({ id: c.id, text: c.text, excerpt: c.source.excerpt, source: `${c.source.title} ${c.source.release ?? ''} ${c.source.locator}`, url: c.source.url })));
    const fixLoop = async (first, call, test, name) => { let x = first ?? await call(''); for (let k = 0; ; k++) { let bad; try { bad = await test(x); } catch (e) { bad = ['not usable: ' + e.message]; } if (!bad.length) return x; if (k >= cfg.max_fix_retries) throw new NeedsAuthor(`${name} still fails checks: ${bad.join('; ').slice(0, 600)}`); say(`${name}: fixing ${bad.length} check(s)`); x = await call(`\n\nYOUR LAST ANSWER:\n${J(x)}\n\nIT FAILED THESE CHECKS. Return the full corrected answer:\n${bad.join('\n')}`); } };
    const storyAsk = () => `TOPIC: ${topic.title}\nIDEA: ${topic.idea ?? topic.hook_seed ?? ''}\n\nCLAIMS:\n${claimsText()}\n\nTERMS WITH KNOWN PRONUNCIATION: ${lex}`;
    const testStory = (s) => { const a = assemble(topic, slug, research, s); return problems({ research, ...a }, dir); };
    save({ step: 'story' }); if (!seed) say('story (Opus)'); story = await fixLoop(seed?.story ?? null, (x) => claude(work, 'story', { system: P.story, schema: SHAPE.STORY, prompt: storyAsk() + x }), testStory, 'story');
    if (!seed) {   // the words are checked against their quotes before any picture is drawn; Codex still checks them on the open web later
      const c = await claude(work, 'storycheck', { system: P.storycheck, schema: SHAPE.STORYCHECK, prompt: `CLAIMS:\n${claimsText()}\n\nSTORY:\n${J(story)}` }), major = c.findings.filter(serious).length; say(`early check of the words: ${major} serious, ${c.findings.length - major} minor`);
      if (major) { const fix = `\n\nYOUR STORY:\n${J(story)}\n\nA READER COMPARED IT WITH THE EXCERPTS. Correct every major point, and a minor one where a small change of words is enough; change nothing else:\n${c.findings.map((f) => `${f.severity}, ${f.where}: "${f.sentence}" ${f.problem} Suggested: ${f.correction}`).join('\n')}`; story = await fixLoop(null, (x) => claude(work, 'story', { system: P.story, schema: SHAPE.STORY, prompt: storyAsk() + (x || fix) }), testStory, 'story after the early check'); }
    }
    // other episodes change over time; keep the examples this topic started with, so a resumed run asks the same questions. A scene whose documented parameters change refreshes them; a pure drawing fix only re-renders.
    const cp = path.join(work, 'context.json'), code = sha256(fs.readdirSync(path.join(root, 'scenes')).map((s) => fs.readFileSync(path.join(root, 'scenes', s, 'scene.js'), 'utf8').split('\n').filter((l) => l.startsWith('//')).join('\n')).join('\n')); if (!fs.existsSync(cp) || readJson(cp).code !== code) writeJson(cp, { code, guide: sceneGuide(id), orders: recentOrders(id).join('\n') });
    const { guide, orders } = readJson(cp), history = [...(seed?.history ?? [])]; sb = seed?.sb ?? null; let judged = 0, applied = start ? start.at : '', visual = 0, sbFeedback = '', fc, frames, built, A;
    keep = (stopped) => { if (sb) writeJson(stp, { at: stopped ? new Date().toISOString() : applied || new Date().toISOString(), research, story, sb, history, ...(stopped ? { stopped } : {}) }); };
    const cited = () => { const used = new Set(assemble(topic, slug, research, story).script.beats.flatMap((b) => b.claim_ids)); return J(research.claims.filter((c) => used.has(c.id)).map((c) => ({ id: c.id, text: c.text, excerpt: c.source.excerpt, source: `${c.source.title} ${c.source.release ?? ''} ${c.source.locator}`, url: c.source.url }))); };   // a fact no beat uses cannot stop a video
    const draw = async () => {
      const want = topic.look ?? sb?.look;   // one look per video: the first choice stays
      const scr = assemble(topic, slug, research, story).script; save({ step: 'storyboard', judge_rounds: judged }); say('storyboard (Sonnet)');
      const sbAsk = `SCRIPT:\n${J(scr.beats)}\n\nCLAIMS:\n${claimsText()}\n\nSCENES:\n${guide}${topic.look ? `\n\nLOOK CHOSEN BY THE AUTHOR: ${topic.look}` : want ? `\n\nLOOK ALREADY CHOSEN FOR THIS VIDEO, KEEP IT: ${want}` : ''}\n\nRECENT SCENE ORDERS TO AVOID:\n${orders}${sb ? `\n\nCURRENT STORYBOARD (change only what the script or the feedback requires):\n${J(sb)}` : ''}${sbFeedback ? `\n\nFEEDBACK TO ACT ON:\n${sbFeedback}` : ''}`;
      sb = await fixLoop(null, (x) => claude(work, 'storyboard', { system: P.storyboard, schema: SHAPE.STORYBOARD, prompt: sbAsk + x }), async (b) => { const x = assemble(topic, slug, research, story, b), bad = [...problems({ research, ...x }, dir), ...lookProblems(x.storyboard, want)]; return bad.length ? bad : sceneProblems(storyboardPictures(x.storyboard)); }, 'storyboard'); say(`look: ${sb.look}, because ${sb.look_reason}`);
    };
    let previews = 0;
    /** Draws, then has still pictures reviewed before the paid fact-check, the voice and the render. What is left after the last round is for the final frame review. */
    const drawAndPreview = async () => {
      await draw(); const asked = sbFeedback;
      for (let k = 0; k < cfg.max_preview_rounds && previews < cfg.max_preview_rounds * 2; k++) {
        previews++; save({ step: 'preview' }); const X = assemble(topic, slug, research, story, sb), p = await previewSheets(X.storyboard, path.join(work, 'frames', 'preview'));
        const bad = (await claude(work, 'preview', { system: P.frames, tools: 'images', images: p.sheets, schema: SHAPE.FRAMES, prompt: framesAsk(p.sheets, p.list, X, true) })).findings.filter((f) => serious(f) && f.fix_in === 'storyboard');
        say(`preview of the pictures: ${bad.length ? bad.length + ' to fix: ' + bad.map((f) => `${f.beat_id} ${f.issue.slice(0, 80)}`).join(' | ') : 'clean'}`); if (!bad.length) return;
        sbFeedback = [asked, bad.map((f) => `${f.beat_id} (${f.lens}, ${f.severity}): ${f.issue} Fix: ${f.fix}`).join('\n')].filter(Boolean).join('\n'); await draw();
      }
    };
    /** Writes the episode, builds it and looks at the frames. Returns what is wrong with the pictures, or ''. */
    const look = async () => {
      const H = { schema_version: 1, topic_id: id }; fs.mkdirSync(path.join(dir, 'runs'), { recursive: true }); for (const n of ['words', 'qa', 'storyboard-review', 'factcheck']) fs.rmSync(path.join(dir, `${n}.json`), { force: true });
      for (const n of ['research', 'hooks', 'script', 'storyboard']) writeJson(path.join(dir, `${n}.json`), A[n]);
      writeJson(path.join(dir, 'gates.json'), { ...H, slug: path.basename(dir).slice(id.length + 1), gates: Object.fromEntries(['script', 'storyboard', 'draft_render', 'final_video'].map((g) => [g, { status: 'pending' }])) });
      save({ step: 'render' }); built = await build(dir, work, say); let feedback = built.error;
      if (!feedback) { const c = spawnSync('node', ['tools/check-episode.mjs', dir], { cwd: root, encoding: 'utf8', env: childEnv() }); feedback = c.stdout.split('\n').filter((l) => l.startsWith('FAIL')).join('\n'); }
      if (!feedback) {
        save({ step: 'frame review' }); say('looking at the frames (Sonnet)'); const cs = contactSheets(dir, work, built.runId, A.storyboard, built.words);
        frames = await claude(work, 'frames', { system: P.frames, tools: 'images', images: cs.sheets, schema: SHAPE.FRAMES, prompt: framesAsk(cs.sheets, cs.list, A) });
        const bad = frames.findings.filter(serious); if (bad.length) feedback = bad.map((f) => `${f.beat_id} (${f.lens}, ${f.severity}): ${f.issue} Fix: ${f.fix}`).join('\n');
      }
      return feedback ?? '';
    };
    let samePictures = false;   // only the published text was corrected: the pictures stay
    for (let turn = 0; turn < 12; turn++) {
      const asIs = turn === 0 && start && !(await sceneProblems(storyboardPictures(assemble(topic, slug, research, story, sb).storyboard))).length; if (!asIs && !samePictures) await drawAndPreview(); samePictures = false;
      A = { research, ...assemble(topic, slug, research, story, sb) };
      const noteFirst = turn === 0 && start && notesNow().length > 0;   // act on the new notes before asking for a fact-check
      if (!noteFirst && process.env.STUDIO_HOLD_CODEX) {
        let bad = await look(); for (let k = 0; bad && k < cfg.max_visual_rounds; k++) { say(`picture needs work: ${bad.slice(0, 200)}`); sbFeedback = bad; await draw(); A = { research, ...assemble(topic, slug, research, story, sb) }; bad = await look(); }
        applied = new Date().toISOString(); keep(); throw new OutOfAllowance(`Prepared; the fact-check is on hold.${bad ? ' Pictures still to fix: ' + bad.slice(0, 700) : ' Pictures are clean.'}`);
      }
      save({ step: 'fact-check' }); if (!noteFirst) say('independent fact-check (Codex, live web)');
      const rebuttals = history.flatMap((h) => h.decisions.filter((d) => d.action === 'rejected').map((d) => `- "${d.quote}": ${d.reason}`));
      fc = noteFirst ? { findings: [] } : await codex(work, 'factcheck', { schema: SHAPE.FACTCHECK, prompt: `${P.factcheck}\n\nTOPIC: ${topic.title}\n\nCLAIMS AND EXCERPTS:\n${cited()}\n\nNARRATION:\n${A.script.beats.map((b) => `${b.id} [${b.claim_ids}]: ${b.narration}`).join('\n')}\n\nPICTURES AND ON-SCREEN TEXT:\ncover: ${J(A.storyboard.cover)}\n${A.storyboard.beats.map((b) => `${b.beat_id} ${b.scene_module}: text "${b.on_screen_text}"; ${b.visual}; ${JSON.stringify(b.params)}`).join('\n')}\n\nPUBLISHED TEXT:\n${J([A.publish.titles, A.publish.descriptions, A.publish.pinned_comment])}${rebuttals.length ? `\n\nPOINTS ANSWERED EARLIER. Raise one again only if the answer is wrong, and say why:\n${rebuttals.join('\n')}` : ''}` });
      for (const f of fc.findings) { const s = f.source_url && f.source_quote ? await loadSource({ url: f.source_url }).catch((e) => ({ error: e.message })) : null; f.quote_verified = !!s && !s.error && normalise(s.text).includes(normalise(f.source_quote)); }
      const notes = notesNow().filter((n) => (start ? noteFirst : n.after_round === judged)).map((n) => ({ where: 'AUTHOR', severity: 'major', quote: '', problem: n.text, correction: '', source_url: '', locator: '', source_quote: '', quote_verified: true }));
      const fromFrames = (frames?.findings ?? []).filter((f) => serious(f) && f.fix_in === 'script').map((f) => ({ where: f.beat_id, severity: f.severity, quote: '', problem: `${f.lens}: ${f.issue}`, correction: f.fix, source_url: '', locator: '', source_quote: '', quote_verified: false })); frames = null;
      const open = [...notes, ...fromFrames, ...fc.findings.filter(serious)];
      if (open.length) {
        say(`${open.length} serious point(s): ${open.map((f) => f.problem.slice(0, 90)).join(' | ')}`); const cap = cfg.max_correction_rounds + notesNow().length;
        const textOnly = open.every((f) => /^publish/i.test(f.where));   // only the description is disputed: two more rounds, the video itself is settled
        if (judged >= cap + (textOnly ? 2 : 0)) { save({ state: 'needs you', step: 'fact-check', open }); throw new NeedsAuthor(`still disputed after ${judged} correction rounds: ${open.map((f) => `${f.where}: ${f.problem}`).join(' | ').slice(0, 900)}`); }
        const all = [...notes, ...fromFrames, ...fc.findings].map((f, i) => ({ finding: `F${i + 1}`, ...f })); save({ step: 'judge' }); say('judging the findings (Opus)');
        const judgeAsk = `${storyAsk()}\n\nCURRENT STORY:\n${J(story)}\n\nCURRENT PICTURES:\n${J(sb)}\n\nFINDINGS:\n${J(all)}`; let j = await claude(work, 'judge', { system: `${P.judge}\n\nWRITING RULES\n${P.story}`, schema: SHAPE.JUDGE, prompt: judgeAsk });
        if (j.added_claims.length) { const v = await verifyClaims(j.added_claims.filter((c) => !research.claims.some((r) => r.id === c.id)), policy); if (v.good.length) research = { ...research, claims: [...research.claims, ...v.good] }; }
        const before = J(story.beats); story = await fixLoop(j.story, async (x) => { j = await claude(work, 'judge', { system: `${P.judge}\n\nWRITING RULES\n${P.story}`, schema: SHAPE.JUDGE, prompt: judgeAsk + x }); return j.story; }, testStory, 'corrected story');
        const dec = all.map((f) => { const d = j.decisions.find((q) => q.finding === f.finding); return { ...f, action: d?.action ?? 'accepted', reason: d?.reason ?? 'no decision returned' }; }); history.push({ round: ++judged, decisions: dec }); save({ judge_rounds: judged });
        sbFeedback = dec.filter((d) => d.action === 'accepted').map((d) => `${d.where}: ${d.problem} Suggested: ${d.correction}`).join('\n'); samePictures = !!sb && !noteFirst && textOnly && J(story.beats) === before; continue;
      }
      let feedback = await look(); if (!feedback) break;
      say(`picture needs work: ${feedback.slice(0, 200)}`); if (visual++ >= cfg.max_visual_rounds) { save({ state: 'needs you', step: 'visuals', open: [{ where: 'pictures', problem: feedback }] }); throw new NeedsAuthor(`the pictures still have problems after ${cfg.max_visual_rounds} tries: ${feedback.slice(0, 600)}`); } sbFeedback = feedback;
    }
    if (!frames || frames.findings.some(serious)) throw new NeedsAuthor('stopped after too many rounds');
    // record what was really checked
    const H = { schema_version: 1, topic_id: id, inputs_hash: hashJson(A.storyboard) }, W = (n, x) => { const v = validate(n, x); if (!v.ok) throw new Error(`${n}: ${v.errors.join('; ')}`); writeJson(path.join(dir, `${n}.json`), x); };
    const beatOf = (w) => A.storyboard.beats.find((b) => w.includes(b.beat_id))?.beat_id ?? A.storyboard.beats[0].beat_id; let n = 0; const lens = (name, fs_) => ({ lens: name, verdict: 'pass', findings: fs_ });
    W('storyboard-review', { ...H, round: judged + visual ? 2 : 1, mechanical: [{ name: 'npm run check', result: 'pass' }, { name: 'quotes found in sources', result: 'pass', detail: `${research.claims.length}/${research.claims.length}` }], lenses: [
      lens('accuracy', [...history.flatMap((h) => h.decisions.filter((d) => d.action === 'accepted').map((d) => ({ id: `f${++n}`, severity: d.severity, beat_id: beatOf(d.where), issue: d.problem, fix: d.correction || d.reason, status: 'fixed' }))), ...fc.findings.map((f) => ({ id: `f${++n}`, severity: f.severity, beat_id: beatOf(f.where), issue: f.problem, fix: f.correction, status: 'open' }))]),
      ...['visual_clarity', 'pedagogy_cold_viewer', 'hook_retention_payoff', 'originality_accessibility'].map((l) => lens(l, frames.findings.filter((f) => f.lens === l).map((f) => ({ id: `f${++n}`, severity: f.severity, beat_id: beatOf(f.beat_id), issue: f.issue, fix: f.fix, status: 'open' }))))] });
    const publish = { ...A.publish, cover_file: path.relative(root, path.join(episodeRenderDir(dir, built.runId), 'cover.png')) }; W('publish', publish);
    writeJson(path.join(dir, 'factcheck.json'), { schema_version: 1, topic_id: id, content_hash: contentHash({ ...A, publish }), checker: 'codex, live web search', checked_on: today(), correction_rounds: history.length, open: [], minor: fc.findings, history, no_independent_cross_check: research.claims.filter((c) => !independentCheck(c, policy)).map((c) => c.id), risk: story.risk, expert_questions: story.expert_questions });
    W('qa', { ...H, checks: [{ name: 'independent fact-check', result: 'pass', detail: `${judged} correction round(s)` }, { name: 'frame review', result: 'pass', detail: `${frames.findings.length} minor note(s)` }], human_review: { technical_accuracy: 'pending', final_approval: 'pending', phone_check: 'pending', reviewer_notes: `Made by ${MAKER}. Not yet checked by a human telecom expert.` } });
    const c = spawnSync('node', ['tools/check-episode.mjs', dir], { cwd: root, encoding: 'utf8', env: childEnv() }); if (c.status) throw new Error('final checks failed: ' + c.stdout.split('\n').filter((l) => l.startsWith('FAIL')).join('; '));
    const use = fs.readFileSync(path.join(work, 'usage.jsonl'), 'utf8').trim().split('\n').map(JSON.parse), usd = use.reduce((s, u) => s + (u.usd ?? 0), 0), tok = use.reduce((s, u) => s + (u.tokens ?? 0), 0);
    writeJson(fp, { research, story, sb, history }); applied = new Date().toISOString(); keep(); if (redraw) writeJson(rp, { ...redraw, open: false });
    save({ state: 'ready for review', step: 'done', open: [], run_id: built.runId, risk: story.risk, claude_usd: +usd.toFixed(2), codex_tokens: tok }); say(`READY FOR YOUR REVIEW: ${c.stdout.trim().split('\n').at(-1)}; Claude $${usd.toFixed(2)} at list price, Codex ${tok} tokens`); return st;
  } catch (e) { if (e instanceof NeedsAuthor) keep(e.message); save(e instanceof NeedsAuthor ? { state: 'needs you', reason: e.message } : { state: e instanceof OutOfAllowance ? 'paused' : 'stopped', reason: e.message }); throw e; } finally { fs.rmSync(lock, { force: true }); }
}
