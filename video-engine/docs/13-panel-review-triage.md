# Triage of the external panel review (2026-12-06)

Full feedback: `docs/12-external-panel-review-2026-12-06.md`. Limits: one model, prompted as a panel; it could not watch the videos and has no retention data. Treat everything as a hypothesis until the experiments in `docs/10-analytics-and-experiments.md` say otherwise.

## Applied now (accuracy, low effort; script revisions, gates reset for re-approval)
| Panel point | Change |
|---|---|
| V2.3 "a lighter load up the mast" is misleading (the radio adds weight at the top) | T005 b06 now says less cable weight up the mast, which is what the FOA source supports (c04, c06). |
| V3.2/V3.3 colour meanings are vendor dependent and the caveat comes too late | T004 b02 now says the meanings vary by vendor, before any colour is explained (claim c08). |
| V1.3 a SYN carries one starting sequence number | T008 b03 now says "which sequence number it will start from". |

## Held for the author (structural; each changes approved scripts or the look of every video)
| Panel point | Triage |
|---|---|
| Hooks should open on a consequence (V1.1, V2.1, V3.1) | Agree in principle; test, do not guess. Two cautions: V1.1's picture (server ESTABLISHED after an old SYN) is wrong, RFC 9293 Figure 8 has it in SYN-RECEIVED; V3.1 "make the outage worse" has no source. Candidate hooks to A/B: T008 "A computer can receive a connection request from the past. TCP has a way to say no."; T005 "A long coax cable used to waste a cell site's radio power." (c03). |
| Cut to 25-35 s, answer before the full mechanism (C4, V1.2, V2.2) | Agree for the next episodes; re-cutting existing ones costs a full cycle each. Needs a decision: re-cut T008 first as a pilot. |
| Drop the grey subtitle and yellow readout as permanent layers (C6, V1.6) | Agree they crowd a phone; notes currently carry disclaimers ("Illustrative", "Labels vary"). Proposal: keep one top label, move disclaimers into the pinned comment and a small tag. Changes every storyboard. |
| Vary the visual grammar per upload; series identity (C1, C2, C9) | Agree; matches the YouTube inauthentic-content wording we already read (docs/policy-checklist.md). Next episodes should use a different scene grammar from the last (decision tree, before/after split, teardown). |
| Sound system and light TTS pacing variation (C3) | Voice is frozen. Proposed spike: a few synthesised effects (no licensing) plus 150-250 ms reveal pauses. Needs an A/B before adoption. |
| Closing prompt that tests understanding (C10) | Cheap; folds into the publish package engagement question. |

## Not adopted
- V3.5 drop "shade the window with your hand": that is the author-confirmed insight (own field guide); keep unless the author says otherwise.
- V2.3 second half ("one fibre cable can replace many coax cables" is over-broad): the FOA page says exactly this ("allows one fibre cable ... to replace many coax cables"); the narration already says "can".
- Packet numbers like `SYN 100` on screen: fine as illustrations but not a priority.
