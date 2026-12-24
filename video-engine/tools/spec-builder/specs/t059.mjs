import { F, M, mk } from './_mk.mjs';
const ENm = 'Electronics Notes (tertiary source; written by Ian Poole)';
const src = { en: { url: 'https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php', title: 'Electronics Notes: 3G UMTS network architecture', type: 'other', publication: ENm } };
export default mk({
 id: 'T059', slug: 'sgsn-and-ggsn', srcs: src, scene: 'net-map',
 claims: [
  ['c01', 'The SGSN managed the data sessions.', 'en', 'Packet switched elements', 'The SGSN managed the data sessions', 'medium'],
  ['c02', 'The SGSN also managed what were termed the PDP (Packet data Protocol) contexts.', 'en', 'Packet switched elements', 'it also managed what were termed the PDP', 'medium'],
  ['c03', 'The GGSN handled inter-working between the UMTS packet switched network and external packet switched networks, and could be considered as a very sophisticated router.', 'en', 'Packet switched elements', 'inter-working between the UMTS packet switched network and external packet switched networks', 'medium'],
  ['c04', 'When the GGSN received data addressed to a specific user whose session was active, it forwarded the data to the SGSN serving that UE (the source says it checked the user was active; the 3GPP condition is an active PDP context).', 'en', 'Packet switched elements', 'it checked if the user was active and then forwarded the data to the SGSN serving the particular UE', 'medium']],
 misconceptions: ['The SGSN and GGSN do the same job.'], surprising: ['The GGSN works like a gateway router.'], visual: ['net-map: PS core lit, then a sequence of data for a user'],
 hooks: [
  ['h1', 'Two key nodes in the 3G packet core: SGSN and GGSN.', 'Open loop', ['c01', 'c03'], 'b01', [4, 5, 5, 3, 4, 5]],
  ['h2', 'The GGSN works like a gateway router.', 'Surprising fact', ['c03'], 'b03', [4, 5, 5, 4, 4, 5]],
  ['h3', 'SGSN vs GGSN: what is the difference?', 'Interview challenge', ['c01', 'c03'], 'b02', [3, 5, 5, 3, 4, 4]],
  ['h4', 'For an active session, the GGSN passes user data to the serving SGSN.', 'Consequence first', ['c04'], 'b04', [4, 4, 4, 4, 4, 4]],
  ['h5', 'The SGSN and GGSN are not the same box doing the same job.', 'Misconception buster', ['c01', 'c03'], 'b05', [3, 4, 4, 4, 3, 4]]],
 rationale: 'New 3G chapter 2 series (3G-02-07). Every claim is a literal Electronics Notes UMTS architecture statement. Scoped to "the data arrived at the GGSN and was forwarded to the SGSN serving the UE"; it does not describe GTP tunnelling or the Gn interface, which are separate Shorts. Needs web-enabled review and a human telecom check.',
 learning: 'Say the SGSN manages data sessions and PDP contexts, and the GGSN connects to external packet networks and passes a user\'s data to the serving SGSN.', dur: 30,
 beats: [
  ['b01', 'hook', 'Two key nodes in the 3G packet core: the SGSN and the GGSN.', ['c01', 'c03']],
  ['b02', 'explanation', 'The SGSN managed the data sessions and the PDP contexts.', ['c01', 'c02']],
  ['b03', 'explanation', 'The GGSN handled inter-working with external packet networks, like a gateway router.', ['c03']],
  ['b04', 'explanation', 'For a user with an active session, the GGSN forwarded the data to the SGSN serving that phone.', ['c04']],
  ['b05', 'takeaway', 'SGSN: sessions for the phone. GGSN: the gateway to external packet networks.', ['c01', 'c03']]],
 coverTitle: 'SGSN and GGSN', coverParams: { reveal: { utran: 9 }, labels: { ps: 'SGSN' }, focus: [{ t: 0, ids: ['rnc', 'iups', 'ps'] }] },
 sb: [
  ['b01', 6, { title: 'SGSN and GGSN', labels: { ps: 'SGSN' }, focus: [{ t: 0, ids: ['ps'] }] }, 'Two packet-core nodes', 'PS cloud lit', 'cloud glows', ['c01', 'c03']],
  ['b02', 8, { title: 'SGSN: the sessions', labels: { ps: 'SGSN' }, focus: [{ t: 0, ids: ['rnc', 'iups', 'ps'] }] }, 'Data sessions, PDP contexts', 'RNC to the PS core', 'dots flow down Iu-PS', ['c01', 'c02']],
  ['b03', 7, { title: 'GGSN: the gateway', labels: { ps: 'GGSN' }, focus: [{ t: 0, ids: ['ps'] }] }, 'External packet networks', 'PS cloud relabelled GGSN', 'cloud glows', ['c03']],
  ['b04', 8, { _scene: 'sequence-diagram', title: 'Data for a user', actors: ['GGSN', 'SGSN'], messages: [M(0.3, 0, 1, 'user data', 'active session: to the SGSN')] }, 'GGSN forwards to the SGSN', 'one arrow GGSN to SGSN', 'arrow travels', ['c04']],
  ['b05', 6, { title: 'Two different jobs', labels: { ps: 'SGSN' }, focus: [{ t: 0, ids: ['ps'] }, { t: 3, ids: ['rnc', 'iups', 'ps'] }] }, 'SGSN sessions, GGSN gateway', 'PS cloud lit', 'cloud glows', ['c01', 'c03']]],
 accFindings: [F('f0', 'minor', 'b02', 'Quality of service and PDP contexts are described only as the source states them; GTP tunnelling and the Gn interface are not covered.', 'Narration stays within the Electronics Notes sentences; GTP is a separate Short.', 'fixed')],
 hookQa: 'hook b01 names two data nodes; payoff b04 shows data going GGSN to the serving SGSN (c04)',
 publish: { titles: ['SGSN vs GGSN in 3G', 'What the 3G packet core does', 'GGSN: the packet gateway'], descriptions: { youtube: 'In the 3G UMTS packet core, the SGSN managed the data sessions with the required quality of service, and managed the PDP contexts, the pipes over which the data was sent. The GGSN handled inter-working between the UMTS packet switched network and external packet switched networks, and could be considered as a very sophisticated router. When data arrived for a user, the GGSN checked the user was active and forwarded it to the SGSN serving that phone.\n\nSimplified: GTP tunnelling, network-requested PDP context activation and quality-of-service negotiation are not covered; SGSN and GGSN functions can also be combined in one physical node. Narration is synthetic (text-to-speech).\n\nSource: Electronics Notes, 3G UMTS network architecture.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'SGSN vs GGSN in 3G. Narration is synthetic.', tiktok: 'GGSN: the sophisticated router. Narration is synthetic.' }, hashtags: ['#telecom', '#3G', '#SGSN', '#GGSN', '#shorts'], pinned_comment: 'Source: Electronics Notes (3G UMTS network architecture). Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'Packet core engineers: what was the busiest GGSN function in your network?', references: ['Electronics Notes, 3G UMTS network architecture. https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php'], related_topic_ids: ['T056', 'T058'] },
});
