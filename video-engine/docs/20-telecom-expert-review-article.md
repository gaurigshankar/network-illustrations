# Telecom expert review of the interview-basics article (docs/19)

Date: 2026-12-07. Reviewer: Codex (`codex exec`, read-only, high reasoning), prompted as a principal telecom architect. The article was written by an Opus subagent from memory (no web search). Codex has no web access either, so clause numbers and links in its output were not opened by us.

## Triage (Claude)

Verdict: the article needed fixes first. All 5 blockers and all majors were applied in `docs/19-telecom-interview-basics-article.md`; minors were applied where the fix was a wording hedge.

| Finding | Severity | Action |
|---|---|---|
| P-GW "effectively the default gateway" imports the Ethernet/ARP model | blocker | Reworded: PDN anchor and gateway toward the external network; reached over the EPS bearer and GTP-U, no ARP |
| NSA = EPC for all NSA users | blocker | Scoped to LTE-anchored EN-DC/Option 3; other NSA dual-connectivity options use 5GC |
| "5G icon describes the radio, not the core" | blocker | Replaced by: do not infer radio, core or NSA/SA from a status-bar icon |
| "site router reaches core, so not the backhaul" | blocker | Replaced: a correctly sourced user-plane test rules out total failure of that path only |
| "baseband turns packets into GTP-U" | major | Rewritten: the eNB/gNB user plane encapsulates in GTP-U (S1-U/N3) |
| Power: "every cell goes down" vs batteries | major | Rewritten: all power lost, not utility loss alone |
| Cell = one carrier in one sector | major | Scoped to conventional sectorised macro design |
| Baseband runs the whole stack; cell-site router universal; fibre weather-proof; TDD sync | major/minor | Rewritten with CU/DU split, deployment-specific hedges |
| "Only L2 header changes"; IPv4 host model; NAT vs NAPT; inbound; TCP vs QUIC | major/minor | Rewritten with TTL, NAPT, HTTP/3 caveat |
| LTE IPv6 allocation; address in attach signalling | major | IPv4 vs IPv6 (RA/SLAAC) separated |
| NSA: NR added by signal alone; cell selection compression; connected-mode network decides; X2 data forwarding | major/minor | Hedged: capability, measurements, policy, resources; conditional handover; forwarding optional |
| Slices: NSSF/AMF, RAN honour, transport mapping, promise breaks | major | Rewritten as operator and implementation choices; "may miss the SLA" |
| Latency: dominates page loads; IMT-2020 numbers without conditions | major | Hedged; conditions stated |
| Troubleshooting: scope proves layer; ping/traceroute as proof | major | Rewritten as hypotheses and probes |
| Rapid-fire repeats of the above | major | Same fixes applied in the rapid-fire list |

Open items: the specification names and clause numbers cited in the article (TS 36.300, 23.401, 37.340, 23.501, 38.300, 29.281, ITU-R M.2410, RFC 1812, RFC 9114) were not opened by us. A human telecom or 3GPP check is still advised before the videos are uploaded.

## Codex output (verbatim)

No files edited.

## Findings

### Part 1

- **Severity: major**  
  **Quote:** “The packet core … authenticates you, tracks you, gives you an IP address and is your exit to the internet.”  
  **Why:** These functions are split across network functions and vary by architecture. In 5GC, the AMF handles access/mobility, the SMF manages the PDU session/addressing, and a UPF may be a local breakout rather than “the” Internet exit.  
  **Corrected wording:** “The core authenticates and registers the UE, establishes its data session, and steers user traffic to the selected data network through a P-GW (LTE) or UPF (5G). The responsible functions and breakout point depend on the deployment.”

- **Severity: major**  
  **Quote:** “The baseband turns them into IP packets inside a GTP-U tunnel.”  
  **Why:** The UE’s IP packet already exists above the radio protocols. At the LTE eNB or 5G gNB user-plane termination, it is encapsulated in GTP-U/UDP/IP for S1-U or N3; a “baseband” is not necessarily that termination point in a split RAN.  
  **Corrected wording:** “The RAN recovers the UE’s IP packet from the radio protocols, then the LTE eNB or 5G gNB user-plane function encapsulates it in GTP-U over the S1-U or N3 transport path.”

- **Severity: minor**  
  **Quote:** “the reply comes back the same way to the right cell.”  
  **Why:** The Internet return path may differ, and the UE may have handed over to another cell before downlink traffic arrives.  
  **Corrected wording:** “Return traffic reaches the P-GW or PDU-session anchor and is delivered through the UE’s current serving RAN path.”

### Part 2

- **Severity: major**  
  **Quote:** “If power fails, every cell on the site goes down at once.”  
  **Why:** Loss of utility power is not loss of site power: the batteries should carry the DC bus without interruption, and a generator may extend runtime. The next bullets contradict this sentence.  
  **Corrected wording:** “If the site loses both its DC supply and its backup power, all dependent cells can go down; loss of utility power alone should transfer to batteries without interruption.”

### Part 3

- **Severity: major**  
  **Quote:** “A cell is … one carrier (frequency) in one sector.”  
  **Why:** This is a common macro-site planning shorthand, not a universal definition. A cell is a logical radio entity; sectors, carriers, beams, cells, and logical nodes do not have a fixed one-to-one mapping. Carrier aggregation, multi-band radios, shared RAN, and NR beamforming make the statement unsafe as a definition.  
  **Corrected wording:** “In a conventional sectorised macro design, one sector and one carrier layer commonly correspond to one cell. More generally, a cell is a logical radio entity with its own identity; the mapping to sectors, carriers, and hardware is deployment-specific.”

- **Severity: minor**  
  **Quote:** “every RAN KPI … is counted per cell.”  
  **Why:** Many KPIs are cell-level, but operators also report UE-, bearer-, sector-, site-, cluster-, and network-level metrics.  
  **Corrected wording:** “Many operational RAN KPIs are reported per cell, while others are reported per bearer, UE, site, cluster, or network.”

### Part 4

- **Severity: major**  
  **Quote:** “The baseband … runs the radio protocol stack: physical layer, scheduling, retransmissions, ciphering.”  
  **Why:** In a split 5G RAN, PHY/MAC/RLC are normally DU functions; PDCP/RRC are CU functions, and user/control-plane functions may be further split. Saying one “baseband” performs all of them obscures the CU/DU split the paragraph introduces.  
  **Corrected wording:** “The RAN functions implement the radio protocol stack. In a split 5G RAN, the DU commonly hosts lower-layer radio functions, while CU functions host higher-layer control and user-plane functions; the exact split is deployment-specific.”

- **Severity: major**  
  **Quote:** “The baseband hands IP packets, inside GTP-U tunnels, to the cell site router.”  
  **Why:** A separate cell-site router is not universal, and the S1-U/N3 GTP endpoint may be a centralised eNB/gNB CU-UP rather than equipment at the site. GTP-U is carried across transport; it is not inherently handed to a named “cell site router.”  
  **Corrected wording:** “The LTE eNB or 5G gNB user-plane termination sends GTP-U traffic across the transport network toward the S-GW or UPF. A cell-site router may provide that transport, depending on the deployment.”

- **Severity: minor**  
  **Quote:** “fibre (high capacity, weather-proof)”  
  **Why:** Fibre has high capacity and is not impaired by rain fade, but aerial fibre and outside plant can be cut, flooded, damaged, or lose power.  
  **Corrected wording:** “fibre (high capacity and not subject to RF rain fade, but still vulnerable to physical-route and power faults).”

- **Severity: minor**  
  **Quote:** “TDD needs accurate phase sync or neighbouring cells interfere.”  
  **Why:** The risk is specifically unsynchronised neighbouring TDD cells using relevant spectrum/time resources; frequency synchronisation also matters. It is not an unconditional property of every TDD deployment.  
  **Corrected wording:** “Where neighbouring TDD cells require aligned frame timing, accurate time/phase synchronisation prevents cross-link interference; the requirement depends on spectrum and deployment design.”

### Part 5

- **Severity: minor**  
  **Quote:** “Every IP device makes the same decision per packet.”  
  **Why:** The ARP/mask/default-gateway sequence describes an IPv4 host on a broadcast LAN, not every IP interface. Point-to-point links, tunnels, IPv6, and routers with explicit routes differ.  
  **Corrected wording:** “An IPv4 host on an Ethernet-like LAN normally makes this decision for locally originated traffic.”

- **Severity: major**  
  **Quote:** “Only the Layer 2 header changes hop by hop.”  
  **Why:** It contradicts the preceding TTL statement. IPv4 routers decrement TTL and update the IPv4 header checksum; MPLS, tunnelling, QoS marking, fragmentation, and NAT can add further changes. RFC 1812 explicitly requires forwarding routers to decrement TTL. [RFC 1812](https://www.rfc-editor.org/rfc/rfc1812.html)  
  **Corrected wording:** “The Layer-2 encapsulation changes at each routed hop. Routers also decrement IPv4 TTL or IPv6 Hop Limit; they normally preserve the IP source and destination addresses unless a function such as NAT or tunnelling changes them.”

### Part 6

- **Severity: minor**  
  **Quote:** “A NAT device rewrites the source address and port to a public pair.”  
  **Why:** Address-and-port translation is NAPT/PAT, not a property of every NAT. CGN commonly uses NAPT, but the terminology matters in an interview.  
  **Corrected wording:** “A CGN commonly performs NAPT: it translates the source address and usually the source port to a public address-and-port mapping.”

- **Severity: minor**  
  **Quote:** “unsolicited inbound connections cannot reach the phone.”  
  **Why:** They normally cannot traverse a CGN mapping, but static mappings, port-control mechanisms, relays, and operator-specific offerings exist.  
  **Corrected wording:** “Without an existing mapping or an explicitly configured inbound mechanism, unsolicited IPv4 inbound traffic normally cannot reach a UE behind CGNAT.”

- **Severity: major**  
  **Quote:** “Before data, the three-way handshake…”  
  **Why:** This is only true for a TCP-based connection. A website may use HTTP/3 over QUIC/UDP, which has no TCP three-way handshake. The current article frames TCP as the universal website path. [RFC 9114](https://www.rfc-editor.org/rfc/rfc9114.html)  
  **Corrected wording:** “For a TCP-based HTTPS connection, TCP uses SYN, SYN-ACK, ACK before normal application data. HTTP/3 instead uses QUIC over UDP with TLS 1.3 integrated into its connection setup.”

### Part 7

- **Severity: major**  
  **Quote:** “The P-GW allocates the IPv4 address (for IPv6, a /64 prefix the phone completes itself).”  
  **Why:** The LTE IPv6 flow is incomplete and misleading. The P-GW allocates or obtains the IPv6 /64; the UE configures an address using stateless autoconfiguration after Router Advertisement. The P-GW also supplies an interface identifier for the UE’s link-local address. [3GPP TS 23.401 §5.3.1](https://www.etsi.org/deliver/etsi_ts/123400_123499/123401/18.06.00_60/ts_123401v180600p.pdf#page=137)  
  **Corrected wording:** “For LTE IPv4, the P-GW normally allocates or obtains the address during default-bearer activation. For IPv6, it allocates or obtains a /64 prefix and advertises it; the UE configures its IPv6 address using stateless autoconfiguration.”

- **Severity: major**  
  **Quote:** “The address reaches the phone in attach signalling.”  
  **Why:** This is broadly true for IPv4, but not sufficient for the IPv6 model presented immediately before it: the IPv6 prefix is advertised after bearer establishment.  
  **Corrected wording:** “IPv4 addressing information can be delivered during default-bearer activation. IPv6 operation also uses Router Advertisement after bearer establishment.”

- **Severity: blocker**  
  **Quote:** “the P-GW … is effectively the phone’s default gateway.”  
  **Why:** This imports the Ethernet/ARP model from Part 5 into the EPS bearer model. The UE does not ARP for a P-GW or place an Ethernet frame directly on a P-GW LAN. A P-GW is the PDN anchor and external-network gateway, not an L2 next hop. This will be marked down by a packet-core interviewer unless heavily qualified.  
  **Corrected wording:** “The P-GW is the PDN anchor and the EPC’s gateway toward the selected external data network. Do not equate it with an Ethernet default gateway: UE traffic reaches it over the EPS bearer and GTP-U path.”

### Part 8

- **Severity: blocker**  
  **Quote:** “If you troubleshoot an NSA user as if they were on a 5G core, you look in the wrong place: their control plane is LTE and their core is the EPC.”  
  **Why:** This is false for NSA as a category. LTE-anchored EN-DC/Option 3 uses EPC, but NGEN-DC and NE-DC are NSA dual-connectivity architectures with 5GC. TS 37.340 distinguishes MR-DC with EPC from MR-DC with 5GC. [3GPP TS 37.340](https://www.etsi.org/deliver/etsi_ts/137300_137399/137340/18.07.00_60/ts_137340v180700p.pdf#page=12)  
  **Corrected wording:** “For LTE-anchored EN-DC/Option 3, LTE is the master node and the core is EPC. Do not generalise that to all NSA deployments: some NSA dual-connectivity options use 5GC.”

- **Severity: major**  
  **Quote:** “The phone attaches on LTE; the eNB adds the NR leg when NR signal is reported good.”  
  **Why:** NR measurement quality alone is not the decision. UE capability, configured measurements, a UE report, radio-resource availability, policy, and MeNB admission/selection also matter.  
  **Corrected wording:** “In LTE-anchored EN-DC, after capability exchange and configured NR measurements, the MeNB may add an NR secondary node when the report, policy, and available resources permit.”

- **Severity: blocker**  
  **Quote:** “The 5G icon describes the radio, not the core.”  
  **Why:** The icon is UE/operator UI policy. It does not reliably prove connected NR, EN-DC, NSA/SA, EPC, or 5GC.  
  **Corrected wording:** “Do not infer radio, core, or NSA/SA architecture from a status-bar icon; verify the serving-cell and core/session information.”

### Part 9

- **Severity: major**  
  **Quote:** “It selects a PLMN … measures cells using RSRP and RSRQ, and camps on a cell meeting the selection criterion.”  
  **Why:** It compresses PLMN selection, cell selection, and reselection too aggressively. The measurements and S-criteria are RAT- and configuration-specific; NR also uses SSB measurements and can use SINR.  
  **Corrected wording:** “After PLMN selection, the UE performs cell selection and reselection using RAT-specific measurements and broadcast priorities/thresholds. In LTE, Srxlev and Squal are derived from configured level and quality measurements such as RSRP and RSRQ.”

- **Severity: major**  
  **Quote:** “Connected mode: the network decides.”  
  **Why:** Normally the source node selects and commands handover, but conditional handover can preconfigure a target and the UE executes when a network-configured condition is met.  
  **Corrected wording:** “In connected mode, mobility is network-controlled: the network configures measurements and normally selects and commands the handover. Conditional handover is a network-configured exception in which the UE executes when a configured condition is met.”

- **Severity: minor**  
  **Quote:** “the source forwards buffered data.”  
  **Why:** Data forwarding is optional, not inherent to every X2 handover.  
  **Corrected wording:** “The source may forward buffered downlink data to the target, depending on the handover and bearer configuration.”

### Part 10

- **Severity: major**  
  **Quote:** “the NSSF and AMF pick allowed slices.”  
  **Why:** This loses the actual decision inputs and overstates NSSF’s role. Allowed NSSAI depends on subscription, requested NSSAI, location/TA availability, and operator policy; the NSSF assists selection where used.  
  **Corrected wording:** “The AMF determines the UE’s Allowed NSSAI using subscription, requested NSSAI, location, and policy; it can use the NSSF for slice-selection assistance and network-function discovery.” [3GPP TS 23.501](https://www.etsi.org/deliver/etsi_ts/123500_123599/123501/18.11.00_60/ts_123501v181100p.pdf#page=268)

- **Severity: major**  
  **Quote:** “the gNB must honour it in scheduling; transport must map it to VPNs, QoS or dedicated paths.”  
  **Why:** Neither resource reservation nor a particular transport mapping is a universal consequence of an S-NSSAI. Those are operator and vendor design choices; a slice can share RAN and transport resources.  
  **Corrected wording:** “The RAN receives slice information and applies the operator’s configured admission, QoS, and resource-management policy. Transport treatment, isolation, VPNs, QoS classes, and dedicated paths are implementation and operator choices, not mandatory properties of every slice.”

- **Severity: major**  
  **Quote:** “If one domain ignores it, the promise breaks there.”  
  **Why:** Too categorical. A service may still work but not meet an intended SLA, and the 3GPP slice scope does not compel one specific transport realisation.  
  **Corrected wording:** “If a domain lacks the required policy or resources, the service may fail to meet the slice’s intended SLA or isolation objective.”

### Part 11

- **Severity: minor**  
  **Quote:** “Bandwidth is bits per second.”  
  **Why:** In networking interviews, distinguish link capacity/rate from measured throughput. “Bandwidth” can also mean RF spectrum width.  
  **Corrected wording:** “In this context, link capacity is the maximum data rate in bit/s; achieved throughput can be lower because of protocol, radio, congestion, and server limits.”

- **Severity: major**  
  **Quote:** “Page loads are many small round trips … so latency usually dominates.”  
  **Why:** It is plausible but not generally true. Caching, HTTP/2 or HTTP/3 connection reuse, congestion, radio loss, server processing, and object size can dominate.  
  **Corrected wording:** “Page-load performance can be limited by latency, loss, congestion, server processing, or available throughput. Multiple round trips make latency especially important for cold, uncached, short exchanges.”

- **Severity: major**  
  **Quote:** “IMT-2020 sets radio user-plane latency targets of 4 ms (eMBB) and 1 ms (URLLC).”  
  **Why:** The numbers are real, but the missing conditions invite the usual false “5G equals 1 ms” claim. They are one-way radio-network contributions, evaluated for small packets under unloaded conditions and an active UE—not application or end-to-end latency. [ITU-R M.2410](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-M.2410-2017-PDF-E.pdf#page=8)  
  **Corrected wording:** “IMT-2020 evaluates one-way radio-network user-plane latency at 4 ms for eMBB and 1 ms for URLLC under defined unloaded, small-packet, active-UE conditions. These are not end-to-end Internet guarantees.”

### Part 12

- **Severity: major**  
  **Quote:** “One user suggests device or subscription; one cell suggests radio; a whole site suggests power, transport or baseband; a region suggests aggregation or core.”  
  **Why:** Scope narrows hypotheses; it does not identify the fault domain. A cell issue can be transport/VLAN/configuration, and a regional symptom can arise from RAN software or a shared external dependency.  
  **Corrected wording:** “Scope narrows the hypothesis set: one user, cell, site, or region suggests different shared dependencies, but does not prove the owning layer. Confirm with alarms, counters, traces, and comparable test points.”

- **Severity: blocker**  
  **Quote:** “if the site router reaches the core, it is not the backhaul.”  
  **Why:** It only proves that one probe succeeded on one path. Management and user-plane traffic may use different VRFs, VLANs, source interfaces, QoS classes, tunnel endpoints, MTUs, or partially failed paths. Ping can also succeed while data is impaired.  
  **Corrected wording:** “If a correctly sourced test from the relevant user-plane VRF reaches the relevant core endpoint, it rules out a total failure of that tested path. It does not rule out partial loss, QoS/MTU faults, tunnel faults, or a different user-plane forwarding path.”

- **Severity: major**  
  **Quote:** “IP reachability (ping, traceroute), then core attach and bearers.”  
  **Why:** ICMP/traceroute are useful probes, not proof of user-plane health; they may be filtered, rate-limited, or forwarded differently.  
  **Corrected wording:** “Use ping and traceroute as controlled probes, alongside interface/error counters, route/VRF checks, tunnel and bearer state, packet loss/latency tests, and application or synthetic-user tests.”

## Rapid-fire section: corrections required for consistency

- **Severity: major**  
  **Quote:** “cell one carrier in one sector”  
  **Why / corrected wording:** Repeats Part 3’s non-universal definition. Use: “In a conventional sectorised macro design, a sector/carrier layer commonly maps to a cell; the standards-level mapping to sectors and hardware is deployment-specific.”

- **Severity: major**  
  **Quote:** “Fronthaul (CPRI/eCPRI)”  
  **Why / corrected wording:** CPRI/eCPRI are common possibilities, not the definition of fronthaul. Use: “Fronthaul is the transport between radio and distributed baseband functions; CPRI, eCPRI, O-RAN Open Fronthaul, and vendor-specific implementations are possible.”

- **Severity: major**  
  **Quote:** “destination IP unchanged.”  
  **Why / corrected wording:** Add “in ordinary routing, absent NAT or tunnelling,” and mention TTL/Hop Limit changes.

- **Severity: blocker**  
  **Quote:** “Usually EN-DC … on the EPC.”  
  **Why / corrected wording:** Scope it: “A common LTE-anchored NSA deployment is EN-DC/Option 3, with an LTE master node and EPC; other NSA dual-connectivity deployments use 5GC.”

- **Severity: major**  
  **Quote:** “configured across RAN, transport and 5G core.”  
  **Why / corrected wording:** This restates the false mandatory transport mapping. Use: “identified and selected in the 5GS; the operator may coordinate RAN, transport, and core treatment to meet a service objective.”

## Five riskiest claims

1. “The P-GW … is effectively the phone’s default gateway.”
2. “Their control plane is LTE and their core is the EPC” for all NSA users.
3. “The 5G icon describes the radio, not the core.”
4. “If the site router reaches the core, it is not the backhaul.”
5. “The baseband turns them into IP packets inside a GTP-U tunnel.”