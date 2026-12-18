# Architecture

## Stack (recommended, Codex may justify alternatives)
- TypeScript, Next.js (App Router) or SvelteKit; server actions/API routes for grading and SRS.
- SQLite + Drizzle ORM (MVP; schema portable to Postgres).
- Tailwind CSS. Dark mode.
- Audio: static MP3 files in object storage or repo `public/audio` for MVP.
- LLM: provider-agnostic server-side client, key via env (`LLM_API_KEY`, `LLM_MODEL`).

## Data model (core tables)
- `questions`: id, exam_profile, section (grammar|reading|listening|writing|speaking), type, stem, options JSON, answer_key, explanation_yue, grammar_tags JSON, difficulty, source, validation_status, created_at
- `texts`: id, kind (reading|listening), title, body, audio_url, transcript, source
- `question_texts`: question_id, text_id (reading/listening items belong to a text)
- `attempts`: id, question_id, session_id, chosen_answer, is_correct, time_ms, mode (practice|exam|review), created_at — append-only
- `sessions`: id, kind (drill|weak|section|mock), section, started_at, finished_at, score JSON
- `mistakes`: id, question_id, attempt_id, grammar_tags JSON, srs_due_at, srs_interval, srs_ease, lapses, resolved_at
- `vocab`: id, word, stress_form, meaning_yue, gloss_de, example_ru, srs_due_at, srs_interval, srs_ease, created_at
- `writing_submissions`: id, prompt_id, draft, graded JSON (rubric scores, corrections, rewrite), created_at
- `mock_results`: id, session_id, section_scores JSON, passed_estimate, created_at

## SRS
SM-2 minimum; FSRS preferred if a maintained TS lib fits. One scheduler service used by mistakes + vocab. Due queue endpoint returns today's items mixed.

## Question pipeline
`generate (LLM, prompts/generate-questions.md)` → `validate (LLM second pass, prompts/validate-questions.md)` → `review queue UI (approve/reject/edit)` → `publish`. Only `validation_status=approved` questions serve in exam/mock mode; practice may use approved only too (keep it simple and safe).

## Grading
Server action takes submission + rubric prompt (prompts/grade-writing.md), returns strict JSON schema; validate with zod; on parse failure retry once, then surface error honestly (never fabricate a score).

## Optional integrations (later, not MVP)
- Daily news Russian texts import (manual paste first).
- Telegram daily review reminder (bot token via env; Kakit already runs a Telegram news channel).
- Alexa playback of listening items (he is setting up a private Alexa skill for news audio; reuse pattern later).

## Version control
Real Git repo (this is the point of the handoff): conventional commits, README with setup, `.env.example`, seed script idempotent.
