# Plan for architect review — research completion and implementation

Status: **DRAFT FOR REVIEW. Nothing in this plan has been implemented.** Items marked ❓ are decisions or inputs needed from the architect/author. Date: 2026-12-05. Evidence base: `01-research-findings.md`.

## 0. Review asks (read this first)
1. Is the **render approach** (Playwright frame capture of time-seekable scene modules + ffmpeg) acceptable, or does the architect prefer Remotion? (arch doc §2)
2. Is the **lead pillar** decision rule in §3.4 acceptable? (data decides, not our existing assets)
3. **Monetization framing**: given the Shorts 10M-views/90-days statement (effective Feb 1, 2027, unresolved), do we plan Shorts as an *audience-building* channel and put revenue on companion products? ❓ author must check Studio.
4. **Template risk**: is the architect comfortable with the mitigations in §5?
5. Hosting of human gates: spreadsheet cells only, or also a review UI later?

## 1. What is known / unknown

| Area | Known (source quality) | Unknown / blocked |
|---|---|---|
| Platform policy | YouTube inauthentic-content wording read from official page (A) | AI-disclosure rule; pre-2027 Shorts eligibility; Instagram/TikTok policies |
| Career hypothesis | BLS: architects +8%, admins −4% (A, relayed) | Evidence for physical/RF infrastructure resilience |
| Retention science | Info-gap and PACE theory (B, abstracts only) | Effect sizes; any networking-specific retention data |
| Framework attribution | Illusion of Novelty exists (C) | Original source/author |
| Demand | Directional only (C) | **All quantitative demand**; Shorts benchmarks |
| Competitors | Long-form creators named (C) | Shorts-format analysis; subscriber/view facts verified at source |

## 2. Principles for the remaining work
- Collect **first-party** data wherever the search tool can't (Trends, YouTube search, Studio).
- Log every sample in `analytics/` with date, method, and who collected it so analysis is reproducible.
- No conclusion drawn from fewer than the sample sizes below; label as hypothesis otherwise.
- Research outputs follow the existing `research.json` contract where they are per-topic; market research stays in markdown + CSV.

## 3. Remaining research — method and exit criteria

### 3.1 Policy verification (author, ~30 min)
- Check Studio → Earn for the exact Shorts eligibility shown for this account.
- Read YouTube's altered/synthetic-content disclosure page and general YPP thresholds.
- Skim Instagram and TikTok monetization/AI-label policies.
- **Exit:** a one-page `docs/policy-checklist.md` with URLs, dates and the rules we must enforce in QA.

### 3.2 Demand measurement (author-assisted, ~2 h)
For ~40 candidate topics, one per candidate row in a scratch CSV:
- Google Trends: compare in batches of 5 sharing an anchor term; category *Computers & Electronics*; 12 months; worldwide and US/India. Record relative index.
- YouTube search autocomplete + top-result view counts for "<topic> explained" and "<topic> shorts".
- Reddit (r/networking, r/ccna, r/telecom, r/sysadmin): search each topic, record count of threads per year and top-question wording.
- **Exit:** `analytics/demand-sample.csv` with ≥40 topics and ≥3 independent signals each; scores 1–5 for the workbook's demand column derived by a documented formula.

### 3.3 Shorts analysis (author-assisted, ~2 h)
- Sample 20 Shorts across: IP networking (≥8), security-flavoured networking (≥4), telecom/5G (≥4), general "X in 60 seconds" tech (≥4).
- Record: channel, URL, date, views, likes, comments, length, hook type (framework), first-3-second visual, narration style, caption style, on-screen diagram type, loop ending (y/n), CTA.
- **Exit:** `analytics/shorts-sample.csv` plus a short synthesis separating *observed patterns* (≥ 5 videos agree) from *anecdotes*. Not claimed as causal.

### 3.4 Lead-pillar decision rule
Pick the lead pillar by this order: (1) demand index from 3.2, (2) Shorts sample shows room for our format (<~3 comparable visual-explainer channels in the sample), (3) asset reuse cost. Assets alone never decide. Ties go to the pillar with cheaper production. ❓ Architect to confirm or change weights.

### 3.5 Remaining strategy documents (writing only)
- `03-audience-personas.md` (from prompt §2)
- `04-topic-prioritization.md` (scoring method; replaces the provisional workbook weights after 3.2 data)
- `05-framework-library.md` (Illusion of Novelty, curiosity gap, misconception buster, prediction & reveal, failure story, interview challenge, seamless loop; each with when-to-use, anti-patterns, example, evidence tag)
- `06-content-pillars-and-series.md` (pillars, series, learning ladders)
- `07-monetization-phases.md` (phased; trust before revenue; contingent on 3.1)
- `08-experimentation-plan.md` (hypotheses, metrics, sample sizes, stop rules)
- **Backlog:** ≥50 topics into the workbook, each with pillar, series, misconception, assigned framework, candidate scene reuse. Scores filled only after 3.2.

## 4. Implementation plan (not started; proposed order after review)

| Phase | Deliverable | Depends on | Exit criteria |
|---|---|---|---|
| 1 Environment | Install ffmpeg + Playwright Chromium; vendor D3 locally | Architect approval of render approach; `sudo` for ffmpeg ❓ | `ffmpeg -version`, headless screenshot works |
| 2 Render spike | One scene, 9:16, `seek(t)` deterministic, rendered twice with identical frame hashes | Phase 1 | Hash match; 30 fps 1080×1920 mp4 |
| 3 Voice spike | Local TTS comparison (≥2 engines) with word timings | Phase 1 | Author picks a voice after blind listen ❓ |
| 4 Caption sync | Word timings → on-screen captions in-scene | 2, 3 | Caption drift < 1 frame on test script |
| 5 Stage runners | Node CLIs per stage reading the workbook and writing episode files, with JSON Schema validation | Schemas finalized in review | Dry run on sample row, validation passes |
| 6 QA automation | Checks: claim-to-source traceability, WPS pacing, safe zones, loudness, duration cap | 5 | Fails on a seeded bad episode |
| 7 POC episodes ×3 | Full package each, human gates exercised | 2–6, 3.x research | Author approves ≥2 of 3 for publishing |
| 8 Analytics import | Studio CSV → `analytics/` → workbook metrics | First uploads | Round-trip import works |

Candidate POC episodes (from existing assets; to be re-ranked after demand data): `lte-signal-chain` (packet path), `rru-field-guide` (LED diagnosis → troubleshooting story), `cabinet-interior` (power failure story). Weakness: all telecom. ❓ Consider one IP-networking POC with new scenes (e.g. TCP handshake) to test the lead-pillar assumption.

## 5. Risks and mitigations

| Risk | Likelihood / impact | Mitigation |
|---|---|---|
| Inauthentic-content demonetization (template look) | Medium / High | Original script per video; scene variety; vary structure by framework; keep human review log; avoid daily mass output until channel has distinct identity |
| Shorts revenue threshold unreachable | Medium / High | Treat Shorts as funnel; plan companion products (§3.5 doc 07) |
| Telecom niche demand too small | Unknown / High | Lead-pillar rule §3.4; include IP-networking POC |
| Local TTS sounds robotic, hurting retention | Medium / Medium | Voice spike with blind test; fallback author voice |
| Factual error in a technical video | Medium / High (credibility) | Source-per-claim contract; human technical gate; corrections policy in pinned comment |
| Research sample bias (manual, small) | High / Medium | Label as hypotheses; re-run after first 10 uploads using own analytics |
| Cost creep | Low / Medium | Local/free tools only; any recurring cost needs author approval |

## 6. Open questions for author and architect
1. ❓ Which Studio eligibility does the author's account show today?
2. ❓ Author time available for the manual sampling in 3.2/3.3 (~4 h)?
3. ❓ Target publishing cadence for the first 8 weeks (suggest ≤3/week to protect quality; unvalidated)?
4. ❓ Is a narrator persona acceptable? (Recommendation: unnamed voice, no pretend-expert persona.)
5. ❓ Instagram/TikTok in scope from day one, or YouTube-only for the first 10 videos?
6. ❓ Languages: English only?
7. ❓ Who is the human technical reviewer (author, or an external SME)?

## 7. Change control
Feedback from the architect review is recorded under a dated heading below, and this plan is revised before any phase in §4 starts.

### Review log
_(empty — to be filled during architect review)_
