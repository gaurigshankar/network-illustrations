import type { OAuth2Client } from 'google-auth-library';
import type { Entry } from './manifest.js';
import type { RecordState } from './state.js';

type Request = <T>(options: Parameters<OAuth2Client['request']>[0]) => Promise<{ data: T }>;
const base = 'https://www.googleapis.com/youtube/v3/';
type Video = { id: string; snippet: { channelId: string }; status: { privacyStatus: string; madeForKids?: boolean } };
type Thread = { id: string; snippet: { topLevelComment: { id: string; snippet: { textOriginal?: string; authorChannelId?: { value: string } } } } };

export async function inspectComments(request: Request, entries: Entry[], records: Record<string, RecordState>) {
  const channels = await request<{items?: {id:string}[]}>({url:base+'channels',params:{part:'id',mine:true},retry:false});
  const channel = channels.data.items?.[0]?.id;
  if (!channel) throw new Error('Could not identify authorized channel.');
  const candidates: { entry: Entry; record: RecordState; channel: string; existing?: string; reason?: string }[] = [];
  const uploaded = entries.filter(e => e.ready && e.pinnedComment && records[e.id]?.status === 'completed' && records[e.id]?.videoId);
  for (let start=0; start<uploaded.length; start+=50) {
    const batch = uploaded.slice(start,start+50);
    const response = await request<{items?:Video[]}>({url:base+'videos',params:{part:'snippet,status',id:batch.map(e=>records[e.id].videoId).join(',')},retry:false});
    const videos = new Map(response.data.items?.map(v=>[v.id,v]));
    for (const entry of batch) {
      const record = records[entry.id], video = videos.get(record.videoId!);
      const candidate = { entry, record, channel } as typeof candidates[number];
      candidates.push(candidate);
      if (!video || video.snippet.channelId !== channel || video.status.privacyStatus !== 'public' || video.status.madeForKids) {
        candidate.reason = 'Video unavailable, nonpublic, different channel, or made for kids'; continue;
      }
      const expected = entry.pinnedComment!.trim().replace(/\r\n/g, '\n');
      if (record.comment?.text === expected && ['posted','existing'].includes(record.comment.status)) {
        candidate.existing = record.comment.id; candidate.reason = 'Recorded comment'; continue;
      }
      let conflicting = false;
      // Read all top-level comments, including held comments, to avoid duplicating a manual comment.
      for (const moderationStatus of ['published','heldForReview']) {
        let pageToken: string | undefined;
        do {
          const page: {data:{items?:Thread[];nextPageToken?:string}} = await request({
            url:base+'commentThreads',params:{part:'snippet',videoId:video.id,maxResults:100,textFormat:'plainText',order:'time',moderationStatus,pageToken},retry:false
          });
          const own = (page.data.items ?? []).filter(t=>t.snippet.topLevelComment.snippet.authorChannelId?.value===channel);
          const matching = own.find(t=>t.snippet.topLevelComment.snippet.textOriginal?.trim().replace(/\r\n/g, '\n') === expected);
          if (matching) {candidate.existing=matching.snippet.topLevelComment.id; candidate.reason='Matching channel comment';break;}
          if (own.length) conflicting = true;
          pageToken=page.data.nextPageToken;
        } while (pageToken);
        if (candidate.existing) break;
      }
      if (!candidate.existing && (conflicting || record.comment)) {
        candidate.reason = conflicting ? 'Different channel comment; manually review before posting' : 'Previous comment record requires manual review';
      }
    }
  }
  return candidates;
}

export async function postComment(request: Request, entry: Entry, record: RecordState, channel: string, persist: () => Promise<void>) {
  if (!entry.ready || !entry.pinnedComment || !record.videoId || record.status !== 'completed' || record.comment) throw new Error('Comment is not eligible.');
  record.comment={status:'uncertain'};
  await persist();
  const response = await request<Thread>({
    url:base+'commentThreads',method:'POST',params:{part:'snippet'},retry:false,
    data:{snippet:{channelId:channel,videoId:record.videoId,topLevelComment:{snippet:{textOriginal:entry.pinnedComment}}}}
  });
  const id=response.data.snippet?.topLevelComment?.id;
  if (!id) throw new Error('Comment response missing ID; review Studio.');
  record.comment={id,status:'posted',text:entry.pinnedComment.trim().replace(/\r\n/g, '\n')};
  await persist();
  return id;
}
