# 2D or 3D, and how 3D is made with three.js (2026-12-27)

## Which look a video gets
The content decides, once per video. The studio's storyboard step chooses, writes its reason in the episode's `storyboard.json` (`look`), and shows it in the log.

| Choose 3D when the main idea is | Choose 2D when the main idea is |
|---|---|
| where things stand: towers, phones, cells | the order of messages |
| distance, direction, movement, coverage | protocol layers, addresses, tunnels |
| radio paths and echoes | states, definitions, comparisons |
| real equipment | a list of numbers, or times and frequencies on a chart |

- If both fit, or no 3D scene can show the topic truthfully, the video is 2D.
- One look per video. A 2D video has no 3D picture. A 3D video has a 3D cover, opening and ending, and at most two 2D beats in between.
- The author can fix the look of a topic: `"look": "3d"` or `"look": "2d"` in `data/topic-candidates.json`.
- Finished or published videos are converted only when the author names them.

## What keeps every video on brand
- `config/brand-colors.json` is the only colour list, for 2D and 3D. The studio stops, and the tests fail, if a scene uses any other colour (`tools/lib/brand.mjs`).
- Same title position, banner, captions and phone-safe area in both looks. Same colour for the same item from the first beat to the last.
- Meaning of colours: cyan, violet, pink and teal are signals and parts; gold is the highlight or the question; green is yes; red is a fault or a limit; slate greys are scenery.

## 3D scenes to choose from
| Scene | Use it for | 2D partner |
|---|---|---|
| `cells-3d` | towers, phones, RNC, links, coverage circles, moving phones, one Node B with two cells | `core-map` |
| `stack-3d` | powers that add up; same parameters as the 2D scene | `power-stack` |
| `timeline-3d` | which links are up when; one frame cut into slots | `state-timeline`, `led-panel` |
| `wall-3d` | a signal entering a building: outside wall, indoor depth, two wall materials compared | none |
| `city-3d` | echoes only: one signal, three paths | `echo-paths` |
| `rake-3d` | the RAKE receiver only | `echo-paths` |

The first three take any layout, so a new topic normally needs no new scene. They stop with a plain message when objects cover each other, leave the phone-safe area, or a pulse uses a link that is not there.

## The three.js decision

**Decision (author, 2026-12-27):** 3D videos are made with three.js. Blender stays available for a rare shot that needs realistic objects, glass or smoke.
**Why:** the author saw no major difference. On this PC three.js drew T080 at full size in about 4 minutes; Blender needed about 45 minutes at two-thirds size. An independent Codex review also chose three.js (confidence 80 of 100). Its caution: one video only, and not an equal-quality speed test.

## How it fits
- `scene-lib/three-kit.js`: shapes, lamps, camera moves, shiny floor, labels. `tools/lib/scene-source.mjs` puts three.js (0.188.0, from `node_modules`) and the colours in front of the scene, so nothing comes from the internet.
- All `scenes/*-3d`: used from a storyboard like any other scene, with the same `mount` and `seek(t)`.
- All on-screen wording that can vary is in the storyboard parameters, so the fact-check sees it. Fixed labels are listed in the scene header.
- `browserArgs` turns the graphics chip on only when a storyboard uses a 3D scene. 2D videos are drawn as before.

## Rules
1. Colours only from `config/brand-colors.json`; the kit refuses others. Lamps are white. Scenery is slate grey; bright colours belong to signals and meaning, the same colour per item as in 2D.
2. A picture is a claim: calculate positions, heights and times, and say on screen when something is not to scale or ideal.
3. Important objects are listed in `keys`; the scene stops if one leaves x 90..990, y 400..1300.
4. A scene that fills the screen says `// full-bleed:` in its header. The edge check then leaves out only its seconds.
5. Same picture for the same time, in any order (tested pixel by pixel).

## Known limits
Tiny pixel differences are possible on another computer or graphics driver (not tested). No human telecom expert has checked the 3D pictures.
