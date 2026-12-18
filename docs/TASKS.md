# Tasks & Acceptance Criteria

## Phase 1 — Core practice (MVP)
- [ ] Repo scaffold: TS app, SQLite+Drizzle, Tailwind, dark mode, `.env.example`, README setup
- [ ] Schema + migrations per ARCHITECTURE.md; idempotent seed script
- [ ] Seed bank: ≥300 grammar MCQ across tagged points, ≥20 reading, ≥20 listening (MP3+transcript), ≥15 writing, ≥15 speaking prompts — all validated, Cantonese explanations
- [ ] Grammar drill (10Q), weak-point drill, instant Cantonese feedback
- [ ] Reading + listening practice (replay + transcript in practice mode)
- [ ] Attempts recorded append-only; mistake book auto-populated
- [ ] Dashboard: per-section accuracy, weak points, due reviews
Acceptance: fresh clone → install → seed → drill works on mobile viewport; wrong answer appears in mistake book with explanation; dashboard numbers match attempts in DB.

## Phase 2 — SRS, writing, mock
- [ ] SRS scheduler (SM-2/FSRS) for mistakes + vocab; daily due queue UI
- [ ] Vocabulary save-from-text + card review
- [ ] Writing module with LLM rubric grading (structured JSON, zod-validated, honest error state)
- [ ] Speaking module (typed) with model answers
- [ ] Mock exam: timed sections, exam rules, submit → section scores + review; results history
Acceptance: mock completes end-to-end with timer enforcement; writing grade returns rubric + corrections or a clear error, never a fabricated score; SRS due dates advance correctly on review.

## Phase 3 — Generation pipeline & extras
- [ ] Admin question generation + validation + review queue
- [ ] Speaking audio record + STT grading (evaluate accuracy first; ship only if usable)
- [ ] telc B2 exam profile
- [ ] Optional: daily-news text import, Telegram review reminder
Acceptance: generated questions cannot reach exam mode without approval; pipeline run produces reviewable batch with validation report.

## Open questions for Kakit
- TRKI-2 or telc B2 as primary target? (default TRKI-2)
- Deploy target: home server, VPS, or Vercel+hosted DB?
- LLM provider/API key for grading and generation?
