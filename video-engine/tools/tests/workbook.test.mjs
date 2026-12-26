import { test } from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { COLS, KEYS, computePriority } from '../lib/workbook-schema.mjs';
import { syncWorkbook } from '../workbook-sync.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const build = path.join(here, '../build-workbook.mjs');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wb-'));
const make = (extra = []) => {
  const f = path.join(tmp(), 'topics.xlsx');
  execFileSync('node', [build, '--out', f, ...extra], { stdio: 'pipe' });
  return f;
};
const load = async (f) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.readFile(f); return wb; };
const colOf = (ws, key) => KEYS.indexOf(key) + 1;
const topics = (ws) => {
  const out = [];
  ws.eachRow((row, rn) => {
    if (rn === 1) return;
    const name = row.getCell(colOf(ws, 'topic_name')).value;
    if (name) out.push({ rn, id: row.getCell(colOf(ws, 'topic_id')).value, name: String(name) });
  });
  return out;
};

const N = JSON.parse(fs.readFileSync(new URL('../../data/topic-candidates.json', import.meta.url), 'utf8')).topics.length;
test('built workbook has candidates, plain-value IDs and no formulas', async () => {
  const wb = await load(make());
  const ws = wb.getWorksheet('Topics');
  const t = topics(ws);
  assert.equal(t.length, N);
  assert.deepEqual(t.map((x) => x.id), Array.from({ length: N }, (_, i) => `T${String(i + 1).padStart(3, '0')}`));
  ws.eachRow((row) => row.eachCell((c) => assert.ok(!(c.value && typeof c.value === 'object' && 'formula' in c.value), `formula at ${c.address}`)));
  const headers = ws.getRow(1).values.slice(1);
  for (const h of ['Storyboard approval status', 'Draft-render approval status', 'Author insight', 'Monetization potential (1-5)', 'Interview relevance (1-5)'])
    assert.ok(headers.includes(h), `missing header ${h}`);
  assert.equal(COLS.filter((c) => c[1].startsWith('score_')).length, 9);
});

test('author insight is left blank for the author', async () => {
  const ws = (await load(make())).getWorksheet('Topics');
  for (const t of topics(ws)) assert.ok(!ws.getRow(t.rn).getCell(colOf(ws, 'author_insight')).value);
});

test('IDs are stable when rows are reordered', async () => {
  const f = make();
  const wb = await load(f);
  const ws = wb.getWorksheet('Topics');
  const before = Object.fromEntries(topics(ws).map((t) => [t.name, t.id]));
  const data = []; for (let r = 2; r <= N; r++) data.push(ws.getRow(r).values);
  data.reverse().forEach((vals, i) => { ws.getRow(i + 2).values = vals; });
  await wb.xlsx.writeFile(f);
  await syncWorkbook(f);
  const after = Object.fromEntries(topics((await load(f)).getWorksheet('Topics')).map((t) => [t.name, t.id]));
  assert.deepEqual(after, before);
});

test('deleted IDs are never reused', async () => {
  const f = make();
  const wb = await load(f);
  const ws = wb.getWorksheet('Topics');
  ws.spliceRows(N + 1, 1); // delete the last topic row
  ws.getRow(N + 1).getCell(colOf(ws, 'topic_name')).value = 'A brand new topic';
  await wb.xlsx.writeFile(f);
  const c = await syncWorkbook(f);
  assert.equal(c.ids.length, 1);
  const t = topics((await load(f)).getWorksheet('Topics')).find((x) => x.name === 'A brand new topic');
  assert.equal(t.id, `T${String(N + 1).padStart(3, '0')}`);
});

test('sync never overwrites an existing ID', async () => {
  const f = make();
  const wb = await load(f);
  const ws = wb.getWorksheet('Topics');
  ws.getRow(2).getCell(colOf(ws, 'topic_id')).value = 'T777';
  await wb.xlsx.writeFile(f);
  await syncWorkbook(f);
  const t = topics((await load(f)).getWorksheet('Topics'));
  assert.equal(t[0].id, 'T777');
  const again = await syncWorkbook(f);
  assert.equal(again.ids.length, 0);
});

test('priority: blank under 4 scores, computed from plain values otherwise, complexity inverted', async () => {
  assert.equal(computePriority({ score_demand: 5, score_novelty: 5, score_visual: 5 }), '');
  // all 5s except complexity 1 => every effective score is 5
  const all = { score_relevance: 5, score_demand: 5, score_educational: 5, score_novelty: 5, score_visual: 5, score_interview: 5, score_shareability: 5, score_complexity: 1, score_monetization: 5 };
  assert.equal(computePriority(all), 5);
  assert.equal(computePriority({ ...all, score_complexity: 5 }), 4.8); // (0.95*5 + 0.05*1)/1
  const f = make(['--blank']);
  const wb = await load(f);
  const ws = wb.getWorksheet('Topics');
  ws.getRow(2).getCell(colOf(ws, 'topic_name')).value = 'Blank-sheet topic';
  for (const k of ['score_relevance', 'score_demand', 'score_novelty', 'score_visual']) ws.getRow(2).getCell(colOf(ws, k)).value = 4;
  await wb.xlsx.writeFile(f);
  await syncWorkbook(f);
  const v = (await load(f)).getWorksheet('Topics').getRow(2).getCell(colOf(ws, 'priority')).value;
  assert.equal(v, 4);
  assert.equal(typeof v, 'number');
});

test('duplicate IDs and open-in-Excel lock are refused', async () => {
  const f = make();
  const wb = await load(f);
  const ws = wb.getWorksheet('Topics');
  ws.getRow(3).getCell(colOf(ws, 'topic_id')).value = 'T001';
  await wb.xlsx.writeFile(f);
  await assert.rejects(syncWorkbook(f), /duplicate Topic ID/);
  const g = make();
  fs.writeFileSync(path.join(path.dirname(g), '~$topics.xlsx'), '');
  await assert.rejects(syncWorkbook(g), /close the workbook/);
});

test('formula in a data column is rejected', async () => {
  const f = make();
  const wb = await load(f);
  const ws = wb.getWorksheet('Topics');
  ws.getRow(2).getCell(colOf(ws, 'priority')).value = { formula: '1+1' };
  await wb.xlsx.writeFile(f);
  await assert.rejects(syncWorkbook(f), /formula cell/);
});

test('build refuses to overwrite without --force', () => {
  const f = make();
  assert.throws(() => execFileSync('node', [build, '--out', f], { stdio: 'pipe' }));
  execFileSync('node', [build, '--out', f, '--force', '--blank'], { stdio: 'pipe' });
});
