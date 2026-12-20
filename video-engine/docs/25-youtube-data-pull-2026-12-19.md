# YouTube Data API pull, 2026-12-19

Real numbers, replacing the judgement in docs/23. Script: `tools/research/yt-competitors.mjs` (read-only, key in `.env`, never printed). Raw data: `data/research/yt-competitors-2026-12-20.json`. 20 searches (10 queries x short/medium), 299 videos, 208 channels. Cost about 2,100 of 10,000 daily quota units.

## Caveats
- Search relevance sample, not a census. Views are lifetime totals, so older videos have a head start.
- Short queries like "what is a gNB" pull in the unrelated "GnB Official" brand; those were filtered out.
- "Telecom-ish" is a title keyword filter (249 videos; 40 are 60 s or shorter).

## Findings
- Telecom/networking Shorts (60 s or less) have a median of about 4.6k views, similar to the longer videos in the sample (median about 4.8k).
- Top telecom-specific Shorts: "5G worth it?" 143k (Surfshark Academy), "4G vs 5G in a Nutshell" 77k, NAT in under 1 minute 42k, traceroute 36k and 31k, "5G NSA and SA explained" 36k (Wireless Explained, 25k subs).
- Winners are consumer-facing or beginner topics: NAT, traceroute, ARP, 4G vs 5G, NSA/SA. These match our T025, T046, T030, T008-style episodes.
- Small channels reach tens of thousands of views on a single Short (Wireless Explained 25k subs, 36k views), so a new channel is not locked out.
- Long-form leaders: PowerCert (NAT 2.1M, ARP 1.2M, ping/tracert 1.0M), MKBHD 5G 9.6M. Animated, short, plain-language networking works.
- No Short in the sample is framed as a telecom interview answer, with sources and animation. The gap exists in this sample; it is not proof of demand.
- Deep RAN/core topics (call flows, EN-DC) show very low views (e.g. a "5G Core Call Flows" channel: 11 subs, median 11 views). Expect smaller audiences for the deepest topics.

## What it means for us
1. Lead the channel with the broadly searched basics: NAT, ARP, traceroute, 4G vs 5G, NSA vs SA. Put these first in upload order.
2. Title with the plain question people search ("What is NAT?"), and keep the interview angle in the description and the playlist title.
3. Keep Shorts at or under 60 s where possible. Ours run 23 to 28 s, which fits.
4. Re-pull in 4 to 6 weeks and compare with our own Studio numbers.

## Correction (architect review, docs/26)
- The API's `videoDuration=short` means under 4 minutes, not Shorts. Only 40 of the 249 telecom-ish videos are 60 s or less, so the Shorts figures above rest on a thin base.
- The raw file is named with the UTC date, 2026-12-20.
