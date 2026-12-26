// usage: node tools/voice.mjs <episode dir> [--run <run-id>]
// script.json -> per-beat TTS (cached) -> words.json (schema-valid, in episode) + voice.wav, captions.ass (in renders/<ep>/<run>/)
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
import { hashJson, sha256 } from './lib/hash.mjs'; import { validate } from './lib/validate.mjs';
import { root, newRunId, readJson, writeJson, episodeRenderDir, ffmpegPath } from './lib/run.mjs';
export function runVoice(episodeDir, runId = newRunId()) {
  const script = readJson(path.join(episodeDir, 'script.json')), cfgP = path.join(root, 'config/voice.json');
  const v = validate('script', script); if (!v.ok) throw new Error('script invalid: ' + v.errors.join('; '));
  const out = episodeRenderDir(episodeDir, runId), cache = path.join(root, 'renders/_cache/voice'); fs.mkdirSync(out, { recursive: true });
  const t0 = Date.now();
  const r = spawnSync(path.join(root, 'tools/voice/.venv/bin/python'), [path.join(root, 'tools/voice/synth.py'), path.join(episodeDir, 'script.json'), cfgP, path.join(root, 'config/lexicon.json'), out, cache, ffmpegPath()], { stdio: ['ignore', 'inherit', 'inherit'] });
  if (r.status !== 0) throw new Error('synth.py failed');
  const raw = readJson(path.join(out, 'words.raw.json')), report = readJson(path.join(out, 'voice-report.json'));
  const words = { schema_version: 1, topic_id: script.topic_id, inputs_hash: hashJson(script), voice_config_hash: hashJson({ cfg: readJson(cfgP), lex: readJson(path.join(root, 'config/lexicon.json')) }), method: raw.method, beats: raw.beats };
  const wv = validate('words', words); if (!wv.ok) throw new Error('words invalid: ' + wv.errors.join('; '));
  writeJson(path.join(episodeDir, 'words.json'), words);
  const audioHash = sha256(fs.readFileSync(path.join(out, 'voice.wav')));
  return { runId, out, report: { ...report, wall_s: +((Date.now() - t0) / 1000).toFixed(1) }, audioHash, wordsHash: hashJson(words) };
}
if (process.argv[1]?.endsWith('voice.mjs')) {
  const i = process.argv.indexOf('--run'); const res = runVoice(path.resolve(process.argv[2]), i > 0 ? process.argv[i + 1] : undefined);
  console.log(JSON.stringify(res, null, 1));
}
