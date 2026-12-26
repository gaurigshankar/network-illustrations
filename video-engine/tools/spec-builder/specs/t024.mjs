const WP = 'https://en.wikipedia.org/wiki/Address_Resolution_Protocol', MDN = 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work';
const src = { wp: { url: WP, title: 'Wikipedia: Address Resolution Protocol', type: 'other', publication: 'Wikipedia (tertiary source; its own citations not independently checked)' }, mdn: { url: MDN, title: 'MDN: How does the Internet work?', type: 'other', publication: 'MDN Web Docs (Mozilla)' } };
const F = (id, severity, beat_id, issue, fix, status = 'open') => ({ id, severity, beat_id, issue, fix, status });
const V = (t, view) => ({ t, view });
export default {
 id: 'T024', slug: 'arp-next-device', srcs: src, scene: 'lan-ask',
 claims: [
  ['c01', "The host broadcasts a request containing the target node's IP address, and the node with that IP address replies with its MAC address.", 'wp', 'Overview', "The host broadcasts a request containing the target node's IP address, and the node with that IP address replies with its MAC address.", 'high'],
  ['c02', 'All nodes of the network receive the ARP request message.', 'wp', 'Example', 'All nodes of the network receive the message', 'high'],
  ['c03', 'A network node typically maintains a lookup cache that associates IP and MAC addresses.', 'wp', 'Example', 'cache that associates IP and MAC addresses', 'high'],
  ['c04', 'With the lookup cached, the host would not need to broadcast the ARP request.', 'wp', 'Example', 'then it would not need to broadcast the ARP request', 'high'],
  ['c05', 'To pass a packet to the next router along the way, a router must still identify which device on the shared network should receive it, so routers need MAC addresses too.', 'mdn', 'MAC addresses and routers', 'to pass a packet to the next router along the way, a router must still identify which device on the shared network should receive it', 'high']],
 misconceptions: ['An IP address is enough to deliver a packet to the next device on the local network.'], surprising: ['The host shouts the question to every device on the network.'], visual: ['lan-ask: four hosts on a shared line; a ripple from one host; only the owner replies; the asker caches the answer'],
 hooks: [
  ['h1', 'Your computer knows the next device IP address, but not its MAC address. So it asks the whole network.', 'Consequence first', ['c01'], 'b04', [5, 4, 5, 4, 5, 5]],
  ['h2', 'How does a packet find the next device on the network?', 'Open loop', ['c01'], 'b03', [4, 5, 5, 2, 4, 5]],
  ['h3', 'Before your computer sends a packet, it shouts a question.', 'Open loop', ['c01', 'c02'], 'b03', [5, 4, 4, 4, 4, 4]],
  ['h4', 'An IP address is not enough to deliver a packet on your own network.', 'Misconception buster', ['c05'], 'b02', [4, 4, 4, 4, 4, 4]],
  ['h5', 'Why does a router also need a MAC address?', 'Open loop', ['c05'], 'b02', [3, 4, 3, 3, 5, 4]]],
 rationale: 'Consequence-first: the question ripples across the network in the first seconds. h3 uses "shouts", which is colourful but means broadcast; the narration says "asks the whole network".',
 learning: 'Explain how ARP maps an IP address to a MAC address with a broadcast request, a reply and a cache.', dur: 28,
 beats: [
  ['b01', 'hook', 'Your computer knows the next device IP address, but not its MAC address. So it asks the whole network.', ['c01']],
  ['b02', 'explanation', 'Even a router needs this, because it must identify which device on the shared network should receive each packet.', ['c05']],
  ['b03', 'explanation', "The host broadcasts a request that contains the target's IP address.", ['c01']],
  ['b04', 'explanation', 'Every node receives it, but only the one with that IP address replies with its MAC address.', ['c02', 'c01']],
  ['b05', 'takeaway', 'The host keeps the answer in a cache, so it does not need to broadcast the request again.', ['c03', 'c04']]],
 coverTitle: 'How a packet finds the next device', coverParams: { stages: [V(0, 'ask')] },
 sb: [
  ['b01', 7, { title: 'Asking the whole network', stages: [V(0, 'ask')] }, 'Who has this IP?', 'ripples from You across the shared line', 'rings expand', ['c01']],
  ['b02', 6, { title: 'Why a MAC address', stages: [V(0, 'idle')] }, 'Needs a MAC address', 'four hosts on a shared line, no question yet', 'static', ['c05']],
  ['b03', 5, { title: 'Broadcast request', stages: [V(0, 'ask')] }, 'Broadcast request', 'ripples and the question text', 'rings expand', ['c01']],
  ['b04', 7, { title: 'Only the owner replies', stages: [V(0, 'ask'), V(2.2, 'reply')] }, 'Host B replies', 'rings reach everyone, then a dot returns from Host B', 'reply dot travels', ['c02', 'c01']],
  ['b05', 6, { title: 'Remember the answer', stages: [V(0, 'reply'), V(1.5, 'cache')] }, 'Cache the answer', 'the cache card appears under the line', 'card appears', ['c03', 'c04']]],
 review: {
  mechanical: [{ name: 'npm run check (all)', result: 'pass', detail: '27 checks pass' }, { name: 'npm run citations', result: 'pass', detail: '5/5 excerpts verified (Wikipedia ARP, MDN)' }],
  lenses: [
   { lens: 'accuracy', verdict: 'pass', findings: [
    F('f1', 'minor', 'b01', 'Sources are Wikipedia and MDN, both secondary; ARP is defined in RFC 826 (IPv4) and IPv6 uses Neighbor Discovery instead, which the video does not mention.', 'Add RFC 826 as a primary source and a note that IPv6 uses a different mechanism.'),
    F('f2', 'minor', 'b02', 'The MDN sentence covers routers passing a packet to the next router; the video words it as "even a router needs this".', 'Wording matches the source; keep.')] },
   { lens: 'pedagogy_cold_viewer', verdict: 'pass', findings: [F('f3', 'minor', 'b03', 'MAC address is not defined on screen; the host IP and MAC example values are illustrative.', 'Define MAC in the description.')] },
   { lens: 'hook_retention_payoff', verdict: 'pass', findings: [F('f4', 'minor', 'b02', 'b02 is a static picture for about 6 s.', 'Animate the four hosts lighting in turn in a later revision.')] },
   { lens: 'originality_accessibility', verdict: 'pass', findings: [F('f5', 'minor', 'b04', 'The replying host is teal; the text bubble also says so, not colour alone.', 'None needed.')] }]},
 qa: { citations: '5/5 excerpts verified (Wikipedia ARP, MDN)', flashing: 'no flashing; slow expanding rings', hook: 'hook b01 shows the question rippling; payoff b04 shows the single reply (c01, c02)', neutral: ['skipped', 'Wikipedia and MDN only; RFC 826 not yet cited (open minor f1)'], notes: 'Existing-topic backlog episode on a new scene (lan-ask). Phone check and technical accuracy sign-off pending.' },
 publish: { titles: ['How does a packet find the next device? ARP explained', 'ARP: the question your computer shouts before it sends', 'IP address to MAC address in one picture'], descriptions: { youtube: 'Your computer knows the next device IP address but not its MAC address, so it broadcasts a request. Every node receives it, only the owner replies with its MAC address, and the host caches the answer.\n\nHost names and addresses on screen are illustrations. This describes ARP for IPv4; IPv6 uses a different mechanism. Narration is synthetic (text-to-speech).\n\nSources: Wikipedia, Address Resolution Protocol; MDN Web Docs, How does the Internet work.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'ARP: how your computer finds the next device. Narration is synthetic.', tiktok: 'How a packet finds the next device on the network. Narration is synthetic.' }, hashtags: ['#networking', '#ARP', '#MAC', '#IP', '#computernetworks', '#shorts'], pinned_comment: 'Sources: Wikipedia (Address Resolution Protocol) and MDN (How does the Internet work). Addresses are examples; this is IPv4 ARP. Narration is synthetic. Corrections welcome.', engagement_question: 'Have you ever looked at your ARP table with arp -a? What did you find?', references: ['Wikipedia, Address Resolution Protocol. https://en.wikipedia.org/wiki/Address_Resolution_Protocol', 'MDN Web Docs, How does the Internet work? https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work'], related_topic_ids: ['T007', 'T023'] },
};
