# External telecom-architect review of T035 and T031 (Codex, 2026-12-06)

Verbatim Codex output (principal RAN/EPC/5GC architect prompt) on the first drafts. Limits: AI model, clause numbers and links are its own and were not opened by us; not a substitute for a human telecom engineer.

## T035 — X2 handover

**Verdict: FIX FIRST.** The backbone order is sound, but several phrases/visuals overstate guarantees or hide protocol-critical actors.

**Claims needing correction**

- **b01:** “Your call survives” is not guaranteed, and not every cell change is X2-based. An X2 handover can preserve a service but includes interruption and may fail.
- **b02:** Correct for an X2 handover: preparation/execution are directly between eNBs, not prepared by the MME. Say “EPC does not take part in preparation,” rather than implying the MME is irrelevant.
- **b03:** “Admits the bearers” is too absolute: the target admits requested **E-RABs** selectively and reports admitted/not-admitted E-RABs. The source eNB—not the target—then forwards the target-generated RRC container to the UE.
- **b04:** Correct only when forwarding was requested/accepted and tunnels are established; it is optional and implementation/deployment dependent. Uplink forwarding may also occur.
- **b05:** Correct trigger: after successful target-cell access/RRC completion. But the MME does not merely “agree”; it causes the Serving GW to modify the downlink bearer path.
- **b06:** The target sends `UE CONTEXT RELEASE`; the source may release radio and control-plane resources. It can continue forwarding user-plane data while its buffer/old-path packets remain.

The normative procedure is in TS 36.300 §10.1.2.1.1–.2, TS 36.423 §§8.2.1 and 8.2.3, TS 36.413 §8.4.4, and TS 23.401 §5.5.1.1.2 (or §5.5.1.1.3 when Serving-GW relocation applies). I am not uncertain about those clause references. [TS 36.300 X2 handover flow](https://www.tec.gov.in/pdf/3gpp/25671%202022.pdf#page=97), [TS 36.423 preparation and release](https://www.etsi.org/deliver/etsi_ts/136400_136499/136423/19.00.00_60/ts_136423v190000p.pdf#page=26), [TS 36.413 path switch](https://www.etsi.org/deliver/etsi_TS/136400_136499/136413/14.03.00_60/ts_136413v140300p.pdf#page=59).

**Diagram/narration check**

- **b01–b02:** Correct X2 arrow, but the hook is too universal. Rename to “X2 handover: eNBs prepare first”; state “EPC not involved in preparation.”
- **b03:** Correct arrow direction, but add that the **source forwards the contained RRC command to the UE**.
- **b04:** Correct `X2-U` direction; label it “if forwarding is configured.”
- **b05:** Correct target→MME direction, but add UE→target `RRCConnectionReconfigurationComplete` before it, plus MME→S-GW `Modify Bearer Request`; otherwise “path switch” appears to occur inside the MME.
- **b06:** Correct target→source direction. Change “old context” to “radio and control-plane resources,” with a small “forwarding may continue” note.

**Replacement narration**

- **b01:** “In an X2 handover, the source and target eNB prepare before the UE changes cell.”
- **b02:** “The source eNB sends the target eNB a HANDOVER REQUEST over X2, while the EPC stays out of preparation.”
- **b03:** “The target reserves resources for admitted E-RABs and returns an RRC handover command for the source to forward to the UE.”
- **b04:** “If forwarding is configured, the source forwards buffered downlink packets to the target over X2-U during handover.”
- **b05:** “After the UE completes handover in the target cell, the target asks the MME to switch the downlink path through the Serving GW.”
- **b06:** “After the path-switch acknowledgement, the target releases the source context, and the source frees radio and control-plane resources.”

## T031 — gNB vs eNodeB

**Verdict: DO NOT PUBLISH.** Its central “gNodeB built on an LTE base station” model is architecturally wrong, and “a gNB’s coverage area is a cell” is also wrong.

**Claims needing correction**

- **b01 / c05:** A 5G indicator does not mean a gNB is “built on” an LTE eNB. In common NSA/EN-DC, an LTE eNB is the Master Node and a logically separate NR **en-gNB** is the Secondary Node. They may be physically co-located or integrated by a vendor, but 3GPP does not define one as built on the other.
- **b02:** Essentially correct. More precise: an eNB is a logical LTE RAN node terminating E-UTRA user/control-plane protocols toward the UE; it connects to EPC by S1-MME and S1-U. It is not necessarily one physical hardware box.
- **b03 / c04:** Wrong: a gNB may serve multiple cells; a cell is not “the coverage area of a gNB.” A gNB can also be split into a gNB-CU and one or more gNB-DUs.
- **b04 / c05:** Wrong for the same NSA reason. The NR node in EN-DC is specifically an **en-gNB**, and it connects to the eNB over X2.
- **b05 / c06:** “Dedicated 5G Core” is misleading. SA means an NR gNB connects to the 5GC via NG rather than anchoring service on an LTE eNB/EPC; a 5GC need not be dedicated to one gNB, operator, or service.

TS 36.300 §4.0 defines eNB/EPC connectivity; TS 38.300 §4.1 and TS 38.401 §6.1.1 cover gNB/NG-RAN; TS 37.340 defines EN-DC. TS 37.340 is renumbered by release: Rel-15 §4.1.2, Rel-17 §4.3.1.2; that version variation is the only clause-number caveat. [TS 36.300 eNB/EPC architecture](https://www.etsi.org/deliver/etsi_ts/136300_136399/136300/18.05.00_60/ts_136300v180500p.pdf#page=34), [TS 38.300 gNB/5GC architecture](https://www.etsi.org/deliver/etsi_ts/138300_138399/138300/16.21.00_60/ts_138300v162100p.pdf#page=17), [TS 37.340 EN-DC](https://www.etsi.org/deliver/etsi_ts/137300_137399/137340/15.06.00_60/ts_137340v150600p.pdf#page=8).

**Diagram/narration check**

- **b01 and b04:** The “gNodeB on/built on LTE base station” cards are inaccurate. Replace with an LTE eNB and NR en-gNB connected by X2, both serving the UE.
- **b02:** Basically aligned; label the links `S1-MME` and `S1-U`.
- **b03:** “Cell: its coverage area” is incorrect. Show one gNB serving multiple NR cells, or omit the cell assertion.
- **b05:** Replace “dedicated 5G Core” with `gNB —NG— 5GC`.

**Replacement narration**

- **b01:** “A 5G icon can mean NR is added alongside LTE, not that one base station became the other.”
- **b02:** “An eNB is an LTE RAN node that terminates LTE radio protocols to the UE and connects to the EPC over S1.”
- **b03:** “A gNB is an NR RAN node that terminates NR radio protocols to the UE, connects to the 5G Core over NG, and can serve multiple cells.”
- **b04:** “In common NSA EN-DC, an LTE eNB anchors the UE to the EPC while a separate NR en-gNB adds radio resources over X2.”
- **b05:** “In standalone mode, an NR gNB connects to the 5G Core over NG instead of anchoring service on an LTE eNB and EPC.”
---

## Triage (Claude, 2026-12-06)

T031 first draft (verdict DO NOT PUBLISH, taken in full): the Wikipedia-based model "a gNodeB is built on an LTE base station" and "coverage area is a cell" were removed. Verified independently by web search: non-standalone is EN-DC, where an LTE eNB keeps control and a separate en-gNB adds radio resources over X2 (ShareTechnote X2AP page, quotable); the NG-RAN architecture text (3GPP TS 38.401, PDF) also confirms a gNB connects to the 5GC over NG and may be split into CU and DU. The rewrite states only the quotable EN-DC and eNB/gNB facts; NG, Xn, CU/DU and S1 labels are follow-ups.

T035 first draft (verdict FIX FIRST, taken in full): removed the universal "call survives"; "admits the bearers" became "admits the E-RAB resources"; the source passes the radio command to the UE; forwarding is optional; the UE arrival precedes the path switch, which changes the S-GW downlink path. Verified by web search: the X2 preparation, target-initiated S1AP PATH SWITCH REQUEST, MME to S-GW Modify Bearer, and target-sent UE CONTEXT RELEASE after the acknowledgement (TS 36.413 / 36.423 text via search results).

Not added: Codex's clause numbers (TS 36.300 10.1.2.1, 36.423 8.2.1/8.2.3, 36.413 8.4.4, 23.401 5.5.1.1.2, 37.340) as citations: search results corroborate 36.423 8.2.1 and 23.401 5.5.1.1.2 but the spec text was not opened. UE-to-target RRC complete is shown only in narration, not as an arrow, because the diagram scene supports two actors.
