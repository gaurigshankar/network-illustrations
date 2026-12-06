# Plan — research completion and implementation (v0.3)

Status: **REVISED AFTER ARCHITECT REVIEW AND AUTHOR DECISIONS. Nothing in this plan has been implemented.** v0.1 was reviewed on PR #2 (outside Opus reviewer, 2026-12-05); v0.3 adds the author's decisions (§7) and a storyboard-first, multi-lens review stage (§5.5). Changes are listed in the review log (§9); items marked ❓ need a decision, and ⚠ marks claims from the reviewer's general knowledge that still need verification.

## Author decisions (2026-12-05, recorded)
1. **LLM stages run interactively in Claude Code, not via the API.** No API spend; stages are triggered by the author in-session, not by an unattended scheduler.
2. **Author will not narrate (voice or face).** Narration is local TTS; no human on camera.
3. **A new YouTube channel must be created** (does not exist yet).
4. **Use the recommended portfolio split** (50% lead pillar / 30% bridge / 20% exploration).
5. **Every video gets a storyboard first, reviewed through several lenses, before any video creation starts** (§5.5).

## 0. Review asks (revised)
1. **Render approach:** run a spike comparing three options on one scene — (a) virtual-clock capture of a lightly adapted page, (b) hand-ported `seek(t)` module, (c) Remotion — and pick on measured porting hours, not preference. (was: two-way choice)
2. **Lead-pillar rule:** accept the scored-portfolio rule in §4.4 in place of "demand first".
3. **Monetization framing:** Shorts is an audience funnel; revenue planning waits on §4.1 (author's Studio check). Do not decide this ask before then.
4. **Template risk:** accept the revised mitigations in §6. Because the author will not narrate, the strongest mitigation the reviewer named is unavailable; §6 replaces it with other differentiators and flags the residual risk honestly.
5. **Human gates:** spreadsheet cells plus content-hash binding (§5.3), now with a storyboard gate.
6. **Storyboard review stage** (new): approve the lens set, severity rules and round cap in §5.5.

## 1. What is known / unknown (revised)

| Area | Known (source quality) | Unknown / blocked |
|---|---|---|
| Platform policy | YouTube inauthentic-content wording read from official page (A) | AI-disclosure rule; what the "10M Shorts views" line means (see §4.1); Instagram/TikTok/Meta policies and payout rules |
| Career hypothesis | BLS: architects +8%, admins −4% (**B**: relayed by a fetch agent, not verified against tables) | Telecom installer/repairer outlook; evidence for physical/RF resilience; non-US data |
| Retention science | Info-gap and PACE theory (B, abstracts only). These concern memory, not watch time | Effect sizes; networking-specific retention data |
| Framework attribution | Illusion of Novelty exists (C) | Original source/author |
| Demand | Directional only (C) | All quantitative demand; Shorts benchmarks |
| Competitors | Long-form creators named (C) | Shorts-format analysis; verified channel stats |
| **Technical (new)** | Existing pages are monolithic, landscape, mixed animation mechanisms | Hours to port one scene to 9:16; render time per video; TTS quality on telecom jargon; LLM cost; author hours per video; font determinism |

## 2. Principles
- Collect first-party data wherever the search tool cannot.
- Log every sample in `analytics/` with date, method, collector.
- **Prefer measuring our own results over modelling the market.** Desk demand research produces a *prior*; published videos update it (§4.2, §4.7).
- No conclusion from samples below the stated sizes; label as hypothesis.
- Keep the path to a first published video short (minimum viable pipeline, brief §14).

## 3. Sequencing change
v0.1 ran research first and render later. **Revised: P0 spikes run in parallel with a slimmed research pass**, because scene porting effort and policy status are the two facts most likely to change the whole plan. No stage runners or POCs start until the P0 exits are met.

## 4. Remaining research — method and exit criteria

### 4.1 Policy verification (author, ~1 h)
- **The channel does not exist yet**, so there is no Studio view of this account. Create it first (P0-6), then record what Studio → Earn shows for a zero-subscriber channel. Until then the Shorts thresholds below are read from public pages only. ❓ Reviewer's understanding (⚠ unverified) is that "10M Shorts views in 90 days" has been a YPP *eligibility path* alongside 1,000 subscribers, so the Feb 1, 2027 line may be a revenue rule, an eligibility rule, or both. Resolve before Review Ask 3.
- Read: synthetic/altered-content disclosure page; the general YPP eligibility page; TikTok Creator Rewards length/eligibility rules; Meta Reels payout availability by region.
- **Exit:** `video-engine/docs/policy-checklist.md` (explicit path; repo-root `docs/` is the published explainer site) with URLs, dates, and rules the QA stage must enforce.

### 4.2 Demand measurement (author-assisted, ~6–10 h; was 40 topics × 3 signals)
- **~20 candidate topics × 2 signals:** Google Trends (batches of 5 sharing an anchor term, category Computers & Electronics, 12 months) and top-result YouTube views with video age.
- Add YouTube Studio Research/Inspiration tab if the channel exists.
- Reviewer's caveats accepted: Trends is relative so broad terms always beat specific ones; autocomplete has no volume; Reddit counts mostly reflect subreddit size. Reddit is used only for question *wording*, not volume.
- Output is a **prior** for the backlog, not a verdict. The real demand signal is the test batch in §4.7.
- **Exit:** `analytics/demand-sample.csv`, scores documented, caveats stated.

### 4.3 Shorts analysis (author-assisted, ~4 h)
- Sample 20 Shorts across IP networking (≥8), security-flavoured (≥4), telecom/5G (≥4), general tech explainers (≥4).
- **For each channel record subscriber count and also sample 1–2 of its weak Shorts**, so views can be normalised by followers and survivorship bias is visible.
- Record the fields from v0.1 (length, hook type, first-3-s visual, narration, captions, diagram type, loop, CTA).
- The "<~3 comparable channels" saturation test is **dropped as a quantitative rule**; saturation becomes a qualitative note (§4.4).
- **Exit:** `analytics/shorts-sample.csv` + synthesis separating patterns (≥5 videos agree) from anecdotes.

### 4.4 Lead-pillar rule (replaces demand-first ordering)
Score each candidate pillar: **demand × (1 − saturation) × fit**, each 1–5 normalised, where *fit* = author expertise + asset reuse. Rationale: strict demand-first always favours saturated generic IP topics and ignores author credibility, which also supports the policy's "original insight" requirement.

First 12 videos run as a **portfolio**: ~50% lead pillar, ~30% bridge pillar (e.g. "how your phone actually gets data", joining RAN assets to a mass-audience question), ~20% exploration. Own results decide by week 8 (§4.7). **Author adopted this split (2026-12-05).** In 12 videos that is ~6 / ~4 / ~2. The lead pillar itself is still chosen by the score above.

### 4.5 Strategy documents (writing only)
Retained from v0.1: personas, prioritization, framework library, pillars/series, monetization phases, experimentation plan. **Added** (brief §11 items the review found missing):
- visual design / brand guidelines (incl. safe-zone constants)
- research and fact-checking standards
- render pipeline
- QA checklist
- publishing workflow
- cost model (LLM, compute, time per video)

**Backlog:** ≥50 topics with *rough* scores now (all 9 Stage-1 criteria, §5.1), corrected after §4.2 — the backlog is no longer blocked on the weakest research step.

### 4.6 Evidence upgrades
- Downgrade BLS figures to B in all docs until a human checks the tables.
- Add BLS telecommunications equipment installers/repairers; note US-only scope.
- Shorts RPM: ⚠ reviewer says typically very low; verify from real Studio data when available, and do not model ad revenue as a goal.
- Locate original Illusion of Novelty video.

### 4.7 Test batch (new, replaces desk research as the main demand signal)
After spikes: publish **10–15 cheap test Shorts** across the three portfolio buckets, ≥2 formats and 2 lengths (≈25–35 s vs 45–60 s). Collect Viewed-vs-swiped, average % viewed, shares/saves per §8 of the brief. Treat results as exploratory; no causal claims from <30 videos. This depends on at least P0-1 and P0-4 being done.

## 5. Design changes accepted from review

### 5.1 Workbook (to fix in P0)
- **Topic ID** becomes a plain value assigned permanently by the runner (not a row formula), so sort/insert/delete cannot renumber topics or orphan `episodes/T###-slug/`.
- Do not rely on formula cell values in Node (exceljs stores no cached results): the runner computes priority itself and writes plain values; workbook formulas are display only.
- Scoring columns cover all nine Stage-1 criteria: audience relevance, search demand/interest, educational value, novelty, visual potential, interview relevance, shareability, production complexity, monetization potential.
- The workbook is an **input form and view**; episode folders hold real state. Note Excel write-lock and binary-diff issues in the Read-me.

### 5.2 Schemas (P1)
Add or change: `inputs_hash` on every file; beat-ID based storyboard (scenes reference script beat IDs and optional cue words, not absolute ms); caption track; claim `quote` + `locator` (RFC section / 3GPP clause); pronunciation hints in script; `cta`/`loop` beat roles; `cover` in publish; `end_ms > start_ms` and `missing_module` structure; `words.json` and render-manifest schemas; run metadata (prompt version, model, framework, duration) so analytics can attribute results; ajv validation with fixture tests.

### 5.3 Human gates
Approval stored once, bound to a content hash: `approved_hash` per gate, reset automatically when the script/video hash changes. Self-approval of the POCs is not a success metric; see P7.

**Gates, in order (revised):** (1) script approved → (2) **storyboard approved after lens review (§5.5)** → (3) animatic approved → (4) final video approved. Render of the full video does not start before gate 3. Workbook gains a `Storyboard approval status` column alongside script and video approval.

### 5.5 Storyboard-first production with multi-lens review (new)

**Why:** a storyboard is the cheapest place to catch a wrong diagram, a hook that is not paid off, or an unreadable layout. Fixing these after rendering wastes the most expensive step (porting scenes, TTS, frame capture).

**Pipeline order per video (revised):**
`research → hook → script (gate 1) → storyboard draft → lens review → revise → [loop ≤2 rounds] → storyboard approved (gate 2) → animatic → animatic approved (gate 3) → full render → QA → final approval (gate 4) → publish package`

**Storyboard contents** (extends brief Stage 5): per scene — beat ID, narration, duration estimate, on-screen text, visual elements, animation, transition, viewport movement, sfx, caption timing, scene module (or `missing_module` spec), and the **claim IDs each scene depends on**. Reviewers see the storyboard plus script plus `research.json`.

**Review lenses.** Each lens has a fixed checklist and returns findings with a severity. Lenses run as separate, fresh-context review passes in Claude Code (e.g. one subagent per lens, started by the author in-session), so one reviewer's framing does not bias another. This is interactive, not API-automated.

| # | Lens | What it asks | Typical blockers |
|---|---|---|---|
| 1 | **Technical accuracy** | Is every statement and every diagram element correct vs sources (RFC/3GPP/vendor)? Are numbers, names, directions of flow right? Does each scene cite claim IDs? | Wrong protocol step, unsourced number, simplification that becomes false |
| 2 | **Pedagogy / learning outcome** | One learning outcome? Terms introduced progressively? Does the visual teach rather than decorate? Is a beginner not lost, an expert not insulted? | Two ideas in one video, jargon before definition |
| 3 | **Hook and retention** | Is the first 3 s clear and relevant? Are there open loops and pattern interrupts at sensible points? Is the pacing right, with no dead scene longer than a few seconds? | Slow start, no payoff before the end |
| 4 | **Honesty and payoff** | Does the video deliver exactly what the hook promises? No fake urgency, exaggeration or overclaim? | Hook not delivered, misleading framing |
| 5 | **Mobile visual legibility** | Safe zones, text size, contrast, density at 9:16 on a small screen; no element hidden under platform UI | Text under the caption/UI zone, labels too small |
| 6 | **Audio / narration** | Does the script read naturally aloud? Sentence length, jargon pronunciation (lexicon entries), numbers and acronyms spelled for TTS? | Tongue-twisting acronyms, unpronounceable strings |
| 7 | **Originality and platform policy** | Does this scene sequence look templated or repeated from earlier videos? Is there original insight and a clear narrative arc? Any copyrighted figures or music? | Same structure as the last 3 videos, reused vendor diagram |
| 8 | **Production feasibility** | Do the scene modules exist? Estimated porting hours, render time, risky animations? | Needs a module that doesn't exist, effort over budget |
| 9 | **Accessibility** (advisory) | Captions complete, colour not the only signal, no flashing | Colour-only distinction |

**Severity and rules**
- `blocker`: must be fixed; storyboard cannot be approved while any blocker is open.
- `major`: fix or record a justified waiver.
- `minor`/`nit`: advisory.
- Round cap: **two automated revise-and-re-review rounds**, then the author decides. This prevents endless loops and spend.
- Lenses 1 and 4 are always run; the others scale with risk (a telecom-failure story needs 1,2,3,4,5,7; a quick re-cut may skip some). The runner records which lenses were skipped and why.
- A reviewer may not approve; only the author sets the gate. Reviewer output is evidence, not a decision.
- Cross-video check (lens 7) compares against the previous N storyboards so repetition is visible.

**Output:** `episodes/<id>-<slug>/storyboard-review.json` (schema to add in P1-6): lens, findings[] (scene/beat ID, severity, issue, suggested fix, claim IDs), disposition per finding (fixed / waived with reason / open), round number, hash of the reviewed storyboard. Gate 2 stores `approved_hash` = hash of the reviewed storyboard; any later edit invalidates it.

**Animatic (cheap preview, new):** after gate 2, build a low-fidelity animatic: one still frame per scene (rendered from the scene module at a representative `t`), draft TTS audio per beat, burned captions, assembled to the real timeline. Purpose: catch timing, caption and pacing problems before spending full render time. Author watches on a phone. Gate 3 approves it.

**Learning loop:** review findings are tagged and counted per lens. Recurring blocker types update the storyboard prompt (`prompts/04-storyboard.md`) and the lens checklists; this feeds the brief's §9 feedback loop with data from before publication, not only after.

**Cost and interactivity (decision 1):** all review passes run inside the author's Claude Code session, so they use session usage, not API billing. To keep that bounded: review all selected lenses in one batch per round, cap at two rounds, and skip optional lenses for low-risk videos. If session usage becomes the constraint, merge lenses 2+3 and 5+9 first. ❓ Author to say how many videos per week this must sustain.

**Risks of this stage:** reviewers are the same model family as the author and share blind spots, especially for technical accuracy. Lens 1 therefore requires source quotes (not just claim IDs), and the **human technical gate stays**. The lens set is a hypothesis; revisit after the first 10 videos by checking which lenses caught real defects and which found nothing.

### 5.4 Render and audio design
- Determinism claim narrowed: **same-machine** hash match with pinned Chromium, vendored fonts (`document.fonts.ready`) and vendored D3; cross-machine uses SSIM ≥ 0.99.
- Audio: synthesise TTS **per beat**, measure each, compute the timeline, captions from word timings (engine output or forced alignment, fit unchecked); mix bed/ducking; loudness target ≈ −14 LUFS via `loudnorm`.
- ffmpeg: use a static build or `ffmpeg-static` (no sudo); Playwright `--with-deps` may still need system libraries.
- TTS: **author will not narrate (decision 2), so local TTS is the plan.** License check per voice engine and model ⚠ (Piper licence, Kokoro runtime language); jargon pronunciation lexicon; the voice spike picks the best-sounding licensed local voice. Quality on jargon (eNodeB, gNB, CPRI, S1-U) is a go/no-go criterion; if no voice passes, the fallback is a paid TTS (needs author approval as a recurring cost) or captions-only with music.

## 6. Risks (revised)

| Risk | Likelihood / impact | Mitigation |
|---|---|---|
| **Scene porting effort exceeds budget** (new) | High / High | P0-1 spike with recorded hours; keep approach only if a scene ports in <2 days, else reconsider Remotion |
| Inauthentic-content demonetization (**raised: author voice/face unavailable**) | Medium–High / High | The reviewer's strongest mitigation is off the table, so lean on the rest: original per-video insight (specific misconception, failure case, interview trap) not generic definitions; sourced claims shown on screen; original diagrams made for the channel, not stock; structure varied by framework and checked in lens 7; low cadence (≤3/week) so each video is reviewed; no AI persona or fake expert; documented human review log; consistent named channel identity (brand, not persona). Residual risk remains and will be tested early with the first 10 videos |
| Shorts revenue threshold or tiny RPM | Medium / High | Shorts as funnel; companion long-form, premium explainers, interview-prep material |
| Telecom demand too small | Unknown / High | Portfolio (§4.4) with bridge and IP-networking videos |
| TTS robotic or mispronounces jargon | Medium / Medium | Jargon test, lexicon, licensed local voice; paid TTS fallback needs author approval |
| Invented or unverifiable citations (new) | Medium / High | Citation checker: URL resolves and quote matches |
| Author is single point of failure at both gates (new) | High / Medium | Hash-bound approvals; external SME for IP/cloud topics ❓ |
| Copyright on reproduced 3GPP/vendor figures (new) | Low–Medium / Medium | Redraw originals; cite, don't copy |
| TTS voice-model licence (new) | Medium / Medium | Check per voice before use |
| Chromium/font drift changes renders (new) | Medium / Low | Pin versions, vendor fonts |
| Research bias from small manual samples | High / Medium | Weak-video controls, hypotheses only, replace with own data |
| Cost creep incl. LLM API spend (was "low") | Medium / Medium | Cost model (§4.5); decide execution mode (§7 Q1) |

## 7. Open questions
1. ✅ **LLM execution: interactive Claude Code, not API** (decided 2026-12-05).
2. ❓ Budget ceiling per video / per month for any non-LLM cost (paid TTS fallback, stock audio)?
3. ✅ **Author will not narrate** (voice or face); TTS plan (decided).
4. ❓ Author hours per week? ✅ Channel does not exist; **must be created** (P0-6).
5. ❓ Studio eligibility: can only be read after the channel exists (§4.1).
5a. ❓ Videos per week the review stage must sustain (affects session-usage budget in §5.5).
5b. ❓ Channel name, niche positioning statement and brand identity (needed before P0-6).
6. ❓ Cadence for the first 8 weeks (≤3/week suggested, agreed by reviewer, unvalidated).
7. ❓ Instagram/TikTok: **YouTube-only for the first 10 videos**, cross-post later (reviewer recommendation; accepted unless author objects). Note TikTok Creator Rewards may require >1 min ⚠, conflicting with the 60 s cap.
8. ❓ Is long-form in scope? Reviewer suggests 5 Shorts → one ~8-minute compilation as the likely revenue path.
9. ❓ Technical reviewer: author for RAN; external SME for IP/cloud?
10. ❓ Languages: English only?
11. ✅ Portfolio split 50/30/20 adopted (decided).
12. ❓ Approve the lens set, severity rules and two-round cap in §5.5?

## 8. Implementation plan (not started)

**P0 — before any runners or POCs** (reviewer's estimates, unvalidated)
| # | Item | Effort | Exit |
|---|---|---|---|
| P0-1 | Render spike on `cabinet-interior` (portrait layout): virtual clock vs hand-ported `seek(t)` vs Remotion, vendored fonts + D3 | 2–3 d | Porting hours recorded; 30 fps 1080×1920 mp4; same-machine hash match |
| P0-2 | Author policy check and checklist (§4.1) | 1 h | `policy-checklist.md` |
| P0-3 | ~~Decide LLM execution model~~ **Resolved: interactive Claude Code.** Remaining: non-LLM cost ceiling (§7 Q2) | 0.5 h | Q2 answered |
| P0-4 | Workbook fix (§5.1) | 0.5 d | IDs stable under sort/delete; runner reads plain values |
| P0-5 | Voice spike: ≥2 local TTS engines (no author voice), jargon lexicon test, licence check | 1 d | Voice chosen or fallback decided; ❓ more than one listener |
| P0-6 | **Create the YouTube channel** (name, handle, description, branding, positioning statement; new Google/brand account) and record Studio eligibility view | 0.5 d author | Channel exists; `policy-checklist.md` updated with Studio facts |

**P1**
| # | Item | Effort |
|---|---|---|
| P1-6 | Schema revision + ajv + fixtures (§5.2), **plus `storyboard-review.json` schema and gate/approved_hash fields (§5.5)** | 2 d |
| P1-6a | **Storyboard review kit:** lens checklists and prompt templates (one per lens), consolidation step, severity/round rules, cross-video repetition check, animatic spec | 2 d |
| P1-6b | Animatic builder (stills + draft TTS + captions on real timeline) — depends on P0-1, P0-5 | 1–2 d |
| P1-7 | Per-beat TTS → timeline → captions → loudnorm mux | 2–3 d |
| P1-8 | Slimmed demand pass and Shorts sample (§4.2, 4.3) | ~6 h author |
| P1-9 | Portfolio rule adopted (§4.4) | 1 h |
| P1-10 | 3 POCs: two telecom, one bridge/IP (TCP handshake) | 1–2 w |
| P1-11 | Citation checker (URL resolves, quote matches) | 1 d |

**P2**
| # | Item | Effort |
|---|---|---|
| P2-12 | Missing docs (§4.5) | 2 d |
| P2-13 | Analytics import and episode→metrics link | 2 d |
| P2-14 | Long-form compilation path + monetization doc | 1 d |
| P2-15 | Grow the component kit as patterns repeat | ongoing |

**MVP path (brief §14):** P0-1, P0-4, P0-5, P0-6, then P1-6/6a/7 minimal, one manual episode run through the full storyboard-review loop (§5.5), then the §4.7 test batch. (P0-3 is resolved: interactive Claude Code.) The storyboard review applies to every video from the first; the lens set shrinks or grows from evidence after 10 videos. Full automation (P1-11, P2) follows evidence. **Revised Phase-7 success criterion:** episode *published* and 7-day metrics recorded, not author approval.

## 9. Review log

### 2026-12-05 — outside architect review (PR #2)
| Reviewer point | Decision | Where |
|---|---|---|
| Porting effort is the real render risk | **Accepted** | §0, §3, §6, P0-1 |
| Add virtual-clock option; consider Remotion fairly | **Accepted** | §0 Ask 1, P0-1. Not yet tested on these pages ⚠ |
| Demand method can't decide the lead pillar alone | **Accepted**; reduced scope, test batch added | §4.2, §4.7 |
| Cut to ~20 topics × 2 signals; hours 6–10 | **Accepted** | §4.2 |
| Shorts sample needs weak-video controls; drop saturation count | **Accepted** | §4.3 |
| Lead-pillar rule and 50/30/20 portfolio | **Accepted, pending architect confirm of split** | §4.4, Q11 |
| BLS figures should be B | **Accepted**; also corrected in `01-research-findings.md` | §1, §4.6 |
| "10M views" may be eligibility, not revenue | **Noted, unverified**; blocks Ask 3 | §4.1 |
| Author voice as main policy mitigation | **Accepted** as recommendation; author decides | §6, Q3 |
| ffmpeg needs no sudo | **Accepted** (static build) | §5.4 |
| Frame hashes only same-machine; fonts not vendored | **Accepted**; verified fonts unvendored in repo | §5.4 |
| Per-beat TTS, beat-ID storyboard, loudness | **Accepted** | §5.2, §5.4 |
| Topic ID formula, no cached values, 3 of 9 criteria | **Accepted** (verified defects) | §5.1, P0-4 |
| Schema gaps (inputs_hash, quote/locator, metadata, etc.) | **Accepted** | §5.2 |
| Hash-bound approvals | **Accepted** | §5.3 |
| Missing docs from brief §11 and cost model | **Accepted** | §4.5 |
| Backlog shouldn't wait for demand data | **Accepted** | §4.5 |
| P7 self-approval is not a metric | **Accepted** | §8 |
| Reviewer claims on Remotion/Piper/Playwright/TikTok/RPM | **Not adopted as fact**; each tagged ⚠ for verification | §5.4, §7 |
| Fix architecture doc isometric-file note | **Accepted**; corrected in `00-architecture.md` | — |
| Order: spike alongside research | **Accepted** | §3 |

### 2026-12-05 — author decisions
| Decision | Effect on plan |
|---|---|
| LLM stages run in interactive Claude Code, no API | P0-3 resolved; automation is author-triggered; review lenses run as in-session passes with batching and a round cap (§5.5); cost model uses session usage, not API billing |
| Author will not narrate (voice or face) | TTS-only; author-voice mitigation removed; §6 policy risk raised and re-mitigated; voice spike excludes author voice; TTS jargon quality is go/no-go |
| Create a new YouTube channel | New P0-6; Studio eligibility check deferred until channel exists; open questions 5b added |
| Use the recommended portfolio split | 50/30/20 adopted (§4.4) |
| Storyboard first, multi-lens review before video creation; improvise | New §5.5: nine lenses, severity rules, two-round cap, hash-bound gate, **animatic** gate before full render, review findings fed back into prompts; new P1-6a/6b; gates now four (§5.3) |

**Not changed:** the Node/Playwright/ffmpeg baseline stays the working assumption until P0-1 reports; YouTube Shorts remains the primary platform.
