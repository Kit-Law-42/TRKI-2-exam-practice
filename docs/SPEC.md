# Product Specification — Russian B2 Exam Practice

The app is a private study tool for TRKI-2. [D01–D09](DECISIONS.md#phase-04-approved-decisions) record approved requirements. Policies marked proposed have associated [open decisions](DECISIONS.md#open-decisions).

## 1. Practice modules

### 1.1 Лексика и грамматика (Vocabulary & Grammar)

- TRKI-2-style multiple choice with tagged grammar points: cases (падежи), verb aspect (вид глагола), prefixed/unprefixed verbs of motion (глаголы движения), participles (причастия), gerunds (деепричастия), conditionals, reported speech, numerals and prepositions.
- After a committed practice answer, show the key, an explanation in Cantonese that references the relevant point, and the grammar-point tag. Judgment and explanation come from the served, reviewed revision.
- Offer a 10-question drill, a 10-question weak-point drill (D02), and a full-section simulation using the configured exam profile.

### 1.2 Чтение (Reading)

- Use B2-length news, announcements, ads, letters and instructions. Include main idea, detail, inference, vocabulary-in-context, and true/false/not given questions where the text supports them.
- Optional import of Kakit's Russian daily-news texts starts with manual paste. Imported content goes through the same review as other material.

### 1.3 Аудирование (Listening)

- Use pre-generated Russian MP3 dialogues and monologues, preferably Piper `ru_RU-irina-medium` if available. Each recording has a reviewed transcript and at least one scored question (D03).
- Practice allows replay and reveals the transcript after answering. Proposed group rule (OD03): reveal it after all scored questions actually served with that recording are committed. Unserved questions in the bank do not block access. Item feedback about the selected answer stays available after each committed answer. A group whose explanations would reveal other answers is split or rewritten before publication.
- Exam playback follows a pinned ruleset. A whole mock seals transcripts until final submission (D06, D07). A standalone timed section seals them until its own submission.

### 1.4 Письмо (Writing)

- Use B2 prompts such as informal letters, formal requests, opinion essays and descriptions with word-count guidance. The chosen mock blueprint determines which task types appear in the simulation.
- Grade against task completion, structure, grammar, vocabulary and register. Return rubric scores, sentence-level corrections with Cantonese explanations, a revision that preserves the learner's meaning, and zero to three genuine Cantonese priorities (D09). When there are none, state this explicitly, for example「暫時冇需要優先改善嘅地方」.
- Save drafts and separately versioned submitted responses and grades. Show progress over time.

### 1.5 Говорение (Speaking)

- Phase 2 uses typed answers to role-play, monologue and discussion prompts and grades the text against a rubric. Label it as typed practice. Use reviewed B2 examples with useful phrases highlighted.
- Phase 3 may add audio recording and speech-to-text grading after evaluating transcription accuracy. Pronunciation scoring depends on a reliable API and a separate evaluation.

### Grading recovery (D08, D09)

In practice, a grading failure leaves the original response saved with an error and blank grade. The failure view immediately offers a reviewed B2 example for that prompt revision when one is available. A retry creates a linked grade request for the same response and attempt. A learner who edits and resubmits creates a new response version, while the original and its grade history stay accessible. Mock grading status, feedback and examples follow the final-submission gate. After submission, sections awaiting grading show pending, and failed grades show unavailable with a blank value.

## 2. Mistake book and vocabulary (D05)

- Each committed wrong answer produces a mistake record pointing to the attempt, chosen answer, correct key, grammar tags and timestamp. The original attempt and mistake stay in history. After mock submission, review may reveal those mistakes.
- Phase 1 shows a due count for mistakes ready for their first review. Under the proposed OD04 interpretation, there is one ready card per stable question in the mistake book, while every wrong attempt remains a separate mistake event. Phase 1 creates no SM-2 schedule or rating actions.
- Phase 2 shares a daily SM-2 scheduler across mistakes and saved vocabulary, rated Again, Hard, Good or Easy. It includes overdue cards. Proposed date arithmetic, initialization, rating mapping and ease updates are defined under [daily review scheduling](ARCHITECTURE.md#daily-review-scheduling) (OD04).
- Vocabulary cards capture the Russian word, stress, Cantonese meaning, Russian example sentence and optional German gloss. Save from reading, listening or explanations.

## 3. Dashboard and weak-point drills (D02)

- Show per-section accuracy for the last 30 days and all time, attempt counts, per-section mock result trends, daily due reviews and a gentle streak. Accuracy uses scored responses with a defined correct/incorrect outcome. Rubric results appear as separately labelled section results. Pending, unavailable and incomplete work has no accuracy outcome.
- Weak points use a rolling 30-day window and a minimum of five distinct questions per topic. Weak-point drills have 10 questions. The following ranking and fallback policy is proposed (OD02):
  1. Use authoritative finalized, eligible grammar MCQ attempts from practice and submitted mocks in `(asOf − 30 × 24 hours, asOf]` in UTC. Exclude SRS reviews, drafts, autosaves and in-progress/incomplete mocks. For each topic and stable question ID, use the most recent eligible outcome tagged with that topic. Resolve equal timestamps by stable attempt ID. One question may count once in each applicable topic.
  2. Rank eligible topics by descending last-outcome error rate, then descending distinct question count, then ascending stable topic ID. Fill from published questions in the highest ranked topic first, then the next eligible topics. Within a topic, proposed order is previously missed, unseen, then remaining, with stable question IDs breaking ties. Deduplicate across topics and pin the selected revisions.
  3. With fewer than 10 topic candidates, fill from the published general grammar pool using the same within-pool order and say which part is general. With no eligible topic, offer a standard 10-question drill and state that there is insufficient history for weak-point ranking. If the total pool is below 10 distinct questions, show an unavailable state rather than repeat questions.

## 4. Content and publication (D03, D04)

- Initial bank minimums are 300 grammar MCQs across tagged points, 20 distinct reading passages and 20 distinct listening recordings, each with at least one scored question, plus 15 writing and 15 speaking prompts. Count stable approved live items and stimuli, with the current matching revisions. A renamed duplicate, a new revision of the same stimulus, a transcript without audio or an unscored stimulus cannot inflate the minimums.
- Every initial item, seeded or generated, requires independent AI validation and human approval of its exact revision before publication. Review reading groups with their passage and listening groups with their transcript and recording. Review each productive prompt and its rubric fit. Reviewed examples have their own approval evidence and are optional for a failed-grade offer. Validate Cantonese explanations, answer keys, natural Russian, and B2 appropriateness. Uncertain material stays out of the bank.
- Record provenance, rights to use the material, tags, difficulty, and validation and approval evidence. Use real, correct Russian and document sources. A change to scored content, tags or explanations, or to a stimulus that a question depends on, requires new evidence and leaves earlier attempts tied to the served revisions. Phase 1 uses a recorded offline approval process. Phase 3 adds the admin UI. See [content publication](ARCHITECTURE.md#content-publication).

## 5. Mock exam

### Pushkin Institute evidence (D01)

Sources checked 2026-12-23. These describe the provisional reference and have different scopes.

| Topic | What the source establishes |
| --- | --- |
| Level and overview | TRKI-II is B2, with five subtests. The institute overview lists five hours. [Pushkin Institute TRKI overview](https://www.pushkin.institute/certificates/trki/) |
| Timing and format | The posted regulation lists 5.8 academic hours for the group written component and 1 academic hour per person for speaking. Its per-subtest table agrees with the sample's test-taking times: 90 minutes for grammar (150 items), 60 for reading (25 items), 35 for listening (25 items), 55 for writing (3 tasks), and 45 for speaking (15 tasks). Those clocks sum to 285 minutes. The sample includes separate directions, audio and video stimuli, permitted dictionary use on some tasks, and examiner interaction in speaking. [Pushkin Institute regulation §§9–10.4](https://www.pushkin.institute/wp-content/uploads/2025/09/%D0%A0%D0%B5%D0%B3%D0%BB%D0%B0%D0%BC%D0%B5%D0%BD%D1%82-%D0%A2%D0%A0%D0%9A%D0%98.pdf#page=7), [institute-hosted TRKI-II sample](https://www.pushkin.institute/wp-content/uploads/2022/11/%D0%A2%D0%A0%D0%9A%D0%98-II.pdf) |
| Audio presentations | The sample's listening instructions give one presentation, with instructions for individual task groups. [TRKI-II sample listening instructions](https://www.pushkin.institute/wp-content/uploads/2022/11/%D0%A2%D0%A0%D0%9A%D0%98-II.pdf#page=20) |
| Scoring | The posted regulation gives 660 maximum points, split across grammar (150), reading (150), listening (150), writing (65) and speaking (145). It describes 66% of total points and allows a result of 60% in one subtest if the other four meet 66%. The sample describes meeting 66% in each subtest with a one-subtest 60% exception. Preserve those source statements and verify the actual provider's formula before any future pass prediction. [Regulation §§10–10.4](https://www.pushkin.institute/wp-content/uploads/2025/09/%D0%A0%D0%B5%D0%B3%D0%BB%D0%B0%D0%BC%D0%B5%D0%BD%D1%82-%D0%A2%D0%A0%D0%9A%D0%98.pdf#page=7), [sample scoring notes](https://www.pushkin.institute/wp-content/uploads/2022/11/%D0%A2%D0%A0%D0%9A%D0%98-II.pdf#page=91) |

### App behavior and open settings

- The Phase 2 mock traverses the five timed sections. At creation, pin a versioned blueprint covering order, section/task timers, counts, weights/rubrics, per-stimulus play limits and revision IDs. Seal keys, explanations, scores, transcripts and examples until final submission. Results show section scores/feedback and reviewed answers; typed speaking is identified as a proxy. No aggregate score, pass estimate or implied official certification result (D07).
- The proposed starting reference for blueprint work uses sample windows and presentation counts where applicable. Section order, instruction and break handling, dictionary/navigation rules, exact sizes, weights, audio-only substitutions for video and typed-speaking timing are open (OD01). The provider, location/format and its current timers, aids, playback, interruption protocol and scoring need direct confirmation. Any shorter mock or other adaptation must be labelled. The app recovery and disclosure rules below are product rules.
- Use server-authoritative deadlines. On a reload or reconnect, restore acknowledged responses and the existing deadlines. Proposed OD05: the commit gate accepts writes only before the deadline. Section timeout locks the accepted answers and the learner can continue to the next section. A final submission freezes the recorded answers and unlocks review even if grading is still pending. If offline, show local edits as unsynced and reconcile before the deadline. Client-only edits cannot be counted after it.
- If the final allowed play is interrupted, the playback service must verify a resumable position for that same grant and asset. Resume only from that position before the section deadline, with the original timer running and no added play. If verification fails or the deadline expires first, preserve the mock as incomplete and offer a fresh mock (D06). An incomplete draft/mock remains in history with its reason and has no score, review unlock or pass estimate. See [proposed playback mechanics](ARCHITECTURE.md#exam-playback-and-recovery) (OD06).

## 6. UI and privacy

- Use Cantonese (Traditional Chinese) for UI and explanations and Russian for exam content. Use the English word “send” for sending messages. Support dark mode, mobile layouts, keyboard shortcuts 1–4 for MCQs and session progress.
- Single learner, no public registration, analytics or third-party trackers. Keep provider keys server-side in environment secrets and keep drafts, listening access and results behind authentication. See [privacy and deployment](ARCHITECTURE.md#privacy-and-deployment).
