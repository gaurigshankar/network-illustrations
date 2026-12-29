import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('../voice', import.meta.url));
const run = (script, heard) => JSON.parse(execFileSync('python3', ['-c', 'import sys,json; sys.path.insert(0,sys.argv[1]); from align import align; print(json.dumps(align(json.loads(sys.argv[2]),[{"w":w,"t0":i,"t1":i+1} for i,w in enumerate(json.loads(sys.argv[3]))])))', dir, JSON.stringify(script), JSON.stringify(heard)], { encoding: 'utf8' }));
test('a term the recogniser split is timed from its pieces', () => {
  const [a, b] = run(['UMTS', 'is', 'in', '3GPP.', 'CDMA2000', 'too'], ['U', '-M', '-T', '-S', 'is', 'in', '3G', '-P', '-P.', 'CDM,', 'a', '2000', 'too']);
  assert.deepEqual(a, [0, 4, 5, 6, 9, 12]); assert.deepEqual(b, [4, 5, 6, 9, 12, 13]);
});
test('a misheard word stays unmatched, so it still counts against the limit', () => {
  const [a] = run(['about', '3.84', 'megachips', 'per', 'second'], ['about', '3', '.84', 'megahertz', 'per', 'second']);
  assert.deepEqual(a, [0, 1, null, 4, 5]);
});
