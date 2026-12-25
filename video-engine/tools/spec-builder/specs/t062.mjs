import { F, M, SL, mk } from './_mk.mjs';
const WPm = 'Wikipedia (tertiary source; its own citations not independently checked)';
const ENm = 'Electronics Notes (tertiary source; written by Ian Poole)';
const src = { gp: { url: 'https://en.wikipedia.org/wiki/GPRS_core_network', title: 'Wikipedia: GPRS core network', type: 'other', publication: WPm }, apn: { url: 'https://en.wikipedia.org/wiki/Access_Point_Name', title: 'Wikipedia: Access Point Name', type: 'other', publication: WPm }, en: { url: 'https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php', title: 'Electronics Notes: 3G UMTS network architecture', type: 'other', publication: ENm } };
export default mk({
 id: 'T062', slug: 'what-is-an-apn', srcs: src, scene: 'state-timeline',
 claims: [
  ['c01', 'The APN identifies the packet data network (PDN) that a mobile data user wants to communicate with.', 'apn', 'Introduction', 'a mobile data user wants to communicate with', 'medium'],
  ['c02', 'An Access Point Name may also be used to define the type of service provided by the packet data network, for example a WAP server or MMS.', 'apn', 'Introduction', 'may also be used to define the type of service', 'medium'],
  ['c03', 'When a GPRS mobile phone sets up a PDP context, the access point is selected and an APN is determined.', 'gp', 'Access point', 'the access point is selected', 'medium'],
  ['c04', 'The APN can be used in a DNS query; this process, called APN resolution, finally gives the IP address of the GGSN which should serve the access point.', 'gp', 'Access point', 'finally gives the IP address of the GGSN which should serve the access point', 'medium']],
 misconceptions: ['The APN is just a label in the phone settings.'], surprising: ['The APN is how the network finds the GGSN.'], visual: ['state-timeline: choose APN, DNS query, GGSN address; net-map PS cloud'],
 hooks: [
  ['h1', 'How does a 3G network find the right GGSN? Through the APN.', 'Open loop', ['c04'], 'b04', [4, 5, 5, 3, 4, 5]],
  ['h2', 'The APN name is looked up in DNS to find your GGSN.', 'Surprising fact', ['c04'], 'b04', [4, 5, 5, 4, 4, 5]],
  ['h3', 'What is an APN, and what does it name?', 'Interview challenge', ['c01'], 'b02', [3, 5, 5, 3, 4, 4]],
  ['h4', 'Wrong APN, wrong network: it picks where your data goes.', 'Consequence first', ['c01'], 'b02', [4, 4, 4, 4, 4, 4]],
  ['h5', 'An APN is not only a setting: the network uses it.', 'Misconception buster', ['c03', 'c04'], 'b03', [3, 4, 4, 4, 3, 4]]],
 rationale: 'New 3G chapter 2 series (3G-02-13). Claims are literal Wikipedia APN and GPRS core network sentences. The wording "wrong APN, wrong network" is an inference and is not used in narration; narration stays within the excerpts. Needs web-enabled review and a human telecom check.',
 learning: 'Say the APN names the packet data network (and may define the service), is selected when the PDP context is set up, and is resolved by DNS to the GGSN address.', dur: 30,
 beats: [
  ['b01', 'hook', 'A phone can name the data network it wants: with an APN.', ['c01']],
  ['b02', 'explanation', 'The APN identifies the packet data network the mobile data user wants to communicate with.', ['c01']],
  ['b03', 'explanation', 'It can also point to a type of service, for example a WAP server or MMS.', ['c02']],
  ['b04', 'explanation', 'When the first PDP context of a data session is set up, an APN is determined.', ['c03']],
  ['b05', 'takeaway', 'The APN can then be resolved with a DNS query, which gives the IP address of the GGSN that should serve the access point.', ['c04']]],
 coverTitle: 'What is an APN?', coverParams: { title: 'What is an APN?', states: SL([0.3, 'APN', 'names the data network'], [1.3, 'Service type', 'for example WAP or MMS'], [2.3, 'GGSN', 'found by DNS lookup']), duration: 5 },
 sb: [
  ['b01', 6, { _scene: 'net-map', title: 'Which data network?', labels: { ps: 'APN' }, focus: [{ t: 0, ids: ['ps'] }] }, 'The APN', 'PS cloud labelled APN', 'cloud glows', ['c01']],
  ['b02', 7, { title: 'The APN names a network', states: SL([0.5, 'APN', 'identifies the packet data network'], [3, 'Packet data network', 'what the user wants to reach']) }, 'Names the data network', 'two items in turn', 'progress bar fills', ['c01']],
  ['b03', 6, { title: 'It may name a service', states: SL([0.5, 'Service type', 'defined by the APN'], [2.5, 'WAP server', 'for example'], [4.5, 'MMS', 'for example']) }, 'WAP, MMS', 'three items in turn', 'progress bar fills', ['c02']],
  ['b04', 7, { _scene: 'net-map', title: 'Chosen at PDP setup', labels: { ps: 'APN' }, focus: [{ t: 0, ids: ['rnc', 'iups', 'ps'] }] }, 'APN set at first PDP context', 'RNC to the PS cloud', 'dots flow down Iu-PS', ['c03']],
  ['b05', 9, { title: 'APN resolution', states: SL([0.5, 'APN', 'can be resolved by DNS'], [3.5, 'GGSN address', 'the GGSN that should serve']) }, 'DNS can give the GGSN address', 'two items in turn', 'progress bar fills', ['c04']]],
 accFindings: [F('f0', 'minor', 'b04', 'The source page describes GPRS; the 3G packet core reuses the same GGSN and APN concepts but this is not separately cited.', 'Narration says "the phone" and "PDP context"; description states that the page describes GPRS.', 'fixed')],
 hookQa: 'hook b01 asks how a phone names the data network; payoff b05 shows DNS resolving the APN to a GGSN (c04)',
 publish: { titles: ['What is an APN in 3G?', 'APN: how a phone names its data network', 'APN resolution: finding the GGSN'], descriptions: { youtube: 'The Access Point Name (APN) identifies the packet data network that a mobile data user wants to communicate with, and may also define the type of service, for example a WAP server or MMS. When a phone sets up a PDP context the access point is selected and the APN is determined; the APN is then used in a DNS query, called APN resolution, which finally gives the IP address of the GGSN that should serve the access point.\n\nSimplified: a secondary PDP context reuses the APN of the first; the phone may provide an APN, or the network may use a subscribed or SGSN-selected one; DNS is one allowed way to resolve the GGSN address. The 3G packet core builds on the GPRS core network, and the source pages describe GPRS; 3GPP details (QoS, Direct Tunnel, network-requested activation) are not covered.\n\nSources: Wikipedia, GPRS core network; Electronics Notes, 3G UMTS network architecture. Narration is synthetic (text-to-speech).\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'What is an APN in 3G?. Narration is synthetic.', tiktok: 'APN: how a phone names its data network. Narration is synthetic.' }, hashtags: ['#telecom', '#3G', '#APN', '#GGSN', '#shorts'], pinned_comment: 'Sources: Wikipedia (GPRS core network) and Electronics Notes. Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'Which APN names did your operator use for internet and for MMS?', references: ['Wikipedia, GPRS core network. https://en.wikipedia.org/wiki/GPRS_core_network', 'Wikipedia, Access Point Name. https://en.wikipedia.org/wiki/Access_Point_Name', 'Electronics Notes, 3G UMTS network architecture. https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php'], related_topic_ids: ['T059', 'T061'] },
});
