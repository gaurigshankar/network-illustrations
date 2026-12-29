// Shapes of the AI answers. Code adds ids, hashes, tiers and dates; models never supply those. All objects are closed because Codex requires it.
const o = (p) => ({ type: 'object', additionalProperties: false, required: Object.keys(p), properties: p }), a = (items, x = {}) => ({ type: 'array', items, ...x }), s = { type: 'string' }, e = (...v) => ({ type: 'string', enum: v }), n = { type: 'integer', minimum: 1, maximum: 5 };
const source = o({ title: s, publication: s, version: s, release: s, type: e('rfc', '3gpp', 'vendor', 'paper', 'standard', 'book', 'blog', 'other'), url: s, locator: s, excerpt: s });
const claim = o({ id: s, text: s, confidence: e('high', 'medium', 'low'), source, cross_checks: a(source) });
export const RESEARCH = o({ claims: a(claim, { minItems: 3 }), misconceptions: a(s), surprising_facts: a(s), visual_opportunities: a(s), not_found: a(s) });
export const STORY = o({ learning_outcome: s, hooks: a(o({ text: s, framework: s, payoff: s, claim_ids: a(s), scores: o({ curiosity: n, clarity: n, relevance: n, novelty: n, credibility: n, payoff: n }) }), { minItems: 5, maxItems: 5 }), rationale: s,
  beats: a(o({ role: e('hook', 'context', 'curiosity', 'explanation', 'proof', 'takeaway'), narration: s, claim_ids: a(s), pronunciation: a(o({ term: s, say: s })) }), { minItems: 4, maxItems: 7 }),
  titles: a(s, { minItems: 3, maxItems: 3 }), youtube_description: s, instagram_caption: s, hashtags: a(s), pinned_comment: s, engagement_question: s, risk: e('low', 'medium', 'high'), expert_questions: a(s) });
export const STORYBOARD = o({ look: e('2d', '3d'), look_reason: s, cover: o({ title_text: s, scene_module: s, params_json: s }), beats: a(o({ beat_id: s, seconds: { type: 'number' }, scene_module: s, params_json: s, on_screen_text: s, visual: s, animation: s })) });
export const FACTCHECK = o({ summary: s, findings: a(o({ where: s, severity: e('blocker', 'major', 'minor'), quote: s, problem: s, correction: s, source_url: s, locator: s, source_quote: s })) });
export const JUDGE = o({ decisions: a(o({ finding: s, action: e('accepted', 'rejected'), reason: s })), added_claims: a(claim), story: STORY });
export const FRAMES = o({ findings: a(o({ lens: e('visual_clarity', 'pedagogy_cold_viewer', 'hook_retention_payoff', 'originality_accessibility'), severity: e('blocker', 'major', 'minor'), beat_id: s, fix_in: e('storyboard', 'script'), issue: s, fix: s })) });
export const STORYCHECK = o({ findings: a(o({ where: s, severity: e('major', 'minor'), sentence: s, problem: s, correction: s })) });
