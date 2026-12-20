// Read-only YouTube Data API pull. Key from .env (never printed). Usage: node tools/research/yt-competitors.mjs
import fs from 'node:fs';
const env = Object.fromEntries(fs.readFileSync(new URL('../../.env', import.meta.url), 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const KEY = env.YOUTUBE_API_KEY; if (!KEY) throw new Error('YOUTUBE_API_KEY missing');
const api = async (p, q) => {
  const u = new URL('https://www.googleapis.com/youtube/v3/' + p);
  for (const [k, v] of Object.entries({ ...q, key: KEY })) u.searchParams.set(k, v);
  const r = await fetch(u); const j = await r.json();
  if (!r.ok) throw new Error(p + ' ' + r.status + ' ' + (j.error?.message || '').slice(0, 200));
  return j;
};
const queries = ['telecom interview questions', '5G explained', 'LTE attach procedure', 'network engineer interview questions', 'what is a gNB', 'NAT explained', 'handover explained 5G', 'network slicing explained', 'ARP explained', 'traceroute explained'];
const out = { pulled: new Date().toISOString(), queries: {}, videos: {}, channels: {} };
for (const dur of ['short', 'medium']) for (const q of queries) {
  const s = await api('search', { part: 'snippet', q, type: 'video', videoDuration: dur, maxResults: 15, order: 'relevance', relevanceLanguage: 'en' });
  const ids = s.items.map(i => i.id.videoId);
  out.queries[dur + ':' + q] = ids;
  for (const i of s.items) out.videos[i.id.videoId] = { title: i.snippet.title, channelId: i.snippet.channelId, channel: i.snippet.channelTitle, published: i.snippet.publishedAt, dur };
}
const vids = Object.keys(out.videos);
for (let i = 0; i < vids.length; i += 50) {
  const v = await api('videos', { part: 'statistics,contentDetails', id: vids.slice(i, i + 50).join(',') });
  for (const x of v.items) Object.assign(out.videos[x.id], { views: +x.statistics.viewCount || 0, likes: +x.statistics.likeCount || 0, comments: +x.statistics.commentCount || 0, iso: x.contentDetails.duration });
}
const chs = [...new Set(Object.values(out.videos).map(v => v.channelId))];
for (let i = 0; i < chs.length; i += 50) {
  const c = await api('channels', { part: 'statistics,snippet', id: chs.slice(i, i + 50).join(',') });
  for (const x of c.items) out.channels[x.id] = { title: x.snippet.title, subs: x.statistics.hiddenSubscriberCount ? null : +x.statistics.subscriberCount, videos: +x.statistics.videoCount, views: +x.statistics.viewCount };
}
fs.writeFileSync(new URL('../../data/research/yt-competitors-' + out.pulled.slice(0, 10) + '.json', import.meta.url), JSON.stringify(out, null, 1));
console.log('videos', vids.length, 'channels', chs.length);
