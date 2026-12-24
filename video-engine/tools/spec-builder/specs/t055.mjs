import { F, M, mk } from './_mk.mjs';
const WPm = 'Wikipedia (tertiary source; its own citations not independently checked)';
const src = { en: { url: 'https://www.electronics-notes.com/articles/connectivity/3g-umts/radio-access-network-utra-utran.php', title: 'Electronics Notes: UMTS UTRA / UTRAN radio network subsystem', type: 'other', publication: 'Electronics Notes (independent tutorial site)' }, rnc: { url: 'https://en.wikipedia.org/wiki/Radio_Network_Controller', title: 'Wikipedia: Radio Network Controller', type: 'other', publication: WPm }, ut: { url: 'https://en.wikipedia.org/wiki/UMTS_Terrestrial_Radio_Access_Network', title: 'Wikipedia: UMTS Terrestrial Radio Access Network', type: 'other', publication: WPm } };
export default mk({
 id: 'T055', slug: 'why-iur-matters', srcs: src, scene: 'net-map',
 claims: [
  ['c01', 'The Iur interface allows communication between different RNCs within the UTRAN.', 'en', 'UTRAN and RNS', 'The Iur interface allows communication between different RNCs within the UTRAN.', 'medium'],
  ['c02', 'The open Iur interface enables capabilities like soft handover to occur.', 'en', 'UTRAN and RNS', 'The open Iur interface enables capabilities like soft handover to occur', 'medium'],
  ['c03', 'To facilitate effective handover between Node Bs under different RNCs, the RNC communicates with neighbouring RNCs as well as the core network.', 'en', 'UTRAN and RNS', 'In order to facilitate effective handover between Node Bs under the control of different RNCs, the RNC not only communicates with the Core Network, but also with neighbouring RNCs.', 'medium'],
  ['c04', 'Iur is not required, but without it handovers involving two RNCs become hard handovers.', 'rnc', 'Interfaces', 'though not required as the absence of Iur will cause these handovers to become', 'medium'],
  ['c05', 'The Iur connects two RNCs with each other.', 'ut', 'Interfaces', 'The Iur connects two RNCs with each other.', 'medium']],
 misconceptions: ['Every 3G handover is handled by one RNC, or Iur is mandatory.'], surprising: ['Without Iur, handovers between cells of two RNCs can only be hard handovers.'], visual: ['net-map twoRnc: two RNCs joined by Iur'],
 hooks: [
  ['h1', 'Two RNCs, one phone: what keeps the call soft?', 'Open loop', ['c01', 'c02'], 'b04', [4, 5, 5, 4, 4, 5]],
  ['h2', 'Without Iur, handovers between two RNCs turn hard.', 'Surprising fact', ['c04'], 'b04', [4, 5, 5, 4, 4, 5]],
  ['h3', 'What is the Iur interface for?', 'Interview challenge', ['c01', 'c05'], 'b03', [3, 5, 5, 3, 4, 4]],
  ['h4', 'Iur links two RNCs so a phone can move between them.', 'Consequence first', ['c01', 'c03'], 'b03', [4, 4, 4, 3, 4, 4]],
  ['h5', 'Iur is optional, but a handover without it is a hard one.', 'Misconception buster', ['c04'], 'b04', [3, 4, 4, 4, 3, 4]]],
 rationale: 'New 3G chapter 2 series (3G-02-19). Scoped to what the sources state: Iur connects RNCs, enables soft handover across RNCs, is not required, and without it such handovers become hard handovers. The SRNC and DRNC roles are left to a later episode (no citable HTML source yet). Needs the web-enabled Codex review and a human telecom check.',
 learning: 'Say what Iur connects and what changes for a handover between two RNCs with and without it.', dur: 30,
 beats: [
  ['b01', 'hook', 'Two RNCs, one phone: what keeps the handover soft?', ['c01', 'c02']],
  ['b02', 'explanation', 'In UTRAN, a phone can be near Node Bs that belong to different radio network controllers.', ['c03']],
  ['b03', 'explanation', 'The Iur interface lets those two RNCs communicate with each other.', ['c01', 'c05']],
  ['b04', 'explanation', 'That open interface enables capabilities like soft handover.', ['c02']],
  ['b05', 'takeaway', 'Iur is not required. Without it, a handover between two RNCs becomes a hard handover.', ['c04']]],
 coverTitle: 'Why Iur matters', coverParams: { twoRnc: true, reveal: { iucs: 9, iups: 9, cs: 9, ps: 9 }, focus: [{ t: 0, ids: ['rnc', 'rnc2', 'iur'] }] },
 sb: [
  ['b01', 6, { title: 'Two RNCs, one phone', twoRnc: true, reveal: { iucs: 9, iups: 9, cs: 9, ps: 9 }, focus: [{ t: 0, ids: ['phones', 'uu', 'towers'] }, { t: 3, ids: ['rnc', 'rnc2', 'iur'] }] }, 'Two RNCs, one phone', 'phones, then both RNCs lit', 'highlight moves to the RNCs', ['c01', 'c02']],
  ['b02', 7, { title: 'Node Bs of two RNCs', twoRnc: true, reveal: { iucs: 9, iups: 9, cs: 9, ps: 9, iur: 9 }, focus: [{ t: 0, ids: ['towers', 'iub', 'rnc', 'rnc2'] }] }, 'Different RNCs', 'towers feed two different RNCs', 'dots flow down Iub', ['c03']],
  ['b03', 7, { title: 'Iur joins the RNCs', twoRnc: true, reveal: { iucs: 9, iups: 9, cs: 9, ps: 9 }, focus: [{ t: 0, ids: ['rnc', 'rnc2', 'iur'] }] }, 'Iur: RNC to RNC', 'the Iur link lit', 'dots flow along Iur', ['c01', 'c05']],
  ['b04', 6, { title: 'Soft handover enabled', twoRnc: true, reveal: { iucs: 9, iups: 9, cs: 9, ps: 9 }, focus: [{ t: 0, ids: ['phones', 'uu', 'towers', 'iur'] }] }, 'Soft handover enabled', 'radio links and Iur lit', 'dots flow', ['c02']],
  ['b05', 7, { title: 'Without Iur', states: [{ t: 0.3, label: 'With Iur', detail: 'soft handover across RNCs' }, { t: 3.4, label: 'Without Iur', detail: 'a handover between two RNCs is hard' }] }, 'Without Iur: hard handover', 'two states highlight in turn', 'highlight moves', ['c04']]],
 accFindings: [F('f0', 'major', 'b05', 'Iur must not be called mandatory, and the SRNC/DRNC roles are not explained here because no checkable HTML source exists (earlier Codex finding, docs/30).', 'Narration says optional, with a hard handover between two RNCs as the consequence. Web-enabled Codex review (TS 25.410 cl 5.6.2.1) confirmed this and asked for the inter-RNC scope to be explicit: applied.', 'fixed')],
 hookQa: 'hook b01 asks what keeps the handover soft; payoff b05 says without Iur it becomes hard (c04)',
 publish: { titles: ['Why Iur matters in 3G handover', 'What is the Iur interface?', 'Soft vs hard handover between two RNCs'], descriptions: { youtube: 'In 3G UTRAN, a phone can be served near Node Bs that belong to different radio network controllers (RNCs). The Iur interface lets two RNCs communicate with each other, and that open interface enables capabilities like soft handover. Iur is not required: without it, a handover between two RNCs becomes a hard handover.\n\nSimplified: serving and drift RNC roles are not covered. Narration is synthetic (text-to-speech).\n\nSources: Wikipedia, Radio Network Controller; UMTS Terrestrial Radio Access Network; Electronics Notes, UTRAN.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'Why Iur matters in 3G handover. Narration is synthetic.', tiktok: 'Soft vs hard handover between two RNCs. Narration is synthetic.' }, hashtags: ['#telecom', '#3G', '#Iur', '#handover', '#shorts'], pinned_comment: 'Sources: Wikipedia (RNC, UTRAN), Electronics Notes. Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'RAN engineers: did you ever see a missing Iur cause hard handovers in the field?', references: ['Wikipedia, Radio Network Controller. https://en.wikipedia.org/wiki/Radio_Network_Controller', 'Electronics Notes, UMTS UTRAN. https://www.electronics-notes.com/articles/connectivity/3g-umts/radio-access-network-utra-utran.php'], related_topic_ids: ['T052', 'T054'] },
});
