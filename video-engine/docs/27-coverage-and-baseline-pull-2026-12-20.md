# Coverage and baseline pull (architect pulls A and B), 2026-12-20

Script: `tools/research/yt-coverage.mjs`. Raw data: `data/research/yt-coverage-2026-12-20.json`. About 2,100 quota units. Read-only.

## B: what a small channel's Shorts realistically get
18 small telecom/networking channels (1.8k to 546k subscribers), their last 50 uploads, videos of 60 s or less (n = 268).
- Median **622 views**, p25 227, p75 1,983, p90 6,123.
- docs/25's "median 4.6k" was inflated by survivorship (search relevance surfaces winners). **Use 600 views as a typical Short and about 2,000 as a good one.**
- Views per day, median per channel: mostly 1 to 10; a few channels 50 to 150 (Networking with Israr, Wireless Explained, PM Networking). One strong Short is not the channel's norm.
- Review thresholds: at day 14 a video under about 150 views is below the typical range; over 2,000 is in the top quarter.

## A: demand for the 14 unmeasured topics (Shorts, 60 s or less, relevance order)
| Episode | Query | Median views | Reading |
|---|---|---|---|
| T022 DHCP | DHCP explained | 28k | Real demand (top 261k). Move up. |
| T006 Three antennas | why cell towers have three antennas | 30k | Strong, but the top hit (2.5M) is probably off-topic; the date-sorted median 8k also looks good. Move up. |
| T008 TCP handshake | TCP three-way handshake | 954 | Typical. Keep mid. |
| T030 Ping | ping explained | 39k | Polluted by gaming "ping" content. Not a clean signal. |
| T032 NSA vs SA | 5G NSA vs SA | 5.7k | Good for the niche. |
| T031 gNB vs eNB | eNodeB vs gNodeB | 586 | Weak. |
| T038 Backhaul | backhaul explained | 465 | Weak. |
| T025 Longest prefix | longest prefix match | 90 | Very weak. Move down. |
| T012 Bandwidth vs latency | bandwidth vs latency | 199 | Weak. |
| T046 Type a URL | what happens when you type a URL | 151 | Weak as Shorts (young videos; median age 9 days), but it is the playlist anchor. |

Date-sorted results are mostly days old, so they show only that competition is thin, not that demand is low.

## Decisions
1. Wave 1 stays: NAT, ARP, ping, NSA. Add **T022 DHCP** and **T006 three antennas** to wave 1 or early wave 2. Move T031 and T025 later, and keep T046 early as the anchor, not as a demand play.
2. Set expectations with the author: about 600 views per Short is normal; this is a slow-start channel. Judge by day-14 Studio data.
3. Do not spend more quota on competitor data now. Next useful data is our own Studio numbers.

Limits: duration is the only Shorts proxy (the API has no Shorts flag); "ping" and "antennas" queries include off-topic results.
