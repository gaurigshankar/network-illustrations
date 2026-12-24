import { F, M, SL, mk } from './_mk.mjs';
const ENm = 'Electronics Notes (tertiary source; written by Ian Poole)';
const src = { en: { url: 'https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php', title: 'Electronics Notes: 3G UMTS network architecture', type: 'other', publication: ENm } };
export default mk({
 id: 'T060', slug: 'hlr-auc-eir', srcs: src, scene: 'state-timeline',
 claims: [
  ['c01', 'The HLR database contained the administrative information about each subscriber along with their last known location (3GPP: the VLR holds the current location detail).', 'en', 'Shared elements', 'This database contained all the administrative information about each subscriber along with their last known location', 'medium'],
  ['c02', 'Each UE had an International Mobile Equipment Identity (IMEI), which the network checked during registration.', 'en', 'Shared elements', 'This number, as mentioned above, was installed in the equipment and was checked by the network during registration', 'medium'],
  ['c03', 'The AuC was a protected database that contained the secret key also contained in the user\'s USIM card.', 'en', 'Shared elements', 'The AuC was a protected database that contained the secret key also contained in the user\'s USIM card', 'medium'],
  ['c04', 'The EIR was the entity that decided whether a given UE equipment could be allowed onto the network (3GPP: it stores IMEI status, white, grey or black listed, which the network uses to screen devices).', 'en', 'Shared elements', 'decided whether a given UE equipment could be allowed onto the network', 'medium']],
 misconceptions: ['One database holds everything about a subscriber.'], surprising: ['The secret key sits both in the AuC and in the USIM card.'], visual: ['state-timeline: HLR, AuC, EIR highlighted one by one'],
 hooks: [
  ['h1', 'Where does a 3G network keep your secret key?', 'Open loop', ['c03'], 'b03', [4, 5, 5, 4, 4, 5]],
  ['h2', 'The same secret key lives in two places: the AuC and your USIM.', 'Surprising fact', ['c03'], 'b03', [4, 5, 5, 4, 4, 5]],
  ['h3', 'HLR vs AuC vs EIR: which holds what?', 'Interview challenge', ['c01', 'c03', 'c04'], 'b01', [3, 5, 5, 3, 4, 4]],
  ['h4', 'Which 3G database checks if your phone is allowed on?', 'Consequence first', ['c02', 'c04'], 'b04', [4, 4, 4, 4, 4, 4]],
  ['h5', 'A 3G core keeps subscriber, key and equipment data in three places.', 'Misconception buster', ['c01', 'c03', 'c04'], 'b01', [3, 4, 4, 4, 3, 4]]],
 rationale: 'New 3G chapter 2 series (3G-02-08). Every claim is a literal Electronics Notes UMTS architecture statement. The USIM is mentioned only through the AuC secret-key sentence; the authentication procedure itself (3G-02-09) is not described. Needs web-enabled review and a human telecom check.',
 learning: 'Say the HLR holds subscriber information and last known location, the AuC holds the secret key also in the USIM, and the EIR decides whether equipment is allowed on.', dur: 30,
 beats: [
  ['b01', 'hook', 'Three 3G core functions hold subscriber, key and equipment data: the HLR, the AuC and the EIR.', ['c01', 'c03', 'c04']],
  ['b02', 'explanation', 'The HLR held the administrative information about each subscriber, and a last known location.', ['c01']],
  ['b03', 'explanation', 'The AuC was a protected database holding the secret key that is also in the user\'s USIM card.', ['c03']],
  ['b04', 'explanation', 'Each phone has an equipment number, the IMEI. The EIR helped the network decide whether that equipment could be allowed on.', ['c02', 'c04']],
  ['b05', 'takeaway', 'HLR: subscriber data. AuC: the secret key. EIR: equipment status.', ['c01', 'c03', 'c04']]],
 coverTitle: 'HLR, AuC and EIR',
 coverParams: { title: 'HLR, AuC and EIR', states: SL([0.3, 'HLR', 'subscriber info and location'], [1.3, 'AuC', 'secret key, also in the USIM'], [2.3, 'EIR', 'is this equipment allowed?']), duration: 5 },
 sb: [
  ['b01', 6, { title: 'Three core functions', states: SL([1, 'HLR', 'subscriber info and location'], [2.5, 'AuC', 'secret key, also in the USIM'], [4, 'EIR', 'is this equipment allowed?']) }, 'HLR, AuC and EIR', 'three items appear in turn', 'progress bar fills', ['c01', 'c03', 'c04']],
  ['b02', 6, { title: 'HLR: subscriber data', states: SL([0.5, 'HLR', 'administrative subscriber info'], [2.8, 'Last known location', 'recorded with it']) }, 'HLR: subscriber info, last known location', 'HLR lit, then location', 'progress bar fills', ['c01']],
  ['b03', 6, { title: 'AuC: the secret key', states: SL([0.5, 'AuC', 'protected database'], [2.8, 'Secret key', 'also in the USIM card']) }, 'AuC holds the key also in the USIM', 'AuC lit, then key', 'progress bar fills', ['c03']],
  ['b04', 8, { title: 'EIR: equipment check', states: SL([0.5, 'IMEI', 'number of the equipment'], [2.8, 'EIR', 'helps decide if it is allowed']) }, 'IMEI and the EIR', 'IMEI lit, then EIR', 'progress bar fills', ['c02', 'c04']],
  ['b05', 6, { title: 'Data, key, equipment', states: SL([0.5, 'HLR', 'subscriber data'], [2.2, 'AuC', 'the secret key'], [3.9, 'EIR', 'equipment status']) }, 'HLR, AuC, EIR recap', 'three items in turn', 'progress bar fills', ['c01', 'c03', 'c04']]],
 accFindings: [F('f0', 'minor', 'b03', 'The secret key shown as "also in the USIM" is the source wording; the authentication procedure itself is not explained.', 'Narration is limited to the AuC sentence; authentication is a separate Short (3G-02-09).', 'fixed')],
 hookQa: 'hook b01 names three core functions; payoff b03 says the AuC holds the secret key also in the USIM (c03)',
 publish: { titles: ['HLR, AuC and EIR in 3G', 'Where a 3G network keeps your secret key', 'The three 3G subscriber databases'], descriptions: { youtube: 'In the 3G UMTS core network, the home location register (HLR) contained the administrative information about each subscriber and their last known location, The authentication centre (AuC) was a protected database holding the secret key also contained in the user\'s USIM card. The equipment identity register (EIR) helps the network decide whether equipment, identified by its IMEI, is allowed onto the network.\n\nSimplified: the authentication procedure, the VLR and the white, grey and black equipment lists are not covered; in 3GPP terms the current location detail sits in the VLR, not the HLR. Narration is synthetic (text-to-speech).\n\nSource: Electronics Notes, 3G UMTS network architecture.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'HLR, AuC and EIR in 3G. Narration is synthetic.', tiktok: 'Where a 3G network keeps your secret key. Narration is synthetic.' }, hashtags: ['#telecom', '#3G', '#HLR', '#USIM', '#shorts'], pinned_comment: 'Source: Electronics Notes (3G UMTS network architecture). Simplified; telecom engineers, please correct me. Narration is synthetic.', engagement_question: 'Core engineers: how did you keep HLR and AuC data in sync in your network?', references: ['Electronics Notes, 3G UMTS network architecture. https://www.electronics-notes.com/articles/connectivity/3g-umts/network-architecture.php'], related_topic_ids: ['T058', 'T059'] },
});
