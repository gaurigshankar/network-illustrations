# P0-1 render spike: findings (2026-12-05)

Question: can unmodified-style explainer pages be captured deterministically, frame by frame, with Playwright + ffmpeg?
Setup: Playwright 1.x with headless Chromium 159, `ffmpeg-static` 7.0.2, vendored D3 v7 (CDN request intercepted), 1080x1920 (540x960 @2x), 30 fps, Playwright virtual clock (`page.clock.install` + `pauseAt` + `runFor(1000/30)` per frame), `Math.random` seeded. Code: `spikes/p0-1/`.

## Results
| Test | Result |
|---|---|
| Cabinet page (SVG + d3 + CSS animation + canvas particles + setTimeout sim), 150 frames, run twice | **Deterministic (0/150 frames differ) once CSS animations/transitions are disabled.** With CSS animations left on: not deterministic (compositor clock is not virtualised). Driving them via the Web Animations API: flaky, identical in 1 of 2 runs. |
| LTE isometric page (canvas, `performance.now`, rAF), 90 frames, twice | Hash-different on every frame but **PSNR ~68 dB** between runs: visually identical (sub-level raster noise). Not bit-exact; fine for video, unusable for hash-equality tests. |
| Capture cost | ~140-170 ms per 1080x1920 PNG screenshot, ~220 KB/frame. A 60 s, 30 fps clip = 1800 frames ≈ 4.5-5 min capture before encode. |
| Existing explainers as-is | The cabinet page **throws on load** (`Cannot access 'canvas' before initialization`: `setView('physical')` runs before `const canvas`), so its simulation buttons never wire up in any browser. Spike patched it in memory only. Fix at source when the page becomes a scene module. |

## Conclusions
1. Playwright capture works; virtual clock handles `setTimeout`, rAF and `performance.now`.
2. **Scene rule:** no CSS animations/transitions in scene modules. Everything moves via `seek(t)`. This confirms the architecture decision; reusing pages by screenshotting them live is not enough.
3. Determinism test = per-frame hash for SVG/DOM scenes; PSNR threshold (>60 dB) for canvas scenes.
4. Capture speed makes the "full render under ~10 min folds draft into final" rule hold for ~60 s clips only if capture stays near 150 ms/frame. Untested speedups: JPEG/CDP `Page.captureScreenshot`, 24 fps, or capturing only changed frames.
5. Existing pages also carry non-render debt: CDN d3 (must be vendored), no portrait layout (works at 540x960 but cramped UI chrome is visible), a load error in the cabinet page.

## Pass 2: encode test and a real seek(t) scene (2026-12-05)
Built `scenes/hop-path/scene.js`: `mount(root, params)` returns `{seek(t), duration}`; a pure function of `t` (no timers, CSS animation, randomness, CDN). Renderer `spikes/p0-1/render-scene.mjs` seeks, screenshots, pipes frames to ffmpeg (libx264, yuv420p, crf 20, veryfast), then muxes a test tone (AAC). Scene: 5 nodes, 8 s, 1080x1920.

| Config | Capture ms/frame | Wall time (8 s clip) | MP4 | Determinism |
|---|---|---|---|---|
| PNG 30 fps | 102-106 | 26.7-28 s | 0.22 MB | **Two runs: identical frame-hash digest** |
| JPEG q92 30 fps | 82 | 21.6 s | 0.23 MB | n/a (hash not compared across runs) |
| JPEG 24 fps | 88 | 19 s | 0.22 MB | n/a |

- Output decodes with no errors, correct H.264 + AAC, 1080x1920, 30 fps. Frame sampled by eye looks right (one nit: packet overlaps the "Home router" label).
- A seek(t) scene is bit-deterministic (PNG), unlike the live page captures. Wall time is ~3.3x clip length at PNG/30 fps, so a 60 s clip is about 3.3 min: the "fold draft into final if under ~10 min" rule holds with margin for simple scenes. Heavier scenes (more SVG nodes, blur/filters) are untested.
- JPEG/24 fps saves ~30% for no visible cost on this scene; PNG stays the reference for determinism checks.
- Memory/disk: frames are piped, nothing stored on disk (0 B frame storage). Peak memory and crash-recovery not measured.

## Still open
- Memory/crash recovery, heavy-scene timing, fonts vendored, caption/safe-area layout, Piper/Kokoro audio muxed instead of a test tone (P0-5).
- Remaining spike options from plan §5.3 (e.g. WebCodecs/other renderers) were not compared; Playwright seek is accepted unless a heavy scene breaks the time budget.

## Not done yet (earlier gaps, partly closed above)
- ffmpeg encode of captured frames to MP4 and A/V mux with audio not exercised.
- Font vendoring, safe-area/caption layout, and a real `seek(t)` scene module not prototyped.
- Only two of four existing pages tested.

Decision: **proceed with Playwright seek + ffmpeg** (approach unchanged). Next spike step: encode test + one hand-written `seek(t)` scene (hop-path primitive).
