# Decisions (Kakit, 2026-12-18)

## Exam target
**TRKI-2** confirmed by Kakit. telc profile is out of scope unless he asks later.

## Space vs standalone repo — decided: standalone repo
Reasoning:
- Muse Space: fastest to build, Muse maintains it, integrates with his news Space audio — but code/DB live inside Muse, no Git repo, Codex cannot participate, export is limited.
- Standalone repo: real Git history (Kakit wants to learn), collaboration through task branches and pull requests, portable hosting, own database. Cost: Kakit owns deployment and API keys.
- Kakit's requirement: database + codebase that both Muse and Codex can work on → standalone repo wins.

## Collaboration model
- Private GitHub repo is the single source of truth.
- The root [AGENTS.md](../AGENTS.md#git-workflow) governs all agents and defines the Git responsibilities of the Tech Lead, QA, and Solution Architect.
- Changes reach `main` through GitHub pull requests. Direct pushes to `main` are prohibited, and merging into `main` requires explicit Kit approval.
- Muse access: Kakit provides repo access (clone URL + token via secure entry, never in chat) or syncs the repo into the Muse workspace.

## Database & deployment — decided 2026-12-18: Cloudflare
Kakit chose Cloudflare over Vercel+Neon after comparing options (Cloudflare all-in-one, Supabase, Hetzner VPS, Railway/Render).
- **Frontend**: Cloudflare Pages (static assets, unmetered).
- **Backend**: Cloudflare Workers (V8 isolates at the edge, Web APIs, not full Node.js; free tier 100k requests/day, tight CPU-time limit — this app is I/O-bound: DB reads/writes, MP3 serving, LLM API calls, so it fits).
- **Framework**: Hono for API + React/Svelte frontend, or SvelteKit. Avoid Next.js-on-Workers adapter friction unless justified. Codex must write Workers-compatible code (bindings, not connection strings; no Node-only modules without compat check).
- **Database**: Cloudflare D1 (SQLite; free 5 GB total, 5M rows read/day, 100k written/day). Schema via Drizzle migrations.
- **Audio files**: Cloudflare R2 (10 GB free, no egress fees). Listening MP3s are pre-generated (Piper ru_RU-irina-medium) and uploaded; never generate TTS inside a Worker.
- **Cron**: Workers Cron Triggers (5 free) for SRS review reminders.
- **Auth**: single-user; simple password/session or GitHub OAuth restricted to Kakit's account. No public sign-up. Cloudflare Access is an option.
- **LLM**: OpenAI recommended (Kakit already uses Codex): cheap model (GPT-6 Luna class) for question generation/validation, mid model (GPT-6.2 Sol class) for writing grading. Provider-agnostic client; key in Worker secrets only, never committed.

## Repo
- Created by Kakit: **Kit-Law-42/TRKI-2-exam-practice** (private). Muse has access via GitHub connector (verified 2026-12-18); handoff docs pushed as first commit.
- Codex connects separately with its own GitHub authorization.

## Still open
- LLM provider final confirmation (OpenAI recommended)
- Domain (optional; default *.pages.dev subdomain fine for MVP)
