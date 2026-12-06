# Analytics contract, experimentation plan and monetisation roadmap (P1-9, P1-13) — v1, 2026-12-06

## 1. Analytics contract
- **Acquisition:** manual CSV export from YouTube Studio (no API, no scraping). `npm run` tool: `node tools/analytics-import.mjs <csv> <topic> <video-id> <24h|7d|28d>` writes `analytics/<topic>/<window>.json` (schema `analytics-snapshot`).
- **Fields we plan to use** (each must be confirmed present in a real export before relying on it): views, viewed-vs-swiped %, average view duration, average % viewed, subscribers gained, shares, likes, comments. Saves and replays are **not** assumed. Missing fields stay absent, never zero.
- **Column mapping** `config/analytics-columns.json` is **unverified** (no real export seen): the author exports one CSV, I fix the mapping and add it as a fixture.
- **Snapshots:** 24 h, 7 d, 28 d after publishing. Cohort = videos published in the same format and duration band; compare descriptively under 30 videos.
- **Attribution:** snapshot -> topic id -> `hooks.json` selected hook, framework, `run-meta` (prompt versions, lenses), storyboard module sequence.

## 2. Experimentation plan
Principles: change one thing per cohort; accept that early data is noise (tiny audiences); decide by pre-registered thresholds, not by feeling.
| Test | Variants | Metric | Decision rule (provisional) |
|---|---|---|---|
| Length | 25-35 s vs 45-60 s | avg % viewed, viewed-vs-swiped | After >= 4 videos per arm, prefer the arm with higher avg % viewed unless views fall > 30% |
| Hook framework | misconception buster / prediction & reveal / open loop / interview challenge | viewed-vs-swiped at 7 d | Retire a framework with the lowest viewed-vs-swiped after >= 3 uses; keep >= 2 frameworks live |
| Format | follow-the-packet vs fault/diagnosis vs interview | shares, subs gained | Repeat the best on its series; keep one exploration slot (20%) |
| Pillar | telecom/RAN (lead) vs bridge vs exploration | views per video, subs gained | At 12 published, confirm or swap the lead pillar |
| Voice/captions | none (frozen) | n/a | Do not vary until >= 20 videos |
Benchmarks quoted online (70-79% "viewed" acceptable) are grade C; set our own baseline from the first 10 published. First 10 = originality and engagement audit, not a policy test (plan 4.8).

## 3. Monetisation roadmap (corrected for the Feb 2027 terms, `policy-checklist.md`)
| Phase | Goal | Gate |
|---|---|---|
| 0 Build (now) | Pipeline, golden path, Wave 0, launch set | Plan P1-14 |
| 1 Audience | 30-video catalogue, >= 3/week; funnel = audience validation + links to the interactive explainers | 1,000 subscribers |
| 2 Reach | Hit **either** 8,000 qualified watch hours/365 d **or** 20M Shorts views/90 d (new-creator thresholds from Feb 1, 2027) | Studio eligibility banner |
| 3 Earn | Accept updated YPP terms; monthly Shorts pool needs 10M qualified Shorts views/90 d | YPP approval |
| Alt revenue | Email waitlist for interview material (after >= 3 videos show repeat/save signals), later affiliate | Trust first |
**Implication:** watch hours need longer videos. Author decision 10 ("long-form not yet") should be revisited once ~20 Shorts exist and show an audience: a 3-5 minute "deep dive" per series built from the same scenes would be the cheapest long-form path. **Do not plan finances around YPP**; treat it as a long-shot outcome (decision 14).

## 4. Review cadence
Weekly: results, escapes, queue health (buffer >= 6), hours spent. Monthly: retire/repeat formats, re-score backlog with real demand, revisit lenses (Phase B rule).
