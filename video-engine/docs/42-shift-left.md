# Finding problems earlier ("shift left")

Written 2026-12-29 from the saved records of 91 studio videos (`renders/studio/*/usage.jsonl` and `calls/`).

## What the records show
| | Count |
|---|---|
| Frame reviews of a finished render | 331, so about 240 repeat renders |
| Share of AI working time spent after the first render | 45% (8.5 of 18.7 hours) |
| Serious picture problems found after a render | 379. All were storyboard fixes; none needed the voice or video to be seen |
| Serious fact-check findings | 373, of which 81 were in the published text only |

## The order now
1. **Before a batch:** `npm run studio -- plan <topics>`. Free. Shows each brief, its risk and the closest earlier videos, and lists what needs a decision. Agents: run it and show the author before making a batch.
2. **Words, before pictures:** `storycheck` compares every sentence with its literal quote. One correction pass if anything serious is found.
3. **Pictures, before the fact-check, voice and render:** `preview` draws two stills per beat (about 1 second) and asks the same picture reviewer. At most `max_preview_rounds` redraws per storyboard.
4. **Published-text corrections** no longer redraw the pictures when the narration is unchanged.
5. **Unchanged:** the Codex fact-check on the live web, `npm run check`, and the frame review of the real video. The early steps add to these gates and never replace them.

## Tests on old drafts
- Preview: on 7 drafts it found 8 of the 14 serious problems that were originally found after rendering, in about 15 seconds each.
- Word check: on 6 first scripts it found serious points in 3 (T122, T115, T103) that Codex raised later. It cannot find what needs outside knowledge.
- Rejected: a code check for text covered by a shape. It flagged 1 of 214 old pictures, so it was not added.
- Plan: names T121 as a possible repeat of T136. It misses looser overlaps, such as T133 and T129.

## First full run
One trial video (3G-06-11, high risk, made in a throwaway copy, 2026-12-29): 1 render and 1 frame review, passed first time. The old average was 3.6. The word check found 2 serious points, the previews 2, Codex 8 more over 4 checks. About 11 minutes, $2.08 at list price. One video is not proof: compare again after the next 10.

## Still late
- No telecom expert sees a script before it is made. For high-risk topics, showing an expert the claims list first would be the biggest remaining gain in accuracy.
- The author sees a video only when it is finished.
- Results (views, watch time) do not yet influence topic choice.

## How to measure
Compare `frames` calls per video in `usage.jsonl` with the old average of 3.6.
