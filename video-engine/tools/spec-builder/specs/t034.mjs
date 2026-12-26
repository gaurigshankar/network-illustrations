const MW = 'https://www.mathworks.com/help/wireless-hdl/ug/lte-hdl-cell-search.html';
const src = { mw: { url: MW, title: 'MathWorks: LTE HDL Cell Search', type: 'vendor', publication: 'MathWorks documentation (Wireless HDL Toolbox)' } };
const F = (id, severity, beat_id, issue, fix, status = 'open') => ({ id, severity, beat_id, issue, fix, status });
const V = (t, view) => ({ t, view });
export default {
 id: 'T034', slug: 'how-a-phone-picks-a-cell', srcs: src, scene: 'cell-pick',
 claims: [
  ['c01', 'Cell search and selection is the first step a UE takes when trying to gain access to an LTE network.', 'mw', 'Introduction', 'Cell search and selection is the first step taken by User Equipment (UE) in attempting to gain access to an LTE network.', 'high'],
  ['c02', 'The procedure involves detecting candidate eNodeB signals and then selecting one to synchronize to.', 'mw', 'Introduction', 'The cell search and selection procedure involves detecting candidate eNodeB signals and then selecting one to synchronize to.', 'high'],
  ['c03', 'The cell ID of the eNodeB is encoded in the PSS and SSS synchronization signals.', 'mw', 'Appendix A', 'The cell ID of the eNodeB is encoded in the PSS and SSS.', 'high'],
  ['c04', 'There are 3 times 168, so 504, possible cell IDs.', 'mw', 'Appendix A', 'there are 3 * 168 = 504 possible cell IDs', 'high'],
  ['c05', 'In this implementation the PSS detection aims to pick the strongest cell by taking the maximum PSS correlation metric within a 10 ms window.', 'mw', 'Appendix B', 'The PSS detection algorithm aims to pick the strongest cell by picking the maximum PSS correlation metric within a 10 ms time window.', 'medium'],
  ['c06', 'Once cell search completes, the UE can demodulate the cell OFDM signal and recover its Master Information Block (MIB).', 'mw', 'Introduction', 'the UE can demodulate the OFDM signal transmitted by the cell and recover its Master Information Block (MIB)', 'high']],
 misconceptions: ['A phone simply connects to the nearest tower.'], surprising: ['Each cell announces an ID through two synchronization signals, one of 504 values.'], visual: ['cell-pick: three towers, phone hears all, reads IDs, picks the strongest, reads the broadcast'],
 hooks: [
  ['h1', 'Your phone hears several cells at once, and picks one in moments.', 'Consequence first', ['c02', 'c05'], 'b04', [5, 5, 5, 3, 4, 5]],
  ['h2', 'How does your phone choose which tower to talk to?', 'Open loop', ['c02', 'c05'], 'b04', [4, 5, 5, 2, 4, 5]],
  ['h3', 'Your phone does not just connect to the nearest tower.', 'Misconception buster', ['c05'], 'b04', [4, 4, 4, 4, 2, 4]],
  ['h4', 'Every cell has an ID. How does a phone read it?', 'Open loop', ['c03', 'c04'], 'b03', [4, 4, 3, 4, 5, 4]],
  ['h5', 'One of 504 IDs tells your phone which cell it is hearing.', 'Surprising fact', ['c03', 'c04'], 'b03', [4, 4, 3, 5, 5, 4]]],
 rationale: 'Consequence-first: the phone is hearing three cells from the first frame. h3 claims "nearest" is wrong; the source says strongest, not nearest, so it is only an alternative. The picture is of the LTE initial search as implemented in the cited MathWorks design, not every device.',
 learning: 'Describe how a phone detects cells, reads their IDs, picks the strongest and reads its broadcast in LTE initial search.', dur: 32,
 beats: [
  ['b01', 'hook', 'Your phone hears several cells at once, and it must pick one.', ['c02']],
  ['b02', 'explanation', 'Cell search is the first step a phone takes to get onto an LTE network.', ['c01']],
  ['b03', 'explanation', 'Each cell announces its ID through two synchronization signals, one of 504 possible IDs.', ['c03', 'c04']],
  ['b04', 'explanation', 'In this design, the phone picks the strongest cell by finding the strongest PSS match.', ['c05']],
  ['b05', 'takeaway', 'Then it can read the cell broadcast, called the MIB.', ['c06']]],
 coverTitle: 'How a phone picks a cell', coverParams: { stages: [V(0, 'pick')] },
 sb: [
  ['b01', 7, { title: 'Three cells, one phone', stages: [V(0, 'scan')] }, 'Hearing three cells', 'three towers pulse toward the phone', 'links pulse', ['c02']],
  ['b02', 5, { title: 'Cell search comes first', stages: [V(0, 'scan')] }, 'First step: cell search', 'same scan view', 'links pulse', ['c01']],
  ['b03', 7, { title: 'Each cell has an ID', stages: [V(0, 'scan'), V(1.5, 'ids')] }, 'One of 504 IDs', 'ID badges appear under each tower', 'IDs appear', ['c03', 'c04']],
  ['b04', 7, { title: 'Pick the strongest', stages: [V(0, 'ids'), V(2.2, 'pick')] }, 'Strongest PSS wins', 'the strongest link turns amber and the others fade', 'links resolve', ['c05']],
  ['b05', 6, { title: 'Then read its broadcast', stages: [V(0, 'pick'), V(1.5, 'read')] }, 'Reads the MIB', 'a card shows that the phone reads the broadcast', 'card appears', ['c06']]],
 review: {
  mechanical: [{ name: 'npm run check (all)', result: 'pass', detail: '27 checks pass' }, { name: 'npm run citations', result: 'pass', detail: '6/6 excerpts verified in the MathWorks cell-search page' }],
  lenses: [
   { lens: 'accuracy', verdict: 'pass', findings: [
    F('f1', 'minor', 'b04', 'The "strongest PSS match" rule is from one vendor design example; real cell selection also applies suitability checks (for example signal level thresholds and operator selection) that this video omits.', 'Narration says "in this design"; add a 3GPP TS 36.304 source for the selection criteria before upload.'),
    F('f2', 'minor', 'b03', 'Cell IDs shown (1 to 3) are illustrative; real IDs run from 0 to 503.', 'Description says the IDs and strengths are pictures only.')] },
   { lens: 'pedagogy_cold_viewer', verdict: 'pass', findings: [F('f3', 'minor', 'b03', 'PSS and SSS are never expanded on screen (primary and secondary synchronization signal).', 'Define them in the description; consider an on-screen gloss.')] },
   { lens: 'hook_retention_payoff', verdict: 'pass', findings: [F('f4', 'minor', 'b02', 'b01 and b02 share the same scan view for about 12 s.', 'Merge b01 and b02 in a later cut.')] },
   { lens: 'originality_accessibility', verdict: 'pass', findings: [F('f5', 'minor', 'b04', 'The chosen cell is amber and the others fade; thickness and opacity change as well, not colour alone.', 'None needed.')] }]},
 qa: { citations: '6/6 excerpts verified (MathWorks LTE HDL Cell Search)', flashing: 'no flashing; slow link pulses', hook: 'hook b01 shows the phone hearing three cells; payoff b04 picks the strongest (c05)', neutral: ['skipped', 'one vendor documentation source (MathWorks); no 3GPP source yet, open minor f1'], notes: 'Existing-topic backlog episode (no author explainer) on a new scene (cell-pick). Phone check and technical accuracy sign-off pending.' },
 publish: { titles: ['How does your phone pick a cell tower?', 'Cell search: how an LTE phone finds and picks a cell', 'One of 504 IDs: how a phone recognises a cell'], descriptions: { youtube: 'When an LTE phone looks for a network it detects candidate cells, reads each cell ID from the synchronization signals, picks the strongest one, and then reads its broadcast (the MIB).\n\nCell IDs and signal strengths on screen are illustrations. The "strongest PSS" rule is from one cited design example; real selection also checks suitability. Narration is synthetic (text-to-speech).\n\nSource: MathWorks, LTE HDL Cell Search.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'How a phone finds and picks a cell. Narration is synthetic.', tiktok: 'How does your phone pick a cell tower? Narration is synthetic.' }, hashtags: ['#LTE', '#telecom', '#5G', '#celltower', '#networking', '#shorts'], pinned_comment: 'Source: MathWorks, LTE HDL Cell Search. IDs and strengths on screen are illustrative. Narration is synthetic. Corrections welcome.', engagement_question: 'Have you noticed your phone switching towers or networks? Where?', references: ['MathWorks, LTE HDL Cell Search. https://www.mathworks.com/help/wireless-hdl/ug/lte-hdl-cell-search.html'], related_topic_ids: ['T006', 'T002'] },
};
