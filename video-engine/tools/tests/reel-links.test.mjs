import test from 'node:test'; import assert from 'node:assert/strict'; import { reelLinks, playlists } from '../lib/reel-links.mjs';
test('every reel links to at most one next reel, with a short label', () => {
  const { links, hold, max } = reelLinks(), from = links.map((l) => l.from), to = links.map((l) => l.to);
  assert.equal(new Set(from).size, from.length); assert.equal(new Set(to).size, to.length);
  for (const l of links) { assert.ok(l.label && [...l.label].length <= max, `${l.to}: ${l.label}`); assert.ok(!hold[l.from] && !hold[l.to]); }
  const ids = playlists().flatMap((p) => p.videos.map((v) => v.id)); assert.equal(new Set(ids).size, ids.length); assert.equal(links.length, ids.length - Object.keys(hold).length - 2);
});
test('a released video goes back into its place in the chain', () => {
  const l = reelLinks({ hold: [] }).links, next = Object.fromEntries(l.map((x) => [x.from, x.to]));
  assert.equal(next.T079, 'T077'); assert.equal(next.T077, 'T078'); assert.equal(next.T056, 'T058'); assert.equal(next.T058, 'T059'); assert.equal(next.T134, 'T052');
});
