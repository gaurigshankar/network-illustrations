import { test } from 'node:test'; import assert from 'node:assert/strict';
import { parseCsv, importRow } from '../analytics-import.mjs'; import { validate } from '../lib/validate.mjs'; import { readJson, root } from '../lib/run.mjs';
const map = readJson(`${root}/config/analytics-columns.json`);
const csv = 'Video,Views,Viewed vs swiped away (%),"Average view duration (seconds)",Shares\nabc123,"1,200",63.5,18.2,\nzzz,5,1,1,1\n';
test('parseCsv handles quotes, commas and blank trailing cells', () => assert.deepEqual(parseCsv('a,"b,c",\n1,2,3\n'), [['a', 'b,c', ''], ['1', '2', '3']]));
test('importRow maps known columns, omits missing ones, never zero-fills', () => {
  const r = importRow(csv, map, 'abc123'); assert.deepEqual(r.metrics, { views: 1200, viewed_pct: 63.5, avg_view_duration_s: 18.2 }); assert.ok(r.missing.includes('shares') && r.missing.includes('likes'));
  const s = { schema_version: 1, topic_id: 'T001', video_id: 'abc123', window: '7d', captured_at: '2026-12-06T00:00:00Z', source: 'studio_csv_export', metrics: r.metrics }; assert.ok(validate('analytics-snapshot', s).ok);
});
test('unknown video or missing id column throws', () => { assert.throws(() => importRow(csv, map, 'nope'), /not in CSV/); assert.throws(() => importRow('x,y\n1,2', map, '1'), /column not found/); });
