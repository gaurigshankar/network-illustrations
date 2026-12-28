# 3D scenes with three.js (2026-12-27)

**Decision (author, 2026-12-27):** 3D videos are made with three.js. Blender stays available for a rare shot that needs realistic objects, glass or smoke.
**Why:** the author saw no major difference. On this PC three.js drew T080 at full size in about 4 minutes; Blender needed about 45 minutes at two-thirds size. An independent Codex review also chose three.js (confidence 80 of 100). Its caution: one video only, and not an equal-quality speed test.

## How it fits
- `scene-lib/three-kit.js`: shapes, lamps, camera moves, shiny floor, labels. `tools/lib/scene-source.mjs` puts three.js (0.188.0, from `node_modules`) and the colours in front of the scene, so nothing comes from the internet.
- `scenes/city-3d`, `scenes/rake-3d`: used from a storyboard like any other scene, with the same `mount` and `seek(t)`.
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
