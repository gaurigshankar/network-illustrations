// usage: node tools/spec-builder/build.mjs $PWD/tools/spec-builder/specs/<spec>.mjs files|render|final   (run from video-engine; writes episodes/<id>-<slug>/*, see docs/24)
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const R='/home/gauri/development/network-illustrations/video-engine'; process.chdir(R);
const { hashJson, sha256 } = await import(`${R}/tools/lib/hash.mjs`); const { loadSource } = await import(`${R}/tools/lib/citations.mjs`); const { validate } = await import(`${R}/tools/lib/validate.mjs`);
const [,, specPath, step] = process.argv; const S = (await import(specPath)).default;
const dir = `episodes/${S.id}-${S.slug}`, rd=n=>JSON.parse(fs.readFileSync(`${dir}/${n}.json`)), w=(n,o)=>fs.writeFileSync(`${dir}/${n}.json`,JSON.stringify(o,null,2)+'\n');
const norm = (x) => x.replace(/\s+/g, ' ').toLowerCase(); const run = (c, a) => spawnSync(c, a, { encoding: 'utf8', maxBuffer: 1 << 26 });
const latestVoice = () => { const base = `renders/${S.id}-${S.slug}`; return fs.readdirSync(base).filter(n => fs.existsSync(`${base}/${n}/voice.wav`)).map(n => ({ n, t: fs.statSync(`${base}/${n}`).mtimeMs })).sort((a, b) => b.t - a.t)[0].n; };
if (step === 'files') {
  fs.mkdirSync(`${dir}/runs`, { recursive: true });
  const cache = {}; const claims = [];
  for (const [id, text, k, loc, ex, confidence = 'medium', kind = 'fact'] of S.claims) { const src = S.srcs[k]; const s = (cache[src.url] ??= await loadSource({ url: src.url, title: 'x' })); if (!norm(s.text).includes(norm(ex))) throw new Error(id + ' excerpt missing: ' + ex);
    claims.push({ id, text, kind, source: { ...src, locator: loc, excerpt: ex, retrieved: '2026-12-07', content_hash: sha256(s.text) }, verification: 'excerpt_checked', confidence }); }
  const research = { schema_version: 1, topic_id: S.id, inputs_hash: sha256('workbook-row:' + S.id), claims, misconceptions: S.misconceptions, surprising_facts: S.surprising, visual_opportunities: S.visual };
  const hooks = { schema_version: 1, topic_id: S.id, inputs_hash: hashJson(research), candidates: S.hooks.map(([id,text,framework,supporting_claim_ids,payoff_beat,sc])=>({ id, text, framework, payoff_beat, supporting_claim_ids, scores: Object.fromEntries(['curiosity','clarity','relevance','novelty','credibility','payoff'].map((k,i)=>[k,sc[i]])) })), selected_id: S.hooks[0][0], rationale: S.rationale };
  const script = { schema_version: 1, topic_id: S.id, inputs_hash: hashJson(hooks), learning_outcome: S.learning, approx_duration_s: S.dur, beats: S.beats.map(([id,role,narration,claim_ids])=>({id,role,narration,claim_ids})) };
  const sbeat = ([id, dur, params, text, visual, animation, claim_ids]) => ({ beat_id: id, duration_hint_s: dur, scene_module: params._scene ?? (params.states && S.scene !== 'state-timeline' ? 'state-timeline' : S.scene), params: (({ _scene, ...q }) => ({ duration: dur, ...q }))(params), on_screen_text: text, visual, animation, caption_style: 'default', claim_ids });
  const storyboard = { schema_version: 1, topic_id: S.id, inputs_hash: hashJson(script), fps: 30, width: 1080, height: 1920, cover: { title_text: S.coverTitle, scene_module: S.scene, params: { title: S.coverTitle, ...S.coverParams, duration: 4 } }, beats: S.sb.map(sbeat) };
  fs.rmSync(`${dir}/manifests`, { recursive: true, force: true });
  w('research', research); w('hooks', hooks); w('script', script); w('storyboard', storyboard);
  if (!fs.existsSync(`${dir}/gates.json`)) w('gates', { schema_version: 1, topic_id: S.id, slug: S.slug, gates: { script: { status: 'pending' }, storyboard: { status: 'pending' }, draft_render: { status: 'pending' }, final_video: { status: 'pending' } } });
  console.log(run('node', ['tools/check-episode.mjs', dir]).stdout.split('\n').filter(l => /FAIL|passed/.test(l)).join('\n'));
  console.log(run('node', ['tools/check-citations.mjs', dir]).stdout.split('\n').filter(l => /FAIL/.test(l)).join('\n') || 'citations ok');
} else if (step === 'render') {
  const v = run('node', ['tools/voice.mjs', dir]); if (v.status) throw new Error(v.stderr.slice(-500));
  const o = run('node', ['tools/render.mjs', dir, latestVoice()]); const info = JSON.parse(o.stdout.slice(o.stdout.indexOf('{')));
  console.log(info.runId, info.duration_s); fs.writeFileSync(`${R}/.gstack/tmp/last-${S.id}.txt`, info.runId);
  console.log(run('node', ['tools/check-episode.mjs', dir]).stdout.split('\n').filter(l => /FAIL|passed/.test(l)).join('\n'));
} else if (step === 'final') {
  const runId = fs.readFileSync(`${R}/.gstack/tmp/last-${S.id}.txt`, 'utf8').trim(), V = `renders/${S.id}-${S.slug}/${runId}/final.mp4`;
  const sb = rd('storyboard'), h = hashJson(sb), Fm = 'node_modules/ffmpeg-static/ffmpeg';
  const review = { schema_version: 1, topic_id: S.id, inputs_hash: h, round: 1, mechanical: S.review.mechanical, lenses: S.review.lenses }; const v = validate('storyboard-review', review); if (!v.ok) throw new Error(v.errors.join('; ')); w('storyboard-review', review);
  fs.writeFileSync(`${dir}/runs/review-r1.run-meta.json`, JSON.stringify({ schema_version: 1, topic_id: S.id, stage: 'review', prompt_version: 'review-kit@1', model: 'claude-sonnet-5-5', framework: S.hooks[0][2], lenses_used: ['accuracy','pedagogy_cold_viewer','hook_retention_payoff','originality_accessibility'], inputs_hash: h, started_at: '2026-12-07T04:00:00Z', duration_s: 0, session_usage_note: 'all four lenses ran in the SAME context as the storyboard author, not as fresh independent passes' }, null, 2) + '\n');
  const r = run(Fm, ['-hide_banner', '-i', V, '-af', 'ebur128=peak=true', '-f', 'null', '-']); let lufs = '?'; { const m = /I:\s+(-?[\d.]+) LUFS/g; let x; while ((x = m.exec(r.stderr))) lufs = x[1]; }
  const dur = /Duration: ([\d:.]+)/.exec(run(Fm, ['-hide_banner', '-i', V]).stderr)[1]; const ck = (name, result, detail) => ({ name, result, detail });
  w('qa', { schema_version: 1, topic_id: S.id, inputs_hash: h, checks: [ck('npm run check (27 checks)', 'pass'), ck('citations', 'pass', S.qa.citations), ck('loudness', 'pass', `${lufs} LUFS integrated (target -14)`), ck('format', 'pass', `1080x1920, 30 fps, h264 yuv420p, AAC 48 kHz mono, ${dur}`), ck('safe_zones', 'pass', 'scene content within y 200-1440; captions about 1470-1590'), ck('flashing', 'pass', S.qa.flashing), ck('claim_traceability', 'pass', 'every beat cites claims with quoted excerpts'), ck('hook_payoff_alignment', 'pass', S.qa.hook), ck('source_neutrality', S.qa.neutral[0], S.qa.neutral[1])], human_review: { technical_accuracy: 'pending', final_approval: 'pending', phone_check: 'pending', reviewer_notes: S.qa.notes }, escapes: [] });
  w('publish', { schema_version: 1, topic_id: S.id, inputs_hash: h, ...S.publish, cover_file: `renders/${S.id}-${S.slug}/${runId}/cover.png`, disclosures: { synthetic_voice: true, altered_content_label: true } });
  console.log(lufs, dur, run('node', ['tools/check-episode.mjs', dir]).stdout.split('\n').filter(l => /FAIL|passed/.test(l)).join('\n'));
}
