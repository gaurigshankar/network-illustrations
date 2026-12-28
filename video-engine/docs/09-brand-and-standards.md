# Brand, standards and workflow (P1-8, P1-10) — v1, 2026-12-06
Status: working standards; the author approves the visual identity (P0-6). Evidence rules follow `01-research-findings.md` grades.

## 1. Personas (hypotheses to test, not research)
1. **Early-career network/telecom learner** (India-heavy audience likely, English-first): preparing for CCNA-style roles or a first telecom job; wants one concept per clip, with the real path shown.
2. **Working engineer in an adjacent field** (IT, cloud, support): wants a quick mental model of mobile/telecom or a refresher; values correctness and sources.
3. **Curious general viewer:** "how does my phone actually get data" bridge content; low jargon tolerance.
Prioritisation: topics are ranked by the nine-score priority in the workbook; demand is unknown until the P1-12 demand pass. Rough scores are heuristic until then.

## 2. Brand and visual guide
- **Name/promise:** Hop by Bit: networks and telecom, one hop at a time (plan 4.7). Tone: calm, precise, no hype, no fake personas, no "experts say".
- **Format:** 1080x1920, 30 fps, 30-60 s. **Safe zones:** content y=200-1440; captions 1470-1590; bottom 330 px and top 200 px reserved for platform UI. Left/right margin >= 90 px.
- **Palette:** the full list is `config/brand-colors.json`, and no scene may use another colour (checked). Signals and parts: cyan `#38bdf8`, violet `#a78bfa`, pink `#f472b6`, teal `#2dd4bf`; yes: green `#34d399`. When to use 2D or 3D: `docs/41-three-js-scenes.md`. Main colours: background `#0f172a`; surface `#1e293b`; link idle `#334155`; active `#38bdf8`; highlight `#fbbf24`; alarm `#ef4444`; text `#e2e8f0`, muted `#94a3b8`. Colour never carries meaning alone: pair with label/shape (accessibility lens).
- **Type:** DejaVu Sans now; **vendor a font file before the first public upload** (reproducibility). Body >= 44 px on 1080 wide, on-screen text <= 14 words, captions 64 px bold with 4 px outline.
- **Motion:** one new idea or visual change every 3-5 s; hard cuts are allowed, flashing > 3/s is forbidden; no decorative loops.
- **Every video shows:** one source/reference line on screen at the proof beat; the diagram labels use the same terms as the narration.
- **Audio:** frozen voice (`config/voice.json`), -14 LUFS, true peak <= -1.5 dB; music only CC0 or licensed and logged in `docs/licence-log.md` (none used yet).
- **Identity set to produce (P0-6, author):** wordmark, banner, avatar, About text, playlists per series.

## 3. Cover/thumbnail spec (P1-10)
Shorts covers are auto-picked or uploaded frames. Spec: 1080x1920 `cover.png` from the storyboard `cover` scene (`npm run render` writes it at scene time 2 s), title <= 60 chars in the top 200-700 px band, one focal diagram, no clickbait faces/arrows. Template varies per series (accent colour) but layout stays constant. Checked at 1/4 scale for legibility.

## 4. Fact-check standards
1. Every `fact` claim has a source record: title, publication/version, locator, **excerpt copied from the source**, retrieved date, content hash; `npm run citations` must pass (excerpt really present, hash unchanged).
2. Source preference: RFC/IETF, 3GPP/ETSI, vendor manuals, standards bodies > reputable textbooks/papers > the author's own explainer (grade B; fine for qualitative behaviour, avoid numbers) > blogs (grade C, never alone).
3. Numbers, timers and thresholds need a spec/vendor source; otherwise say "typically/often" and mark `hypothesis`.
4. Illustrative figures on screen are labelled "illustrative".
5. LTE vs 5G terms never mixed without saying so (eNodeB vs gNB, EPC vs 5GC).
6. Accuracy review quotes the clause; the author approves gate 1 for accuracy. Same-model review is not independent, so external SME for IP/cloud topics when needed.
7. Corrections: if an error is found after publishing, pin a comment and replace the video if it is substantive; log it in `qa.escapes`.

## 5. QA checklist (per episode, before gate 4)
Mechanical (`npm run check`): schemas, hash chain, claim references, duration <= 60 s, jargon pronunciation, scene modules, gates. Render: loudness -14 +-1 LUFS, no clipping, captions on screen for all narration, safe zones respected, no flashing, frame digest recorded. **Human:** listen through with sound; watch muted (captions suffice); **unlisted upload and check on two physical phones** (fine labels survive YouTube's transcode); verify every on-screen label vs sources; confirm the author-insight beat is present and is the author's own.

## 6. Publishing workflow
1. Gate 4 approved -> `publish.json` (3 title variants, description with references + link to the matching interactive explainer, hashtags, pinned comment, one engagement question, `synthetic_voice: true`, label per `policy-checklist.md`).
2. Author uploads manually (no automation; policy and account safety). Record the video URL in the workbook (`Published video URLs`).
3. Snapshots at 24 h / 7 d / 28 d via `analytics-import` (see doc 10). 4. Weekly review of results; log escapes and format decisions.
5. Cadence: >= 3/week from a buffer of >= 6; overload rule in plan 5.6 applies.

## 7. Cost model
Default non-LLM spend $0 (local TTS, local render). Optional ceiling $20/month for paid voice or stock audio, per-case author approval. Disk: models ~0.5 GB one-off; kept artifacts a few MB/episode. Claude subscription usage per episode: **unmeasured** (P0-7b). Domain (~$10-15/yr) is the only expected new cash cost (author decision pending).
