# External telecom-architect review of T032 (Codex, 2026-12-06)

Verbatim Codex output on the first draft. Limits: AI model, no web access; its clause numbers were not opened by us.

## Verdict: FIX FIRST

The core learning outcome is sound for **EN-DC / Option 3**: LTE is the Master Node (MeNB), NR is the Secondary Node (SgNB), and the EPC remains the core. But the current package omits required steps, overstates what the 5G icon proves, and needs spec-grade sources rather than Wikipedia/ShareTechnote.

### Claim and narration review

- **c01 / b01:** Misleading. A 5G icon does not prove NSA, EN-DC, or an EPC core; icon behavior is operator/UE implementation. NSA also includes 5GC-based Options 4 and 7. Within this video’s stated scope, say it *can* indicate LTE-anchored EN-DC.
- **c02 / b02, b06:** Mostly correct, but use **X2-C** for control-plane coordination. “en-gNB” is the node type; it is the **SgNB** once assigned the secondary-node role.
- **c03 / b03:** Correct only after preconditions: UE EN-DC capability, configured NR measurements, UE measurement report, and MeNB SgNB selection. The request allocates resources for a specific UE/E-RAB configuration, not generic “5G resources.”
- **c04 / b04:** Oversimplified. An acknowledge occurs only if the SgNB admits the request; otherwise it can reject. It returns admitted E-RAB/resource information and an NR RRC configuration container (including SCG configuration where applicable), not merely “bearers + NR config.”
- **c05 / b05:** Incomplete. The MeNB sends LTE `RRCConnectionReconfiguration` over an LTE SRB, carrying the NR configuration. The UE then completes RRC reconfiguration, the MeNB informs the SgNB, and the UE performs NR random access to the selected PSCell when SCG radio resources are configured.
- **c06:** The “Release 15 added EN-DC” framing is broadly acceptable, but should not imply every X2 use is EN-DC; LTE X2 predates it.

### Exact replacement narration

- **b01:** “A 5G icon can reflect LTE-anchored EN-DC, where LTE remains the control anchor and the EPC remains the core.”
- **b02:** “In Option 3 EN-DC, the LTE Master eNB and NR Secondary gNB coordinate the added NR leg over X2 control-plane signalling.”
- **b03:** “After the LTE master has selected an NR secondary node, it sends that SgNB an SgNB Addition Request to allocate resources for this UE.”
- **b04:** “If the SgNB admits the request, it returns admitted E-RAB resource information and the NR configuration for the secondary cell group.”
- **b05:** “The MeNB delivers that configuration in LTE `RRCConnectionReconfiguration` on an LTE signalling radio bearer; the UE completes it, then performs NR random access to the selected PSCell.”
- **b06:** “This is Option 3 EN-DC: NR is added as a secondary radio leg while the EPC, reached through the LTE master, remains the core.”

### Storyboard corrections

b01’s “5G icon, LTE core?” reads as an implication rather than a possibility. Change it to “5G icon: possibly LTE-anchored EN-DC” and label the core “EPC (Option 3)” rather than asserting it from the icon.

b02 should label the link **“X2-C”** and the actors **“MeNB (LTE)”** and **“SgNB (NR)”**.

b03 and b04 correctly preserve the Request → Acknowledge order, but label the messages exactly: **“SgNB Addition Request”** and **“SgNB Addition Request Acknowledge.”** Show a possible reject path only if there is room; otherwise narration must retain “if admitted.”

b05 needs a follow-on UE → SgNB random-access visual and ideally UE → MeNB `RRCConnectionReconfigurationComplete`; otherwise it implies receipt of RRC alone creates the NR leg. The standard flow places MeNB → SgNB `SgNB Reconfiguration Complete` before the depicted random-access procedure.

Do not depict a single fixed bearer path. Options **3, 3a, and 3x** are EPC-based Option-3 user-plane variants: S1-U may terminate at the MeNB, SgNB, or both, with X2-U use depending on bearer type. EN-DC supports MCG, SCG, and split bearers. The video can omit this detail if it also avoids visualizing S1-U routing.

For contrast only: Option 4 is NR-master / LTE-secondary with 5GC; Option 7 is LTE-master / NR-secondary with 5GC. Do not call all NSA “LTE-core.”

Primary references: 3GPP TS 37.340 §4.2.1, §4.2.2, §10.2.1; TS 36.423 §8.7.4 and §9.1.4; TS 36.331 EN-DC RRC procedures. I would verify the exact current TS 36.331 clause number before citing it on screen.
---

## Triage (Claude, 2026-12-06)

Taken: the 5G-icon claim removed from hook and cards (a 5G icon does not prove EN-DC or an EPC core); "if it admits the request" added; scope limited to EN-DC; the hook now says non-standalone 5G can leave the LTE core in place.

Not added (no quotable source, expert-only): X2-C naming, MeNB/SgNB role naming, UE reconfiguration complete, SgNB reconfiguration complete, NR random access to the PSCell, bearer split options 3/3a/3x, and contrast with options 4 and 7. The description lists these as not covered. Codex's clause numbers (TS 37.340 4.2.1/4.2.2/10.2.1, 36.423 8.7.4/9.1.4) are not cited until opened.

Limit: single AI review; sources are one tutorial plus Wikipedia.
