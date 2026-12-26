import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { root, readJson } from '../lib/run.mjs'; import { verifyClaims, studioRules, assemble, sceneGuide } from '../studio/make.mjs'; import { childEnv, limitMessage } from '../studio/ai.mjs'; import { mergeRecords } from '../studio/sync-uploads.mjs'; import { createReview } from '../studio/review.mjs'; import { sourceHints } from '../studio/hints.mjs'; import { findTopic } from '../studio/topics.mjs'; import { validate } from '../lib/validate.mjs';
const policy = { domains: { 1: ['etsi.org'], 2: ['good.edu'], 3: [] }, master: { sources: [] } };
const src = (url, excerpt) => ({ title: 'x', publication: 'p', version: '', release: '', type: '3gpp', url, locator: '1', excerpt });
test('research claims survive only with a literal quote from a Tier 1 source; bad cross-checks are dropped', async () => {
  const k = Date.now(), pages = { [`https://www.etsi.org/${k}`]: 'the msc handles circuit switched services', [`https://good.edu/${k}`]: 'an msc switches calls between phones' }, fetchImpl = async (u) => ({ ok: u in pages, status: 404, text: async () => pages[u] });
  const E = `https://www.etsi.org/${k}`, G = `https://good.edu/${k}`, c = (id, s, x = []) => ({ id, text: 'MSC claim', confidence: 'high', source: s, cross_checks: x });
  const { good, bad } = await verifyClaims([c('c01', src(E, 'MSC handles circuit switched services'), [src(G, 'an MSC switches calls')]), c('c02', src(E, 'the MSC was invented on Mars')), c('c03', src(G, 'an MSC switches calls')), c('c04', src(E, 'MSC handles circuit switched'), [src(G, 'made up words here')])], policy, { fetchImpl });
  assert.deepEqual(good.map((g) => g.id), ['c01', 'c04']); assert.equal(good[0].cross_checks.length, 1); assert.equal(good[1].cross_checks, undefined); assert.match(bad.join(), /c02: excerpt not found/); assert.match(bad.join(), /c03: main source is Tier 2/);
});
const story = { learning_outcome: 'l', rationale: 'r', risk: 'low', expert_questions: [], hooks: Array.from({ length: 5 }, (_, i) => ({ text: i ? 'other' : 'Who runs a call?', framework: 'q', payoff: 'p', claim_ids: ['c01'], scores: { curiosity: 3, clarity: 3, relevance: 3, novelty: 3, credibility: 3, payoff: 3 } })),
  beats: ['hook', 'explanation', 'explanation', 'takeaway'].map((role, i) => ({ role, narration: i ? 'word '.repeat(20).trim() : 'Who runs a call?', claim_ids: ['c01'], pronunciation: [] })), titles: ['a', 'b', 'c'], youtube_description: 'd', instagram_caption: 'i', hashtags: ['#3G', 'core network'], pinned_comment: 'p', engagement_question: 'q' };
const sb = { cover: { title_text: 'T', scene_module: 'net-map', params_json: '{}' }, beats: ['net-map', 'state-timeline', 'state-timeline', 'state-timeline'].map((m, i) => ({ beat_id: `b0${i + 1}`, seconds: 7, scene_module: m, params_json: '{"title":"T"}', on_screen_text: 't', visual: 'v', animation: 'a' })) };
test('assembled files match the schemas, and a video made mostly of text cards is refused', () => {
  const research = { schema_version: 1, topic_id: 'T900', inputs_hash: 'sha256:' + '0'.repeat(64), claims: [{ id: 'c01', source: { title: 't', url: 'u' } }] }, a = assemble({ id: 'T900' }, 'x', research, story, sb);
  for (const n of ['hooks', 'script', 'storyboard', 'publish']) assert.deepEqual(validate(n, a[n]).errors, []); assert.deepEqual(a.publish.hashtags, ['#3G', '#corenetwork']); assert.match(studioRules(a).join(), /3 beats are plain text cards/);
});
test('AI processes never inherit the approval flag or API keys', () => { process.env.AUTHOR_APPROVAL = '1'; process.env.YOUTUBE_API_KEY = 'x'; try { const e = childEnv(); assert.ok(!('AUTHOR_APPROVAL' in e) && !('YOUTUBE_API_KEY' in e) && e.PATH); } finally { delete process.env.AUTHOR_APPROVAL; delete process.env.YOUTUBE_API_KEY; } });
test('upload records merge once and a replacement supersedes the old video', () => {
  const r = { videos: { T012: { youtube: [{ video_id: 'old', replace: true }] } } }, yt = { k: { file: '/x/T012.mp4', status: 'completed', videoId: 'new' }, j: { file: '/x/T013.mp4', status: 'uncertain' } }, ig = { k: { status: 'published', mediaId: '9' } }; mergeRecords(r, yt, ig); mergeRecords(r, yt, ig);
  assert.deepEqual(r.videos.T012.youtube.map((v) => [v.video_id, v.current]), [['old', false], ['new', undefined]]); assert.equal(r.videos.T012.instagram.length, 1); assert.ok(!r.videos.T013?.youtube);
});
test('topics are found by T number and series number; a dry lookup writes nothing', () => { const b = fs.readFileSync(`${root}/data/topic-candidates.json`, 'utf8'); assert.equal(findTopic('T061').topic.series_id, '3G-02-12'); assert.equal(findTopic('3G-02-12').topic.id, 'T061'); assert.throws(() => findTopic('T9999')); findTopic('3G-06-01', { create: false }); assert.equal(fs.readFileSync(`${root}/data/topic-candidates.json`, 'utf8'), b); });
test('scene guide lists every scene; hints work without a master list', () => { const g = sceneGuide(); for (const s of fs.readdirSync(`${root}/scenes`)) assert.ok(g.includes(s)); assert.match(sourceHints({ title: 'x' }, { sources: [] }), /no master list/); });
const D = 'T061-what-is-a-pdp-context', gp = `${root}/episodes/${D}/gates.json`;
const call = (port, method, url, { headers = {}, body } = {}) => new Promise((res, rej) => { const q = http.request({ host: '127.0.0.1', port, method, path: url, headers }, (r) => { let b = ''; r.on('data', (d) => { b += d; }); r.on('end', () => res({ code: r.statusCode, body: b, headers: r.headers })); }); q.on('error', rej); q.end(body); });
test('review page: read-only without a terminal; wrong code, foreign origin, foreign host and stale page are refused', async () => {
  const before = fs.readFileSync(gp, 'utf8'), eps = () => [{ id: 'T061', dir: D, title: 't' }], open = async (o) => { const s = createReview({ episodes: eps, ...o }); await new Promise((r) => s.listen(0, '127.0.0.1', r)); return [s, s.address().port]; };
  const [ro, p1] = await open({ code: null }), [rw, p2] = await open({ code: '123456' });
  try {
    const post = (p, f, h = {}) => call(p, 'POST', '/decide', { headers: { origin: `http://127.0.0.1:${p}`, 'content-type': 'application/x-www-form-urlencoded', ...h }, body: new URLSearchParams({ dir: D, do: 'script', ...f }).toString() });
    const page = await call(p1, 'GET', '/'); assert.equal(page.code, 200); assert.match(page.body, /Read-only/); assert.match(page.body, /Approve script of T061/);
    assert.equal((await post(p1, { code: '123456' })).code, 403); assert.equal((await post(p2, { code: '000000' })).code, 403); assert.equal((await post(p2, { code: '123456' }, { origin: 'http://evil.example' })).code, 403);
    assert.equal((await post(p2, { code: '123456', seen: 'old' })).code, 409); assert.equal((await call(p2, 'GET', '/', { headers: { host: 'evil.example' } })).code, 403); assert.equal((await call(p2, 'GET', '/video/..%2F..%2F.env')).code, 404);
    const v = await call(p2, 'GET', `/video/${D}`, { headers: { range: 'bytes=0-99' } }); if (v.code !== 404) { assert.equal(v.code, 206); assert.equal(v.headers['content-length'], '100'); }
  } finally { ro.close(); rw.close(); } assert.equal(fs.readFileSync(gp, 'utf8'), before);
});
test('a used-up allowance is recognised with its reset time; other errors are not', () => { assert.equal(limitMessage("ERROR: You've hit your usage limit. Upgrade, or try again at 9:19 PM."), '9:19 PM'); assert.equal(limitMessage('scene error: undefined'), null); });
