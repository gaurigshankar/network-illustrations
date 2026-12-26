// Single source of truth for the planning workbook: columns, dropdown lists, priority rule.
// Plan reference: docs/02-research-and-implementation-plan.md §5.1 (v0.6).
// owner: A = author fills, S = system/runner fills, M = metrics import.

export const COLS = [
  ['Topic ID', 'topic_id', 'S', 10],                       // plain value, assigned once by the runner, never a formula
  ['Topic name', 'topic_name', 'A', 40],                   // ONLY required field
  ['Portfolio bucket', 'bucket', 'S', 12],
  ['Wave', 'wave', 'S', 14],
  ['Subject area', 'subject_area', 'A', 20],
  ['Subtopic', 'subtopic', 'A', 22],
  ['Target audience', 'target_audience', 'A', 20],
  ['Difficulty level', 'difficulty', 'A', 12],
  ['Author notes', 'author_notes', 'A', 36],
  ['Author insight', 'author_insight', 'A', 40],           // author-written: anecdote, misconception, interview trap, failure case
  ['Desired learning outcome', 'learning_outcome', 'A', 34],
  ['Specific misconception to address', 'misconception', 'A', 34],
  ['Suggested storytelling framework', 'framework', 'S', 26],
  ['Hook seed (hypothesis)', 'hook_seed', 'S', 44],
  ['Existing HTML explainer reference', 'html_ref', 'A', 28],
  ['Scene primitives', 'primitives', 'S', 30],
  ['Related topics', 'related_topics', 'S', 22],
  ['Research references', 'research_refs', 'S', 34],
  ['Audience relevance (1-5)', 'score_relevance', 'S', 11],
  ['Search demand (1-5)', 'score_demand', 'S', 11],
  ['Educational value (1-5)', 'score_educational', 'S', 11],
  ['Novelty (1-5)', 'score_novelty', 'S', 11],
  ['Visual potential (1-5)', 'score_visual', 'S', 11],
  ['Interview relevance (1-5)', 'score_interview', 'S', 11],
  ['Shareability (1-5)', 'score_shareability', 'S', 11],
  ['Production complexity (1-5, 5 = hardest)', 'score_complexity', 'S', 13],
  ['Monetization potential (1-5)', 'score_monetization', 'S', 11],
  ['Overall priority', 'priority', 'S', 11],               // plain value written by `npm run workbook:sync`
  ['Selected hook', 'selected_hook', 'S', 40],
  ['Content series', 'series', 'S', 26],
  ['Production status', 'status', 'S', 16],
  ['Script approval status', 'script_approval', 'A', 16],
  ['Storyboard approval status', 'storyboard_approval', 'A', 16],
  ['Draft-render approval status', 'draft_approval', 'A', 16],
  ['Video approval status', 'video_approval', 'A', 16],
  ['Target publication date', 'target_date', 'A', 14],
  ['Published video URLs', 'published_urls', 'A', 30],
  ['Performance metrics', 'metrics_summary', 'M', 26],
  ['Improvement notes', 'improvement_notes', 'A', 30],
];

export const KEYS = COLS.map((c) => c[1]);
export const HEADER_TO_KEY = Object.fromEntries(COLS.map((c) => [c[0], c[1]]));

export const SCORE_KEYS = [
  'score_relevance', 'score_demand', 'score_educational', 'score_novelty', 'score_visual',
  'score_interview', 'score_shareability', 'score_complexity', 'score_monetization',
];

// PROVISIONAL weights; recalibrate against real analytics (plan §4.5). Complexity is inverted (6 - c).
export const WEIGHTS = {
  score_relevance: 0.15, score_demand: 0.20, score_educational: 0.10, score_novelty: 0.15,
  score_visual: 0.15, score_interview: 0.05, score_shareability: 0.10, score_complexity: 0.05,
  score_monetization: 0.05,
};
export const MIN_SCORED = 4; // fewer scored criteria => priority left blank

export function computePriority(row) {
  let num = 0, den = 0, n = 0;
  for (const k of SCORE_KEYS) {
    const v = Number(row[k]);
    if (row[k] === '' || row[k] == null || !Number.isFinite(v) || v < 1 || v > 5) continue;
    const eff = k === 'score_complexity' ? 6 - v : v;
    num += WEIGHTS[k] * eff; den += WEIGHTS[k]; n++;
  }
  return n >= MIN_SCORED ? Math.round((num / den) * 100) / 100 : '';
}

export const LISTS = {
  Difficulty: ['Beginner', 'Intermediate', 'Advanced'],
  Status: ['Idea', 'Researching', 'Researched', 'Hooked', 'Scripted', 'Storyboarded', 'Reviewed', 'Draft rendered', 'Rendered', 'QA', 'Ready', 'Published', 'Retired'],
  Approval: ['Pending', 'Approved', 'Changes requested'],
  Framework: ['Illusion of Novelty', 'Misconception buster', 'Follow the packet', 'Failure story', 'Interview challenge', 'Prediction & reveal', 'Open loop', 'Seamless loop', 'New reveal', 'Contrast', 'Real-world analogy', 'Follow the signal'],
  Series: ['Networking in 60 Seconds', 'What Actually Happens When...', 'Follow the Packet', 'Telecom Explained Visually', 'Networking Interview Challenges', 'Things Network Engineers Get Wrong', 'Why Your Network Failed', 'Inside the Internet'],
  Subject: ['Fundamentals', 'TCP/IP & OSI', 'DNS/DHCP/ARP/NAT', 'Routing & switching', 'BGP/OSPF/MPLS', 'LTE & 5G', 'Telecom signaling', 'Network security', 'Cloud networking', 'Kubernetes networking', 'Troubleshooting', 'Packet analysis', 'Interview questions', 'Real-world failures', 'Misconceptions', 'Everyday internet', 'AI & careers'],
  Bucket: ['lead', 'bridge', 'explore'],
};
