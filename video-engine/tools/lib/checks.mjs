// Mechanical cross-artifact checks (P1-2). Pure: takes loaded artifacts, returns [{name,result,detail}].
import { validate } from './validate.mjs';
import { hashJson } from './hash.mjs';

const WPS = 2.6;            // narration words per second at Kokoro speed 1.0 (measured ~2.6; spike: 127 words / 44.6 s incl. gaps)
const GAP = 0.35;           // seconds between beats
const FILES = ['research', 'hooks', 'script', 'storyboard', 'words', 'storyboard-review', 'qa', 'publish', 'gates'];
const CHAIN = [['hooks', 'research'], ['script', 'hooks'], ['storyboard', 'script'], ['words', 'script']];

/** Everything a viewer reads or hears, plus the claims behind it. An independent fact-check is only valid for this exact content. */
export const contentHash = ({ research, script, storyboard, publish }) => hashJson({ claims: research.claims, beats: script.beats.map((b) => [b.id, b.narration]), screen: [storyboard.cover, storyboard.beats.map((b) => [b.beat_id, b.scene_module, b.params, b.on_screen_text])], publish: publish ? [publish.titles, publish.descriptions, publish.pinned_comment] : null });

export function runChecks(a, ctx = {}) {
  const out = []; const add = (name, errs, okDetail = '') => out.push({ name, result: errs.length ? 'fail' : 'pass', detail: errs.length ? errs.join('; ') : okDetail });
  for (const f of FILES) if (a[f]) { const r = validate(f, a[f]); add(`schema:${f}`, r.errors); }
  if (out.some((c) => c.result === 'fail')) { out.push({ name: 'cross_checks', result: 'skipped', detail: 'skipped: fix schema errors first' }); return out; }
  const { research, hooks, script, storyboard, words, gates } = a;

  // hash chain: downstream inputs_hash must equal hash of the upstream artifact
  const stale = CHAIN.filter(([d, u]) => a[d] && a[u] && a[d].inputs_hash !== hashJson(a[u])).map(([d, u]) => `${d} is stale against ${u}`);
  if (a.qa && storyboard && a.qa.inputs_hash !== hashJson(storyboard)) stale.push('qa is stale against storyboard');
  add('hash_chain', stale);

  if (script && storyboard) {
    const s = script.beats.map((b) => b.id), b = storyboard.beats.map((x) => x.beat_id);
    add('beat_ids_script_storyboard', [...s.filter((x) => !b.includes(x)).map((x) => `${x} missing from storyboard`), ...b.filter((x) => !s.includes(x)).map((x) => `${x} not in script`), ...(s.join() === b.join() || b.filter((x) => s.includes(x)).join() === s.filter((x) => b.includes(x)).join() ? [] : ['beat order differs'])]);
  }
  if (script && words) {
    const s = script.beats.map((b) => b.id).join(), w = words.beats.map((b) => b.beat_id).join();
    add('beat_ids_script_words', s === w ? [] : [`script ${s} vs words ${w}`]);
  }
  if (script && research) {
    const ids = new Set(research.claims.map((c) => c.id)); const byId = Object.fromEntries(research.claims.map((c) => [c.id, c]));
    add('claim_ids_exist', script.beats.flatMap((b) => b.claim_ids.filter((c) => !ids.has(c)).map((c) => `${b.id} cites unknown ${c}`)));
    add('hypothesis_claims_not_stated_as_fact', script.beats.flatMap((b) => b.claim_ids.filter((c) => byId[c]?.kind === 'hypothesis' && !/\b(may|might|likely|often|can|probably|suggests?)\b/i.test(b.narration)).map((c) => `${b.id} states hypothesis ${c} without hedge`)));
    add('claims_have_sources', research.claims.filter((c) => c.kind === 'fact' && c.verification === 'unverified').map((c) => `${c.id} fact is unverified (excerpt not checked)`));
    add('factual_beats_cite_claims', script.beats.filter((b) => ['explanation', 'proof'].includes(b.role) && b.claim_ids.length === 0).map((b) => `${b.id} (${b.role}) has no claim_ids`));
  }
  if (script) {
    const wc = script.beats.reduce((n, b) => n + b.narration.split(/\s+/).length, 0);
    const est = wc / WPS + GAP * (script.beats.length - 1);
    add('estimated_duration_le_60s', est > 60 ? [`~${est.toFixed(1)} s (${wc} words)`] : [], `~${est.toFixed(1)} s, ${wc} words`);
    add('declared_duration_close', Math.abs(est - script.approx_duration_s) > 12 ? [`declared ${script.approx_duration_s}s vs estimated ${est.toFixed(1)}s`] : []);
    add('hook_is_short', script.beats[0].narration.split(/\s+/).length > 22 ? ['hook narration over 22 words (~8 s)'] : []);
    add('beat_length', script.beats.filter((b) => b.narration.split(/\s+/).length > 45).map((b) => `${b.id} over 45 words`));
    if (ctx.authorInsightRequired) add('author_insight_present', script.author_insight ? [] : ['topic requires author insight; none in script']);
    const lex = ctx.lexicon ?? {};
    const unlisted = script.beats.flatMap((b) => (b.narration.match(/\b(?:[a-z]+[A-Z][A-Za-z]*|[A-Z]{3,}|[A-Za-z]+\d[A-Za-z0-9-]*)\b/g) ?? []).filter((t) => !(t in lex) && !b.pronunciation?.some((p) => p.term === t)).map((t) => `${b.id}: "${t}" has no pronunciation entry`));
    if (ctx.lexicon) add('jargon_has_pronunciation', [...new Set(unlisted)]);
  }
  if (storyboard) {
    add('on_screen_text_short', storyboard.beats.filter((b) => b.on_screen_text.split(/\s+/).length > 14).map((b) => `${b.beat_id} on-screen text over 14 words`));
    if (ctx.sceneModules) add('scene_modules_exist', storyboard.beats.filter((b) => b.scene_module && !ctx.sceneModules.includes(b.scene_module)).map((b) => `${b.beat_id}: scene "${b.scene_module}" not found`));
    const missing = storyboard.beats.filter((b) => b.missing_module);
    out.push({ name: 'missing_modules_declared', result: 'pass', detail: missing.length ? `${missing.length} missing module(s) to build: ${missing.map((b) => b.missing_module.name).join(', ')}` : 'none' });
    const t = storyboard.beats.reduce((n, b) => n + b.duration_hint_s, 0);
    add('storyboard_duration_le_60s', t > 60 ? [`sum of duration hints ${t}s`] : [], `${t}s`);
    if (script) add('claims_match_script', storyboard.beats.flatMap((b) => { const sb = script.beats.find((x) => x.id === b.beat_id); return sb && b.claim_ids.some((c) => !sb.claim_ids.includes(c)) ? [`${b.beat_id} storyboard cites claims not in script beat`] : []; }));
  }
  if (words) add('word_timings_cover_audio', words.beats.flatMap((b, i) => i && b.start < words.beats[i - 1].end - 1e-6 ? [`${b.beat_id} overlaps previous beat`] : []));
  if (words) { const n = words.beats.reduce((s, b) => s + b.words.length, 0), k = words.beats.reduce((s, b) => s + b.words.filter((w) => w.interpolated).length, 0); add('interpolated_words_le_15pct', k / n > 0.15 ? [`${k}/${n} interpolated`] : [], `${k}/${n}`); }
  if (gates) {   // approvals must still match current artifacts
    const cur = { script, storyboard }, errs = [];
    for (const [g, art] of [['script', 'script'], ['storyboard', 'storyboard']]) {
      const x = gates.gates[g]; if (x?.status === 'approved' && !x.skipped && cur[art] && x.approved_hash !== hashJson(cur[art])) errs.push(`${g} approval is stale (artifact changed after approval)`);
    }
    if (gates.gates.storyboard.status === 'approved' && gates.gates.script.status !== 'approved') errs.push('storyboard approved before script');
    if (gates.gates.final_video.status === 'approved' && gates.gates.storyboard.status !== 'approved') errs.push('final approved before storyboard');
    // approvals made since 2026-12-25 name the exact MP4; older ones have no approved_video_sha256 and are left as they were
    const fv = gates.gates.final_video; if (fv.status === 'approved' && fv.approved_video_sha256 && a.finalManifest && a.finalManifest.output.sha256 !== fv.approved_video_sha256) errs.push('final_video approval is stale (video re-rendered after approval)');
    if (fv.status === 'approved' && fv.approved_hash && storyboard && fv.approved_hash !== hashJson(storyboard)) errs.push('final_video approval is stale (storyboard changed after approval)');
    add('gates_consistent', errs);
  }
  if (a.factcheck && research && script && storyboard) add('factcheck_current', [
    ...(a.factcheck.content_hash !== contentHash({ research, script, storyboard, publish: a.publish }) ? ['text changed after the last independent fact-check'] : []),
    ...(a.factcheck.open?.length ? [`${a.factcheck.open.length} open finding(s)`] : [])]);
  if (a.review && storyboard) {
    const open = a.review.lenses.flatMap((l) => l.findings.filter((f) => f.status === 'open' && f.severity !== 'minor').map((f) => `${f.id} (${f.severity}) open`));
    add('no_open_blocker_or_major', open);
  }
  if (storyboard && ctx.otherStoryboards?.length) {   // inauthentic-content guard: structural similarity to recent episodes
    const sig = (sb) => sb.beats.map((b) => b.scene_module ?? 'missing').join('>'); const mine = sig(storyboard);
    const same = ctx.otherStoryboards.filter((o) => sig(o.sb) === mine).map((o) => o.id);
    add('template_similarity', same.length >= 2 ? [`identical scene sequence to ${same.join(', ')}`] : [], same.length ? `matches ${same.join(', ')}` : '');
  }
  return out;
}
export const summarize = (checks) => ({ failed: checks.filter((c) => c.result === 'fail').length, passed: checks.filter((c) => c.result === 'pass').length });
