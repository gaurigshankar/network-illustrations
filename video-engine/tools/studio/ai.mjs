// One AI call = one fresh, locked-down process. Answers are saved by the hash of their full input, so a stopped run resumes without paying twice.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { sha256 } from '../lib/hash.mjs'; import { root, readJson, writeJson } from '../lib/run.mjs';
const cfg = readJson(path.join(root, 'config/studio.json'));
export class NeedsAuthor extends Error {}
/** An AI account has run out of allowance. Nothing is wrong with the episode; later topics would hit the same wall, so the queue stops. */
export class OutOfAllowance extends Error {}
export const limitMessage = (t) => (/usage limit|rate.?limit|out of credits|hit your limit/i.test(t) ? (/try again at ([^.\n]+)/i.exec(t)?.[1] ?? 'later') : null);
/** The child never sees the approval flag or any API key held by this shell. */
export const childEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'AUTHOR_APPROVAL' && !/^YOUTUBE_|^GOOGLE_|^META_|^INSTAGRAM_/.test(k)));
function run(cmd, args, { input, cwd, timeoutMs }) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, args, { cwd, env: childEnv(), stdio: ['pipe', 'pipe', 'pipe'] }); let out = '', err = '', late = false; const t = setTimeout(() => { late = true; p.kill('SIGTERM'); }, timeoutMs);
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err = (err + d).slice(-20000); }); p.stdin.on('error', () => {}); p.on('error', (e) => { clearTimeout(t); rej(e); });
    p.on('close', (code) => { clearTimeout(t); late ? rej(new Error(`${cmd} timed out after ${timeoutMs / 60000} min`)) : res({ code, out, err }); }); p.stdin.end(input);
  });
}
async function cached(work, step, key, fn) {
  const f = path.join(work, 'calls', `${step}-${sha256(key).slice(7, 23)}.json`); if (fs.existsSync(f)) return readJson(f).result;
  const t0 = Date.now(), { result, usage } = await fn(); fs.mkdirSync(path.dirname(f), { recursive: true }); writeJson(f, { step, usage, result });
  fs.appendFileSync(path.join(work, 'usage.jsonl'), JSON.stringify({ at: new Date().toISOString(), step, seconds: Math.round((Date.now() - t0) / 1000), ...usage }) + '\n'); return result;
}
/** Claude step. tools: 'none' | 'research' | 'images'. cwd is an otherwise empty folder: reads outside it are refused. */
export const claude = (work, step, { system, prompt, schema, tools = 'none', images = [] }) => cached(work, step, JSON.stringify([cfg.models[step].model, system, prompt, schema, images.map((i) => sha256(fs.readFileSync(i)))]), async () => {
  const cwd = path.join(work, 'sandbox', step); fs.rmSync(cwd, { recursive: true, force: true }); fs.mkdirSync(cwd, { recursive: true }); for (const i of images) fs.copyFileSync(i, path.join(cwd, path.basename(i)));
  const T = { none: ['', []], images: ['Read', []], research: ['WebSearch,WebFetch,Bash', ['WebSearch', 'WebFetch', `Bash(node ${root}/tools/source-text.mjs *)`]] }[tools];
  const args = ['-p', '--model', cfg.models[step].model, '--setting-sources', '', '--strict-mcp-config', '--no-session-persistence', '--permission-mode', 'dontAsk', '--max-budget-usd', String(cfg.models[step].max_usd), '--output-format', 'json', '--json-schema', JSON.stringify(schema), '--system-prompt', system, '--tools', T[0], ...(T[1].length ? ['--allowedTools', ...T[1]] : [])];
  const r = await run('claude', args, { input: prompt, cwd, timeoutMs: 15 * 60000 }); let j; try { j = JSON.parse(r.out); } catch { throw new Error(`${step}: claude gave no result (${(r.err || r.out).slice(-300)})`); }
  const lim = j.is_error && limitMessage(String(j.result ?? '')); if (lim) throw new OutOfAllowance(`Claude has reached its usage limit; try again ${lim}. Finished steps are saved.`);
  if (j.is_error || !j.structured_output) throw new Error(`${step}: ${j.subtype ?? 'failed'} ${String(j.result ?? '').slice(0, 300)}`);
  return { result: j.structured_output, usage: { model: Object.keys(j.modelUsage ?? {}).join('+'), usd: +(j.total_cost_usd ?? 0).toFixed(4), out_tokens: j.usage?.output_tokens } };
});
/** Independent checker: Codex with live web search and no shell, started in an empty folder. */
export const codex = (work, step, { prompt, schema }) => cached(work, step, JSON.stringify([prompt, schema]), async () => {
  const cwd = path.join(work, 'sandbox', step), io = path.join(work, 'codex'); for (const d of [cwd, io]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); } writeJson(`${io}/schema.json`, schema);
  const r = await run('codex', ['--search', 'exec', '-C', cwd, '--skip-git-repo-check', '-s', 'read-only', '--disable', 'shell_tool', '--disable', 'unified_exec', '-c', `model_reasoning_effort="${cfg.factcheck.effort}"`, '--output-schema', `${io}/schema.json`, '-o', `${io}/out.json`, '-'], { input: prompt, cwd, timeoutMs: cfg.factcheck.timeout_min * 60000 });
  const lim = r.code !== 0 && limitMessage(r.err + r.out); if (lim) throw new OutOfAllowance(`Codex has reached its usage limit; it can be used again at ${lim}. Finished steps are saved.`);
  if (r.code !== 0 || !fs.existsSync(`${io}/out.json`)) throw new Error(`${step}: codex failed (${r.err.slice(-300)})`);
  return { result: readJson(`${io}/out.json`), usage: { model: 'codex', tokens: Number(/tokens used\s+([\d,]+)/.exec(r.err + r.out)?.[1]?.replace(/,/g, '') ?? 0) } };
});
