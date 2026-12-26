// Records an author decision in gates.json. Called only by tools/approve.mjs and the author's review page.
import fs from 'node:fs'; import path from 'node:path'; import { hashJson, sha256 } from './hash.mjs'; import { validate } from './validate.mjs'; import { readJson, writeJson, latestFinal, episodeRenderDir } from './run.mjs';
export const ART = { script: 'script', storyboard: 'storyboard', draft_render: 'storyboard', final_video: 'storyboard' };
const ORDER = ['script', 'storyboard', 'final_video'];
/** The exact video on disk that a final approval would cover. Throws if it is missing or not the file the manifest describes. */
export function finalVideo(dir) {
  const m = latestFinal(dir); if (!m) throw new Error('no final render recorded for this episode');
  const file = path.join(episodeRenderDir(dir, m.run_id), m.output.file); if (!fs.existsSync(file)) throw new Error('final video file is missing: ' + file);
  if (sha256(fs.readFileSync(file)) !== m.output.sha256) throw new Error('final video file does not match its render record');
  if (m.storyboard_hash !== hashJson(readJson(path.join(dir, 'storyboard.json')))) throw new Error('the video was rendered from an older storyboard');
  return { file, runId: m.run_id, sha: m.output.sha256, manifest: m };
}
export function recordDecision(dir, gate, { revoke = false } = {}) {
  if (!ART[gate]) throw new Error('unknown gate ' + gate); const gp = path.join(dir, 'gates.json'), g = readJson(gp);
  if (revoke) { const from = ORDER.indexOf(gate); for (const k of from < 0 ? [gate] : ORDER.slice(from)) g.gates[k] = { status: 'pending' }; }   // later gates rest on earlier ones
  else {
    const i = ORDER.indexOf(gate); if (i > 0 && g.gates[ORDER[i - 1]].status !== 'approved') throw new Error(`approve ${ORDER[i - 1]} first`);
    const x = { status: 'approved', approved_hash: hashJson(readJson(path.join(dir, `${ART[gate]}.json`))), approved_at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), by: 'author' };
    if (gate === 'final_video') { const v = finalVideo(dir); x.approved_run = v.runId; x.approved_video_sha256 = v.sha; }
    g.gates[gate] = x;
  }
  const v = validate('gates', g); if (!v.ok) throw new Error(v.errors.join('\n')); writeJson(gp, g); return g.gates[gate];
}
