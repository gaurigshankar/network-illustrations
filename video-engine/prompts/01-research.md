# Stage 1 — Technical research
Input: topic row (topic_name + any author fields). Output: `research.json` (schemas/research.schema.json).

Research the topic using primary sources first (RFCs/IETF, 3GPP, vendor docs), then reputable engineering writing. For each claim record URL, source type, access date, confidence.
Also list: common misconceptions, surprising-but-true facts, and concrete visual demonstration opportunities (packet flow, timeline, topology, signal path).
Rules: no claim without a source; mark uncertain items `low`; do not pad. Respect author-supplied misconception/learning outcome if present.
