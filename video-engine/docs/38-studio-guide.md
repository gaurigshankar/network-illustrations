# Studio guide: making a video with one command

Started 2026-12-25, from the accepted proposal in `docs/35`. Uploading and publishing are not part of this tool.

## For the author
Run these in your own terminal, inside `video-engine/`:
1. `npm run studio -- status` shows what is built, uploaded or waiting for you.
   `npm run studio -- plan 3G-06-11 3G-06-12` checks topics before you make them: the brief, the risk, and earlier videos they may repeat. It is free.
2. `npm run studio -- make 3G-02-09` makes a video. Use a series number or a T number; several at once are made one after another.
3. `npm run studio -- review` prints a local web address and a 6-digit code. Watch, read the words and sources, then approve each gate with the code. You can also send a video back with a note; run `make` again and your note is acted on.
4. `npm run studio -- pack` gathers approved videos that are not uploaded yet into a new folder for the uploader.
5. `npm run studio -- sync-uploads` records what the uploader has published.
6. `npm run studio -- reel-links` lists which Instagram Reel to link to which.

If `make` says **NEEDS YOU**, it could not settle something. Add guidance with `npm run studio -- note T064 "your note"`, then run `make` again. If it says **STOPPED**, just run `make` again; finished steps are not repeated or paid for twice.

**PAUSED** means an AI account has used up its allowance; run `make` again after the time shown.

To replace a video you already approved, add `--remake`. The old approval ends once the new version is written, and the live video stays up until you replace it.

## What happens inside
Research (Sonnet), quote check (code), story (Opus), early check of the words against their quotes (Opus), storyboard (Sonnet), preview of still pictures (Sonnet), independent fact-check on the live web (Codex), judging and correction (Opus, up to the limit in `config/studio.json`), voice and render and checks (code), frame review (Sonnet).

The early checks are explained in `docs/42-shift-left.md`.

The storyboard is made before the fact-check, unlike the order in docs/35, because labels and pictures have been wrong before (T063). This way one check covers every word and picture the viewer gets. Any later text change forces a new fact-check (`factcheck_current`).

## Safeguards
- The source tier is decided by code from the web address (`config/source-tiers.json`, and `data/sources/master-sources.json` when present). A fact without a Tier 1 source is dropped. Every quote must be found word for word in its source, including PDFs.
- AI steps run in an empty folder with no access to project files, API keys or the approval flag. Only the research step may run a command, and only `tools/source-text.mjs`.
- An approved episode is not remade without `--remake`. New final approvals are tied to the exact MP4. Approvals made before 2026-12-25 are kept and stay valid, but are not tied to a file.
- The review page is read-only unless started from a real terminal. **Agents must never start it in a simulated terminal, read the code, or submit the form.**

## Files
`tools/studio.mjs` (commands), `tools/studio/` (steps), `prompts/studio/` (instructions for each AI), `config/studio.json` (models, spending caps, round limits), `renders/studio/<id>/` (saved answers and `usage.jsonl` costs; not in git), `episodes/<ep>/factcheck.json` (the lasting record), `data/uploads.json` (what is live).

## Sources
`docs/37-master-source-list.md` explains the 250 trusted sources; `data/sources/master-sources.json` is what the research step reads. ETSI and 3GPP copies count as one source, not two.

## Known limits
- It has no idea-ranking step yet, and does not learn from results yet.
- AI fact-checking lowers the error rate; it does not replace a human telecom expert, above all for videos marked high risk.
- `tools/spec-builder/` remains for old episodes. Its storyboard review was a fixed template that always recorded "pass"; do not treat those old review files as evidence of a real review.

## Redraw only the pictures
`npm run studio -- make T058 --pictures` keeps the checked facts and words of a finished studio episode and redraws the pictures. The fact-check, render and frame review run again, and all gates go back to pending. Add `--remake` if the episode is already approved. Agents: only when the author asks.
