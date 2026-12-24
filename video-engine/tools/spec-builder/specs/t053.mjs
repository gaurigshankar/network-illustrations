import { F, mk } from './_mk.mjs';
const src = { nb: { url: 'https://en.wikipedia.org/wiki/Node_B', title: 'Wikipedia: Node B', type: 'other', publication: 'Wikipedia (tertiary source; its own citations not independently checked)' } };
export default mk({
 id: 'T053', slug: 'what-is-a-node-b', srcs: src, scene: 'state-timeline',
 claims: [
  ['c01', 'In UMTS, the Node B is the base station that provides the radio interface between mobile devices and the radio access network.', 'nb', 'Introduction', 'that provides the radio interface between', 'medium'],
  ['c02', 'A Node B contains radio frequency transmitters and receivers used to communicate directly with mobile devices.', 'nb', 'Functionality', 'transmitter(s) and receiver(s) used to communicate directly with mobile devices', 'medium'],
  ['c03', 'Node B uses WCDMA as the air interface technology.', 'nb', 'Functionality', 'as the air interface technology', 'medium'],
  ['c04', 'Node Bs are controlled by a Radio Network Controller.', 'nb', 'Functionality', 'Traditionally, the Node Bs have minimum functionality, and are controlled by an', 'medium'],
  ['c05', 'With HSDPA, some logic such as retransmission is handled in the Node B for lower response times.', 'nb', 'Functionality', 'some logic (e.g., retransmission) is handled in the Node B for lower response times', 'medium'],
  ['c06', 'A Node B can serve several cells, often one per sector.', 'nb', 'Node B setup', 'A Node B can serve several cells, also called sectors', 'medium'],
  ['c07', 'A Node B is connected to the RNC through the Iub interface.', 'nb', 'Differences', 'It is connected to RNC of UMTS network through an IUB interface.', 'medium']],
 misconceptions: ['A 3G base station only relays radio and does no real work, or it makes every radio decision.'], surprising: ['The Node B started with minimal logic, but HSDPA moved retransmission handling into it.'], visual: ['state-timeline cards: Node B, sectors, RNC, HSDPA'],
 hooks: [
  ['h1', 'A Node B is more than an antenna, and HSDPA gave it more to do.', 'Surprising fact', ['c04', 'c05'], 'b05', [5, 5, 5, 4, 4, 5]],
  ['h2', 'What is a Node B, and what does it leave to the RNC?', 'Open loop', ['c01', 'c04'], 'b04', [4, 5, 5, 3, 4, 5]],
  ['h3', 'What do we call a 3G base station?', 'Interview challenge', ['c01'], 'b02', [3, 5, 5, 3, 4, 4]],
  ['h4', 'A Node B can serve several sectors from one site.', 'Surprising fact', ['c06'], 'b04', [3, 4, 4, 3, 4, 4]],
  ['h5', 'A Node B is not a mini RNC; it does the radio and takes orders.', 'Misconception buster', ['c02', 'c04'], 'b04', [3, 4, 4, 4, 2, 4]]],
 rationale: 'New 3G (WCDMA) chapter 2 series (3G-02-01). Telecom-audience definition episode. Scoped to what the Wikipedia article supports: base station, radio transmitters and receivers, WCDMA air interface, traditionally minimal functionality, controlled by the RNC over Iub, several sectors, and HSDPA moving retransmission handling into the Node B. Avoids absolutes about what the Node B never does. Needs web-enabled Codex review and a human telecom check.',
 learning: 'Say what a Node B is, what it connects to, and why HSDPA changed its role.', dur: 31,
 beats: [
  ['b01', 'hook', 'A Node B is more than an antenna, and HSDPA gave it more to do.', ['c04', 'c05']],
  ['b02', 'explanation', 'A Node B is the 3G base station. It has radio transmitters and receivers that talk directly to phones.', ['c01', 'c02']],
  ['b03', 'explanation', 'On the air it uses WCDMA, and one Node B can serve several cells, often one per sector.', ['c03', 'c06']],
  ['b04', 'explanation', 'It is controlled by its radio network controller, the RNC, over the Iub interface.', ['c04', 'c07']],
  ['b05', 'takeaway', 'With HSDPA, more logic, such as fast retransmission handling, moved into the Node B to cut response time.', ['c05']]],
 coverTitle: 'What is a Node B?', coverParams: { states: [{ t: 0.2, label: 'Node B', detail: '3G base station' }, { t: 0.4, label: 'RNC', detail: 'controls it over Iub' }] },
 sb: [
  ['b01', 6, { title: 'More than an antenna', states: [{ t: 0.3, label: 'Node B', detail: 'radio transmit and receive' }, { t: 3.2, label: 'HSDPA', detail: 'adds logic to the Node B' }] }, 'More than an antenna', 'two states highlight in turn', 'highlight moves', ['c04', 'c05']],
  ['b02', 7, { title: 'The 3G base station', states: [{ t: 0.3, label: 'Node B', detail: 'UMTS base station' }, { t: 3.6, label: 'Radio', detail: 'transmitters and receivers to phones' }] }, 'Node B = 3G base station', 'two states highlight in turn', 'highlight moves', ['c01', 'c02']],
  ['b03', 7, { title: 'WCDMA and cells', states: [{ t: 0.3, label: 'WCDMA', detail: 'the air interface' }, { t: 3.4, label: 'Cells', detail: 'one Node B, often several sectors' }] }, 'WCDMA, several cells', 'two states highlight in turn', 'highlight moves', ['c03', 'c06']],
  ['b04', 7, { title: 'Controlled by the RNC', states: [{ t: 0.3, label: 'Node B', detail: 'radio side of 3G' }, { t: 3.4, label: 'RNC', detail: 'controls it over Iub' }] }, 'RNC over Iub', 'two states highlight in turn', 'highlight moves', ['c04', 'c07']],
  ['b05', 7, { title: 'Then HSDPA arrived', states: [{ t: 0.3, label: 'Before', detail: 'radio transmit and receive' }, { t: 3.4, label: 'HSDPA', detail: 'retransmission handled in the Node B' }] }, 'HSDPA: logic moves in', 'two states highlight in turn', 'highlight moves', ['c05']]],
 accFindings: [F('f0', 'major', 'b05', 'Web-enabled Codex review (3GPP TS 25.401, 25.308): a Node B was never a passive radio head; HSDPA moved fast scheduling and HARQ there; a sector is not a synonym for a cell; RLC stays on the RNC side.', 'Narration no longer says simple or minimal: it says more than an antenna, controlled by the RNC, cells often one per sector, and fast retransmission handling moved in. TS 25.308 is a PDF, so the checker cannot cite it.', 'fixed')],
 hookQa: 'hook b01 says simple until HSDPA; payoff b05 says retransmission logic moved into the Node B (c05)',
 publish: { titles: ['What is a Node B? The 3G base station', 'Node B vs RNC: what changed with HSDPA', 'The 3G base station in 30 seconds'], descriptions: { youtube: 'A Node B is the 3G (UMTS) base station: it has radio transmitters and receivers that communicate directly with phones, uses WCDMA on the air, and can serve several cells, often one per sector. It is controlled by its radio network controller (RNC) over the Iub interface. With HSDPA, more logic, such as fast retransmission handling, moved into the Node B to cut response time.\n\nSimplified: HSDPA scheduling and HARQ detail are not covered; Node Bs can also support TDD. Narration is synthetic (text-to-speech).\n\nSource: Wikipedia, Node B.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'What is a Node B? The 3G base station. Narration is synthetic.', tiktok: 'The 3G base station in 30 seconds. Narration is synthetic.' }, hashtags: ['#telecom', '#3G', '#NodeB', '#UMTS', '#shorts'], pinned_comment: 'Source: Wikipedia (Node B). Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'RAN engineers: which HSDPA change mattered most in the field?', references: ['Wikipedia, Node B. https://en.wikipedia.org/wiki/Node_B'], related_topic_ids: ['T052', 'T054'] },
});
