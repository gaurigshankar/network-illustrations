// usage: node tools/edge-check.mjs <final.mp4> [margin=70]   (exit 1 on fail; same check runs inside tools/check-episode.mjs)
import { edgeMargin } from './lib/edge-margin.mjs';
const [,, file, m = '70'] = process.argv; const r = edgeMargin(file, +m);
console.log(`${r.ok ? 'PASS' : 'FAIL'} edge_margin ${r.detail}`); process.exit(r.ok ? 0 : 1);
