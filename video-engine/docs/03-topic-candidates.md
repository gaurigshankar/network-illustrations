# Topic candidates — P0-0 (first 12 and rough 30-topic list)

Status: **candidate list, 2026-12-05. Rough, not researched, not demand-tested.** Data: `data/topic-candidates.json` (the workbook will import it after P0-4). Plan reference: `02-research-and-implementation-plan.md` v0.6 §4.4, §5.6, P0-0.

## What this is and is not
- It is the input the plan needs for the scene inventory and component-kit spec (P0-7a), and a concrete first-12 and launch set to react to.
- It is **not** evidence of demand. Demand scores do not exist yet (P1-12). Everything below that ranks or assigns a bucket is **judgement**, labelled as such.
- Hook seeds are **hypotheses** to be tested in the hook stage, not approved hooks. Source leads (RFC and 3GPP numbers, vendor docs) are **leads to verify**, not citations; no technical claim in this file has been fact-checked.

## Provisional pillar decision (judgement, to be confirmed by P1-12)
The plan's rule is demand × (1 − saturation) × fit. Without demand data the only factor we can score is **fit**, so the lead pillar is provisionally **"Telecom and RAN, explained visually"**: it is where the repo already has four built explainers (high asset reuse), where the author's explainers show field-training depth, and where my limited search found no animated Shorts-format competitor (weak evidence; the search tool is limited). The **bridge** pillar ("how your phone's data reaches the internet", plus mainstream IP basics) and the **exploration** pillar (interview challenges, misconceptions, real failures) deliberately contain the IP-networking topics, so the 50/30/20 mix tests the opposite hypothesis (that mainstream IP topics have the audience) from the first week. If P1-12 shows the IP pillar has clearly more demand and the telecom pillar is too thin, the lead assignment flips and these buckets are reassigned; the topic list itself survives.

## Distribution check
| Target | Required | This list |
|---|---|---|
| 30-video catalogue (15/9/6) | lead 15, bridge 9, explore 6 | **15 / 9 / 6** |
| First 12 candidates (6/4/2), T001–T012 | 6 / 4 / 2 | **6 / 4 / 2** |
| Launch set of 9 (5/2/2) | 5 / 2 / 2 | **5 / 2 / 2** |
| Buffer of ≥6 | ≥6 | **6** |
| Launch variety (≥3 series, ≥3 frameworks) | ≥3 / ≥3 | **7 series, 9 framework labels** |

The first 12 **published** are the launch 9 plus three from the buffer chosen to reach 6/4/2 (one more lead, two more bridge): proposed T006 or T015, T010 and T022.

## Waves mapped to topics
- **Golden path (GP):** T001 (cabinet power failure), the best-built existing asset with a clear sequence.
- **Wave 0, three brief-compliant POCs from existing explainers + one greenfield IP episode:** T001 (cabinet), T002 (signal chain), T004 (RRU), and **T008 (TCP handshake, greenfield)** to measure new-scene cost.
- **Launch set (9):** T001, T002, T003, T004, T005, T007, T008, T011, T012.
- **Buffer (6):** T006, T010, T015, T017, T022, T024.
- **Remaining catalogue (to reach 30):** T009, T013, T014, T016, T018, T019, T020, T021, T023, T025, T026, T027, T028, T029, T030.

## The full list
| ID | Bucket | Topic | Series | Asset (reuse) | Scene primitives | Cx | Author insight | Wave |
|---|---|---|---|---|---|---|---|---|
| T001 | Lead | When mains power fails at a cell site: what keeps it up, and what trips | Why Your Network Failed | cabinet-interior (high) | powerflow-dc, state-timeline, alarm-chain | M | required | GP/W0/launch |
| T002 | Lead | Follow one IP packet from your phone up to the core network | Follow the Packet | lte-signal-chain (high) | hop-path, packet, layer-stack | M | optional | W0/launch |
| T003 | Lead | Slow throughput, no service, one sector down: three faults, three different places | Why Your Network Failed | lte-signal-chain (high) | hop-path, fault-toggle, symptom-map | M | required | launch |
| T004 | Lead | The status lights on a radio unit: what each one tells a technician | Telecom Explained Visually | rru-field-guide (high) | led-panel, component-callout, zoom | S | required | W0/launch |
| T005 | Lead | Why the radio sits on the tower, not in the cabinet | Telecom Explained Visually | rru-field-guide (partial) | hop-path, loss-bar, component-callout | M | optional | launch |
| T006 | Lead | Three sectors, one tower: why a site looks like a three-leaf clover | Telecom Explained Visually | lte-site-isometric (partial) | sector-pattern, top-down-map, zoom | M | optional | buffer |
| T007 | Bridge | From the tower to a website: the rest of the packet's trip | Inside the Internet | new scene (none) | hop-path, packet, layer-stack | M | optional | launch |
| T008 | Bridge | The TCP handshake, one hop at a time | Networking in 60 Seconds | new scene (none) | sequence-diagram, packet, state-timeline | M | optional | W0/launch (greenfield) |
| T009 | Bridge | What actually happens when you tap a link | What Actually Happens When... | new scene (none) | sequence-diagram, hop-path, layer-stack | L | optional | catalogue |
| T010 | Bridge | Connected to Wi-Fi but nothing loads: where the chain breaks | Why Your Network Failed | new scene (none) | decision-tree, hop-path, fault-toggle | M | required | buffer |
| T011 | Explore | Interview challenge: a user can't reach a website, what do you check? | Networking Interview Challenges | new scene (none) | decision-tree, hop-path | S | required | launch |
| T012 | Explore | Bandwidth vs latency: why a faster plan doesn't fix lag | Things Network Engineers Get Wrong | new scene (none) | bar-compare, hop-path, timeline | S | optional | launch |
| T013 | Lead | What the baseband unit actually does | Telecom Explained Visually | cabinet-interior (partial) | component-callout, layer-stack, zoom | M | optional | catalogue |
| T014 | Lead | CPRI over fibre: what travels between the cabinet and the radio | Telecom Explained Visually | lte-signal-chain (partial) | hop-path, packet, bit-grid | M | optional | catalogue |
| T015 | Lead | Uplink and downlink are two different problems | Telecom Explained Visually | lte-signal-chain (high) | hop-path, dual-track, loss-bar | M | optional | buffer |
| T016 | Lead | Backhaul: the link nobody talks about until it fails | Why Your Network Failed | lte-site-isometric (partial) | hop-path, fault-toggle, state-timeline | M | required | catalogue |
| T017 | Lead | Batteries and the low-voltage disconnect: why a battery isn't drained to zero | Telecom Explained Visually | cabinet-interior (high) | powerflow-dc, state-timeline, gauge | M | required | buffer |
| T018 | Lead | Grounding and surge protection: what the earth lug is protecting | Telecom Explained Visually | rru-field-guide (partial) | component-callout, current-path, zoom | M | required | catalogue |
| T019 | Lead | Antenna tilt: how a few degrees change who gets signal | Telecom Explained Visually | rru-field-guide (partial) | sector-pattern, side-view, slider | M | optional | catalogue |
| T020 | Lead | How a dry-contact alarm becomes a ticket | Why Your Network Failed | cabinet-interior (high) | alarm-chain, hop-path, state-timeline | S | required | catalogue |
| T021 | Lead | One sector down is not the same as the site down | Why Your Network Failed | lte-site-isometric (partial) | sector-pattern, fault-toggle, top-down-map | M | optional | catalogue |
| T022 | Bridge | DHCP: how your phone gets an address | What Actually Happens When... | new scene (none) | sequence-diagram, packet | S | optional | buffer |
| T023 | Bridge | NAT: why your phone and laptop share one address | Networking in 60 Seconds | new scene (none) | table-rewrite, hop-path, packet | M | optional | catalogue |
| T024 | Bridge | ARP: how a packet finds the next device | Networking in 60 Seconds | new scene (none) | sequence-diagram, table-rewrite | S | optional | buffer |
| T025 | Bridge | Next hop: how a router decides, one packet at a time | Follow the Packet | new scene (none) | hop-path, table-rewrite, packet | M | optional | catalogue |
| T026 | Bridge | The default gateway, explained as a door | Networking in 60 Seconds | new scene (none) | hop-path, decision-tree | S | optional | catalogue |
| T027 | Explore | Interview challenge: subnetting in one picture | Networking Interview Challenges | new scene (none) | bit-grid, slider, decision-tree | M | optional | catalogue |
| T028 | Explore | Interview challenge: BGP or OSPF, and when | Networking Interview Challenges | new scene (none) | topology-map, table-rewrite, decision-tree | L | optional | catalogue |
| T029 | Explore | Real-world failure: when a routing change takes sites offline | Why Your Network Failed | new scene (none) | topology-map, state-timeline, hop-path | L | required | catalogue |
| T030 | Explore | "Ping fails, so the server is down": why that is wrong | Things Network Engineers Get Wrong | new scene (none) | sequence-diagram, decision-tree | S | optional | catalogue |

Legend: reuse = how much of an existing explainer the scene can build on (high / partial / none = greenfield). Cx = production complexity (S/M/L). Author insight = whether the plan's author-insight field (§6) is required at gate 1.

## Hook seeds and source leads for GP, Wave 0, launch and buffer topics (hypotheses to test)
- **T001** (Failure story): "What does a cell site do in the first seconds after the power goes out?" Source leads: vendor rectifier/battery docs; 3GPP not needed.
- **T002** (Follow the packet / prediction & reveal): "Your phone sends one packet. How many different forms does it take before it leaves the site?" Source leads: 3GPP TS 36.300, TS 23.401 (verify).
- **T003** (Failure story / interview challenge): "Three complaints, one site. Where would you look first for each?" Source leads: 3GPP/vendor troubleshooting docs (verify).
- **T004** (Misconception buster / troubleshooting): "Green is good, red is bad. Is that the whole story?" Source leads: vendor RRU hardware guides (verify).
- **T005** (New reveal + contrast): "Why put the radio at the top of a tall tower, right next to the antenna?" Source leads: 3GPP/CPRI/vendor docs (verify).
- **T006** (Common misconception): "One tower, three antennas. Why not one antenna facing everywhere?" Source leads: 3GPP TS 36.300, antenna vendor docs (verify).
- **T007** (Follow the packet): "The packet left the tower. What happens before a server answers?" Source leads: RFC 791; vendor docs (verify).
- **T008** (Prediction & reveal): "Three messages before any data moves. Why three, and not two?" Source leads: RFC 9293 (TCP); RFC 793 (verify current).
- **T010** (Interview challenge / troubleshooting): "Wi-Fi shows connected, pages won't load. What did your phone not get?" Source leads: RFC 2131 (DHCP), 1034 (DNS).
- **T011** (Interview challenge): "Eight minutes to find the fault. Which check first, and why?" Source leads: vendor/IETF troubleshooting references (verify).
- **T012** (Misconception buster): "You doubled your speed and the lag is the same. Why?" Source leads: RFC 1242/2544 (verify); measurement sources.
- **T015** (Contrast): "Your phone shouts; the tower whispers. Why does that matter?" Source leads: 3GPP TS 36.300 (verify).
- **T017** (Common misconception): "The site has batteries. Why does the cabinet cut the load before they're empty?" Source leads: battery/rectifier vendor docs (verify).
- **T022** (Prediction & reveal): "You join a network with no address. How do you ask for one?" Source leads: RFC 2131.
- **T024** (Prediction & reveal): "You know the IP address. The wire wants something else. What?" Source leads: RFC 826.

## What the list tells us (scene inventory preview for P0-7a)
- **Reuse is only half the catalogue:** 7 topics reuse an existing explainer heavily, 8 partially, **15 are greenfield**. The greenfield half is the cost the plan has not yet measured, which is why Wave 0 includes T008.
- **Complexity:** 8 small, 19 medium, 3 large. All three large topics (T009, T028, T029) are outside the launch set and the buffer on purpose.
- **Keystone primitive:** a reusable **hop-path** scene (nodes, links, a moving packet) appears in 16 of 30 topics and also fits the channel name. Building it well is the highest-leverage kit item.
- **26 distinct primitives** are named across the list; the ones used once or twice (e.g. led-panel, gauge, current-path) are candidates for one-off scenes rather than kit modules.
- **Author insight is required for 10 of 30 topics**, including T001, T003, T004, T011 in the GP/launch path. These need real author-written anecdotes, misconceptions or failure cases at gate 1.
- **Gap:** no 5G NR topics yet. The existing explainers are LTE, and 5G needs new research and scenes; revisit after the first 10 published.

### Primitive demand
| Primitive | Topics | IDs |
|---|---|---|
| hop-path | 16 | T002 T003 T005 T007 T009 T010 T011 T012 T014 T015 T016 T020 T023 T025 T026 T029 |
| packet | 7 | T002 T007 T008 T014 T022 T023 T025 |
| state-timeline | 6 | T001 T008 T016 T017 T020 T029 |
| decision-tree | 6 | T010 T011 T026 T027 T028 T030 |
| sequence-diagram | 5 | T008 T009 T022 T024 T030 |
| layer-stack | 4 | T002 T007 T009 T013 |
| fault-toggle | 4 | T003 T010 T016 T021 |
| component-callout | 4 | T004 T005 T013 T018 |
| zoom | 4 | T004 T006 T013 T018 |
| table-rewrite | 4 | T023 T024 T025 T028 |
| sector-pattern | 3 | T006 T019 T021 |
| powerflow-dc | 2 | T001 T017 |
| alarm-chain | 2 | T001 T020 |
| loss-bar | 2 | T005 T015 |
| top-down-map | 2 | T006 T021 |
| bit-grid | 2 | T014 T027 |
| slider | 2 | T019 T027 |
| topology-map | 2 | T028 T029 |
| symptom-map | 1 | T003 |
| led-panel | 1 | T004 |
| bar-compare | 1 | T012 |
| timeline | 1 | T012 |
| dual-track | 1 | T015 |
| gauge | 1 | T017 |
| current-path | 1 | T018 |
| side-view | 1 | T019 |

## Limits and risks of this list
- Judgement only: no search-volume, Trends or Shorts data went into it (P1-12 will).
- Some topics need **real incidents** (T029) or vendor-specific facts (hardware LEDs, grounding, battery behaviour) that generic sources may not cover; the research stage must find authoritative sources or drop the topic.
- Topics that depend on a particular vendor's hardware (T004, T017, T018) risk being wrong for other vendors; scripts must say what is general and what is vendor-specific.
- Variety targets are met at the label level; a human originality check (plan §5.5, §6) must confirm the videos actually teach different things.

## For the author to review
1. Swap, add or drop topics. The first 12 and the launch 9 are the ones that matter now.
2. Tell me which topics you can speak to from direct experience (needed for the 10 author-insight topics).
3. Confirm the provisional lead pillar (telecom/RAN) as a working assumption until P1-12.
