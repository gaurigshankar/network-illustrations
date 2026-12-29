// Finds a topic by T number, or by its number in a series list (3G-02-09). A series topic gets the next free T number the first time it is made.
import fs from 'node:fs'; import path from 'node:path'; import { root, readJson } from '../lib/run.mjs';
const CAND = path.join(root, 'data/topic-candidates.json'), SER = path.join(root, 'data/series');
const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^(what-is-an?|the|how|why)-/, '').split('-').filter(Boolean).slice(0, 6).join('-');
function seriesItem(test) { for (const f of fs.readdirSync(SER).filter((x) => x.endsWith('.json'))) { const p = path.join(SER, f), d = readJson(p); let hit; (function walk(x) { if (hit || !x || typeof x !== 'object') return; if (!Array.isArray(x) && x.id && 'topic_id' in x && test(x)) { hit = x; return; } Object.values(x).forEach(walk); })(d); if (hit) return { p, d, hit, indent: /^\{\n( +)/.exec(fs.readFileSync(p, 'utf8'))?.[1].length ?? 1 }; } }
const put = (p, d, indent) => fs.writeFileSync(p, JSON.stringify(d, null, indent) + (fs.readFileSync(p, 'utf8').endsWith('\n') ? '\n' : ''));
export function findTopic(key, { create = true } = {}) {
  const c = readJson(CAND), T = /^T\d{3,}$/.test(key), s = seriesItem((x) => (T ? x.topic_id === key : x.id === key)); if (!T && !s) throw new Error(`unknown topic ${key}`);
  let t = c.topics.find((x) => x.id === (T ? key : s.hit.topic_id)); if (!t && T) throw new Error(`unknown topic ${key}`);
  if (!t) {
    if (!create) return { title: s.hit.title, series_id: s.hit.id, idea: s.hit.idea, accuracy_risk: s.hit.accuracy_risk };
    const id = 'T' + String(Math.max(...c.topics.map((x) => Number(x.id.slice(1)))) + 1).padStart(3, '0');
    t = { id, bucket: 'explore', title: s.hit.title, series: 'Telecom Explained Visually', framework: 'Follow the signal', asset: 'new', reuse: 'none', primitives: ['net-map'], complexity: 'M', author_insight: 'optional', wave: s.hit.id.slice(0, 5).toLowerCase().replace('-0', '-ch'), hook_seed: s.hit.idea, source_leads: 'data/sources/master-sources.json', scores: { relevance: 4, demand: null, educational: 5, novelty: 3, visual: 3, interview: 4, shareability: 3, complexity: 2, monetization: 3 } };
    c.topics.push(t); put(CAND, c, 1); s.hit.topic_id = id; if (s.hit.status === 'not_started') s.hit.status = 'topic_added'; put(s.p, s.d, s.indent);
  }
  return { topic: { ...t, title: s?.hit.title ?? t.title, idea: s?.hit.idea, accuracy_risk: s?.hit.accuracy_risk, series_id: s?.hit.id }, slug: slugify(t.title) };
}
export function setSeriesStatus(topicId, status, folder) { const s = seriesItem((x) => x.topic_id === topicId); if (!s) return; s.hit.status = status; if (folder) s.hit.episode_folder = folder; put(s.p, s.d, s.indent); }
