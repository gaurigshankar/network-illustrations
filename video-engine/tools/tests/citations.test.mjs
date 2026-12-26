import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { checkCitations, normalise, rfcUrl } from '../lib/citations.mjs'; import { sha256 } from '../lib/hash.mjs'; import { root, readJson } from '../lib/run.mjs';
const mk = (src) => ({ claims: [{ id: 'c01', source: src }] });
test('normalise ignores case, tags, whitespace, curly quotes and \\u escapes', () => assert.equal(normalise('<b>The  Tech\\u2019s</b>\nX'), "the tech's x"));
test('rfcUrl derived from title', () => { assert.equal(rfcUrl('RFC 793'), 'https://www.rfc-editor.org/rfc/rfc793.txt'); assert.equal(rfcUrl('3GPP TS 23.401'), null); });
test('T001 sources verify against the repo explainer', async () => { const r = await checkCitations(readJson(`${root}/episodes/T001-mains-failure/research.json`), { offline: true }); assert.deepEqual(r.filter((x) => x.result !== 'verified'), []); });
test('missing excerpt, changed hash, unknown file, offline uncached', async () => {
  const f = 'video-engine/package.json'; const text = fs.readFileSync(`${root}/package.json`, 'utf8');
  assert.equal((await checkCitations(mk({ url: f, excerpt: 'definitely not in the file', title: 't' }), { offline: true }))[0].result, 'excerpt_missing');
  assert.equal((await checkCitations(mk({ url: f, excerpt: 'video-engine', content_hash: sha256('other'), title: 't' }), { offline: true }))[0].result, 'hash_mismatch');
  assert.equal((await checkCitations(mk({ url: f, excerpt: 'video-engine', content_hash: sha256(text), title: 't' }), { offline: true }))[0].result, 'verified');
  assert.equal((await checkCitations(mk({ url: 'nofile.txt', excerpt: 'x', title: 't' }), { offline: true }))[0].result, 'error');
  assert.equal((await checkCitations(mk({ url: 'https://example.invalid/x', excerpt: 'x', title: 't' }), { offline: true }))[0].result, 'error');
});
test('network fetch path caches and verifies (injected fetch)', async () => {
  const url = 'https://example.invalid/doc-' + Date.now(); const body = 'Alpha  beta GAMMA.'; let calls = 0;
  const fetchImpl = async () => { calls++; return { ok: true, status: 200, text: async () => body }; };
  const claim = mk({ url, excerpt: 'beta gamma', title: 't' });
  assert.equal((await checkCitations(claim, { fetchImpl }))[0].result, 'verified'); assert.equal((await checkCitations(claim, { fetchImpl }))[0].origin ?? 'cache', 'cache'); assert.equal(calls, 1);
});
test('a lone < does not swallow the text after it; real tags are removed', () => { assert.equal(normalise('if x < 5 then drop. keep this -> yes'), 'if x < 5 then drop. keep this -> yes'); assert.equal(normalise('a<br/>b <a href="x">c</a>'), 'a b c'); });
