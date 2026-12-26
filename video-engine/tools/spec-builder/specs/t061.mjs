import { F, M, SL, mk } from './_mk.mjs';
const WPm = 'Wikipedia (tertiary source; its own citations not independently checked)';
const ENm = 'Electronics Notes (tertiary source; written by Ian Poole)';
const src = { gp: { url: 'https://en.wikipedia.org/wiki/GPRS_core_network', title: 'Wikipedia: GPRS core network', type: 'other', publication: WPm }, apn: { url: 'https://en.wikipedia.org/wiki/Access_Point_Name', title: 'Wikipedia: Access Point Name', type: 'other', publication: WPm }, en: { url: 'https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php', title: 'Electronics Notes: 3G UMTS network architecture', type: 'other', publication: ENm } };
export default mk({
 id: 'T061', slug: 'what-is-a-pdp-context', srcs: src, scene: 'net-map',
 claims: [
  ['c01', 'The PDP context is a data structure present on both the SGSN and the GGSN which contains the subscriber\'s session information when the subscriber has an active session.', 'gp', 'PDP context', 'which contains the subscriber\'s session information when the subscriber has an active session', 'medium'],
  ['c02', 'When a mobile wants to use GPRS, it must first attach and then activate a PDP context (the usual phone-initiated path; the network can also request activation).', 'gp', 'PDP context', 'it must first attach and then', 'medium'],
  ['c03', 'Activating a PDP context allocates a PDP context data structure in the SGSN the subscriber is currently visiting and the GGSN serving the subscriber\'s access point.', 'gp', 'PDP context', 'This allocates a PDP context data structure in the SGSN that the subscriber is currently visiting and the GGSN serving the subscriber\'s access point', 'medium'],
  ['c04', 'The SGSN and GGSN were first developed for GPRS and their use was carried over into the UMTS network architecture.', 'en', 'Packet switched elements', 'its use has been carried over into the UMTS network architecture', 'medium']],
 misconceptions: ['A PDP context is a radio connection.'], surprising: ['The PDP context lives in two nodes at once: the SGSN and the GGSN.'], visual: ['net-map: PS core lit; state-timeline attach then activate'],
 hooks: [
  ['h1', 'Before a 3G phone sends data, it needs a PDP context.', 'Open loop', ['c02'], 'b02', [4, 5, 5, 3, 4, 5]],
  ['h2', 'A PDP context is held in the SGSN and the GGSN.', 'Surprising fact', ['c01'], 'b03', [4, 5, 5, 4, 4, 5]],
  ['h3', 'What is a PDP context?', 'Interview challenge', ['c01'], 'b01', [3, 5, 5, 3, 4, 4]],
  ['h4', 'No PDP context, no data session.', 'Consequence first', ['c02'], 'b02', [4, 4, 4, 4, 4, 4]],
  ['h5', 'A PDP context is not a radio link: it is session state in the packet core.', 'Misconception buster', ['c01'], 'b04', [3, 4, 4, 4, 3, 4]]],
 rationale: 'New 3G chapter 2 series (3G-02-12). Claims are literal Wikipedia GPRS core network sentences plus the Electronics Notes statement that the SGSN and GGSN carried over into UMTS. Narration is hedged to the GPRS-based packet core and does not describe QoS, network-requested activation or Direct Tunnel. Needs web-enabled review and a human telecom check.',
 learning: 'Say a phone attaches and then activates a PDP context, and that this creates session state in both the SGSN and the GGSN.', dur: 30,
 beats: [
  ['b01', 'hook', 'In the 3G packet core, data starts with a PDP context.', ['c01', 'c04']],
  ['b02', 'explanation', 'For phone-initiated data, the phone first attaches and then activates a PDP context.', ['c02']],
  ['b03', 'explanation', 'Activation allocates PDP context state in the SGSN the phone is visiting, and in the GGSN serving its access point, among other places.', ['c03']],
  ['b04', 'explanation', 'The PDP context holds the subscriber\'s session information while the session is active.', ['c01']],
  ['b05', 'takeaway', 'So a PDP context is session state held in the SGSN and GGSN, among other places.', ['c01', 'c03']]],
 coverTitle: 'What is a PDP context?', coverParams: { reveal: { utran: 9 }, labels: { ps: 'PDP context' }, focus: [{ t: 0, ids: ['ps'] }] },
 sb: [
  ['b01', 6, { title: 'What is a PDP context?', labels: { ps: 'SGSN+GGSN' }, focus: [{ t: 0, ids: ['rnc', 'iups', 'ps'] }] }, 'The packet core', 'PS cloud lit', 'dots flow down Iu-PS', ['c01', 'c04']],
  ['b02', 7, { title: 'Attach, then activate', states: SL([0.5, 'Attach', 'the phone joins GPRS'], [3, 'Activate PDP context', 'then data can flow']) }, 'Attach, then activate', 'two steps in turn', 'progress bar fills', ['c02']],
  ['b03', 8, { title: 'In the SGSN and GGSN', labels: { ps: 'SGSN+GGSN' }, focus: [{ t: 0, ids: ['ps'] }] }, 'State in the SGSN and GGSN', 'PS cloud lit', 'cloud glows', ['c03']],
  ['b04', 7, { title: 'Session information', states: SL([0.5, 'PDP context', 'a data structure'], [3, 'Session information', 'while the session is active']) }, 'Holds the session information', 'two items in turn', 'progress bar fills', ['c01']],
  ['b05', 6, { title: 'State in the core', labels: { ps: 'SGSN+GGSN' }, focus: [{ t: 0, ids: ['rnc', 'iups', 'ps'] }] }, 'Held in the core nodes and more', 'PS cloud lit', 'dots flow down Iu-PS', ['c01', 'c03']]],
 accFindings: [F('f0', 'minor', 'b01', 'The PS cloud is labelled SGSN+GGSN as one box; they are separate nodes.', 'Narration names them as separate nodes; the cloud label is a simplification.', 'fixed')],
 hookQa: 'hook b01 says data starts with a PDP context; payoff b03 shows it is created in the SGSN and the GGSN (c03)',
 publish: { titles: ['What is a PDP context in 3G?', 'PDP context: session state in the 3G core', 'Attach, then activate a PDP context'], descriptions: { youtube: "In the GPRS-based packet core that 3G uses, a mobile must first attach and then activate a PDP context. Activation allocates a PDP context data structure in the SGSN the phone is visiting and the GGSN serving its access point. The PDP context holds the subscriber's session information while the session is active.\n\nSimplified: the phone also holds PDP context state (3GPP TS 23.060: activated in the MS, SGSN and GGSN), and the network can start activation itself; neither is covered. The 3G packet core builds on the GPRS core network, and the source pages describe GPRS; 3GPP details (QoS, Direct Tunnel, network-requested activation) are not covered.\n\nSources: Wikipedia, GPRS core network; Electronics Notes, 3G UMTS network architecture. Narration is synthetic (text-to-speech).\n\nHop by Bit: networking and telecom, one hop at a time.", instagram: 'What is a PDP context in 3G?. Narration is synthetic.', tiktok: 'PDP context: session state in the 3G core. Narration is synthetic.' }, hashtags: ['#telecom', '#3G', '#PDPcontext', '#GPRS', '#shorts'], pinned_comment: 'Sources: Wikipedia (GPRS core network) and Electronics Notes. Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'Packet core engineers: how many PDP contexts did a typical phone hold at once on your network?', references: ['Wikipedia, GPRS core network. https://en.wikipedia.org/wiki/GPRS_core_network', 'Wikipedia, Access Point Name. https://en.wikipedia.org/wiki/Access_Point_Name', 'Electronics Notes, 3G UMTS network architecture. https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php'], related_topic_ids: ['T059', 'T062'] },
});
