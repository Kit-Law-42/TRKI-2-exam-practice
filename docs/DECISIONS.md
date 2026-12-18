# Decisions (Kakit, 2026-12-18)

## Exam target
**TRKI-2** confirmed by Kakit. telc profile is out of scope unless he asks later.

## Space vs standalone repo — decided: standalone repo
Reasoning:
- Muse Space: fastest to build, Muse maintains it, integrates with his news Space audio — but code/DB live inside Muse, no Git repo, Codex cannot participate, export is limited.
- Standalone repo: real Git history (Kakit wants to learn), both Muse and Codex can develop via branches/PRs, portable hosting, own database. Cost: Kakit owns deployment and API keys.
- Kakit's requirement: database + codebase that both Muse and Codex can work on → standalone repo wins.

## Collaboration model
- Private GitHub repo is the single source of truth.
- Muse and Codex both work on branches, merge via PR; AGENTS.md in repo root governs both.
- Kakit reviews/merges; neither agent pushes directly to main without his say-so.
- Muse access: Kakit provides repo access (clone URL + token via secure entry, never in chat) or syncs the repo into the Muse workspace.

## Database & deployment (recommended)
- **Database**: Neon Postgres (free tier, serverless, branching) or Turso (SQLite-compatible, free tier). Postgres preferred if writing/speaking JSON grading data grows. Local dev: SQLite or Neon branch; schema via Drizzle migrations, portable.
- **Deploy**: Vercel (Next.js native, free hobby tier) or Cloudflare Pages+Workers. "GPT site" (ChatGPT Sites) is not a general app host with own DB/backend — do not target it; if Kakit meant something else, clarify before building.
- **Auth**: single-user; simple password/session or GitHub OAuth restricted to Kakit's account. No public sign-up.
- **Audio files**: object storage (Cloudflare R2 free tier / Vercel Blob) or repo public assets for MVP seed set.
- **LLM**: provider TBD by Kakit (grading + question generation); key in host env vars only.

## Still open
- LLM provider choice
- GitHub repo creation + access for Muse
- Domain (optional; default host subdomain fine for MVP)
