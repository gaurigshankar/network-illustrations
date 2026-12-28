# Illustrated core-network scenes (2026-12-26)

Why: `net-map` ends at two clouds (CS core, PS core), so videos about the core fell back to plain boxes and arrows. The author prefers the illustrated look.

| Scene | Use it for | Chapter 2 topics it fits |
|---|---|---|
| `net-map` | Phones, Node Bs, RNC, the two core exits | access network |
| `core-map` | Any layout of core nodes, with messages travelling along links | MSC, APN, authentication, voice path, packet path |
| `area-move` | A phone changes area, reports it, its record changes, the record is read | MSC and VLR, HLR and VLR |
| `tunnel-view` | Tunnels between two nodes; a packet inside a packet | GTP, Gn and Gp |
| `path-spans` | Which stretch of the path each layer covers | radio bearer, RAB and PDP context; serving and drift RNC |
| `radio-band` | The signal itself: spreading over frequency; one total power split between users | chapter 3: spreading, chip rate, WCDMA, power |
| `power-stack` | Powers piled up in real proportion: one part stays the same while the total grows | RSCP, RSSI, Ec/No, noise rise, cell breathing |
| `freq-time` | Who sends on which frequency, and when | FDD and TDD, time slots, bands |
| `echo-paths` | One transmission arriving by several paths; the RAKE lines up and adds the copies; or a chart of when each copy arrives and how strong it is | multipath, RAKE |

- Parameters are documented at the top of each `scenes/<name>/scene.js`. The studio gives that text to the storyboard step.
- Drawings live once, in `scene-lib/net-art.js`: phone, tower, rnc, msc, mgw, sgsn, ggsn, vlr, hlr, auc, dns, server, internet, phonenet.
- **A picture is a claim.** Draw only links and spans the sources support. Use `dashed` where nodes in between are left out.
- Mistakes are caught before the fact-check: overlapping nodes, a link through another node, a message along a link that is not there, text too long, text outside the phone-safe area, timing past the end of the beat.
- Studio rule: at most half of the beats may use plain diagrams (`plain_scenes` in `config/studio.json`).
