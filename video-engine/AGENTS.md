# Agent instructions — video-engine

Goal: turn a topic in `data/topics.xlsx` into an original, technically accurate 9:16 educational video package, with human approval gates. Read `docs/00-architecture.md` first.

## Ground rules
- **Accuracy over engagement.** Every technical claim in a script needs a source in `research.json` (RFC, 3GPP spec, vendor doc, reputable paper). Unsourced claim → drop it or mark as hypothesis.
- **Hooks must be paid off.** No clickbait, fake urgency, or promises the video doesn't deliver.
- **Never overwrite author input.** Only fill empty cells in the workbook.
- **Never advance past approval gates** (`Script approval status`, `Video approval status` must be `Approved`). Never publish.
- **Distinguish evidence from hypothesis** in all strategy/research docs; cite source + date.
- **Be original.** Extract principles from other creators; don't copy structure, wording, or visuals.
- Stages communicate only via files in `episodes/<id>-<slug>/` validated against `schemas/`.
- Scenes must be deterministic: `seek(t)` only, seeded RNG, no wall-clock, vendored libs (no CDN).
- Keep cost low: prefer local/free tools; flag any recurring cost before adding it.

## Layout
See architecture doc §5. Prompt templates in `prompts/`, one per stage. Existing interactive explainers live in `../docs/` — treat as source material to extract from, don't edit them for video needs.

## Current status
Foundation done. Research round 1 done (`docs/01-research-findings.md`): platform policy, career hypothesis, retention frameworks. Not started: demand data, competitor Shorts analysis, 50-topic backlog, render spike, POCs. Playwright and ffmpeg are **not installed** yet.

## Conventions
- Node ESM (`.mjs`), no TypeScript for now. `npm run workbook:build` regenerates a blank workbook (`--force` discards edits).
- Episode folder name: `T###-kebab-slug`.
- Record non-obvious decisions in `docs/` with date and rationale.
