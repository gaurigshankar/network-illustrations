# Codex review of the 3G (WCDMA) candidate Shorts (2026-12-22)

Reviewer: Codex acting as principal telecom architect, read-only, no web access (its links are its own and were not opened by us). Input: the first draft of 88 candidates in `data/series/3g-wcdma.json`. Triage by the agent: every finding was applied to the tracker (titles and ideas rescoped to avoid false absolutes, order fixed, missing topics added, duplicates given distinct purposes). Not added on purpose: "HSPA+ carefully scoped" in Chapter 3 (06-09 is the single HSPA+ Short, as the review itself recommends), "LTE uplink is SC-FDMA, not OFDMA" (covered by 06-04), "CSFB, VoLTE and SRVCC" (covered by 06-07), "Idle reselection vs connected-mode inter-RAT" in Chapter 6 (06-08 covers the 3G to 4G case; 05-15 covers 2G/3G). 17 new items were added. The tracker is now 105 Shorts in teaching order. None is expert-reviewed yet.

## Verbatim Codex output

The syllabus has a solid backbone, but several short ideas would teach the wrong mental model unless tightened. Baseline to preserve: Release 99 introduced WCDMA/UTRAN; Release 5 HSDPA, Release 6 HSUPA, and Release 7 HSPA+. UTRA FDD uses 3.84 Mcps with nominal 5 MHz channel spacing. [3GPP release timeline](https://www.3gpp.org/img/pdf/2009_10_3gpp_imt.pdf#page=9), [3GPP UTRA parameters](https://www.3gpp.org/ftp/tsg_Ran/tsg_Ran/TSGR_05/Docs/Pdfs/rp-99501.pdf#page=22)

1. **3G-01-02 — major.** “GSM carried voice and SMS on circuit-switched channels” is **likely false** as written: GSM voice uses a CS bearer, but SMS is principally signalling-plane service, not a circuit-switched traffic channel. Fix: say GSM was optimized for CS voice and SMS signalling; circuit-switched data reserved a traffic channel.

2. **3G-01-03 — major.** “A phone call used a whole channel” is misleading. A GSM call normally occupies a time slot / traffic channel within a 200 kHz RF carrier, not the entire RF carrier. Fix title to “Why circuit-switched data was inefficient for bursts.”

3. **3G-01-05 — blocker.** “One global standard” is **likely false**. IMT-2000 was a standards family, including UMTS/WCDMA and cdma2000, rather than one air interface. Fix: “Common 3G goals, not one global radio standard.”

4. **3G-01-06 / 3G-01-07 — minor.** These are useful, but 01-06 must immediately precede 01-07: first explain IMT-2000 as a family, then compare the two principal families. Do not imply UMTS and cdma2000 are interoperable merely because both use CDMA.

5. **3G-01-08 / 3G-01-09 — major.** Require exact mapping: R99 = WCDMA/UTRAN baseline; R5 = HSDPA; R6 = HSUPA; R7 = HSPA+. “Release 99 was the first UMTS release” is acceptable only as “the first 3GPP 3G release”; UMTS work predates 3GPP’s release naming. [3GPP Release 1999](https://www.3gpp.org/specifications-technologies/releases/release-1999)

6. **3G-01-10 — minor.** “3G needed new spectrum” is too categorical. Many deployments used new paired spectrum, while others refarmed existing bands, notably 900 MHz. Fix: “Why WCDMA needed a new 5-MHz radio carrier—even when operators refarmed spectrum.”

7. **3G-01-12 — major.** “Keeps an IP session without holding a dedicated channel” is broadly sound, but “always-on” must not mean continuously radio-connected. A PDP context may remain active while the UE releases dedicated radio resources. Fix narration to distinguish PS session state from an RRC/DCH connection.

8. **Chapter 1 missing — major.** Add:
   - “UMTS FDD and TDD: two UTRA modes”
   - “What changed in Release 99: UTRAN plus CS and PS core domains”
   - “Attach, PDP context, and radio connection: three different things”

9. **3G-02-01 / 3G-02-02 — major.** A Node B is not synonymous with a “cell site”: one physical site may host sectors/cells and equipment relationships vary. “RNC: the brain” is a risky metaphor, especially with HSDPA/HSUPA moving scheduling functions toward Node B. Fix: describe the RNC as the UTRAN controller for RRC, admission/load control, mobility and radio-bearer control; explicitly say the Node B handles physical radio and gained fast scheduling/HARQ roles in HSPA.

10. **3G-02-04 / 3G-02-05 — blocker.** Treating “Iu” as one generic link is misleading. There are separate **Iu-CS** (RNC to CS core) and **Iu-PS** (RNC to SGSN) interfaces. Fix the item to name both, then show Iub, Iur, Iu-CS, and Iu-PS. [3GPP TS 25.401 record](https://portal.3gpp.org/desktopmodules/Specifications/SpecificationDetails.aspx?specificationId=1184)

11. **3G-02-06 — major.** “MSC … for voice calls and SMS routing” is too loose. The MSC/VLR handles CS call control and mobility; SMS involves the SMSC and signalling routes, and Release 4 can split MSC Server and Media Gateway. Fix either scope it to “CS call control” or add the SMS caveat.

12. **3G-02-10 / 3G-02-11 — major.** “Step by step” is too broad for 30 seconds and risks conflating service establishment with user-plane routing. A voice call needs registration, RRC/RAB setup and CS call control; data needs attachment and PDP-context activation before packets follow the shown route. Fix titles to “After setup: where a voice bearer runs” and “After PDP activation: where an IP packet runs.”

13. **3G-02-12 / 3G-02-13 — blocker.** “An APN picks the GGSN and the service” is **likely false** as stated. The UE requests an APN identifying an external PDN/service; the SGSN applies subscription/selection rules and derives/selects the GGSN. A PDP context includes more than “an IP session”: PDP type/address, APN, negotiated QoS, and core-network context. [3GPP TS 23.060, APN/GGSN selection](https://www.3gpp.org/ftp/tsg_sa/tsg_sa/TSGS_06/Docs/PDF/SP-99538.pdf#page=154)

14. **3G-02-14 — minor.** Good advanced topic, but move it directly after 02-04, because it explains Iur. State that SRNC/DRNC are connection roles, while CRNC is the controlling role for a cell/Node B configuration; do not imply all three are always present.

15. **3G-02-15 — major.** “ATM then IP” is too universal. Early UTRAN commonly used ATM transport, and IP transport became available/adopted, but migration timing was operator/vendor-specific. Fix: “Why early UTRAN commonly used ATM—and how IP transport entered later.”

16. **Chapter 2 missing — major.** Add:
   - “Iu-CS vs Iu-PS: one RNC, two core-domain exits”
   - “Radio bearer, RAB, and PDP context: three layers that people confuse”
   - “Gn/Gp and GTP: how SGSN reaches GGSN”
   - “Why Iur matters: soft handover across RNCs”

17. **3G-03-03 / 3G-03-05 — major.** “Turning one bit into many chips” and “higher SF … more protection” oversimplify physical-layer processing. In WCDMA, spreading is applied to modulated symbols; channel coding is a separate protection mechanism. Higher spreading factor implies lower symbol rate and more processing gain, not automatic error protection. Fix those terms before scripting.

18. **3G-03-06 / 3G-03-07 — blocker.** “Channelisation codes separate users in one cell” is only safely true for downlink orthogonal channels. Uplink users are not mutually orthogonal in the same way. Downlink scrambling is cell-specific; uplink scrambling is normally UE-specific. Fix: “Channelisation creates orthogonal physical channels; scrambling distinguishes transmissions/cells or UEs. They solve different problems.”

19. **3G-03-08 — major.** “Codes and power separate [neighbouring cells]” is incomplete. Frequency reuse one depends on spreading/despreading plus strict interference and power-control management; scrambling codes do not make inter-cell interference disappear.

20. **3G-03-09 / 3G-03-10 — duplicate, major.** Keep both only if 03-10 gives the symptom/near–far mechanism and 03-09 gives the closed-loop remedy. Otherwise merge. Teaching order should be 03-10 then 03-09.

21. **3G-03-12 — major.** “Connected to two cells at once” is too narrow. A UE can have multiple active-set cells; soft handover is principally UTRA FDD and may involve softer handover between sectors of a Node B. Fix to “one or more active-set cells.”

22. **3G-03-14 — major.** “The 2100 MHz core band” is regionally biased. Band I is important in many markets, but not universal; UMTS also used Bands II, V, VIII and others. Give exact Band I paired ranges if used, and frame 900 MHz as Band VIII/refarming. [3GPP band and channel-arrangement material](https://www.3gpp.org/ftp/tsg_t/tsg_t/tsgt_26/docs/pdf/TP-040234.pdf#page=69)

23. **3G-03-16 — major.** “Node B takes over scheduling” is good shorthand for HSDPA, but the explanation must include MAC-hs, 2 ms TTI, HARQ and adaptive modulation/coding—or avoid “shorter frames” as a standalone claim. It duplicates 01-09, 04-10, and 06-09 unless each has a defined purpose.

24. **Chapter 3 missing — major.** Add:
   - “CPICH: the pilot a UE measures”
   - “RRC states: Idle, Cell_FACH, and Cell_DCH”
   - “HSUPA: what changed on the uplink”
   - “HSPA+: higher-order modulation, MIMO, and dual carrier—carefully scoped”
   - “RACH: how a UE first asks for uplink access”

25. **3G-04-02 — major.** Correct only when scoped: 3G-324M is a circuit-switched multimedia/video-call framework. It is not true that every video call made while on 3G was CS; packet/IP video also existed. Fix title to “3G-324M: the circuit-switched video-call model.”

26. **3G-04-03 — major.** “MMS … on packet data” is too absolute. MMS commonly used a WAP/HTTP path over a packet bearer, but bearer/network implementation history varies. Fix: “How MMS typically used the packet-data path to reach an MMSC.”

27. **3G-04-06 / 3G-04-07 — major.** Do not claim that an app category maps directly to a UMTS QoS class. The four R99 traffic classes—conversational, streaming, interactive, background—are QoS abstractions with attributes; actual bearer policy and application treatment varied. “Mobile TV” can mean unicast streaming or MBMS. Split those ideas.

28. **3G-04-08 — blocker.** “Even on 3G, voice used the circuit domain, not IP” is **likely false** as an absolute claim. R99 telephony commonly used CS; later UMTS networks could support IMS/packet voice. Fix: “Why conventional 3G voice was usually circuit-switched.”

29. **3G-04-09 — major.** AMR is not uniquely “the codec behind 3G voice”; it was used across GSM/UMTS, and AMR-WB is separate. “Rates adapt” needs careful wording: network/terminal mode adaptation and codec-mode control select modes; it is not a magical continuous radio-rate adaptation. Fix title to “AMR: the speech codec used across GSM and UMTS.”

30. **3G-04-05 / 3G-04-13 / 3G-04-14 — minor.** These are product-history topics, not strong 3G engineering topics, and are vague to source without narrowing to a vendor/service/time period. Replace at least one with “RAB and QoS: how a service request becomes a radio bearer.”

31. **Chapter 4 ordering and missing — major.** Put 04-07 before streaming/video claims; put conventional CS voice before AMR and 3G-324M; put HSPA before laptop/dongle usage. Add:
   - “RAB and QoS: how services become bearers”
   - “IMS packet voice versus conventional CS voice”
   - “MBMS versus unicast streaming”

32. **3G-05-03 / 3G-05-04 — blocker.** RSCP and Ec/No need their CPICH scope. In common WCDMA drive-test usage, **CPICH RSCP** is received CPICH code power, while **CPICH Ec/No** is CPICH energy-per-chip relative to total received wideband power density—including interference and thermal noise. “Pilot energy against total noise” is misleading. Fix the titles accordingly.

33. **3G-05-08 — major.** “Pilot pollution” is useful field shorthand, but not a universal single failure diagnosis. Define it operationally as multiple comparable CPICHs creating an oversized/unstable candidate or active set and extra interference/handovers; do not make it the automatic explanation for bad Ec/No.

34. **3G-05-10 — major.** “The four usual suspects” is too categorical and likely unsourceable across vendors. Missing neighbours, coverage and interference are candidates, but transport, RNC/core faults, parameter errors and UE issues also cause drops. Fix to “Four radio-side hypotheses to test first.”

35. **3G-05-11 — blocker.** “If the target is not on the list, the phone cannot use it” is **likely false** as an absolute. A missing configured neighbour normally prevents measurement/reporting-based handover to that target, but directed/blind procedures and implementation-specific mechanisms exist. Fix to “A missing neighbour can prevent normal measurement-based handover.”

36. **3G-05-13 — major.** “Power and code limits” mixes distinct bottlenecks. Uplink capacity is primarily interference/noise-rise and UE power limited; downlink has transmit-power and channelisation-code-tree limits; HSDPA adds its own shared-resource behaviour. Split it into uplink and downlink videos.

37. **3G-05-15 — major.** Idle UEs perform **cell reselection**; connected UEs may undergo **inter-RAT handover**. A CS call falling from UMTS to GSM is not simply “reselection.” Fix title to “Idle reselection versus connected-mode 2G/3G handover.”

38. **3G-05-16 — major.** CSSR and drop rate are KPI families, not universal fixed definitions. Their numerator/denominator and included procedures vary by operator/vendor. Fix to “How drive tests and KPIs complement each other,” with explicitly local KPI definitions.

39. **Chapter 5 missing/order — major.** Put RSCP/Ec/No before interpreting weak-signal symptoms, then coverage/interference, then handover, then congestion. Add:
   - “Active set and soft-handover failure”
   - “Downlink interference versus uplink noise rise”
   - “A radio problem or a packet-core problem? First isolation steps”

40. **3G-06-02 / 3G-06-03 — major.** LTE is flatter in the RAN, but “flat all-IP” is too casual: LTE has an eNodeB plus MME control plane and S-GW/P-GW user-plane roles. The eNodeB owns RRC and much radio control, but not all control; the MME has mobility, session and security-control roles. Fix the comparison accordingly.

41. **3G-06-04 — blocker.** “OFDMA vs CDMA” is **likely false/incomplete** if presented as the LTE air interface. LTE downlink uses OFDMA; LTE uplink uses SC-FDMA/DFT-s-OFDM. Fix title to “WCDMA versus LTE radio: downlink OFDMA and uplink SC-FDMA.”

42. **3G-06-06 — blocker.** “EPC replaces SGSN and GGSN with S-GW and P-GW” is **likely false** as a direct two-for-two mapping. MME takes major mobility/control-plane functions; S-GW is user-plane anchor; P-GW is the closest GGSN analogue. SGSNs/GGSNs can remain for 2G/3G and interworking.

43. **3G-06-07 / 3G-06-08 — major.** Keep CSFB, VoLTE, and inter-RAT mobility separate. CSFB moves a UE to 2G/3G CS service for a call; VoLTE uses IMS; mobility can be idle reselection, packet handover, CSFB, or SRVCC depending on deployment. One “3G to 4G handover” video is too broad.

44. **3G-06-10 — blocker.** “Same SIM, different network: what carries over” is **likely false** if it promises universality. LTE requires suitable USIM support/provisioning; HLR/HSS data continuity and authentication arrangements are operator-specific. Fix to “Why a 3G subscription often carried into LTE—and what had to be provisioned.”

45. **3G-06-13 — major.** A translation table can work only if labelled “rough functional analogies, not one-to-one replacements.” RNC→eNodeB is partial; SGSN→MME plus S-GW is split; GGSN→P-GW is closest.

46. **Chapter 6 duplicate/order — major.** 06-09 duplicates 01-09, 03-16 and 04-10; retain only one HSPA+ episode and make it the bridge from WCDMA to LTE. Recommended order: 06-01 → HSPA+ bridge → 06-02/03/06 architecture → 06-04 radio → latency → voice choices → inter-RAT mobility → refarming/shutdowns.

47. **Chapter 6 missing — major.** Add:
   - “LTE control plane versus user plane: eNodeB, MME, S-GW, P-GW”
   - “LTE uplink is SC-FDMA, not OFDMA”
   - “CSFB, VoLTE, and SRVCC: three different voice stories”
   - “Idle reselection versus connected-mode inter-RAT handover”

The highest-priority fixes are 01-02, 01-05, 02-04, 02-13, 03-06/07, 04-08, 05-03/04, 05-11, 06-04, 06-06, and 06-10. Those are the items most likely to leave an interview learner with a materially wrong UMTS/LTE mental model.