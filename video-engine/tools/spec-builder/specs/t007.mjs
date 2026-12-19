const MDN = 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work';
const src = { mdn: { url: MDN, title: 'MDN: How does the Internet work?', type: 'other', publication: 'MDN Web Docs (Mozilla)' }, au: { url: 'docs/lte-signal-chain.html', title: "Author's LTE signal-chain explainer (docs/lte-signal-chain.html)", type: 'author', publication: 'repo explainer, uplink chain' } };
const F = (id, severity, beat_id, issue, fix, status = 'open') => ({ id, severity, beat_id, issue, fix, status });
const N = (labels) => labels.map((label, i) => ({ id: 'n' + i, label }));
const FULL = N(['Cell site', 'Mobile core', 'ISP', 'ISP', 'ISP', 'Website']);
export default {
 id: 'T007', slug: 'tower-to-website', srcs: src, scene: 'hop-path',
 claims: [
  ['c01', 'The packet is carried unchanged across the backhaul network and delivered into the mobile core for routing onward.', 'au', 'uplink: backhaul and core', 'delivered into the mobile core for routing onward'],
  ['c02', 'The message is carried through the network of ISP networks to the destination network.', 'mdn', 'ISP section', 'So the message from our network is carried through the network of ISP networks to the destination network.', 'high'],
  ['c03', 'A router can store forwarding instructions for a whole group of addresses without learning where every computer is.', 'mdn', 'IP addresses and routers', 'A router can therefore store forwarding instructions for a whole group of addresses', 'high'],
  ['c04', 'The Internet consists of this whole infrastructure of networks.', 'mdn', 'ISP section', 'The Internet consists of this whole infrastructure of networks.', 'high'],
  ['c05', 'The packet is carried unchanged across the backhaul network from the cell site.', 'au', 'uplink: backhaul', 'carried unchanged back across the backhaul network']],
 misconceptions: ['The packet goes straight from the tower to the website.'], surprising: ['A router stores one instruction for a whole group of addresses.'], visual: ['hop-path: one dot hops cell site, core, ISP routers, website'],
 hooks: [
  ['h1', 'After the tower, your packet still has to cross many networks to reach one website.', 'Consequence first', ['c02'], 'b05', [5, 5, 5, 3, 5, 5]],
  ['h2', 'The packet left the tower. What happens before a server answers?', 'Open loop', ['c02'], 'b05', [4, 5, 5, 3, 5, 5]],
  ['h3', 'Your packet does not go straight from the tower to the website.', 'Misconception buster', ['c02', 'c01'], 'b03', [4, 4, 4, 4, 4, 4]],
  ['h4', 'How does a router know where to send a packet it has never seen?', 'Open loop', ['c03'], 'b04', [4, 4, 4, 3, 4, 4]],
  ['h5', 'The Internet is not one network. It is a network of networks.', 'Contrast', ['c04'], 'b05', [3, 4, 4, 3, 5, 4]]],
 rationale: 'Consequence-first: the dot is already hopping across six stations in the first seconds. Neutral MDN source for the ISP and router claims; the tower-to-core step uses the author explainer.',
 learning: 'Describe the packet path after the cell site: backhaul, mobile core, a chain of ISP networks, the destination.', dur: 30,
 beats: [
  ['b01', 'hook', 'After the tower, your packet still has to cross many networks to reach one website.', ['c02']],
  ['b02', 'explanation', 'First, backhaul carries it unchanged to the mobile core, which routes it onward.', ['c05', 'c01']],
  ['b03', 'explanation', 'From there, it is carried through a chain of ISP networks to the destination network.', ['c02']],
  ['b04', 'explanation', 'Each router can keep forwarding instructions for a whole group of addresses, not for every computer.', ['c03']],
  ['b05', 'takeaway', 'That whole infrastructure of networks is what we call the Internet.', ['c04']]],
 coverTitle: 'After the tower: many networks', coverParams: { nodes: FULL, hopTimes: [0, 0.2, 0.4, 0.6, 0.8, 1], showHop: false },
 sb: [
  ['b01', 7, { title: 'After the tower', nodes: FULL, hopTimes: [0.2, 1.5, 2.8, 4.1, 5.4, 6.4], showHop: false }, 'Many networks to cross', 'dot hops from the cell site through the core and three ISP stations to the website', 'dot hops down the chain', ['c02']],
  ['b02', 6, { title: 'Backhaul to the core', nodes: N(['Cell site', 'Mobile core']), hopTimes: [0.3, 4], showHop: false }, 'Backhaul: unchanged', 'dot travels from the cell site to the mobile core', 'dot moves', ['c05', 'c01']],
  ['b03', 7, { title: 'Through ISP networks', nodes: N(['Mobile core', 'ISP', 'ISP', 'Website']), hopTimes: [0.3, 2.3, 4.3, 6], showHop: false }, 'Network of ISP networks', 'dot hops through two ISPs to the destination', 'dot hops', ['c02']],
  ['b04', 7, { title: 'Each router: whole groups', nodes: N(['Router 1', 'Router 2', 'Router 3']), hopTimes: [0.3, 3, 5.7], showHop: false }, 'One rule, many addresses', 'dot passes three routers', 'dot hops', ['c03']],
  ['b05', 6, { title: 'A network of networks', nodes: FULL, hopTimes: [0.2, 1.2, 2.2, 3.2, 4.2, 5.2], showHop: false }, 'That is the Internet', 'full path replayed quickly', 'dot hops', ['c04']]],
 review: {
  mechanical: [{ name: 'npm run check (all)', result: 'pass', detail: '27 checks pass' }, { name: 'npm run citations', result: 'pass', detail: '5/5 excerpts verified (MDN, author explainer)' }],
  lenses: [
   { lens: 'accuracy', verdict: 'pass', findings: [F('f1', 'minor', 'b02', 'The tower-to-core step comes from the author explainer (uplink); MDN covers only the ISP part. The mobile core to ISP hand-off is shown but not described in detail.', 'Add a neutral mobile-core source before upload.')] },
   { lens: 'pedagogy_cold_viewer', verdict: 'pass', findings: [F('f2', 'minor', 'b04', 'The "Router 1/2/3" picture shows hops but not the prefix idea itself.', 'A prefix visual would need a new scene; narration carries the idea.')] },
   { lens: 'hook_retention_payoff', verdict: 'pass', findings: [F('f3', 'minor', 'b03', 'Beats b01, b03 and b05 look alike (a dot hopping down a chain).', 'Vary per beat in a later revision, for example highlight the ISP stage.')] },
   { lens: 'originality_accessibility', verdict: 'pass', findings: [F('f4', 'minor', 'b01', 'Station labels are 40 px, slightly under the 44 px guideline; each node also lights up, not colour alone.', 'Raise label size in a scene revision.')] }]},
 qa: { citations: '5/5 excerpts verified (MDN How does the Internet work, author explainer)', flashing: 'no flashing; slow dot hops', hook: 'hook b01 shows the dot crossing many stations; payoff b05 names it the Internet (c04)', neutral: ['pass', 'ISP and router claims from MDN; tower-to-core from the author explainer (open minor f1)'], notes: 'Uses the hop-path scene (first episode to use it). Phone check and technical accuracy sign-off pending.' },
 publish: { titles: ['After the cell tower: how a packet reaches a website', 'From tower to website: the packet\'s trip', 'Why the Internet is a network of networks'], descriptions: { youtube: 'Your packet has left the cell tower. It still crosses the mobile core, then a chain of ISP networks, to reach one website. Routers keep forwarding instructions for whole groups of addresses, and that whole infrastructure of networks is the Internet.\n\nThe stations shown are simplified; real paths have more hops. Narration is synthetic (text-to-speech).\n\nSources: MDN Web Docs, How does the Internet work; author LTE signal-chain explainer.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'After the tower, your packet crosses a network of networks. Narration is synthetic.', tiktok: 'How a packet gets from the cell tower to a website. Narration is synthetic.' }, hashtags: ['#networking', '#internet', '#ISP', '#routers', '#telecom', '#shorts'], pinned_comment: 'Sources: MDN Web Docs (How does the Internet work) and my LTE signal-chain explainer. The path is simplified. Narration is synthetic. Corrections welcome.', engagement_question: 'Have you ever run traceroute? How many hops did you see?', references: ['MDN Web Docs, How does the Internet work? https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work', 'Author LTE signal-chain explainer: docs/lte-signal-chain.html (this repository)'], related_topic_ids: ['T002', 'T009'] },
};
