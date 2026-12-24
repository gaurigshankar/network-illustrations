# 3G chapter 2, batch 2: web-enabled Codex review of T055, T056, T057 (2026-12-24)

Run with `codex --search exec`. Verbatim output, then triage.

```
## T055 — why Iur matters

**Verdict: PUBLISH** — one terminology polish is advisable, but no blocker.

- **b04 — minor**

  Draft: “That open interface enables capabilities like soft handover.”

  “Open” describes the standardisation/interoperability property; it is not itself the mechanism that makes soft handover work. Iur’s RNC-to-RNC signalling and user-plane capabilities support inter-RNS mobility.

  Correct wording: “Iur lets RNCs coordinate inter-RNS mobility, including handover.”

  Primary support: [3GPP TS 25.420 §4.4.1](https://www.etsi.org/deliver/etsi_ts/125400_125499/125420/19.00.00_60/ts_125420v190000p.pdf#page=10): “includes the support of handover.”

- **b05 — acceptable, but make the scope explicit**

  Draft: “Iur is not required, but without it, those handovers become hard handovers.”

  This is substantively right for the inter-RNC case being discussed. The standard explicitly defines an inter-RNC hard-handover function when Iur is absent; it does not mean every UMTS handover becomes hard.

  Better wording: “If Iur is not used or available, an inter-RNC handover uses the hard-handover path; soft handover is not possible.”

  Primary support: [3GPP TS 25.410 §5.6.2.1](https://www.3gpp.org/ftp/tsg_ran/tsg_ran/tsgr_13/Docs/PDFs/RP-010577.pdf#page=13): “Iur interface is not used or is not available, i.e. soft handover is not possible.”

**Riskiest line:** b05, because “those handovers” could be heard as all handovers rather than inter-RNC handovers.

---

## T056 — Iu-CS vs Iu-PS

**Verdict: FIX FIRST**

- **b02 — major**

  Draft: “Iu-CS goes to the circuit-switched core, and the source says the RNC reaches it through a media gateway.”

  This collapses the CS core into a Media Gateway. At the Iu architectural level, Iu-CS is toward the CS domain; 3GPP defines Iu as an RNC-to-CN reference point and explicitly names an MSC as a peer. A Media Gateway is not an adequate stand-in for the CS core or its call-control role.

  Correct wording: “Iu-CS is the RNC interface toward the circuit-switched core domain.”

  Primary support: [3GPP TS 25.410 §4.1.1](https://www.etsi.org/deliver/etsi_ts/125400_125499/125410/16.00.00_60/ts_125410v160000p.pdf#page=10): “towards the CS-domain is called Iu-CS.”  
  [3GPP TS 25.401 §3.1](https://www.etsi.org/deliver/etsi_ts/125400_125499/125401/19.00.00_60/ts_125401v190000p.pdf#page=9): “Iu: interface between an RNC and an MSC, SGSN or CBC.”

- **b05 — minor**

  Draft: “The signalling between the RNC and the core is RANAP, carried over Iu.”

  RANAP is specifically the Iu *radio-network-layer* signalling protocol. The wording risks implying that all control signalling is RANAP; NAS messages are also transparently transferred across Iu.

  Correct wording: “RANAP is the Iu radio-network-layer signalling protocol; Iu also transparently carries NAS messages.”

  Primary support: [3GPP TS 25.413 §1](https://www.etsi.org/deliver/etsi_ts/125400_125499/125413/18.00.00_60/ts_125413v180000p.pdf#page=16): “radio network layer signalling protocol … for the Iu interface.”  
  [3GPP TS 25.401 §5.2.2](https://www.etsi.org/deliver/etsi_ts/125400_125499/125401/19.00.00_60/ts_125401v190000p.pdf#page=15): “transparently transfer NAS messages.”

The remaining core distinction is sound: Iu-CS and Iu-PS are separate logical interfaces toward the CS and PS domains, respectively. [TS 25.410 §4.1.1](https://www.etsi.org/deliver/etsi_ts/125400_125499/125410/16.00.00_60/ts_125410v160000p.pdf#page=10)

**Riskiest line:** b02. It teaches the wrong CS-core architecture.

---

## T057 — Node B vs RNC

**Verdict: FIX FIRST**

- **b04 — minor**

  Draft: “The RNC controls each Node B with NBAP signalling over Iub.”

  The control role is specifically the *Controlling RNC (CRNC)*, not an arbitrary RNC. This distinction matters once multiple RNC roles appear in an inter-RNC scenario.

  Correct wording: “The controlling RNC uses NBAP signalling over Iub to manage its Node B.”

  Primary support: [3GPP TS 25.401 §3.1](https://www.etsi.org/deliver/etsi_ts/125400_125499/125401/19.00.00_60/ts_125401v190000p.pdf#page=9): “There is only one Controlling RNC for any Node B.”  
  [3GPP TS 25.433 §7](https://www.etsi.org/deliver/etsi_ts/125400_125499/125433/19.00.00_60/ts_125433v190000p.pdf#page=32): “NBAP protocol provides” cell and radio-link management functions.

- **b05 — major**

  Draft: “With HSDPA, some logic, such as retransmission, moved into the Node B for lower response times.”

  “Retransmission” is dangerously underspecified. HSDPA moved **HS-DSCH HARQ** and scheduling functions to Node B; it did not move every retransmission mechanism there. In particular, RLC retransmission remains an RNC/UE function. This needs the word HARQ.

  Correct wording: “With HSDPA, HS-DSCH scheduling and HARQ moved into the Node B, helping reduce delay.”

  Primary support: [3GPP TS 25.308 §4](https://www.etsi.org/deliver/etsi_ts/125300_125399/125308/19.00.00_60/ts_125308v190000p.pdf#page=9): “hybrid ARQ … and HS-DSCH scheduling … located in Node B.” The same clause says HSDPA aims to “reduce delay.”

The rest is accurate if retained at this level: Node B is responsible for radio transmission/reception to/from the UE, while the RNC controls use and integrity of radio resources. [TS 25.401 §3.1](https://www.etsi.org/deliver/etsi_ts/125400_125499/125401/19.00.00_60/ts_125401v190000p.pdf#page=9)

**Riskiest line:** b05. Without “HARQ,” engineers may reasonably read it as claiming that retransmission generally moved from RNC to Node B.```

## Triage (Claude)
| Finding | Episode | Action |
|---|---|---|
| "open interface" is a standardisation property | T055 | Kept the source's wording ("enables capabilities like soft handover"); not a claim about the mechanism |
| "those handovers" could mean all handovers | T055 | Applied: "a handover between two RNCs becomes a hard handover" |
| Iu-CS collapsed into a media gateway | T056 | Applied: narration says only circuit-switched core; media-gateway claim removed |
| RANAP is the Iu radio network layer protocol, NAS passes transparently | T056 | Applied: "radio network signalling ... RANAP"; NAS not covered (said in description) |
| Controlling RNC is the Node B's controller | T057 | Applied: "The controlling RNC manages each Node B" with the Wikipedia C-RNC claim |
| "retransmission" too broad (HS-DSCH HARQ and scheduling) | T057 | Applied: "fast retransmission handling", same as T053; precise terms need TS 25.308 (PDF) |

Held back: 3G-02-14 (serving, drift, controlling RNC). No HTML source the checker can read; the definitions live in 3GPP PDFs and slide sites.
