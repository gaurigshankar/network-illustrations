import { mkdir, readFile, rename, open, unlink } from 'node:fs/promises';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { Entry } from './manifest.js';

export interface RecordState {
  file: string;
  channelId?: string;
  status: 'uploading' | 'completed' | 'failed' | 'uncertain';
  videoId?: string;
  error?: string;
  playlist?: { id: string; itemId: string };
  thumbnail?: { file: string; sha256: string };
  setupError?: string;
  comment?: { id?: string; status: 'posted' | 'existing' | 'uncertain' | 'conflict'; text?: string };
}
export type State = Record<string, RecordState>;
export async function save(path: string, data: unknown) {
  await mkdir(dirname(path), { recursive: true, mode: 0o700 });
  const temp = path + '.' + randomUUID();
  const handle = await open(temp, 'wx', 0o600);
  try {
    try {
      await handle.writeFile(JSON.stringify(data, null, 2) + '\n');
      await handle.sync();
    } finally { await handle.close(); }
    await rename(temp, path);
    const directory = await open(dirname(path), 'r');
    try { await directory.sync(); }
    finally { await directory.close(); }
  } catch (error) {
    await unlink(temp).catch(() => {});
    throw error;
  }
}
export async function load(path: string): Promise<State> {
  try {
    const state = JSON.parse(await readFile(path, 'utf8')) as State;
    if (!state || typeof state !== 'object' || Array.isArray(state)) throw new Error('Invalid local state');
    for (const r of Object.values(state)) {
      if (!r || typeof r.file !== 'string' || !['uploading','completed','failed','uncertain'].includes(r.status)) throw new Error('Invalid local state record');
      if (r.status === 'uploading') { r.status = 'uncertain'; r.error = 'Interrupted upload; review YouTube Studio.'; }
    }
    return Object.assign(Object.create(null), state);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return Object.create(null);
    throw e;
  }
}
export function eligible(entries: Entry[], state: State) {
  return entries.filter(e => e.ready && !state[e.id]);
}
export class UploadFailure extends Error {
  constructor(message: string, public uncertain: boolean) { super(message); }
}
export async function runBatch(entries: Entry[], state: State, persist: () => Promise<void>,
  upload: (entry: Entry) => Promise<string>, stopped: () => boolean, delay: number, channelId?: string) {
  for (const e of eligible(entries, state)) {
    if (stopped()) break;
    state[e.id] = { file: e.file, channelId, status: 'uploading' };
    await persist();
    let id: string;
    try { id = await upload(e); }
    catch (error) {
      const failure = error instanceof UploadFailure ? error : new UploadFailure('Unexpected upload error; review Studio.', true);
      state[e.id] = { file: e.file, channelId, status: failure.uncertain ? 'uncertain' : 'failed', error: failure.message };
      await persist();
      throw failure;
    }
    state[e.id] = { file: e.file, channelId, status: 'completed', videoId: id };
    await persist();
    console.log(`Completed ${e.id}: https://studio.youtube.com/video/${id}/edit`);
    for (let remaining = delay; remaining > 0 && !stopped(); remaining -= 1000)
      await new Promise(r => setTimeout(r, Math.min(remaining, 1000)));
  }
}
