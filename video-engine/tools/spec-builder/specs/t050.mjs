import { F, N, SL, mk } from './_mk.mjs';
const src = { lat: { url: 'https://en.wikipedia.org/wiki/Latency_(engineering)', title: 'Wikipedia: Latency (engineering)', type: 'other', publication: 'Wikipedia (tertiary source)' } };
const hk = (...a) => a;
export default mk({
 id: 'T050', slug: 'latency-budget', srcs: src, scene: 'waterfall',
 claims: [
  ['c01', 'Propagation, serialization, queuing and processing delays combine into a complex and variable network latency profile.', 'lat', 'Network latency', 'The combination of propagation, serialization, queuing, and processing delays often produces a complex and variable network latency profile.', 'medium'],
  ['c02', 'Light travels at about two thirds of its vacuum speed in a fibre cable.', 'lat', 'Fiber optic', 'light travels at about two thirds of its vacuum speed in the cable', 'medium'],
  ['c03', 'Calculating latency needs the distance travelled by the fibre, which is rarely a straight line.', 'lat', 'Fiber optic', 'To calculate the latency of a connection, one has to know the distance traveled by the fiber, which is rarely a straight line', 'medium']],
 misconceptions: ['Latency is one number a faster plan can lower.'], surprising: ['The fibre path is rarely a straight line.'], visual: ['waterfall of delay pieces; state cards'],
 hooks: [
  hk('h1', 'Latency is not one delay. It can be several, combined.', 'Misconception buster', ['c01'], 'b05', [4, 5, 5, 4, 4, 5]),
  hk('h2', 'Where do the milliseconds go on a connection?', 'Open loop', ['c01'], 'b05', [4, 5, 5, 3, 4, 5]),
  hk('h3', 'Light in fibre is slower than light in a vacuum.', 'Surprising fact', ['c02'], 'b02', [4, 5, 4, 4, 4, 5]),
  hk('h4', 'The fibre route is rarely a straight line.', 'Surprising fact', ['c03'], 'b03', [4, 4, 4, 5, 4, 4]),
  hk('h5', 'Part eleven of twelve: spend the latency budget.', 'Series', ['c01'], 'b06', [3, 5, 4, 3, 4, 4])],
 rationale: 'Revised after the Codex draft review (docs/21): removed the unsourced advice ("find the big piece", "not the whole plan") and the absolute "is several". Part 11 companion (docs/19-20). Wikipedia Latency (engineering) only. The article review (docs/20) required: do not imply 5G equals 1 ms; the ITU-R IMT-2020 radio numbers need their conditions, so they are left out of the video; page-load latency dominance is not universal, so the video stays at "pieces of a budget". Complements T012.',
 learning: 'Name the pieces that make up network latency and what sets the fibre part.', dur: 28,
 beats: [
  ['b01', 'hook', 'Latency is not one delay. It can be several, combined.', ['c01']],
  ['b02', 'explanation', 'Light in fibre travels at about two thirds of its vacuum speed, so distance costs time.', ['c02']],
  ['b03', 'explanation', 'To estimate that, you need the length of the fibre, which is rarely a straight line.', ['c03']],
  ['b04', 'explanation', 'That fibre part is the propagation delay.', ['c01', 'c02']],
  ['b05', 'explanation', 'Serialization, queuing and processing add further delay.', ['c01']],
  ['b06', 'takeaway', 'Together they often make a complex and variable latency profile.', ['c01']]],
 coverTitle: 'The latency budget', coverParams: { title: 'The latency budget', labels: ['Travel', 'Serialize', 'Queuing', 'Process'], steps: [{ t0: 0.2, t1: 1.2 }, { t0: 1.2, t1: 1.8 }, { t0: 1.8, t1: 2.6 }, { t0: 2.6, t1: 3.2 }], doneAt: 3.5, doneText: 'Total' },
 sb: [
  ['b01', 6, { title: '11/12 Latency combines', labels: ['Travel', 'Serialize', 'Queuing', 'Process'], steps: [{ t0: 0.3, t1: 1.8 }, { t0: 1.8, t1: 2.6 }, { t0: 2.6, t1: 3.6 }, { t0: 3.6, t1: 4.4 }], doneAt: 4.8, doneText: 'Combined' }, 'Several delays, combined', 'four bars run one after another', 'bars fill', ['c01']],
  ['b02', 5, { _scene: 'state-timeline', title: 'Light in fibre', states: SL([0.3, 'Vacuum', 'full speed of light'], [2.2, 'In fibre', 'about two thirds of that']) }, 'Fibre: ~2/3 of vacuum speed', 'two states highlight in turn', 'highlight moves', ['c02']],
  ['b03', 6, { _scene: 'hop-path', title: 'Fibre route', nodes: N(['Site', 'Fibre route', 'Core']), hopTimes: [0.3, 2.4, 4.6], showHop: false }, 'Rarely a straight line', 'dot follows the route in hops', 'dot hops', ['c03']],
  ['b04', 5, { _scene: 'state-timeline', title: 'Propagation delay', states: SL([0.3, 'Fibre part', 'travel time in the cable'], [2.2, 'Propagation', 'one piece of the sum']) }, 'The propagation piece', 'two states highlight in turn', 'highlight moves', ['c01', 'c02']],
  ['b05', 6, { title: 'Further delays', labels: ['Travel', 'Serialize', 'Queuing', 'Process'], steps: [{ t0: 0.2, t1: 0.9 }, { t0: 0.9, t1: 2.2 }, { t0: 2.2, t1: 3.6 }, { t0: 3.6, t1: 4.5 }], segmented: 2, doneAt: 4.9, doneText: 'Combined' }, 'Further delay', 'bars run; queuing row drawn in chunks', 'bars fill', ['c01']],
  ['b06', 5, { _scene: 'state-timeline', title: 'The latency profile', states: SL([0.3, 'Delays combine', 'propagation, serialization'], [2.0, 'Profile', 'complex and variable']) }, 'Complex, variable', 'two states highlight in turn', 'highlight moves', ['c01']]],
 accFindings: [
  F('f0', 'major', 'b05', 'Article review (docs/20, Codex): the ITU-R IMT-2020 radio targets (4 ms eMBB, 1 ms URLLC) invite the false "5G equals 1 ms" claim, and "latency usually dominates page loads" is not universal.', 'Applied: neither claim is in the video; it states only that latency is a sum of delay pieces, that fibre is slower than vacuum light, and that the route is not straight.', 'fixed'),
  F('f1', 'minor', 'b03', 'Wikipedia only; no ITU or IETF source, no radio-access latency numbers. The 5 microseconds-per-km figure is not cited because its sentence spans HTML tags in the source.', 'External check before upload.')],
 hookQa: 'hook b01 says latency can be several delays combined; payoff b02-b05 show the fibre piece, the further pieces and the variable profile',
 publish: { titles: ['Latency combines several delays (11/12)', 'Where does latency come from?', 'Telecom basics 11/12: the latency budget'], descriptions: { youtube: 'Part 11 of 12 (companion): Telecom engineering basics for an interview. Latency is not one delay. Propagation, serialization, queuing and processing delays often combine into a complex and variable network latency profile. Light travels at about two thirds of its vacuum speed in fibre, and the fibre route is rarely a straight line.\n\nSimplified: radio-access latency, protocol round trips and 5G latency targets are not covered (those targets apply under defined conditions and are not end-to-end guarantees). Narration is synthetic (text-to-speech).\n\nSource: Wikipedia, Latency (engineering).\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'Latency combines several delays. Narration is synthetic.', tiktok: 'Where do the milliseconds go? Narration is synthetic.' }, hashtags: ['#networking', '#latency', '#telecom', '#interview', '#5G', '#shorts'], pinned_comment: 'Part 11 of 12 in the playlist. Simplified; please correct me. Narration is synthetic.', engagement_question: 'Which delay bites you most?', references: ['Wikipedia, Latency (engineering). https://en.wikipedia.org/wiki/Latency_(engineering)'], related_topic_ids: ['T012', 'T016'] },
});
