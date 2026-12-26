# Telecom engineering basics for an interview: from the phone to the website and back

*A packet's journey in 12 parts, for anyone preparing for a cell-site, RAN (Radio Access Network), transport, core or IP (Internet Protocol) engineer interview.*

Read it once as one story, then use each part alone as a 30-second answer. Where a value depends on vendor or configuration, it says "implementation dependent", which in an interview is a strong answer.

## Playlist map

| Part | Title | Existing episodes that cover it |
|---|---|---|
| 1 | The roadmap: one tap, six stops | NEW (T009, T007 as "watch next") |
| 2 | Power and radios at the cell site | T005, T004 |
| 3 | Sectors and cells | T006 |
| 4 | Baseband and backhaul: leaving the site | T002, T038 |
| 5 | Local or remote? ARP, default gateway, next hop | T024, T026 + NEW companion ("next hop and longest prefix match") |
| 6 | NAT and the TCP handshake | T023, T008 |
| 7 | How a phone gets its IP address: attach, S-GW, P-GW | T022, T026 |
| 8 | eNB, gNB and non-standalone 5G (EN-DC) | T031, T032 |
| 9 | Picking a cell and handing over | T034, T035 |
| 10 | Network slices | T033 |
| 11 | Bandwidth, latency and the latency budget | T012 + NEW companion ("the latency budget") |
| 12 | The troubleshooting method, and answering in the room | NEW (method) + NEW (interview wrap-up) |

NEW episodes for a coherent playlist: 5 (roadmap, next hop, latency budget, troubleshooting method, interview wrap-up).

---

## Part 1. The roadmap: one tap, six stops

**Why interviewers ask this:** "What happens when you open a website on your phone?" shows in two minutes whether you see the whole system or only your own box.

**The explanation.** If you cannot place a fault on the end-to-end path, you troubleshoot the wrong team's equipment. Learn the path as six stops:

1. **The phone (UE, User Equipment)** asks DNS (Domain Name System) for the website's IP address, then opens a connection to it.
2. **The radio link** carries bits over the air to an antenna on a cell site.
3. **The cell site** turns radio signals into packets: radio unit, baseband, cell site router.
4. **Backhaul (transport)** carries packets over fibre or microwave to aggregation and the core.
5. **The packet core** (EPC, Evolved Packet Core, for 4G LTE (Long Term Evolution); 5GC, 5G Core, for standalone 5G) authenticates and registers you, sets up your data session, and steers your traffic to the selected data network through a P-GW (4G) or UPF (5G). Which functions do this, and where traffic breaks out to the internet, depends on the deployment.
6. **The internet and the server.** Routers forward to the server; the reply returns through the same core gateway, though the internet path is not guaranteed to be identical.

Two more ideas: the **control plane** (signalling that sets things up) is separate from the **user plane** (your data), and between site and core your packet rides in a GTP-U (GPRS Tunnelling Protocol, User plane) tunnel.

**Common wrong answer:** "The tower sends it to the website." The tower holds antennas; the packet's exit to the internet is a core gateway.

**Strong answer in 30 seconds:** "The phone resolves the name with DNS and sends packets over the radio to a cell. The RAN recovers your IP packet from the radio protocols, and the eNB or gNB user plane wraps it in a GTP-U tunnel, carried over transport to the core. The core gateway, the P-GW in 4G or UPF in 5G, steers it to the internet, and the reply returns to the gateway and is delivered through the phone's current serving cell. Control signalling set all this up before the first data packet moved."

**Bridge to next part:** Every stop needs electricity first, so the journey starts at the bottom of the tower.

VIDEO IDEA: A glowing dot travels through six labelled icons (phone, waves, site, fibre, core, server) and back, with "control" and "user" as two coloured lanes.

SOURCES TO CITE: 3GPP TS 23.401, 3GPP TS 23.501, 3GPP TS 29.281 (GTP-U), RFC 1034 and RFC 1035 (DNS).

---

## Part 2. Power and radios at the cell site

**Why interviewers ask this:** Field roles spend much of their time on power and radio faults, so interviewers check you know what is on the site and why.

**The explanation.** If a site loses all its power, every cell on it goes down at once. Losing the utility supply alone should not, because power is designed in layers:

- **Mains AC (alternating current)** feeds **rectifiers** that convert it to DC (direct current). Telecom equipment commonly runs on -48 V DC; the exact design is implementation dependent.
- **Batteries** on the DC bus take over instantly when mains fails; how long they last depends on capacity and load.
- Many sites add a **generator**; whether one exists depends on operator and location.

On top of that power sits the radio chain:

- The **radio unit** (RRU, Remote Radio Unit, or RRH, Remote Radio Head) converts digital samples to high-power RF (radio frequency) and back. It is usually on the tower near the antenna, to keep lossy RF cable short, and connects to the baseband by fibre.
- In many 5G massive MIMO (Multiple Input, Multiple Output) deployments, radio and antenna are one **AAU (Active Antenna Unit)**.
- **Status LEDs** show the radio's state, but colours and blink patterns are vendor specific: read the light, then confirm with the alarm list and vendor manual.

**Common wrong answer:** "The radio is in the cabinet and the antenna just reflects the signal." On modern sites the radio is usually up the tower, and the antenna shapes the signal.

**Strong answer in 30 seconds:** "Rectifiers turn grid AC into DC, typically -48 V, with batteries on the DC bus for instant backup and often a generator for long outages. The radio unit sits near the antenna to cut RF losses and talks to the baseband over fibre. LED meanings are vendor specific, so I confirm them against alarms and the manual."

**Bridge to next part:** One site usually has several antennas pointing different ways, and that is where "cells" come from.

VIDEO IDEA: Tower cutaway: grid line feeds a rectifier, batteries light up when the grid goes dark, current climbs to a radio unit whose LED blinks.

SOURCES TO CITE: ETSI EN 300 132-2 (-48 V DC power interface), vendor radio unit hardware manuals.

---

## Part 3. Sectors and cells

**Why interviewers ask this:** Mixing up site, sector, cell and base station is the fastest way to sound junior, and every RAN KPI (Key Performance Indicator) is commonly reported per cell, though others are reported per bearer, UE, site, cluster or network.

**The explanation.** If you report "site down" when one cell is down, the wrong team gets the ticket.

- A **site** is the location.
- A **sector** is a direction of coverage. Three sectors of roughly 120 degrees is common, but it is a design choice; omni and six-sector sites exist.
- A **cell** is what a phone connects to: in a conventional sectorised macro design, one carrier (frequency) in one sector (the mapping to sectors and hardware is deployment specific), with a local **PCI (Physical Cell Identity)** and a global ID (ECGI, E-UTRAN Cell Global Identifier, in LTE; NCGI, NR Cell Global Identifier, in 5G NR (New Radio)).
- A **base station** (eNB in LTE, gNB in 5G) is the logical node that runs the cells: three sectors times two carriers is six cells. So a cell is not "a gNB's coverage area".

**Common wrong answer:** "A cell is the area one tower covers" or "one gNB is one cell."

**Strong answer in 30 seconds:** "A site is the location, a sector is a direction, often three of about 120 degrees, and in a conventional macro design a cell is one carrier in one sector with its own PCI and global ID. One eNB or gNB serves many cells. Coverage, load and many KPIs are per cell, so one cell can fail while the rest of the site is fine."

**Bridge to next part:** Whichever cell carried the packet, the radio hands it to the baseband, which must get it off the site.

VIDEO IDEA: Top view of a tower with three coloured 120-degree wedges; each splits into two stacked layers and a counter reads "cells: 6, base stations: 1".

SOURCES TO CITE: 3GPP TS 36.300, 3GPP TS 38.300, 3GPP TS 36.211 and TS 38.211 (physical layer, PCI).

---

## Part 4. Baseband and backhaul: leaving the site

**Why interviewers ask this:** Transport faults look like radio faults to customers, so interviewers check you know where RAN ends and transport begins.

**The explanation.** If backhaul breaks, every cell can look perfect on air and still carry no traffic.

- The **baseband** (BBU, Baseband Unit; in 5G often split into DU, Distributed Unit, and CU, Central Unit) hosts the radio protocol stack. In a split 5G RAN the DU commonly hosts the lower layers (physical layer, scheduling, retransmissions) and the CU the higher ones (such as ciphering in PDCP); the exact split is deployment specific. Radio unit to baseband is **fronthaul**, commonly CPRI (Common Public Radio Interface) or eCPRI (enhanced CPRI). DU to CU, if split, is often called **midhaul**.
- The eNB or gNB user plane sends GTP-U traffic across the transport network toward the S-GW or UPF. A **cell site router** commonly provides that transport at the site, but the GTP endpoint may be centralised, depending on the deployment; **backhaul** is the links to aggregation routers and the core.
- Backhaul is usually **fibre** (high capacity and not subject to RF rain fade, but still exposed to cuts, flooding and power faults) or **microwave** (quick where fibre is unavailable, needs line of sight, capacity can drop in heavy rain at higher frequencies).
- The site needs **timing**, from GNSS (Global Navigation Satellite System) or PTP (Precision Time Protocol, IEEE 1588). TDD (Time Division Duplex) cells that neighbour each other need aligned frame timing, so accurate phase sync prevents interference; the need depends on spectrum and design.
**Common wrong answer:** "Backhaul is the cable from radio to baseband." That is fronthaul.

**Strong answer in 30 seconds:** "Radio to baseband is fronthaul, CPRI or eCPRI over fibre. The RAN runs the radio stack and sends user traffic in GTP-U tunnels, commonly via the site router; backhaul, fibre or microwave, carries them to aggregation and core. Sync comes from GNSS or PTP, critical for TDD. If backhaul fails, radios can look healthy and carry nothing."

**Bridge to next part:** The site router has a packet. First it must answer what every IP device asks: is the destination on my own link?

VIDEO IDEA: A packet slides down a "fronthaul" fibre into a baseband box, gets a "GTP-U" envelope, and leaves a router onto two roads labelled "fibre" and "microwave".

SOURCES TO CITE: 3GPP TS 38.401 (CU/DU), CPRI and eCPRI specifications, IEEE 1588, ITU-T G.8275.1, 3GPP TS 29.281.

---

## Part 5. Local or remote? ARP, the default gateway and the next hop

**Why interviewers ask this:** Most IP faults on site routers and core interfaces come down to address resolution, gateways or routes.

**The explanation.** If a device has the wrong mask, gateway or route, it cannot reach anything off its subnet, or it black-holes traffic. An IPv4 host on an Ethernet-like LAN makes this decision per locally originated packet:

1. **Is the destination on my subnet?** Compare it with my address and mask.
2. **If yes, deliver directly.** Find the destination's MAC (Media Access Control) address with **ARP (Address Resolution Protocol)**: broadcast "who has 10.0.0.5?", the owner replies, the answer is cached. IPv6 uses **Neighbor Discovery** instead.
3. **If no, send to the default gateway** (the router on my subnet). I ARP for the gateway's MAC, not the destination's. The IP destination stays unchanged; only the Ethernet frame is addressed to the gateway.
4. **Each router repeats the choice** using **longest prefix match**: 10.1.2.0/24 beats 10.0.0.0/8, which beats the default 0.0.0.0/0. It decrements the TTL (Time To Live) and forwards to the **next hop**. At TTL zero the packet is dropped and an ICMP (Internet Control Message Protocol) message is usually returned, which is how **traceroute** maps the path.

**Common wrong answer:** "It ARPs for the website" or "each router rewrites the destination IP to the next hop." You only ARP on your own link, and routing changes only the Layer 2 frame.

**Strong answer in 30 seconds:** "The host checks whether the destination is in its subnet. If yes, it ARPs for that MAC and sends directly; if not, it ARPs for the default gateway and sends there, destination IP unchanged (absent NAT or tunnelling). Each router does longest prefix match, decrements TTL and forwards to the next hop. The Layer 2 header is rewritten at every hop, and each router also decrements TTL; IP addresses stay unchanged unless NAT or tunnelling intervenes."

**Bridge to next part:** The packet reaches the operator's edge carrying a private address the internet cannot route back to. Enter NAT.

VIDEO IDEA: A packet at a fork asks "same street?": one arrow to a neighbour's door (ARP), the other to a "default gateway" gate whose signpost lists /24, /8 and /0, with the longest lit.

SOURCES TO CITE: RFC 826 (ARP), RFC 4861 (Neighbor Discovery), RFC 791 (IPv4), RFC 1812 (IPv4 routers), RFC 4632 (CIDR), RFC 792 (ICMP).

---

## Part 6. NAT and the TCP handshake: reaching the website

**Why interviewers ask this:** NAT and TCP explain many "won't connect" and "slow to start" complaints, and test whether you understand state in the network.

**The explanation.** If a NAT runs out of ports or loses its state table, connections fail while every link is up.

**NAT (Network Address Translation).** Operators often give phones private IPv4 addresses because public ones are scarce. A CGN commonly performs NAPT (Network Address and Port Translation): it rewrites the source address and usually the port to a public pair and remembers the mapping so replies can be translated back. Done at operator scale it is **CGNAT (Carrier-Grade NAT)**, and 100.64.0.0/10 is reserved as its "shared address space". Consequence: without an existing mapping or configured inbound mechanism, unsolicited inbound connections cannot reach the phone. IPv6 usually removes the need for NAT.

**TCP (Transmission Control Protocol).** For a TCP-based connection (HTTP/3 uses QUIC over UDP instead and has no TCP handshake), before data comes the **three-way handshake**: client **SYN**, server **SYN-ACK**, client **ACK**. It agrees initial sequence numbers so bytes can be acknowledged and delivered reliably, in order. It costs a round trip before data; TLS (Transport Layer Security) for HTTPS adds more, depending on version and resumption.
**Common wrong answer:** "NAT is a security feature" (a firewall enforces policy; NAT hides addresses as a side effect) or "SYN, ACK, SYN".

**Strong answer in 30 seconds:** "The phone often has a private IPv4 address, so carrier-grade NAT rewrites source address and port to a public pair and keeps the mapping for replies. Then TCP does SYN, SYN-ACK, ACK to agree sequence numbers, costing one round trip, and TLS adds more. If NAT runs out of ports or loses state, connections fail with every link up."

**Bridge to next part:** Where did the phone get that private address? Usually not from DHCP.

VIDEO IDEA: A clerk crosses out a "10.x" return address and stamps a public one into a ledger, then two hands do a three-step knock: SYN, SYN-ACK, ACK.

SOURCES TO CITE: RFC 3022 (NAT), RFC 6598 (shared address space), RFC 6888 (CGN requirements), RFC 9293 (TCP), RFC 8446 (TLS 1.3).

---

## Part 7. How a phone gets its IP address: LTE attach, S-GW and P-GW

**Why interviewers ask this:** "Does the phone use DHCP?" is a deliberate trap separating IP knowledge from packet-core knowledge.

**The explanation.** If attach or bearer setup fails, the phone shows bars but has no data. A laptop on Wi-Fi uses **DHCP (Dynamic Host Configuration Protocol)**: Discover, Offer, Request, Acknowledge. LTE normally works differently:

1. The phone **attaches** to the **MME (Mobility Management Entity)**, which authenticates it using subscriber data from the **HSS (Home Subscriber Server)**.
2. The MME selects an **S-GW (Serving Gateway)** and a **P-GW (PDN Gateway, Packet Data Network Gateway)** for the **APN (Access Point Name)**, the data network the phone wants.
3. The **P-GW allocates the IPv4 address** (for IPv6, a /64 prefix the phone completes itself) and a **default EPS bearer** (Evolved Packet System bearer) is built: phone, eNB, S-GW, P-GW.
4. IPv4 information reaches the phone during default-bearer activation; IPv6 also uses a Router Advertisement after the bearer is up. 3GPP also allows options, such as the P-GW using external DHCP or RADIUS (Remote Authentication Dial-In User Service) servers, or deferred IPv4 allocation via DHCPv4 over the bearer; these are implementation choices.

Keep the roles apart:
- **S-GW:** user-plane anchor as the phone moves between eNBs; buffers downlink data while an idle phone is paged.
- **P-GW:** IP anchor and exit to the internet; allocates the address, enforces policy and charging, and is the EPC's gateway toward the external network. Do not equate it with an Ethernet default gateway: the phone reaches it over the EPS bearer and GTP-U, with no ARP. The phone keeps its IP through handovers while its P-GW stays the same.

In standalone 5G, the **SMF (Session Management Function)** allocates the IP and the **UPF (User Plane Function)** forwards data, while the **AMF (Access and Mobility Management Function)** handles access and mobility.

**Common wrong answer:** "The phone sends DHCP Discover to the tower" or "the S-GW assigns the IP."

**Strong answer in 30 seconds:** "In LTE the address normally comes from the P-GW during attach, not DHCP. The MME authenticates the user and picks S-GW and P-GW for the APN; the P-GW allocates the address and a default bearer is built. The S-GW anchors mobility between eNBs; the P-GW anchors the IP and is the gateway to the internet. In 5G the SMF allocates and the UPF forwards."

**Bridge to next part:** All this hangs off a base station, and in 5G that base station is renamed and sometimes partners with an LTE one.

VIDEO IDEA: Split screen: a laptop shouts "DHCP Discover" into a room; a phone sends "attach" up a chain (eNB, MME, S-GW, P-GW) and the P-GW passes an IP tag back down.

SOURCES TO CITE: RFC 2131 (DHCP), 3GPP TS 23.401 (attach, IP allocation), 3GPP TS 29.061 (PDN interworking, DHCP and RADIUS), 3GPP TS 23.501, 3GPP TS 24.301 (EPS NAS).

---

## Part 8. eNB, gNB and non-standalone 5G (EN-DC)

**Why interviewers ask this:** Most early 5G was non-standalone, and interviewers check you know a "5G" icon does not mean a 5G core.

**The explanation.** If you troubleshoot an LTE-anchored NSA (Non-Standalone) user as if they were on a 5G core, you look in the wrong place: for EN-DC the control plane is LTE and the core is the EPC. Other NSA dual-connectivity options exist that use the 5G core, so do not generalise.

- **eNB (eNodeB, evolved Node B):** the LTE base station; **S1** to the EPC (S1-MME control, S1-U user data), **X2** to other eNBs.
- **gNB (next generation Node B):** the NR base station; in SA (standalone) it uses **NG** to the 5GC and **Xn** to other gNBs.
- **EN-DC (E-UTRA–NR Dual Connectivity)**, the common NSA setup, often called Option 3 (variants 3, 3a, 3x):
  - the LTE **eNB is the master node** and holds the RRC (Radio Resource Control) connection and control plane;
  - an **en-gNB is the secondary node**, adding NR capacity for user data;
  - the core is the **EPC**. The en-gNB has no control link to the core; it talks to the master over X2 and, depending on the option, carries user plane to the S-GW over S1-U.
- The phone attaches on LTE; after capability exchange and configured NR measurements, the eNB may add the NR leg when the UE report, policy and resources permit.

**Common wrong answer:** "NSA is 5G radio on a 5G core with fewer features" or "in NSA the gNB is master."

**Strong answer in 30 seconds:** "NSA is usually EN-DC: an LTE eNB master holds the control plane, an en-gNB secondary adds NR capacity, and the core is the EPC. The en-gNB talks to the eNB over X2 and may carry user plane over S1-U, but has no control link to the core. Standalone is a gNB on a 5G core over NG. Do not infer radio, core or NSA/SA from a status-bar icon; verify serving-cell and session information."

**Bridge to next part:** Before any NR leg is added, the phone must find and choose a cell, and keep re-choosing as it moves.

VIDEO IDEA: A phone tied by a thick "control" rope to an LTE tower labelled "master" and a thin "data boost" string to a 5G tower labelled "secondary", both feeding a box labelled "EPC".

SOURCES TO CITE: 3GPP TS 37.340 (EN-DC), 3GPP TS 36.300, 3GPP TS 38.300, 3GPP TS 38.401, 3GPP TR 38.801 (deployment options).

---

## Part 9. Picking a cell and handing over

**Why interviewers ask this:** Drops and poor mobility KPIs are common RAN escalations, so interviewers test who decides which cell a phone uses, and when.

**The explanation.** If mobility parameters are wrong, phones cling to weak cells or ping-pong, and calls drop. Two modes, two deciders:

**Idle mode: the phone decides, by the network's rules.** After PLMN (Public Land Mobile Network, the operator) selection it measures cells, in LTE using **RSRP (Reference Signal Received Power)** and **RSRQ (Reference Signal Received Quality)**, and camps on a cell meeting the selection criterion (the "S-criterion": level and quality above configured minimums). Moving, it **reselects** using priorities and thresholds broadcast in system information.

**Connected mode: the network controls mobility** (conditional handover is a network-configured exception where the phone executes when a configured condition is met). The network configures measurement events (for example LTE's **A3**: a neighbour becomes better than serving by an offset). The phone sends a **measurement report**; the source base station decides, prepares the target and commands the **handover**.

**X2 versus S1 handover (LTE):**
- **X2:** source and target eNBs prepare directly; the source may forward buffered downlink data, depending on configuration. Afterwards the target sends a **Path Switch Request** to the MME, which has the S-GW move the downlink tunnel. The core joins only at the end.
- **S1:** with no X2 link, or for cases like an MME change, preparation goes via the MME over S1.
- 5G equivalents: **Xn** and **NG** handover.

**Common wrong answer:** "The phone always picks the strongest signal" or "the phone decides handovers during a call."

**Strong answer in 30 seconds:** "In idle mode the phone selects and reselects using RSRP and RSRQ against rules the network broadcasts. In connected mode the network controls mobility: the phone reports on events like A3 and the source eNB commands the handover. Over X2 the eNBs prepare it directly, then a path switch moves the S-GW tunnel; without X2 it goes through the MME as an S1 handover."

**Bridge to next part:** All these phones share one network; 5G's way to treat traffic differently is the slice.

VIDEO IDEA: A walking phone hops cells by itself while idle ("phone decides"); a call starts, a "report" envelope goes up, and the tower hands it to the next tower over an X2 line ("network decides").

SOURCES TO CITE: 3GPP TS 36.304, 3GPP TS 38.304, 3GPP TS 36.331 and TS 38.331 (RRC, measurement events), 3GPP TS 36.214 (RSRP/RSRQ), 3GPP TS 36.300, 3GPP TS 23.401.

---

## Part 10. Network slices: one network, many promises

**Why interviewers ask this:** Slicing is 5G's most-cited business feature, and interviewers check you know it is end to end and needs a 5G core.

**The explanation.** If a slice is configured in the core but not in RAN or transport, its promise fails exactly where it is missing. A **network slice** is a logical network with its own characteristics on shared physical infrastructure.

- It is identified by an **S-NSSAI (Single Network Slice Selection Assistance Information)**: an **SST (Slice/Service Type)** plus optional **SD (Slice Differentiator)**. Standard SSTs include 1 eMBB (enhanced Mobile Broadband), 2 URLLC (Ultra-Reliable Low-Latency Communications) and 3 MIoT (massive Internet of Things); operators can define their own.
- **Core:** the **NSSF (Network Slice Selection Function)** and AMF pick allowed slices; each PDU (Protocol Data Unit) session runs on one slice, maybe with its own SMF and UPF.
- **RAN:** the gNB knows supported slices and can schedule or reserve resources per slice; how is largely implementation dependent.
- **Transport:** the slice must map to something real, such as VPNs (Virtual Private Networks), QoS (Quality of Service) classes, segment routing paths or dedicated capacity. That mapping is operator design.

Standardised slicing is a 5G standalone (5GC) feature; LTE QoS is not 5G slicing.

**Common wrong answer:** "A slice is a slice of spectrum" or "a slice is a QoS class."

**Strong answer in 30 seconds:** "A slice is an end-to-end logical network on shared infrastructure, identified by an S-NSSAI, a slice type plus optional differentiator. The AMF determines the allowed slices from subscription, request, location and policy, using the NSSF for assistance, and the slice may get its own SMF and UPF. The RAN applies the operator's admission and QoS policy, and transport treatment (VPNs, QoS classes, dedicated paths) is an operator choice. If a domain lacks the policy or resources, the service may miss the slice's intended SLA."

**Bridge to next part:** Slices are sold on "low latency" and "high throughput", which are not the same thing.

VIDEO IDEA: One road crossing three sections (RAN, transport, core) with three coloured lanes; one lane's paint vanishes in the transport section and its cars slow down.

SOURCES TO CITE: 3GPP TS 23.501 (network slicing), 3GPP TS 23.502, 3GPP TS 28.530, 3GPP TS 38.300, GSMA NG.116 (Generic Network Slice Template).

---

## Part 11. Bandwidth, latency and the latency budget

**Why interviewers ask this:** "I have 1 Gbps but pages are slow" is a daily ticket, and interviewers want you to separate capacity from delay and say where delay comes from.

**The explanation.** If you add bandwidth to fix a latency problem, you spend money and the user sees no change.

- **Bandwidth** is bits per second: how wide the pipe is. **Latency** is time per trip: how long the pipe is. **RTT (Round-Trip Time)** is there and back.
- They meet in TCP: a connection can only have a window of unacknowledged data in flight, so throughput is at most roughly window divided by RTT; the data needed to fill a path is the **bandwidth-delay product**. Cold page loads need several round trips (DNS, TCP, TLS, requests), so latency matters a lot there; loss, congestion, server time and throughput can dominate elsewhere.

**The latency budget** treats delay as a sum, each piece with an owner:

1. **Radio:** waiting for a scheduling grant, transmission, retransmissions (HARQ, Hybrid Automatic Repeat reQuest); depends on numerology, TDD pattern, load and configuration.
2. **RAN processing:** baseband, and fronthaul if centralised.
3. **Transport:** propagation plus queuing in each router.
4. **Core:** gateways (S-GW/P-GW or UPF), NAT, firewalls.
5. **Internet and server:** distance, peering, server processing.

One safe physics number: light in fibre travels about 200,000 km/s, so about **5 microseconds per km one way**, or about 1 ms of RTT per 100 km. Distance sets a floor no upgrade removes. ITU-R (International Telecommunication Union, Radiocommunication Sector) IMT-2020 evaluates one-way radio user-plane latency of 4 ms (eMBB) and 1 ms (URLLC) under defined unloaded, small-packet, active-UE conditions; these are radio targets, not end-to-end internet latency. Everything else in the budget is implementation dependent: measure it.

**Common wrong answer:** "Latency is low bandwidth" or "5G gives 1 ms to any website."

**Strong answer in 30 seconds:** "Bandwidth is how much per second, latency is how long per trip. TCP throughput is capped at about window over RTT and page loads are many round trips, so latency often dominates. I split delay into a budget: radio scheduling and retransmissions, RAN processing, transport, core gateways, internet and server. Fibre adds about 5 microseconds per km one way, and 5G's 1 ms is a radio target, not end to end."

**Bridge to next part:** Each line of the budget is a place to measure, which is exactly a troubleshooting method.

VIDEO IDEA: A stacked bar "one round trip" fills segment by segment (radio, RAN, transport, core, internet, server) as a packet passes; a wider pipe is swapped in and the bar does not shrink.

SOURCES TO CITE: RFC 9293, RFC 7323 (window scaling), ITU-R M.2410 (IMT-2020 minimum requirements), 3GPP TS 38.300, 3GPP TS 23.501, ITU-T G.652 (single-mode fibre).

---

## Part 12. The troubleshooting method, and how to answer in the room

**Why interviewers ask this:** Scenario questions ("one site has no data, what do you do?") test method, not memory.

**The explanation.** If you jump to a favourite cause, you lose time and credibility. Five steps, using Parts 1 to 11:

1. **Define the symptom.** No service, no data, slow, drops? Voice or data? Since when?
2. **Scope it.** Scope narrows the hypotheses (one user, cell, site or region point to different shared dependencies) but does not prove the owning layer; confirm with alarms, counters and traces.
3. **Check what changed.** Upgrades, parameter changes, maintenance, weather, power events.
4. **Walk the path bottom up, with evidence.** Power and alarms, cell KPIs, transport and sync, IP reachability (ping and traceroute as controlled probes, plus interface errors, VRF and tunnel state), then core attach and bearers. Divide and conquer: a correctly sourced test from the user-plane VRF that reaches the core rules out a total failure of that path, not partial loss, QoS, MTU or tunnel faults.
5. **Fix, verify, record.** Re-run the measurement that showed the fault, check for side effects, document cause and fix.

**How to answer in the room:** consequence first, then mechanism, then evidence: "If X fails, users see Y, because Z; I would confirm with A." For vendor values, say "implementation dependent; I would check the vendor documentation."

**Common wrong answer:** "Reboot it first." A reboot can destroy evidence; do it, if at all, after capturing alarms and logs, within change control.

**Strong answer in 30 seconds:** "I define the symptom and scope it, one user, cell, site or region, because scope points to the layer. I check what changed. I walk the path bottom up with evidence: power and alarms, cell status, transport and sync, IP reachability and counters, then core attach and bearers. I fix, verify with the same measurement, and document the root cause."

**Bridge to next part:** That closes the loop, from the tower's power to the website and back to the interview room. The rapid-fire list tests the whole chain.

VIDEO IDEA: A funnel with five layers (define, scope, what changed, walk the path, verify); a red fault dot drops through and lands on one highlighted stop of the Part 1 roadmap.

SOURCES TO CITE: RFC 792 (ICMP), RFC 1812, ITU-T X.733 (alarm reporting), 3GPP TS 32.450 (E-UTRAN KPIs), 3GPP TS 28.554 (5G end-to-end KPIs).

---

## Rapid-fire: 10 questions with one-line model answers

1. **Site, sector, cell?** Site is the location, sector a direction, in a conventional macro design a cell is one carrier in one sector with its own PCI and global ID; one eNB or gNB serves many cells.
2. **Radio to baseband: fronthaul or backhaul?** Fronthaul is the radio-to-baseband link (commonly CPRI or eCPRI); backhaul runs from the site router to aggregation and core.
3. **What does ARP do?** Maps a local-link IPv4 address to a MAC; you ARP only for local destinations or your gateway (IPv6 uses Neighbor Discovery).
4. **How does a router forward?** Longest prefix match, decrement TTL, send to the next hop; destination IP unchanged.
5. **Does an LTE phone use DHCP for its IP?** Normally no: the P-GW allocates it during attach; DHCP-based options exist as implementation choices.
6. **S-GW versus P-GW?** S-GW anchors mobility between eNBs and buffers for idle phones; P-GW anchors the IP, enforces policy and charging, and exits to the internet.
7. **What is NSA 5G?** A common LTE-anchored NSA option is EN-DC: LTE eNB master with the control plane, en-gNB secondary adding NR capacity, on the EPC; other NSA options use the 5GC.
8. **X2 versus S1 handover?** X2 is prepared eNB to eNB and finished with a path switch; S1 is prepared via the MME when there is no X2 or the MME changes.
9. **What is a network slice?** An end-to-end logical network identified by an S-NSSAI, identified and selected in the 5G system; the operator may coordinate RAN, transport and core treatment to meet a service objective.
10. **Why can a fast link feel slow?** Latency limits TCP (about window over RTT) and page loads need many round trips; find the delay with a latency budget.
