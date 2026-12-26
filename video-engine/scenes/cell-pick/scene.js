// cell-pick: a phone hears three cells, reads their IDs, picks the strongest, then reads its broadcast. Pure function of t.
// params: { title?, stages:[{t, view:'scan'|'ids'|'pick'|'read'}], strengths?:[3 numbers 0..1], duration? }
// Illustrative only: strengths and ID numbers are pictures, not measurements.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const clamp = (x) => Math.max(0, Math.min(1, x));
export function mount(root, params = {}) {
  const W = 1080, H = 1920, TX = [220, 540, 860], TY = 560, PX = 540, PY = 1180;
  const stages = params.stages ?? [{ t: 0, view: 'scan' }, { t: 2, view: 'ids' }, { t: 4, view: 'pick' }, { t: 6, view: 'read' }], str = params.strengths ?? [0.45, 1, 0.7], natural = params.duration ?? ((stages.at(-1)?.t ?? 0) + 3);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'display:block;background:#0f172a;font-family:"DejaVu Sans",Arial,sans-serif' }, root);
  el('text', { x: W / 2, y: 250, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 60, 'font-weight': 700 }, svg).textContent = params.title ?? '';
  const links = TX.map((x) => el('line', { x1: x, y1: TY + 90, x2: PX, y2: PY - 70, 'stroke-linecap': 'round' }, svg));
  const towers = TX.map((x, i) => { const g = el('g', {}, svg);
    el('path', { d: `M ${x} ${TY - 70} L ${x - 44} ${TY + 80} L ${x + 44} ${TY + 80} Z`, fill: '#1e293b', stroke: '#64748b', 'stroke-width': 8, 'stroke-linejoin': 'round' }, g);
    el('circle', { cx: x, cy: TY - 80, r: 16, fill: '#e2e8f0' }, g);
    el('text', { x, y: TY + 150, 'text-anchor': 'middle', fill: '#cbd5e1', 'font-size': 40 }, g).textContent = 'Cell ' + 'ABC'[i];
    const id = el('text', { x, y: TY + 210, 'text-anchor': 'middle', fill: '#2dd4bf', 'font-size': 44, 'font-weight': 700 }, g); id.textContent = 'ID ' + (i + 1);
    return { g, id }; });
  const phone = el('rect', { x: PX - 50, y: PY - 70, width: 100, height: 160, rx: 22, fill: '#1e293b', stroke: '#38bdf8', 'stroke-width': 8 }, svg);
  const card = el('g', {}, svg); el('rect', { x: 160, y: 1340, width: 760, height: 90, rx: 22, fill: '#1e293b', stroke: '#fbbf24', 'stroke-width': 6 }, card);
  el('text', { x: W / 2, y: 1400, 'text-anchor': 'middle', fill: '#fbbf24', 'font-size': 42, 'font-weight': 700 }, card).textContent = 'Reads its broadcast (MIB)';
  function seek(t) {
    let i = 0; for (let k = 0; k < stages.length; k++) if (t >= stages[k].t) i = k; const v = stages[i].view;
    const best = str.indexOf(Math.max(...str)), pulse = 0.5 + 0.5 * Math.sin(t * 5);
    links.forEach((l, k) => { const strong = v === 'pick' || v === 'read' ? (k === best ? 1 : 0.1) : str[k]; const w = 4 + strong * 12;
      l.setAttribute('stroke', v === 'pick' || v === 'read' ? (k === best ? '#fbbf24' : '#334155') : '#38bdf8'); l.setAttribute('stroke-width', w); l.setAttribute('opacity', v === 'scan' ? 0.35 + 0.45 * pulse * str[k] : v === 'ids' ? 0.6 : 1); });
    towers.forEach((tw, k) => { tw.id.setAttribute('opacity', v === 'scan' ? 0 : 1); tw.g.setAttribute('opacity', (v === 'pick' || v === 'read') && k !== best ? 0.35 : 1); });
    phone.setAttribute('stroke', v === 'read' || v === 'pick' ? '#fbbf24' : '#38bdf8'); card.setAttribute('opacity', v === 'read' ? 1 : 0);
  }
  seek(0);
  return { seek, duration: natural };
}
