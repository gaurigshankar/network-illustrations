// Builds data/topics.xlsx, the author-facing planning workbook.
// Only "Topic name" is required; every other column is optional or runner-filled.
// IDs and priority are plain values (never formulas): see `workbook-sync.mjs`.
// Refuses to overwrite an existing workbook unless --force (which discards author edits).
// Usage: node tools/build-workbook.mjs [--force] [--blank] [--out <path>]
import ExcelJS from 'exceljs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLS, KEYS, LISTS, computePriority } from './lib/workbook-schema.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const out = path.resolve(outIdx >= 0 ? args[outIdx + 1] : path.join(here, '../data/topics.xlsx'));
const candPath = path.join(here, '../data/topic-candidates.json');

if (fs.existsSync(out) && !args.includes('--force')) {
  console.error(`${out} exists. Pass --force to overwrite (this discards author edits).`);
  process.exit(1);
}

const SUBJECT = { // judgement mapping for candidate rows (docs/03-topic-candidates.md)
  T007: 'Everyday internet', T008: 'TCP/IP & OSI', T009: 'Everyday internet', T010: 'Troubleshooting',
  T011: 'Interview questions', T012: 'Misconceptions', T022: 'DNS/DHCP/ARP/NAT', T023: 'DNS/DHCP/ARP/NAT',
  T024: 'DNS/DHCP/ARP/NAT', T025: 'Routing & switching', T026: 'Fundamentals', T027: 'Interview questions',
  T028: 'BGP/OSPF/MPLS', T029: 'Real-world failures', T030: 'Misconceptions',
};

function candidateRows() {
  if (args.includes('--blank') || !fs.existsSync(candPath)) return [];
  const { topics } = JSON.parse(fs.readFileSync(candPath, 'utf8'));
  return topics.map((t) => ({
    topic_id: t.id,
    topic_name: t.title,
    bucket: t.bucket,
    wave: t.wave,
    subject_area: SUBJECT[t.id] || 'LTE & 5G',
    framework: t.framework,
    hook_seed: t.hook_seed,
    html_ref: t.asset === 'new' ? '' : t.asset,
    primitives: t.primitives.join(', '),
    research_refs: `LEADS (unverified): ${t.source_leads}`,
    series: t.series,
    status: 'Idea',
    author_insight: '', // must be author-written; left blank on purpose
    ...Object.fromEntries(Object.entries(t.scores ?? {}).filter(([, v]) => v != null).map(([k, v]) => ['score_' + k, v])),
  }));
}

const wb = new ExcelJS.Workbook();
wb.creator = 'video-engine';
const rows = candidateRows();

// Sheets are created in display order: Topics, Read me, Lists, Meta (hidden).
const ws = wb.addWorksheet('Topics', { views: [{ state: 'frozen', xSplit: 2, ySplit: 1 }] });
const help = wb.addWorksheet('Read me', { properties: { tabColor: { argb: 'FF2563EB' } } });
const lists = wb.addWorksheet('Lists');
const meta = wb.addWorksheet('Meta', { state: 'hidden' });

// ---- Lists ----
const listRef = {};
Object.entries(LISTS).forEach(([name, vals], c) => {
  lists.getCell(1, c + 1).value = name;
  lists.getCell(1, c + 1).font = { bold: true };
  vals.forEach((v, r) => (lists.getCell(r + 2, c + 1).value = v));
  const L = String.fromCharCode(65 + c);
  listRef[name] = `Lists!$${L}$2:$${L}$${vals.length + 1}`;
  lists.getColumn(c + 1).width = 34;
});

// ---- Meta: permanent ID counter (so deleted IDs are never reused) ----
const maxNum = rows.reduce((m, r) => Math.max(m, Number(String(r.topic_id).slice(1)) || 0), 0);
meta.getCell('A1').value = 'next_topic_number';
meta.getCell('B1').value = maxNum + 1;

// ---- Topics ----
ws.columns = COLS.map(([header, key, , width]) => ({ header, key, width }));
const FILL = { A: 'FFDDEBF7', S: 'FFE2EFDA', M: 'FFFFF2CC' };
const hdr = ws.getRow(1);
hdr.height = 56;
COLS.forEach(([, , owner], i) => {
  const c = hdr.getCell(i + 1);
  c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: FILL[owner] } };
  c.font = { bold: true, color: { argb: 'FF1F2937' } };
  c.alignment = { wrapText: true, vertical: 'middle' };
  c.border = { bottom: { style: 'medium' } };
});
const L = (key) => {
  let n = KEYS.indexOf(key) + 1, s = '';
  while (n) { s = String.fromCharCode(65 + ((n - 1) % 26)) + s; n = Math.floor((n - 1) / 26); }
  return s;
};
ws.getCell(`${L('topic_name')}1`).font = { bold: true, color: { argb: 'FFC00000' } };
ws.getCell(`${L('topic_name')}1`).note = 'REQUIRED. Everything else is optional or filled by the runner.';
ws.getCell(`${L('topic_id')}1`).note = 'Plain value assigned once by `npm run workbook:sync`. Never a formula; never reused.';
ws.getCell(`${L('priority')}1`).note = 'Plain value written by `npm run workbook:sync` from the nine score columns.';

// data rows
rows.forEach((r, i) => {
  const row = ws.getRow(i + 2);
  KEYS.forEach((k, c) => { if (r[k] !== undefined && r[k] !== '') row.getCell(c + 1).value = r[k]; });
  const p = computePriority(r);
  if (p !== '') row.getCell(KEYS.indexOf('priority') + 1).value = p;
  row.getCell(KEYS.indexOf('author_insight') + 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF7E6' } };
});

const ROWS = 500;
const dv = (key, f, extra = {}) => {
  for (let r = 2; r <= ROWS; r++)
    ws.getCell(`${L(key)}${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: [f], showErrorMessage: true, ...extra };
};
dv('difficulty', listRef.Difficulty);
dv('status', listRef.Status);
dv('bucket', listRef.Bucket);
for (const k of ['script_approval', 'storyboard_approval', 'draft_approval', 'video_approval']) dv(k, listRef.Approval);
dv('framework', listRef.Framework, { showErrorMessage: false });   // combined labels allowed
dv('series', listRef.Series);
dv('subject_area', listRef.Subject, { showErrorMessage: false });
for (const k of KEYS.filter((k) => k.startsWith('score_')))
  for (let r = 2; r <= ROWS; r++)
    ws.getCell(`${L(k)}${r}`).dataValidation = { type: 'whole', operator: 'between', formulae: [1, 5], allowBlank: true, showErrorMessage: true, error: 'Enter 1-5' };
for (let r = 2; r <= ROWS; r++) ws.getCell(`${L('target_date')}${r}`).numFmt = 'yyyy-mm-dd';
ws.autoFilter = { from: 'A1', to: `${L(KEYS.at(-1))}1` };

// ---- Read me ----
help.columns = [{ width: 120 }];
[
  'HOW TO USE',
  '1. Type a topic name in the "Topic name" column. That is the only required input.',
  '2. Run `npm run workbook:sync` (in video-engine/). It assigns a permanent Topic ID to new rows and computes Overall priority. Close the workbook in Excel first.',
  '3. Optionally fill any blue (author) column. "Author insight" must be written by you: a field anecdote, a misconception you have met, an interview trap, or a failure case. It is left blank on purpose.',
  '4. Green columns are filled by the runner/system. You may overwrite any of them; the system never overwrites a non-empty cell.',
  '5. Yellow columns come from analytics imports.',
  '6. Approval gates (script, storyboard, draft render, final video): set to Approved only after you have reviewed the content. Each approval is bound to a content hash by the pipeline.',
  '',
  'IDs and priority are plain values, not formulas, so sorting, filtering, inserting or deleting rows never renumbers topics. Deleted IDs are never reused (counter on the hidden Meta sheet).',
  'Overall priority: weighted average of the nine score columns (production complexity inverted, 5 = hardest). Provisional weights: relevance .15, demand .20, educational .10, novelty .15, visual .15, interview .05, shareability .10, complexity .05, monetization .05. Needs at least 4 scores; missing scores are skipped and weights renormalised. Recalibrate once real analytics exist.',
  'Candidate rows were imported from data/topic-candidates.json (judgement, not researched). Score columns are HEURISTIC placeholders (bucket, complexity, visual richness); Search demand is blank until the demand pass; replace scores with your own judgement. Hook seeds are hypotheses; research references marked LEADS are unverified.',
  'Colour key: blue = you, green = runner/system, yellow = metrics.',
  'Rebuild a blank or candidate workbook: npm run workbook:build -- --force [--blank]  (discards your edits).',
].forEach((t, i) => { help.getCell(i + 1, 1).value = t; help.getCell(i + 1, 1).alignment = { wrapText: true }; if (i === 0) help.getCell(1, 1).font = { bold: true, size: 14 }; });

fs.mkdirSync(path.dirname(out), { recursive: true });
await wb.xlsx.writeFile(out);
console.log(`wrote ${out} (${rows.length} candidate rows)`);
