import { F, M, mk } from './_mk.mjs';
const src = { en: { url: 'https://www.electronics-notes.com/articles/connectivity/3g-umts/radio-access-network-utra-utran.php', title: 'Electronics Notes: UMTS UTRA / UTRAN radio network subsystem', type: 'other', publication: 'Electronics Notes (independent tutorial site)' }, rnc: { url: 'https://en.wikipedia.org/wiki/Radio_Network_Controller', title: 'Wikipedia: Radio Network Controller', type: 'other', publication: 'Wikipedia (tertiary source; its own citations not independently checked)' } };
export default mk({
 id: 'T054', slug: 'what-is-an-rnc', srcs: src, scene: 'net-map',
 claims: [
  ['c01', 'The RNC controls the Node Bs that are connected to it.', 'en', 'UTRAN and RNS', 'controls the Node Bs that are connected to it', 'medium'],
  ['c02', 'The RNC undertakes the radio resource management and some of the mobility management functions, although not all.', 'en', 'UTRAN and RNS', 'The RNC undertakes the radio resource management and some of the mobility management functions, although not all', 'medium'],
  ['c03', 'The RNC connects to the circuit-switched core through a Media Gateway and to the SGSN in the packet-switched core.', 'rnc', 'Introduction', 'Serving GPRS Support Node) in the', 'medium'],
  ['c04', 'The RNC to the circuit-switched core is Iu-CS and to the packet-switched core is Iu-PS; Iub is between the RNC and the Node B.', 'rnc', 'Interfaces', 'is called Iu-CS and between the RNC and the Packet Switched Core Network is called Iu-PS.', 'medium'],
  ['c05', 'The signalling protocol the RNC uses to control a Node B is NBAP, carried over Iub.', 'rnc', 'Protocols', 'control of the Node B by the RNC is called', 'medium'],
  ['c06', 'The Iur interface allows communication between different RNCs within the UTRAN.', 'en', 'UTRAN and RNS', 'The Iur interface allows communication between different RNCs within the UTRAN.', 'medium']],
 misconceptions: ['The RNC makes every radio decision; or it is part of the core.'], surprising: ['One RNC controls many Node Bs and also connects to two different core domains.'], visual: ['sequence-diagram: RNC with Node B, then RNC with the core'],
 hooks: [
  ['h1', 'One box controls many 3G base stations: the RNC.', 'Surprising fact', ['c01'], 'b02', [4, 5, 5, 4, 4, 5]],
  ['h2', 'What does the RNC actually control in a 3G network?', 'Open loop', ['c01', 'c02'], 'b03', [4, 5, 5, 3, 4, 5]],
  ['h3', 'Node B or RNC: who manages the radio resources?', 'Interview challenge', ['c01', 'c02'], 'b03', [4, 5, 5, 3, 4, 4]],
  ['h4', 'The RNC speaks NBAP to the Node B and RANAP to the core.', 'Surprising fact', ['c04', 'c05'], 'b05', [3, 4, 4, 4, 3, 4]],
  ['h5', 'The RNC is not core; it is the controller of the radio side.', 'Misconception buster', ['c01', 'c04'], 'b04', [3, 4, 4, 4, 3, 4]]],
 rationale: 'New 3G (WCDMA) chapter 2 series (3G-02-02). Telecom-audience definition episode, scoped to what the Wikipedia article states: controls the Node Bs, does radio resource management and some mobility functions, connects to the CS core via a Media Gateway and the SGSN, controls the Node B over NBAP on Iub. It deliberately avoids the "brain of the network" metaphor and does not claim the RNC makes all radio decisions, because HSDPA moved some logic to the Node B (earlier Codex finding). Needs web-enabled Codex review and a human telecom check.',
 learning: 'Say what an RNC controls, which two core interfaces it uses, and what protocol it uses toward the Node B.', dur: 31,
 beats: [
  ['b01', 'hook', 'One box controls many 3G base stations: the RNC.', ['c01']],
  ['b02', 'explanation', 'The radio network controller governs the Node Bs connected to it.', ['c01']],
  ['b03', 'explanation', 'It carries out radio resource management and some of the mobility management functions.', ['c02']],
  ['b04', 'explanation', 'Towards the core, it uses Iu-CS for circuit-switched traffic and Iu-PS to reach the SGSN for packets.', ['c03', 'c04']],
  ['b05', 'takeaway', 'And it controls each Node B with the NBAP signalling protocol over Iub.', ['c05']]],
 coverTitle: 'What is an RNC?', coverParams: { actors: ['Node B', 'RNC'], messages: [M(0, 1, 0, 'NBAP'), M(0.1, 0, 1, 'Control')] },
 sb: [
  ['b01', 5, { title: 'One RNC, many Node Bs', reveal: { towers: 0.2, iub: 0.8, rnc: 1.2 }, focus: [{ t: 1.6, ids: ['towers', 'iub', 'rnc'] }], labels: {} }, 'RNC controls Node Bs', 'three towers feed one RNC', 'links appear, dots flow', ['c01']],
  ['b02', 6, { title: 'RNC governs Node Bs', reveal: { towers: 0, iub: 0, rnc: 0 }, focus: [{ t: 0, ids: ['rnc', 'iub', 'towers'] }] }, 'Governs its Node Bs', 'RNC lit, Node Bs and Iub lit', 'dots flow down Iub', ['c01']],
  ['b03', 7, { title: 'Radio resources + mobility', reveal: { phones: 0, uu: 0, towers: 0, iub: 0, rnc: 0 }, focus: [{ t: 0, ids: ['phones', 'uu', 'towers', 'iub', 'rnc'] }] }, 'Radio resources, mobility', 'phones to RNC chain lit', 'dots flow along Uu and Iub', ['c02']],
  ['b04', 8, { title: 'Iu-CS and Iu-PS', reveal: { towers: 0, iub: 0, rnc: 0, iucs: 0.3, cs: 0.3, iups: 3.6, ps: 3.6 }, focus: [{ t: 0, ids: ['rnc', 'iucs', 'cs'] }, { t: 3.5, ids: ['rnc', 'iups', 'ps'] }] }, 'Iu-CS and Iu-PS', 'RNC to CS core, then to PS core', 'highlight moves between cores', ['c03', 'c04']],
  ['b05', 6, { title: 'NBAP over Iub', reveal: { towers: 0, iub: 0, rnc: 0 }, focus: [{ t: 0, ids: ['rnc', 'iub', 'towers'] }] }, 'NBAP over Iub', 'RNC, Iub and Node Bs lit', 'dots flow down Iub', ['c05']]],
 accFindings: [F('f0', 'major', 'b03', 'Do not call the RNC the brain or say it makes all radio decisions; HSPA moved fast scheduling and HARQ to the Node B (earlier Codex finding, docs/30).', 'Web-enabled Codex review (TS 25.410, 23.002): Iu-CS must not be shown as only to an MGW; the scene now says circuit-switched core and packet core (SGSN). Narration names no brain metaphor.', 'fixed')],
 hookQa: 'hook b01 says one box controls many base stations; payoff b05 shows NBAP control of the Node B (c01, c05)',
 publish: { titles: ['What is an RNC? The 3G controller', 'What does the RNC control in 3G?', 'RNC, Iu-CS, Iu-PS and NBAP in 30 seconds'], descriptions: { youtube: 'The radio network controller (RNC) governs the Node Bs connected to it in the UMTS radio access network. It carries out radio resource management and some of the mobility management functions. Towards the core it uses Iu-CS to the circuit-switched core, through a Media Gateway, and Iu-PS to the SGSN in the packet-switched core. It controls each Node B with the NBAP signalling protocol over Iub.\n\nSimplified: Iur and the HSPA split of functions between RNC and Node B are not covered. Narration is synthetic (text-to-speech).\n\nSource: Wikipedia, Radio Network Controller.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'What is an RNC? The 3G controller. Narration is synthetic.', tiktok: 'RNC, Iu-CS, Iu-PS and NBAP in 30 seconds. Narration is synthetic.' }, hashtags: ['#telecom', '#3G', '#RNC', '#UMTS', '#shorts'], pinned_comment: 'Source: Wikipedia (Radio Network Controller). Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'RAN engineers: what did the RNC handle that you were glad to see move?', references: ['Wikipedia, Radio Network Controller. https://en.wikipedia.org/wiki/Radio_Network_Controller'], related_topic_ids: ['T052', 'T053'] },
});
