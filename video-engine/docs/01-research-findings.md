# Research findings — round 1

Date: 2026-12-05. Status: **partial**. Covers platform policy, career-resilience hypothesis, retention frameworks, creator landscape (shallow). Not yet done: per-platform topic demand, competitor deep-dive, backlog scoring, monetization beyond ads.

Confidence key: **A** = primary source read directly; **B** = secondary source citing something checkable; **C** = blog/aggregator/anecdote, treat as hypothesis.

## 1. Platform policy (YouTube) — most decision-relevant

| Finding | Conf. | Source |
|---|---|---|
| "Repetitious content" was renamed **"inauthentic content"** (July 15, 2025). Policy checks that content is not "mass-produced, generic, repetitive, or manipulative" and is made for enjoyment or education, not solely for views. | A | [YouTube monetization policies](https://support.google.com/youtube/answer/1311392) |
| **Not monetizable:** AI content made with generic/unoriginal templates that gives an impression of mass production, without the creator's original insight; the same situation repeated with the same outcome; content lacking a clear narrative arc. | A | same |
| **Explicitly allowed:** same intro/outro with a different bulk of content; using AI to visualize an original narrative you invented. | A | same |
| Reviewers may look at main theme, most-viewed, newest videos, biggest share of watch time, and metadata. Review is channel-level in effect. | A (list) / C (channel-level claim) | same; blogs |
| AI "expert" personas on health/legal/finance/politics are not monetizable. Networking is not listed, but **keep narration unpersonified** (no fake "engineer" character). | A | same |
| Shorts page states: to earn a share of Shorts ad revenue, **"at least 10 million qualified Shorts views in the last 90 days," starting February 1, 2027**. The page did not say what applies before then, and did not list subscriber/watch-hour thresholds. | A (text) / **unresolved** (what it means for us) | [Shorts monetization policies](https://support.google.com/youtube/answer/12504220) |
| No AI/synthetic-content *disclosure* rule was found on either page; it is probably on a separate page that was not read. | gap | — |

**Implications**
- Our design (templated scene kit + local TTS) sits close to the "template" wording. The defence is original per-topic scripts, distinct visuals per topic, and human review — consistent with the policy's "same intro/outro, different bulk" allowance. This is a real risk, not a formality.
- The Shorts revenue threshold, if it applies as written, makes **ad revenue from Shorts alone an unrealistic early goal**. This strengthens the case for phased monetization (long-form/companion content, study material, affiliates). **Needs author verification in YouTube Studio** before we plan around it.
- To do: read the YouTube altered/synthetic-content disclosure page and the general YPP eligibility page.

## 2. Hypothesis check: "networking is resilient to AI displacement"

Verdict: **partially supported; needs rewording.** The data splits by role.

| Occupation (BLS OOH, 2025–35) | Jobs 2025 | Change | Median pay (May 2025) |
|---|---|---|---|
| Computer network architects | 181,800 | **+8%** (+14,100) | $134,050 |
| Network & computer systems administrators | 323,600 | **−4%** (−13,200) | $99,130 |

- BLS states admin tasks are "increasingly being done by software developers focused on DevOps," some are outsourced to Networks-as-a-Service, and admins are "increasingly automating routine tasks." (A; pages last modified Aug 27 and Nov 30, 2026; [architects](https://www.bls.gov/ooh/computer-and-information-technology/computer-network-architects.htm), [administrators](https://www.bls.gov/ooh/computer-and-information-technology/network-and-computer-systems-administrators.htm))
- BLS attributes architect growth to new/upgraded networks, cloud expansion, and AI-driven infrastructure upgrades. Figures were relayed by a fetch agent and not cross-checked against BLS data tables. The page's phrasing around "Super Intelligence or SI" is unusual and worth a human look.
- Commentary (Fierce Network, Glassdoor answer, Substack) says routine config/ticket work is the most automatable and junior roles are most exposed. (C)
- **Better-supported framing for content:** *"routine network operations are being automated; design, troubleshooting, and physical/RF infrastructure knowledge keep their value."* Avoid claiming networking is "safe." The physical-infrastructure angle (RAN, cabling, power) is plausible but we found no direct evidence in this round.

## 3. Retention and short-form mechanics

- Studio's **"Viewed vs. swiped away"** is widely treated as the hook metric. Common benchmark in blogs: 70–79% acceptable, 80%+ strong. YouTube publishes no official targets. (C) — we will set our own baseline from first uploads.
- Length advice is inconsistent: one survey says under 30 s; vidIQ suggests testing ~15–35 s; others say shortest length that delivers the idea. Shorts can be up to 3 minutes (Oct 15, 2024). Licensed music caps at 60 s. (C/A) → **Treat 60 s as a ceiling, not a target; A/B 25–35 s vs 45–60 s.** Sources: [vidIQ](https://vidiq.com/blog/post/youtube-shorts-algorithm/), [Adobe Express](https://www.adobe.com/express/learn/blog/youtube-shorts-length-study).
- Hook window cited at ~4 s for short-form (attributed to Kallaway via video summaries). (C)

## 4. Frameworks

**Illusion of Novelty.** Exists and is described in video summaries (e.g. [summary](https://videohighlight.com/v/LvuoNlYRs7g)) with steps including new reveal, contrast framing, urgency, bullseye proof (some summaries add outcome mapping and "protecting the illusion"). **Attribution to Kallaway is unconfirmed**: results did not tie it to him. Credit it as "described in creator video summaries; origin unverified" until the original video is checked. (C)

**Science of novelty and curiosity** (secondary reviews; full texts not read, no effect sizes verified):
- Information-gap theory (Loewenstein): curiosity arises from a gap between what is known and wanted. Kang et al. 2009 reported higher curiosity correlated with better recall of answers 1–2 weeks later. ([CMU PDF](https://www.cmu.edu/dietrich/sds/docs/loewenstein/WickCandleLearning.pdf))
- PACE framework (Gruber & Ranganath): appraised prediction errors trigger curiosity and enhance memory encoding via hippocampal dopamine. ([PMC6891259](https://pmc.ncbi.nlm.nih.gov/articles/PMC6891259))
- Review noting effects of novelty may partly reflect *deviance/surprise* rather than novelty itself. ([PubMed 25976634](https://pubmed.ncbi.nlm.nih.gov/25976634/))
- **Design takeaway:** a hook should create a *real, answerable gap* that the video closes. That is a scientific reason to ban fake-gap clickbait, not just an ethical one: unresolved gaps don't give the memory benefit.

## 5. Creator landscape (shallow, aggregator-based, C)

- Established long-form educators: NetworkChuck, David Bombal, Professor Messer, Jeremy's IT Lab, Practical Networking, NetworkLessons, Apna College (large CCNA audience). Subscriber numbers come from directories and are unverified.
- Short-form niche: security-flavoured networking (VLAN hopping, DHCP attacks) appears on TikTok/Shorts. One anecdotal DevOps creator says lighter, relatable content beats deep technical content on Shorts.
- Recurring demand themes: subnetting, OSI, VLANs, switching/routing, troubleshooting, CCNA exam changes, automation/AI.
- **Possible gap (hypothesis, unvalidated):** visual, animated, accurate *telecom/RAN* explainers; most visible creators are IP/CCNA/security. Our existing assets lean exactly there. Needs search-volume evidence before we commit.

## 6. Next research steps
1. Verify YouTube Shorts eligibility in the author's own Studio, and read the AI-disclosure policy page.
2. Pull first-party demand signals: YouTube search autocomplete, Google Trends, Reddit (r/networking, r/ccna, r/telecom) question frequency.
3. Analyse 15–20 top Shorts in the niche for hook type, length, visual style (sample logged in `analytics/`).
4. Locate the original Illusion of Novelty video; confirm attribution and steps.
5. Then: backlog of ≥50 scored topics, hook/framework library, monetization phases.
