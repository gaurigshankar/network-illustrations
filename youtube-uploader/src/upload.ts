import type { OAuth2Client } from 'google-auth-library';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import type { Entry } from './manifest.js';
import { UploadFailure } from './state.js';

type Response = { status: number; headers: { get(name: string): string | null }; data: unknown };
type Request = (options: Parameters<OAuth2Client['request']>[0]) => Promise<Response>;
const endpoint = 'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status';

function temporary(code: number) { return [408, 500, 502, 503, 504].includes(code); }
function reason(response: Response) {
  const body = response.data as { error?: { errors?: { reason?: string }[] } };
  const value = body?.error?.errors?.[0]?.reason;
  return value && /^[a-zA-Z0-9_]+$/.test(value) ? value : 'unknown';
}
function limited(response: Response) {
  return response.status === 429 || ['quotaExceeded','dailyLimitExceeded','uploadLimitExceeded','rateLimitExceeded','userRateLimitExceeded'].includes(reason(response));
}
export function metadata(e: Entry) {
  return { snippet: { title: e.title, description: e.description, tags: e.tags, categoryId: e.categoryId },
    status: { privacyStatus: 'private', selfDeclaredMadeForKids: e.madeForKids,
      ...(typeof e.containsSyntheticMedia === 'boolean' ? { containsSyntheticMedia: e.containsSyntheticMedia } : {}) } };
}
export async function uploadVideo(request: Request, e: Entry): Promise<string> {
  const size = (await stat(e.file)).size;
  if (e.privacyStatus !== 'private' || typeof e.madeForKids !== 'boolean') throw new UploadFailure('Invalid privacy or audience.', false);
  const send: Request = options => request({ ...options, retry: false, validateStatus: () => true, timeout: 120000 });
  let init: Response;
  try {
    init = await send({ url: endpoint, method: 'POST', data: metadata(e),
      headers: { 'Content-Type': 'application/json', 'X-Upload-Content-Length': String(size), 'X-Upload-Content-Type': 'application/octet-stream' } });
  } catch { throw new UploadFailure('Could not initiate session; check authentication/network before resetting.', false); }
  if (init.status < 200 || init.status >= 300) throw new UploadFailure(`Session rejected: HTTP ${init.status} (${reason(init)})`, false);
  const location = init.headers.get('location');
  if (!location || !/^https:\/\/([a-z0-9-]+\.)*(googleapis\.com|youtube\.com)\//i.test(location))
    throw new UploadFailure('Missing or unexpected resumable session URL.', false);

  let offset = 0, probe = false, retries = 0;
  while (true) {
    let response: Response | undefined;
    try {
      response = await send({ url: location, method: 'PUT',
        headers: { 'Content-Length': String(probe ? 0 : size - offset),
          'Content-Range': probe ? `bytes */${size}` : `bytes ${offset}-${size - 1}/${size}`,
          'Content-Type': 'application/octet-stream' },
        data: probe ? Buffer.alloc(0) : createReadStream(e.file, { start: offset, end: size - 1 }) });
    } catch (error) {
      const failure = error as { response?: { status?: number }; code?: string };
      const status = failure.response?.status;
      if (status && !temporary(status)) throw new UploadFailure(`Upload stopped: HTTP ${status}; check authorization, quota or permissions and review Studio.`, true);
      // Probe the same session after a transport failure.
    }
    if (response && [200, 201].includes(response.status)) {
      const result = response.data as { id?: string; status?: { privacyStatus?: string } };
      if (result?.id && /^[\w-]{11}$/.test(result.id) && result.status?.privacyStatus === 'private') return result.id;
      throw new UploadFailure('Upload response lacked a private video ID; review Studio.', true);
    }
    if (response && limited(response)) throw new UploadFailure(`Upload stopped: HTTP ${response.status} (${reason(response)})`, true);
    if (response?.status === 308) {
      const range = response.headers.get('range');
      const match = range?.match(/^bytes=0-(\d+)$/);
      const next = match ? Number(match[1]) + 1 : 0;
      if ((range && !match) || next < offset || next >= size) throw new UploadFailure('Unexpected session range; review Studio.', true);
      if (next > offset) retries = 0;
      else if (++retries > 3) throw new UploadFailure('Session made no progress; review Studio.', true);
      offset = next;
      probe = false;
    } else if (!response || temporary(response.status)) {
      if (++retries > 3) throw new UploadFailure('Temporary upload errors exhausted retries; review Studio.', true);
      probe = true;
    } else {
      throw new UploadFailure(`Upload stopped: HTTP ${response.status} (${reason(response)}); review Studio.`, true);
    }
    const retryAfter = response?.headers.get('retry-after');
    const seconds = retryAfter ? Number(retryAfter) : 0;
    const wait = Math.max(1000 * 2 ** Math.min(retries, 3), Number.isFinite(seconds) ? seconds * 1000 : 0);
    if (wait > 60000) throw new UploadFailure('Server requested a long pause; review Studio before resuming.', true);
    await new Promise(r => setTimeout(r, wait));
  }
}
