# AGENTS.md — rules for all agents

## User
Kakit: Cantonese speaker from Hong Kong, data engineer, lives in Reutlingen. UI explanations in Cantonese (Traditional Chinese). Russian content must be correct B2-level Russian — if unsure of a grammar answer, do not ship the question.
In Cantonese UI text, use the English word "send" for sending messages; do not use 發 for that meaning.

## Non-negotiables
1. **Question quality**: AI-generated questions must be validated before entering the question bank (answer key + explanation checked in a separate pass). Never generate-and-serve unvalidated questions in exam mode.
2. **No fake data**: seed data must be real, correct Russian. No lorem ipsum, no invented exam statistics.
3. **History is append-only**: attempts, mistakes, and scores are never overwritten; corrections are new records.
4. **Explain, don't just mark**: every practice answer shows a Cantonese explanation of why, referencing the grammar point.
5. **Exam mode integrity**: timed, no instant feedback, no replay of listening audio beyond exam rules; results only after submit.
6. **Privacy**: single-user app; no analytics, no third-party trackers. API keys via environment variables only, never committed.

## Stack guidance
- TypeScript fullstack (e.g. Next.js or SvelteKit), SQLite + Drizzle/Prisma for MVP.
- Listening audio: pre-generated MP3 (Piper `ru_RU-irina-medium` if available, else any Russian TTS), stored as files/object storage, referenced by URL in DB.
- AI grading (writing/speaking): LLM API behind a server action; prompt templates in prompts/. Grade against rubric, return structured JSON.
- Keep the app deployable with one command; document env vars in README of the built repo.

## Workflow
- Work phase by phase per docs/TASKS.md; do not start Phase 3 before Phase 1 acceptance passes.
- When a spec point is ambiguous, choose the exam-faithful option and note it in docs/DECISIONS.md of the built repo.
- Follow the [engineering verification guide](docs/VERIFICATION.md) for checks, evidence and review handoff.

## Git workflow

This file is the authoritative source for the Git workflow and applies to all agents.

- Never develop on or push directly to `main`. Use a dedicated branch and a separate Git worktree for each feature, fix, or refactor. Name the branch `feature/<name>`, `fix/<name>`, or `refactor/<name>`.
- The Tech Lead owns implementation, commits, and pushes. For each task, the Tech Lead automatically commits meaningful milestones using clear Conventional Commit messages and pushes completed changes to the task branch.
- QA independently validates the exact pushed commit SHA. The Solution Architect reviews the same SHA for architectural compliance. Both checks must pass before the Tech Lead creates a GitHub pull request targeting `main`. If the pushed SHA changes, both checks must pass again for the new SHA.
- Never merge into `main` without explicit Kit approval. Never force-push or delete branches without Kit approval.
