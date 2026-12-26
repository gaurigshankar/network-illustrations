// usage: node tools/analytics-import.mjs <studio.csv> <topic id, e.g. T001> <video id> <24h|7d|28d> [--format short-60]
// Parses one row (the video's) from a Studio CSV export into analytics/<topic>/<window>.json. Missing columns stay absent (never zero-filled).
import fs from 'node:fs'; import path from 'node:path'; import { validate } from './lib/validate.mjs'; import { root, readJson, writeJson } from './lib/run.mjs';
export function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += c; }
  if (cell || row.length) { row.push(cell); rows.push(row); } return rows.filter((r) => r.some((x) => x.trim()));
}
export function importRow(csvText, map, videoId) {
  const [head, ...body] = parseCsv(csvText); const idx = (names) => head.findIndex((h) => names.some((n) => n.toLowerCase() === h.trim().toLowerCase()));
  const vi = idx(map.video_id); if (vi < 0) throw new Error('video id column not found; fix config/analytics-columns.json');
  const row = body.find((r) => r[vi]?.trim() === videoId); if (!row) throw new Error(`video ${videoId} not in CSV`);
  const metrics = {}, missing = [];
  for (const k of Object.keys(map).filter((k) => !k.startsWith('_') && k !== 'video_id')) {
    const i = idx(map[k]); if (i < 0 || row[i] === undefined || row[i].trim() === '' ) { missing.push(k); continue; }
    const n = Number(row[i].replace(/[,%\s]/g, '')); if (Number.isFinite(n)) metrics[k] = ['views', 'subscribers_gained', 'shares', 'likes', 'comments'].includes(k) ? Math.round(n) : n; else missing.push(k);
  }
  return { metrics, missing };
}
if (process.argv[1]?.endsWith('analytics-import.mjs')) {
  const [csv, topic, video, win] = process.argv.slice(2); const fi = process.argv.indexOf('--format');
  const { metrics, missing } = importRow(fs.readFileSync(csv, 'utf8'), readJson(path.join(root, 'config/analytics-columns.json')), video);
  const snap = { schema_version: 1, topic_id: topic, video_id: video, window: win, captured_at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), source: 'studio_csv_export', ...(fi > 0 ? { format: process.argv[fi + 1] } : {}), metrics };
  const v = validate('analytics-snapshot', snap); if (!v.ok) throw new Error(v.errors.join('; '));
  const d = path.join(root, 'analytics', topic); fs.mkdirSync(d, { recursive: true }); writeJson(path.join(d, `${win}.json`), snap);
  console.log(`wrote analytics/${topic}/${win}.json; metrics: ${Object.keys(metrics).join(', ')}; missing: ${missing.join(', ') || 'none'}`);
}
