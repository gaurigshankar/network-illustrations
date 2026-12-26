// area-move: a phone moves between two areas, the network is told, and a record changes. Use it for location areas, routing areas, VLR or SGSN registration.
// Views, in order as needed: 'move' (phone crosses into the new area), 'update' (phone sends an update request; do not write that it sends the new area: the request carries the old one and the radio network adds the current one), 'record' (the node writes the new area in the database), 'lookup' (the node reads the record for the next call).
// Each area shows several towers, because an area can hold many cells. The path from towers to the node is drawn as "radio network", not as a direct link.
// Do not use it if the claims do not support a record of the area being kept. text is one short line per stage (up to 28 characters).
// params: { title?, areas?:[a,b], node?:{kind,label?}, db?:{kind,label?}, recordTitle?, field?, stages:[{t, view, text}], duration? }
import { el, words, stage, icon, parcel, strip, fontFor, clamp, ease, lerp, NAME, BODY, BG, GOLD, GREY, COLOR } from '../../scene-lib/net-art.js';
const VIEWS = ['move', 'update', 'record', 'lookup'];
export function mount(root, params = {}) {
  const P = { title: 'The network keeps track', areas: ['Area A', 'Area B'], node: { kind: 'msc' }, db: { kind: 'vlr' }, recordTitle: 'Your phone', field: 'Area', ...params }, stages = P.stages ?? [{ t: 0, view: 'move', text: 'Your phone moves' }, { t: 2.5, view: 'update', text: 'It asks for an update' }, { t: 5, view: 'record', text: 'The record is updated' }, { t: 7.5, view: 'lookup', text: 'Next call: check the record' }];
  stages.forEach((s) => { if (!VIEWS.includes(s.view)) throw new Error(`unknown view "${s.view}"; use ${VIEWS.join(', ')}`); });
  const svg = stage(root, P.title), duration = P.duration ?? stages.at(-1).t + 3, first = (v) => stages.find((s) => s.view === v)?.t ?? Infinity;
  const tMove = first('move'), tUp = first('update'), tRec = first('record'), tLook = first('lookup'), done0 = tMove === Infinity, wrote0 = tRec === Infinity && done0;
  const AX = [310, 770], area = AX.map((x, i) => { const g = el('g', {}, svg), c = ['#38bdf8', '#2dd4bf'][i]; const r = el('rect', { x: x - 210, y: 425, width: 420, height: 400, rx: 60, fill: c, 'fill-opacity': 0.08, stroke: c, 'stroke-width': 5, 'stroke-dasharray': '18 14' }, g); words(g, x, 482, P.areas[i], fontFor(P.areas[i], 40, 360), { fill: c }); [-125, 0, 125].forEach((d) => icon(g, 'tower').setAttribute('transform', `translate(${x + d} ${d ? 565 : 585}) scale(0.78)`)); return r; });
  // links: new area -> node -> database
  const pathUp = [[770, 832], [770, 905], [300, 905], [300, 975]];
  const up = el('polyline', { points: pathUp.map((p) => p.join()).join(' '), fill: 'none', stroke: GREY, 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg); el('rect', { x: 398, y: 880, width: 274, height: 50, rx: 25, fill: BG, stroke: GREY, 'stroke-width': 4 }, svg); words(svg, 535, 915, 'radio network', 30, { fill: '#cbd5e1' });
  const wire = el('line', { x1: 402, y1: 1075, x2: 528, y2: 1075, stroke: GREY, 'stroke-width': 9, 'stroke-linecap': 'round' }, svg);
  icon(svg, P.node.kind).setAttribute('transform', 'translate(300 1075) scale(1.1)'); const nl = P.node.label ?? NAME[P.node.kind]; words(svg, 300, 1205, nl, fontFor(nl, 42, 330));
  // database with an open record card
  const card = el('rect', { x: 535, y: 985, width: 445, height: 180, rx: 26, fill: BODY, stroke: COLOR[P.db.kind], 'stroke-width': 6 }, svg); icon(svg, P.db.kind).setAttribute('transform', 'translate(620 1078) scale(0.85)'); const dl = P.db.label ?? NAME[P.db.kind]; words(svg, 757, 1205, dl, fontFor(dl, 42, 420));
  words(svg, 828, 1040, P.recordTitle, fontFor(P.recordTitle, 32, 280)); const rowBox = el('rect', { x: 700, y: 1066, width: 258, height: 74, rx: 14, fill: BG, stroke: GREY, 'stroke-width': 4 }, svg);
  const vals = P.areas.map((a) => { const s = a.toLowerCase().startsWith(P.field.toLowerCase()) ? a : `${P.field}: ${a}`; return words(svg, 829, 1115, s, fontFor(s, 38, 240)); });
  const phone = icon(svg, 'phone'), wave = [0, 1, 2].map(() => el('circle', { fill: 'none', stroke: GOLD, 'stroke-width': 6 }, svg)), msg = parcel(svg, 'packet'), write = parcel(svg, 'packet'), ask = parcel(svg, 'ask'), back = parcel(svg, 'ok'); svg.appendChild(phone);
  const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), along = (pts, f) => { const d = pts.slice(1).map((p, i) => len(pts[i], p)); let left = d.reduce((a, b) => a + b, 0) * f, i = 0; while (i < d.length - 1 && left > d[i]) left -= d[i++]; const u = Math.min(1, left / d[i]); return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; };
  const put = (e, [x, y], show) => { e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); e.setAttribute('opacity', show ? 1 : 0); }, say = strip(svg, stages), next = (t0) => stages.find((s) => s.t > t0)?.t ?? duration;
  function seek(t) {
    const mv = done0 ? 1 : ease((t - tMove - 0.3) / 1.5), px = lerp(AX[0], AX[1], mv), hop = Math.abs(Math.sin(mv * Math.PI * 4)) * 10; phone.setAttribute('transform', `translate(${px.toFixed(1)} ${(735 - hop).toFixed(1)}) scale(0.92)`);
    area[0].setAttribute('fill-opacity', lerp(0.2, 0.06, mv).toFixed(3)); area[1].setAttribute('fill-opacity', lerp(0.06, 0.2, mv).toFixed(3));
    const span = Math.min(1.6, next(tUp) - tUp - 0.3), u = clamp((t - tUp - 0.2) / span), upOn = t >= tUp && t < next(tUp); put(msg, along(pathUp, ease(u)), upOn); up.setAttribute('stroke', upOn ? GOLD : GREY);
    wave.forEach((w, i) => { const p = (((t - tUp) * 0.9 + i / 3) % 1 + 1) % 1; w.setAttribute('cx', px.toFixed(1)); w.setAttribute('cy', 735); w.setAttribute('r', (62 + p * 40).toFixed(1)); w.setAttribute('opacity', upOn ? ((1 - p) * 0.8).toFixed(3) : 0); });
    const w = clamp((t - tRec - 0.2) / 0.8), rec = t >= tRec && t < next(tRec), wrote = wrote0 ? 1 : ease((t - tRec - 1) / 0.35); put(write, [lerp(402, 528, ease(w)), 1075], rec && w < 1);
    vals[0].setAttribute('opacity', (1 - clamp(wrote * 2)).toFixed(3)); vals[1].setAttribute('opacity', clamp(wrote * 2 - 1).toFixed(3));
    const a = (t - tLook - 0.2) / 0.8, b = (t - tLook - 1.4) / 0.8, look = t >= tLook && t < next(tLook); put(ask, [lerp(402, 528, ease(a)), 1075], look && b < 0); put(back, [lerp(528, 402, ease(b)), 1075], look && b >= 0);
    const hot = (rec && w >= 1) || (look && a >= 1); rowBox.setAttribute('stroke', hot ? GOLD : GREY); rowBox.setAttribute('stroke-width', hot ? 7 : 4); wire.setAttribute('stroke', rec || look ? GOLD : GREY); say(t);
  }
  seek(0); return { seek, duration };
}
