# 3G chapter 2: web-enabled Codex review of T052, T053, T054 (2026-12-23)

Run with `codex --search exec` (live web search, read-only). Codex opened 3GPP/ETSI specs (TS 25.401, 25.410, 25.430, 25.308, 23.002, 23.060). Verbatim output, then triage.

```
I reviewed against primary 3GPP specifications published by ETSI. The supplied Wikipedia-style sources should not remain the evidence record; replace them with the primary citations below.

## T052 — UTRAN vs core

Finding: **b01 — minor**

- Risky line: “In 3G, the radio network ends at one named interface: Iu.”
- Why: It is acceptable shorthand, but “radio network ends” can imply a physical boundary or the only UTRAN boundary. Iu is the logical boundary between UTRAN and CN.
- Correct wording: “Toward the core, UTRAN ends at the Iu boundary.”
- Source: [3GPP TS 25.410, clause 4.1.1](https://www.etsi.org/deliver/etsi_ts/125400_125499/125410/12.00.00_60/ts_125410v120000p.pdf#page=10): “The Iu interface is specified at the boundary between the Core Network and UTRAN.”

The rest is sound: UTRAN/RNS composition, Uu, Iub, and the Iu-CS/Iu-PS split are all consistent with [TS 25.401, clause 6](https://www.etsi.org/deliver/etsi_ts/125400_125499/125401/15.00.00_60/ts_125401v150000p.pdf#page=16) and TS 25.410 clause 4.1.1. In particular, TS 25.410 says: “The Iu interface towards the PS-domain … is called Iu-PS,” while that toward CS is “called Iu-CS.”

Claim-ledger note: c07 is not spoken, but if it is later used, say “RNC and Node B are logical nodes; their physical deployment is implementation-specific,” rather than asserting a particular appliance arrangement. [TS 25.430, clause 4](https://www.etsi.org/deliver/etsi_ts/125400_125499/125430/18.00.00_60/ts_125430v180000p.pdf#page=10) says: “Neither the physical structure nor any internal protocols of the Node B shall be visible over Iub.”

Riskiest line: b01.  
Verdict: **PUBLISH** after the small wording improvement.

## T053 — What is a Node B

Finding: **b01/b04 — major**

- Risky line: “The 3G base station was built to be simple” / “Traditionally it had minimal functionality.”
- Why: This reduces a pre-HSDPA Node B to a passive radio head. Even the R99 logical Node B was responsible for radio transmission/reception; the RNC had overall logical-resource control. HSDPA added specific MAC functions rather than making the Node B functional for the first time.
- Correct wording: “The Node B already handled time-critical radio transmission and reception. HSDPA then moved fast scheduling and HARQ handling into the Node B.”
- Sources:
  - [3GPP TS 25.401, clause 3.1](https://www.etsi.org/deliver/etsi_ts/125400_125499/125401/07.00.00_60/ts_125401v070000p.pdf#page=10): “Node B: logical node … responsible for radio transmission / reception.”
  - [3GPP TS 25.308, clause 5.1](https://www.etsi.org/deliver/etsi_ts/125300_125399/125308/18.00.00_60/ts_125308v180000p.pdf#page=27): “hybrid ARQ, segmentation … and HS-DSCH scheduling” are in MAC-hs/MAC-ehs “located in Node B.”

Finding: **b03 — major**

- Exact quote: “one Node B can serve several cells, also called sectors.”
- Why: A Node B can serve multiple cells, but a cell is not simply another name for a sector. A sectorized site commonly has a cell per sector, but the concepts are not interchangeable.
- Correct wording: “One Node B can serve one or more cells. At a sectorized site, each sector commonly maps to a cell.”
- Source: [TS 25.401, clause 3.1](https://www.etsi.org/deliver/etsi_ts/125400_125499/125401/07.00.00_60/ts_125401v070000p.pdf#page=10): “responsible for radio transmission / reception in one or more cells.”

Finding: **b05 — major**

- Exact quote: “some logic, such as retransmission, moved into the Node B.”
- Why: “Retransmission” is dangerously broad. HSDPA placed HARQ and fast scheduling in Node B; it did not move all reliability mechanisms—e.g., RLC remains in the RNC-side architecture.
- Correct wording: “With HSDPA, fast scheduling and HARQ retransmission handling moved into the Node B, reducing response time.”
- Source: [TS 25.308, clause 5.1](https://www.etsi.org/deliver/etsi_ts/125300_125399/125308/18.00.00_60/ts_125308v180000p.pdf#page=27): “MAC-d is retained in the S-RNC”; “hybrid ARQ … and HS-DSCH scheduling” are in Node-B MAC-hs/MAC-ehs.

Minor precision: “uses WCDMA” is fine for a beginner-level FDD shorthand, but UMTS Node Bs can support FDD, TDD, or dual-mode operation. [TS 25.401, clause 6](https://www.etsi.org/deliver/etsi_ts/125400_125499/125401/15.00.00_60/ts_125401v150000p.pdf#page=16): “A Node B can support FDD mode, TDD mode or dual-mode operation.”

Riskiest line: b05, because it can teach that all retransmission moved from RNC to Node B.  
Verdict: **FIX FIRST**.

## T054 — What is an RNC

Finding: **b04 on-screen — major**

- Exact on-screen claim: “Iu-CS — to the MGW.”
- Why: This makes the CS-side Iu endpoint look like only an MGW. In a Release 4 split CS core, signalling/control involves the MSC Server while the CS-MGW is the media/bearer termination function. The RNC-facing architecture must not collapse those roles.
- Correct wording: “Iu-CS to the CS domain — MSC Server signalling, CS-MGW bearer.” Keep “Iu-PS to the SGSN” for the conventional packet-domain architecture.
- Sources:
  - [3GPP TS 25.410, clause 4.1.1](https://www.etsi.org/deliver/etsi_ts/125400_125499/125410/12.00.00_60/ts_125410v120000p.pdf#page=10): “separate signalling and user data connections towards the PS and CS domains.”
  - [3GPP TS 23.002, clause 4.1.2.1.2](https://www.etsi.org/deliver/etsi_ts/123000_123099/123002/04.07.00_60/ts_123002v040700p.pdf#page=16): the CS-MGW “interfaces UTRAN with the core network over Iu”; “The MSC Server controls” connection-control call state.
  - [3GPP TS 23.060, clause 4](https://www.etsi.org/deliver/etsi_ts/123000_123099/123060/13.08.00_60/ts_123060v130800p.pdf#page=24): “The SGSN is … connected … to the UTRAN through the Iu interface.”

b03 is sound. RRM is accurately described by [TS 25.401, clause 7.2.4](https://www.etsi.org/deliver/etsi_ts/125400_125499/125401/12.00.00_60/ts_125401v120000p.pdf#page=32): “Radio resource management is concerned with the allocation and maintenance of radio communication resources.”

b05 is also sound, though “NBAP signalling protocol over Iub” is better than implying NBAP is the entire Iub interface. [TS 25.430, clause 8.3](https://www.etsi.org/deliver/etsi_ts/125400_125499/125430/18.00.00_60/ts_125430v180000p.pdf#page=25): “NBAP specification to be used over Iub Interface.”

Riskiest line: b04’s “Iu-CS to the MGW” visual.  
Verdict: **FIX FIRST**.```

## Triage (Claude)
| Finding | Episode | Action |
|---|---|---|
| "ends at one named interface" overstates; Iu is the UTRAN/CN boundary | T052 | Applied: "Toward the core, the 3G radio network ends at the Iu boundary." |
| "built to be simple / minimal functionality" understates the Node B | T053 | Applied: removed; hook is "more than an antenna"; Node B is controlled by the RNC over Iub |
| "cells, also called sectors" conflates the terms | T053 | Applied: "several cells, often one per sector" |
| "retransmission moved into the Node B" too broad | T053 | Applied: "fast retransmission handling"; full HARQ/MAC-hs wording needs TS 25.308 (PDF, not checkable) |
| "Iu-CS to the MGW" collapses MSC Server and MGW | T054 | Applied: scene says circuit-switched core / packet core (SGSN) |
| "uses WCDMA" ignores TDD | T053 | Added to the description caveat |
| Use primary 3GPP specs as evidence | all | Not yet possible: checker reads HTML only, 3GPP specs are PDFs. Open item: PDF support in tools/check-citations.mjs |

## Visual pilot (2026-12-23)
New scene `scenes/net-map/` (illustrated 2D: phones, towers with sector panels, RNC rack, CS and PS cores, UTRAN boundary, flowing dots, per-beat focus and dimming). T054 re-rendered with it (script unchanged, 31 checks pass, edge_margin pass). It fills y 430..1390 where the card and sequence scenes used only the top third. Cloud label font was reduced to 34 after the render; the render shows "CS core" touching the cloud edge, so the next render of net-map picks up the fix.
