// AUTHOR ONLY. usage: AUTHOR_APPROVAL=1 node tools/approve.mjs <episode dir> <script|storyboard|draft_render|final_video> [--revoke]
// Binds the approval to the current hash of the artifact. Agents must never run this (AGENTS.md).
import fs from 'node:fs'; import path from 'node:path'; import { hashJson } from './lib/hash.mjs'; import { validate } from './lib/validate.mjs'; import { readJson, writeJson } from './lib/run.mjs';
if (process.env.AUTHOR_APPROVAL !== '1') { console.error('Refusing: approvals are the author\'s decision. Set AUTHOR_APPROVAL=1 yourself after reviewing.'); process.exit(2); }
const dir = path.resolve(process.argv[2]), gate = process.argv[3]; const art = { script: 'script', storyboard: 'storyboard', draft_render: 'storyboard', final_video: 'storyboard' }[gate];
if (!art) { console.error('unknown gate'); process.exit(2); }
const gp = path.join(dir, 'gates.json'), g = readJson(gp);
if (process.argv.includes('--revoke')) g.gates[gate] = { status: 'pending' };
else g.gates[gate] = { status: 'approved', approved_hash: hashJson(readJson(path.join(dir, `${art}.json`))), approved_at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), by: 'author' };
const v = validate('gates', g); if (!v.ok) { console.error(v.errors.join('\n')); process.exit(1); }
writeJson(gp, g); console.log(`${gate}: ${g.gates[gate].status}`);
