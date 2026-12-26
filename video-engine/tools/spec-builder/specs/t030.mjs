import { F, N, SL, M, mk } from './_mk.mjs';
const W = (u, t) => ({ url: u, title: t, type: 'other', publication: 'Wikipedia (tertiary source)' });
const src = { ping: W('https://en.wikipedia.org/wiki/Ping_(networking_utility)', 'Wikipedia: Ping (networking utility)'), tr: W('https://en.wikipedia.org/wiki/Traceroute', 'Wikipedia: Traceroute') };
const hk = (...a) => a;
export default mk({
 id: 'T030', slug: 'ping-fails-is-it-down', srcs: src, scene: 'sequence-diagram',
 claims: [
  ['c01', 'Ping tests reachability using messages sent from the originating host to a destination computer that are echoed back to the source.', 'ping', 'Introduction', 'for messages sent from the originating host to a destination computer that are echoed back to the source', 'medium'],
  ['c02', 'Traceroute can help identify firewalls that may be blocking ICMP traffic.', 'tr', 'Usage', 'firewalls that may be blocking ICMP traffic', 'medium'],
  ['c03', 'If a packet is not acknowledged within the expected interval, traceroute displays an asterisk.', 'tr', 'Implementations', 'If a packet is not acknowledged within the expected interval, an asterisk is displayed.', 'medium'],
  ['c04', 'The Internet Protocol does not require packets to take the same route towards a particular destination.', 'tr', 'Implementations', 'The Internet Protocol does not require packets to take the same route towards a particular destination', 'medium']],
 misconceptions: ['If ping gets no reply, the server is down.'], surprising: ['Firewalls may block ICMP traffic.'], visual: ['sequence diagram of echo request and reply; hop-path with an asterisk hop'],
 hooks: [
  hk('h1', 'Ping got no reply, so the server is down? Not necessarily.', 'Misconception buster', ['c02'], 'b03', [5, 5, 5, 4, 4, 5]),
  hk('h2', 'No ping reply is a clue, not a verdict.', 'Consequence first', ['c02', 'c04'], 'b05', [4, 5, 5, 4, 4, 5]),
  hk('h3', 'A firewall can make a healthy server look dead.', 'Surprising fact', ['c02'], 'b03', [4, 4, 4, 4, 4, 4]),
  hk('h4', 'Traceroute stars do not mean the path is broken.', 'Misconception buster', ['c03'], 'b04', [4, 4, 4, 4, 4, 4]),
  hk('h5', 'Part twelve, extra: ping is a probe, not proof.', 'Series', ['c01'], 'b05', [3, 5, 4, 3, 4, 4])],
 rationale: 'Revised after the Codex draft review (docs/21): dropped the "must answer" and "among other causes" wording, replaced "acknowledged" with "answer", and softened the closing from a rule to "may not show the whole picture". Part 12 (wrap-up) of the playlist (docs/19-20). Wikipedia Ping and Traceroute. The article review (docs/20, Codex) required: ping and traceroute are controlled probes, not proof of user-plane health; ICMP can be filtered or rate-limited; one probe on one path proves little. The video claims exactly the sourced facts: hosts must answer echo requests, firewalls may block ICMP, an asterisk shows an unanswered probe, packets need not share a route.',
 learning: 'Explain why a failed ping does not prove a server is down.', dur: 30,
 beats: [
  ['b01', 'hook', 'Ping got no reply, so the server is down? Not necessarily.', ['c02']],
  ['b02', 'explanation', 'Ping sends echo messages to a destination, and they are echoed back to the source.', ['c01']],
  ['b03', 'explanation', 'If no echo comes back, remember that a firewall may be blocking ICMP traffic.', ['c02']],
  ['b04', 'explanation', 'Traceroute shows an asterisk when a probe gets no answer in the expected interval.', ['c03']],
  ['b05', 'takeaway', 'Packets need not share a route, so one probe may not show the whole picture.', ['c04']]],
 coverTitle: 'Ping failed. Is it down?', coverParams: { title: 'Ping failed. Is it down?', actors: ['You', 'Server'], messages: [M(0.4, 0, 1, 'Echo request')] },
 sb: [
  ['b01', 6, { title: '12b Ping got no reply', actors: ['You', 'Server'], messages: [M(0.4, 0, 1, 'Echo request', 'ICMP')] }, 'No reply. Down?', 'request travels, no reply returns', 'arrow travels', ['c02']],
  ['b02', 6, { title: 'What ping does', actors: ['You', 'Host'], messages: [M(0.4, 0, 1, 'Echo request'), M(2.6, 1, 0, 'Echo reply')] }, 'Echo out, echo back', 'request then reply arrows', 'arrows travel', ['c01']],
  ['b03', 7, { _scene: 'state-timeline', title: 'No reply: why?', states: SL([0.3, 'Server down', 'one possible cause'], [2.6, 'ICMP blocked', 'a firewall may block it']) }, 'Down, or blocked?', 'three states highlight in turn', 'highlight moves', ['c02']],
  ['b04', 6, { _scene: 'hop-path', title: 'Traceroute stars', nodes: N(['You', 'Hop 1', 'Hop 2 *', 'Hop 3']), hopTimes: [0.3, 1.6, 2.9, 4.2], showHop: false }, 'An asterisk: no answer in time', 'dot passes a silent hop', 'dot hops', ['c03']],
  ['b05', 5, { _scene: 'state-timeline', title: 'Not the whole picture', states: SL([0.3, 'One probe', 'one path, one moment'], [2.0, 'More evidence', 'before a verdict']) }, 'Not the whole picture', 'two states highlight in turn', 'highlight moves', ['c04']]],
 accFindings: [
  F('f0', 'major', 'b03', 'Article review (docs/20, Codex): ICMP probes may be filtered, rate-limited or forwarded differently; ping success or failure is not proof of user-plane health; a single probe on one path proves little.', 'Applied: narration claims only the sourced facts and the verdict is "clue, not proof"; no claim about what a reply proves.', 'fixed'),
  F('f1', 'minor', 'b04', 'Wikipedia only; no RFC 792 or RFC 1122 excerpt. ICMP rate limiting is not sourced and is left out.', 'External check before upload.')],
 hookQa: 'hook b01 says not necessarily; payoff b03 gives one possible cause (a firewall) and b05 says one probe may not show the whole picture',
 publish: { titles: ['Ping failed: is the server down? (12b/12)', 'Ping is a probe, not proof', 'Telecom basics: why ping lies sometimes'], descriptions: { youtube: 'Part 12b of 12 (wrap-up): Telecom engineering basics for an interview. Ping sends echo messages (ICMP, Internet Control Message Protocol) to a destination and they are echoed back to the source. If nothing comes back, a firewall may be blocking ICMP traffic. Traceroute shows an asterisk when a probe gets no answer in the expected interval, and packets need not take the same route, so one probe may not show the whole picture.\n\nSimplified: ICMP filtering and rate limiting by devices, per-VRF source selection and the many other reasons a probe can fail are not covered; ping and traceroute are probes, not proof of user-plane health. Narration is synthetic (text-to-speech).\n\nSources: Wikipedia (Ping, Traceroute).\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'Ping failed: is it down? Narration is synthetic.', tiktok: 'Ping is a probe, not proof. Narration is synthetic.' }, hashtags: ['#networking', '#ping', '#troubleshooting', '#interview', '#telecom', '#shorts'], pinned_comment: 'Part 12b of 12 in the playlist. Simplified; please correct me. Narration is synthetic.', engagement_question: 'What is the strangest ping result you have chased?', references: ['Wikipedia, Ping (networking utility). https://en.wikipedia.org/wiki/Ping_(networking_utility)', 'Wikipedia, Traceroute. https://en.wikipedia.org/wiki/Traceroute'], related_topic_ids: ['T011', 'T049'] },
});
