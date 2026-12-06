# Stage 3: Script  (prepend `00-common.md`)
Input: selected hook, `research.json`. Output: `script.json` (+ readable `script.md`), gate 1 follows.
<= 60 s spoken: about 2.6 words/s at the frozen voice, so <= ~140 words including pauses (0.35 s between beats). One learning outcome. Beats `b01...`, roles: hook, context, curiosity, explanation, proof, takeaway, optional cta and loop. The first beat is the hook. Each beat lists the claim ids it relies on; explanation/proof beats must cite at least one.
Plain spoken language, jargon introduced progressively, no filler intro. For each jargon term add a `pronunciation` entry (see `spikes/p0-5/lexicon.json`); terms stay in English. If the topic requires an author insight, place it in a beat and quote the author's text verbatim in `author_insight`; if missing, stop and ask the author.
Hypothesis claims need hedged wording ("often", "can", "likely"). Do not invent figures.
