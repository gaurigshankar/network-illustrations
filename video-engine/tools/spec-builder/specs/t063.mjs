import { F, M, SL, mk } from './_mk.mjs';
const WPm = 'Wikipedia (tertiary source; its own citations not independently checked)';
const ENm = 'Electronics Notes (tertiary source; written by Ian Poole)';
const src = { gp: { url: 'https://en.wikipedia.org/wiki/GPRS_core_network', title: 'Wikipedia: GPRS core network', type: 'other', publication: WPm }, apn: { url: 'https://en.wikipedia.org/wiki/Access_Point_Name', title: 'Wikipedia: Access Point Name', type: 'other', publication: WPm }, en: { url: 'https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php', title: 'Electronics Notes: 3G UMTS network architecture', type: 'other', publication: ENm } };
export default mk({
 id: 'T063', slug: 'gtp-c-and-gtp-u', srcs: src, scene: 'state-timeline',
 claims: [
  ['c01', 'GTP-C is used for control reasons, including setup and deletion of PDP contexts.', 'gp', 'GPRS tunnelling protocol', 'setup and deletion of PDP contexts', 'medium'],
  ['c02', 'GTP-U is used for transfer of user data in separated tunnels for each PDP context.', 'gp', 'GPRS tunnelling protocol', 'for transfer of user data in separated tunnels for each', 'medium'],
  ['c03', 'The SGSN and GGSN were first developed for GPRS and their use was carried over into the UMTS network architecture.', 'en', 'Packet switched elements', 'its use has been carried over into the UMTS network architecture', 'medium']],
 misconceptions: ['GTP is one protocol doing one job.'], surprising: ['User data runs in separate tunnels for each PDP context.'], visual: ['state-timeline: GTP-C then GTP-U; net-map PS cloud'],
 hooks: [
  ['h1', 'GTP is two protocols in one name: GTP-C and GTP-U.', 'Surprising fact', ['c01', 'c02'], 'b01', [4, 5, 5, 4, 4, 5]],
  ['h2', 'In the core nodes, each PDP context gets its own user-data tunnel.', 'Surprising fact', ['c02'], 'b03', [4, 5, 5, 4, 4, 5]],
  ['h3', 'GTP-C vs GTP-U: what is the difference?', 'Interview challenge', ['c01', 'c02'], 'b02', [3, 5, 5, 3, 4, 4]],
  ['h4', 'Control and user data take different GTP paths in the packet core.', 'Consequence first', ['c01', 'c02'], 'b04', [4, 4, 4, 4, 4, 4]],
  ['h5', 'GTP splits control from user data.', 'Misconception buster', ['c01', 'c02'], 'b01', [3, 4, 4, 4, 3, 4]]],
 rationale: 'New 3G chapter 2 series (3G-02-18). Claims are two literal Wikipedia GPRS core network lines. The video does not say which interfaces carry GTP (Gn, Gp, Iu-PS) because the source excerpts do not; the topic-list title mentions Gn/Gp and that is left for a later, better-sourced Short. Needs web-enabled review and a human telecom check.',
 learning: 'Say GTP has a control part (GTP-C: setup and deletion of PDP contexts) and a user-data part (GTP-U: a separate tunnel for each PDP context).', dur: 30,
 beats: [
  ['b01', 'hook', 'GTP has a control part and a user-data part: GTP-C and GTP-U.', ['c01', 'c02']],
  ['b02', 'explanation', 'GTP-C is for control, including setup and deletion of PDP contexts.', ['c01']],
  ['b03', 'explanation', 'GTP-U transfers user data in tunnels, separate for each PDP context in the core nodes.', ['c02']],
  ['b04', 'explanation', 'The packet core, with the SGSN and GGSN, carried over from GPRS into UMTS.', ['c03']],
  ['b05', 'takeaway', 'GTP-C controls the contexts. GTP-U carries the data.', ['c01', 'c02']]],
 coverTitle: 'GTP-C vs GTP-U', coverParams: { title: 'GTP-C vs GTP-U', states: SL([0.3, 'GTP-C', 'control'], [1.5, 'GTP-U', 'user data']), duration: 5 },
 sb: [
  ['b01', 6, { title: 'GTP-C and GTP-U', states: SL([0.8, 'GTP-C', 'control'], [3, 'GTP-U', 'user data']) }, 'Control and user data', 'two items in turn', 'progress bar fills', ['c01', 'c02']],
  ['b02', 7, { title: 'GTP-C: control', states: SL([0.5, 'GTP-C', 'for control'], [2.8, 'PDP contexts', 'setup and deletion']) }, 'Setup and deletion of contexts', 'two items in turn', 'progress bar fills', ['c01']],
  ['b03', 7, { title: 'GTP-U: user data', states: SL([0.5, 'GTP-U', 'transfers user data'], [2.8, 'Separate tunnels', 'for each PDP context']) }, 'User data in separate tunnels', 'two items in turn', 'progress bar fills', ['c02']],
  ['b04', 7, { _scene: 'net-map', title: 'The packet core', labels: { ps: 'SGSN, GGSN' }, focus: [{ t: 0, ids: ['ps'] }] }, 'SGSN and GGSN: GPRS to UMTS', 'PS cloud lit', 'cloud glows', ['c03']],
  ['b05', 6, { title: 'Control vs data', states: SL([0.5, 'GTP-C', 'controls the contexts'], [3, 'GTP-U', 'carries the data']) }, 'GTP-C controls, GTP-U carries', 'two items in turn', 'progress bar fills', ['c01', 'c02']]],
 accFindings: [F('f0', 'minor', 'b03', 'GTP-U tunnels differ per leg (RAB at the RNC, PDP context in the GSNs), which a single tunnel picture would hide.', 'b03 no longer draws an RNC-to-core path; it shows text cards, and narration says in the core nodes.', 'fixed')],
 hookQa: 'hook b01 names two GTP protocols; payoff b05 sets control against user data (c01, c02)',
 publish: { titles: ['GTP-C vs GTP-U in 3G', 'What GTP does in the packet core', 'GTP-U: user data in tunnels'], descriptions: { youtube: 'GPRS Tunnelling Protocol (GTP) in the packet core has a control part and a user-data part. GTP-C is used for control, including setup and deletion of PDP contexts. GTP-U transfers user data in separated tunnels for each PDP context. The SGSN and GGSN that use it were first developed for GPRS and carried over into the UMTS architecture.\n\nSimplified: the 3G packet core builds on the GPRS core network, and the source pages describe GPRS; 3GPP details (QoS, Direct Tunnel, network-requested activation) are not covered. Which interfaces carry GTP is not covered; in UMTS the GTP-U tunnel also has an RNC-to-SGSN leg over Iu-PS tied to the RAB, and GTP-prime for charging is separate.\n\nSources: Wikipedia, GPRS core network; Electronics Notes, 3G UMTS network architecture. Narration is synthetic (text-to-speech).\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'GTP-C vs GTP-U in 3G. Narration is synthetic.', tiktok: 'What GTP does in the packet core. Narration is synthetic.' }, hashtags: ['#telecom', '#3G', '#GTP', '#GPRS', '#shorts'], pinned_comment: 'Sources: Wikipedia (GPRS core network) and Electronics Notes. Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'Core engineers: which GTP-C message do you see most when troubleshooting?', references: ['Wikipedia, GPRS core network. https://en.wikipedia.org/wiki/GPRS_core_network', 'Wikipedia, Access Point Name. https://en.wikipedia.org/wiki/Access_Point_Name', 'Electronics Notes, 3G UMTS network architecture. https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php'], related_topic_ids: ['T059', 'T061'] },
});
