# External telecom-architect review of T038 (Codex, 2026-12-06)

Verbatim Codex output on the first draft. Limits: AI model; its standards links and clause numbers were not opened by us.

## Verdict: FIX FIRST

The current version is directionally right, but not publishable for telecom engineers: it treats a deployment-dependent transport design as two universal, direct “site-to-core” links and omits the constraints that make microwave viable or not.

- **c01:** Fibre and terrestrial point-to-point microwave are the two common choices, but not the only mobile-backhaul methods. “Two main ways” needs the scope “for this comparison.”
- **c02:** “Cell site to the core” is too loose. In LTE, eNB-to-EPC is S1; in 5G, gNB/NG-RAN-to-5GC is NG. With a split 5G RAN, an on-site RU/DU may instead use fronthaul or midhaul before traffic reaches backhaul. [3GPP TS 36.401](https://www.etsi.org/deliver/etsi_ts/136400_136499/136401/18.01.00_60/ts_136401v180100p.pdf), [3GPP TS 38.401 §6.1.1](https://www.etsi.org/deliver/etsi_ts/138400_138499/138401/18.02.00_60/ts_138401v180200p.pdf#page=16)
- **c03:** “Easy” and “multiple gigabits” are conditional. Microwave needs a designed line-of-sight path, antennas/towers, spectrum authorization or coordination, a fibre-fed hub, and an availability design; hop length, band, channel width, modulation and fade margin constrain capacity. Rain fade is especially material at higher bands.
- **c04:** “Practically endless” is misleading. Fibre has very high, upgradeable capacity, but every optical interface and aggregation layer is finite. New civil works can dominate cost and schedule; existing fibre changes the comparison completely.
- **c05:** Fibre is not inherently “usually expensive” or “often impossible.” It may be uneconomic or slow for a specific route; it remains viable in rural areas. Microwave can itself require relays, increasing cost and latency.
- **c06:** Capacity, cost, and reach are insufficient. Include availability/resilience, latency, traffic growth, aggregation, fibre-route feasibility, spectrum, and line of sight.

### Replacement narration

- **b01:** “For an integrated cell site, backhaul carries RAN traffic through the transport network toward the packet core; two common physical choices are fibre and point-to-point microwave.”
- **b02:** “Fibre offers high, scalable capacity, but a new route can require costly civil works as well as optical equipment.”
- **b03:** “Point-to-point microwave can deploy faster and deliver multi-gigabit capacity, when line of sight, suitable spectrum, and the required availability can be achieved.”
- **b04:** “Where a fibre route is unavailable or uneconomic, microwave may be the better fit, but it may need a fibre-fed hub or relay sites.”
- **b05:** “Planners size the whole transport and aggregation design for current and future capacity, cost, path reach, latency, availability, resilience, spectrum, and line of sight.”

### Diagram alignment

- **b01:** Do not draw a direct physical site-to-core link. Show `RAN site → aggregation/transport → packet core`; label this comparison “integrated site” or add a split-RAN caveat.
- **b02:** Replace “practically endless” with “high, scalable capacity”; show existing fibre versus new trench/route and optics.
- **b03:** “Wireless link” must be a link, not a node. Show two directional antennas and a clear line-of-sight path to an aggregation hub, plus a discreet “licensed/coordinated spectrum” cue.
- **b04:** Replace “often impossible” with “route unavailable or uneconomic”; visually show fibre civil works versus a microwave path that may need a relay.
- **b05:** Add availability/resilience and latency; “reach” should mean feasible fibre route or microwave-hop/relay topology, not merely distance.

The 5G terminology above is supported by [ITU-T G.8300 §6](https://www.itu.int/rec/dologin_pub.asp?id=T-REC-G.8300-202005-I%21%21PDF-E&lang=e&type=items#page=9): fronthaul is RU–DU, midhaul is CU–DU/F1, and backhaul supports NG between NG-RAN and 5GC. I did not verify a clause that establishes any universal fibre-versus-microwave capacity threshold; do not add one. The supplied Wikipedia excerpts are not adequate evidence for `research.json`; replace them with the cited standards and an authoritative transport source.
---

## Triage (Claude, 2026-12-06)

Taken: all narration rewrites except those needing unsourced facts. Dropped "practically endless" (said "very high capacity"); scoped to "two common choices"; hedged the remote-area claim ("can be the better fit"); drew a transport network node between the cell site and the core instead of a direct link; factors stated as "among other factors".

Not added to the video (Codex is confident, but no fetchable source in the repo): line-of-sight, spectrum coordination, availability design, rain fade, relay sites, fibre-fed hub, latency, aggregation, fronthaul/midhaul (ITU-T G.8300 section 6), S1/NG naming. The description says these are not covered. Codex also says Wikipedia is inadequate evidence; it is the only cited source, so a follow-up episode needs ITU-T G.8300 or a transport vendor paper.

Limit: single AI review, no web access.
