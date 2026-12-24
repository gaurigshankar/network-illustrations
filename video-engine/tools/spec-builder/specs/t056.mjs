import { F, M, mk } from './_mk.mjs';
const WPm = 'Wikipedia (tertiary source; its own citations not independently checked)';
const src = { rnc: { url: 'https://en.wikipedia.org/wiki/Radio_Network_Controller', title: 'Wikipedia: Radio Network Controller', type: 'other', publication: WPm } };
export default mk({
 id: 'T056', slug: 'iu-cs-vs-iu-ps', srcs: src, scene: 'net-map',
 claims: [
  ['c01', 'The interface between the RNC and the circuit-switched core is Iu-CS, and between the RNC and the packet-switched core is Iu-PS.', 'rnc', 'Interfaces', 'is called Iu-CS and between the RNC and the Packet Switched Core Network is called Iu-PS.', 'medium'],
  ['c03', 'The RNC connects to the SGSN in the packet-switched core network.', 'rnc', 'Introduction', 'Serving GPRS Support Node) in the', 'medium'],
  ['c04', 'Iu interfaces carry user traffic, such as voice or data, as well as control information.', 'rnc', 'Interfaces', 'Iu interfaces carry user traffic (such as voice or data) as well as control information', 'medium'],
  ['c05', 'RANAP is the signalling protocol for communication between the RNC and the core network and is carried over Iu.', 'rnc', 'Protocols', 'Signalling protocol responsible for communication between RNC and the core network is called', 'medium']],
 misconceptions: ['Iu is one link carrying everything.'], surprising: ['One RNC has two separate core-facing interfaces, one per core domain.'], visual: ['net-map: RNC lit with CS cloud then PS cloud'],
 hooks: [
  ['h1', 'One RNC, two doors to the core: Iu-CS and Iu-PS.', 'Surprising fact', ['c01'], 'b03', [4, 5, 5, 4, 4, 5]],
  ['h2', 'Why does a 3G RNC have two interfaces to the core?', 'Open loop', ['c01', 'c04'], 'b04', [4, 5, 5, 3, 4, 5]],
  ['h3', 'Iu-CS vs Iu-PS: what is the difference?', 'Interview challenge', ['c01'], 'b02', [3, 5, 5, 3, 4, 4]],
  ['h4', 'Calls and data leave the 3G radio network through different interfaces.', 'Consequence first', ['c01', 'c04'], 'b03', [4, 4, 4, 4, 4, 4]],
  ['h5', 'Iu is not one link: it comes in a circuit and a packet flavour.', 'Misconception buster', ['c01'], 'b02', [3, 4, 4, 4, 3, 4]]],
 rationale: 'New 3G chapter 2 series (3G-02-16). Scoped to Wikipedia RNC article statements; deliberately says "circuit-switched core" and "SGSN", not just "MGW", after the web-enabled Codex review of T054 (the CS side has MSC Server signalling and a media gateway in Release 4 split cores). Needs web-enabled review and a human telecom check.',
 learning: 'Name Iu-CS and Iu-PS, say which core each reaches, and that both carry user traffic and control information.', dur: 30,
 beats: [
  ['b01', 'hook', 'One RNC, two doors to the core: Iu-CS and Iu-PS.', ['c01']],
  ['b02', 'explanation', 'Iu-CS goes to the circuit-switched core.', ['c01']],
  ['b03', 'explanation', 'Iu-PS goes to the packet-switched core, to the SGSN.', ['c01', 'c03']],
  ['b04', 'explanation', 'Both Iu interfaces carry user traffic, such as voice or data, as well as control information.', ['c04']],
  ['b05', 'takeaway', 'The radio network signalling between the RNC and the core is RANAP, carried over Iu.', ['c05']]],
 coverTitle: 'Iu-CS vs Iu-PS', coverParams: { reveal: { utran: 9 }, focus: [{ t: 0, ids: ['rnc', 'iucs', 'iups', 'cs', 'ps'] }] },
 sb: [
  ['b01', 6, { title: 'Two doors to the core', focus: [{ t: 0, ids: ['rnc'] }, { t: 2.6, ids: ['rnc', 'iucs', 'iups', 'cs', 'ps'] }] }, 'Iu-CS and Iu-PS', 'RNC lit, then both exits', 'highlight spreads', ['c01']],
  ['b02', 7, { title: 'Iu-CS: circuit core', focus: [{ t: 0, ids: ['rnc', 'iucs', 'cs'] }] }, 'Iu-CS to the CS core', 'RNC to the CS cloud', 'dots flow down Iu-CS', ['c01']],
  ['b03', 7, { title: 'Iu-PS: packet core', focus: [{ t: 0, ids: ['rnc', 'iups', 'ps'] }], labels: { ps: 'PS (SGSN)' } }, 'Iu-PS to the SGSN', 'RNC to the PS cloud', 'dots flow down Iu-PS', ['c01', 'c03']],
  ['b04', 7, { title: 'Both carry user + control', focus: [{ t: 0, ids: ['rnc', 'iucs', 'iups', 'cs', 'ps'] }] }, 'User traffic and control', 'both exits lit', 'dots flow on both', ['c04']],
  ['b05', 7, { _scene: 'sequence-diagram', title: 'RANAP over Iu', actors: ['RNC', 'Core'], messages: [M(0.3, 0, 1, 'RANAP', 'RNC to core'), M(3.8, 1, 0, 'RANAP', 'core to RNC')] }, 'RANAP over Iu', 'two arrows between RNC and core', 'arrows travel', ['c05']]],
 accFindings: [F('f0', 'major', 'b02', 'Do not collapse the CS core into "the MGW": in Release 4 split cores the MSC Server handles signalling and the media gateway the bearer (web-enabled Codex review of T054).', 'Web-enabled Codex review (TS 25.410 cl 4.1.1, TS 25.401): narration now says only circuit-switched core; RANAP is called the radio network signalling protocol over Iu (NAS messages also pass transparently, not covered).', 'fixed')],
 hookQa: 'hook b01 says two doors to the core; payoff b04 shows both carry user and control traffic (c04)',
 publish: { titles: ['Iu-CS vs Iu-PS in 3G', 'Why a 3G RNC has two core interfaces', 'RNC to core: circuit vs packet'], descriptions: { youtube: 'A 3G radio network controller (RNC) reaches the core network through two interfaces: Iu-CS to the circuit-switched core, and Iu-PS to the SGSN in the packet-switched core. Both Iu interfaces carry user traffic, such as voice or data, as well as control information, and the signalling protocol between the RNC and the core network is RANAP.\n\nSimplified: circuit-core internals (MSC Server, media gateway split) are not covered. Narration is synthetic (text-to-speech).\n\nSource: Wikipedia, Radio Network Controller.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'Iu-CS vs Iu-PS in 3G. Narration is synthetic.', tiktok: 'RNC to core: circuit vs packet. Narration is synthetic.' }, hashtags: ['#telecom', '#3G', '#IuCS', '#IuPS', '#shorts'], pinned_comment: 'Source: Wikipedia (Radio Network Controller). Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'Core engineers: how did you split Iu-CS and Iu-PS transport in your network?', references: ['Wikipedia, Radio Network Controller. https://en.wikipedia.org/wiki/Radio_Network_Controller'], related_topic_ids: ['T052', 'T054'] },
});
