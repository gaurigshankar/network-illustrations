# Proposal: an automated studio for Hop by Bit

Date: 2026-12-25. Status: **The author accepted the three recommendations in section 10 on 2026-12-25. Nothing here is built yet.** Phase A is overtaken: the author reports the existing videos are live on YouTube and Instagram, uploaded by another agent.

## 1. Goal
The author picks topics and makes the approval decisions. Everything between those decisions runs from one command, and stops with a clear question when it cannot be sure of a fact.

## 2. What slows us down today
| Problem | Evidence | Fix |
|---|---|---|
| One long chat drives everything, so old context is re-read on every step | This session: 920 model calls, 147M cached tokens re-read, 1.05M written | Plain code runs the steps; each AI step starts fresh with only the files it needs |
| Weak sources | All 58 claims in the 3G episodes (T052-T063) cite Wikipedia (38) or Electronics Notes (20) | Read 3GPP/ETSI PDFs directly. Tested: TS 23.002 downloads from ETSI and its MSC definition extracts as text |
| Accuracy errors found late, after the video is rendered | T058-T063 all came back FIX FIRST on the first review | Fact-check the script before voice and render |
| The last fix is not always re-reviewed | T059, T061 and T062 were edited after their last review | An episode cannot reach the author until its exact final text has passed |
| "Final video" approval is tied to the storyboard, not the MP4 | On 2026-12-22, ten videos were re-rendered and still showed as approved | Tie approval to the MP4 file itself |
| Upload status is not recorded | It had to be guessed by matching titles on the channel | Save each YouTube video ID against its episode |
| Plain card visuals | T060 is entirely text cards | A storyboard rule plus new illustrated scenes |

## 3. The pipeline
| # | Step | Done by | Result |
|---|---|---|---|
| 1 | **Ideas.** Rank topics from the 3G list, search demand and channel results | Sonnet | Short list with reason, risk and likely sources |
| | **AUTHOR: pick topics** | You | |
| 2 | **Research.** Find sources and save exact quotes | Sonnet | Claims with quotes |
| 3 | **Quote check.** Each quote must exist word for word in its source | Code | Pass or fail |
| 4 | **Story.** Hook, narration, takeaway, description | Opus | Script using only checked claims |
| 5 | **Independent fact-check** with live web search | Codex | Findings with clause and quote; quotes checked by code |
| 6 | **Judge findings** and correct the script, then repeat step 5 | Opus | Clean pass, or "needs you" after 2 correction rounds |
| 7 | **Storyboard** | Sonnet | Scene plan |
| 8 | **Voice, render, 31+ checks** | Code | MP4 and cover |
| 9 | **Watch the frames** for clipping, overlap and dull or misleading pictures | Sonnet | Pass, or back to step 7 |
| | **AUTHOR: review page, approve each gate** | You | |
| 10 | **Upload pack** and private YouTube upload | Code, started by you | Video IDs recorded |
| | **AUTHOR: publish in Studio; post to Instagram** | You | |
| 11 | **Learn.** Read results and feed step 1 | Code + Sonnet | Better topic ranking |

Writer and fact-checker are different companies' models on purpose, so they are less likely to share a mistake.

## 4. Source rules
- **Tier 1:** 3GPP/ETSI, IETF RFCs, ITU, regulators. Every main claim needs one.
- **Tier 2:** vendor documentation, ShareTechnote, Electronics Notes. Allowed as support, or as two independent sources when no Tier 1 text exists; that case is flagged to the author.
- **Tier 3:** Wikipedia. For finding leads only, never the sole source.
- The release (Rel-99, Rel-4, Rel-5...) is recorded for each 3GPP quote, because several past errors were true in one release only.
- Every episode gets a risk label. High-risk ones produce a short question sheet for a human telecom expert. AI review reduces errors; it does not replace that person.

## 5. Models and tokens
- **Opus** on two steps only: writing the story and judging disputed facts. List price is twice Sonnet ($4/$20 against $2/$10 per million input/output tokens).
- **Sonnet** for ideas, research, storyboard, frame checks and learning.
- **Code, no AI**, for quote checks, voice, render, checks, packing, upload and status.
- **Codex** for the independent check. Past passes logged roughly 55k-117k tokens each, several episodes per pass.
- Each AI step has a spending cap and logs its tokens. The pilot gives a real cost per episode; I am not promising a saving before that.
- At list prices this whole session is roughly $36-42 of Claude usage, excluding subagents and Codex. This is for comparison only; a subscription plan is billed differently.

## 6. What the author would use
| Command | What it does |
|---|---|
| `npm run studio -- ideas` | Shows the ranked short list |
| `npm run studio -- make T064 T065` | Runs steps 2-9. If stopped, continues where it left off |
| `npm run studio -- status` | Built, approved, uploaded and waiting-on-you, on one screen |
| `npm run studio -- review` | Opens a local page: video, script beside its source quotes, open doubts, and one approve button per gate |
| `npm run studio -- upload` | Uploads approved videos as **private** after you type YES |

## 7. Limits that stay
- Only the author approves, per episode and per gate. No AI step can call the approve tool or open the review page's approve action.
- Nothing becomes public automatically.
- Any change to the script resets approval.
- YouTube's monetization policy targets mass-produced, template-looking content. So: small batches (3 by default), a distinct idea and picture for each video, and no filler to meet a schedule.

## 8. Upload
- **YouTube:** the `youtube-uploader/` tool already in this repository uses Google's official API, uploads as private and asks for YES. We connect it instead of building another. It still needs a one-time Google sign-in setup by the author, and has not done a real upload.
- **Instagram:** stay manual at first. Meta has an official publishing API for professional accounts; whether posting to your own account needs app review is not confirmed, so it is a later option.

## 9. Build order
| Phase | Work | Done when |
|---|---|---|
| A | Finish uploading what exists: correct the pack's titles and order, connect the uploader, record video IDs | One private test upload is correct in Studio |
| B | PDF sources, source tiers, MP4-bound approval, `status` | Tests pass; existing approvals preserved |
| C | `make` with the model roles above | T061-T063 go through it, with costs logged |
| D | Review page | Author approves or rejects T061-T063 there |
| E | `ideas`, results feedback, richer core-network scenes | Next batch chosen from it |

The pilot reuses T061-T063, so no new video is produced before the existing ones are uploaded. Estimated agent time for A-D is one to two hours including renders and reviews, not counting the author's review time or Google setup.

## 10. Decisions for the author
1. **When to approve.** Recommended: approve all three gates in one sitting on the review page. The fact-check has already passed by then, and rejecting costs only a re-render. Alternative: approve the script before anything is rendered.
2. **Source rule.** Recommended: strict Tier 1 for main claims. Some topics will be slower or dropped.
3. **T012, T022, T024.** The public versions are cropped on tall phones. YouTube cannot swap a video file, so fixing them means new uploads that lose current views. Recommended: upload the fixed versions, then set the old ones to private.
