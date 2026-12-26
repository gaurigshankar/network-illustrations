// Generates fixtures/episode-valid/*: a SYNTHETIC episode for tests (content is illustrative, not researched).
import fs from 'node:fs'; import path from 'node:path';
import { hashJson, sha256 } from './lib/hash.mjs';
const out = path.resolve('fixtures/episode-valid'); fs.mkdirSync(out, { recursive: true });
const w = (n, o) => fs.writeFileSync(path.join(out, n), JSON.stringify(o, null, 2) + '\n');
const T = 'T999'; const ih = sha256('fixture-inputs');
const src = (t) => ({ title: t, type: 'rfc', locator: 'section 3', excerpt: 'illustrative excerpt text', retrieved: '2026-12-05', content_hash: sha256(t) });
const research = { schema_version: 1, topic_id: T, inputs_hash: ih, claims: [
  { id: 'c01', text: 'A packet crosses several routers on its way to a server.', kind: 'fact', source: src('RFC 1812'), verification: 'excerpt_checked', confidence: 'high' },
  { id: 'c02', text: 'Each router forwards on the destination address.', kind: 'fact', source: src('RFC 1812'), verification: 'excerpt_checked', confidence: 'high' }], misconceptions: ['The packet flies straight to the server.'] };
const rh = hashJson(research);
const hooks = { schema_version: 1, topic_id: T, inputs_hash: rh, candidates: [1,2,3,4,5].map((i) => ({ id: `h${i}`, text: `Hook ${i}`, framework: 'Misconception buster', payoff_beat: 'b04', supporting_claim_ids: ['c01'], scores: { curiosity: 4, clarity: 4, relevance: 4, novelty: 3, credibility: 5, payoff: 4 } })), selected_id: 'h2', rationale: 'clearest payoff' };
const script = { schema_version: 1, topic_id: T, inputs_hash: hashJson(hooks), learning_outcome: 'Explain hop-by-hop forwarding', approx_duration_s: 14, author_insight: { text: 'A field note supplied by the author.', beat_id: 'b03' }, beats: [
  { id: 'b01', role: 'hook', narration: 'Your message never flies straight to the server.', claim_ids: ['c01'] },
  { id: 'b02', role: 'explanation', narration: 'It hops from router to router.', claim_ids: ['c01'] },
  { id: 'b03', role: 'proof', narration: 'Each one reads the destination and picks the next hop.', claim_ids: ['c02'] },
  { id: 'b04', role: 'takeaway', narration: 'So the internet is a chain of small decisions.', claim_ids: [] }] };
const sh = hashJson(script);
const storyboard = { schema_version: 1, topic_id: T, inputs_hash: sh, fps: 30, width: 1080, height: 1920, cover: { title_text: 'Follow the packet', scene_module: 'hop-path' }, beats: script.beats.map((b, i) => ({ beat_id: b.id, duration_hint_s: 6 + i, scene_module: 'hop-path', params: { hops: 5 }, on_screen_text: `Hop ${i}`, visual: 'path of nodes', animation: 'packet moves', claim_ids: b.claim_ids })) };
const words = { schema_version: 1, topic_id: T, inputs_hash: sh, voice_config_hash: sha256('voice'), method: 'asr_alignment', beats: script.beats.map((b, i) => ({ beat_id: b.id, start: i * 8, end: i * 8 + 7, words: b.narration.split(' ').map((x, k, a) => ({ w: x, t0: i * 8 + k * 0.5, t1: i * 8 + k * 0.5 + 0.4 })) })) };
const sbh = hashJson(storyboard);
const review = { schema_version: 1, topic_id: T, inputs_hash: sbh, round: 1, mechanical: [{ name: 'beat_ids_match_script', result: 'pass' }], lenses: [{ lens: 'accuracy', verdict: 'changes_requested', findings: [{ id: 'f1', severity: 'minor', beat_id: 'b02', issue: 'vague', fix: 'name the hop', status: 'fixed' }] }, { lens: 'pedagogy_cold_viewer', verdict: 'pass', findings: [] }] };
const gates = { schema_version: 1, topic_id: T, slug: 'fixture', gates: { script: { status: 'approved', approved_hash: sh, approved_at: '2026-12-05T10:00:00Z', by: 'author' }, storyboard: { status: 'pending' }, draft_render: { status: 'pending' }, final_video: { status: 'pending' } } };
const manifest = { schema_version: 1, topic_id: T, run_id: '20261205T100000Z-a1b2c3', kind: 'final', inputs_hash: sbh, storyboard_hash: sbh, words_hash: hashJson(words), audio_hash: sha256('audio'), tools: { chromium: '159', ffmpeg: '7.0.2', node: '24.18.1', tts: 'kokoro-v1.0 af_heart' }, fps: 30, width: 1080, height: 1920, duration_s: 36, frame_digest: sha256('frames'), output: { file: 'final.mp4', sha256: sha256('mp4'), bytes: 1000000 }, loudness_lufs: -14.4, render_wall_s: 140, created_at: '2026-12-05T10:05:00Z' };
const runmeta = { schema_version: 1, topic_id: T, stage: 'script', prompt_version: '03-script@1', model: 'claude-sonnet-5-5', framework: 'Misconception buster', lenses_used: [], inputs_hash: hashJson(hooks), started_at: '2026-12-05T09:00:00Z', duration_s: 95 };
const qa = { schema_version: 1, topic_id: T, inputs_hash: sbh, checks: [{ name: 'loudness', result: 'pass' }], human_review: { technical_accuracy: 'pending', final_approval: 'pending', phone_check: 'pending' } };
const publish = { schema_version: 1, topic_id: T, inputs_hash: sbh, titles: ['A', 'B', 'C'], descriptions: { youtube: 'd' }, hashtags: ['#networking'], references: ['RFC 1812'], disclosures: { synthetic_voice: true, altered_content_label: true } };
const analytics = { schema_version: 1, topic_id: T, video_id: 'fixture123', window: '7d', captured_at: '2026-12-12T10:00:00Z', source: 'studio_csv_export', format: 'short-45', metrics: { views: 1200, viewed_pct: 63.5, avg_view_duration_s: 18.2 } };
Object.entries({ 'analytics-snapshot': analytics, research, hooks, script, storyboard, words, 'storyboard-review': review, gates, 'render-manifest': manifest, 'run-meta': runmeta, qa, publish }).forEach(([k, v]) => w(`${k}.json`, v));
console.log('fixtures written');
