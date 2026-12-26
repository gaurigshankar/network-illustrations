# Artifacts, hashes and retention (P1-1)

**Episode folder** `episodes/T###-slug/` (committed, text only): `research.json`, `hooks.json`, `script.json`, `storyboard.json`, `words.json`, `storyboard-review.json`, `qa.json`, `publish.json`, `gates.json`, `runs/*.run-meta.json`, `renders/<run-id>/manifest.json` (manifest only).
**Gitignored** `renders/<episode>/<run-id>/`: frames (not stored when piped), `voice.wav`, drafts, `final.mp4`, `captions.ass`.

**Hash chain** (`inputs_hash` = canonical-JSON sha256 of the upstream artifact, `tools/lib/hash.mjs`): research → hooks → script → storyboard → words/render → qa/publish. Changing any upstream file changes every downstream `inputs_hash`, so stale artifacts are detectable mechanically. `gates.json` stores `approved_hash` per gate; edits after approval make the approval stale and it must be re-given.

**Retention:** keep the latest `final` run and the latest approved `draft` run per episode; delete older run folders after the next successful final render or 14 days, whichever is later. Keep `manifest.json` files forever (tiny). Never commit audio/video. Budget: expected ~1-5 MB per episode kept, plus model files (~500 MB one-off).
**Published reference copy:** keep the uploaded MP4 outside git (author's own backup); the manifest hash proves which render was uploaded.
