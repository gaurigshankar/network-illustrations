import { F, N, SL, mk } from './_mk.mjs';
const W = (u, t) => ({ url: u, title: t, type: 'other', publication: 'Wikipedia (tertiary source)' });
const src = { rt: W('https://en.wikipedia.org/wiki/Routing_table', 'Wikipedia: Routing table'), lpm: W('https://en.wikipedia.org/wiki/Longest_prefix_match', 'Wikipedia: Longest prefix match'), ttl: W('https://en.wikipedia.org/wiki/Time_to_live', 'Wikipedia: Time to live') };
const hk = (...a) => a;
export default mk({
 id: 'T025', slug: 'next-hop-longest-prefix', srcs: src, scene: 'hop-path',
 claims: [
  ['c01', 'A routing table contains network and next-hop associations.', 'rt', 'Routing table', 'The routing table contains network/next hop associations.', 'medium'],
  ['c02', 'One destination address may match more than one forwarding table entry.', 'lpm', 'Introduction', 'one destination address may match more than one forwarding table entry', 'medium'],
  ['c03', 'The entry with the largest number of leading address bits matching the destination is the longest prefix match.', 'lpm', 'Introduction', 'It is called this because it is also the entry where the largest number of leading address bits of the destination address match those in the table entry.', 'medium'],
  ['c04', 'The TTL field is set by the sender and reduced by every router on the route.', 'ttl', 'IPv4 header', 'The TTL field is set by the sender of the datagram, and reduced by every', 'medium'],
  ['c05', 'Hop-by-hop forwarding is the fundamental characteristic of IP routing.', 'rt', 'Routing table', 'Hop-by-hop is the fundamental characteristic of the IP', 'medium']],
 misconceptions: ['A router knows the full path to the destination.'], surprising: ['Several table entries can match one address; the most specific wins.'], visual: ['hop-path across routers; state cards for table lookup'],
 hooks: [
  hk('h1', 'IP routing works hop by hop. What does that mean for one packet?', 'Open loop', ['c05'], 'b05', [4, 5, 5, 4, 4, 5]),
  hk('h2', 'How does a router choose where to send one packet?', 'Open loop', ['c01', 'c03'], 'b03', [4, 5, 5, 3, 4, 5]),
  hk('h3', 'Two table entries match the same address. Which one wins?', 'Open loop', ['c02', 'c03'], 'b03', [5, 5, 4, 4, 4, 5]),
  hk('h4', 'Every router on the path asks the same question again.', 'Consequence first', ['c05'], 'b05', [3, 4, 4, 3, 4, 4]),
  hk('h5', 'Part five of twelve: how a router decides.', 'Series', ['c01'], 'b05', [3, 5, 4, 3, 4, 4])],
 rationale: 'Revised after the Codex draft review (docs/21): removed the absolute "never needs", "the next device" and "wins" wording, scoped TTL to IPv4. Part 5 companion of the 12-part playlist (docs/19-20). Misconception-first hook; sources: Wikipedia Routing table, Longest prefix match, Time to live. Article review (docs/20) required: the L2 header is not the only thing that changes (TTL too); IP addresses stay unchanged absent NAT or tunnelling; this is the IPv4 host-on-LAN model. Kept to what the sources say.',
 learning: 'Explain how a router picks a next hop and what longest prefix match means.', dur: 30,
 beats: [
  ['b01', 'hook', 'IP routing works hop by hop. What does that mean for one packet?', ['c05']],
  ['b02', 'explanation', 'A routing table contains network and next-hop associations.', ['c01']],
  ['b03', 'explanation', 'One address may match several entries. The longest prefix match is the entry sharing the most leading bits.', ['c02', 'c03']],
  ['b04', 'explanation', 'In IPv4, the sender sets the time-to-live field and routers reduce it along the route.', ['c04']],
  ['b05', 'takeaway', 'Hop-by-hop forwarding is a fundamental characteristic of IP routing.', ['c05']]],
 coverTitle: 'The next hop', coverParams: { nodes: N(['Router A', 'Router B']), hopTimes: [0, 0.4], showHop: false },
 sb: [
  ['b01', 6, { title: '5/12 Hop by hop', nodes: N(['Router A', 'Router B', 'Router C']), hopTimes: [0.3, 2.2, 4.1], showHop: false }, 'Hop by hop', 'dot moves router to router', 'dot hops', ['c05']],
  ['b02', 6, { title: 'Routing table', states: SL([0.3, 'Network', 'a destination group'], [2.2, 'Next hop', 'where to send it next']) }, 'Network, next hop', 'two states highlight in turn', 'highlight moves', ['c01']],
  ['b03', 8, { title: 'Longest prefix match', states: SL([0.3, 'Several match', 'one address, many entries'], [3.0, 'Longest prefix', 'most leading bits shared']) }, 'Longest prefix match', 'two states highlight in turn', 'highlight moves', ['c02', 'c03']],
  ['b04', 5, { title: 'Time to live', nodes: N(['Sender', 'Router', 'Router']), hopTimes: [0.3, 1.9, 3.5], showHop: false }, 'IPv4 TTL reduced per router', 'dot hops, hop counter rises', 'dot hops', ['c04']],
  ['b05', 6, { title: 'Hop by hop', states: SL([0.3, 'At a router', 'lookup, then forward'], [1.8, 'Next router', 'again, hop by hop'], [3.3, 'Delivered', 'at the destination']) }, 'Fundamental to IP', 'three states highlight in turn', 'highlight moves', ['c05']]],
 accFindings: [
  F('f0', 'major', 'b04', 'Article review (docs/20, Codex) flagged "Only the Layer 2 header changes hop by hop" as contradicting TTL decrement; IPv4 host-on-LAN model is not universal.', 'Applied: the video says TTL is reduced at every router and makes no claim about which headers change; the L2 rewrite is covered in T024/T026.', 'fixed'),
  F('f1', 'minor', 'b03', 'Wikipedia only; no RFC 1812 or RFC 791 excerpt (PDF/ASCII RFC checks are supported only for some). Policy routing, ECMP and MPLS are not covered.', 'External check before upload.')],
 hookQa: 'hook b01 asks what hop by hop means; payoff b02-b05 show the table, the longest match, TTL and hop-by-hop forwarding',
 publish: { titles: ['How a router picks the next hop (5/12)', 'Longest prefix match in 30 seconds', 'Telecom basics 5/12: next hop'], descriptions: { youtube: 'Part 5 of 12 (companion): Telecom engineering basics for an interview. IP routing works hop by hop. A routing table contains network and next-hop associations. One destination address may match several entries; the longest prefix match is the entry sharing the most leading bits. In IPv4 the sender sets the time-to-live field and routers reduce it along the route (IPv6 uses a Hop Limit field instead).\n\nSimplified: IPv4 view only; policy routing, equal-cost paths and MPLS (Multiprotocol Label Switching) are not covered. Narration is synthetic (text-to-speech).\n\nSources: Wikipedia (Routing table, Longest prefix match, Time to live).\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'How a router picks the next hop. Narration is synthetic.', tiktok: 'Next hop and longest prefix match in 30 s. Narration is synthetic.' }, hashtags: ['#networking', '#routing', '#interview', '#telecom', '#CCNA', '#shorts'], pinned_comment: 'Part 5 of 12 in the playlist. Simplified; please correct me. Narration is synthetic.', engagement_question: 'What is the trickiest longest-prefix example you have met?', references: ['Wikipedia, Routing table. https://en.wikipedia.org/wiki/Routing_table', 'Wikipedia, Longest prefix match. https://en.wikipedia.org/wiki/Longest_prefix_match', 'Wikipedia, Time to live. https://en.wikipedia.org/wiki/Time_to_live'], related_topic_ids: ['T024', 'T026', 'T028'] },
});
