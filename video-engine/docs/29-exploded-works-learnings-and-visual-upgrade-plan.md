# Learnings from "How Phone Signal Actually Works" and a visual upgrade plan (2026-12-21)

Evidence: two phone screenshots from the author (a Facebook Reel by "Tech Learning Zone") and public YouTube metadata (title, description, chapters, sources, view counts, read via the Data API). **The video itself was not watched**: structure below comes from its chapter list and description, visuals from two screenshots. Facts marked (inferred) are judgement.

## What the video is
- Original: Exploded Works, "How Phone Signal Actually Works (3D Animation)", 29 min 51 s, published 2026-12-08, 260,758 views in about 2 weeks. Their "How WiFi Actually Works (3D Animation)" (25 min, 2026-12-01) has 952,757 views. Wendover's "How Cell Service Actually Works" (19 min, 2022) has 3.6M.
- The Facebook Reel the author saw ("Tech Learning Zone") and a YouTube copy ("Inner Workings", 28 min, 60 views) carry the same title and the Exploded Works logo is on the tower panels: they look like reposts (inferred). Do not use, copy, or build on any of that footage.

## Content structure to learn from (from the chapters and description)
1. **One thread through the whole video**: "follow one phone call from your phone to the tower, through the network, to the phone you're calling". Our T046 uses the same idea for a website tap.
2. **Chapters every 2 to 3 minutes**, each answering the question the previous one raises: SIM, radio waves, inside a tower, inside the core, many calls per tower, why so many towers, handover while driving, signal bars and dropped calls, texts, satellites.
3. **Physical cutaways**: "cut open a SIM card", "the white panels on a cell tower and the boxes behind them". Viewers see an object, then its inside.
4. **A late story payload**: "one Saturday morning, phones all over Hawaii went off at once" (the 2018 emergency alert). A real incident is promised early and paid off late, which holds attention in a 30-minute video.
5. **Answer the viewer's worry** (is standing near a tower safe?) with a primary source (FCC RF Safety FAQ), stated in the description.
6. **Sources block with primary bodies**: FCC reports, 3GPP, GSMA, ETHW, IEEE Spectrum, OSHA. Ours should cite the same class of source for long-form.
7. **Title pattern**: "How X Actually Works (3D Animation)": plain search phrase plus the format as a keyword. For us: "How a Phone Call Actually Works (Animated)".

## Why our Shorts feel boring (diagnosis, author's observation plus the screenshots)
- Ours are flat dark diagrams (dots, boxes, bars). Theirs show **real-world objects with depth**: a phone on a desk, keys, a tower over a town. The viewer recognises the object before reading a label.
- We label instead of show: "You / Server" boxes versus a phone and a building.
- Little camera motion: we mostly hold a static frame. They push in, orbit and cut away.

## Options for richer visuals (ordered by fit with our rules: deterministic seek(t), vendored libs, low cost)
A. **Illustrated 2D upgrade inside the existing engine** (low cost): SVG illustrations of phone, tower, house, router, server; parallax layers; slow push-in camera; cutaway reveal transitions; a recurring pair of characters (a caller and a friend). Deterministic, no new dependencies. Pilot first.
B. **Three.js low-poly 3D scenes in Playwright** (medium cost): vendor three.js, drive the camera from seek(t), render headless. Fits the pipeline; must prove deterministic output and acceptable render time with software WebGL. Spike before committing.
C. **Blender-rendered clips** (high cost): best look, but heavy asset and render work and a second toolchain. Not now.
Not allowed: AI-generated clips (earlier decision), any third-party footage.

## Long-form plan (proposal)
- Format: 5 to 8 minutes, chaptered, 16:9 for YouTube long-form (separate from 9:16 Shorts; needs a render profile change).
- First long video: "How a Phone Call Actually Works" or "What Happens When You Open a Website on Your Phone", built on the existing 12-part article (docs/19) so claims are already reviewed. Chapters map to the 12 parts; new connective narration, not a supercut of the Shorts.
- Include one real-incident payload (a documented outage or alert report from a regulator) as the late story. Needs primary-source citation (PDF reports), so the citation checker's PDF gap (docs/24) matters here.
- Every claim still goes through sources, the Codex telecom review and author gates.

## Proposed next steps (author to choose)
1. Pilot A on one new Short, and A+B spike (three.js tower scene) to see what is feasible.
2. Outline the first long-form video and its chapter sources.
3. Extend the citation checker to PDFs first (long-form relies on regulator reports).
