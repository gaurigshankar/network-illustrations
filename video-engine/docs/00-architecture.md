# Architecture — spreadsheet-driven video pipeline

Status: **proposal v0.1** (foundation phase). Decisions marked ⚠ are unvalidated and need the proof of concept to confirm.

## 1. Repo audit (what we're reusing)

| Asset | Size | Animation | Verdict |
|---|---|---|---|
| `docs/lte-signal-chain.html` | 72 KB | D3 v7 (CDN), `requestAnimationFrame` loop, CSS keyframes | Best POC candidate: linear packet/signal flow |
| `docs/cabinet-interior.html` | 105 KB | D3 v7 (CDN), particle loop with `Math.random()`, zoom transitions | Good for "zoom into hardware" scenes |
| `docs/rru-field-guide.html` | 56 KB | D3 v7 (CDN), rAF, zoom transitions | Good for component reveal / LED diagnosis |
| `docs/lte-site-isometric.html` | 48 KB | Canvas + rAF, d3-zoom | Still tracked in `docs/`; commit 7f507f9 deleted a different copy at the repo root |
| `docs/index.html` | 8 KB | none | Landing page only |

Findings that shape the design:

1. **All are desktop, interactive, hover/click/zoom UIs.** None are 9:16, none are time-driven timelines.
2. **Animation is wall-clock based** (`requestAnimationFrame` deltas, `Math.random()` particle phases). Screen-recording them would give non-reproducible, jittery video.
3. **D3 is loaded from a CDN** (3 different URLs/versions). Rendering must vendor D3 to be offline and reproducible.
4. **Content is telecom/LTE-RAN heavy.** The prompt's pillars are mostly IP networking. The library covers the *LTE & telecom* pillar only; most topics need new scenes.

Implication: reuse the **drawing code and visual language**, not the pages as-is. Extract each diagram's SVG construction into a scene module that can be driven by an explicit time `t`.

## 2. Options considered

| Option | Reuse of HTML | Determinism | Cost | Effort | Verdict |
|---|---|---|---|---|---|
| A. Screen-record the live pages | High | Poor (wall-clock, random) | Free | Low | Reject: jitter, can't sync narration |
| **B. Scene modules driven by `t`, captured frame-by-frame with Playwright, encoded with ffmpeg** | Medium-high (drawing code reused) | **Exact** | Free | Medium | **Recommended** |
| C. Remotion (React) | Low (rewrite as React) | Exact | Free (licence caveat above small-company size) | High | Defer; revisit if B's scene authoring becomes painful |
| D. Generative AI video | None | None | Per-clip $ | Low | Reject: technically inaccurate diagrams, platform "inauthentic content" risk |
| E. Manim / Python | None | Exact | Free | High | Reject: throws away existing D3 work |

### Recommended: B

```
topics.xlsx ──► [1 research] ──► [2 hook] ──► [3 script] ──► [4 storyboard]
                                                        │              │
                                              [5a TTS + word timings]  │
                                                        ▼              ▼
                                        [5b scene render: Playwright seeks t, screenshots @30fps]
                                                        ▼
                                           [6 ffmpeg mux: frames + audio + captions]
                                                        ▼
                                  [7 QA: automated checks + human gate] ──► [8 publish package]
```

Core contract: a scene exposes `window.__scene.seek(tMs)` which renders the exact frame for time `t` with **no hidden state** (seeded RNG, no rAF dependency). The renderer calls `seek` per frame and screenshots. Same inputs ⇒ byte-identical frames.

## 3. Technology choices ⚠

| Concern | Choice | Why / alternative |
|---|---|---|
| Orchestration | Node 24 ESM scripts (already installed) | Same runtime as Playwright; avoids Python venv (python3-venv not installed here) |
| Spreadsheet | `exceljs` | Read/write with dropdowns and formulas; workbook already built |
| Frame capture | Playwright (Chromium) | Deterministic seek-and-screenshot |
| Encode | ffmpeg (H.264, AAC, 1080×1920, 30 fps) | Standard; **not yet installed** |
| Narration | Local neural TTS (Piper or Kokoro) ⚠ | Free; need a quality listening test before committing. Provide a word-timing output for captions |
| Captions | Word timings → burned-in ASS/HTML overlay | Overlay in-scene keeps them pixel-consistent |
| LLM stages | Claude, via prompt templates in `prompts/` | Stage outputs are JSON validated against `schemas/` |

Not yet decided: music (default none; use CC0 only), voice selection, caption font.

## 4. Data flow and contracts

Per-topic working directory: `episodes/<topic_id>-<slug>/`

| Stage | Reads | Writes | Schema |
|---|---|---|---|
| 1 research | topic row | `research.json` (claims, each with source URL + date + confidence) | `schemas/research.schema.json` |
| 2 hook | `research.json` | `hooks.json` (≥5 candidates, scores, selected) | `schemas/hooks.schema.json` |
| 3 script | selected hook, research | `script.json` + `script.md` | `schemas/script.schema.json` |
| 4 storyboard | script | `storyboard.json` (scenes with start/end ms, scene id, params) | `schemas/storyboard.schema.json` |
| 5 render | storyboard, scene modules | `words.json` and a render manifest in the episode folder; `audio.wav`, `frames/`, `video.mp4` under gitignored `renders/<episode>/<run-id>/` | — |
| 6 QA | everything | `qa.json` | `schemas/qa.schema.json` |
| 7 publish | all | `publish.json` | `schemas/publish.schema.json` |

Rules: stages only communicate through these files. Each file carries `schema_version` and `inputs_hash` so stale outputs are detectable. The workbook stores status and the selected hook only; it is not a database of artefacts.

## 5. Directory layout

```
video-engine/
  docs/        strategy, standards, this file
  prompts/     one prompt template per LLM stage
  schemas/     JSON Schemas (stage contracts)
  tools/       node scripts (workbook, later: stage runners)
  scenes/      reusable time-driven scene modules (extracted from ../docs/*.html)
  data/        topics.xlsx
  episodes/    per-topic artefacts (research/script/storyboard/qa/publish; text, committed)
  renders/     frames, wav, mp4 (gitignored)
  analytics/   imported platform metrics (CSV) and experiment log
```

## 6. Human gates (non-negotiable)

Each gate stores an `approved_hash` and resets if the content changes (see plan v0.5 §5.4).
1. Script approved (technical accuracy, author insight present) — `Script approval status`.
2. Storyboard approved after lens review — `Storyboard approval status`.
3. Draft render approved (or folded into gate 4 if a full render is quick) — `Draft-render approval status`.
4. Final video approved before publish — `Video approval status`.
The runner refuses to advance past a gate without its cell set. Full render does not start before gate 3.

## 7. Risks

- **Platform policy on automated/repetitive content** (YouTube "inauthentic content"): mitigated by original scripts, distinct visuals per topic, human review. Needs verification against current YouTube policy during research. ⚠
- **Scene authoring cost**: every new topic needs visuals. Mitigate with a small kit of reusable components (packet, link, node, header-field, timeline, sequence diagram).
- **TTS quality** may cap retention. Fallback: paid TTS on explicit author approval within the $20/month soft ceiling (the author will not narrate; see plan v0.6 §5.3).
- **LTE-heavy asset base** vs IP-networking demand: validate which pillar to lead with in research, don't assume.

## 8. Phases

0. **Foundation** (this): audit, architecture, workbook, agent docs, schemas, prompt templates.
1. **Research & strategy**: sections 3–5, 10 of the starter prompt; backlog of ≥50 topics.
2. **Render spike**: install Playwright + ffmpeg, make one 9:16 scene deterministic end to end with TTS + captions.
3. **Three POC episodes** (candidates: signal chain → "Follow the Packet"-style; RRU LEDs → troubleshooting; cabinet power → failure story).
4. **Automation of stage runners**, QA checks, analytics import.
5. **Publishing & experimentation**, then monetization.

## Scene contract and safe zones (as built, 2026-12-05)
Scene module `scenes/<name>/scene.js` exports `mount(root, params) -> {seek(t), duration}` (t in seconds, `duration` = natural length). It must draw into a 1080x1920 box, be a pure function of `t`, use no CSS animation/timers/unseeded randomness/CDN. The renderer maps each storyboard beat to the window between its first word and the next beat's first word and retimes the scene by `natural/window` (clamped 0.5-2x; a warning is emitted outside that range). **Safe zone:** keep scene content between y=200 and y=1440; captions sit at y~1470-1590 and the platform UI covers the bottom ~330 px.
