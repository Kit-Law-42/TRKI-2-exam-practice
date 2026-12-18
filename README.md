# Russian B2 Exam Practice — Codex Handoff

## Purpose
Build a Russian B2 exam practice web app for Kakit (Hong Kong Cantonese speaker, lives in Reutlingen, Germany; learning Russian and German at B2). Explanations in Cantonese (Traditional Chinese), exam content in Russian, German glosses where helpful.

## Important constraint
This started as a Muse "Space" idea. Muse Spaces are hosted inside Muse and are NOT a Git repo Codex can clone. Therefore this handoff targets a **standalone web app** (own repo, own DB) that Codex builds and Kakit deploys anywhere. Do not assume access to Muse internals, the daily-news Space, or its database. Integration points are documented as optional APIs in docs/ARCHITECTURE.md.

## Read order for Codex
1. AGENTS.md — working rules
2. docs/SPEC.md — product specification
3. docs/ARCHITECTURE.md — stack, data model, update mechanism
4. docs/TASKS.md — phased task list with acceptance criteria
5. prompts/ — AI generation/grading prompt templates

## Exam target
Default: TRKI-2 (ТРКИ-2, Russian official B2): лексика/грамматика, чтение, аудирование, письмо, говорение.
Keep exam profile configurable (`exam_profile: trki2 | telc_b2`) so telc Русский язык B2 can be added without schema changes. Kakit has not confirmed which exam; build TRKI-2 first.

## Definition of done (MVP)
- Five practice modules working with seeded, validated questions
- Mistake book + vocabulary spaced repetition
- Dashboard with per-section accuracy and weak grammar points
- One timed mock exam flow
- All acceptance criteria in docs/TASKS.md Phase 1–2 passing
