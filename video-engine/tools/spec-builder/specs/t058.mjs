import { F, M, mk } from './_mk.mjs';
const WPm = 'Wikipedia (tertiary source; its own citations not independently checked)';
const ENm = 'Electronics Notes (tertiary source; written by Ian Poole)';
const src = { en: { url: 'https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php', title: 'Electronics Notes: 3G UMTS network architecture', type: 'other', publication: ENm }, wp: { url: 'https://en.wikipedia.org/wiki/Mobile_switching_center', title: 'Wikipedia: Mobile switching center', type: 'other', publication: WPm }, rnc: { url: 'https://en.wikipedia.org/wiki/Radio_Network_Controller', title: 'Wikipedia: Radio Network Controller', type: 'other', publication: WPm } };
export default mk({
 id: 'T058', slug: 'what-is-an-msc', srcs: src, scene: 'net-map',
 claims: [
  ['c01', 'In the classic 3G UMTS core network, the MSC managed the circuit switched calls under way.', 'en', 'Circuit switched elements', 'it managed the circuit switched calls under way', 'medium'],
  ['c02', 'The interface between the RNC and the circuit-switched core is Iu-CS.', 'rnc', 'Interfaces', 'is called Iu-CS and between the RNC and the Packet Switched Core Network is called Iu-PS.', 'medium'],
  ['c03', 'The MSC handles mobility and hand-over requirements during the call.', 'wp', 'Introduction', 'handles mobility and hand-over requirements during the call', 'medium']],
 misconceptions: ['The MSC is a radio node.'], surprising: ['The 3G circuit core has a dedicated call manager.'], visual: ['net-map: CS core lit and labelled MSC'],
 hooks: [
  ['h1', 'In 3G, who manages a voice call? The MSC.', 'Open loop', ['c01'], 'b01', [4, 5, 5, 3, 4, 5]],
  ['h2', 'The 3G circuit core has a call manager: the MSC.', 'Surprising fact', ['c01'], 'b02', [4, 4, 5, 4, 4, 5]],
  ['h3', 'What does an MSC do in a 3G network?', 'Interview challenge', ['c01', 'c03'], 'b03', [3, 5, 5, 3, 4, 4]],
  ['h4', 'A 3G call reaches the MSC over Iu-CS.', 'Consequence first', ['c02'], 'b04', [3, 4, 4, 4, 3, 4]],
  ['h5', 'The MSC is not a radio node: it is the circuit core.', 'Misconception buster', ['c01'], 'b01', [3, 4, 4, 4, 3, 4]]],
 rationale: 'New 3G chapter 2 series (3G-02-06). Scoped to what the Electronics Notes UMTS architecture page and Wikipedia state; deliberately does not mention SMS routing or the Release 4 MSC Server and media gateway split (web-enabled Codex review of the topic list flagged both as too loose). Needs web-enabled review and a human telecom check.',
 learning: 'Say the MSC manages circuit-switched calls, handles mobility and hand-over during a call, and that the RNC reaches the circuit-switched core over Iu-CS.', dur: 30,
 beats: [
  ['b01', 'hook', 'In a classic 3G core, who manages a voice call? The MSC.', ['c01']],
  ['b02', 'explanation', 'In the classic 3G core, the MSC managed the circuit switched calls under way.', ['c01']],
  ['b03', 'explanation', 'It also handles mobility and hand-over during the call.', ['c03']],
  ['b04', 'explanation', 'The RNC reaches the circuit-switched core over the Iu-CS interface.', ['c02']],
  ['b05', 'takeaway', 'So the MSC is the call manager of the classic circuit-switched core.', ['c01', 'c03']]],
 coverTitle: 'What is an MSC?', coverParams: { reveal: { utran: 9 }, labels: { cs: 'MSC' }, focus: [{ t: 0, ids: ['cs'] }] },
 sb: [
  ['b01', 6, { title: 'Who manages the call?', labels: { cs: 'MSC' }, focus: [{ t: 0, ids: ['cs'] }] }, 'The MSC', 'CS core cloud lit', 'cloud glows', ['c01']],
  ['b02', 7, { title: 'MSC: call manager', labels: { cs: 'MSC' }, focus: [{ t: 0, ids: ['rnc', 'iucs', 'cs'] }] }, 'Manages CS calls', 'RNC to the CS core', 'dots flow down Iu-CS', ['c01']],
  ['b03', 7, { title: 'MSC: mobility', states: [{ t: 0.5, label: 'Mobility', detail: 'during the call' }, { t: 2.8, label: 'Hand-over', detail: 'during the call' }] }, 'Mobility and hand-over', 'two items in turn', 'progress bar fills', ['c03']],
  ['b04', 7, { title: 'Iu-CS to the MSC', labels: { cs: 'MSC' }, focus: [{ t: 0, ids: ['rnc', 'iucs', 'cs'] }] }, 'RNC to the CS core over Iu-CS', 'RNC to the CS cloud', 'dots flow down Iu-CS', ['c02']],
  ['b05', 6, { title: 'The MSC in short', states: [{ t: 0.5, label: 'MSC', detail: 'manages circuit switched calls' }, { t: 3, label: 'Mobility, hand-over', detail: 'during the call' }] }, 'MSC recap', 'two items in turn', 'progress bar fills', ['c01', 'c03']]],
 accFindings: [F('f0', 'minor', 'b04', 'The Gateway MSC was removed after the re-review: calling it the way out misstates its incoming-call routing role.', 'Beats now cover the MSC, mobility and hand-over, and Iu-CS only; GMSC is not covered.', 'fixed')],
 hookQa: 'hook b01 asks who manages a 3G voice call; payoff b02 says the MSC managed the circuit switched calls (c01)',
 publish: { titles: ['What is an MSC in 3G?', 'The 3G voice call manager', 'The MSC in the 3G core'], descriptions: { youtube: 'In the classic 3G UMTS core network, the mobile switching centre (MSC) managed the circuit switched calls under way. It also handles mobility and hand-over during a call.\n\nSimplified: describes the classic circuit-switched core; the Release 4 split into an MSC Server (call control) and a media gateway, the charging role and the Gateway MSC are not covered. Narration is synthetic (text-to-speech).\n\nSources: Electronics Notes, 3G UMTS network architecture; Wikipedia, Mobile switching center.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'What is an MSC in 3G? Narration is synthetic.', tiktok: 'The 3G voice call manager. Narration is synthetic.' }, hashtags: ['#telecom', '#3G', '#MSC', '#UMTS', '#shorts'], pinned_comment: 'Sources: Electronics Notes (3G UMTS network architecture) and Wikipedia (Mobile switching center). Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'Core engineers: did your 3G network use a combined MSC or an MSC Server with media gateways?', references: ['Electronics Notes, 3G UMTS network architecture. https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php', 'Wikipedia, Mobile switching center. https://en.wikipedia.org/wiki/Mobile_switching_center'], related_topic_ids: ['T052', 'T056'] },
});
