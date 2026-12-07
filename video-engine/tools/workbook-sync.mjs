// Runner step for the planning workbook: assign permanent Topic IDs and compute priority.
// Reads columns by HEADER TEXT (so reordering columns is safe), writes plain values only,
// never overwrites a non-empty author value. Refuses if Excel has the file open.
// Usage: node tools/workbook-sync.mjs [--file <path>] [--check]
import ExcelJS from 'exceljs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HEADER_TO_KEY, computePriority } from './lib/workbook-schema.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const fi = args.indexOf('--file');
const file = path.resolve(fi >= 0 ? args[fi + 1] : path.join(here, '../data/topics.xlsx'));
const checkOnly = args.includes('--check');

const cellText = (v) => {
  if (v == null) return '';
  if (typeof v === 'object') {
    if ('formula' in v || 'sharedFormula' in v) throw new Error('formula cell found in a data column; the workbook must contain plain values only');
    if ('richText' in v) return v.richText.map((t) => t.text).join('');
    if ('result' in v) return String(v.result ?? '');
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    return String(v.text ?? '');
  }
  return String(v);
};

export async function syncWorkbook(filePath, { check = false } = {}) {
  const lock = path.join(path.dirname(filePath), `~$${path.basename(filePath)}`);
  if (fs.existsSync(lock)) throw new Error(`${lock} exists: close the workbook in Excel first.`);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(filePath);
  const ws = wb.getWorksheet('Topics');
  const meta = wb.getWorksheet('Meta');
  if (!ws || !meta) throw new Error('Topics or Meta sheet missing; rebuild with workbook:build');

  const col = {}; // key -> column index
  ws.getRow(1).eachCell((c, i) => { const k = HEADER_TO_KEY[cellText(c.value).trim()]; if (k) col[k] = i; });
  for (const need of ['topic_id', 'topic_name', 'priority']) if (!col[need]) throw new Error(`column for ${need} not found`);

  const seen = new Map();
  let next = Number(meta.getCell('B1').value) || 1;
  const changes = { ids: [], priority: [] };
  const rows = [];
  ws.eachRow((row, rn) => {
    if (rn === 1) return;
    const name = cellText(row.getCell(col.topic_name).value).trim();
    if (!name) return;
    const data = {};
    for (const [k, i] of Object.entries(col)) data[k] = cellText(row.getCell(i).value).trim();
    rows.push({ row, rn, data });
  });

  for (const { data, rn } of rows) { // validate existing ids first
    if (!data.topic_id) continue;
    if (!/^T\d{3,}$/.test(data.topic_id)) throw new Error(`row ${rn}: invalid Topic ID "${data.topic_id}"`);
    if (seen.has(data.topic_id)) throw new Error(`duplicate Topic ID ${data.topic_id} (rows ${seen.get(data.topic_id)} and ${rn})`);
    seen.set(data.topic_id, rn);
    next = Math.max(next, Number(data.topic_id.slice(1)) + 1); // never reuse, even if the counter was lost
  }
  for (const { row, rn, data } of rows) {
    if (!data.topic_id) {
      const id = `T${String(next).padStart(3, '0')}`;
      next++;
      data.topic_id = id;
      changes.ids.push(`${id} (row ${rn})`);
      if (!check) row.getCell(col.topic_id).value = id;
    }
    const p = computePriority(data);
    const cur = data.priority;
    if (String(p) !== cur) {
      changes.priority.push(`${data.topic_id}: ${cur || '(blank)'} -> ${p === '' ? '(blank)' : p}`);
      if (!check) row.getCell(col.priority).value = p === '' ? null : p;
    }
  }
  if (!check) { meta.getCell('B1').value = next; await wb.xlsx.writeFile(filePath); }
  return changes;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const c = await syncWorkbook(file, { check: checkOnly });
    console.log(`${checkOnly ? 'would assign' : 'assigned'} ${c.ids.length} id(s); ${checkOnly ? 'would update' : 'updated'} ${c.priority.length} priorit${c.priority.length === 1 ? 'y' : 'ies'}`);
    c.ids.forEach((x) => console.log('  id', x));
    c.priority.slice(0, 20).forEach((x) => console.log('  priority', x));
  } catch (e) { console.error('ERROR:', e.message); process.exit(1); }
}
