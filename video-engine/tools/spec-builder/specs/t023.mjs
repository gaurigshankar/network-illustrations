const WP = 'https://en.wikipedia.org/wiki/Network_address_translation';
const src = { wp: { url: WP, title: 'Wikipedia: Network address translation', type: 'other', publication: 'Wikipedia (tertiary source; its own citations not independently checked)' } };
const F = (id, severity, beat_id, issue, fix, status = 'open') => ({ id, severity, beat_id, issue, fix, status });
const V = (t, view) => ({ t, view });
export default {
 id: 'T023', slug: 'nat-shared-address', srcs: src, scene: 'nat-table',
 claims: [
  ['c01', 'Most network address translators map multiple private hosts to one publicly exposed IP address.', 'wp', 'One-to-many NAT', 'Most network address translators map multiple private hosts to one publicly exposed IP address.'],
  ['c02', "As traffic passes from the private network to the Internet, NAT translates the source address in each packet from a private address to the router's public address.", 'wp', 'One-to-many NAT', "NAT translates the source address in each packet from a private address to the router's public address."],
  ['c03', 'The NAT facility tracks each active connection.', 'wp', 'One-to-many NAT', 'The NAT facility tracks each active connection.'],
  ['c04', 'When inbound traffic arrives, the router uses the connection tracking data from the outbound phase to decide which private address gets the reply.', 'wp', 'One-to-many NAT', 'it uses the connection tracking data obtained during the outbound phase to determine to which private address it should forward the reply.'],
  ['c05', 'To avoid ambiguity in how replies are translated, further modifications to the packets are required.', 'wp', 'One-to-many NAT', 'To avoid ambiguity in how replies are translated, further modifications to the packets are required.'],
  ['c06', 'This method allows communication through the router only when the conversation originates in the private network, because the initial transmission establishes the information in the translation tables.', 'wp', 'One-to-many NAT', 'since the initial originating transmission establishes the required information in the translation tables']],
 misconceptions: ['Every device at home has its own public address.'], surprising: ['A reply finds the right device because the router remembers each connection.'], visual: ['nat-table: a packet leaves a phone, its source address is rewritten at the router, the table remembers, the reply is rewritten back'],
 hooks: [
  ['h1', 'Your phone and your laptop share one public address, yet every reply finds the right one.', 'Consequence first', ['c01', 'c04'], 'b04', [5, 5, 5, 3, 4, 5]],
  ['h2', 'Why do your phone and laptop share one address?', 'Open loop', ['c01'], 'b02', [4, 5, 5, 2, 4, 4]],
  ['h3', 'Your home has one public address. Your devices have none.', 'Contrast', ['c01'], 'b02', [4, 4, 4, 4, 3, 4]],
  ['h4', 'How does a reply know which device asked?', 'Open loop', ['c03', 'c04'], 'b04', [4, 5, 4, 3, 5, 4]],
  ['h5', 'The router keeps a table of every conversation.', 'Surprising fact', ['c03'], 'b03', [3, 4, 3, 3, 5, 4]]],
 rationale: 'Consequence-first: the first seconds show a packet leaving a phone and the source address being rewritten. h3 says devices have "none", which overstates (devices have private addresses), so it is an alternative only.',
 learning: 'Explain how many private devices share one public address through address rewriting and a connection table.', dur: 30,
 beats: [
  ['b01', 'hook', 'Your phone and your laptop share one public address, yet every reply finds the right one.', ['c01', 'c04']],
  ['b02', 'explanation', "On the way out, the router rewrites each packet's source from a private address to its own public address.", ['c02']],
  ['b03', 'explanation', 'It tracks each active connection, and makes further changes to each packet, so that replies are not ambiguous.', ['c03', 'c05']],
  ['b04', 'explanation', 'When a reply returns, the router uses that tracking data to pick which private address gets it.', ['c04']],
  ['b05', 'takeaway', 'This works only when the conversation starts inside the private network.', ['c06']]],
 coverTitle: 'One public address, many devices', coverParams: { stages: [V(0, 'out')], rows: 2 },
 sb: [
  ['b01', 7, { title: 'One address, many devices', stages: [V(0, 'out'), V(3.5, 'back')], rows: 2 }, 'Shared public address', 'packet leaves the phone, source rewritten at the router, then a reply is rewritten back', 'token moves out and back', ['c01', 'c04']],
  ['b02', 6, { title: 'Out: source rewritten', stages: [V(0, 'out')], rows: 0 }, 'Private to public', 'the label changes at the router from the private to the public address', 'token moves and its label changes', ['c02']],
  ['b03', 7, { title: 'The router keeps a table', stages: [V(0, 'idle')], rows: 2 }, 'Tracks each connection', 'table with two connections appears inside the router area', 'static table', ['c03', 'c05']],
  ['b04', 6, { title: 'Back: use the table', stages: [V(0, 'back')], rows: 2 }, 'Reply finds its device', 'reply returns and the matching row lights up', 'token moves back', ['c04']],
  ['b05', 7, { title: 'Only if it starts inside', stages: [V(0, 'blocked')], rows: 2 }, 'No entry: dropped', 'an unsolicited packet reaches the router and stops', 'token stops at the router', ['c06']]],
 review: {
  mechanical: [{ name: 'npm run check (all)', result: 'pass', detail: '27 checks pass' }, { name: 'npm run citations', result: 'pass', detail: '6/6 excerpts verified in Wikipedia Network address translation' }],
  lenses: [
   { lens: 'accuracy', verdict: 'pass', findings: [
    F('f1', 'minor', 'b03', 'Wikipedia is a tertiary source; the narration avoids port numbers, which the page says are rewritten for TCP and UDP (so the picture is simplified). "Only when the conversation starts inside" describes basic one-to-many NAT; the page notes other NAT types and traversal techniques.', 'Add RFC 2663 or RFC 3022 as a primary source before upload.'),
    F('f2', 'minor', 'b05', 'The "dropped" outcome is our reading of "no table entry"; the source says outside browsers cannot reach a site inside and that translation tables are set up by the outbound packet.', 'Say "cannot start one" in the description; keep narration at the source wording.')] },
   { lens: 'pedagogy_cold_viewer', verdict: 'pass', findings: [F('f3', 'minor', 'b01', 'A newcomer may not know the difference between private and public addresses; the on-screen example addresses are documentation examples.', 'Description explains it; the labels show the two addresses.')] },
   { lens: 'hook_retention_payoff', verdict: 'pass', findings: [F('f4', 'minor', 'b03', 'The table beat is static for about 7 s.', 'Animate rows appearing in a later revision.')] },
   { lens: 'originality_accessibility', verdict: 'pass', findings: [F('f5', 'minor', 'b01', 'Token labels are 40 px, just under the 44 px guideline; colour is not the only cue.', 'Raise the label size in a scene revision.')] }]},
 qa: { citations: '6/6 excerpts verified (Wikipedia NAT)', flashing: 'no flashing; slow token moves', hook: 'hook b01 shows the shared address and a reply returning; payoff b04 explains the table (c04)', neutral: ['skipped', 'single tertiary source (Wikipedia); open minor f1'], notes: 'Existing-topic backlog episode on a new scene (nat-table). Phone check and technical accuracy sign-off pending.' },
 publish: { titles: ['How your phone and laptop share one public address', 'NAT explained in one picture', 'Why replies find the right device behind your router'], descriptions: { youtube: 'Your phone and laptop share one public address, yet replies still find the right device. The router rewrites each outgoing packet source to its public address, tracks each active connection, and uses that table to deliver the reply to the right private address.\n\nAddresses on screen are documentation examples. The picture leaves out port numbers, which real NAT also rewrites. Narration is synthetic (text-to-speech).\n\nSource: Wikipedia, Network address translation.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'How one public address serves many devices: NAT. Narration is synthetic.', tiktok: 'Why your phone and laptop share one address. Narration is synthetic.' }, hashtags: ['#networking', '#NAT', '#router', '#IP', '#computernetworks', '#shorts'], pinned_comment: 'Source: Wikipedia, Network address translation. Addresses are examples; ports are left out for simplicity. Narration is synthetic. Corrections welcome.', engagement_question: 'Have you ever had to open a port on your router? What for?', references: ['Wikipedia, Network address translation. https://en.wikipedia.org/wiki/Network_address_translation'], related_topic_ids: ['T008', 'T007'] },
};
