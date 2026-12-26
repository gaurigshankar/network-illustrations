import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { root, readJson, writeJson, episodeRenderDir } from '../lib/run.mjs'; import { runChecks, contentHash } from '../lib/checks.mjs'; import { hashJson, sha256 } from '../lib/hash.mjs';
import { tierOf, claimProblems, independentCheck } from '../lib/source-policy.mjs'; import { recordDecision } from '../lib/gates.mjs'; import { validate } from '../lib/validate.mjs'; import { spawnSync } from 'node:child_process';
const fx = (n) => readJson(`${root}/fixtures/episode-valid/${n}.json`);
const policy = { domains: { 1: ['etsi.org'], 2: ['sharetechnote.com'], 3: ['wikipedia.org'] }, master: { sources: [{ url: 'https://book.example/ch1', tier: 2 }] } };
test('tiers come from the URL; look-alike and unknown hosts are Tier 3', () => {
  assert.equal(tierOf('https://www.etsi.org/x.pdf', policy), 1); assert.equal(tierOf('https://notetsi.org/x', policy), 3); assert.equal(tierOf('https://etsi.org.evil.com/x', policy), 3);
  assert.equal(tierOf('http://www.book.example/ch1/#s2', policy), 2); assert.equal(tierOf('nonsense', policy), 3);
});
test('a fact without a Tier 1 source is a problem; cross-check must be another site', () => {
  const c = (u, x) => ({ id: 'c01', kind: 'fact', source: { url: u }, cross_checks: x });
  assert.equal(claimProblems(c('https://en.wikipedia.org/wiki/MSC'), policy).length, 1); assert.equal(claimProblems(c('https://www.etsi.org/a.pdf'), policy).length, 0);
  assert.equal(independentCheck(c('https://www.etsi.org/a.pdf', [{ url: 'https://www.etsi.org/b.pdf' }]), policy), false); assert.equal(independentCheck(c('https://www.etsi.org/a.pdf', [{ url: 'https://sharetechnote.com/b' }]), policy), true);
});
test('ETSI and 3GPP copies are one voice, not two', () => { const p = { ...policy, domains: { ...policy.domains, 1: ['etsi.org', '3gpp.org', 'ietf.org'] } }, c = (x) => ({ source: { url: 'https://www.etsi.org/a.pdf' }, cross_checks: [{ url: x }] }); assert.equal(independentCheck(c('https://www.3gpp.org/b'), p), false); assert.equal(independentCheck(c('https://datatracker.ietf.org/c'), p), true); });
test('fact-check is stale after any text edit', () => {
  const a = { research: fx('research'), script: fx('script'), storyboard: fx('storyboard') }; a.factcheck = { content_hash: contentHash(a), open: [] };
  const r = () => runChecks(a).find((c) => c.name === 'factcheck_current').result; assert.equal(r(), 'pass'); a.storyboard.beats[1].on_screen_text += '!'; assert.equal(r(), 'fail');
});
test('final approval is bound to the MP4: order enforced, swapped or re-rendered video detected, revoke cascades', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'T999-gates-')), sb = fx('storyboard'), run = '20260101T000000Z-abcdef', rd = episodeRenderDir(dir, run);
  try {
    for (const n of ['script', 'storyboard']) writeJson(`${dir}/${n}.json`, fx(n)); const p = { status: 'pending' };
    writeJson(`${dir}/gates.json`, { schema_version: 1, topic_id: sb.topic_id, gates: { script: p, storyboard: p, draft_render: p, final_video: p } });
    fs.mkdirSync(rd, { recursive: true }); fs.mkdirSync(`${dir}/manifests`); fs.writeFileSync(`${rd}/final.mp4`, 'video one');
    const m = { kind: 'final', run_id: run, created_at: '2026-01-01T00:00:00Z', storyboard_hash: hashJson(sb), output: { file: 'final.mp4', sha256: sha256('video one') } }; writeJson(`${dir}/manifests/a.json`, m);
    assert.throws(() => recordDecision(dir, 'final_video'), /approve storyboard first/); recordDecision(dir, 'script'); recordDecision(dir, 'storyboard');
    fs.writeFileSync(`${rd}/final.mp4`, 'swapped'); assert.throws(() => recordDecision(dir, 'final_video'), /does not match/); fs.writeFileSync(`${rd}/final.mp4`, 'video one');
    assert.equal(recordDecision(dir, 'final_video').approved_video_sha256, sha256('video one')); const gates = readJson(`${dir}/gates.json`); assert.ok(validate('gates', gates).ok);
    const chk = (fm) => runChecks({ script: fx('script'), storyboard: sb, gates, finalManifest: fm }).find((c) => c.name === 'gates_consistent'); assert.equal(chk(m).result, 'pass');
    assert.match(chk({ ...m, output: { sha256: sha256('video two') } }).detail, /re-rendered after approval/);
    recordDecision(dir, 'script', { revoke: true }); assert.ok(Object.values(readJson(`${dir}/gates.json`).gates).every((g) => g.status === 'pending'));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(path.dirname(rd), { recursive: true, force: true }); }
});
test('approve.mjs refuses without the author flag', () => { const e = { ...process.env }; delete e.AUTHOR_APPROVAL; assert.equal(spawnSync('node', [`${root}/tools/approve.mjs`, 'x', 'script'], { env: e }).status, 2); });
