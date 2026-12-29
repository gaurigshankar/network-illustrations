# Agent instructions — video-engine

Goal: turn a topic in `data/topics.xlsx` into an original, technically accurate 9:16 educational video package, with human approval gates. Read `docs/00-architecture.md` first.

## Ground rules
- **Accuracy over engagement.** Every technical claim in a script needs a source in `research.json` (RFC, 3GPP spec, vendor doc, reputable paper). Unsourced claim → drop it or mark as hypothesis.
- **Hooks must be paid off.** No clickbait, fake urgency, or promises the video doesn't deliver.
- **Never overwrite author input.** Only fill empty cells in the workbook.
- **Never advance past approval gates** (script, storyboard, draft-render, final video: each `Approved`, hash-bound). Never publish.
- **Storyboard first:** no video creation before the storyboard passes the lens review (see `docs/02-research-and-implementation-plan.md` §5.5).
- **Distinguish evidence from hypothesis** in all strategy/research docs; cite source + date.
- **Be original.** Extract principles from other creators; don't copy structure, wording, or visuals.
- Stages communicate only via files in `episodes/<id>-<slug>/` validated against `schemas/`.
- Scenes must be deterministic: `seek(t)` only, seeded RNG, no wall-clock, vendored libs (no CDN).
- Keep cost low: prefer local/free tools; flag any recurring cost before adding it.

## Layout
See architecture doc §5. Prompt templates in `prompts/`, one per stage. Existing interactive explainers live in `../docs/` — treat as source material to extract from, don't edit them for video needs.

## Current status
Foundation done. Research rounds 1-2 done; plan v0.6 (`docs/02-research-and-implementation-plan.md`) is under review and **nothing is implemented**. P0-0 done: `docs/03-topic-candidates.md`. P0-4 done: workbook fixed. P0-3 voice frozen (`config/voice.json`). P0-7a provisional sizing done (`docs/06-provisional-sizing.md`). P1-1, P1-2, P1-3, P1-5, P1-6 done; golden path T001 drafted, waiting for author gate 1 (docs/08-golden-path-log.md). Channel name: Hop by Bit (handle free per author; formal trademark search and domain open). Playwright, ffmpeg-static and d3 are installed as devDependencies; P0-1 spike partly done (`docs/04-p0-1-render-spike.md`, scene in `scenes/hop-path/`).

## Where things stand (updated 2026-12-07)
Read `docs/24-agent-playbook-and-state.md` first after any context clear: standing rules, approved/pending episode lists, the proven episode build loop (`tools/spec-builder/`), the Codex review recipe and lessons. Interview-basics playlist: `docs/19`-`22`, `data/playlists/telecom-interview-basics.json`. Competitor and reel research with a proposed next-10 list: `docs/23`. 18 episodes are author-approved; T046, T025, T050, T051, T030 await the author's gates.

Series trackers (expert-provided topic lists, not yet generated): `data/series/*.json`, currently `3g-wcdma.json` (6 chapters, all `not_started`). Update a chapter's status only when the files prove it. Decisions (2026-12-23): one playlist per chapter; start with chapter 2; fact-check with web (Claude fetch plus `codex --search`), see the tracker `decisions` block.

## Commands
`npm test` · `npm run check -- <ep>` (mechanical checks) · `npm run citations -- <ep>` · `npm run episode -- status <ep>` (what is next, who owns it) · `npm run voice -- <ep>` · `npm run render -- <ep> <voice-run> [--draft]` · `npm run review:plan -- <review.json>`.
**Agents must never run `npm run approve`** (author-only, needs `AUTHOR_APPROVAL=1`). Always start a session with `npm run episode -- status <ep>`.

## New episodes: use the studio (2026-12-25)
`docs/38-studio-guide.md`. Before making a batch, run `npm run studio -- plan <topics>` and show the author what needs a decision (`docs/42-shift-left.md`). `npm run studio -- status | reel-links [folder] (Instagram next-Reel checklist) | make <T### or 3G-02-09> | note | pack | sync-uploads`. Main claims need a Tier 1 source with a literal quote; PDFs work (`node tools/source-text.mjs <url> "<words>"`). **Agents must never approve through `npm run studio -- review`**: no simulated terminal, no reading the code, no submitting the form. Use `--remake` only when the author asks for that episode. Trusted sources by topic: `docs/37-master-source-list.md`. `tools/spec-builder/` is for old episodes only.

**Illustrated scenes (2026-12-26):** `core-map`, `area-move`, `tunnel-view`, `path-spans` share the drawings in `scene-lib/net-art.js`, which `tools/lib/scene-source.mjs` inlines (always load scenes through it). They throw a plain error for a wrong layout; `tools/lib/scene-check.mjs` draws every picture and reports errors before the fact-check. Changing `scene-lib/` changes every scene that uses it. Guide: `docs/39-illustrated-scenes.md`.

**2D or 3D (2026-12-27):** the content decides, one look per video, rules in `docs/41-three-js-scenes.md`; the studio checks it. All scenes, 2D and 3D, use only `config/brand-colors.json`.
**3D scenes (2026-12-27):** `cells-3d`, `stack-3d`, `timeline-3d`, `wall-3d` (reusable), `city-3d` and `rake-3d` use three.js through `scene-lib/three-kit.js`; colours only from `config/brand-colors.json`. Guide: `docs/41-three-js-scenes.md`.

## Phone-safe layout rules (permanent; learned 2026-12-22 from T012 being cropped on a real phone)
Phones taller than 9:16 crop about 50 px off each side of a Short, and the app's top icons cover about the first 300 px. Every new scene and storyboard must obey:
- **Horizontal:** all scene content inside **x 90..990** of 1080. No box, label, ring, bar or title may touch the side edges. Decorative shapes that grow (rings, glows) must be clipped to x 90..990 and y 200..1440 (give each clipPath a unique id per mount, because several scene instances share one document).
- **Vertical:** scene content in y 200..1440; captions occupy about 1470..1590. Put titles at **y >= 300** in new scenes (older scenes use y 250 and can brush the app's top icons).
- **Text width:** a title is at most about 26 characters at 56 px. Keep on-screen text short. `tools/render.mjs` shrinks centred text that would cross the margins as a safety net; do not rely on it, shorten the text.
- **Enforced:** `npm run check -- <ep>` runs `edge_margin` on the newest final render (`tools/lib/edge-margin.mjs`, 70 px margin, 2 frames a second). It fails the episode if content touches the sides. `SKIP_EDGE=1` skips it while iterating; never skip it for a final. Standalone: `node tools/edge-check.mjs <final.mp4>`.
- Test the look on a tall phone (the author's) before upload; the 16:9 desktop preview hides this class of bug.

## Conventions
- Node ESM (`.mjs`), no TypeScript for now. `npm run workbook:build -- --force` rebuilds the workbook with the candidate topics (discards edits); `npm run workbook:sync` assigns IDs and priority. IDs and priority are plain values, never formulas.
- Episode folder name: `T###-kebab-slug`.
- Record non-obvious decisions in `docs/` with date and rationale.

## Craft rules from the external panel review (apply to every new episode)
See docs/12 and docs/13. Open on the visible consequence in the first frame and pay it off at the end; target 25-35 s; no permanent grey subtitle or yellow readout layers; vary scene grammar per upload; verify any reviewer suggestion against the cited source before applying (a model suggested a wrong TCP state); put vendor-variance caveats before the specifics; keep author-confirmed insights. T008 re-cut is the reference.
