import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';

export async function readEnv(root: string) {
  return parseEnv(await readFile(resolve(root, '.env'), 'utf8'));
}

export function requiredEnv(env: Record<string, string | undefined>, key: string) {
  const value = env[key]?.trim();
  if (!value) throw new Error('Configure ' + key + ' in .env.');
  return value;
}
