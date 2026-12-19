# Competitor research and the "claude-youtube" reel review (2026-12-07)

Purpose: the author shared an Instagram reel and prompt (Ansh Majumdar, @thecodeviper) about a hands-off daily faceless-video pipeline, and asked whether it can inspire this project. Evidence is separated from judgement below. Nothing from the reel was installed or paid for.

## 1. What was verified about the reel's tools

Read directly (README, LICENSE, install.sh of https://github.com/AgriciDaniel/claude-youtube):
- MIT license, status "Beta". About 1.1k stars and 207 forks at the time of reading (counts vary by source).
- 14 sub-commands under `/youtube`: audit, seo, script, hook, thumbnail, strategy, calendar, shorts, analyze, repurpose, monetize, competitor, metadata, ideate. Chaining is supported. `competitor` runs 4 parallel agents (top videos, keyword gaps, format gaps, audience gaps). `script` uses hook, intro, content blocks, pattern interrupts every 60 to 90 s, CTA. `thumbnail` gives a brief with 3 variants.
- All keys optional: YouTube Data API key (`YOUTUBE_API_KEY`), OAuth for own-channel analytics, DataForSEO MCP (paid per call, per README), NanoBanana MCP (Gemini key) for thumbnail images, yt-dlp for transcripts.
- Install per README: git clone and copy into `~/.claude/skills/`. `install.sh` is a short clone-and-copy (target `~/.claude/skills/youtube`); only the uninstall hint uses curl-to-bash.
- NOT read: the six Python scripts, uninstall scripts, `.claude-plugin/`. Data flow is not documented in the README (inferred only).

NOT verified (the reel caption and the author's prompt are marketing): the Higgsfield MCP connector, its pricing, credit cost, clip limits and commercial rights; the "5.3M views" example; the predicted CTR numbers (treat as estimates); the daily 7 AM schedule. Instagram showed only a login wall, so the video itself was not seen.

## 2. Decision: borrow ideas, do not install

| Idea | Borrow? | How in this repo |
|---|---|---|
| Competitor format modelling in 4 angles | Yes | Manual web research (this doc); optional later with a YouTube Data API key |
| 10 ranked ideas with reasoning | Yes | Section 4 below; replaces placeholder scores over time |
| Hook variants with drop-off risk | Partly | We already score 5 hooks per episode; add a risk note |
| 3 cover variants and a recommended winner | Maybe | Covers are one auto frame today; skip predicted CTR |
| Pattern interrupts every 60 to 90 s | For long-form only | Shorts change scene per beat already |
| Chapters and upload package | Yes | `publish.json` plus playlist continuity lines (docs/22) |
| Higgsfield / AI-generated clips | No | Deterministic diagram scenes are the point (accuracy); generated visuals can show wrong telecom behaviour; credit cost; YouTube reused or mass-produced content policy |
| Fully automatic daily video | No | The bottleneck is source verification plus Codex review plus author gates; a morning "drafts ready for review" run is possible, an unreviewed publish is not |

Format only is modelled; scripts, titles and thumbnails stay original.

## 3. Competitor landscape (web search, standard mode)

Evidence limits: web search returns no view or subscriber counts, and no Shorts-versus-long-form split. Channel availability and recency were not checked on YouTube. Treat every row as "exists, per the cited page", not as performance data.

| Source | What it is | Format | Gap it leaves |
|---|---|---|---|
| 3G4G (YouTube channel 3G4G5G) | Free LTE, 5G and Open RAN training videos and slides | Long-form training | Not interview-framed, not 30 s |
| MathWorks "5G Explained" series | 5G NR physical layer concepts | Short vendor series, signal-processing focus | Not RAN/core architecture or interview angle |
| Telecomhall "5G explained in 7 minutes" (community recommendation) | Beginner 5G overview | About 7 min | Overview, not one-idea clips |
| PowerCert Animated Videos | Animated networking explainers (VLAN, routing tables, subnet mask) | 3 to 18 min animated | Generic IT networking, no cell-site or RAN layer, not Shorts |
| NetworkChuck free CCNA series | CCNA course | Long-form | Not telecom |
| Written question banks (Skill-lync, RF Wireless World, Glassdoor, AmbitionBox, Tealhq) | Telecom and RAN interview questions | Text | No visual short-form answers |
| ShareTechnote | LTE and 5G reference website (not a YouTube channel) | Text | Used by us as a source |

Judgement (hypothesis, not data): the open space is short, animated, source-cited telecom explainers framed as interview answers that join RAN, transport, core and IP in one story. No search turned up a channel doing exactly that. To test it, check on YouTube directly: Shorts counts and views on the channels above, and search "RAN interview", "gNB vs eNB", "EN-DC", "backhaul explained".

Follow-up if wanted: get a YouTube Data API key (free quota 10k units/day) and run channel and top-video pulls for 5 to 8 channels, or ask the author to export Studio data (analytics plan in docs/10).

## 4. Proposed next 10 episodes (judgement; criteria below)

Criteria: fills a gap in the 12-part interview-basics playlist (docs/22); no author insight required (`author_insight` is not `required`); sources exist; interview relevance; varied scene grammar. Not ranked by real demand, because no demand data exists.

| Rank | Topic | Why |
|---|---|---|
| 1 | T021 One sector down is not the site down | Article part 3 scope; fault-scope interview staple; sector sources already used for T006 |
| 2 | T013 What the baseband unit does | Article part 4; lets us state the CU/DU nuance Codex asked for |
| 3 | T014 CPRI and fronthaul | Article part 4 "fronthaul vs backhaul" wrong answer |
| 4 | T039 DNS, one lookup at a time | Roadmap stop 1; strong RFC sources |
| 5 | T049 Why traceroute shows stars | Companion to T030; source already fetched |
| 6 | T027 Subnetting in one picture | Classic interview question (check author_insight flag before starting) |
| 7 | T028 BGP or OSPF | Classic interview question (same check) |
| 8 | T048 MTU mistakes | Ties to GTP-U overhead in the telecom path |
| 9 | T044 VLANs | Transport and site LAN basics |
| 10 | T019 Antenna tilt | RAN planning basics |

Topics needing author insight text and therefore blocked: T001, T003, T010, T011, T036, T047 and other interview challenges (see `author_insight: required` in `data/topic-candidates.json`).
