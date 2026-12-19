const EPC = 'https://en.wikipedia.org/wiki/Evolved_Packet_Core';
const WPm = 'Wikipedia (tertiary source; its own citations not independently checked)';
const src = { epc: { url: EPC, title: 'Wikipedia: Evolved Packet Core', type: 'other', publication: WPm } };
const F = (id, severity, beat_id, issue, fix, status = 'open') => ({ id, severity, beat_id, issue, fix, status });
const N = (labels) => labels.map((label, i) => ({ id: 'n' + i, label }));
const FULL = N(['UE', 'eNodeB', 'S-GW', 'P-GW', 'External network']);
export default {
 id: 'T026', slug: 'default-gateway-pdn-gateway', srcs: src, scene: 'hop-path',
 claims: [
  ['c01', 'The Serving Gateway routes and forwards user data packets.', 'epc', 'SGW', 'The Serving Gateway routes and forwards user data packets', 'high'],
  ['c02', 'The S-GW supports the S1-U interface with the eNodeB and the S5/S8 data plane interface with the PGW.', 'epc', 'Protocols', 'SGW supports the S1-U interface with eNodeB and S5/S8 data plane interface with PGW', 'high'],
  ['c03', 'The PDN Gateway provides connectivity from the UE to external packet data networks by being its point of exit and entry of traffic.', 'epc', 'PGW', 'provides connectivity from the User Equipment (UE) to external packet data networks (PDNs) by being its point of exit and entry of traffic', 'high'],
  ['c04', 'SGi is the interface between the P-GW and external networks, for example Internet access or corporate access.', 'epc', 'Interfaces', 'SGi: this interface is defined between the P-GW and external networks, for example, Internet access, corporate access, etc.', 'high'],
  ['c05', 'A UE may have simultaneous connectivity with more than one PDN gateway for accessing multiple packet data networks.', 'epc', 'PGW', 'A piece of User Equipment may have simultaneous connectivity with more than one Packet Data Network Gateway for accessing multiple packet data networks.', 'high']],
 misconceptions: ['A phone has a default gateway like a home PC does.'], surprising: ['A phone can be connected to more than one PDN gateway at once.'], visual: ['hop-path: UE, eNodeB, S-GW, P-GW, external network'],
 hooks: [
  ['h1', "Your phone's data crosses the mobile network, then exits through the PDN gateway.", 'Consequence first', ['c03'], 'b03', [5, 5, 5, 3, 5, 5]],
  ['h2', 'Where does mobile data leave the mobile network?', 'Open loop', ['c03', 'c04'], 'b03', [4, 5, 5, 3, 5, 5]],
  ['h3', 'What does SGi connect?', 'Open loop', ['c04'], 'b04', [3, 4, 5, 4, 5, 4]],
  ['h4', 'A phone can use more than one PDN gateway at once.', 'Surprising fact', ['c05'], 'b05', [4, 4, 4, 5, 5, 4]],
  ['h5', 'Which node does your phone data pass between the eNodeB and the PDN gateway?', 'Interview challenge', ['c01', 'c02'], 'b02', [4, 4, 5, 3, 5, 4]]],
 rationale: 'Revised after the external telecom-architect review (docs/14): the "PDN gateway = phone default gateway" comparison was removed as misleading for telecom engineers (the UE does not use an Ethernet-style default gateway over the radio bearer). The episode now shows the user-plane path and the P-GW as the exit and entry point.',
 learning: 'Trace a phone user-plane path through the eNodeB and S-GW to the P-GW, and name the SGi interface.', dur: 30,
 beats: [
  ['b01', 'hook', "Your phone's data crosses the mobile network, then exits through the PDN gateway.", ['c03']],
  ['b02', 'explanation', 'It goes from the eNodeB to the serving gateway, which routes and forwards user data packets.', ['c01', 'c02']],
  ['b03', 'explanation', "From there, the PDN gateway is the point of exit and entry for the phone's traffic.", ['c03']],
  ['b04', 'explanation', 'Its interface to external networks, such as the Internet or a corporate network, is called SGi.', ['c04']],
  ['b05', 'takeaway', 'A phone may hold connections to more than one packet data network, so more than one PDN gateway can be involved.', ['c05']]],
 coverTitle: 'Where mobile data exits', coverParams: { nodes: FULL, hopTimes: [0, 0.2, 0.4, 0.6, 0.8], showHop: false },
 sb: [
  ['b01', 7, { title: 'Out through the P-GW', nodes: FULL, hopTimes: [0.2, 1.4, 2.6, 3.8, 5.0], showHop: false }, 'Exit through the P-GW', 'dot travels UE, eNodeB, S-GW, P-GW, external network', 'dot hops', ['c03']],
  ['b02', 7, { title: 'eNodeB to S-GW (S1-U)', nodes: N(['eNodeB', 'S-GW', 'P-GW']), hopTimes: [0.3, 2.5, 4.7], showHop: false }, 'S-GW forwards user data', 'dot from the eNodeB through the S-GW toward the P-GW', 'dot hops', ['c01', 'c02']],
  ['b03', 6, { title: 'P-GW: exit and entry', nodes: N(['S-GW', 'P-GW']), hopTimes: [0.3, 3.5], showHop: false }, 'Point of exit and entry', 'dot from the S-GW to the P-GW', 'dot moves', ['c03']],
  ['b04', 6, { title: 'SGi to external networks', nodes: N(['P-GW', 'External network']), hopTimes: [0.3, 3.5], showHop: false }, 'SGi: P-GW to outside', 'dot from the P-GW to the external network', 'dot moves', ['c04']],
  ['b05', 7, { title: 'More than one PDN connection', nodes: FULL, hopTimes: [0.2, 1.4, 2.6, 3.8, 5.0], showHop: false }, 'More than one P-GW possible', 'full path replayed', 'dot hops', ['c05']]],
 review: {
  mechanical: [{ name: 'npm run check (all)', result: 'pass', detail: '27 checks pass' }, { name: 'npm run citations', result: 'pass', detail: '5/5 excerpts verified (Wikipedia Evolved Packet Core)' }],
  lenses: [
   { lens: 'accuracy', verdict: 'pass', findings: [
    F('f1', 'major', 'b05', 'External telecom-architect review (Codex, docs/14) said v1 was DO NOT PUBLISH: "PDN gateway = the phone default gateway" is misleading for telecom engineers (the UE does not run an Ethernet-style default gateway over the radio bearer), the path omitted the eNodeB and S-GW, and "more than one PDN gateway" needed the multiple-PDN-connection qualifier.', 'Applied: the comparison is removed from narration, titles, cover and takeaway; the path is now UE, eNodeB, S-GW, P-GW, external network; multi-P-GW is stated as connections to more than one packet data network. The topic is no longer "default gateway explained as a door".', 'fixed'),
    F('f2', 'minor', 'b02', 'The reviewer is an AI with no web access; claims rest on Wikipedia EPC and are not checked against 3GPP TS 23.401 / 29.281. GTP-U tunnel labels and the user/control plane split (the MME is not in the user path) are not drawn.', 'Before upload: have a human telecom engineer or the 3GPP text confirm; consider a follow-up showing GTP-U tunnels and the control plane.'),
    F('f3', 'minor', 'b01', 'LTE (EPC) only; 5G uses a UPF.', 'Description states LTE only; a 5G variant is a candidate follow-up.')] },
   { lens: 'pedagogy_cold_viewer', verdict: 'pass', findings: [F('f4', 'minor', 'b04', 'SGi, PDN, S-GW and P-GW are not expanded for a newcomer.', 'Define in the description.')] },
   { lens: 'hook_retention_payoff', verdict: 'pass', findings: [F('f5', 'minor', 'b02', 'All beats are the same hop-path style.', 'Vary in a later revision.')] },
   { lens: 'originality_accessibility', verdict: 'pass', findings: [F('f6', 'minor', 'b01', 'Station labels are 40 px, just under the 44 px guideline.', 'Raise in a scene revision.')] }]},
 qa: { citations: '5/5 excerpts verified (Wikipedia EPC)', flashing: 'no flashing; slow dot hops', hook: 'hook b01 shows the exit through the P-GW; payoff b05 notes multiple PDN connections (c05)', neutral: ['skipped', 'Wikipedia only; 3GPP not yet cited (open minor f2); AI telecom review applied (docs/14)'], notes: 'Revised after the external AI telecom review; a human telecom check is still recommended before upload. Phone check and technical accuracy sign-off pending.' },
 publish: { titles: ['Where does mobile data exit the network? The PDN gateway', 'UE to P-GW: the LTE user plane path', 'What SGi connects, in one minute'], descriptions: { youtube: 'In LTE (EPC) your phone user data goes from the eNodeB to the serving gateway, which routes and forwards user data packets, and on to the PDN gateway, the point of exit and entry for that traffic. SGi is its interface to external networks such as the Internet or a corporate network. A phone may hold connections to more than one packet data network, so more than one PDN gateway can be involved.\n\nThis is a simplified user-plane path: GTP-U tunnels and the control plane (MME) are not drawn. LTE only; 5G uses a UPF. Narration is synthetic (text-to-speech).\n\nSource: Wikipedia, Evolved Packet Core.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'Where mobile data exits the network: the P-GW. Narration is synthetic.', tiktok: 'UE to P-GW: the LTE user plane path. Narration is synthetic.' }, hashtags: ['#telecom', '#LTE', '#EPC', '#PGW', '#networking', '#shorts'], pinned_comment: 'Source: Wikipedia (Evolved Packet Core). Simplified, LTE-only user-plane path; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'Telecom engineers: would you add GTP-U tunnel labels to this path?', references: ['Wikipedia, Evolved Packet Core. https://en.wikipedia.org/wiki/Evolved_Packet_Core'], related_topic_ids: ['T022', 'T007'] },
};
