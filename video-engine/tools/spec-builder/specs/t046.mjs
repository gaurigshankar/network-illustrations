import { ex, F, N, SL, mk } from './_mk.mjs';
const src = {
 dns: { url: 'https://en.wikipedia.org/wiki/Domain_Name_System', title: 'Wikipedia: Domain Name System', type: 'other', publication: 'Wikipedia (tertiary source)' },
 chain: { url: 'docs/lte-signal-chain.html', title: "Author's LTE signal-chain explainer (docs/lte-signal-chain.html)", type: 'author', publication: 'repo explainer, uplink chain' },
 mdn: { url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work', title: 'MDN: How does the Internet work?', type: 'other', publication: 'MDN Web Docs (Mozilla)' } };
const a = ex('T002', 'c04'), b = ex('T007', 'c01'), c = ex('T007', 'c02'), d = ex('T007', 'c04');
const hk = (i, t, f, cl, p, s) => [i, t, f, cl, p, s];
export default mk({
 id: 'T046', slug: 'tap-to-website-path', srcs: src, scene: 'hop-path',
 claims: [
  ['c01', 'The Domain Name System translates readily memorized domain names to numerical addresses.', 'dns', 'Introduction', 'it translates readily memorized domain names to the numerical', 'medium'],
  ['c02', a.text, 'chain', a.loc, a.excerpt, 'medium'],
  ['c03', b.text, 'chain', b.loc, b.excerpt, 'medium'],
  ['c04', c.text, 'mdn', c.loc, c.excerpt, 'medium'],
  ['c05', d.text, 'mdn', d.loc, d.excerpt, 'medium']],
 misconceptions: ['The tower sends your request straight to the website.'], surprising: ['A tap crosses the radio, the site, backhaul, the core and other networks before the server answers.'], visual: ['hop-path across six stops; state cards for the stops'],
 hooks: [
  hk('h1', 'One tap on a phone starts a trip with several stops.', 'Consequence first', ['c01'], 'b05', [4, 5, 5, 3, 4, 5]),
  hk('h2', 'When you open a website, where does the packet actually go?', 'Open loop', ['c03'], 'b04', [4, 5, 5, 3, 4, 5]),
  hk('h3', 'The tower does not send your request to the website.', 'Misconception buster', ['c03', 'c04'], 'b04', [4, 4, 5, 4, 4, 4]),
  hk('h4', 'A single tap crosses a radio link, a fibre run and several networks.', 'Surprising fact', ['c02', 'c04'], 'b04', [3, 4, 4, 4, 4, 4]),
  hk('h5', 'Part one of twelve: the whole trip in thirty seconds.', 'Series opener', ['c01'], 'b05', [3, 5, 4, 3, 4, 4])],
 rationale: 'Revised after the Codex draft review (docs/21): dropped the slow-website claim, DNS as first, universal digitise/fibre path, and the return journey; the radio, backhaul and core steps are scoped to the author LTE example. Part 1 of the 12-part interview-basics playlist (docs/19-20): the roadmap. Consequence-first hook, then the stops in order; every narration line maps to a quoted excerpt. Sources: Wikipedia DNS, the author signal-chain explainer, MDN. Stops beyond these (control/user plane, GTP-U, core gateway) are deliberately left to later parts.',
 learning: 'Describe the path a request can take from a phone toward a website.', dur: 30,
 beats: [
  ['b01', 'hook', 'One tap on a phone starts a trip with several stops.', ['c01']],
  ['b02', 'explanation', 'DNS translates the memorable name into a numerical address.', ['c01']],
  ['b03', 'explanation', 'In an LTE example, the radio unit digitises the signal back into samples for the baseband.', ['c02']],
  ['b04', 'explanation', 'In that example, the packet is carried across the backhaul network and delivered into the mobile core.', ['c03']],
  ['b05', 'takeaway', 'The message can then be carried through ISP networks to the destination network. Next: power and radio at the site.', ['c04', 'c05']]],
 coverTitle: 'One tap, many stops', coverParams: { nodes: N(['Phone', 'Website']), hopTimes: [0, 0.4], showHop: false },
 sb: [
  ['b01', 6, { title: '1/12 One tap, many stops', nodes: N(['Phone', 'Site', 'Backhaul', 'Core', 'Internet']), hopTimes: [0.3, 1.3, 2.4, 3.5, 4.6], showHop: false }, 'One tap, many stops', 'dot travels the whole path', 'dot hops', ['c01']],
  ['b02', 5, { title: 'The name lookup', states: SL([0.3, 'Name', 'memorable domain name'], [2.4, 'Address', 'numerical address']) }, 'Name to address', 'two states highlight in turn', 'highlight moves', ['c01']],
  ['b03', 7, { title: 'Radio unit, baseband', nodes: N(['Phone', 'Radio unit', 'Baseband']), hopTimes: [0.3, 2.0, 4.0], showHop: false }, 'Radio unit to baseband', 'dot from phone to radio unit to baseband', 'dot hops', ['c02']],
  ['b04', 6, { title: 'Backhaul, then core', nodes: N(['Baseband', 'Backhaul', 'Mobile core']), hopTimes: [0.3, 2.0, 3.8], showHop: false }, 'Backhaul to the core', 'dot crosses backhaul into the core', 'dot hops', ['c03']],
  ['b05', 6, { title: 'The stops, in order', states: SL([0.3, 'Name lookup', 'DNS'], [1.0, 'Radio, site', 'unit to baseband'], [2.0, 'Backhaul', 'carried across'], [3.0, 'Mobile core', 'delivered in'], [4.0, 'ISP networks', 'toward the destination']) }, 'Next: power and radio', 'six states fill in turn', 'highlight moves', ['c04', 'c05']]],
 accFindings: [
  F('f0', 'major', 'b04', 'The article review (docs/20, Codex) required: do not say the baseband wraps the IP packet in GTP-U; do not say the core is the only authenticator or the single exit; the reply returns through the current serving cell, not "the same way".', 'Applied: no GTP-U, no single-exit claim; narration is limited to the digitise-then-fibre step and "carried across the backhaul into the mobile core". Control plane vs user plane and the P-GW/UPF gateway are left to Parts 7 and 8.', 'fixed'),
  F('f1', 'minor', 'b03', 'Sources are Wikipedia, MDN and the author explainer; no 3GPP text. The radio, backhaul and core steps follow the author explainer.', 'External telecom check before upload.')],
 hookQa: 'hook b01 promises several stops; payoff b02-b05 lists them in order',
 publish: { titles: ['What happens when a phone opens a website? (1/12)', 'One tap, many stops: the phone-to-website trip', 'Telecom basics 1/12: the path in 30 seconds'], descriptions: { youtube: 'Part 1 of 12: Telecom engineering basics for an interview. A tap on a phone starts a trip: DNS (Domain Name System) turns the name into a numerical address; in the LTE (Long Term Evolution) example used here, the radio unit digitises the signal back into samples for the baseband, and the packet is carried across the backhaul network and delivered into the mobile core, from where it can be carried through ISP networks to the destination network.\n\nSimplified: this is one example path. DNS answers may already be cached, radio and baseband can be arranged differently (integrated, split, centralised), and the control plane and user plane, GTP-U tunnels, the core gateway (P-GW in 4G, UPF in 5G) and the reply path are covered in later parts. Narration is synthetic (text-to-speech).\n\nSources: Wikipedia (Domain Name System), MDN (How does the Internet work?), the author LTE signal-chain explainer.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'Telecom basics 1/12: one tap, many stops. Narration is synthetic.', tiktok: 'What happens when a phone opens a website? 1/12. Narration is synthetic.' }, hashtags: ['#telecom', '#networking', '#5G', '#interview', '#RAN', '#shorts'], pinned_comment: 'Part 1 of 12 in the playlist. Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'What stop would you add to this path?', references: ['Wikipedia, Domain Name System. https://en.wikipedia.org/wiki/Domain_Name_System', 'MDN, How does the Internet work. https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work'], related_topic_ids: ['T002', 'T007', 'T009'] },
});
