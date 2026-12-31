import { createHash } from 'node:crypto';
import { readdir, readFile, realpath, stat } from 'node:fs/promises';
import { basename, dirname, extname, join } from 'node:path';
import { spawnSync } from 'node:child_process';

const extensions = new Set(['.mp4', '.mov', '.mkv', '.webm', '.avi', '.m4v', '.mpeg', '.mpg', '.wmv', '.3gp']);
export interface Entry {
  id: string;
  file: string;
  title: string;
  description: string;
  tags?: string[];
  categoryId?: string;
  madeForKids: boolean | null;
  containsSyntheticMedia?: boolean | null;
  privacyStatus: 'private';
  ready: boolean;
  playlist?: { title: string; id?: string; order?: number };
  thumbnailFile?: string;
  pinnedComment?: string;
  instagram?: { file?: string; caption: string; ready: boolean; shareToFeed: boolean; isAiGenerated?: boolean | null };
}
export interface Manifest { version: 1; entries: Entry[] }

export async function scan(directory: string, pack = false): Promise<Manifest> {
  const entries: Entry[] = [];
  const playlistMap = new Map<string, NonNullable<Entry['playlist']>>();
  if (pack) {
    let ancestor = await realpath(directory);
    let playlistDir = '';
    while (true) {
      const candidate = join(ancestor, 'data/playlists');
      if (await stat(candidate).then(s => s.isDirectory()).catch(() => false)) { playlistDir = candidate; break; }
      const parent = dirname(ancestor);
      if (parent === ancestor) throw new Error('Cannot find data/playlists in an upload pack ancestor');
      ancestor = parent;
    }
    for (const name of await readdir(playlistDir)) {
      if (!name.endsWith('.json')) continue;
      const definition = JSON.parse(await readFile(join(playlistDir, name), 'utf8')) as {
        title: string; videos: { id: string; position: number }[];
      };
      for (const video of definition.videos) {
        if (playlistMap.has(video.id)) throw new Error('Episode belongs to multiple playlist definitions; review ' + video.id);
        playlistMap.set(video.id, { title: definition.title, order: video.position });
      }
    }
  }
  async function walk(folder: string) {
    const files = await readdir(folder, { withFileTypes: true });
    for (const item of files.sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(folder, item.name);
      if (item.isDirectory()) await walk(path);
      else if (item.isFile() && extensions.has(extname(path).toLowerCase())) {
        const file = await realpath(path);
        const entry: Entry = {
          id: createHash('sha256').update(file).digest('hex').slice(0, 24),
          file, title: basename(file, extname(file)), description: '',
          tags: [], madeForKids: null, containsSyntheticMedia: null, privacyStatus: 'private', ready: false
        };
        if (pack) {
          entry.title = (await readFile(join(dirname(file), 'title.txt'), 'utf8')).trim();
          entry.description = (await readFile(join(dirname(file), 'description.txt'), 'utf8')).trim();
          entry.pinnedComment = (await readFile(join(dirname(file), 'pinned.txt'), 'utf8')).trim();
          // The supplied Hop by Bit index explicitly specifies these settings.
          entry.madeForKids = false;
          entry.containsSyntheticMedia = true;
          entry.instagram = { caption: (await readFile(join(dirname(file), 'instagram.txt'), 'utf8')).trim(), ready: false, shareToFeed: true, isAiGenerated: null };
          const episode = basename(file, extname(file));
          entry.playlist = playlistMap.get(episode);
          const cover = join(dirname(file), episode + '-cover.png');
          if (await stat(cover).then(s => s.isFile()).catch(() => false)) entry.thumbnailFile = cover;
        }
        entries.push(entry);
      }
    }
  }
  await walk(await realpath(directory));
  if (!entries.length) throw new Error('No supported video files found.');
  return { version: 1, entries };
}

export async function validate(input: unknown, probe = false, media: 'all' | 'thumbnail' | 'none' = 'all') {
  const errors: string[] = [], warnings: string[] = [], info: string[] = [];
  const manifest = input as Manifest;
  if (!manifest || manifest.version !== 1 || !Array.isArray(manifest.entries) || !manifest.entries.length)
    return { errors: ['Expected version 1 and a nonempty entries array.'], warnings, info };
  const ids = new Set<string>(), paths = new Set<string>();
  const hasProbe = probe && spawnSync('ffprobe', ['-version']).status === 0;
  if (probe && !hasProbe) warnings.push('ffprobe unavailable. Install with sudo apt install ffmpeg (Debian/Ubuntu).');
  for (const e of manifest.entries) {
    if (!e || typeof e !== 'object') { errors.push('Invalid entry'); continue; }
    const fail = (message: string) => errors.push(`${e.id ?? '?'}: ${message}`);
    const allowed = ['id','file','title','description','tags','categoryId','madeForKids','containsSyntheticMedia','privacyStatus','ready','playlist','thumbnailFile','instagram','pinnedComment'];
    if (Object.keys(e).some(k => !allowed.includes(k))) fail('Unknown field (scheduling is unsupported).');
    if (typeof e.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(e.id) || ids.has(e.id)) fail('Invalid or duplicate ID');
    ids.add(e.id);
    if (typeof e.title !== 'string' || !e.title.trim() || [...e.title].length > 100 || /[<>]/.test(e.title)) fail('Title must be 1–100 characters, without < or >');
    if (typeof e.description !== 'string' || Buffer.byteLength(e.description) > 5000 || /[<>]/.test(e.description)) fail('Description must be at most 5000 UTF-8 bytes, without < or >');
    if (e.tags !== undefined && (!Array.isArray(e.tags) || e.tags.some(t => typeof t !== 'string' || !t.trim()) || e.tags.map(t => t.includes(' ') ? `"${t}"` : t).join(',').length > 500)) fail('Invalid tags or over 500 characters');
    if (e.categoryId !== undefined && (typeof e.categoryId !== 'string' || !/^\d+$/.test(e.categoryId))) fail('Category ID must be a numeric string');
    if (typeof e.ready !== 'boolean') fail('ready must be boolean');
    if (typeof e.madeForKids !== 'boolean') fail('Explicitly choose madeForKids true or false');
    if (e.containsSyntheticMedia !== undefined && e.containsSyntheticMedia !== null && typeof e.containsSyntheticMedia !== 'boolean') fail('Invalid synthetic media setting');
    if (e.containsSyntheticMedia == null) warnings.push(`${e.id}: review altered/synthetic disclosure before upload`);
    if (e.pinnedComment !== undefined && (typeof e.pinnedComment !== 'string' || !e.pinnedComment.trim() || [...e.pinnedComment.trim()].length > 10000)) fail('Pinned comment must be nonempty text');
    if (e.playlist !== undefined) {
      if (!e.playlist || typeof e.playlist.title !== 'string' || !e.playlist.title.trim() ||
          (e.playlist.id !== undefined && (typeof e.playlist.id !== 'string' || !/^[\w-]+$/.test(e.playlist.id))) ||
          (e.playlist.order !== undefined && (!Number.isInteger(e.playlist.order) || e.playlist.order < 1))) fail('Invalid playlist title, ID or order');
    }
    if (e.thumbnailFile !== undefined) {
      try {
        if (typeof e.thumbnailFile !== 'string' || !['.png','.jpg','.jpeg'].includes(extname(e.thumbnailFile).toLowerCase())) throw new Error();
        if (media !== 'none') {
          const image = await stat(e.thumbnailFile);
          if (!image.isFile() || image.size < 4 || image.size > 50 * 1024 ** 2) throw new Error();
        }
      } catch { fail('Thumbnail must be a local PNG/JPEG between 4 bytes and 50 MiB'); }
    }
    if (e.privacyStatus !== 'private') fail('Privacy must be private');
    try {
      if (typeof e.file !== 'string' || !extensions.has(extname(e.file).toLowerCase())) throw new Error();
      if (media !== 'all') continue;
      const canonical = await realpath(e.file);
      if (paths.has(canonical)) fail('Duplicate local video path');
      paths.add(canonical);
      const s = await stat(canonical);
      if (!s.isFile() || s.size <= 0 || s.size > 256 * 1024 ** 3) throw new Error();
      if (hasProbe) {
        const result = spawnSync('ffprobe', ['-v','error','-select_streams','v:0','-show_entries','stream=width,height,sample_aspect_ratio:stream_side_data=rotation:stream_tags=rotate:format=duration','-of','json',canonical], { encoding: 'utf8', timeout: 15000 });
        try {
          const p = JSON.parse(result.stdout);
          const v = p.streams[0], duration = Number(p.format.duration);
          let width = v.width, height = v.height;
          const rotation = Number(v.side_data_list?.[0]?.rotation ?? v.tags?.rotate ?? 0);
          const [a,b] = String(v.sample_aspect_ratio ?? '1:1').split(':').map(Number);
          if (a > 0 && b > 0) width *= a / b;
          if (Math.abs(rotation % 180) === 90) [width, height] = [height, width];
          info.push(`${e.id}: ${duration}s, ${v.width}×${v.height}, rotation ${rotation}`);
          if (!Number.isFinite(duration) || duration > 180 || width > height) warnings.push(`${e.id}: may not qualify as a Short`);
        } catch { warnings.push(`${e.id}: ffprobe could not inspect video`); }
      }
    } catch { fail('Missing, empty, oversized or unsupported video file'); }
  }
  return { errors, warnings, info };
}
