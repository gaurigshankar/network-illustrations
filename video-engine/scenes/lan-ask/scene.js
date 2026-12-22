// lan-ask: one host broadcasts an ARP-style question on a shared network; only the owner replies; the asker caches the answer.
// Pure function of t (seconds). params: { title?, stages:[{t, view:'idle'|'ask'|'reply'|'cache'}], duration? }
// Illustrative only: addresses are examples.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const clamp = (x) => Math.max(0, Math.min(1, x));
export function mount(root, params = {}) {
  const W = 1080, H = 1920, HX = [170, 410, 650, 890], HY = 760, BUS = 1000, NAMES = ['You', 'Host B', 'Host C', 'Host D'], TARGET = 1;
  const stages = params.stages ?? [{ t: 0, view: 'idle' }, { t: 1, view: 'ask' }, { t: 4, view: 'reply' }, { t: 7, view: 'cache' }], natural = params.duration ?? ((stages.at(-1)?.t ?? 0) + 3);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 250, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 60, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  el('line', { x1: HX[0], y1: BUS, x2: HX[3], y2: BUS, stroke: '#475569', 'stroke-width': 12, 'stroke-linecap': 'round' }, svg);
  const hosts = HX.map((x, i) => { el('line', { x1: x, y1: HY + 60, x2: x, y2: BUS, stroke: '#475569', 'stroke-width': 8 }, svg);
    const r = el('rect', { x: x - 90, y: HY - 60, width: 180, height: 120, rx: 22, fill: '#1e293b', stroke: i === 0 ? '#38bdf8' : '#64748b', 'stroke-width': 8 }, svg); el('text', { x, y: HY + 14, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 38, 'font-weight': 700 }, svg).textContent = NAMES[i]; return r; });
  const CLIP_ID = 'safeclip' + (globalThis.__lanAskN = (globalThis.__lanAskN ?? 0) + 1); // unique per mount: several scene instances share one document
  // clip the decorative rings to the phone-safe width so they never run off the screen edge
  const clip = el('clipPath', { id: CLIP_ID }, el('defs', {}, svg)); el('rect', { x: 90, y: 200, width: 900, height: 1240 }, clip);
  const ringG = el('g', { 'clip-path': `url(#${CLIP_ID})` }, svg);
  const rings = [0, 1, 2].map(() => el('circle', { cx: HX[0], cy: BUS, fill: 'none', stroke: '#fbbf24', 'stroke-width': 8 }, ringG));
  const q = el('text', { x: W / 2, y: 560, 'text-anchor': 'middle', fill: '#fbbf24', 'font-size': 48, 'font-weight': 700 }, svg);
  const reply = el('circle', { r: 24, fill: '#2dd4bf', stroke: '#0f172a', 'stroke-width': 6 }, svg), rt = el('text', { x: W / 2, y: 1160, 'text-anchor': 'middle', fill: '#2dd4bf', 'font-size': 46, 'font-weight': 700 }, svg);
  const card = el('g', {}, svg); el('rect', { x: 120, y: 1230, width: 840, height: 120, rx: 22, fill: '#0b1220', stroke: '#2dd4bf', 'stroke-width': 6 }, card);
  el('text', { x: W / 2, y: 1303, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 34, 'font-weight': 700 }, card).textContent = 'cache: 192.168.0.55 → MAC of Host B';
  function seek(t) {
    let i = 0; for (let k = 0; k < stages.length; k++) if (t >= stages[k].t) i = k; const v = stages[i].view, ts = t - stages[i].t;
    const ask = v === 'ask', after = v === 'reply' || v === 'cache';
    rings.forEach((r, k) => { const p = ask ? ((ts / 1.8 - k * 0.3) % 1 + 1) % 1 : 0; r.setAttribute('r', 20 + p * 760); r.setAttribute('opacity', ask ? 1 - p : 0); });
    q.textContent = v === 'idle' ? '' : ask ? 'Who has 192.168.0.55?' : v === 'reply' ? 'Host B: that is me' : '';
    hosts.forEach((h, i) => h.setAttribute('stroke', (ask || v === 'reply') && i === TARGET ? '#2dd4bf' : i === 0 ? '#38bdf8' : '#64748b'));
    const f = v === 'reply' ? clamp(ts / 2) : after ? 1 : 0; reply.setAttribute('cx', HX[TARGET] + (HX[0] - HX[TARGET]) * f); reply.setAttribute('cy', BUS); reply.setAttribute('opacity', v === 'reply' ? 1 : 0);
    rt.textContent = v === 'reply' ? 'replies with its MAC address' : ''; card.setAttribute('opacity', v === 'cache' ? 1 : 0);
  }
  seek(0);
  return { seek, duration: natural };
}
