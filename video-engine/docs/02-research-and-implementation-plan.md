# Plan — research completion and implementation (v0.5)

Status: **v0.5, revised after two outside architect reviews and the author's decisions. Nothing in this plan has been implemented.** Reviews are on PR #2 (round 1 and round 2, both by an outside Opus reviewer, 2026-12-05). The review log (§9) records how each point was handled. Items marked ❓ need a decision. ⚠ marks claims that came from a reviewer's general knowledge and still need verification.

## Author decisions (recorded)
1. **LLM stages run interactively in Claude Code, not via the API.** Headless Claude Code (`claude -p`) is acceptable because the author treats it as part of the Claude subscription, not API use (author statement, 2026-12-05). ⚠ Subscription usage limits and terms for headless runs are unverified.
2. **Author will not narrate** (no voice, no face). Narration is TTS.
3. **A new YouTube channel must be created.**
4. **Portfolio split 50% lead pillar / 30% bridge / 20% exploration** (§4.4).
5. **Every video gets a storyboard first, reviewed through several lenses, before video creation** (§5.5). The author approved the principle, severity rules and two-round cap; v0.5 changes the lens set per the second review (§5.5), which needs re-approval (Q12).
6. **Cadence:** at least 3 videos per week in steady state.
7. **Launch: about 9 videos on day 1, then keep adding** (2026-12-05). This replaces "30 videos published on day 1" (§5.6).
8. **Channel name: "Hop by Bit"** (§4.7). Handle and trademark checks still to complete.
9. **Paid voice only on explicit per-case author approval**, from a low-cost source that meets the quality bar (§5.3). Default non-LLM spend is $0.
10. **External technical reviewer (SME):** bring one in as needed, asking the author first.
11. **Long-form video:** not yet; decide after audience response.
12. **Author-insight field and the author's own equipment photos:** used as needed (§6).

## 0. Review asks
1. **Render approach:** spike three options on one scene: (a) virtual-clock capture of a lightly adapted page, (b) hand-ported `seek(t)` module, (c) Remotion. Pick on measured porting hours.
2. **Lead-pillar rule:** accept the scored-portfolio rule in §4.4.
3. **Monetization framing:** Shorts is an audience funnel; revenue planning waits on §4.1.
4. **Template risk:** accept the mitigations in §6, including the author-insight rule, and the residual risk they leave.
5. **Launch design:** accept the waves in §5.6 (learn before scaling, launch with a buffer).
6. **Revised lens set** in §5.5, including mechanical checks and measurement of lens value.

## 1. What is known / unknown

| Area | Known (source quality) | Unknown / blocked |
|---|---|---|
| Platform policy | YouTube inauthentic-content wording read from the official page (A) | Disclosure rule for synthetic voice; what the "10M Shorts views" line means (§4.1); Instagram/TikTok/Meta rules |
| Career hypothesis | BLS: architects +8%, admins −4% (**B**: relayed by a fetch agent, not verified against tables) | Telecom installer/repairer outlook; physical/RF resilience evidence; non-US data |
| Retention science | Info-gap and PACE theory (B, abstracts only); these concern memory, not watch time | Effect sizes; networking-specific retention data |
| Framework attribution | Illusion of Novelty exists (C) | Original source |
| Demand | Directional only (C) | All quantitative demand; Shorts benchmarks |
| Competitors | Long-form creators named (C) | Shorts-format analysis; verified channel stats |
| Technical | Existing pages are monolithic, landscape, with mixed animation mechanisms | Hours to port one scene to 9:16; render minutes per video; TTS quality on jargon; **session usage per video**; **author minutes per video**; font determinism |
| Channel | Name chosen; `@hopbyhop` exists (content unread) | `@hopbybit` handle, domain, trademark (§4.7) |

## 2. Principles
- Collect first-party data wherever the search tool cannot.
- Log every sample in `analytics/` with date, method, collector.
- **Prefer measuring our own results over modelling the market.** Desk research gives a *prior*; published videos update it.
- No conclusion from samples below the stated sizes; label as hypothesis.
- Short path to a first published video (brief §14). **Spend a little, learn, then scale** (§5.6).
- Automation boundary stated honestly: deterministic stages are automated; LLM stages need the author present (§5.5, §5.7).

## 3. Sequencing
P0 spikes run in parallel with a slimmed research pass, because scene porting effort and policy status are the two facts most likely to change the plan. No stage runners or POCs start until the P0 exits are met. Public-policy reading (P0-2a) does not wait for the channel.

## 4. Remaining research

### 4.1 Policy verification (author, ~1 h)
- **Now (P0-2a):** read YouTube's synthetic/altered-content disclosure page, the general YPP eligibility page, TikTok Creator Rewards length/eligibility rules, and Meta Reels payout availability by region. The public YPP and Shorts pages can be read without a channel.
- **After the channel exists (P0-2b):** record what Studio → Earn shows for a zero-subscriber channel. ❓ ⚠ Reviewer's understanding is that "10M Shorts views in 90 days" has been a YPP *eligibility path* alongside 1,000 subscribers, so the Feb 1, 2027 line may be a revenue rule, an eligibility rule, or both. Resolve before Review Ask 3.
- **Exit:** `video-engine/docs/policy-checklist.md` (explicit path; repo-root `docs/` is the published explainer site) with URLs, dates and rules the QA stage must enforce.

### 4.2 Demand measurement (author-assisted, ~6–10 h)
- ~20 candidate topics × 2 signals: Google Trends (batches of 5 with an anchor term, Computers & Electronics, 12 months) and top-result YouTube views with video age.
- Add YouTube Studio Research/Inspiration once the channel exists.
- Caveats accepted: Trends is relative, autocomplete has no volume, Reddit counts mostly reflect subreddit size (Reddit used for question *wording* only).
- Output is a **prior** for the backlog. The real demand signal comes from the first published videos (§4.8).
- **Exit:** `analytics/demand-sample.csv`, scoring documented, caveats stated.

### 4.3 Shorts analysis (author-assisted, ~4 h)
- 20 Shorts: IP networking (≥8), security-flavoured (≥4), telecom/5G (≥4), general tech explainers (≥4).
- Per channel record subscriber count and sample 1–2 of its **weak** Shorts, to normalise views and expose survivorship bias.
- Fields: length, hook type, first-3-s visual, narration, captions, diagram type, loop, CTA.
- Saturation is a qualitative note, not a quantitative rule.
- **Exit:** `analytics/shorts-sample.csv` + synthesis separating patterns (≥5 videos agree) from anecdotes.

### 4.4 Lead-pillar rule
Score each candidate pillar: **demand × (1 − saturation) × fit**, each normalised 1–5, where *fit* = author expertise + asset reuse. Demand-first alone favours saturated generic IP topics and ignores credibility.

**Portfolio (author-adopted 50/30/20):** ~50% lead pillar, ~30% bridge pillar (e.g. "how your phone actually gets data", joining RAN assets to a mass-audience question), ~20% exploration. Applied over the **first 12 published videos** (≈6 / 4 / 2) and, where counts allow, to each launch set and the 30-video catalogue (≈15 / 9 / 6). Own results decide by the review point in §5.6. The lead pillar is chosen by the score above.

### 4.5 Strategy documents and backlog (writing only)
Personas, prioritization method, framework library, pillars and series, monetization phases, experimentation plan; plus (brief §11 items the review found missing): visual design / brand guidelines (incl. safe-zone constants), research and fact-checking standards, render pipeline, QA checklist, publishing workflow, cost model (compute, session usage, time per video).
**Backlog:** ≥50 topics with rough scores on all nine Stage-1 criteria (§5.1), corrected after §4.2.
**Timing:** brand, fact-check, QA and publishing docs move to P1 (before the first episodes), not P2.

### 4.6 Evidence upgrades
- BLS figures stay at B until a human checks the tables.
- Add BLS telecommunications equipment installers/repairers; note US-only scope.
- Shorts RPM ⚠: reviewer says typically very low; verify with real Studio data and do not model ad revenue as a goal.
- Locate the original Illusion of Novelty video; `01-research-findings.md` template-risk wording to be softened ("defence" is unproven).

### 4.7 Channel identity

**Name: Hop by Bit.** Chosen by the author from the options offered (alternatives considered: HopWise, One Hop Closer, Hopology, HopTrace). "Hop by Hop" was dropped because `youtube.com/@hopbyhop` already exists (its content could not be read).
- *Why:* keeps the hop-by-hop idea (packets move one hop at a time; the phone → tower → backhaul → core → internet path) and swaps in "bit" for the data itself. Easy to say and remember; spans IP and telecom; a brand, not a persona, which keeps us clear of the AI-expert-persona rule.
- *Checks so far:* a web search found no matching channel. The author reports nothing major under this name except `hopbits.io/business` (not reviewed by us; ❓ author or a later pass to read it and judge confusion risk). **Not proof of availability.**
- ❓ **Still to do before P0-6:** confirm the YouTube handle (`@hopbybit`, fallbacks `@hopbybitnet`, `@hopbybitlearn`), domain, and a trademark search (required, not optional). Fallback name: HopWise (check likewise).
- Known weakness to watch: "hop" is generic technical vocabulary, so brand searches may return RFC material; mitigate with a distinctive wordmark and consistent title pattern.

**Positioning (draft):** *Hop by Bit: networks and telecom, one hop at a time. Short visual explainers of how the internet and mobile networks actually work, built from the specs, with the sources on screen.*

**Audience promise:** each video follows one concrete thing (a packet, a call, a signal, a failure) through the real path, shows the diagram, and names the source. Accurate for engineers, clear for beginners.

**Differentiators (also the policy defence):** sourced claims on screen; original diagrams; one learning outcome per video; a recurring "where it can break" beat tied to troubleshooting and interviews; no hype claims; the author-insight rule (§6).

**Identity and authenticity set (P0-6):** wordmark, palette and typography (from the existing explainers), two-second sting, banner, channel description, series playlists, and an **About page that states how videos are made** (AI-assisted visuals and synthetic voice, human-reviewed for accuracy, with the reviewer role named). Check whether the synthetic-voice disclosure rule applies (§4.1). Link each video to its matching interactive explainer on the repo's published `docs/` site where one exists.

### 4.8 First-published-videos measurement (replaces the old "test batch")
"First 10 videos" throughout this plan means **the first 10 published**. Launch with ≈9, then add continuously (§5.6). Collect viewed-vs-swiped, average % viewed, shares/saves per brief §9. With <30 videos, compare buckets and lengths descriptively; no causal claims. Planned variation inside the first 12: ≥2 formats and 2 lengths (≈25–35 s vs 45–60 s). Needs P0-1, P0-4, P0-5, P0-6 and the P1 items on the launch path (§8).

## 5. Design

### 5.1 Workbook (P0-4)
- **Topic ID** is a plain value assigned permanently by the runner (not a row formula) so sort/insert/delete cannot renumber topics or orphan `episodes/T###-slug/`.
- Do not rely on formula values in Node (exceljs stores no cached results): the runner computes priority and writes plain values; formulas are display only.
- Scoring columns cover all nine Stage-1 criteria: audience relevance, search demand, educational value, novelty, visual potential, interview relevance, shareability, production complexity, monetization potential.
- New columns: `Storyboard approval status`, `Draft-render approval status`, `Author insight` (§6).
- The workbook is an **input form and view**; episode folders hold the real state. Read-me notes Excel write-lock and binary-diff caveats.

### 5.2 Schemas (P1-1)
`inputs_hash` on every file; beat-ID based storyboard (scenes reference script beat IDs and cue words, not absolute ms); caption track; claim `quote` + `locator` (RFC section / 3GPP clause); pronunciation hints; `cta`/`loop` beat roles; `author_insight` field; `cover` in publish; `end_ms > start_ms` and `missing_module` structure; `words.json` and render-manifest schemas; run metadata (prompt version, model, framework, duration, lens set used) for analytics attribution; `storyboard-review.json`; gate objects with `approved_hash`; ajv validation with fixture tests.

### 5.3 Render and audio design
- Determinism narrowed: **same-machine** hash match with pinned Chromium, vendored fonts (`document.fonts.ready`) and vendored D3; cross-machine uses SSIM ≥ 0.99.
- Audio: synthesise TTS **per beat**, measure each, compute the timeline; captions from word timings (engine output or forced alignment, fit unchecked); bed with ducking; loudness target ≈ −14 LUFS via `loudnorm`. Background music: CC0 or licensed only, listed in the licence log.
- ffmpeg via static build or `ffmpeg-static` (no sudo); Playwright `--with-deps` may still need system libraries.
- **Voice is a channel decision: choose once, before Wave 0, and freeze it** (no mid-channel switching). Local TTS first. ⚠ Licence check per engine and voice (Piper licence; Kokoro runtime language). Pronunciation lexicon; jargon quality (eNodeB, gNB, CPRI, S1-U) is go/no-go. If no local voice passes: **paid TTS only on explicit author approval**, from the cheapest source that passes the quality bar (≥2 providers on the same jargon script; price per audio minute; licence terms for commercial use, monetization and voice ownership; estimated cost for the launch set plus 3 per week). Licence terms weigh more than price. Other fallback: captions-only with music.
- **Cost default:** $0 non-LLM. ❓ Author to confirm a soft ceiling for paid voice or stock audio (proposal: ≈$20/month, any spend still needing explicit approval).

### 5.4 Human gates
Approvals are stored once per gate, bound to a content hash: `approved_hash` resets automatically when the script, storyboard or video hash changes. Gates, in order:
1. Script approved (technical accuracy and **author-insight present**).
2. Storyboard approved after lens review (§5.5).
3. Draft render approved (§5.5), or folded into gate 4 if a full render is quick.
4. Final video approved.
The full render does not start before gate 3. Gate counts must match in `00-architecture.md` §6, `AGENTS.md`, the workbook and `qa.schema.json` (human fields for each gate). The author owns `major` waivers.

### 5.5 Storyboard-first production with multi-lens review

**Why:** the storyboard is the cheapest place to catch a wrong diagram, an unpaid hook or an unreadable layout; fixing these after rendering wastes the most expensive steps.

**Pipeline per video:**
`research → hook → script (gate 1) → storyboard draft → feasibility pre-check → mechanical checks → lens review → revise (≤2 rounds) → storyboard approved (gate 2) → draft render + narration listen-through → gate 3 → full render → QA → gate 4 → publish package`

**Storyboard contents:** per scene: beat ID, narration, duration estimate, on-screen text, visual elements, animation, transition, viewport movement, sfx, caption timing, scene module (or `missing_module` spec), and the **claim IDs each scene relies on**. Reviewers see storyboard + script + `research.json`.

**Step 1: feasibility pre-check (mechanical, not a lens).** Does each scene module exist? Estimated porting hours and render time? A storyboard that cannot be built is not reviewed.

**Step 2: mechanical checks (scripts, not LLM).** Safe zones, minimum text size, contrast, words per second, caption coverage, flashing, claim-ID presence, pronunciation-lexicon coverage, and structural similarity (beat-role sequence + framework vs earlier storyboards). Expected to roughly halve session usage ⚠ (reviewer estimate).

**Step 3: LLM lenses.** Fresh-context passes in Claude Code started by the author, or run headless (decision 1). Same-model reviewers are **not independent** (correlated errors, worst on accuracy), so Lens 1 is built to resist that.

| # | Lens | What it asks | Always run? |
|---|---|---|---|
| 1 | **Technical accuracy** | Adversarial: "find the claim most likely to be wrong". Fetch the source and quote the exact clause for each claim; check numbers, names, flow directions, diagram elements | Yes |
| 2 | **Pedagogy** | One learning outcome? Terms introduced progressively? Does the visual teach, not decorate? Beginner not lost, expert not insulted? | Risk-tiered |
| 3 | **Hook, retention and payoff** (merged) | First 3 s clear? Open loops and interrupts sensible? No dead scene? **Payoff delivered exactly as promised; no fake urgency or overclaim** | Yes |
| 4 | **Originality and policy** | Templated or repeated structure? Original insight and a clear narrative arc? Copyrighted figures or music? Cross-video comparison against earlier videos | **Yes (never skipped)** |
| 5 | **Cold-viewer comprehension** | Reviewer sees only narration and scene descriptions (no research). States the learning outcome and the misconception corrected; fail if they do not match | Yes |
| 6 | **Legibility and accessibility** (merged) | Judgement calls the scripts cannot make: density on a small screen, colour not the only signal, captions help rather than crowd | Risk-tiered |
| 7 | **Series and terminology consistency** | Same terms, diagram conventions and notation as earlier videos; no contradictions. Checked against a glossary file | Per batch, and for any video touching a defined term |

Audio is checked **at the draft render**, where the real TTS can be heard: author or reviewer listens through for pronunciation, pacing and sentence rhythm. At storyboard time only the lexicon-coverage script runs.

**Severity:** `blocker` (storyboard cannot be approved while open), `major` (fix or justified waiver, owned by the author), `minor`/`nit` (advisory). **Precedence when findings conflict:** accuracy > honesty > pedagogy > legibility > retention. **Rounds:** at most two revise-and-re-review rounds, then the author decides. Re-review only lenses that raised findings, plus Lens 1 whenever narration changes. The runner records which lenses were skipped and why. A reviewer cannot approve; only the author sets the gate. Reviewer output is evidence.

**Output:** `episodes/<id>-<slug>/storyboard-review.json` (schema in P1-1): lens, findings[] (scene/beat ID, severity, issue, suggested fix, claim IDs), disposition (fixed / waived with reason / open), round, hash of the reviewed storyboard. Gate 2 stores that hash.

**Draft render (replaces the still-frame animatic).** The reviewer pointed out that stills from the scene module mean the costly step, porting the module, is already done, so a stills animatic would only check timing and captions. Instead build a **low-resolution draft render** (540×960, 15 fps, real TTS, burned captions) that shows real motion. **Conditional on P0-1 data:** if a full render takes under ~10 minutes, fold gate 3 into gate 4 and skip the draft.

**Measuring whether lenses add value.** In Wave 1, plant 3–5 known defects per storyboard (seeded defects) and measure each lens's **recall**; track **precision** (share of findings the author accepts), **unique catches** per lens, and **escapes** (defects found at gate 3/4 or in viewer comments, traced to the lens that should have caught them). Rule: after 10 videos, drop or merge any lens with no unique catches. Findings tagged per lens update `prompts/04-storyboard.md` and the lens checklists (pre-publication feedback loop).

**Throughput.** Nine lenses × 2 rounds was estimated at ≈540 passes for 30 videos ⚠ (reviewer estimate). With mechanical checks, the merged seven-lens set and delta re-review, the reviewer estimates ≈150–200. Steady state ≈15–20 passes/week. **Run one episode first and record real session usage** (P0-7) before trusting any number here.

**Residual limit:** reviewers share the author model's blind spots, especially for accuracy. The human technical gate stays; for IP and cloud topics an external SME is consulted as needed (decision 10). Optional trial: a different-family model on Lens 1 for high-risk videos (P2).

### 5.6 Launch plan: waves, then continuous publishing

**Decision:** about 9 videos on day 1, then keep adding at ≥3/week. This replaces "30 on day 1".

**Why this shape:** the second review showed that producing 30 before publishing anything puts all cost first and all data last. A flaw in voice, pacing or hook style would then sit in every video. A 9-video launch with a buffer keeps the 3/week floor safe and restores early measurement.

**Waves (pre-launch work, then live work):**
| Wave | Videos | Purpose | Gate to continue |
|---|---|---|---|
| 0: POCs | 3 (two telecom, one bridge/IP such as the TCP handshake) | Validate the full pipeline (brief §12); **measure session usage, author minutes and render minutes per video**; freeze voice, captions, pacing and brand | Measured costs recorded; P0-7 sizing done |
| 1 | 7 | All lenses on every video; planted defects; retro; prune lenses; update prompts | Lens metrics reviewed; author reviews hours acceptable |
| 2 (pre-launch) | ~5 | Tiered lens sets; show draft renders to 3–5 people from the target audience (the only first-party pre-launch signal; free) | Audience feedback logged |
| **Launch** | **≈9 published**, 3 per portfolio bucket, covering every series | Channel opens with content, not a feed | Author decides to publish |
| Live | Add ≥3/week from the buffer while producing; buffer ≥6 | Each week's results can change not-yet-published videos (titles, hooks, re-cuts) | Weekly review |

Pre-launch production is therefore ≈15 videos (9 launch + ≥6 buffer), not 30. The **30-video catalogue is reached about 4–5 weeks after launch** at 3–5/week. ❓ Author to confirm that 30 remains the first-month catalogue target.

**Capacity (derived, unvalidated):** the reviewer estimated 45–75 author hours for 30 videos (≈1–1.5 h per video review plus 0.5–1 h session driving). Scaled to ≈15 pre-launch videos that is ≈22–38 hours; steady state at 3/week ≈4.5–7.5 hours/week ⚠. No date is set. P0-7 replaces these figures with measured ones and produces a calendar.

**Component kit (the dependency that gates scale).** The scene kit must be specified in P0-7, not deferred: catalogue the scene types needed across the first 30 topic candidates, estimate module count and porting hours, and prefer kit modules over one-off scenes. Variety (series, frameworks, formats) pushes module count up; the plan caps variety by what the kit can deliver at the measured cost. Reviewer's estimate for 30 varied videos: ≈15–25 modules at 0.5–2 days each ⚠ (the widest error bar in the plan).

**Burst-upload and policy risk (reviewer view, ⚠ unverified):** YouTube is not known to penalise many uploads at once; each Short is tested on its own audience. Real risks: new-account upload limits or verification (do phone verification in P0-6), and the inauthentic-content review at YPP application time, which looks at the newest videos, so what matters is the **steady-state stream**, not day 1. A drip also avoids confounding results with identical publish dates.

**Mitigations built in:** heterogeneity across the launch set (portfolio buckets, ≥3 series, ≥3 frameworks, mixed lengths); originality lens always on; author-insight rule (§6); sources on screen; playlists so the channel reads as a curriculum.

**Bootstrap exit criteria:** ≈9 launch videos and ≥6 buffer videos approved at all gates, `qa.json` passed, **batch repetition report** (the structural-similarity script output across the launch set: no beat-role sequence repeated more than twice, no framework used for more than a third) clean, channel assets and About page ready, policy checklist complete. Launch is a human decision.

### 5.7 Execution model and automation boundary
Per decision 1, LLM stages run in Claude Code, interactively or headless (decision 1; ⚠ limits unverified). **The brief's "largely automated workflow with minimal manual intervention" is therefore only partly met:** deterministic stages (validate, TTS, render, mux, mechanical QA scripts) run unattended; LLM stages (research, hook, script, storyboard, lens review) need an author-initiated session. Mitigation (P1-11): **one orchestrator command per episode** that runs every stage up to the next gate, so the author touches only the gates. Session-usage exhaustion is tracked as a risk (§6) and measured in P0-7.

## 6. Policy risk, authenticity and the author-insight rule
- The strongest mitigation the first reviewer named (author voice or face) is unavailable. The second reviewer judged the residual risk **not adequately addressed**: every earlier mitigation described the *product* (sources, diagrams, framework variety), not the creator's original insight, which is what the policy tests.
- **Author-insight field (decision 12, "as needed"):** each video records a short, author-written insight at gate 1: a field anecdote, a misconception met in practice, an interview trap, or a failure case. Required for troubleshooting, failure and interview videos, and for any video claiming practical lessons; for a pure fundamentals explainer it may state "none" with a reason, and Lens 4 then scrutinises originality harder. The "where it can break" beat is built on it.
- **Author equipment photos (as needed):** real photos of cabinets or RRUs (hands at most, no face) where they carry meaning; otherwise original diagrams.
- Other visible-authenticity measures: link to the matching interactive explainer; author-written pinned comments and replies; the public "how this is made" About page naming the human reviewer role; no AI persona or fake expert.
- Residual risk remains and is **tested with the first 10 published videos** and again at YPP application.

## 7. Risks

| Risk | Likelihood / impact | Mitigation |
|---|---|---|
| Scene porting effort exceeds budget | High / High | P0-1 spike with recorded hours; keep approach only if a scene ports in <2 days, else reconsider Remotion; kit spec in P0-7 |
| Inauthentic-content demonetization | Medium–High / High | §6; steady-state heterogeneity; ≥3/week held to a reviewed standard (no skipped gates to hit the number) |
| **Session-usage exhaustion stalls production** (new) | Medium / High | Measure in P0-7; mechanical checks replace LLM passes; delta re-review; tiered lens sets; pause rule: if usage blocks a week, drop to the 3/week floor, not below review quality |
| **Author review hours unsustainable** (new) | Medium / High | Measure in Wave 0; SME as needed; tier by risk; cut cadence before cutting gates |
| Shorts revenue threshold or tiny RPM | Medium / High | Shorts as funnel; companion long-form later, premium explainers, interview-prep material |
| Telecom demand too small | Unknown / High | Portfolio with bridge and IP-networking videos |
| Name confusion with `@hopbyhop` / `hopbits.io` | Low–Medium / Medium | Handle, domain and trademark checks (§4.7); distinct wordmark; fallback name |
| TTS robotic or mispronounces jargon | Medium / Medium | Jargon test, lexicon, frozen licensed voice; paid fallback only with approval |
| Invented or unverifiable citations | Medium / High | Citation checker (P1-7): URL resolves and quote matches |
| Author is single point of failure at the gates | High / Medium | Hash-bound approvals; SME as needed |
| Copyright on reproduced 3GPP/vendor figures | Low–Medium / Medium | Redraw originals; cite, don't copy |
| TTS voice-model licence | Medium / Medium | Check per voice before use |
| Chromium/font drift changes renders | Medium / Low | Pin versions, vendor fonts |
| Research bias from small manual samples | High / Medium | Weak-video controls; hypotheses only; replace with own data |
| Cost creep (compute, paid voice, stock audio) | Low–Medium / Medium | $0 default; any spend needs approval; cost model (§4.5). (LLM API spend does not apply, decision 1) |

## 8. Implementation plan (not started)

Effort figures are the reviewers' estimates and unvalidated until P0-7.

**P0: before any runners or POCs**
| # | Item | Effort | Exit |
|---|---|---|---|
| P0-1 | Render spike on `cabinet-interior` (portrait layout): virtual clock vs hand-ported `seek(t)` vs Remotion; vendored fonts + D3 | 2–3 d | Porting hours recorded; 30 fps 1080×1920 mp4; same-machine hash match; **full-render minutes recorded** |
| P0-2a | Read public policy pages (§4.1) | 1 h | Draft `policy-checklist.md` |
| P0-2b | Studio eligibility view after the channel exists | 0.5 h | Checklist updated |
| P0-3 | Voice and cost: freeze one voice after P0-5; confirm the paid-voice soft ceiling (§5.3) | 0.5 h author | Voice frozen; ceiling answered |
| P0-4 | Workbook fix (§5.1) | 0.5 d | IDs stable under sort/delete; runner reads plain values; new columns present |
| P0-5 | Voice spike: ≥2 local TTS engines, jargon lexicon test, licence check; ≥3 listeners; paid fallback comparison only if no local voice passes | 1 d | Voice chosen or fallback decided |
| P0-6 | **Create the "Hop by Bit" channel** after handle/domain/trademark checks; phone verification; branding and About page (§4.7); authenticity set | 0.5 d author | Channel exists; identity assets ready |
| P0-7 | **Sizing and kit spec:** run **one episode end to end interactively**, record session usage, author minutes and render minutes; specify the component kit for the first 30 topic candidates; write the launch calendar | 1–2 d after P0-1/5 | Written estimate; calendar; author confirms launch plan |

**P1: core, on the launch critical path**
| # | Item | Effort |
|---|---|---|
| P1-1 | Schema revision + ajv + fixtures (§5.2) | 2 d |
| P1-2 | Mechanical-check scripts (§5.5 step 2) | 2 d |
| P1-3 | Storyboard review kit: prompt per lens, precedence, delta re-review, glossary, cold-viewer pass, feasibility pre-check | 2 d |
| P1-4 | Seeded-defect harness and per-lens metrics | 1 d |
| P1-5 | Per-beat TTS → timeline → captions → loudnorm mux | 2–3 d |
| P1-6 | Draft render (low-res), conditional on P0-1 | 1–2 d |
| P1-7 | Citation checker (URL resolves, quote matches) | 1 d |
| P1-8 | Brand guide, fact-check standards, QA checklist, publishing workflow (moved from P2) | 2 d |
| P1-9 | Run metadata and minimal analytics import (moved from P2) | 2 d |
| P1-10 | Cover image spec and template (brief Stages 6, 8) | 1 d |
| P1-11 | Orchestrator command per episode (§5.7) | 1–2 d |
| P1-12 | Slimmed demand pass and Shorts sample (§4.2, 4.3) | ~6–10 h author |
| P1-13 | Strategy docs, ≥50-topic backlog, hook/framework library, experimentation plan (brief deliverables 1–4, 11) | 3–4 d |
| P1-14 | Wave 0: 3 POCs (§5.6) | 1–2 w |

**P2**
| # | Item | Effort |
|---|---|---|
| P2-1 | Long-form compilation path and monetization doc, after audience response (decision 11) | 1 d |
| P2-2 | Trial a different-family model on Lens 1 for high-risk videos | 0.5 d |
| P2-3 | Grow the component kit as patterns repeat (spec lives in P0-7) | ongoing |

**MVP path (brief §14):** P0-1, P0-4, P0-5, P0-6, P0-7 → P1-1/2/3/5/7/8/9/11 minimal → Wave 0 → Wave 1 → Wave 2 → launch ≈9 → continuous publishing. Full automation and P2 follow evidence. **Success criterion for any episode:** published with 7-day metrics recorded, not author approval.

## 9. Open questions
1. ✅ LLM execution: interactive or headless Claude Code, no API (⚠ headless limits unverified).
2. ✅ Narration: TTS only.
3. ◐ Voice and cost: frozen once after P0-5 (decided approach). ❓ Confirm the soft ceiling (proposal ≈$20/month).
4. ❓ Author hours per week: unknown; **measured in Wave 0**, then the cadence is set accordingly.
5. ✅ Channel to be created; ❓ Studio eligibility read after creation (P0-2b).
6. ✅ Cadence ≥3/week; launch ≈9 on day 1 then continuous. ❓ Confirm 30-video catalogue by ~week 5 after launch (§5.6).
7. ✅ Name "Hop by Bit". ❓ Handle `@hopbybit`, domain and trademark checks; ❓ read `hopbits.io/business` for confusion risk.
8. ✅ Platforms: YouTube-only for the first 10 published, cross-post later. ⚠ TikTok Creator Rewards may require >1 min, conflicting with the 60 s cap.
9. ✅ Long-form: not now; revisit after response.
10. ✅ Technical reviewer: author for RAN; external SME for IP/cloud as needed, asking the author first.
11. ✅ Portfolio 50/30/20.
12. ❓ Re-approve the revised seven-lens set, mechanical checks and draft-render gate (§5.5).
13. ❓ Languages: English only (default assumption).
14. ✅ Author-insight field and equipment photos "as needed" (§6).

## 10. Review log

### 2026-12-05: round 1 outside architect review (PR #2, first comment)
| Reviewer point | Status in v0.5 | Where |
|---|---|---|
| Porting effort is the real render risk; add virtual clock; fair Remotion look | Resolved in plan (spike); not yet tested on these pages ⚠ | §0, §7, P0-1 |
| Demand method can't decide alone; cut to ~20×2; weak-video controls; drop saturation count | Resolved | §4.2, §4.3 |
| Lead-pillar scoring and 50/30/20 portfolio | Resolved; author adopted | §4.4 |
| BLS figures to B | Resolved (also in `01-research-findings.md`) | §1, §4.6 |
| "10M views" may be eligibility | Open, unverified; needs P0-2 | §4.1 |
| Author voice as main policy mitigation | Not available (author declined); replaced by author-insight rule and other measures, residual risk stated | §6 |
| ffmpeg without sudo; same-machine hashes; vendored fonts | Resolved in plan | §5.3 |
| Per-beat TTS, beat-ID storyboard, loudness | Resolved in plan | §5.2, §5.3 |
| Topic ID formula, no cached values, 3 of 9 criteria | Resolved in plan | §5.1, P0-4 |
| Schema gaps | Planned, not built | §5.2, P1-1 |
| Hash-bound approvals | Resolved in plan | §5.4 |
| Missing brief §11 docs, cost model | Planned; moved to P1 | §4.5, P1-8 |
| Backlog not blocked on demand data | Resolved | §4.5 |
| Phase-7 self-approval not a metric | Resolved | §8 |
| Reviewer claims on Remotion/Piper/TikTok/RPM | Not adopted as fact; ⚠ tagged | §5.3, §9 |
| Isometric-file note in architecture doc | Fixed | `00-architecture.md` |

### 2026-12-05: round 2 outside architect review (PR #2, second comment)
| Reviewer point | Decision | Where |
|---|---|---|
| 30-video day-1 bootstrap = all cost first, data last | **Accepted.** Replaced by waves, ≈9-video launch, buffer ≥6, continuous publishing | §5.6 |
| Burst upload risk smaller for monetization, larger for learning | **Accepted** (⚠ unverified claims noted) | §5.6 |
| Variety vs component kit conflict; kit unspecified | **Accepted.** Kit spec moved into P0-7; variety capped by kit | §5.6, P0-7 |
| Interactive-only model unsized; automation goal not met | **Accepted.** Boundary stated; one-episode measurement; orchestrator command | §5.7, P0-7, P1-11 |
| Add session-usage-exhaustion risk; fix cost row | **Accepted** | §7 |
| Merge lenses 3+4 and 5+9; feasibility to pre-check; audio at draft render; originality always; add cold-viewer and consistency checks | **Accepted** | §5.5 |
| Move mechanical checks out of the LLM | **Accepted** | §5.5 step 2, P1-2 |
| Same-model reviewers are not independent; Lens 1 must quote sources | **Accepted**; different-family trial deferred to P2 | §5.5, P2-2 |
| Severity precedence; delta re-review; author owns waivers; drop "automated" | **Accepted** | §5.4, §5.5 |
| Animatic of stills is weak; use low-res draft render; conditional gate | **Accepted** | §5.5, P1-6 |
| Measure lens value (seeded defects, precision, unique catches, escapes) | **Accepted** | §5.5, P1-4 |
| Policy risk not adequately addressed; author-insight field, own photos, explainer links, About page, pinned comments | **Accepted**, applied "as needed" per author | §4.7, §6 |
| "Hop by Hop" generic, contested, needs trademark check | **Accepted.** Name changed to Hop by Bit (author choice); checks still open | §4.7 |
| Voice is a channel decision; freeze once | **Accepted** | §5.3, P0-3 |
| Headless `claude -p` question | Author: counts as subscription, not API; limits ⚠ unverified | Decision 1 |
| Brand/fact-check/QA docs, P1-11 citation checker, run metadata, minimal analytics onto the critical path | **Accepted** | P1-7/8/9 |
| Cover generation spec | **Accepted** | P1-10 |
| Brief §12 POCs as validation before scale | **Accepted:** Wave 0 | §5.6, P1-14 |
| Brief deliverables 1–4, 11 have no dated items | **Accepted:** P1-13; calendar from P0-7 | §8 |
| Stale text and numbering (full list in the review comment) | **Fixed in this version:** section order, status line, gate count, §4.4 split, "first 10 videos" defined, Q-status markers, P1 numbering, P1-9 duplicate removed, cost row, "batch repetition report" defined, `AGENTS.md` and `00-architecture.md` gate lists updated | throughout |
| Public YPP page can be read now, before the channel | **Accepted** | §4.1, P0-2a |
| `01-research-findings.md` template "defence" wording | Planned wording fix | §4.6 |

### 2026-12-05: author decisions, round 3
| Decision | Effect |
|---|---|
| Launch with 9 videos on day 1, then keep adding | §5.6 rewritten around waves, buffer and continuous publishing; 30 videos become the first-month catalogue target |
| SME based on need, asking first | Decision 10; risk table |
| Voice/cost: unsure | Plan proposes: freeze one voice after the spike; $0 default; soft ceiling ≈$20/month for approval (Q3) |
| Headless Claude Code counts as subscription | Decision 1; P1-11 orchestrator |
| Long-form not immediately | Decision 11; P2-1 |
| Author insight and photos as needed | §6 |
| Name: Hop by Bit | §4.7; P0-6; Q7. Author notes only `hopbits.io/business` found nearby |

**Not changed:** the Node/Playwright/ffmpeg baseline stays the working assumption until P0-1 reports; YouTube Shorts remains the primary platform.
