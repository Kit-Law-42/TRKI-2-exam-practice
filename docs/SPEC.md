# Product Specification — Russian B2 Exam Practice

## 1. Modules

### 1.1 Лексика и грамматика (Vocabulary & Grammar)
- Multiple-choice, TRKI-2 style. Grammar points tagged per question:
  cases (падежи), verb aspect (вид глагола), verbs of motion (глаголы движения, prefixed/unprefixed), participles (причастия), gerunds (деепричастия), conditionals, reported speech, numerals, prepositions.
- Instant feedback in practice mode: correct answer + Cantonese explanation + grammar-point tag.
- Session modes: 10-question drill, weak-point drill (auto from mistake stats), full section simulation.

### 1.2 Чтение (Reading)
- Texts: news, announcements, ads, letters, instructions — B2 length/complexity.
- Question types: main idea, detail, inference, vocabulary-in-context, true/false/not given.
- Optional: import texts from Kakit's daily news Russian edition (manual paste in MVP; API later).

### 1.3 Аудирование (Listening)
- Dialogues and monologues, pre-generated MP3 (Russian TTS, female voice preferred — Piper ru_RU-irina-medium matches his news audio).
- Practice mode: replay allowed, transcript after answering.
- Exam mode: play count limited per exam rules, no transcript until submit.

### 1.4 Письмо (Writing)
- Prompts: informal letter, formal request, opinion essay, description — TRKI-2 genres, word-count guidance.
- LLM grading against rubric: task completion, structure, grammar, vocabulary, register. Output: score per criterion, sentence-level corrections, rewritten version, Cantonese summary of top 3 issues.
- Save drafts and graded versions; show progress over time.

### 1.5 Говорение (Speaking)
- Situation prompts (role-play, monologue, discussion). MVP: typed answers graded like writing + model answer. Phase 3: record audio, speech-to-text, grade transcript; pronunciation scoring only if a reliable API is chosen.
- Model answers at B2 level with useful phrases highlighted.

## 2. Mistake book & vocabulary
- Every wrong answer → mistake record (question, chosen answer, correct answer, grammar point, timestamp).
- Mistake review queue with spaced repetition (SM-2 or FSRS): review due items daily.
- Vocabulary: words saved from reading/listening/explanations; card = Russian word, stress mark, Cantonese meaning, example sentence, German gloss optional. SRS scheduling shared with mistakes.

## 3. Dashboard
- Per-section accuracy (last 30 days + all time), attempts count, mock exam score trend.
- Weak grammar points ranked by error rate (min. attempts threshold).
- Due reviews today; streak (gentle, no guilt mechanics).

## 4. Mock exam
- Full TRKI-2 structure, timed per section, exam-mode rules (no feedback, listening limits).
- Submit → section scores, pass/fail estimate per section (TRKI requires ≥66% per subtest — verify current threshold at build time), full review with explanations.
- History of mock results charted.

## 5. Question generation pipeline
- Offline/admin generation: LLM drafts questions per grammar point → separate validation pass (answer key, distractor plausibility, B2 level) → human-reviewable queue → publish to bank.
- Each question stores: source (seed/generated), validation status, difficulty estimate, grammar tags.
- Target bank for MVP: ≥300 grammar, ≥20 reading texts, ≥20 listening items, ≥15 writing prompts, ≥15 speaking prompts.

## 6. UI
- Cantonese UI, Russian content, clean study-tool design, dark mode, mobile-friendly (he will use it on phone).
- Keyboard shortcuts for MCQ (1–4), progress bar in sessions.
