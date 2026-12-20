# Upload strategy and data gaps (Opus architect review, 2026-12-20)

Status: PROPOSAL, awaiting author decision. Nothing published. Written by the Opus architect agent; the two factual corrections in it (raw file name, `videoDuration=short` is under 4 minutes) were verified and applied to docs/25. Demand claims marked "not measured" are judgement.

## Principle
Upload order and playlist order are separate. Build the YouTube playlist in part order (1/12 to 12/12) from day one and slot each video in as it goes live. Upload by search demand, because the Shorts feed ignores playlists and a new channel's first uploads are its test.

## Continuity (author tasks in Studio)
- Pinned comment at upload: "Part N of 12: <playlist link>". Weekly sweep: add the previous/next lines from the manifest once both neighbours are live.
- Manifest bug to fix: `continuity` strings say "of 21" and skip the bonus videos (T024 says 7 but sits at playlist position 8). Fix or drop "position X of 21".
- Drop "(5/12)" / "(12b/12)" from YouTube titles; the on-screen badge stays.

## Proposed upload order
| # | Ep | Reason |
|---|---|---|
| Wave 1 (daily) | | |
| 1 | T023 NAT | Strongest measured Shorts demand (42k, 29k, 29k); PowerCert long-form 2.1M |
| 2 | T024 ARP | Shorts 15k and 10k; long-form 1.2M |
| 3 | T046 Roadmap (1/12) | Playlist anchor; "type a URL" question (not measured) |
| 4 | T030 Ping failed | Traceroute Shorts 36k, 31k |
| 5 | T032 NSA / EN-DC | NSA/SA Short 36k on a 25k-subscriber channel |
| 6 | T008 TCP handshake | Classic interview question (not measured) |
| 7 | T031 gNB vs eNB | 5G neighbour to T032 (not measured) |
| Wave 2 (every other day) | | |
| 8-13 | T025, T012, T022, T051, T050, T006 | Consumer questions and pairs with live videos |
| Wave 3 | | |
| 14-19 | T005, T002, T038, T026, T034, T004 | Cell-site and specialist |
| Wave 4 | | |
| 20-23 | T035, T033, T007, T009 | Deep (handover median 39 views, slicing 851) and optional |

Cadence: daily for wave 1, then every other day, about 5.5 weeks. Waves 2-4 are provisional; reorder after day 14 using our own Studio numbers.

## Titles (typed in Studio; interview angle in description line 1, playlist title, pinned comment, hashtag)
- T023: What is NAT? How your phone and laptop share one public address
- T024: What is ARP? How a packet finds the next device
- T046: What happens when you open a website on your phone?
- T030: Ping failed: is the server really down?
- T032: What is 5G non-standalone (NSA)? How EN-DC works (do not say "SA": the video does not cover SA)
- T051: A user can't reach a website: how to answer in an interview (the one title with interview framing)
- Keep "interview" out of other titles: "telecom interview questions" returns call-centre and generic job Shorts.

## Copy drafts
**Channel description:** Hop by Bit: networking and telecom, one hop at a time. Short animated explainers that follow one packet from a phone, through the cell site, backhaul and mobile core, to a website, plus the networking basics engineers get asked about in interviews: NAT, ARP, TCP, routing, ping and latency. Every claim is checked against a cited source, listed in each description. Videos simplify on purpose; real networks vary by vendor and operator. This is study material, not professional or vendor advice. Narration is synthetic (text-to-speech). Telecom engineers: corrections are welcome and get pinned.

**Playlist title:** Telecom and network engineer interview basics: from phone to website (12 parts)

**Playlist description:** One request, followed from a phone through the cell site, backhaul and core to a website, then how to troubleshoot it and how to explain it in an interview. 12 parts, each about 30 seconds; watch in order. Sources are cited in every description. Simplified for learners, not professional advice; telecom engineers, please correct us. Narration is synthetic (text-to-speech).

**Banner:** One packet, phone to website, in 30-second steps. Sources cited.

## Do we need more data?
Not for wave 1 (NAT, ARP, ping rest on measured demand). Yes for waves 2-4, two cheap pulls (about 2,100 quota units total):
- **A. Coverage search** (about 2,010 units): 10 queries for the 14 unmeasured topics (TCP handshake, ping, DHCP, bandwidth vs latency, longest prefix match, three antennas, backhaul, eNodeB vs gNodeB, NSA vs SA, type a URL), by relevance and by date. Settles positions 6-19.
- **B. Uploads playlists of about 15 comparable small channels** (about 60-100 units): realistic views-per-age baseline for a small channel's Shorts. Gives the "underperforming" threshold for the day-14 and week-6 reviews.
- **H. Our own Studio data at day 14**: mandatory, beats competitor data.
- Later: re-snapshot the same IDs (C, fold into the 4-6 week re-pull); comment mining (D) when planning the next 10.
- Skip: autocomplete scraper (ToS grey area; author types the top titles into YouTube search by hand), topicId search (coarse), region split (wording only).

## Weaknesses of docs/25 (summary)
Under-4-minute proxy for Shorts, only 40 true sub-60 s videos; 14 of 23 episodes have no query; two queries polluted by the unrelated "GnB" brand and call-centre content; lifetime views not velocity; survivorship; title-only filter; single snapshot; no Shorts-feed data (the API cannot see it).
