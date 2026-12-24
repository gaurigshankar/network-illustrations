# 3G chapter 2, batch 3 (T058-T060): web-enabled Codex review, 2026-12-24

Method as in docs/31 and docs/32: Claude fetched the HTML sources (Electronics Notes UMTS architecture page, Wikipedia MSC), Codex ran with `--search` and opened 3GPP/ETSI PDFs (TS 23.002, 23.060, 33.102, 32.250). Codex's 3GPP quotes are not machine-verified; the citation checker only verifies the HTML excerpts.

First-pass verdicts: T058 FIX FIRST, T059 FIX FIRST, T060 FIX FIRST (one blocker).

| Episode | Finding | Severity | Applied |
|---|---|---|---|
| T058 | "essentially the same as in GSM" hides the Release 4 MSC Server / CS-MGW split | major | Phrase removed; narration says "classic 3G core"; description states the split is not covered |
| T058 | "takes care of charging" too broad | minor | Dropped |
| T058 | Gateway MSC framing misses HLR interrogation | minor | Kept source wording ("effectively the interface"); caveat only |
| T059 | "providing the required QoS" and "pipes" overstate the SGSN; PDP context also lives in MS and GGSN | major | Both removed |
| T059 | GGSN "checks the user is active" is really an active PDP context (else network-requested activation) | major | Narration says "a user with an active session"; description lists network-requested activation as not covered |
| T059 | "very sophisticated router" hand-wavy | minor | Now "like a gateway router" |
| T059 | SGSN and GGSN can be one physical node | minor | Caveat in description; "two key nodes" |
| T060 | HLR "routes calls to the RNC/Node B" | blocker | Claim and beat removed |
| T060 | EIR "decides"; white/grey/black lists | major | Now "helped the network decide", IMEI added; lists named as not covered |
| T060 | EIR is not subscriber data | minor | b01 reworded to "core functions" |
| T060 | AuC key | none | Accurate |

Re-run: all three rebuilt, 31 checks pass, edge margin clear. Not yet re-reviewed by Codex after the fixes, and not reviewed by a human telecom engineer.

## Re-reviews (same day)

Pass 2 (still FIX FIRST on all three): T058 Gateway MSC "way out" misstates its incoming-call role (GMSC removed from the video, replaced by an Iu-CS beat); T059 "active session" is not the 3GPP condition (now "activated PDP context", TS 23.060 clause 9.6); T060 "last known location" belongs to the VLR (HLR now described only as holding administrative subscriber information; IMEI beat added).

Pass 3: T058 PUBLISH, T060 PUBLISH, T059 FIX FIRST: the normal path via the SGSN is not universal because of the optional Direct Tunnel (TS 23.060 clause 15.6). Applied: narration says "Normally", on-screen "normally: activated PDP context", description lists Direct Tunnel as not covered. T059 was not sent for a fourth pass.

Final state: T058, T059, T060 rebuilt, 31 checks pass each. Codex's 3GPP quotes are not machine-verified. No human telecom review yet. No gates approved.
