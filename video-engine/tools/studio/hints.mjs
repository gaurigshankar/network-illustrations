// Picks the entries of the trusted master list that fit a topic, as short text for the research prompt.
const words = (s) => new Set(String(s).toLowerCase().match(/[a-z0-9-]{3,}/g) ?? []);
const COMMON = new Set(['the', 'and', 'for', 'how', 'what', 'why', 'with', 'from', 'that', 'when', 'one', 'two', 'network', 'does', 'its', 'are', 'who']);
export function sourceHints(topic, master, max = 10) {
  if (!master?.sources?.length) return '(no master list yet: start from ETSI/3GPP, IETF, ITU or IEEE documents)';
  const byId = Object.fromEntries(master.sources.map((s) => [s.id, s])), keys = new Set([topic.series_id, topic.id].filter(Boolean)), out = [];
  const entries = Array.isArray(master.topic_map) ? master.topic_map : Object.entries(master.topic_map ?? {}).map(([k, v]) => ({ key: k, ...(Array.isArray(v) ? { refs: v } : v) }));
  const exact = entries.filter((e) => [e.key, e.id, e.topic_id, ...(e.topic_ids ?? [])].some((k) => keys.has(k))); if (exact.length) out.push('Mapped for this topic:\n' + exact.map((e) => JSON.stringify(e)).join('\n').slice(0, 5000));
  const want = [...words(`${topic.title} ${topic.idea ?? ''}`)].filter((w) => !COMMON.has(w)), used = new Set(Object.keys(byId).filter((i) => out.join().includes(`"${i}"`)));
  const score = (s) => { const w = words(`${s.title} ${(s.topics ?? []).join(' ')}`); return want.filter((x) => w.has(x)).length; };
  const near = master.sources.map((s) => [score(s), s]).filter(([n, s]) => n && !used.has(s.id)).sort((a, b) => b[0] - a[0] || a[1].tier - b[1].tier).slice(0, max).map(([, s]) => s);
  for (const s of [...[...used].map((i) => byId[i]), ...near]) out.push(`- [${s.id}] Tier ${s.tier}: ${s.title}: ${s.url}${s.limitations ? ` (note: ${String(s.limitations).slice(0, 160)})` : ''}`);
  return out.join('\n') || '(nothing mapped: start from ETSI/3GPP, IETF, ITU or IEEE documents)';
}
