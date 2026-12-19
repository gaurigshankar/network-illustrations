const XT = 'https://www.sharetechnote.com/html/Handbook_LTE_X2AP.html', G5 = 'https://en.wikipedia.org/wiki/5G';
const src = { x2: { url: XT, title: 'ShareTechnote: LTE X2AP', type: 'other', publication: 'ShareTechnote (independent engineer tutorial, cites 3GPP TS 36.423; not normative)' }, g5: { url: G5, title: 'Wikipedia: 5G', type: 'other', publication: 'Wikipedia (tertiary source; its own citations not independently checked)' } };
const F = (id, severity, beat_id, issue, fix, status = 'open') => ({ id, severity, beat_id, issue, fix, status });
const M = (t, from, to, label, sub) => ({ t, from, to, label, sub });
const SL = (...x) => x.map(([t, label, detail]) => ({ t, label, detail }));
const EN = ['eNB', 'en-gNB'], EU = ['eNB', 'UE'];
export default {
 id: 'T032', slug: 'nsa-en-dc', srcs: src, scene: 'sequence-diagram',
 claims: [
  ['c01', '5G networks can operate in Non-Standalone mode using existing LTE infrastructure or in Standalone mode using a dedicated 5G Core.', 'g5', 'Network deployment modes', '5G networks can operate in Non-Standalone (NSA) mode using existing LTE infrastructure or Standalone (SA) mode using a dedicated 5G Core (5GC) network.', 'medium'],
  ['c02', 'In EN-DC an LTE eNB and an en-gNB use X2 to coordinate the NR secondary node while the EPC remains the core network.', 'x2', 'Who Uses X2', 'In EN-DC, an LTE eNB and an en-gNB also use X2, but their task is to coordinate the NR secondary node while EPC remains the core network.', 'medium'],
  ['c03', 'In EN-DC SgNB addition, the MeNB asks the en-gNB to prepare NR resources.', 'x2', 'How EN-DC SgNB Addition Works', 'The MeNB asks the en-gNB to prepare NR resources', 'medium'],
  ['c04', 'The en-gNB returns admitted bearers and NR configuration.', 'x2', 'How EN-DC SgNB Addition Works', 'The en-gNB returns admitted bearers and NR configuration', 'medium'],
  ['c05', 'The MeNB configures the UE over LTE RRC.', 'x2', 'How EN-DC SgNB Addition Works', 'The MeNB configures the UE over LTE RRC', 'medium'],
  ['c06', 'Release 15 added EN-DC between an eNB and an en-gNB to X2.', 'x2', 'What are the most common information carried over X2', 'Release 15 added EN-DC between an eNB and an en-gNB.', 'medium']],
 misconceptions: ['A phone that shows 5G is on an all-5G network.'], surprising: ['In EN-DC the LTE eNB still configures the phone over LTE RRC while the EPC remains the core.'], visual: ['state cards; sequence-diagram pairs eNB/en-gNB and eNB/UE'],
 hooks: [
  ['h1', 'Non-standalone 5G can leave the LTE core in place.', 'Surprising fact', ['c01', 'c02'], 'b06', [5, 5, 5, 4, 4, 5]],
  ['h2', 'Your phone said 5G. Was the whole network 5G?', 'Open loop', ['c01', 'c02'], 'b06', [5, 5, 5, 3, 4, 5]],
  ['h3', 'In EN-DC, who configures the phone: the eNB or the en-gNB?', 'Interview challenge', ['c05'], 'b05', [4, 5, 5, 4, 4, 4]],
  ['h4', 'In EN-DC the EPC remains the core network.', 'Surprising fact', ['c02'], 'b06', [4, 4, 4, 5, 4, 4]],
  ['h5', 'EN-DC is X2 between an eNB and an en-gNB.', 'Contrast', ['c02', 'c06'], 'b02', [3, 4, 4, 4, 4, 4]]],
 rationale: 'Telecom-audience episode on non-standalone 5G (EN-DC). Builds on T031 but shows the signalling order. Sources: ShareTechnote X2AP page (cites 3GPP TS 36.423) and Wikipedia 5G. Scoped to EN-DC SgNB addition over X2 (option 3 family); no bearer split options, 5G core options or NR RRC details. Needs the external telecom review.',
 learning: 'Describe how EN-DC adds a 5G radio leg: eNB asks the en-gNB, en-gNB acknowledges, eNB configures the phone, EPC stays the core.', dur: 32,
 beats: [
  ['b01', 'hook', 'Non-standalone 5G can leave the LTE core in place.', ['c01', 'c02']],
  ['b02', 'explanation', 'In EN-DC, the LTE eNB and an en-gNB coordinate the added 5G leg over X2.', ['c02', 'c06']],
  ['b03', 'explanation', 'First, the eNB asks the en-gNB to prepare NR resources.', ['c03']],
  ['b04', 'explanation', 'If it admits the request, the en-gNB returns the admitted bearers and its NR configuration.', ['c04']],
  ['b05', 'explanation', 'Then the eNB configures the phone over LTE RRC.', ['c05']],
  ['b06', 'takeaway', 'Throughout, the EPC remains the core network in EN-DC.', ['c02']]],
 coverTitle: '5G on an LTE core', coverParams: { states: SL([0.2, '5G icon', 'non-standalone'], [0.4, 'Core', 'EPC remains']) },
 sb: [
  ['b01', 6, { title: 'Non-standalone 5G', states: SL([0.3, 'NSA', 'uses existing LTE infrastructure'], [3.0, 'EN-DC', 'EPC remains the core network']) }, 'NSA keeps the LTE core', 'two states highlight in turn', 'highlight moves', ['c01', 'c02']],
  ['b02', 6, { title: 'EN-DC over X2', actors: EN, messages: [M(0.3, 0, 1, 'X2', 'coordinates the NR node')] }, 'eNB and en-gNB over X2', 'arrow from eNB to en-gNB', 'arrow travels', ['c02', 'c06']],
  ['b03', 5, { title: '1. Prepare NR resources', actors: EN, messages: [M(0.3, 0, 1, 'Addition request', 'SgNB, prepare NR resources')] }, 'eNB asks en-gNB', 'request arrow eNB to en-gNB', 'arrow travels', ['c03']],
  ['b04', 6, { title: '2. If admitted: bearers', actors: EN, messages: [M(0.3, 1, 0, 'Acknowledge', 'if admitted')] }, 'En-gNB answers', 'acknowledge arrow back', 'arrow travels', ['c04']],
  ['b05', 5, { title: '3. Phone configured', actors: EU, messages: [M(0.3, 0, 1, 'RRC config', 'over LTE')] }, 'eNB configures the UE', 'arrow eNB to UE', 'arrow travels', ['c05']],
  ['b06', 6, { title: 'Core stays EPC', states: SL([0.3, 'EN-DC', 'NR leg added via the eNB'], [3.0, 'Core', 'EPC remains the core network']) }, 'EPC stays the core', 'two states highlight in turn', 'highlight moves', ['c02']]],
 review: {
  mechanical: [{ name: 'npm run check (all)', result: 'pass', detail: 'checks pass' }, { name: 'npm run citations', result: 'pass', detail: '6/6 excerpts verified (ShareTechnote X2AP, Wikipedia 5G)' }],
  lenses: [
   { lens: 'accuracy', verdict: 'pass', findings: [F('f0', 'major', 'b01', 'External telecom-architect review (Codex, docs/17) said v1 was FIX FIRST: a 5G icon does not prove NSA, EN-DC or an EPC core (NSA also includes 5GC options 4 and 7); the acknowledge only follows if the SgNB admits the request; the UE then completes the LTE RRC reconfiguration and performs NR random access, which the video omits; X2-C, MeNB/SgNB role names and exact message names were loose.', 'Applied: the icon claim is gone from the hook and cards; the hook now says non-standalone 5G can leave the LTE core in place; "if it admits the request" added; the video is explicitly limited to EN-DC. Not shown (description says so): UE reconfiguration complete, SgNB reconfiguration complete, NR random access, bearer split options 3/3a/3x, and options 4 and 7.', 'fixed'), F('f1', 'minor', 'b03', 'Single tutorial source plus Wikipedia; 3GPP TS 37.340 and 36.423 not read directly. The simplified order omits the SgNB addition message names beyond a label, the UE NR random access, the bearer split options and the S1-U path to the S-GW.', 'External AI telecom review applied; human or 3GPP check before upload.')] },
   { lens: 'pedagogy_cold_viewer', verdict: 'pass', findings: [F('f2', 'minor', 'b02', 'EN-DC, en-gNB, MeNB, EPC are not expanded for a newcomer.', 'Define in the description.')] },
   { lens: 'hook_retention_payoff', verdict: 'pass', findings: [F('f3', 'minor', 'b06', 'Hook asks whether the whole network is 5G; payoff says EPC remains the core.', 'Accept.')] },
   { lens: 'originality_accessibility', verdict: 'pass', findings: [F('f4', 'minor', 'b02', 'Actor boxes are generic; labels at 44 px.', 'None needed.')] }]},
 qa: { citations: '6/6 excerpts verified (ShareTechnote, Wikipedia)', flashing: 'no flashing; arrows travel slowly', hook: 'hook b01 says non-standalone 5G can leave the LTE core in place; payoff b06 says the EPC remains the core network (c02)', neutral: ['skipped', 'one tutorial plus Wikipedia; AI telecom review applied (docs/17)'], notes: 'EN-DC only. Human telecom check recommended before upload. Phone check and technical accuracy sign-off pending.' },
 publish: { titles: ['Non-standalone 5G can keep the LTE core: how EN-DC works', 'How a 4G eNB adds a 5G radio leg', 'Non-standalone 5G in 30 seconds'], descriptions: { youtube: 'In non-standalone 5G with EN-DC, an LTE eNB and an en-gNB use X2 to coordinate the NR secondary node while the EPC remains the core network. The eNB asks the en-gNB to prepare NR resources, the en-gNB returns the admitted bearers and NR configuration, and the eNB configures the phone over LTE RRC.\n\nSimplified: the UE reconfiguration complete, NR random access, bearer split options (3, 3a, 3x) and the 5GC-based NSA options 4 and 7 are not covered. Narration is synthetic (text-to-speech).\n\nSources: ShareTechnote, LTE X2AP (cites 3GPP TS 36.423); Wikipedia, 5G.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'Non-standalone 5G can keep the LTE core. Narration is synthetic.', tiktok: 'How a 4G eNB adds a 5G radio leg. Narration is synthetic.' }, hashtags: ['#telecom', '#5G', '#ENDC', '#NSA', '#RAN', '#shorts'], pinned_comment: 'Sources: ShareTechnote (LTE X2AP) and Wikipedia (5G). Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'RAN engineers: should I cover bearer split options next?', references: ['ShareTechnote, LTE X2AP. https://www.sharetechnote.com/html/Handbook_LTE_X2AP.html', 'Wikipedia, 5G. https://en.wikipedia.org/wiki/5G'], related_topic_ids: ['T031', 'T035'] },
};
