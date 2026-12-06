# External panel review of T008, T005, T004 (2026-12-06)

Source: OpenAI Codex CLI 0.174.0 (its current default model; the model name was not exposed), consult mode, medium reasoning, prompted as a panel of five senior short-form creators. It could not watch the files, so it judged from scripts, on-screen and motion breakdowns and beat timings. Verbatim output below; triage in `docs/13-panel-review-triage.md`.

---

I’ll assess these as short-form executions rather than as textbook explainers, with particular attention to the first-frame promise, beat-level drop-off risk, and how the deterministic template will read across a channel.
These are accurate, but they currently play like animated training slides—not Shorts people choose to finish. The repeated title/subtitle/readout/caption stack plus calm TTS is the biggest problem.

## V1 — TCP three-way handshake

**V1.1 — MUST FIX: First 3 seconds/hook.** “Three messages before any data moves” is abstract and the two empty lifelines offer no immediate consequence. Replace with: **“A connection can look open when it isn’t. TCP uses a third message to catch that.”** Show a server briefly entering ESTABLISHED from a ghost/old SYN, then smash-cut to “How TCP prevents this.”

**V1.2 — SHOULD FIX: Pacing.** Beats 2–5 spend 28 seconds on the conventional sequence before reaching the reason viewers were promised. Compress b02–b05 to 15–17 seconds: SYN, SYN-ACK, ACK at roughly 1.5–2 seconds each. Give the stale-SYN failure case 15+ seconds.

**V1.3 — MUST FIX: Script precision.** “Announcing the sequence numbers it will start from” is imprecise; a SYN carries an initial sequence number. Replace b03 with: **“The client sends SYN: ‘here’s my starting sequence number.’”** Replace b05 with: **“The client confirms the server’s number with ACK. An ACK does not consume a sequence number.”** Avoid implying the third packet can never carry payload; it can.

**V1.4 — MUST FIX: Visual/motion.** Two lifelines are a poor first-frame object: too thin and visually inert on a phone. Make packets oversized, labelled `SYN 100`, `SYN-ACK 500 / ACK 101`, then `ACK 501`; animate the values changing. In b06, freeze the server at the wrong state for ~0.5 seconds before the RST—make the failure legible, not merely visible.

**V1.5 — SHOULD FIX: Payoff/loop.** The conclusion says “why three” but does not land the causal chain sharply. Replace b07 ending with: **“Without that last ACK, the server cannot know the client received its reply. The third message stops an old SYN creating a fake connection.”** End by returning to the opening ghost SYN and overlaying: “Fake connection? Blocked.” That gives a loop back to the premise.

**V1.6 — SHOULD FIX: Captions.** Do not duplicate the narration as dense white lines plus a yellow “readout.” For this video, show only the packet label and one changing question: `Who has confirmed what?` Use 2-line, phrase-by-phrase captions, with `SYN`, `ACK`, and numbers highlighted in packet-matched colours.

**V1.7 — NICE TO HAVE: Packaging.** Title: **Why TCP Needs 3 Messages, Not 2**. Cover: a large red “2?” on the left, a green “3” on the right, and one crossed-out ghost packet. Description: **“The third TCP handshake message proves the client received the server’s reply—so an old SYN cannot open a false connection.”** Pinned comment: **“What do you think breaks if TCP stops after SYN-ACK?”**

## V2 — Tower-top radio unit

**V2.1 — MUST FIX: First 3 seconds/hook.** The question is clear but has no surprising claim. Replace with: **“This cable used to waste part of a cell site’s radio power.”** Start with a bright signal visibly decaying in a long orange coax, then reveal the radio at the top.

**V2.2 — SHOULD FIX: Pacing.** b02 takes 7.6 seconds to establish a ground cabinet and coax. Cut it to 4 seconds. Use the saved time for a split-screen before/after comparison: long coax/weak RF versus fibre/short jumper.

**V2.3 — MUST FIX: Script wording and technical claim.** “A lighter load up the mast” is misleading: moving the radio up adds a substantial unit at tower top; it reduces the cable’s weight/wind load, not necessarily total mast loading. Replace b06 with: **“Putting the radio beside the antenna cuts feeder loss. Fibre replaces the heavy long coax run, reducing cable weight and wind load.”** Replace b05 with: **“The long connection becomes fibre: thin, light, and able to carry multiple radio links, depending on the site design.”** This avoids an over-broad “one fibre replaces many coax cables” claim.

**V2.4 — MUST FIX: Visual/motion.** The vertical tower is an excellent asset, but “pulses travel” is too subtle as the main motion. At b03, make the orange cable physically long and dominant, with a numeric-style loss meter falling from `100%` to `~`; do not invent a precise loss value unless sourced for the stated band/cable length. At b04, have the radio snap upward and the cable collapse into a 10 cm-style jumper. Keep the comparison on screen until the end.

**V2.5 — SHOULD FIX: Payoff/loop.** The “quick replay” reads like a generic recap. Replace it with a two-column final verdict: `Long coax: RF loss` / `Fibre + short jumper: far less loss`. End on the original fading pulse, now stopped by a “moved the radio” transition, which loops to the opening failure.

**V2.6 — SHOULD FIX: Captions.** The orange coax, teal fibre, yellow readout, white captions, and green/red bars risk a colour-soup. Reserve orange for coax and teal for fibre; use one neutral high-contrast caption colour. Ensure the dimming effect does not rely solely on red/green, since colour-blind viewers need the cable labels and meter direction too.

**V2.7 — NICE TO HAVE: Packaging.** Title: **Why Cell-Site Radios Moved Up the Tower**. Cover: huge tower crop, orange coax with a red loss mark, radio beside antenna with a green tick. Description: **“Long coax loses RF signal. Putting the radio near the antenna leaves only a short RF jumper and moves the long run to fibre.”** Pinned comment: **“What else has to reach a tower-top radio besides fibre?”**

## V3 — Radio-unit status lights

**V3.1 — MUST FIX: First 3 seconds/hook.** “Green is good, red is bad” is familiar and low-stakes. Replace with: **“A red LED can tell you less than you think. Touch the wrong thing next and you can make the outage worse.”** Open on red LED → “Do not diagnose from colour alone.”

**V3.2 — MUST FIX: Pacing and scope.** This gives viewers a false impression that LED colours have universal meanings. The learning outcome should be narrowed: LEDs are a triage clue, and the exact meanings are vendor/model/site-profile dependent. Move that caveat into b02, before presenting any interpretation.

**V3.3 — MUST FIX: Script wording.** Replace b03–b04 with: **“LED meanings vary by vendor and model. On many units, steady green means normal operation; flashing green can mean startup or software activity. Red or amber often signals an alarm or warning—but confirm in that unit’s manual and alarm system.”** This is less catchy but materially safer and more credible. Replace b07 with: **“Treat the LED as a clue, not a diagnosis: check the model’s alarm information before touching hardware.”**

**V3.4 — SHOULD FIX: Visual/motion.** A three-LED window for 45 seconds is the most static and least expressive of the three concepts. It needs a real decision path: LED state → `Check alarm system` → `Read alarm code` → `Follow model-specific procedure`. Make each state a full-screen macro panel for 1–2 seconds; include a clear `MODEL-SPECIFIC` tag every time a colour claim is shown.

**V3.5 — MUST FIX: Ending.** “Shade the window with your hand” is an awkward final instruction and potentially site/procedure dependent. Drop it. End with a memorable rule: **“Colour tells you where to look. The alarm code tells you what to do.”** That is the usable payoff and loops directly to the red LED opening.

**V3.6 — SHOULD FIX: Captions/accessibility.** Never communicate states by colour alone. Put large labels beside the lamp: `STEADY`, `FLASHING`, `DARK`, `CHECK ALARM`. Flashing animations should be slow enough to distinguish and should not become strobe-like. Captions should emphasize the caveat, not only the catchy colour phrase.

**V3.7 — NICE TO HAVE: Packaging.** Title: **What Cell-Site LEDs Actually Tell You**. Cover: one red LED, a large `CLUE ≠ DIAGNOSIS`, and a small alarm-code icon. Description: **“Status LEDs are a first clue. Their exact meanings vary by radio model—verify the alarm in the baseband/management system before acting.”** Pinned comment: **“Which vendor’s LED conventions should get a model-specific breakdown first?”**

## Cross-video/channel feedback

**C1 — MUST FIX: Template sameness and monetisation risk.** Fixed TTS, one scene type, identical top title/grey subtitle/yellow readout/white captions, and 6–7 similarly timed beats will look mass-produced after three uploads. YouTube explicitly identifies template-like, generic/repetitive, mass-produced content as inauthentic-content risk; AI tools can support a unique researched narrative, but a generic automated template is specifically a bad signal. [YouTube monetisation policy](https://support.google.com/youtube/answer/1311392)  
Keep a consistent brand, but vary the storytelling grammar: packet simulation, before/after physical comparison, diagnostic decision tree, teardown annotation, failure reconstruction, quiz/reveal.

**C2 — MUST FIX: Establish a real editorial point of view.** “Here is how X works” is not enough to differentiate a faceless channel. Choose a recurring promise such as: **“The invisible reason telecom equipment is installed this way.”** Every Short should contain one surprising operational consequence, one visual proof, and one source-specific note. Put source/model/band assumptions in the description or a pinned comment; do not bury all original research behind generic narration.

**C3 — SHOULD FIX: Voice and sound.** One stock voice at a fixed delivery pattern will cause sameness and fatigue. Keep the voice if necessary, but automate performance variation: 5–10% speed variation by beat, intentional 150–250 ms pauses before reveals, and tighter sentence lengths. Add a restrained sonic system: packet whoosh, soft relay click, error blip, successful lock tone. No continuous generic music bed. It will compete with technical language and make the content feel cheaper.

**C4 — MUST FIX: Pacing norm.** At 41–46 seconds, these must earn every second. The current setup takes 10–12 seconds to get past basic context in two videos. Aim for: consequence by 0.5–1.0s, explanation begun by 3s, first visible transformation by 6s, payoff by 25–32s, then a short proof or loop. Make 25–35 second versions first; extend only where a failure case genuinely needs time.

**C5 — MUST FIX: Retention risks.** The likely drops are: first lifeline/tower/LED static frame; definitions before stakes; long unbroken explanation beats; end recap after the answer is already clear. Every 1.5–2.5 seconds, change one meaningful visual variable: scale, state, comparison, number, camera crop, decision, or consequence—not merely an arrow or pulse.

**C6 — SHOULD FIX: Caption hierarchy.** Four text layers are too much on a small phone: title, subtitle, yellow readout, captions. Drop the grey subtitle entirely. Let the top be a very short episode label, reserve centre screen for the visual proof, and keep captions in the safe zone with a solid/translucent backing only where needed. Do not put essential text in the bottom ~330 px.

**C7 — SHOULD FIX: Covers/titles.** Covers matter most on channel pages, search, and suggested surfaces; make each a single conflict, not a miniature lesson. Titles should state the unexpected result, not the curriculum category. Avoid “Explained” and “Basics” as default packaging.

**C8 — SHOULD FIX: Test method.** Do not test five changes at once. Publish 6–10 deliberately varied pilots: two hook styles, two durations, two visual grammars. Compare viewed-versus-swiped-away, retention at 1s/3s/10s, completion, rewatches, saves, and comments. Retain the winning opening pattern, not merely the winning topic.

**C9 — NICE TO HAVE: Series packaging.** Create two visibly distinct series: `Network Myth, 30 Seconds` for TCP/IP failure cases and `Why It’s Mounted There` for field hardware. Different opening colour accents and visual formats are enough; don’t rebuild the brand every video.

**C10 — MUST FIX: Engagement prompts.** Stop ending solely on a takeaway. Use a question that proves the viewer understood: “Would two messages catch the old-SYN problem?” or “What do you check before a red LED?” Avoid generic “subscribe for more.”

## Prioritised top 10

1. **Replace abstract question hooks with a visible failure/consequence in frame one.** Expected effect: major improvement to swipe-stop and first-3-second retention. Effort: medium.

2. **Cut each video to 25–35 seconds until analytics prove the longer format holds.** Expected effect: higher completion and tighter perceived quality. Effort: medium.

3. **Make the visual prove the claim, rather than decorate narration with pulses/arrows.** Expected effect: major comprehension and rewatch improvement. Effort: high.

4. **Remove the grey subtitle and yellow readout as permanent template layers.** Expected effect: less visual clutter and less “auto-generated deck” appearance. Effort: low.

5. **Vary video grammar across uploads, not merely the diagram subject.** Expected effect: reduces audience fatigue and inauthentic-content risk. Effort: high.

6. **Put the payoff/failure case before or alongside the basic explanation.** Expected effect: prevents mid-video drop before the promised answer. Effort: medium.

7. **Fix V3’s universal LED implication and remove “shade the window with your hand.”** Expected effect: stronger technical credibility and safer field guidance. Effort: low.

8. **Fix V2’s “lighter load up the mast” wording.** Expected effect: avoids a knowledgeable audience rejecting the Short for a misleading simplification. Effort: low.

9. **Add a sparse, repeatable sound system and deliberate TTS timing variation.** Expected effect: makes animation feel authored rather than generated. Effort: medium.

10. **End on a one-sentence operational rule plus an answerable prompt.** Expected effect: better recall, comments, and loop potential. Effort: low.

Drop the universal single-scene-per-video rule. Drop the permanent four-tier text stack. Drop any claim that makes field behaviour sound universal when it is vendor-, configuration-, band-, or procedure-dependent.

tokens used: 69366
