# Telecom expert review of the five new playlist episodes (T046, T025, T050, T051, T030)

Date: 2026-12-07. Reviewer: Codex (`codex exec`, read-only, high reasoning), as a principal telecom architect, run on the DRAFT scripts and storyboards before rendering. Codex has no web access.

## Triage (Claude)

Verdict: needs fixes first. Codex mostly found lines that went further than their quoted excerpts. All blockers and majors were applied before the first render; the re-cut specs pass the mechanical checks and the excerpt verifier.

| Episode | Finding | Severity | Action |
|---|---|---|---|
| T046 | Hook said any stop "can look like a slow website": unsupported, not paid off | major | Hook now "One tap on a phone starts a trip with several stops." |
| T046 | "First, DNS ..." and DNS as a path stop | major | "First" removed; DNS shown as a name lookup, not a hop |
| T046 | Radio unit digitises and samples travel over fibre as a universal path | blocker | Scoped to "In an LTE example, the radio unit digitises the signal back into samples for the baseband"; fibre dropped |
| T046 | Delivery "into the mobile core" not in the cited excerpt | major | Re-pointed to the author explainer's excerpt "delivered into the mobile core for routing onward" |
| T046 | "to a destination" but the learning objective promised "and back" | blocker | Return trip dropped from the objective and the video; "can be carried through ISP networks to the destination network" |
| T046 | "six stops" framing | minor | Title and cover now "many stops"; slug and description changed |
| T025 | "never needs the whole route", "the next device", "wins", per-router lookup | major | Reworded to the quoted sources: hop by hop; table has network and next-hop associations; longest prefix match defined; hop-by-hop is fundamental |
| T025 | TTL is IPv4 terminology | minor | "In IPv4 ..." and Hop Limit noted in the description |
| T050 | Advice "find the big piece, not the plan" unsourced | major | Removed; closing line is the source's own: a complex and variable profile |
| T050 | "is several" absolute | minor | "can be several, combined" |
| T051 | Visual implied a radio, backhaul, core verdict | major | Path is a generic labelled example (User, Access, Network, Website) |
| T051 | "cause" singular; unsourced hypotheses, rule-out and write-it-down steps | major/minor | "cause or causes"; unsourced steps removed |
| T030 | "a host must answer" (protocol requirement) vs real filtering | blocker | Replaced by the Wikipedia wording that echoes come back to the source; the firewall caveat is carried by the traceroute source |
| T030 | "among other causes" unsourced | major | Removed |
| T030 | "acknowledged" misleading for traceroute | blocker | Narration says "gets no answer in the expected interval"; the excerpt keeps the source's own wording |
| T030 | "clue, not proof" inference | major | Softened to "may not show the whole picture" |
| All | Part numbering clash (two videos "12/12") and DNS-first vs T051 | major | T051 is 12a, T030 is 12b; T051 starts at the symptom and no longer implies a mobile-path verdict |

Not applied: Codex asked for a better source behind several lines. Still open on every episode: the sources are Wikipedia, MDN and the author explainer, not 3GPP or IETF text, and a human telecom check is advised before upload. T011 (interview challenge) needs author insight, so the method video was added as new topic T051.

## Codex output (verbatim)

Findings are limited to what the supplied excerpts actually support.

## T046 — tap to website: six stops

- **b01 — major**  
  **Quote:** “One tap starts a trip with several stops, and any one of them can look like a slow website.”  
  **Why:** c01 supports only DNS name-to-address translation. It does not support a universal fixed journey or the diagnostic claim that each depicted stop can present as website slowness. The hook is not paid off: the episode never explains how a particular stop manifests as “slow.”  
  **Corrected wording:** Claim needs a better source. At minimum: “A website request can involve several network functions.” This still needs sourcing for the depicted path.

- **b02 — major**  
  **Quote:** “First, DNS translates the memorable name into a numerical address.”  
  **Why:** DNS does translate names to numerical addresses, but it is not reliably “first” after a tap: browsers, operating systems, applications, and resolvers may use cached or pre-resolved answers. DNS is also not necessarily a packet “stop” on the path to the website.  
  **Corrected wording:** “DNS translates memorable domain names into numerical addresses.” This is supported by c01; remove “First.”

- **b03 — blocker**  
  **Quote:** “The radio signal is digitised at the radio unit, and the samples travel over fibre to the baseband unit.”  
  **Why:** c02 supports only that sample values are “carried, bit for bit, back to the BBU/DU.” It does not support digitisation occurring at the radio unit, fibre as the transport, or this being the ordinary path for every phone packet. More importantly, it conflates a packet’s logical journey with an LTE/C-RAN fronthaul sample transport. Many RAN deployments have integrated radios/baseband or different functional splits.  
  **Corrected wording:** “In the cited LTE signal-chain example, sample values are carried bit for bit back to the BBU/DU.” A general radio-unit/fibre/baseband explanation needs a better, architecture-scoped source.

- **b04 — major**  
  **Quote:** “From the site, the packet is carried across the backhaul network into the mobile core.”  
  **Why:** c03 supports carriage across backhaul, but the supplied excerpt does not support delivery “into the mobile core.” The visual treats baseband, backhaul, and core as one universal serial arrangement.  
  **Corrected wording:** “The cited example says the packet is carried unchanged across the backhaul network.” A claim about the core endpoint needs a better source.

- **b05 — blocker**  
  **Quote:** “From there the message travels through other networks to its destination.”  
  **Why:** c04 supports travel through ISP networks to a destination network, but the stated learning objective promises the journey “to a website and back.” No return journey is described. The “six stops” framing also turns DNS and an LTE-specific fronthaul arrangement into universal path stages.  
  **Corrected wording:** “The message can be carried through ISP networks to the destination network.” This is supported by c04. The response path and a defensible end-to-end mobile architecture need better sources.

**Riskiest line:** “The radio signal is digitised at the radio unit, and the samples travel over fibre to the baseband unit.”

## T025 — next hop: longest prefix

- **b01 — major**  
  **Quote:** “A router never needs the whole route, only the next hop.”  
  **Why:** “Never” is unjustifiably absolute. Hop-by-hop forwarding describes ordinary destination-based IP forwarding, but the excerpts do not establish this universal claim or cover exceptions and additional forwarding state.  
  **Corrected wording:** “IP routing is fundamentally hop by hop.” This is supported by c05. A claim that a router only needs a next hop needs a better source and narrower scope.

- **b02 — major**  
  **Quote:** “Its routing table pairs networks with a next hop, the next device on the way.”  
  **Why:** c01 supports network/next-hop associations. “The next device” is oversimplified: a forwarding result may be an egress interface, a gateway address resolved recursively, or a directly connected destination.  
  **Corrected wording:** “A routing table contains network and next-hop associations.” This is supported by c01. Defining what a next hop represents needs a better source.

- **b03 — major**  
  **Quote:** “One address can match several entries, and the one matching the most leading bits wins: the longest prefix match.”  
  **Why:** c02–c03 support multiple matches and define the longest-prefix entry. “Wins” asserts selection behavior without discussing equal-length ties, ECMP, or other forwarding decisions; the supplied excerpts do not establish those details.  
  **Corrected wording:** “One destination address may match more than one forwarding-table entry. The longest prefix match is the entry with the largest number of leading destination-address bits in common.” Supported by c02–c03.

- **b04 — minor**  
  **Quote:** “On the way, the time-to-live field is reduced at every router.”  
  **Why:** This is IPv4-specific terminology. In IPv6, the equivalent is Hop Limit, not TTL. In a playlist teaching IP generally, the scope needs stating.  
  **Corrected wording:** “In IPv4, the sender sets the TTL field and routers reduce it along the route.” Supported by c04.

- **b05 — major**  
  **Quote:** “Each router repeats the lookup, hop by hop, which is the fundamental characteristic of IP routing.”  
  **Why:** c05 supports hop-by-hop routing as fundamental, but does not support the more specific claim that each router repeats this depicted lookup process.  
  **Corrected wording:** “Hop-by-hop forwarding is a fundamental characteristic of IP routing.” Supported by c05. The per-router lookup explanation needs a better source.

**Riskiest line:** “A router never needs the whole route, only the next hop.”

## T050 — latency budget

- **b01 — minor**  
  **Quote:** “Latency is not one delay. It is several, added together.”  
  **Why:** c01 says the combination of the four delays “often” produces a complex and variable network-latency profile. The script removes that qualification and implies these four are the complete definition in every measurement context.  
  **Corrected wording:** “Network latency can combine propagation, serialization, queuing, and processing delays.” Supported by c01.

- **b05 — major**  
  **Quote:** “Before blaming the plan, find which piece of the latency budget is large.”  
  **Why:** Neither “the plan” nor a troubleshooting/remediation recommendation is supported by c01–c03. The on-screen instruction “Fix that piece, not the whole plan” is stronger still: a large propagation component may be inherent to geography, while remediation may require several changes.  
  **Corrected wording:** Claim needs a better source. The source-supported conclusion is: “The combination of these delays can produce a complex and variable latency profile.”

**Riskiest line:** “Before blaming the plan, find which piece of the latency budget is large.”

## T051 — troubleshooting method

- **b01 — major**  
  **Quote:** “A user says the website will not load. What do you do first?”  
  **Why:** The question itself is fine, but its visual asserts a radio-site → backhaul → core → website path without evidence and biases the diagnosis toward one mobile-network path. A non-loading website can involve naming, client configuration, access, transport, TLS, application, or server-side conditions.  
  **Corrected wording:** “A user says the website will not load. Start by defining the symptom.” The general method is supported by c01–c03; a telecom-path visual needs a better source and should be explicitly labelled as one example.

- **b02 — minor**  
  **Quote:** “Name the symptom: any unexpected behaviour is a symptom.”  
  **Why:** The first sentence is supported by c02. The on-screen instruction “Write it down — what exactly fails” is sensible, but is not supported by the supplied excerpt.  
  **Corrected wording:** “Any unexpected or undesirable behaviour is a symptom.” Supported by c02. A documentation step needs a better source.

- **b03 — major**  
  **Quote:** “Then isolate the specific cause, searching logically and systematically.”  
  **Why:** c03 expressly allows “cause or causes”; reducing it to one cause can lead to false closure. “Hypotheses” and “rule out” are plausible technique, but the excerpts do not substantiate those particular steps.  
  **Corrected wording:** “Then logically and systematically isolate the specific cause or causes of the symptom.” Supported by c01 and c03.

- **b04 — minor**  
  **Quote:** “Treat the strategy as a guide, not an algorithm to follow blindly.”  
  **Why:** This is a fair paraphrase of c04, but the visual’s “Evidence → Adjust → Next test” claims an evidence-driven iterative procedure not stated in the excerpt.  
  **Corrected wording:** “Do not view troubleshooting strategies as algorithms to follow inflexibly to a solution.” Supported by c04.

**Riskiest line:** “Then isolate the specific cause, searching logically and systematically.”

## T030 — ping fails: is it down?

- **b02 — blocker**  
  **Quote:** “Ping sends an ICMP echo request, and a host must answer with an echo reply.”  
  **Why:** This makes a protocol requirement sound like a reliable operational observation. Real hosts and intervening devices can filter, rate-limit, deprioritize, or otherwise fail to return replies; that operational caveat is central to the episode and needed before using “must.” The supplied excerpt is not adequate support for that distinction.  
  **Corrected wording:** Claim needs a better source. The script should say: “Ping sends an ICMP Echo Request. A missing Echo Reply alone does not establish that the server is down.”

- **b03 — major**  
  **Quote:** “If the reply never comes, a firewall may be blocking ICMP traffic, among other causes.”  
  **Why:** c02 supports that traceroute can help identify firewalls that may block ICMP. It does not establish the causes of an absent ping response, and “among other causes” is unsupported without naming and sourcing them.  
  **Corrected wording:** “A firewall may block ICMP traffic.” This is the source-supported core, though it needs a better source to connect specifically to ping failure.

- **b04 — blocker**  
  **Quote:** “Traceroute shows an asterisk when a probe is not acknowledged in time.”  
  **Why:** “Acknowledged” is misleading terminology. Traceroute generally waits for an expected response to a probe; an asterisk indicates no expected response before timeout, not a transport acknowledgment. Different traceroute implementations and probe methods further matter.  
  **Corrected wording:** Claim needs a better source. Use: “Traceroute displays an asterisk when it receives no expected response before its timeout.”

- **b05 — major**  
  **Quote:** “Packets need not share a route, so one probe is a clue, not proof.”  
  **Why:** c04 supports that IP does not require packets to take the same route toward a destination. It does not by itself support the diagnostic conclusion about a single probe, nor explain reverse paths, ECMP, changing routes, or the service-vs-ICMP distinction.  
  **Corrected wording:** “The Internet Protocol does not require packets to take the same route toward a particular destination.” Supported by c04. The “clue, not proof” inference needs a better operational-diagnostics source.

**Riskiest line:** “Ping sends an ICMP echo request, and a host must answer with an echo reply.”

## Cross-episode consistency

- **Major — playlist metadata:** T030 b01 and T051 b01 both identify themselves as “12/12.” T046 is “1/12,” T025 “5/12,” and T050 “11/12,” so at least one of the last two episode numbers is wrong.

- **Major — website-path model:** T046 teaches DNS as “First” and as a fixed stop, while T051’s website-failure visual begins at radio access and skips name resolution altogether. The playlist should consistently present DNS as a possible prerequisite or lookup, not a mandatory on-path first hop.

- **Major — troubleshooting implication:** T030 correctly aims to say failed ping is not proof of server failure, but T051’s linear access-path visual encourages immediately localizing a website failure to radio/backhaul/core. That undercuts the systematic method unless the visual is explicitly labelled as one testable path among several.