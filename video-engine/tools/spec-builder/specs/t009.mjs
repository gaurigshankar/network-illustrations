const MDN = 'https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/How_the_Web_works';
const src = { mdn: { url: MDN, title: 'MDN: How the web works', type: 'other', publication: 'MDN Web Docs (Mozilla)' } };
const F = (id, severity, beat_id, issue, fix, status = 'open') => ({ id, severity, beat_id, issue, fix, status });
const D = { t0: 0, t1: 0.01 }, P = { t0: 99, t1: 100 }, A = (t0, t1) => ({ t0, t1 });
export default {
 id: 'T009', slug: 'tap-a-link', srcs: src, scene: 'waterfall',
 claims: [
  ['c01', 'Before it can retrieve the website, the browser looks at the DNS to find the website IP address.', 'mdn', 'The other parts of the toolbox', "the browser looks at the DNS to find the website's IP address", 'high'],
  ['c02', 'DNS uses special servers that match the web address you type to the website real IP address.', 'mdn', 'DNS explained', 'This system uses special servers that match up a web address you type into your browser', 'high'],
  ['c03', 'The browser sends an HTTP request message to the server, asking it to send a copy of the website to the client.', 'mdn', 'So what happens, exactly?', 'The browser sends an HTTP request message to the server, asking it to send a copy of the website to the client.', 'high'],
  ['c04', 'The server then starts sending the website files to the browser as a series of small chunks called packets.', 'mdn', 'So what happens, exactly?', "then starts sending the website's files to the browser as a series of small chunks called", 'high'],
  ['c05', 'The browser assembles the small chunks into a complete web page and displays it to you.', 'mdn', 'So what happens, exactly?', 'The browser assembles the small chunks into a complete web page and displays it to you.', 'high']],
 misconceptions: ['Tapping a link sends the page straight to your phone.'], surprising: ['The page arrives as many small chunks, and the first step is an address lookup.'], visual: ['waterfall: four rows (look up, ask, receive, assemble) filling in turn; the receive row drawn as small chunks'],
 hooks: [
  ['h1', 'Tap a link, and nothing loads until your phone knows the server address.', 'Consequence first', ['c01'], 'b02', [5, 5, 5, 3, 5, 5]],
  ['h2', 'What does your phone do in the moments after you tap a link?', 'Open loop', ['c01', 'c03'], 'b05', [4, 5, 5, 2, 4, 5]],
  ['h3', 'A web page never arrives in one piece.', 'Surprising fact', ['c04'], 'b04', [4, 4, 4, 4, 3, 4]],
  ['h4', 'Why does your phone ask for an address before it asks for the page?', 'Open loop', ['c01', 'c02'], 'b02', [4, 5, 4, 3, 5, 4]],
  ['h5', 'Four steps stand between a tap and a page.', 'Number promise', ['c01', 'c03', 'c04', 'c05'], 'b05', [3, 4, 4, 2, 5, 4]]],
 rationale: 'Consequence-first: the first row (look up) is already filling when the hook is spoken. Steps follow MDN order: DNS, HTTP request, packets, assembly. The "200 OK" step and TLS are left out to stay short. h3 says "never", an overclaim, so it is a scored alternative only.',
 learning: 'Name the four steps between tapping a link and seeing the page: DNS lookup, HTTP request, packets, assembly.', dur: 32,
 beats: [
  ['b01', 'hook', 'Tap a link, and nothing loads until your phone knows the server address.', ['c01']],
  ['b02', 'explanation', 'DNS works like an address book. It matches the name you typed to the right server.', ['c01', 'c02']],
  ['b03', 'explanation', 'Then the browser sends an HTTP request, asking the server for a copy of the page.', ['c03']],
  ['b04', 'explanation', 'The server sends the page back as a series of small chunks called packets.', ['c04']],
  ['b05', 'takeaway', 'The browser assembles the packets into a complete page. Look up, ask, receive, assemble.', ['c05']]],
 coverTitle: 'Four steps from tap to page', coverParams: { steps: [D, D, D, D], doneAt: 999 },
 sb: [
  ['b01', 7, { title: 'Step 1: look up', steps: [A(0.2, 3.5), P, P, P], doneAt: 999 }, 'Look up the address', 'first row fills while the others wait', 'bar fills', ['c01']],
  ['b02', 6, { title: 'DNS: the address book', steps: [A(0.2, 2.5), P, P, P], doneAt: 999 }, 'DNS = address book', 'first row replays: name matched to a server', 'bar fills', ['c01', 'c02']],
  ['b03', 6, { title: 'Step 2: ask', steps: [D, A(0.3, 3), P, P], doneAt: 999 }, 'HTTP request', 'row 1 done, second row fills', 'bar fills', ['c03']],
  ['b04', 7, { title: 'Step 3: receive packets', steps: [D, D, A(0.3, 4.5), P], doneAt: 999 }, 'Small chunks: packets', 'third row fills as eight chunks', 'chunks appear one by one', ['c04']],
  ['b05', 7, { title: 'Step 4: assemble', steps: [D, D, D, A(0.3, 2.5)], doneAt: 3, doneText: 'Page ready' }, 'Assemble the page', 'fourth row fills, then Page ready', 'bar fills', ['c05']]],
 review: {
  mechanical: [{ name: 'npm run check (all)', result: 'pass', detail: '27 checks pass' }, { name: 'npm run citations', result: 'pass', detail: '5/5 excerpts verified in MDN How the web works' }],
  lenses: [
   { lens: 'accuracy', verdict: 'pass', findings: [F('f1', 'minor', 'b03', 'The video skips the connection setup (TCP, and TLS for HTTPS) that sits between the lookup and the request; MDN lists only the four steps shown.', 'Description notes that a connection is set up first; link T008 (handshake) as related.')] },
   { lens: 'pedagogy_cold_viewer', verdict: 'pass', findings: [F('f2', 'minor', 'b04', 'Eight chunks on screen are a picture; a real page is far more packets.', 'Description says the chunk count is illustrative.')] },
   { lens: 'hook_retention_payoff', verdict: 'pass', findings: [F('f3', 'minor', 'b02', 'Bars are all about equal length though real steps differ a lot in time.', 'Description says bar lengths are not measured times.')] },
   { lens: 'originality_accessibility', verdict: 'pass', findings: [F('f4', 'minor', 'b01', 'Row labels are 44 px, at the guideline; colour is paired with a text label per row.', 'None needed.')] }]},
 qa: { citations: '5/5 excerpts verified (MDN How the web works)', flashing: 'no flashing; bars fill slowly', hook: 'hook b01 starts the look-up bar; payoff b05 completes the page (c05)', neutral: ['pass', 'single neutral source (MDN)'], notes: 'Existing-explainer-free episode on a new scene (waterfall). Phone check and technical accuracy sign-off pending.' },
 publish: { titles: ['What happens in the seconds after you tap a link?', 'Tap a link: look up, ask, receive, assemble', 'How a web page reaches your phone, in four steps'], descriptions: { youtube: 'You tap a link. Before the page appears, four things happen: the browser looks up the server address with DNS, sends an HTTP request, receives the page as small packets, and assembles it.\n\nBar lengths and the number of chunks are illustrations, not measurements. A connection is also set up between the lookup and the request; see the TCP handshake short for that. Narration is synthetic (text-to-speech).\n\nSource: MDN Web Docs, How the web works.\n\nHop by Bit: networking and telecom, one hop at a time.', instagram: 'Tap a link: look up, ask, receive, assemble. Narration is synthetic.', tiktok: 'What happens after you tap a link? Four steps. Narration is synthetic.' }, hashtags: ['#networking', '#DNS', '#HTTP', '#internet', '#computernetworks', '#shorts'], pinned_comment: 'Source: MDN Web Docs, How the web works. Bar lengths are illustrative. Narration is synthetic. Corrections welcome.', engagement_question: 'Which of the four steps do you think is slowest on a bad connection?', references: ['MDN Web Docs, How the web works. https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/How_the_Web_works'], related_topic_ids: ['T008', 'T012'] },
};
