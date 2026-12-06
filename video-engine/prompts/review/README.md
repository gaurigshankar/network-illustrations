# Storyboard review kit (Phase A: four lenses)
Run order per round: mechanical checks (`npm run check`) -> feasibility pre-check -> four lens reviews, each a **fresh-context** pass that sees only the inputs listed in its file -> merge findings into `storyboard-review.json` (bound to the reviewed storyboard hash) -> author fixes/waives -> delta re-review (`npm run review:plan`). Max **2 rounds**. Reviewers never approve; the author approves gate 2.
Severity: `blocker` (cannot be waived), `major` (fix or author waiver with reason), `minor`. Precedence when findings conflict: accuracy > honesty > pedagogy > legibility > retention.
Output per lens: JSON array of findings `{id, severity, beat_id, issue, fix}`; no findings -> empty array and `verdict: pass`.
Lenses: `accuracy.md`, `pedagogy-cold-viewer.md`, `hook-retention-payoff.md`, `originality-accessibility.md`. Phase B lenses (legibility, glossary consistency, accessibility split) are added only on escape evidence (plan 5.5).
