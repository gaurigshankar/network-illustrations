# Stage 4 — Storyboard
Input: `script.json`, available modules in `scenes/`. Output: `storyboard.json` (1080x1920, 30 fps).

Map each beat to one or more scenes with start/end ms, scene module + params, on-screen text, animation, transition, viewport movement, optional sfx. Visuals must explain, not decorate. Keep text inside mobile safe zones. If no suitable scene module exists, emit a `missing_module` note with a spec instead of inventing parameters.
Timings are provisional until TTS word timings exist; the renderer re-times scenes to narration.
