// Pull A (coverage search, relevance + date) and B (uploads of small comparable channels). Key from .env, never printed.
import fs from 'node:fs';
const env = Object.fromEntries(fs.readFileSync(new URL('../../.env', import.meta.url), 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const KEY = env.YOUTUBE_API_KEY;
const api = async (p, q) => { const u = new URL('https://www.googleapis.com/youtube/v3/' + p); for (const [k, v] of Object.entries({ ...q, key: KEY })) u.searchParams.set(k, v); const r = await fetch(u); const j = await r.json(); if (!r.ok) throw new Error(p + ' ' + r.status + ' ' + (j.error?.message || '').slice(0, 150)); return j; };
const sec = s => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s) || []; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };
const stats = async ids => { const o = {}; for (let i = 0; i < ids.length; i += 50) { const v = await api('videos', { part: 'statistics,contentDetails,snippet', id: ids.slice(i, i + 50).join(',') }); for (const x of v.items) o[x.id] = { title: x.snippet.title, channelId: x.snippet.channelId, channel: x.snippet.channelTitle, published: x.snippet.publishedAt, sec: sec(x.contentDetails.duration), views: +x.statistics.viewCount || 0 }; } return o; };
const out = { pulled: new Date().toISOString(), A: {}, B: {} };
// A
const qs = { T008: 'TCP three-way handshake explained', T030: 'ping explained', T022: 'DHCP explained', T012: 'bandwidth vs latency', T025: 'longest prefix match routing', T006: 'why cell towers have three antennas', T038: 'backhaul explained', T031: 'eNodeB vs gNodeB', T032: '5G NSA vs SA', T046: 'what happens when you type a URL' };
const allA = {};
for (const [ep, q] of Object.entries(qs)) for (const order of ['relevance', 'date']) {
  const s = await api('search', { part: 'snippet', q, type: 'video', videoDuration: 'short', maxResults: 25, order, relevanceLanguage: 'en' });
  out.A[ep + ':' + order] = { q, ids: s.items.map(i => i.id.videoId) };
  s.items.forEach(i => allA[i.id.videoId] = 1);
}
out.AVideos = await stats(Object.keys(allA));
// B: pick comparable small channels from the earlier pull
const prev = JSON.parse(fs.readFileSync(new URL('../../data/research/' + fs.readdirSync(new URL('../../data/research/', import.meta.url)).filter(f => f.startsWith('yt-competitors')).sort().pop(), import.meta.url)));
const re = /\b(5g|lte|4g|nat|arp|traceroute|ping|handover|network|networking|telecom|tcp|routing|packet)\b/i;
const hits = {}; for (const v of Object.values(prev.videos)) if (re.test(v.title)) hits[v.channelId] = (hits[v.channelId] || 0) + 1;
const chans = Object.entries(prev.channels).filter(([id, c]) => c.subs && c.subs >= 1000 && c.subs <= 600000 && hits[id] >= 2 && c.videos >= 15 && !/gnb|call center|career/i.test(c.title)).sort((a, b) => hits[b[0]] - hits[a[0]]).slice(0, 18);
const cd = await api('channels', { part: 'contentDetails', id: chans.map(c => c[0]).join(',') });
for (const c of cd.items) {
  const pl = c.contentDetails.relatedPlaylists.uploads;
  const items = await api('playlistItems', { part: 'contentDetails', playlistId: pl, maxResults: 50 });
  const st = await stats(items.items.map(i => i.contentDetails.videoId));
  out.B[c.id] = { title: prev.channels[c.id].title, subs: prev.channels[c.id].subs, videos: Object.entries(st).map(([id, v]) => ({ id, ...v })) };
}
fs.writeFileSync(new URL('../../data/research/yt-coverage-' + out.pulled.slice(0, 10) + '.json', import.meta.url), JSON.stringify(out, null, 1));
console.log('A videos', Object.keys(out.AVideos).length, 'B channels', Object.keys(out.B).length);
