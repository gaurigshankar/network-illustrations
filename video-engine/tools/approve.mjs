// AUTHOR ONLY. usage: AUTHOR_APPROVAL=1 node tools/approve.mjs <episode dir> <script|storyboard|draft_render|final_video> [--revoke]
// Binds the approval to the current hash of the artifact; final_video is also bound to the MP4 file itself. Agents must never run this (AGENTS.md).
import path from 'node:path'; import { recordDecision } from './lib/gates.mjs';
if (process.env.AUTHOR_APPROVAL !== '1') { console.error('Refusing: approvals are the author\'s decision. Set AUTHOR_APPROVAL=1 yourself after reviewing.'); process.exit(2); }
const gate = process.argv[3];
try { console.log(`${gate}: ${recordDecision(path.resolve(process.argv[2]), gate, { revoke: process.argv.includes('--revoke') }).status}`); } catch (e) { console.error(e.message); process.exit(1); }
