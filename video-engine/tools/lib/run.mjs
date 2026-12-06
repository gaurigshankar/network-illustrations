import crypto from 'node:crypto'; import path from 'node:path'; import fs from 'node:fs';
export const root = path.resolve(import.meta.dirname, '../..');
export const newRunId = () => new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '') + '-' + crypto.randomBytes(3).toString('hex');
export const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
export const writeJson = (p, o) => fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
export const episodeRenderDir = (episodeDir, runId) => path.join(root, 'renders', path.basename(episodeDir), runId);
export const ffmpegPath = () => path.join(root, 'node_modules/ffmpeg-static/ffmpeg');
