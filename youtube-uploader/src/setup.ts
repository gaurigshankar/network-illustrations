import type { OAuth2Client } from 'google-auth-library';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { extname } from 'node:path';
import type { Entry } from './manifest.js';
import type { RecordState } from './state.js';

const api = 'https://www.googleapis.com/youtube/v3/';
type Request = <T>(options: Parameters<OAuth2Client['request']>[0]) => Promise<{ data: T }>;
export type Playlist = { id: string; snippet: { title: string; channelId: string } };
type Page<T> = { items?: T[]; nextPageToken?: string };

export async function listPlaylists(request: Request): Promise<Playlist[]> {
  const items: Playlist[] = [];
  let pageToken: string | undefined;
  do {
    const response: { data: Page<Playlist> } = await request<Page<Playlist>>({
      url: api + 'playlists', params: { part: 'snippet', mine: true, maxResults: 50, pageToken }, retry: false
    });
    items.push(...(response.data.items ?? []));
    pageToken = response.data.nextPageToken;
  } while (pageToken);
  return items;
}
export function resolvePlaylist(entry: Entry, lists: Playlist[]): Playlist | undefined {
  if (!entry.playlist) return;
  const desired = entry.playlist;
  const matches = lists.filter(p => desired.id ? p.id === desired.id : p.snippet.title === desired.title);
  if (matches.length !== 1) throw new Error(`Select an existing playlist ID for "${desired.title}" (${matches.length} matches). Create missing playlists manually in Studio.`);
  return matches[0];
}
export async function applySetup(request: Request, uploadRequest: Request, entry: Entry, record: RecordState,
  playlist: Playlist | undefined, persist: () => Promise<void>, expectedChannel?: string) {
  if (record.status !== 'completed' || !record.videoId) throw new Error('A completed upload is required.');
  const videoId = record.videoId;
  const result = await request<{ items?: { snippet: { channelId: string }; status: { privacyStatus: string }; processingDetails?: { processingStatus: string } }[] }>({
    url: api + 'videos', params: { id: videoId, part: 'snippet,status,processingDetails' }, retry: false
  });
  const video = result.data.items?.[0];
  if (!video || video.status.privacyStatus !== 'private') throw new Error('Video must exist and be private on the authorized channel.');
  if (expectedChannel && video.snippet.channelId !== expectedChannel) throw new Error('Video is on a different channel.');
  if (playlist && video.snippet.channelId !== playlist.snippet.channelId) throw new Error('Playlist and video belong to different channels.');
  if (playlist) {
    const existing = await request<Page<{ id: string }>>({
      url: api + 'playlistItems', params: { part: 'id', playlistId: playlist.id, videoId, maxResults: 50 }, retry: false
    });
    const item = existing.data.items?.[0] ?? (await request<{ id: string }>({
      url: api + 'playlistItems', method: 'POST', params: { part: 'snippet' }, retry: false,
      data: { snippet: { playlistId: playlist.id, resourceId: { kind: 'youtube#video', videoId } } }
    })).data;
    if (!item.id) throw new Error('Playlist response missing ID; recheck membership before retrying.');
    record.playlist = { id: playlist.id, itemId: item.id };
    await persist();
  }
  if (entry.thumbnailFile) {
    const data = await readFile(entry.thumbnailFile);
    const sha256 = createHash('sha256').update(data).digest('hex');
    if (record.thumbnail?.sha256 !== sha256) {
      if (video.processingDetails?.processingStatus !== 'succeeded') return false;
      await uploadRequest({
        url: 'https://www.googleapis.com/upload/youtube/v3/thumbnails/set',
        method: 'POST', params: { videoId, uploadType: 'media' },
        headers: { 'Content-Type': extname(entry.thumbnailFile).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg' },
        data, retry: false
      });
      record.thumbnail = { file: entry.thumbnailFile, sha256 };
      await persist();
    }
  }
  return true;
}
