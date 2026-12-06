# video-engine

Spreadsheet-driven pipeline: enter a networking/telecom topic in `data/topics.xlsx` → research → hook → script → storyboard → deterministic render → QA → publish package, with human approval gates.

Start here: `docs/00-architecture.md`, then `AGENTS.md`. Source brief: `../prompts/videoOrchestrator/starterPrompt.md`.

## Decisions so far (confirmed with author, 2026-12-05)
- First priority: foundation (audit, architecture, workbook, agent docs) before research/POC.
- Rendering: Playwright frame capture + ffmpeg (not yet installed); final choice after the render spike (plan v0.6 §5.3).
- Narration: local TTS first; paid TTS only on explicit approval within a $20/month soft ceiling; no author voice.
- Primary platform: YouTube Shorts; repurpose to Reels/TikTok.

## Quick start
```
npm install
npm run workbook:build -- --force   # blank workbook (discards edits)
```
