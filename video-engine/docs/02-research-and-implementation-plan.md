# Plan — research completion and implementation (v0.6)

Status: **v0.6, revised after three outside reviews (two Opus rounds and one Codex `gpt-5.6-sol` round) and the author's decisions. Nothing in this plan has been implemented.** Reviews are on PR #2. The review log (§10) records how each point was handled, including points I did not adopt and why. ❓ marks a decision still needed. ⚠ marks a claim not yet verified.

## Author decisions (recorded)
1. **LLM stages run in Claude Code**, interactive or headless, as part of the Claude subscription; no API (author statement). ⚠ Subscription usage limits for headless runs are unverified.
2. **No author voice or face.** Narration is TTS.
3. **New YouTube channel to create: "Hop by Bit".** Author checked: `@hopbybit` does not exist; no known trademark conflict (informal check, no formal search); `hopbits.io/business` exists nearby.
4. **Portfolio 50% lead / 30% bridge / 20% exploration.**
5. **Storyboard-first multi-lens review.** Author re-approved the plan (2026-12-05). v0.6 phases it: a four-review core for the first three episodes, expanding on evidence (§5.5).
6. **Cadence ≥3 videos/week** in steady state, subject to the overload rule in §5.6.
7. **Launch ≈9 videos on day 1, then keep adding.** First-month catalogue target: **30 videos** (author confirmed).
8. **Paid voice only on explicit per-case approval**; **$20/month soft ceiling confirmed** for paid voice and stock audio. Default non-LLM spend $0.
9. **External SME as needed**, asking the author first.
10. **Long-form not yet**; decide after audience response. (**Revisit flagged 2026-12-06:** the 2027 YPP entry thresholds make watch hours, i.e. long-form, the practical route; see `docs/10-analytics-and-experiments.md` section 3.)
11. **Author-insight field and equipment photos as needed** (§6).
12. **Review hours per video unknown**; measured in Wave 0 (§5.6).
13. **Recommendations adopted (2026-12-05):** funnel destination = audience validation plus links to the interactive explainers, with an email waitlist later (§4.9); overload rule (§5.6); smaller-launch rule if measured cost demands it (§5.6); **golden path first, then Wave 0** (§9 item 12).
14. **Monetization is a long-term outcome, not a planning input** (author, 2026-12-05): the author expects YPP to require substantial content and expects thresholds to rise in 2027. The 2027 change is not yet read (§4.1), so "higher limits" is unverified; the plan optimises for audience and content depth first.
15. **P0-0 done:** first 12 and 30-topic candidate list in `03-topic-candidates.md` (rough, judgement-based, awaiting author review).

## 0. Review asks
1. **Render approach:** spike three options on one cabinet beat, then validate the winner on a Canvas beat and a greenfield primitive (§5.3, P0-1).
2. **Sequencing:** accept the restructured critical path: scene inventory → golden path → Wave 0 → measured sizing (§5.6, §8).
3. **Funnel destination** (new): choose where Shorts viewers go (§4.9). Recommendation given.
4. **Capacity commitment and overload rule** (new): §5.6.
5. **Phased review:** four-review core first, expand on evidence (§5.5).
6. **Policy framing:** the content-level test in §6 replaces "TTS equals risk".

## 1. What is known / unknown

| Area | Known (source quality) | Unknown / blocked |
|---|---|---|
| YPP eligibility | **Verified from YouTube's page (A):** 1,000 subscribers plus either 4,000 qualified long-form watch hours (12 months) or 10M qualified Shorts views (90 days) (**superseded, see next sentence**); **for new creators from Feb 1, 2027: 8,000 qualified watch hours (365 d) or 20M qualified Shorts views (90 d), plus 1,000 subscribers (`policy-checklist.md`, grade B)**; Shorts-feed watch hours do not count toward the 4,000; also needs 2-Step Verification, linked AdSense, advanced features; ~1 month review. Page also says updated YPP terms start **Feb 1, 2027** and must be accepted in Studio by **Jan 31, 2027** | What the Feb 2027 terms change (linked page not read); whether the earlier Shorts-page "10M views, Feb 2027" line is an eligibility or revenue rule |
| AI disclosure | **Verified (A):** disclosure required for realistic altered/synthetic content (real person, real event, realistic scene, music as main focus). Not required: non-realistic animation, script/outline/infographic assistance, captions, voice repair, cloning your own voice. Page is explicitly not exhaustive. "Text-to-speech" is not named in either list | Whether generic TTS narration needs a label (not listed; check again before launch) |
| Content policy | Inauthentic-content wording read (A); the test is originality and non-mass-production | Channel-review behaviour in practice |
| Career hypothesis | BLS: architects +8%, admins −4% (**B**: relayed by a fetch agent, not verified against tables) | Telecom installer outlook; physical/RF resilience; non-US data |
| Retention science | Info-gap and PACE theory (B, abstracts only); memory, not watch time | Networking-specific retention data |
| Demand | Directional only (C) | All quantitative demand |
| Technical | Existing pages are monolithic, landscape; mixed SVG, Canvas, CSS, rAF, `setTimeout`, `Math.random` (Codex and our own audit agree) | Porting hours; render minutes; disk use; TTS timing stability; session usage; author minutes |
| Channel | Name chosen; handle free per author; no known trademark | Domain; formal trademark search; `hopbits.io` confusion risk |

## 2. Principles
- Collect first-party data wherever the search tool cannot.
- **Prefer measuring our own results over modelling the market.**
- No conclusion from small samples; label hypotheses.
- **Build the thinnest working path first, then measure, then expand** (brief §14). The plan must not build review infrastructure ahead of a working episode.
- Keep separate estimates for platform engineering, scene construction, per-episode editorial work, author review, and SME time. **Never convert author-review hours into a launch calendar.**
- State the automation boundary honestly (§5.7).

## 3. Sequencing (revised)
The first plan versions had a circular critical path: P0-7 needed an end-to-end episode before the pipeline existed. Corrected order:
1. P0 spikes and decisions (render, voice-with-timings, workbook fix, channel, policy reading, **rough 30-topic candidate list**).
2. **Provisional** scene inventory and capacity model from that list (P0-7a).
3. Minimum "golden path" pipeline (P1 items marked GP).
4. Wave 0: build one episode first, then three brief-compliant POCs, then one greenfield episode.
5. **Measured** sizing and calendar (P0-7b), replacing the provisional one.
6. Remaining P1 items and Waves 1–2, then launch.

## 4. Research and decisions

### 4.1 Policy (resolved now, from public pages)
- **P0-2a is complete** for the public pages: the eligibility paths and disclosure rules are in §1. The 10M-Shorts-views path still requires 1,000 subscribers, so the Studio check is not needed to interpret it.
- **P0-2b DONE 2026-12-05 (`policy-checklist.md`):** the 2027 terms RAISE new-creator thresholds (8,000 h / 20M Shorts views); stock TTS label remains an interpretation (decision: label it); inauthentic-content rules unchanged. TikTok/Meta unverified. Original remaining list: read the page behind the Feb 1, 2027 term update (link on the YPP page); recheck whether generic TTS narration needs a label; TikTok Creator Rewards and Meta payout rules; record in `video-engine/docs/policy-checklist.md` (explicit path; repo-root `docs/` is the published explainer site).
- **Deadline note:** if the channel reaches eligibility after Feb 1, 2027, the updated terms apply; accept them in Studio when prompted.
- **Account readiness (new):** use a Google account with 2-Step Verification, a Brand Account with at least two owners or a recovery path, an AdSense account ready to link, and advanced-features verification (needed for higher upload limits and pinned comments). Phone verification alone may not unlock these (⚠ per reviewer; verify).

### 4.2 Demand measurement (author-assisted, ~6–10 h)
~20 topics × 2 signals (Google Trends with an anchor term; top-result YouTube views with age); Studio Research tab after the channel exists; Reddit for question wording only. Output is a **prior**; real demand comes from published videos. **Exit:** `analytics/demand-sample.csv` with caveats.

### 4.3 Shorts analysis (author-assisted, ~4 h)
20 Shorts (IP ≥8, security ≥4, telecom ≥4, general ≥4), recording each channel's subscribers and 1–2 of its weak Shorts. Saturation is a qualitative note. **Exit:** `analytics/shorts-sample.csv` + synthesis separating patterns (≥5 agree) from anecdotes.

### 4.4 Lead-pillar rule and portfolio
Score pillars **demand × (1 − saturation) × fit** (fit = expertise + asset reuse). Portfolio **50/30/20** applied to:
- the **launch set of 9: 5 lead / 2 bridge / 2 exploration** (corrects the earlier 3/3/3, which was 33/33/33);
- the first 12 published: **6 / 4 / 2**;
- the 30-video catalogue: **15 / 9 / 6**.
Bridge example: "how your phone actually gets data". The lead pillar is chosen by the score; **the first 12 topics are chosen in P0-0 (§8) with scene requirements attached.**

### 4.5 Strategy documents and backlog
Personas, prioritization, framework library, pillars/series, monetization phases, experimentation plan, brand/visual guide (with safe zones), fact-checking standards, render pipeline, QA checklist, publishing workflow, cost model. **Backlog:** ≥50 topics rough-scored on all nine Stage-1 criteria, corrected after §4.2. **Order:** a **rough 30-topic candidate list comes first (P0-0)** because the scene inventory depends on it; the full 50-topic backlog follows (P1-13).

### 4.6 Evidence upgrades
BLS stays B until a human checks the tables; add telecom installers/repairers (US-only note); verify Shorts RPM from real Studio data; locate the original Illusion of Novelty video; soften "defence" wording on template risk in `01-research-findings.md`.

### 4.7 Channel identity
**Name: Hop by Bit** (chosen by the author; alternatives HopWise, One Hop Closer, Hopology, HopTrace). `@hopbyhop` exists, so "Hop by Hop" was dropped. Author checks: `@hopbybit` free; no known trademark. ❓ Still open: domain; a formal trademark search; read `hopbits.io/business` for confusion risk. Fallback: HopWise.

**Positioning:** *Hop by Bit: networks and telecom, one hop at a time. Short visual explainers of how the internet and mobile networks actually work, built from the specs, with the sources on screen.* **Audience promise:** each video follows one concrete thing (a packet, a call, a signal, a failure) through the real path, shows the diagram, names the source. **Differentiators:** sourced claims on screen; original diagrams; one learning outcome; a "where it can break" beat; no hype; the author-insight rule.
**Identity set (P0-6):** wordmark, palette, typography, sting, banner, description, playlists, **About page** stating how videos are made (AI-assisted, synthetic voice, human-reviewed, reviewer role named), links to matching interactive explainers.

### 4.8 First-published-videos measurement
"First 10 videos" means **the first 10 published**. Metrics: viewed-vs-swiped, average % viewed, shares/saves, **only those fields confirmed available (§4.10)**. Under 30 videos, compare descriptively. Planned variation in the first 12: ≥2 formats, 2 lengths (≈25–35 s vs 45–60 s). Treat this as an **originality and engagement audit, not a policy test**: audience metrics cannot predict a later YPP channel review. The first real policy adjudication happens at YPP review or an enforcement event.

### 4.9 Funnel destination (new; ❓ author decision)
"Shorts as a funnel" needs a destination or monetization is never tested. Options: (a) **audience validation only** until 1,000 subscribers; (b) link viewers to the **existing interactive explainers** on the published `docs/` site; (c) email waitlist for interview-prep material; (d) affiliate path. **Recommendation:** (a)+(b) now, with (c) added once ≥3 videos show repeat-view or save signals. No affiliate until trust exists. Long-form stays deferred (decision 10).

### 4.10 Analytics contract (new, before launch)
Define **which YouTube Studio fields exist** (viewed-vs-swiped, average view duration, average % viewed, subscribers gained, shares; do **not** promise saves or replay until verified); **manual export vs API** acquisition; snapshots at **24 h, 7 d and 28 d**; denominators and cohort rules; missing-data policy; decision thresholds for retiring or repeating a format. Stored under `analytics/` with the episode run metadata so results attribute to topic, hook, framework and lens set.

## 5. Design

### 5.1 Workbook (P0-4)
Plain-value permanent Topic IDs assigned by the runner; no reliance on formula values in Node; all nine Stage-1 scoring columns; new columns `Storyboard approval status`, `Draft-render approval status`, `Author insight`; the workbook is an input form and view, episode folders hold state. **Implemented in P0-4.** Verified by tests: IDs survive reordering, deleted IDs are never reused, formulas are rejected, priority is blank under 4 scores. Author action: after adding topics or scores in Excel, close the file and run `npm run workbook:sync`.

### 5.2 Schemas (P1-1, GP)
`inputs_hash` everywhere; beat-ID storyboard (no absolute ms); caption track; claim **source record**: title, publication/version, locator, excerpt, retrieval date, content hash, verification status; pronunciation hints; `cta`/`loop` roles; `author_insight`; `cover`; `missing_module`; `end_ms > start_ms`; `words.json`, render manifest, run metadata (prompt version, model, framework, duration, lenses used); `storyboard-review.json`; gates with `approved_hash`; ajv validation with fixtures.

### 5.3 Render, audio and artifacts
- **Render spike (P0-1):** compare virtual-clock capture, hand-ported `seek(t)` and Remotion on **one representative cabinet beat**; then validate the winner on **one Canvas-dominant beat** (isometric page) and **one greenfield reusable primitive**. Record authoring time, render time, peak disk, memory, failure recovery and edit latency, not only MP4 output. Same-machine hash match with pinned Chromium, vendored fonts and D3; cross-machine SSIM ≥ 0.99.
- **Voice spike (P0-5):** the deliverable is a **complete 45-second sample**: per-beat audio, word timings (engine output or forced alignment, tested here, not later), captions, mux, loudness (≈ −14 LUFS), jargon lexicon (eNodeB, gNB, CPRI, S1-U), and **two revision cycles** to test edit latency. A good-sounding voice without stable timings fails. ≥3 listeners. ⚠ Licence check per engine and voice. Voice is chosen once and frozen before Wave 0.
- **Fallbacks:** paid TTS only on explicit approval from the cheapest source passing the bar (≥2 providers on the same script; price per audio minute; licence terms for commercial use, monetization, voice ownership), within the $20/month soft ceiling. **"Captions-only with music" is removed as an equivalent fallback**: it is a different format that conflicts with the narration requirement and needs separate author approval.
- **Artifact storage:** all frames, audio and temporary video go in `renders/<episode>/<run-id>/` (gitignored); episodes store only text, manifests and hashes. Retention and cleanup policy defined in P1-1 (a minute of 1080×1920 PNG frames can reach gigabytes).
- **Delivery QA:** upload each draft as **unlisted** and check it on two physical phones, because YouTube's transcode can make fine labels and packet animations unreadable.
- ffmpeg via static build or `ffmpeg-static` (no sudo); Playwright `--with-deps` may need system libraries. Music CC0 or licensed only, recorded in a licence log.

### 5.4 Human gates
Hash-bound approvals (`approved_hash` resets on change). Order: (1) script approved (accuracy, author insight); (2) storyboard approved after review; (3) draft render approved; (4) final video approved. **If a full render takes under ~10 minutes, gate 3 is folded into gate 4 and the draft render is skipped** (so "full render waits for gate 3" applies only when a draft render exists). The author owns `major` waivers. Gate lists must match across `00-architecture.md`, `AGENTS.md`, the workbook and `qa.schema.json`.

### 5.5 Storyboard-first production and phased review
**Pipeline per video:** `research → hook → script (gate 1) → storyboard → feasibility pre-check → mechanical checks → review → revise (≤2 rounds) → gate 2 → draft render + narration listen-through → gate 3 → full render → QA → gate 4 → publish package`.

**Storyboard contents:** beat ID, narration, duration estimate, on-screen text, visuals, animation, transition, viewport movement, sfx, caption timing, scene module or `missing_module`, and claim IDs.

**Pre-check (mechanical):** scene modules exist? porting hours? render time? **Mechanical checks (scripts):** safe zones, text size, contrast, words per second, caption coverage, flashing, claim-ID presence, lexicon coverage, structural similarity.

**Phase A: core review for the first three episodes (and always the minimum).** Four mandatory reviews, each a fresh-context pass:
1. **Technical accuracy** (adversarial, fetches the source and quotes the clause).
2. **Pedagogy and cold-viewer comprehension** (reviewer sees only narration and scene text; states the outcome and the misconception corrected; fail on mismatch).
3. **Hook, retention and payoff** (payoff delivered; no fake urgency).
4. **Originality and accessibility** (templated structure, original insight, copyrighted material; colour-only signals, captions).

**Phase B: expand on evidence.** The seven-lens set the author approved is the target: it adds **legibility** as its own judgement lens and **series/terminology consistency** (glossary), and splits accessibility back out. A lens is added only when real defects ("escapes", §below) show a gap, and dropped when it has no unique catches across 10 videos. **Seeded-defect testing is deferred**: run it only if review cost becomes limiting or lenses visibly overlap. Same-model reviewers are not independent, so the human accuracy gate stays and an external SME is consulted for IP and cloud topics as needed.

**Severity and rules:** `blocker` (blocks approval), `major` (fix or justified waiver), `minor`. Precedence: accuracy > honesty > pedagogy > legibility > retention. At most two revise-and-re-review rounds; re-review only lenses that raised findings plus accuracy when narration changes; reviewers never approve.
**Escapes:** defects found at gate 3/4, in unlisted-upload QA, or in viewer comments are logged and traced to the review that should have caught them; that log drives Phase B.
**Output:** `storyboard-review.json` per episode, bound to the reviewed storyboard hash.
**Draft render:** 540×960, 15 fps, real TTS, burned captions; skipped if full render is quick (§5.4). Audio is checked here by listening.
**Throughput:** do not trust any pass-count estimate until P0-7b measures one real episode.

### 5.6 Launch plan, capacity and the overload rule

**Decision:** ≈9 videos on day 1, then ≥3/week; 30-video catalogue as the first-month target.

**Waves (revised):**
| Wave | Videos | Purpose |
|---|---|---|
| GP | 1 episode on one existing asset, full golden path | Prove the path; first measurements |
| 0 | **3 brief-compliant POCs from existing repo explainers** (cabinet, signal chain, RRU or isometric; brief §12 requires existing explainers) **+ 1 greenfield IP episode** (e.g. TCP handshake) | Validate reuse; **measure new-scene cost separately**, since existing-asset porting does not predict most of the catalogue |
| 1 | ~4–5 more, core review, ordinary escapes logged | Retro; expand or prune review |
| 2 | to reach the launch set; show draft renders to 3–5 target viewers | Pre-launch audience signal |
| Launch | ≈9 published: 5 lead / 2 bridge / 2 exploration, every series covered | Human decision |
| Live | ≥3/week from a buffer of ≥6 | Weekly review of results |

Wave 0 videos count toward the launch set if they pass all gates. **Pre-launch scope is conditional:** after P0-7b, if measured cost makes ≈15 pre-launch videos (9 + buffer 6) unrealistic, launch with fewer and a smaller buffer rather than slipping indefinitely. ❓ Author to approve this rule.

**30-video timing (corrected arithmetic):** from a 9-video launch, 21 more videos take **≈4.2 weeks at 5/week or 7 weeks at 3/week**; the earlier "4–5 weeks" held only near 5/week. A buffer of ≥6 is needed to sustain even 3/week while producing.

**Effort model (separate lines; reviewer estimates, unvalidated until P0-7b):**
| Work | Earlier estimate | Codex range |
|---|---|---|
| Three-way render spike + validation | 2–3 d | 5–8 d |
| Voice + alignment + mux spike | 1 d | 3–5 d |
| P1 platform (golden path and the rest) | ~17–22 d | 25–40 d |
| Citation verification | 1 d | 4–8 d, or narrow scope (§5.8) |
| Wave 0 POCs after the golden path | 1–2 w | 2–4 w |
| Reuse-heavy episode, total person-hours | 1.5–2.5 (author only) | 3–6 |
| Greenfield visual episode | not separated | 1–3 person-days |
| 15 pre-launch videos, total | 22–38 author h | 120–240 person-h, excluding platform work |
| Solo path to launch | unstated | ≈8–14 full-time weeks, longer part-time |
The two Opus reviews estimated 45–75 **author** hours for 30 videos; those numbers cover only author review and driving time and understate total effort. **No launch date is set.** P0-7b produces one from measurements.

**Capacity commitment and overload rule (new, ❓ author decision):** the ≥3/week floor is meaningless without an hour budget. Author states a weekly hour budget after Wave 0. **Overload rule:** if the budget or Claude session usage is exhausted, the cadence drops below 3/week and quality gates are never skipped to hit the number.

**Component kit:** specified in P0-7a from the rough 30-topic list. Variety (series, frameworks, formats) is capped by what the kit can deliver at measured cost. Reviewer estimate for 30 varied videos: ≈15–25 modules at 0.5–2 days each (**7.5–50 engineering days alone**), ⚠ widest error bar.

**Burst upload and channel risk (⚠ unverified):** many uploads at once are not known to be penalised; new accounts may hit limits until advanced features are enabled (§4.1). The inauthentic-content review at YPP application looks at the newest videos, so the steady-state stream matters most.

**Bootstrap exit criteria:** launch set and buffer approved at all gates; `qa.json` passed; **batch repetition report** (structural-similarity script: no beat-role sequence repeated more than twice; no framework used for more than a third of the set) clean; unlisted two-phone QA done; channel assets and About page ready; policy checklist complete; analytics contract (§4.10) set up. Launch is a human decision.

### 5.7 Execution model and automation boundary
LLM stages run in Claude Code, interactively or headless (⚠ limits unverified). The brief's "largely automated" goal is only **partly met**: deterministic stages run unattended; LLM stages need an author-initiated session. Mitigation: one **orchestrator command per episode** running up to the next gate (P1-11). Session-usage exhaustion is a tracked risk, measured in P0-7b.

### 5.8 Citation verification scope (narrowed)
RFC HTML first: resolve the URL, find the locator, match the quote, store a content hash. PDFs (including 3GPP), JS-rendered vendor pages, withdrawn or versioned specs and blocked sources become **explicit manual-review cases**, not silent passes. Budget 4–8 days if broadened.

## 6. Policy risk, authenticity and the author-insight rule
- **Reframed (Codex, verified against YouTube pages):** AI-assisted production and faceless formats are allowed; the test is originality and non-mass-production. **TTS itself is not the main risk.** The risks are repetitive educational substance, superficial variation across videos, weak commentary and absent original perspective. We apply a **content-level test** per video: is the substance new, is there a point of view, would two videos in the batch teach the same thing with different pictures?
- **Author-insight field (as needed):** a short author-written insight at gate 1: a field anecdote, a misconception met in practice, an interview trap or a failure case. Required for troubleshooting, failure and interview videos and any video claiming practical lessons; pure fundamentals may state "none" with a reason, and the originality review then tightens.
- **Author equipment photos (as needed)**, no face. Links to the matching interactive explainer; author-written pinned comments and replies; public About page naming the human reviewer role; no AI persona.
- **Disclosure:** non-realistic animation and script assistance do not require a label per YouTube's page; synthetic narration is not named. Be transparent on the About page regardless, and recheck the rule before launch.
- The first 10 published videos are an **originality audit**, not a policy test (§4.8).

## 7. Risks

| Risk | Likelihood / impact | Mitigation |
|---|---|---|
| Scene porting effort exceeds budget | High / High | P0-1 with validation on Canvas and greenfield; kit spec; reconsider Remotion if a scene exceeds ~2 days |
| **Critical-path error: estimates built before measurements** | was High / High | §3 restructure; P0-7a provisional, P0-7b measured |
| Repetitive substance / superficial variation (YPP channel review) | Medium / High | §6 content-level test; originality review always on; author-insight rule |
| **Transcoded video unreadable on phones** (new) | High / High | Unlisted-upload QA on two phones for every draft; text-size floor in mechanical checks |
| **Upload limits / missing advanced features / pinned comments** (new) | Medium / High | §4.1 account readiness before launch |
| **No funnel destination** (new) | High / High | §4.9 decision; (a)+(b) recommended |
| **Account ownership, 2FA, recovery, AdSense readiness** (new) | Medium / High | §4.1 checklist; two owners or documented recovery |
| Session-usage exhaustion | Medium / High | Measure in P0-7b; mechanical checks; delta re-review; overload rule |
| Author hours unsustainable | Medium / High | Hour budget after Wave 0; SME as needed; overload rule |
| **Disk growth, accidental frame commits** (new) | High / Medium | `renders/<episode>/<run-id>/`, gitignored, retention policy |
| **Source access/version drift breaks automated checking** (new) | High / Medium | §5.8 narrow scope, manual cases explicit |
| Free local TTS becomes abandoned or incompatible (re-rated) | Medium / Medium | Pin versions; keep the paid fallback comparison on file |
| Shorts revenue threshold or tiny RPM | Medium / High | Funnel (§4.9); revenue not modelled as a goal |
| Telecom demand too small | Unknown / High | Portfolio with bridge and IP videos; greenfield IP episode in Wave 0 |
| Name confusion (`@hopbyhop`, `hopbits.io`) | Low–Medium / Medium | Domain and formal trademark search; distinct wordmark; fallback HopWise |
| Invented citations | Medium / High | §5.8 checker plus manual cases |
| Copyright on reproduced 3GPP/vendor figures | Low–Medium / Medium | Redraw originals |
| TTS licence | Medium / Medium | Check per voice |
| Chromium/font drift | Medium / Low | Pin versions, vendor fonts |
| Research bias from small samples | High / Medium | Hypotheses only; replace with own data |
| Cost creep | Low–Medium / Medium | $0 default; $20/month soft ceiling; every spend needs approval |

## 8. Implementation plan (not started)

Effort figures are reviewer estimates until P0-7b. GP marks the golden path.

**P0**
| # | Item | Effort | Exit |
|---|---|---|---|
| P0-0 | **Pick the first 12 topics and a rough 30-topic candidate list** (6 lead / 4 bridge / 2 exploration), each with scene requirements. **DONE 2026-12-05:** `03-topic-candidates.md` + `data/topic-candidates.json`; awaiting author review | 0.5 d author + me | List committed; feeds P0-7a |
| P0-1 | Render spike (§5.3): three options on one cabinet beat; validate on Canvas and greenfield. **PARTIAL 2026-12-05:** Playwright virtual-clock capture works and is deterministic for SVG/DOM when CSS animations are off; canvas visually identical (PSNR ~68 dB); ~150 ms/frame. Encode, seek(t) scene and other options still open. See `docs/04-p0-1-render-spike.md` | 5–8 d | Choice made; authoring, render time, disk, memory, recovery, edit latency recorded |
| P0-2b | Read the page behind the Feb 2027 terms; recheck TTS disclosure; TikTok/Meta rules; write `policy-checklist.md` (P0-2a done) | 1 h | Checklist |
| P0-3 | Freeze one voice after P0-5. **DONE 2026-12-05:** Kokoro `af_heart`, speed 1.0, author approved the sound (1 listener; 2 more still advised); `config/voice.json`. Licence per model card: weights Apache-2.0, kokoro-onnx MIT (read via fetch summary, grade B) | 0.5 h author | Voice frozen |
| P0-4 | Workbook fix (§5.1); gitignore for `renders/<episode>/<run-id>/`. **DONE 2026-12-05:** shared schema in `tools/lib/workbook-schema.mjs`, builder imports the 30 candidates, `npm run workbook:sync` assigns permanent plain-value IDs and computes priority, 9 tests pass (`npm test`) | 0.5 d | IDs stable; plain values; new columns |
| P0-5 | Voice spike (§5.3): full 45-second sample with timings, captions, mux, loudness, two revisions. **PARTIAL 2026-12-05:** Kokoro English pipeline built and measured (`docs/05-p0-5-voice-spike.md`); listener test and Indic candidate pending | 3–5 d | Voice chosen; timings stable |
| P0-6 | Create the **Hop by Bit** channel: domain and formal trademark search, account readiness (§4.1), branding, About page | 0.5 d author | Channel and identity ready |
| P0-7a | **DONE 2026-12-05 (`docs/06-provisional-sizing.md`).** **Provisional sizing:** scene inventory from P0-0, component-kit spec, provisional capacity model (separate lines, §5.6) | 1 d | Written provisional model |
| P0-7b | **Measured sizing** after Wave 0: session usage, author minutes, render minutes, disk; calendar; confirm pre-launch scope | 1 d | Measured model; author sets hour budget |

**P1**
| # | Item | Effort |
|---|---|---|
| P1-1 (GP) | Schemas, ajv, fixtures, retention policy (§5.2, §5.3). **DONE 2026-12-05:** 12 schemas, `tools/lib/validate.mjs`, synthetic fixtures, 38 passing tests, `docs/07-artifacts-and-retention.md` | 2 d |
| P1-2 (GP) | Minimum mechanical checks. **DONE 2026-12-05:** `tools/lib/checks.mjs` (29 checks incl. hash chain, claim refs, duration, jargon, gate staleness, template similarity), `npm run check -- <episode dir>`, 55 tests passing | 2 d |
| P1-3 (GP) | Four-review core kit: prompts, precedence, delta re-review. **DONE 2026-12-05:** `prompts/00-common.md`, stage prompts 01-06 revised to the new schemas, `prompts/review/*` (4 lenses), `tools/review-plan.mjs` (delta re-review, round cap), 57 tests | 1–2 d |
| P1-5 (GP) | Per-beat TTS → timeline → captions → loudnorm mux. **DONE 2026-12-05:** `npm run voice -- <episode>` (`tools/voice/synth.py`, cached per beat, schema-valid `words.json`, ASS captions, −14 LUFS) | 3–5 d |
| P1-6 | Draft render (conditional). **Renderer DONE 2026-12-05:** `npm run render -- <episode> <voice-run> [--draft]` (storyboard + words + voice → MP4 + schema-valid manifest, identical frame digest on re-render, ~44 s wall for an 11 s clip). Conditional draft gate stays folded into final while renders are short | 1–2 d |
| P1-7 | Citation checker, RFC-first (§5.8). **DONE 2026-12-06:** `npm run citations -- <ep> [--offline]` (excerpt present in source, hash match, RFC URL auto-derived, cached fetch); T001 passes against the repo explainer | 4–8 d |
| P1-8 | Brand guide, fact-check standards, QA checklist, publishing workflow. **DONE 2026-12-06:** `docs/09-brand-and-standards.md` (palette and font still to be approved by the author) | 2 d |
| P1-9 | Run metadata and analytics contract/import (§4.10). **DONE 2026-12-06:** `run-meta` and `analytics-snapshot` schemas, `tools/analytics-import.mjs`, `docs/10-analytics-and-experiments.md`; Studio column mapping UNVERIFIED until the author supplies one real CSV | 2–3 d |
| P1-10 | Cover image spec and template. **DONE 2026-12-06:** spec in doc 09; renderer writes `cover.png` | 1 d |
| P1-11 | Orchestrator command per episode. **DONE 2026-12-06:** `npm run episode -- status <ep>` (state machine: next step and owner), `AUTHOR_APPROVAL=1 npm run approve -- <ep> <gate>` (hash-bound, author-only); 70 tests | 1–2 d |
| P1-12 | Slimmed demand pass and Shorts sample | ~6–10 h author |
| P1-13 | Strategy docs, ≥50-topic backlog, hook/framework library, experimentation plan. **DONE 2026-12-06 (drafts):** 50 topics (T031-T050 new, scores heuristic, demand blank), docs 09, 10, 11 | 3–4 d |
| P1-14 | **T008 (RFC-sourced, `sequence-diagram`) also drafted.** **GP drafted 2026-12-06, waiting at gate 1 (author insight + approval): `docs/08-golden-path-log.md`.** **Wave 0:** golden-path episode, then 3 POCs from existing assets, then 1 greenfield IP episode | 2–4 w after GP |
| P1-15 | Phase B review expansion decisions from the escapes log (§5.5) | as needed |

**P2:** long-form path and monetization doc after audience response (decision 10); different-family model on the accuracy review; grow the kit as patterns repeat; seeded-defect testing if needed.

**MVP path:** P0-0 → P0-1/4/5/6 → P0-7a → P1-1/2/3/5 golden path → one episode → Wave 0 → P0-7b → remaining P1 → Waves 1–2 → launch. **Any episode's success:** published with 7-day metrics recorded.

## 9. Open questions
1. ✅ LLM execution in Claude Code (⚠ headless limits unverified).
2. ✅ TTS only; ✅ $20/month soft ceiling confirmed.
3. ✅ Name Hop by Bit; handle free (author); no known trademark. ❓ Domain, formal trademark search, `hopbits.io` read.
4. ✅ ≥3/week; ≈9 at launch; 30-video catalogue target; ✅ overload rule adopted. ❓ **Weekly hour budget**, stated by the author after Wave 0 (§5.6).
5. ✅ Funnel destination: audience validation plus links to the interactive explainers; email waitlist later (§4.9).
6. ✅ Pre-launch scope rule adopted: launch smaller if measured cost demands it (§5.6).
7. ✅ Portfolio 50/30/20 (launch 5/2/2; first 12 at 6/4/2).
8. ✅ Review plan approved; phased four-review core first (§5.5). ❓ Author to note any objection to starting with four.
9. ✅ SME as needed; ✅ long-form later; ✅ author insight/photos as needed.
10. ✅ Platforms: YouTube only for the first 10 published; ⚠ TikTok Creator Rewards may need >1 min.
11. ❓ Languages: English only by default.
12. ✅ MVP: golden path first, then Wave 0.

## 10. Review log

### Reviews 1 and 2 (Opus, 2026-12-05)
Handled in v0.5; summary of what stands: porting-effort risk and the three-way spike; weak-video controls and slimmed demand pass; lead-pillar scoring and portfolio; BLS to B; hash-bound approvals; schema and workbook fixes; waves instead of a 30-video day-1 dump; seven-lens set with mechanical checks; author-insight rule; Hop by Bit; stale-text cleanup. The full tables are in the prior versions on the branch.

### Review 3 (Codex `gpt-5.6-sol`, 2026-12-05, high reasoning; verdict "rework")
I accept the sequencing criticism and have restructured; I do not accept that the whole plan needs a ground-up rework, because the restructure fixes the structural faults without discarding the design.
| Codex finding | Decision | Where |
|---|---|---|
| P0-7 circular (needs end-to-end episode before pipeline exists) | **Accepted.** Split into P0-7a provisional and P0-7b measured; golden path between | §3, §8 |
| Kit spec precedes the backlog | **Accepted.** P0-0 rough 30-topic list first | §4.5, P0-0 |
| Capacity model omits platform, scene and editorial work; 22–38 h understated | **Accepted.** Separate estimate lines; Codex ranges shown beside earlier ones; no author-hours-to-calendar conversion | §5.6 |
| Launch 3/3/3 contradicts 50/30/20; 30-video timing arithmetic | **Accepted.** Launch 5/2/2; 4.2 weeks at 5/week or 7 at 3/week | §4.4, §5.6 |
| Wave 0 must use three existing explainers; add a greenfield IP episode | **Accepted** | §5.6 |
| Spike samples too little variance | **Accepted.** Validate on Canvas and greenfield; record disk, memory, recovery, edit latency | §5.3 |
| Audio feasibility deferred; captions-only fallback conflicts | **Accepted.** Full 45-s voice sample with timings; fallback removed | §5.3 |
| Overbuilt review operations before output exists | **Accepted in part.** Four-review core first, expand on evidence, seeded defects deferred. The approved seven-lens set stays as the target | §5.5 |
| Policy items already answerable | **Accepted and verified.** Fetched YouTube pages confirm two eligibility paths and disclosure rules; P0-2a done | §1, §4.1 |
| "First 10 videos test policy" is false | **Accepted.** Renamed originality audit | §4.8, §6 |
| Analytics is a placeholder | **Accepted.** Analytics contract | §4.10, P1-9 |
| Citation checking underestimated; source record fields | **Accepted.** RFC-first, manual cases explicit, richer source record | §5.2, §5.8 |
| Frames stored in two places; gitignore gap | **Accepted.** `renders/<episode>/<run-id>/`; `00-architecture.md` text corrected | §5.3 |
| "Shorts as funnel" has no destination | **Accepted.** Decision ❓ with a recommendation | §4.9 |
| Missing risks: transcode readability, advanced features, account ownership, disk, source drift, TTS dependency | **Accepted** | §7 |
| TTS is not the main YPP risk | **Accepted** (verified) | §6 |
| Contradictions: Q4 cadence, $20 ceiling open, gate 3 folding, architecture voice fallback, README | **Fixed**; architecture and README updated | throughout |
| "Architecture says Node 24; environment is Node 26.8.1" | **Not adopted:** checked in this environment, Node is v24.18.1 | — |
| Five decisions to force | **Adopted** as §9 items 4, 5, 6, 8, 12 and P0-0 | §9 |

### Author decisions, round 4 (2026-12-05)
Handle `@hopbybit` checked, no known trademark; $20/month ceiling confirmed; 30-video target confirmed; the review plan re-approved; review hours measured in Wave 0. Recorded above.

**Not changed:** Node/Playwright/ffmpeg baseline until P0-1 reports; YouTube Shorts primary platform.
