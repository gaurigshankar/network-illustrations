# Golden path T001 "When mains power fails at a cell site" (2026-12-06)

Status: **stopped at gate 1 (script) awaiting the author.** Everything the system may do alone is done; nothing was approved or published.

## Done (drafts, validated)
`episodes/T001-mains-failure/`: `research.json` (6 claims), `hooks.json` (5 candidates, h1 selected), `script.json` (6 beats, ~45 s), `storyboard.json` (6 beats, 2 reusable primitives), `words.json` (real TTS timings), `gates.json` (all pending). `npm run check -- episodes/T001-mains-failure`: 22 pass, 1 fail by design.

## What the author must do
1. **Author insight (required for T001):** write 1-3 sentences from field experience (e.g. what a technician actually checks first, or a failure you saw) in `script.json -> author_insight {text, beat_id}`; the `author_insight_present` check fails until then. I cannot invent it.
2. **Accuracy of sources.** All six claims are sourced from the author's own explainer (`docs/cabinet-interior.html`, excerpts verified present, file hash recorded). That page says its figures are representative, so the script avoids numbers. Before publishing, consider adding an external citation (an ETSI/Telcordia power-system standard or a vendor manual) for the "rectifiers / battery / LVD" behaviour; I did not fetch one.
3. **Gate 1:** set `gates.json -> gates.script` to approved with the hash of `script.json` (`node -e` helper or ask me to record it once you say "approved").

## Measurements for P0-7b (unmeasured items marked)
| Stage | Measured |
|---|---|
| Voice (6 beats, 40 s audio), from scratch | 53 s wall |
| Full render, 40.5 s clip, 1080x1920 30 fps | 140 s wall (3.5x clip) |
| Machine time for a first pass | ~3.3 min |
| Claude session usage, this episode's drafting | **not measured** (no usage counter available to me) |
| Author minutes | **not measured**; to be recorded in `run-meta.author_minutes` |
| New primitives built for this episode | 2 (`powerflow-dc`, `state-timeline`) plus the `hop-path` already existing; effort not timed |

## Known weaknesses of the draft video (for the review lenses)
- Visual is clean but sparse (diagram only, no equipment photo; `docs` explainer has richer art to port).
- No music or sfx; hard cuts between beats; no cover polish.
- Fonts are system DejaVu Sans (not vendored) and the render is only reproducible on this machine until fonts are vendored.
- Draft renders predate the powerflow link fix; re-render after gate 1.

# T008 "The TCP handshake, one hop at a time" (Wave 0 greenfield, drafted 2026-12-06)
Drafted to gate 1 with **real primary sources**: all 6 claims quote RFC 9293 section 3.5 and `npm run citations` verifies every excerpt against the live RFC text (fetched and cached). New primitive: `sequence-diagram`. Voice 33.6 s (43 s wall), render 34 s clip in 119 s wall (3.5x). Author insight optional. Next owner: **author (gate 1: approve script)**. `words.json` and manifests are regenerated after approval (hash chain).
Frame review found one bug (default arrows showing on beats with no messages): fixed by passing `messages: []`; re-render after gate 1.

## T008 completed to publish package (2026-12-06)
Script revised after review (old duplicate SYN and RST mechanism, claims c07 and c08 from RFC 9293 3.5.1) and re-approved by the author; storyboard (gate 2) and final video (gate 4) approved by the author. Draft gate folded into the final render (161 s wall for a 45.9 s clip). QA recorded in `qa.json` (-14.4 LUFS, 30 checks pass); `publish.json` written with synthetic-voice disclosure. Remaining human steps: phone check on two devices, manual upload, record URL in the workbook. Review lenses ran same-context both cycles.

## Wave 0 POC 1: T005 radio on the tower (2026-12-06)
Drafted to gate 1 from the author's RRU guide plus two external sources (CommScope blog, FOA page; both interested parties, flagged f1). New primitive `tower-feeder` (radio moves between cabinet and tower top; pulses dim along coax). 7 claims verified, voice 41 s, render 41.6 s clip in 148 s wall (3.6x). Review: no blockers or majors, four minors (same-context lenses). Next owner: author (gate 1).
T005 completed (gates 1, 2, 4 approved by the author); QA and publish package recorded. Phone check and manual upload remain. Open minor f1: no neutral source for the coax-loss claim.

## Wave 0 POC 2: T004 radio status lights (2026-12-06)
Chosen instead of T017: T017 is marked author_insight required and overlaps T001's LVD beat. T004 is grounded in the author's RRU guide only (9 claims; vendor semantics hedged with "usually"). New primitive `led-panel`. Voice 45 s; render 45 s clip in ~150 s wall. Review: one major (RF light unexplained) fixed, four minors open. Next owner: author (gate 1; confirm the insight).

## External panel review applied (2026-12-06)
A Codex consult (docs/12, triage in docs/13) led to three accuracy-wording script revisions (T008 b03, T005 b06, T004 b02). Scripts changed, so all three episodes were re-voiced, re-rendered and their script, storyboard and final-video gates reset to pending for re-approval. Structural suggestions (hooks, 25-35 s cuts, text layers, sound, grammar variety) are held for the author.

## T008 pilot re-cut (consequence-first, ~31 s)
After re-approval of all three episodes, T008 was re-cut as the panel pilot: the hook now opens on the stale-SYN consequence (old SYN, mismatched SYN + ACK, RST) and the video pays it off at the end; 6 beats, 30.8 s, claims unchanged (c06 dropped from the script). The approved 47 s version is in git history (commit before this one) and the MP4 stays at renders/T008-tcp-handshake/20261206T200537Z-df832c/. Gates are pending again; the storyboard review was cleared and needs a fresh pass if the author keeps this cut.

## T006 three sectors (third existing-explainer POC, first built to the panel craft rules)
New scene `sector-map` (top-down wedges; a different visual grammar from the sequence diagram, tower-feeder and LED panel). Consequence-first hook (the clover is on screen from frame 1), 6 beats, 34.9 s, no subtitle or readout layers. 7 claims: five from three Wikipedia pages, one from the author's LTE explainer, all checked by `npm run citations`. Review round 1: minors only; f1 (Wikipedia is tertiary, find a primary source before upload) is the main open item. Gates pending. Render: renders/T006-three-sectors/20261206T232822Z-08a8ed/final.mp4.

## T006 and T008 approved; T012 greenfield episode
Author approved T006 (all three gates) and the T008 re-cut (all three gates). T012 "bandwidth vs latency" is the greenfield IP episode (no existing explainer): new scene `pipe-trip`, consequence-first hook, 6 beats, 35.9 s, claims from MDN (neutral) plus one Wikipedia-backed hypothesis (c06, hedged in the narration; review f1 asks for a direct source). Gates pending. Render: renders/T012-bandwidth-vs-latency/20261207T022410Z-f533b6/final.mp4.

## T012 approved; T002 one packet through the site
Author approved T012 (all three gates). T002 drafted from the author's LTE signal-chain explainer (uplink path): new scene `form-chain` (a dot rides down five stations while a token changes between IP packet, radio wave and I/Q samples), consequence-first hook, 5 beats, 29.4 s, 7 claims all from the single author source (review f1: add a neutral 3GPP or vendor source before upload). Gates pending. Render: renders/T002-one-packet-through-the-site/20261207T025405Z-3800c2/final.mp4.

## T002 approved; T007, T009, T034 drafted
Author approved T002 (all three gates). Three more episodes drafted to the craft rules (consequence-first, no subtitle or readout layers, 24-26 s each): T009 "tap a link" (new scene `waterfall`, MDN, 5 claims), T007 "tower to website" (hop-path scene, now without the Hop n line and with the DejaVu font; MDN plus author explainer, 5 claims), T034 "how a phone picks a cell" (new scene `cell-pick`, MathWorks LTE cell-search page, 6 claims). Lexicon gained DNS, HTTP, ISP, PSS, SSS, MIB, ID. Reviews round 1: minors only. Open: T034 needs a 3GPP source (the "strongest PSS" rule is one vendor design); T007's tower-to-core step is author-only. Gates pending for all three. A generic episode builder (spec file to files/render/final) was used from the scratchpad, not committed.

## T007, T009, T034 approved; T023 NAT and T024 ARP drafted
Author approved T007, T009 and T034 (all gates). T023 "NAT" (new scene `nat-table`; Wikipedia NAT, 6 claims, 28.7 s) and T024 "ARP" (new scene `lan-ask`; Wikipedia ARP plus one MDN claim, 5 claims, 28.7 s) drafted to the craft rules. Open: both lean on Wikipedia (tertiary), so RFC 2663/3022 (NAT) and RFC 826 (ARP) should be added before upload; NAT omits port numbers on screen; ARP is IPv4 only. Lexicon gained NAT, ARP, MAC, IP; earlier episodes' checks still pass. Gates pending.

## T023, T024 approved; T022 DHCP vs LTE attach and T026 default gateway vs PDN gateway drafted (telecom framing)
Author approved T023 and T024 (all gates). The author said the channel is for telecom network engineers and asked for more telecom-specific content (saved as memory project-channel-audience-telecom). T022 (Wi-Fi DHCP vs the address request during LTE attach, RCR Wireless plus Wikipedia, 31 s) and T026 (default gateway vs the PDN gateway and SGi, Wikipedia EPC, 31 s) were framed through that lens. Both carry an open MAJOR review finding (telecom claims not yet confirmed against 3GPP or by a telecom engineer), so check-episode blocks approval until it is resolved or the author waives it. Gates pending. Lexicon gained DHCP, SGi, PGW, UE, EPS, PDN.

## T022 and T026 revised after the Codex telecom-architect review
Codex (prompted as a principal EPC/5GC architect) rated both v1 drafts DO NOT PUBLISH (docs/14). Both were rewritten to claims their sources support: T022 is now "DHCPv4 vs LTE attach" (35 s) and T026 is now "Where mobile data exits: UE, eNodeB, S-GW, P-GW" (31 s). Majors marked fixed with the applied changes; an open minor asks for a human telecom or 3GPP check before upload. Gates pending. Lexicon gained IPv4, IPv6, LAN, DHCPv4, MME.

## T035 (X2 handover) and T031 (gNodeB vs eNodeB)
Drafted, sent to Codex as a telecom architect, and rewritten before any render was shown (docs/15). T031 was rated DO NOT PUBLISH for the "gNB built on an LTE base station" model; replaced by EN-DC (eNB plus en-gNB). T035 rated FIX FIRST; reworded. Scenes: sequence-diagram (T035) and state-timeline (T031). Gates pending. T022 and T026 approved by the author this session.

## T038 (fiber or wireless backhaul)
Drafted, Codex-reviewed (FIX FIRST, docs/16), reworded, rendered. Mixed scenes: hop-path plus state-timeline (build.mjs picks state-timeline per beat when params.states is set) to pass template_similarity. T035 and T031 approved by the author. Gates pending.

## T032 (non-standalone 5G, EN-DC)
Drafted, Codex-reviewed (FIX FIRST, docs/17), reworded, rendered (mixed sequence-diagram and state-timeline). T038 approved by the author. Gates pending.

## T033 (what a network slice is)
New scene slice-lanes (names param). Codex rated the first draft FIX FIRST (docs/18); isolation, end-to-end and five-stage claims removed. T032 approved by the author. Gates pending.

## 2026-12-07: interview-basics playlist (T046, T025, T050, T051, T030)

Request: a long interview-prep article on telecom basics, written by the architect (Opus) agent and reviewed with Codex, then a playlist of videos covering it. Article: docs/19; Codex review of it: docs/20 (5 blockers, many majors, all applied). Playlist: docs/22 and data/playlists/telecom-interview-basics.json (21 main videos in 12 parts plus 2 bonus; 16 existing approved episodes plus 5 new). New episodes, each with a Codex draft review before render (docs/21): T046 roadmap (1/12), T025 next hop (5/12), T050 latency (11/12), T051 troubleshooting method (12a/12, new topic because T011 needs author insight), T030 ping (12b/12). All five pass `npm run check` (30 checks) and the citation verifier, loudness about -14 LUFS, 24 to 28 s. Gates pending for the author. The `ICMP` pronunciation was added to config/lexicon.json.
