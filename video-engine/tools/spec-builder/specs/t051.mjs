import { F, N, SL, mk } from './_mk.mjs';
const src = { ts: { url: 'https://en.wikipedia.org/wiki/Troubleshooting', title: 'Wikipedia: Troubleshooting', type: 'other', publication: 'Wikipedia (tertiary source)' } };
const hk = (...a) => a;
export default mk({
 id: 'T051', slug: 'troubleshooting-method', srcs: src, scene: 'state-timeline',
 claims: [
  ['c01', 'Troubleshooting is a logical, systematic search for the source of a problem in order to make the product or process operational again.', 'ts', 'Introduction', 'It is a logical, systematic search for the source of a problem in order to solve it and make the product or process operational again.', 'medium'],
  ['c02', 'Any unexpected or undesirable behaviour is a symptom.', 'ts', 'Introduction', 'Any unexpected or undesirable behavior is a symptom.', 'medium'],
  ['c03', 'Troubleshooting is the process of isolating the specific cause or causes of the symptom.', 'ts', 'Introduction', 'Troubleshooting is the process of isolating the specific cause or causes of the symptom.', 'medium'],
  ['c04', 'Strategies should not be viewed as algorithms inflexibly followed to solutions.', 'ts', 'Strategies', 'Strategies should not be viewed as algorithms, inflexibly followed to solutions.', 'medium'],
  ['c05', 'Troubleshooting requires confirmation that the solution restores the product or process to its working state.', 'ts', 'Introduction', 'troubleshooting requires confirmation that the solution restores the product or process to its working state.', 'medium']],
 misconceptions: ['Troubleshooting is guessing the likely culprit.'], surprising: ['A strategy is not an algorithm.'], visual: ['state cards for the method; hop-path of the user path'],
 hooks: [
  hk('h1', 'A user says the website will not load. Start by defining the symptom.', 'Open loop', ['c02', 'c03'], 'b03', [5, 5, 5, 3, 4, 5]),
  hk('h2', 'Interview question: a user cannot reach a website. Where do you start?', 'Open loop', ['c02'], 'b03', [4, 5, 5, 3, 4, 5]),
  hk('h3', 'Guessing the culprit is not troubleshooting.', 'Misconception buster', ['c01'], 'b04', [4, 4, 4, 4, 4, 4]),
  hk('h4', 'Fixing it is only half the job. The other half is proving it.', 'Consequence first', ['c05'], 'b06', [4, 4, 4, 4, 4, 5]),
  hk('h5', 'Part twelve of twelve: the method behind every answer.', 'Series', ['c01'], 'b06', [3, 5, 4, 3, 4, 4])],
 rationale: 'Revised after the Codex draft review (docs/21): path visual is one labelled example (no radio/backhaul/core verdict); "cause or causes"; no unsourced hypothesis/rule-out/write-it-down steps. T011 needs author insight so the method is its own topic T051. Part 12 (method) of the playlist (docs/19-20). Wikipedia Troubleshooting only. The article review (docs/20) required: scope narrows hypotheses but does not prove the owning layer; "if the site router reaches the core it is not the backhaul" is wrong; ping and traceroute are probes, not proof. So the video states the generic method, with the telecom path only as the visual, and leaves probe caveats to T030.',
 learning: 'Describe a systematic method for a "cannot reach the website" report.', dur: 30,
 beats: [
  ['b01', 'hook', 'A user says the website will not load. Start by defining the symptom.', ['c02']],
  ['b02', 'explanation', 'Troubleshooting is a logical, systematic search for the source of a problem.', ['c01']],
  ['b03', 'explanation', 'Name the symptom: any unexpected behaviour is a symptom.', ['c02']],
  ['b04', 'explanation', 'Then logically and systematically isolate the specific cause or causes.', ['c01', 'c03']],
  ['b05', 'explanation', 'Do not treat a strategy as an algorithm to follow inflexibly.', ['c04']],
  ['b06', 'takeaway', 'Finally, confirm the fix restores the working state.', ['c05']]],
 coverTitle: 'Cannot reach the website', coverParams: { title: 'Cannot reach the website', states: SL([0.5, 'Symptom', 'what is wrong'], [2, 'Cause', 'where it is']) },
 sb: [
  ['b01', 6, { _scene: 'hop-path', title: '12a Cannot reach it', nodes: N(['User', 'Access', 'Network', 'Website']), hopTimes: [0.3, 1.5, 2.8, 4.1], showHop: false }, 'Define the symptom', 'dot travels one example path and stops short', 'dot hops', ['c02']],
  ['b02', 5, { _scene: 'state-timeline', title: 'What it is', states: SL([0.3, 'Logical', 'a reasoned search'], [2.0, 'Systematic', 'for the source of a problem']) }, 'Logical, systematic search', 'two states highlight in turn', 'highlight moves', ['c01']],
  ['b03', 6, { title: 'Step 1: the symptom', states: SL([0.3, 'Symptom', 'unexpected or undesirable behaviour'], [2.6, 'Then', 'look for the cause']) }, 'Name the symptom', 'two states highlight in turn', 'highlight moves', ['c02']],
  ['b04', 7, { title: 'Step 2: isolate', states: SL([0.3, 'Search', 'logical and systematic'], [2.6, 'Isolate', 'the specific cause or causes']) }, 'Isolate the cause', 'three states highlight in turn', 'highlight moves', ['c01', 'c03']],
  ['b05', 6, { _scene: 'hop-path', title: 'Not an algorithm', nodes: N(['Strategy', 'Adapt', 'Solution']), hopTimes: [0.3, 2.2, 4.1], showHop: false }, 'A guide, not a script', 'dot moves strategy to adapt to solution', 'dot hops', ['c04']],
  ['b06', 5, { _scene: 'hop-path', title: 'Step 3: confirm', nodes: N(['Fix', 'Confirm', 'Working']), hopTimes: [0.3, 1.8, 3.2], showHop: false }, 'Confirm the fix', 'dot moves from fix to working state', 'dot hops', ['c05']]],
 accFindings: [
  F('f0', 'blocker', 'b04', 'Article review (docs/20, Codex): "if the site router reaches the core, it is not the backhaul" and "scope proves the layer" were wrong; ping and traceroute are probes, not proof.', 'Applied: the video states only the generic, sourced method (symptom, systematic isolation, confirmation) and does not name layers as verdicts; probe caveats are in T030.', 'fixed'),
  F('f1', 'minor', 'b04', 'The source is a general troubleshooting article, not a telecom runbook; telecom steps (alarms, KPIs, transport, bearers) are shown only as the path visual.', 'External telecom check before upload.')],
 hookQa: 'hook b01 says start by defining the symptom; payoff b02 names it, b03 isolates, b05 confirms',
 publish: { titles: ['A user cannot reach a website: your method (12a/12)', 'Interview: how to troubleshoot, step by step', 'Telecom basics 12a/12: the method'], descriptions: { youtube: 'Part 12a of 12 (method): Telecom engineering basics for an interview. Troubleshooting is a logical, systematic search for the source of a problem. Name the symptom, isolate the specific cause or causes, do not treat your strategy as an algorithm to follow inflexibly, and confirm that the fix restores the working state.\n\nSimplified: a general method (the path in the video is one example; a website failure can also involve naming, the client, access, TLS or the server); in practice you also read alarms, counters and traces and check what changed. Narration is synthetic (text-to-speech).\n\nSource: Wikipedia, Troubleshooting.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'A user cannot reach a website: the method. Narration is synthetic.', tiktok: 'Troubleshooting method for interviews. Narration is synthetic.' }, hashtags: ['#networking', '#troubleshooting', '#interview', '#telecom', '#CCNA', '#shorts'], pinned_comment: 'Part 12a of 12 in the playlist. Simplified; please correct me. Narration is synthetic.', engagement_question: 'What is the first thing you check when a user cannot reach a site?', references: ['Wikipedia, Troubleshooting. https://en.wikipedia.org/wiki/Troubleshooting'], related_topic_ids: ['T030', 'T011'] },
});
