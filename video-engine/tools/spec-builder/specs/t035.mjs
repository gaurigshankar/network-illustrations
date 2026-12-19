const HO = 'https://www.sharetechnote.com/html/Handbook_LTE_MultiCell_LL_HO.html';
const src = { st: { url: HO, title: 'ShareTechnote: LTE to LTE handover', type: 'other', publication: 'ShareTechnote (independent engineer tutorial, cites 3GPP TS 36.423 and 36.413; not normative)' } };
const F = (id, severity, beat_id, issue, fix, status = 'open') => ({ id, severity, beat_id, issue, fix, status });
const M = (t, from, to, label, sub) => ({ t, from, to, label, sub });
const ST = ['Source', 'Target'];
export default {
 id: 'T035', slug: 'x2-handover', srcs: src, scene: 'sequence-diagram',
 claims: [
  ['c01', 'In an X2 handover the source eNB asks the target eNB over X2-C, because it cannot prepare the target locally.', 'st', 'X2-based inter-eNB handover', 'so it asks the target over X2-C', 'medium'],
  ['c02', 'The MME does not prepare the target in this path.', 'st', 'X2-based inter-eNB handover', 'The MME does not prepare the target in this path.', 'medium'],
  ['c03', 'The target admits the E-RAB resources and returns HANDOVER REQUEST ACKNOWLEDGE with a target-generated RRC container.', 'st', 'X2-based inter-eNB handover', 'The target admits E-RAB resources and returns HANDOVER REQUEST ACKNOWLEDGE with a target-generated RRC container.', 'medium'],
  ['c04', 'While the UE changes cell, the source can forward downlink packets over X2-U.', 'st', 'UE execution and status transfer', 'the source can forward downlink packets over X2-U', 'medium'],
  ['c05', 'The target requests an S1 path switch; after the MME acknowledges, it tells the source to release the old UE context.', 'st', 'X2-based inter-eNB handover', 'The target requests S1 path switch. After MME acknowledgement, it tells the source to release the old UE context.', 'medium'],
  ['c06', 'The source passes the target-generated command to the UE as RRCConnectionReconfiguration.', 'st', 'UE execution and status transfer', 'The source passes the target-generated command to the UE as RRCConnectionReconfiguration.', 'medium'],
  ['c07', 'Packet forwarding over X2-U is optional.', 'st', 'X2-based inter-eNB handover', 'Optional packet forwarding uses X2-U.', 'medium'],
  ['c08', 'The UE accesses the target and sends RRCConnectionReconfigurationComplete there.', 'st', 'X2-based inter-eNB handover', 'The UE accesses the target and sends RRCConnectionReconfigurationComplete there.', 'medium'],
  ['c09', 'The MME becomes involved when the UE has arrived and the target needs the S-GW downlink path changed.', 'st', 'X2-based inter-eNB handover', 'It becomes involved when the UE has arrived and the target needs the S-GW downlink path changed.', 'medium']],
 misconceptions: ['The core network orchestrates every handover.'], surprising: ['In an X2 handover the MME is not involved until the phone has arrived at the target.'], visual: ['sequence-diagram pairs: source/target, target/MME'],
 hooks: [
  ['h1', 'Before your phone changes cell, two eNBs prepare the move over X2.', 'Consequence first', ['c01', 'c02'], 'b06', [5, 5, 5, 3, 4, 5]],
  ['h2', 'In an X2 handover, when does the MME get involved?', 'Open loop', ['c08', 'c09'], 'b05', [4, 5, 5, 4, 4, 5]],
  ['h3', 'Who prepares the target cell in an LTE handover?', 'Interview challenge', ['c01', 'c02'], 'b02', [4, 5, 5, 3, 4, 4]],
  ['h4', 'The MME is not asked to prepare an X2 handover.', 'Surprising fact', ['c02'], 'b02', [4, 4, 4, 5, 4, 4]],
  ['h5', 'Handover is not decided by the core; the base stations negotiate it.', 'Misconception buster', ['c01', 'c02'], 'b02', [3, 4, 4, 4, 2, 4]]],
 rationale: 'Revised after the external telecom-architect review (docs/15): dropped the universal claim that the call survives, said forwarding is optional, said the source passes the radio command to the UE, and put the UE arrival before the path switch. Telecom-audience episode on the LTE X2 handover. Scoped to the ordinary successful X2 case; S1 handover, failures and 5G Xn handover are left out and said so. Single secondary tutorial source (cites 3GPP 36.423/36.413); needs the external telecom review.',
 learning: 'Describe the order of an X2 handover: prepare over X2, forward data, then path switch via the MME and release.', dur: 33,
 beats: [
  ['b01', 'hook', 'Before your phone changes cell, two eNBs prepare the move over X2.', ['c01', 'c02']],
  ['b02', 'explanation', 'The source eNB asks the target over X2; the MME does not prepare it.', ['c01', 'c02']],
  ['b03', 'explanation', 'The target admits the E-RAB resources and acknowledges with a radio command, which the source passes to the phone.', ['c03', 'c06']],
  ['b04', 'explanation', 'Optionally, the source forwards downlink packets to the target over X2 while the phone moves.', ['c04', 'c07']],
  ['b05', 'explanation', 'Once the phone has arrived, the target asks the MME to change the S-GW downlink path.', ['c08', 'c09']],
  ['b06', 'takeaway', 'After the MME acknowledges, the target tells the source to release the old context.', ['c05']]],
 coverTitle: 'X2 handover', coverParams: { actors: ST, messages: [M(0, 0, 1, 'Handover request'), M(0.1, 1, 0, 'Acknowledge')] },
 sb: [
  ['b01', 6, { title: 'X2 handover: eNB to eNB', actors: ST, messages: [M(0.3, 0, 1, 'Handover request', 'over X2')] }, 'eNBs prepare first', 'request from source to target', 'arrow travels', ['c01']],
  ['b02', 7, { title: 'Prepared over X2', actors: ST, messages: [M(0.3, 0, 1, 'Handover request', 'X2, no MME'), M(3.2, 1, 0, 'Acknowledge', 'target admits')] }, 'MME does not prepare', 'request then acknowledge', 'arrows travel', ['c01', 'c02']],
  ['b03', 6, { title: 'Acknowledge + command', actors: ST, messages: [M(0.3, 1, 0, 'Acknowledge', 'RRC command inside')] }, 'Source passes command to UE', 'acknowledge arrow back to source', 'arrow travels', ['c03', 'c06']],
  ['b04', 6, { title: 'Source forwards data', actors: ST, messages: [M(0.3, 0, 1, 'Forwarded packets', 'optional, X2-U')] }, 'Optional forwarding', 'forwarded packets arrow', 'arrow travels', ['c04', 'c07']],
  ['b05', 6, { title: 'Path switch via MME', actors: ['Target', 'MME'], messages: [M(0.3, 0, 1, 'Path switch', 'UE has arrived'), M(3.0, 1, 0, 'Acknowledge', 'S-GW path changed')] }, 'Then the MME', 'path switch request and acknowledge', 'arrows travel', ['c08', 'c09']],
  ['b06', 6, { title: 'Source releases context', actors: ST, messages: [M(0.3, 1, 0, 'Context release', 'after MME acknowledges')] }, 'Source releases', 'release arrow target to source', 'arrow travels', ['c05']]],
 review: {
  mechanical: [{ name: 'npm run check (all)', result: 'pass', detail: 'checks pass' }, { name: 'npm run citations', result: 'pass', detail: '9/9 excerpts verified (ShareTechnote)' }],
  lenses: [
   { lens: 'accuracy', verdict: 'pass', findings: [F('f0', 'major', 'b01', 'External telecom-architect review (Codex, docs/15) said v1 was FIX FIRST: "your call survives" overstated (not every cell change is X2; handover can fail), "admits the bearers" was too absolute, forwarding is optional, the source (not the target) passes the radio command to the UE, and the path switch came without the UE arrival.', 'Applied: hook, b03, b04 and b05 reworded to what the source says; forwarding marked optional; UE arrival precedes the path switch. Beats are still the ordinary successful X2 case only.', 'fixed'), F('f1', 'minor', 'b02', 'Single secondary tutorial source; 3GPP TS 36.423 / 36.300 not read directly. Scope is the ordinary successful X2 handover only.', 'External AI telecom review applied; human or 3GPP check before upload.')] },
   { lens: 'pedagogy_cold_viewer', verdict: 'pass', findings: [F('f2', 'minor', 'b03', 'eNB, MME, X2, RRC are not expanded for a newcomer.', 'Define in the description.')] },
   { lens: 'hook_retention_payoff', verdict: 'pass', findings: [F('f3', 'minor', 'b06', 'The hook promises survival; the payoff is the release of the old context.', 'Accept; the beats show the full order.')] },
   { lens: 'originality_accessibility', verdict: 'pass', findings: [F('f4', 'minor', 'b01', 'Actor boxes are generic names; labels at 44 px.', 'None needed.')] }]},
 qa: { citations: '9/9 excerpts verified (ShareTechnote)', flashing: 'no flashing; arrows travel slowly', hook: 'hook b01 says base stations talk first; payoff b06 shows the source releasing after the MME acknowledges', neutral: ['skipped', 'one secondary tutorial source; AI telecom review applied (docs/15)'], notes: 'LTE X2 handover only. Human telecom check recommended before upload. Phone check and technical accuracy sign-off pending.' },
 publish: { titles: ['LTE X2 handover: who talks to whom', 'When does the MME join an X2 handover?', 'Handover order in LTE, in 30 seconds'], descriptions: { youtube: 'In an LTE X2 handover, the source eNB asks the target eNB over X2; the MME does not prepare the target. The target admits the E-RAB resources and acknowledges with a radio command that the source passes to the phone, the source can optionally forward downlink packets over X2-U, and once the phone has arrived the target asks the MME to change the S-GW downlink path; after the MME acknowledges, the target tells the source to release the old context.\n\nOrdinary successful X2 handover only. S1 handover, failures and 5G Xn handover are not covered. Narration is synthetic (text-to-speech).\n\nSource: ShareTechnote, LTE to LTE handover (cites 3GPP TS 36.423 and TS 36.413).\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'LTE X2 handover: who talks to whom. Narration is synthetic.', tiktok: 'When does the MME join an X2 handover? Narration is synthetic.' }, hashtags: ['#telecom', '#LTE', '#handover', '#X2', '#RAN', '#shorts'], pinned_comment: 'Source: ShareTechnote (cites 3GPP TS 36.423 / 36.413). Simplified successful X2 case; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'RAN engineers: which handover failure should I cover next?', references: ['ShareTechnote, LTE to LTE handover. https://www.sharetechnote.com/html/Handbook_LTE_MultiCell_LL_HO.html'], related_topic_ids: ['T034', 'T031'] },
};
