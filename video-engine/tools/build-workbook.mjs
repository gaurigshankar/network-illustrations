// Builds data/topics.xlsx — the author-facing planning workbook.
// Only "Topic name" is required; every other column is optional or system-filled.
// Re-running never overwrites an existing workbook (use --force to rebuild from scratch).
import ExcelJS from 'exceljs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/topics.xlsx');
if (fs.existsSync(out) && !process.argv.includes('--force')) {
  console.error(`${out} exists. Pass --force to overwrite (this discards author edits).`);
  process.exit(1);
}

// owner: A = author fills, S = system/AI fills, M = metrics (analytics import)
const COLS = [
  ['Topic ID', 'topic_id', 'S', 10],
  ['Topic name', 'topic_name', 'A', 34],            // ONLY required field
  ['Subject area', 'subject_area', 'A', 20],
  ['Subtopic', 'subtopic', 'A', 22],
  ['Target audience', 'target_audience', 'A', 20],
  ['Difficulty level', 'difficulty', 'A', 12],
  ['Author notes', 'author_notes', 'A', 36],
  ['Desired learning outcome', 'learning_outcome', 'A', 34],
  ['Specific misconception to address', 'misconception', 'A', 34],
  ['Suggested storytelling framework', 'framework', 'S', 24],
  ['Existing HTML explainer reference', 'html_ref', 'A', 28],
  ['Related topics', 'related_topics', 'S', 22],
  ['Research references', 'research_refs', 'S', 30],
  ['Audience demand score (1-5)', 'score_demand', 'S', 12],
  ['Novelty score (1-5)', 'score_novelty', 'S', 12],
  ['Visual potential score (1-5)', 'score_visual', 'S', 12],
  ['Overall priority', 'priority', 'S', 12],
  ['Selected hook', 'selected_hook', 'S', 40],
  ['Content series', 'series', 'S', 24],
  ['Production status', 'status', 'S', 16],
  ['Script approval status', 'script_approval', 'A', 16],
  ['Video approval status', 'video_approval', 'A', 16],
  ['Target publication date', 'target_date', 'A', 14],
  ['Published video URLs', 'published_urls', 'A', 30],
  ['Performance metrics', 'metrics_summary', 'M', 26],
  ['Improvement notes', 'improvement_notes', 'A', 30],
];
const colLetter = (key) => {
  const i = COLS.findIndex((c) => c[1] === key);
  let n = i + 1, s = '';
  while (n) { s = String.fromCharCode(65 + ((n - 1) % 26)) + s; n = Math.floor((n - 1) / 26); }
  return s;
};

const wb = new ExcelJS.Workbook();
wb.creator = 'video-engine';

// ---- Lists sheet (dropdown sources) ----
const lists = wb.addWorksheet('Lists', { state: 'visible' });
const LISTS = {
  Difficulty: ['Beginner', 'Intermediate', 'Advanced'],
  Status: ['Idea', 'Researching', 'Researched', 'Hooked', 'Scripted', 'Storyboarded', 'Rendered', 'QA', 'Ready', 'Published', 'Retired'],
  Approval: ['Pending', 'Approved', 'Changes requested'],
  Framework: ['Illusion of Novelty', 'Misconception buster', 'Follow the packet', 'Failure story', 'Interview challenge', 'Prediction & reveal', 'Open loop', 'Seamless loop'],
  Series: ['Networking in 60 Seconds', 'What Actually Happens When...', 'Follow the Packet', 'Telecom Explained Visually', 'Networking Interview Challenges', 'Things Network Engineers Get Wrong', 'Why Your Network Failed', 'Inside the Internet'],
  Subject: ['Fundamentals', 'TCP/IP & OSI', 'DNS/DHCP/ARP/NAT', 'Routing & switching', 'BGP/OSPF/MPLS', 'LTE & 5G', 'Telecom signaling', 'Network security', 'Cloud networking', 'Kubernetes networking', 'Troubleshooting', 'Packet analysis', 'Interview questions', 'Real-world failures', 'Misconceptions', 'Everyday internet', 'AI & careers'],
};
const listRef = {};
Object.entries(LISTS).forEach(([name, vals], c) => {
  lists.getCell(1, c + 1).value = name;
  lists.getCell(1, c + 1).font = { bold: true };
  vals.forEach((v, r) => (lists.getCell(r + 2, c + 1).value = v));
  const L = String.fromCharCode(65 + c);
  listRef[name] = `Lists!$${L}$2:$${L}$${vals.length + 1}`;
  lists.getColumn(c + 1).width = 34;
});

// ---- Topics sheet ----
const ws = wb.addWorksheet('Topics', { views: [{ state: 'frozen', xSplit: 2, ySplit: 1 }] });
ws.columns = COLS.map(([header, key, , width]) => ({ header, key, width }));
const FILL = { A: 'FFDDEBF7', S: 'FFE2EFDA', M: 'FFFFF2CC' }; // blue=author, green=system, yellow=metrics
const hdr = ws.getRow(1);
hdr.height = 44;
COLS.forEach(([, , owner], i) => {
  const c = hdr.getCell(i + 1);
  c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: FILL[owner] } };
  c.font = { bold: true, color: { argb: 'FF1F2937' } };
  c.alignment = { wrapText: true, vertical: 'middle' };
  c.border = { bottom: { style: 'medium' } };
});
ws.getCell(`${colLetter('topic_name')}1`).font = { bold: true, color: { argb: 'FFC00000' } };
ws.getCell(`${colLetter('topic_name')}1`).note = 'REQUIRED. Everything else is optional or filled by the system.';

const ROWS = 500;
const dv = (key, f, extra = {}) => {
  for (let r = 2; r <= ROWS; r++)
    ws.getCell(`${colLetter(key)}${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: [f], showErrorMessage: true, ...extra };
};
dv('difficulty', listRef.Difficulty);
dv('status', listRef.Status);
dv('script_approval', listRef.Approval);
dv('video_approval', listRef.Approval);
dv('framework', listRef.Framework);
dv('series', listRef.Series);
dv('subject_area', listRef.Subject, { showErrorMessage: false }); // free text allowed
for (const k of ['score_demand', 'score_novelty', 'score_visual'])
  for (let r = 2; r <= ROWS; r++)
    ws.getCell(`${colLetter(k)}${r}`).dataValidation = { type: 'whole', operator: 'between', formulae: [1, 5], allowBlank: true, showErrorMessage: true, error: 'Enter 1-5' };
for (let r = 2; r <= ROWS; r++) {
  ws.getCell(`${colLetter('target_date')}${r}`).numFmt = 'yyyy-mm-dd';
  // Overall priority = weighted avg (demand 40%, novelty 30%, visual 30%); blank until all three scored.
  // Weights are PROVISIONAL — see docs/04-topic-prioritization.md; recalibrate against real analytics.
  const d = `${colLetter('score_demand')}${r}`, n = `${colLetter('score_novelty')}${r}`, v = `${colLetter('score_visual')}${r}`;
  ws.getCell(`${colLetter('priority')}${r}`).value = { formula: `IF(COUNT(${d},${n},${v})=3,ROUND(0.4*${d}+0.3*${n}+0.3*${v},2),"")` };
  ws.getCell(`${colLetter('topic_id')}${r}`).value = { formula: `IF(${colLetter('topic_name')}${r}="","","T"&TEXT(ROW()-1,"000"))` };
}
ws.autoFilter = { from: 'A1', to: `${colLetter(COLS.at(-1)[1])}1` };

// Example row (delete freely)
ws.getCell(`${colLetter('topic_name')}2`).value = 'What actually happens when you type a URL';
ws.getCell(`${colLetter('subject_area')}2`).value = 'Everyday internet';
ws.getCell(`${colLetter('status')}2`).value = 'Idea';

// ---- Instructions sheet ----
const help = wb.addWorksheet('Read me', { properties: { tabColor: { argb: 'FF2563EB' } } });
help.columns = [{ width: 110 }];
[
  'HOW TO USE',
  '1. Type a topic name in column B of the Topics sheet. That is the only required input.',
  '2. Optionally fill any blue (author) column to steer the system — misconception, learning outcome, notes, HTML explainer reference.',
  '3. Green columns are filled by the system (research, scores, hook, series). You may overwrite any of them; the system will not overwrite a non-empty cell.',
  '4. Yellow columns are filled from analytics imports.',
  '5. Approval gates: set "Script approval status" and "Video approval status" to Approved to let the pipeline proceed. Nothing is published without both.',
  '',
  'Colour key: blue = you, green = system, yellow = metrics.',
  'Priority = 0.4*demand + 0.3*novelty + 0.3*visual (provisional weights; recalibrate once real data exists).',
  'Rebuild a blank workbook: npm run workbook:build -- --force (discards your edits).',
].forEach((t, i) => { help.getCell(i + 1, 1).value = t; if (i === 0) help.getCell(1, 1).font = { bold: true, size: 14 }; });

wb.views = [{ activeTab: 0 }];

ws.orderNo = 0; help.orderNo = 1; lists.orderNo = 2;
fs.mkdirSync(path.dirname(out), { recursive: true });
await wb.xlsx.writeFile(out);
console.log('wrote', out);
