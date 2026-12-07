// usage: node tools/check-citations.mjs <episode dir> [--offline]
import path from 'node:path'; import { checkCitations } from './lib/citations.mjs'; import { readJson } from './lib/run.mjs';
const r = await checkCitations(readJson(path.join(path.resolve(process.argv[2]), 'research.json')), { offline: process.argv.includes('--offline') });
for (const x of r) console.log(`${x.result === 'verified' ? 'PASS' : 'FAIL'}  ${x.id}  ${x.result}  ${x.detail}`);
process.exit(r.every((x) => x.result === 'verified') ? 0 : 1);
