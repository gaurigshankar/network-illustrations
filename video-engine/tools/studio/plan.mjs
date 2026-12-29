// Looks at topics before anything is made: the brief each video will follow, its risk, and earlier videos it may repeat. Writes nothing and uses no AI.
import fs from 'node:fs'; import path from 'node:path'; import { root, readJson } from '../lib/run.mjs'; import { findTopic } from './topics.mjs';
const STOP = new Set('a an and are as at be by can did do does early explained for from had has how in into is it its not of on one only or over the their they this to two use used uses using versus vs was were what when where which who why with without you your 3g video show say'.split(' '));
const words = (t) => new Set((t ?? '').toLowerCase().match(/[a-z0-9*#+-]+/g)?.map((w) => w.replace(/(?<=[a-z]{3})s$/, '')).filter((w) => w.length > 1 && !STOP.has(w)) ?? []);
const made = () => fs.readdirSync(path.join(root, 'episodes')).flatMap((d) => { const p = path.join(root, 'episodes', d, 'script.json'), q = path.join(root, 'episodes', d, 'publish.json'); if (!fs.existsSync(p) || !fs.existsSync(q)) return []; const s = readJson(p), title = readJson(q).titles[0]; return [{ id: d.split('-')[0], title, w: words([title, s.learning_outcome, ...s.beats.map((b) => b.narration)].join(' ')) }]; });
/** Earlier videos that share the most telling words; a word many videos use counts for little. */
export function similar(text, eps, n = 3) {
  const w = words(text), df = (x) => eps.filter((e) => e.w.has(x)).length, idf = (x) => Math.log((eps.length + 1) / (df(x) + 1)), total = [...w].reduce((s, x) => s + idf(x), 0) || 1;
  return eps.map((e) => ({ id: e.id, title: e.title, score: [...w].filter((x) => e.w.has(x)).reduce((s, x) => s + idf(x), 0) / total })).sort((a, b) => b.score - a.score).slice(0, n);
}
export function planTopics(keys) {
  const eps = made(); return keys.map((k) => { const f = findTopic(k, { create: false }), t = f.topic ?? f, brief = t.idea ?? t.hook_seed ?? '', q = [];
    if (words(brief).size < 5) q.push('The brief is very short. Say what the viewer should understand at the end.'); if (t.accuracy_risk === 'high') q.push('High risk: line up a telecom expert before making it.'); if (t.author_insight === 'required') q.push('Needs your own field experience.');
    const near = similar(`${t.title} ${brief}`, eps.filter((e) => e.id !== t.id)); if (near[0]?.score >= 0.5) q.push(`May repeat ${near[0].id}. Say how it differs, or drop it.`);
    return { key: k, title: t.title, brief, risk: t.accuracy_risk ?? 'not set', near, ask: q }; });
}
export function printPlan(rows) { for (const r of rows) console.log(`\n${r.key}  ${r.title}\n  Brief: ${r.brief || 'none'}\n  Risk: ${r.risk}\n  Closest earlier videos: ${r.near.map((n) => `${n.id} ${n.title} (${Math.round(n.score * 100)}%)`).join('; ')}${r.ask.map((q) => `\n  DECIDE: ${q}`).join('')}`); console.log(`\n${rows.filter((r) => r.ask.length).length} of ${rows.length} need a decision before making them.`); }
