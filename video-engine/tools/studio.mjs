// usage: npm run studio -- make <T064 | 3G-02-09> ... | status | review | note <T064> "text" | pack | sync-uploads
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import fs from 'node:fs'; import { root } from './lib/run.mjs'; import { NeedsAuthor } from './studio/ai.mjs';
const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'make' && args.length) {
  const { make } = await import('./studio/make.mjs'), { findTopic, setSeriesStatus } = await import('./studio/topics.mjs'); let bad = 0;
  for (const k of args) { try { const { topic, slug } = findTopic(k), r = await make(topic, { slug }); setSeriesStatus(topic.id, 'gates_pending', r.episode); } catch (e) { bad++; console.log(`[${k}] ${e instanceof NeedsAuthor ? 'NEEDS YOU' : 'STOPPED'}: ${e.message}`); } }
  console.log(`\n${args.length - bad} ready for review, ${bad} need attention.${bad ? ' Run the same command again to continue; finished steps are not repeated.' : ' Next: npm run studio -- review'}`); process.exitCode = bad ? 1 : 0;
} else if (cmd === 'status') (await import('./studio/status.mjs')).printStatus();
else if (cmd === 'review') (await import('./studio/review.mjs')).startReview();
else if (cmd === 'note' && args.length === 2) { (await import('./studio/make.mjs')).addNote(args[0], args[1]); console.log(`Saved. Run: npm run studio -- make ${args[0]}`); }
else if (cmd === 'pack') process.exitCode = spawnSync('node', [path.join(root, 'tools/upload-pack.mjs')], { cwd: root, stdio: 'inherit' }).status;
else if (cmd === 'sync-uploads') await (await import('./studio/sync-uploads.mjs')).syncUploads();
else { console.log(fs.readFileSync(import.meta.filename, 'utf8').split('\n')[0].slice(3)); process.exitCode = 2; }
