# Agent playbook and project state (read this after a context clear)

Last updated 2026-12-07. Branch `research/content-strategy`, PR #2. Channel working name "Hop by Bit". Audience: telecom network engineers; the author is not a telecom engineer, so every telecom claim needs sources and an AI expert review, and a human telecom check is still advised before upload.

## 1. Standing rules (never break)
- Never run `npm run approve` unless the author explicitly says to approve a named episode and gate. Command: `AUTHOR_APPROVAL=1 npm run -s approve -- episodes/<dir> <script|storyboard|final_video>`. "Looks good" is not approval. Never publish or upload. Never waive review findings for the author.
- Any script edit resets the hash chain and all gates. Do not re-cut approved episodes without asking.
- Accuracy over engagement. Excerpts must be literal; narration must not go beyond its excerpt; hedge unsourced vendor-variable details.
- Craft: consequence-first hook, 25 to 35 s, vary scene grammar per beat, no clickbait.
- Renders (`renders/`) and `.gstack/` are gitignored: MP4s exist only on the author's machine. Send files with SendUserFile.

## 2. Current state
- Approved by the author (gates script, storyboard, final_video): T002, T004, T005, T006, T007, T008, T009, T012, T022, T023, T024, T026, T031, T032, T033, T034, T035, T038 (18).
- Approved by the author 2026-12-24 (script, storyboard, final_video): 3G chapter 2 T052, T053, T054, T055, T056, T057 (gate hashes cover the script and storyboard; expert check of HSDPA, Iu-CS and Iur wording still pending before upload). See data/series/3g-wcdma.json.
- Approved by the author 2026-12-19 (script, storyboard, final_video): T046 (1/12), T025 (5/12), T050 (11/12), T051 (12a/12), T030 (12b/12). Whole 23-video playlist is now approved; technical_accuracy sign-off and a human telecom check remain author-side.
- Blocked on the author's insight text: T001, T003, T010, T011, T036, T047 and other `author_insight: required` topics.
- Playlist: `data/playlists/telecom-interview-basics.json`, plan in `docs/22`. Article `docs/19`, its Codex review `docs/20`, the five-episode review `docs/21`. Competitor and reel research, and a proposed next-10 list: `docs/23`.
- Author-only tasks: uploads, phone check on two devices, technical_accuracy sign-off, channel creation, insight text, a real Studio CSV.

## 3. Build a telecom episode (the proven loop)
Tooling lives in `tools/spec-builder/` (committed; before 2026-12-07 it sat in a temp folder).
1. Pick a topic in `data/topic-candidates.json` with `author_insight` not `required`. New topics may be appended (keep `JSON.stringify(..., null, 1)` formatting); T051 was added this way.
2. Find sources (Wikipedia, ShareTechnote, MDN, RFC text, vendor pages, the author explainers in `../docs/`). The citation checker works on raw HTML; excerpts must be literal modulo case and whitespace and must not span HTML tags (links, code). No PDFs, no JS single-page apps, no curly quotes. Helpers: copy `tools/spec-builder/specs/t0xx.mjs` as a template; `_mk.mjs` has `ex(ep, claimId)` to reuse an existing claim's excerpt.
3. Write a spec `tools/spec-builder/specs/tNNN.mjs`: claims, 5 hooks (the first is selected), beats, storyboard (`sb`), publish. Per-beat scene override: `params._scene` (`state-timeline`, `hop-path`, `sequence-diagram`, `waterfall`, ...); `params.states` alone also selects state-timeline.
4. `node tools/spec-builder/build.mjs $PWD/tools/spec-builder/specs/tNNN.mjs files` runs the 27+ mechanical checks and the citation check. Typical fixes: `hook_is_short` (hook under 22 words), `jargon_has_pronunciation` (add to `config/lexicon.json`), `template_similarity` (use a different scene sequence than other episodes), `beat_ids_script_words` (stale voice run: just re-render), `author_insight_present`.
5. Codex review of the DRAFT before rendering (see section 4); apply fixes; log in a `docs/NN-telecom-expert-review-*.md` with the verbatim output plus a "Triage (Claude)" table; record the finding as `fixed` in the spec's accuracy findings.
6. `... render` (Kokoro voice + Playwright seek render, about 2 to 3 min), then `... final` (qa.json, publish.json, storyboard review). It stores the run id in `.gstack/tmp/last-<ID>.txt`.
7. View frames (ffmpeg contact sheet) for clipped labels or overlaps. Known: waterfall labels clip over about 9 characters; hop-path counter can overlap the last node label (use `showHop: false`); sequence-diagram supports only two actors, titles about 23 characters or fewer.
8. `npm run check` and the per-episode check must pass (30 checks). Commit and push, send the MP4 to the author, then WAIT for approval.
Running `files` again deletes `episodes/<ep>/manifests/`; restore with `git checkout episodes/<ep>/manifests` if the episode was already rendered.

## 4. Codex telecom review recipe
`codex exec "$(cat prompt.txt)" -C "$PWD" -s read-only -c 'model_reasoning_effort="high"' -o <out.txt> </dev/null` in the background (about 3 to 9 min), then poll for the output file. Codex has no web access: its clause numbers and links are not opened by us. Prompt content: role (principal telecom architect), audience and risk (author is not an engineer), the claims with quoted excerpts, narration, on-screen text, and the ask (per finding: beat, severity, exact quote, why, corrected wording supported by the excerpt; riskiest line per episode). Verify any suggestion against the cited source before applying; reviewers have been wrong before. Keep temp files in `.gstack/tmp`.

## 5. Lessons that cost time
- Wikipedia alone gave a wrong NSA model ("gNB built on an LTE eNB"; truth: EN-DC is an LTE eNB master plus an en-gNB secondary on the EPC) and a wrong "cell = gNB coverage area". Prefer ShareTechnote or vendor pages that cite 3GPP.
- NSA is not always EPC (other NSA options use 5GC); do not infer architecture from a 5G icon; the P-GW is a PDN anchor, not an Ethernet default gateway; GTP-U is applied by the eNB/gNB user plane over S1-U/N3; ping and traceroute are probes, not proof; one sector down is not the site down; fibre/microwave/CPRI terms are deployment-specific.
- Interview-challenge topics usually require author insight; do not invent it. Add a neutral topic instead (T051 was added because T011 is blocked).
- Earlier counts of approved episodes were wrong several times; verify from `episodes/*/gates.json` (`gates.<gate>.status === 'approved'`).

## 6. Playlist and continuity
Existing approved videos carry no on-screen part number; continuity lives in playlist order, titles, pinned comment (the `continuity` field of the manifest) and description. New videos show the part number on screen. Re-cutting approved videos to add a badge resets their gates and needs the author's decision.

## 7. Open items and ideas
- Extend `tools/check-citations.mjs` to read PDFs so 3GPP TS and ITU-T texts (36.300, 36.423, 23.401, 37.340, 23.501, 38.300, G.8300) can be cited verbatim. Offered, not started.
- Optional follow-up topics: GTP-U tunnels, 5G UPF variant, CU/DU split, bearer split options, NSSAI/AMF slice selection (see docs/23 for the proposed next 10).
- Competitor data: no view or subscriber data was gathered (web search cannot). A YouTube Data API key or a Studio export would enable it; see docs/23 and docs/10.

## Side margins and top icons (added 2026-12-22)
Phones taller than 9:16 crop about 50 px off each side of a Short, and the app's top icons cover roughly the first 300 px. `tools/render.mjs` now shrinks any centered scene text that would cross x 90..990 (a deterministic fitter), and scenes must keep other content inside x 90..990. Run `node tools/edge-check.mjs <final.mp4> 70` on every final render (PASS/FAIL, 2 frames a second). On 2026-12-22 the scan of the 23 playlist videos failed 10 (T012, T024, T026, T009, T004, T050, T002, T038, T022, T007); all 10 were re-rendered with unchanged script, storyboard and voice and now pass, and `publish.json` cover_file points at the new renders. Scene fixes: pipe-trip layout, waterfall labels, lan-ask rings clipped (clipPath ids must be unique per mount because several scene instances share one document). Gates still read "approved" because hashes did not change: the author was told to re-watch. Titles still sit at y 250 in most scenes; move them to y >= 300 in new scenes if the app's top icons overlap.

The edge margin is now a mechanical check in `npm run check` (`edge_margin`) and the rules are in AGENTS.md under "Phone-safe layout rules": read them before writing any scene or storyboard.
- 2026-12-25: T058-T060 (3G ch2 batch 3) author-approved: script, storyboard, final_video. Not uploaded; expert check still needed.
- 2026-12-27: 2D or 3D is chosen by content, one look per video, brand colours enforced by code. Rules: docs/41.
- 2026-12-29: T075, T077 and T079-T150 (74 videos) approved by the author: script, storyboard, final_video (author: "I have viewed all videos, can u approve all videos , script etc"). Not uploaded; no telecom expert has checked them (T077 is marked high risk).
