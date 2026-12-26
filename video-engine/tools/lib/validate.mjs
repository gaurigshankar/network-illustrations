// Schema validation (ajv 2020) plus intra-document rules JSON Schema cannot express.
import Ajv2020 from 'ajv/dist/2020.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../schemas');
const ajv = new Ajv2020({ allErrors: true, strict: true });
export const SCHEMAS = fs.readdirSync(dir).filter((f) => f.endsWith('.schema.json')).map((f) => f.replace('.schema.json', ''));
for (const n of SCHEMAS) ajv.addSchema(JSON.parse(fs.readFileSync(path.join(dir, `${n}.schema.json`), 'utf8')));

const dupes = (xs) => xs.filter((x, i) => xs.indexOf(x) !== i);
const RULES = {
  research: (d) => dupes(d.claims.map((c) => c.id)).map((x) => `duplicate claim id ${x}`),
  hooks: (d) => [...dupes(d.candidates.map((c) => c.id)).map((x) => `duplicate hook id ${x}`),
    ...(d.candidates.some((c) => c.id === d.selected_id) ? [] : [`selected_id ${d.selected_id} is not a candidate`])],
  script: (d) => {
    const e = dupes(d.beats.map((b) => b.id)).map((x) => `duplicate beat id ${x}`);
    if (d.beats[0].role !== 'hook') e.push('first beat must have role hook');
    if (d.author_insight && !d.beats.some((b) => b.id === d.author_insight.beat_id)) e.push('author_insight.beat_id not in beats');
    return e;
  },
  storyboard: (d) => {
    const e = dupes(d.beats.map((b) => b.beat_id)).map((x) => `duplicate beat id ${x}`);
    d.beats.forEach((b) => { if (!!b.scene_module === !!b.missing_module) e.push(`${b.beat_id}: exactly one of scene_module / missing_module required`); });
    return e;
  },
  words: (d) => d.beats.flatMap((b) => {
    const e = []; if (!(b.end > b.start)) e.push(`${b.beat_id}: end must be > start`);
    b.words.forEach((w, i) => { if (!(w.t1 >= w.t0)) e.push(`${b.beat_id} word ${i}: t1 < t0`); if (i && w.t0 < b.words[i - 1].t0) e.push(`${b.beat_id} word ${i}: out of order`); });
    return e;
  }),
  'storyboard-review': (d) => d.lenses.flatMap((l) => l.findings.flatMap((f) => {
    const e = [];
    if (f.status === 'waived' && (f.waived_by !== 'author' || !f.waiver_reason)) e.push(`${f.id}: waiver needs waived_by=author and waiver_reason`);
    if (f.status === 'waived' && f.severity === 'blocker') e.push(`${f.id}: a blocker cannot be waived`);
    return e;
  })),
  gates: (d) => Object.entries(d.gates).flatMap(([k, g]) => {
    const e = [];
    if (g.status === 'approved' && !g.skipped && (!g.approved_hash || !g.approved_at || g.by !== 'author')) e.push(`${k}: approved needs approved_hash, approved_at, by=author`);
    if (g.status !== 'approved' && g.approved_hash) e.push(`${k}: approved_hash present while status is ${g.status}`);
    if (g.skipped && !g.skip_reason) e.push(`${k}: skipped needs skip_reason`);
    return e;
  }),
};

/** @returns {{ok:boolean, errors:string[]}} */
export function validate(name, data) {
  const v = ajv.getSchema(name);
  if (!v) throw new Error(`unknown schema ${name}`);
  if (!v(data)) return { ok: false, errors: v.errors.map((e) => `${e.instancePath || '/'} ${e.message}${e.params?.additionalProperty ? ` (${e.params.additionalProperty})` : ''}`) };
  const errors = RULES[name]?.(data) ?? [];
  return { ok: errors.length === 0, errors };
}
