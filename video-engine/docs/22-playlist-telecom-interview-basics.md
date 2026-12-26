# Playlist: Telecom engineering basics for an interview (12 parts)

Date: 2026-12-07. Machine-readable manifest: `data/playlists/telecom-interview-basics.json`. Source article: `docs/19-telecom-interview-basics-article.md` (written by an Opus subagent, reviewed by Codex in `docs/20-telecom-expert-review-article.md`, fixes applied). The five new episodes were reviewed by Codex on the draft (`docs/21-telecom-expert-review-playlist-episodes.md`).

## How the playlist is built

- The article is one story: a request from a phone, through the cell site, backhaul and core, to a website, then how to troubleshoot and how to answer. Each part maps to one or two ~30 s videos.
- 16 of the 21 main videos already existed and were approved by the author; 5 are new (T046 roadmap, T025 next hop, T050 latency, T051 method, T030 ping).
- Continuity without re-cutting approved videos (any script edit would reset their gates): playlist order, part numbers in titles, a pinned comment per video built from the manifest field `continuity` (previous and next video), and the playlist description. The new videos also carry the part number on screen (for example 5/12).
- Bonus videos T007 and T009 are optional and sit outside the 12 parts.
- T011 (interview challenge) needs author insight, so the method video is the new topic T051 (added to `data/topic-candidates.json`).

## Order

| # | Part | Episode | Origin | Title | Status |
|---|---|---|---|---|---|
| 1 | 1 | T046 | new for this playlist | What happens when a phone opens a website? (1/12) | drafted, gates pending |
| 2 | 2 | T005 | existing episode | Why is the radio at the top of a cell tower? | approved |
| 3 | 2 | T004 | existing episode | What do the lights on a radio unit really mean? | approved |
| 4 | 3 | T006 | existing episode | Why does a cell tower have three antennas? | approved |
| 5 | 4 | T002 | existing episode | What happens to a packet from your phone at the cell site? | approved |
| 6 | 4 | T038 | existing episode | Fiber or wireless backhaul: how to choose | approved |
| 7 | 4 (bonus) | T007 | existing episode | After the cell tower: how a packet reaches a website | approved |
| 8 | 5 | T024 | existing episode | How does a packet find the next device? ARP explained | approved |
| 9 | 5 | T025 | new for this playlist | How a router picks the next hop (5/12) | drafted, gates pending |
| 10 | 6 | T023 | existing episode | How your phone and laptop share one public address | approved |
| 11 | 6 | T008 | existing episode | Why does TCP need three messages, not two? | approved |
| 12 | 7 | T022 | existing episode | DHCPv4 vs LTE attach: not the same thing | approved |
| 13 | 7 | T026 | existing episode | Where does mobile data exit the network? The PDN gateway | approved |
| 14 | 8 | T031 | existing episode | gNodeB vs eNodeB: what actually changes | approved |
| 15 | 8 | T032 | existing episode | Non-standalone 5G can keep the LTE core: how EN-DC works | approved |
| 16 | 9 | T034 | existing episode | How does your phone pick a cell tower? | approved |
| 17 | 9 | T035 | existing episode | LTE X2 handover: who talks to whom | approved |
| 18 | 10 | T033 | existing episode | What a 5G network slice is, in one picture | approved |
| 19 | 11 | T012 | existing episode | Bandwidth vs latency: why a faster plan can feel the same | approved |
| 20 | 11 | T050 | new for this playlist | Latency combines several delays (11/12) | drafted, gates pending |
| 21 | 12 | T051 | new for this playlist | A user cannot reach a website: your method (12a/12) | drafted, gates pending |
| 22 | 12 | T030 | new for this playlist | Ping failed: is the server down? (12b/12) | drafted, gates pending |
| 23 | bonus (bonus) | T009 | existing episode | What happens in the seconds after you tap a link? | approved |

## Playlist description (for YouTube)

A 12-part series that follows one request from a phone, through the cell site, backhaul and core, to a website, then covers how to troubleshoot and how to answer in an interview. Each video is about 30 seconds. Watch in order; the playlist order and part numbers carry the story.

Simplified for learners; telecom engineers, please correct us. Narration is synthetic (text-to-speech).

Hop by Bit: networking and telecom, one hop at a time.

## Gaps and risks

- Existing approved videos carry no on-screen part number; the order is carried by the playlist and the pinned comment. Re-cutting them to add a part badge would reset their gates and needs the author to decide.
- Every telecom claim rests on Wikipedia, ShareTechnote, MDN, vendor pages or the author explainer. None quotes 3GPP or ITU text. A human telecom or 3GPP check is advised before upload.
- The five new videos run 24 to 28 s; T050 and T030 are just under the 25 s lower target.
- The five new episodes have gates pending: the author must approve script, storyboard and final_video for each. Nothing was approved or uploaded by the agent.
