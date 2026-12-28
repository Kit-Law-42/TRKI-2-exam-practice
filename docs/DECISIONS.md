# Decisions

## Exam target (2026-12-18)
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
- **Frontend**: Cloudflare Pages for static assets, or the approved SvelteKit-on-Workers option.
- **Backend**: Cloudflare Workers (V8 isolates and Web APIs). DB, MP3 streaming and provider calls are feasible candidates. Verify request, CPU and runtime limits in a spike. [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- **Framework**: Hono for API + React/Svelte frontend, or SvelteKit. Avoid Next.js-on-Workers adapter friction unless justified. Codex must write Workers-compatible code (bindings, not connection strings; no Node-only modules without compat check).
- **Database**: Cloudflare D1 (SQLite), with schema managed by Drizzle migrations. [D1 limits](https://developers.cloudflare.com/d1/platform/limits/)
- **Audio files**: Cloudflare R2 for pre-generated, immutable listening MP3s. Use Piper `ru_RU-irina-medium` when available. Run TTS outside Workers.
- **Cron**: Workers Cron Triggers remain an option for later reminders. Daily due calculations depend on stored dates.
- **Auth**: single-user; simple password/session or GitHub OAuth restricted to Kakit's account. No public sign-up. Cloudflare Access is an option.
- **LLM**: OpenAI is the existing recommendation. Evaluate lower-cost models for generation and validation, and higher-capability models for grading. Confirm models and retention terms before use. Use a provider-agnostic client with secrets supplied via the Worker environment.

## Repo
- Created by Kakit: **Kit-Law-42/TRKI-2-exam-practice** (private). Muse has access via GitHub connector (verified 2026-12-18); handoff docs pushed as first commit.
- Codex connects separately with its own GitHub authorization.

## Phase 0.4 approved decisions

| ID | Kakit's approved decision | Delivery |
| --- | --- | --- |
| D01 | Use Pushkin Institute materials as a provisional TRKI-2 reference. | Phase 0.4 source review, Phase 2 mock ruleset. |
| D02 | Weak-point analytics use a rolling 30 days and at least five distinct questions per topic. Drills have 10 questions. | Phase 1. |
| D03 | Include at least 20 distinct reading passages and 20 distinct listening recordings, each with at least one scored question. | Phase 1. |
| D04 | Every initial item gets independent AI validation and human approval on its exact revision before publication, including seed content. | Phase 1 records offline approvals. Phase 3 adds the admin UI. |
| D05 | Daily SM-2 with Again, Hard, Good and Easy for mistakes and vocabulary. | Phase 1 displays due count for first reviews. Phase 2 adds scheduling, ratings and vocabulary reviews. |
| D06 | Resume interrupted final playback from a verified position using the same allowed play while the timer keeps running. If recovery is unavailable, preserve the incomplete mock and offer a fresh one. | Phase 2. |
| D07 | Phase 2 mocks with typed speaking return section results and feedback, without aggregate scoring or a pass estimate. | Phase 2. |
| D08 | Practice grading failure preserves the original response with an error and blank grade. A retry links a new grade request to the same response and attempt. Immediately offer a reviewed B2 example where available. Seal mock examples until final submission. | Phase 2. |
| D09 | Show zero to three genuine Cantonese priorities. Explicitly indicate when there are none. | Phase 2. |

## Open decisions

The following are proposed implementation policies or questions for confirmation. The named roles own the decisions or bring evidence to Kakit.

| ID | Decision and proposal | Owner and timing |
| --- | --- | --- |
| OD01 | Confirm provider and delivery format, then verify timing, aids, task format, replay and scoring with that provider. Use the sourced Pushkin sample as the provisional reference. Confirm blueprint order, timings (including instructions and breaks), counts, media substitutions, navigation and scoring/rubric configuration before building the Phase 2 mock. | Kakit chooses provider and approves deviations. Solution Architect proposes blueprint. QA verifies source-to-config traceability. |
| OD02 | Confirm weak-topic eligibility filters, latest outcome per stable question/topic, deterministic ties and general fill/fallback. | Kakit and Tech Lead before Phase 1 analytics acceptance. |
| OD03 | Confirm practice transcript gate across all served scored questions and the offline revision approval record. Identify a qualified human reviewer for Russian B2, keys and Cantonese explanations. | Tech Lead and human content reviewer before Phase 1 seed publication. |
| OD04 | Confirm one first-review card per stable question, count semantics for Phase 1, learner timezone and the proposed daily SM-2 qualities, ease formula, rounding and date arithmetic. | Kakit and Tech Lead before the corresponding Phase 1 count and Phase 2 scheduler acceptance. |
| OD05 | Confirm deadline boundary, reconnect and autosave conflict behavior, late local edit handling and how final submission follows section timeouts. | Solution Architect and QA before Phase 2 mock acceptance. |
| OD06 | Prove playback checkpoint verification and resume on supported browsers. Confirm recovery mechanism, treatment of non-final interruptions in any multi-play ruleset and handling if a checkpoint cannot be verified. | Tech Lead and QA before Phase 2 mock acceptance. |
| OD07 | Choose the LLM provider/model, grading schema and rubric versions, provider retention settings, timeout/recovery policy and rubric calibration process. | Kakit and Tech Lead before Phase 2 grading, and before Phase 1 validation for any model used on seeds. |
| OD08 | Pick the Cloudflare framework path and private authentication mechanism. Confirm account limits, costs, data location and retention. Domain is optional. | Kakit and Tech Lead before the relevant scaffold and deployment work. |

### OD08 local proof

The approved local proof uses SvelteKit on Workers with Static Assets and a server-verified Access application assertion. The exact signed subject maps to one internal learner. Wrangler supplies isolated D1 and R2, and the verification harness supplies synthetic records, test media and ephemeral signing keys. The [local verification guide](LOCAL-PROOF.md) records setup and scope. The account and deployment decisions in OD08 remain open.
