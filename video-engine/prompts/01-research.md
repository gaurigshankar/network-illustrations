# Stage 1: Technical research  (prepend `00-common.md`)
Input: workbook topic row (topic_name plus author fields: author notes, author insight, misconception, outcome). Output: `research.json`.

Primary sources first (RFC/IETF, 3GPP, vendor docs), then reputable engineering writing. For each claim: `id` (c01...), `text`, `kind` (fact / hypothesis / author_experience), and a **source record**: title, type, publication/version, url, **locator** (section or clause), **excerpt copied from the source** (not paraphrased), retrieved date, content_hash of the fetched text. `verification` is `excerpt_checked` only if you re-read the source text and the excerpt is there; never `author_verified` (the author sets that).
Also list: misconceptions, surprising-but-true facts, visual opportunities (map each to a scene primitive from `data/topic-candidates.json` where possible).
Rules: no unsourced fact; mark weak support `low`; do not pad; respect the author's stated misconception and outcome; if the topic needs an author insight (workbook says so), list exactly what to ask the author and stop that part blank.
