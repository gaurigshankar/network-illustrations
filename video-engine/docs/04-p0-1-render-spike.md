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

## Not done yet (honest gaps)
- ffmpeg encode of captured frames to MP4 and A/V mux with audio not exercised.
- Font vendoring, safe-area/caption layout, and a real `seek(t)` scene module not prototyped.
- Only two of four existing pages tested.

Decision: **proceed with Playwright seek + ffmpeg** (approach unchanged). Next spike step: encode test + one hand-written `seek(t)` scene (hop-path primitive).
