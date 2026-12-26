# P0-7a provisional sizing (2026-12-05)

**Provisional.** Inputs are P0-0 candidates plus the P0-1/P0-5 spike measurements. Everything about the author's time and Claude session usage is **unmeasured** and is a placeholder until Wave 0 (P0-7b).

## 1. Scene inventory (launch 9 + buffer 6 = 15 topics)
Primitive demand from `data/topic-candidates.json` (count of topics using it, of 15 / of all 30):
- Build first (keystone): `hop-path` 8/16. Prototyped in `scenes/hop-path/`.
- Then: `packet` 4/7, `state-timeline` 3/6, `sequence-diagram` 3/5, `decision-tree` 2/6, `layer-stack` 2/4, `table-rewrite` 1/4, `component-callout` 2/4, `zoom` 2/4, `fault-toggle` 2/4.
- Singletons for one topic each: 11 further primitives within the 15 (e.g. gauge, led-panel, alarm-chain). Default: build only when its topic is scheduled; do not pre-build.
- Complexity in the 15: 10 M, 5 S, no L. Reuse: 6 high, 2 partial, 7 greenfield.
- Component-kit spec (first cut): each primitive = one `scenes/<name>/scene.js` exporting `mount(root, params) -> {seek(t), duration}`, no CSS animation, no randomness without seed, no CDN, fonts vendored, 1080x1920 safe-area top 200 / bottom 330 px (captions sit at bottom). Plus a shared theme file and a determinism test (frame-hash digest equal over two renders).

## 2. Measured unit costs (spikes, this machine: 8 cores, no GPU)
| Item | Measure | Source |
|---|---|---|
| Frame capture + encode | ~3.3x clip length (8 s clip in ~27 s); 60 s clip ~3.3 min | P0-1 |
| Voice synthesis + alignment | ~0.85x clip length | P0-5 |
| One-beat edit, voice only | ~18-30 s | P0-5 |
| Loudnorm + mux | seconds | P0-5 |
| Disk | frames piped, none stored; MP4 ~1 MB per 45 s with captions | P0-1/5 |
| Models on disk | ~350 MB Kokoro + ~125 MB Chromium + ffmpeg | install |
Per 45 s episode, machine time ≈ 2.5 min render + 0.6 min voice ≈ **3-4 min**, plus re-renders. Render is not the bottleneck.

## 3. Capacity model, separate lines (all placeholders until P0-7b)
| Line | Provisional assumption | Status |
|---|---|---|
| Machine time per episode | 4 min first pass; ~3 re-renders → ~12 min | grounded in spikes, heavy scenes untested |
| New primitive build | 0.5-1.5 days each; first 8 cover 12 of 15 topics (check) | guess |
| Claude session usage per episode | unknown: research + script + storyboard + 4 reviews + fix rounds | **unmeasured; the real constraint** |
| Author minutes per episode | ≥ 4 gates + insight text + listening; guess 45-90 min | **unmeasured** |
| Calendar to the 9-video launch | gated by primitives (~8) and the first golden-path run, not by render | guess |

Rules carried from plan §5.6 still apply: overload rule, no skipped gates, smaller launch if measured costs demand it.

## 4. What this changes
1. The bottleneck is **primitive authoring and author review**, not rendering. Prioritise the hop-path family and a reusable caption/lower-third kit.
2. The "fold draft into final if under ~10 min" rule is satisfied for ≤ 60 s scenes with simple SVG; re-test with the first heavy scene (blur/filters, many nodes).
3. Wave 0 must log Claude usage and author minutes per stage so P0-7b can replace this table.
