# Common rules for every stage prompt (prepend to each)
- Work only from files in `episodes/<id>-<slug>/` and `scenes/`; write only the one output file named in the stage. Output must validate against `schemas/<name>.schema.json`; run `npm run check -- episodes/<id>-<slug>` before finishing and fix failures you caused.
- `inputs_hash` = `hashJson(upstream artifact)` from `tools/lib/hash.mjs` (canonical JSON sha256). Compute it with the helper, never by hand.
- Never edit author-written fields (`author_insight`, workbook cells). Never set any approval to `approved`. Never publish.
- Evidence vs hypothesis: a claim is `fact` only with a source record (title, type, locator, excerpt copied from the source, retrieved date). Otherwise `hypothesis`, and narration must hedge it.
- Original wording only. Do not copy structure, wording or visuals from other creators.
- Beat IDs `b01`, `b02`... are assigned in the script and never renumbered; later stages reference them.
- Record a `run-meta` file for the stage (`tools/lib/hash.mjs` for inputs_hash; note elapsed time and any author minutes asked).
