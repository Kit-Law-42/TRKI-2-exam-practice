# Tasks and acceptance criteria

All checkboxes and acceptance cases below are planned. Cases marked proposed use the candidate policy in [DECISIONS.md](DECISIONS.md#open-decisions). Confirm the policy and adjust its fixtures before the related implementation is accepted. Use only reviewed content for learner-facing fixtures. Synthetic IDs, clocks and failure injection are for test harnesses.

## Phase 0.4 — Requirements and architecture

- [ ] Reconcile the README, specification, architecture, tasks and decision record. Document prompt mismatches for the applicable build phases.
- [ ] Review the six QA areas below and verify primary exam references, product assumptions, phase gates, logical schema, service boundaries, material risks and owners.
- [ ] Have QA validate and the Solution Architect review the same pushed commit under [AGENTS.md](../AGENTS.md#git-workflow). Implementation runs under later phase tasks.

| QA area | Decisions / policy to verify | Later acceptance cases |
| --- | --- | --- |
| QA1. Provider rules and simulation boundaries | D01, D07, OD01. [Source evidence and app settings](SPEC.md#5-mock-exam) | P2-01, P2-04 |
| QA2. Review scheduling and dates | D05, OD04. [Phase 1 count and Phase 2 scheduler](ARCHITECTURE.md#daily-review-scheduling) | P1-04, P2-02 |
| QA3. Weak-point analytics and selection | D02, OD02. [Window, ranking and fallback](SPEC.md#3-dashboard-and-weak-point-drills-d02) | P1-05 |
| QA4. Reviewed content, revisions and disclosure | D03, D04, OD03. [Publication gates](ARCHITECTURE.md#content-publication) | P1-02, P1-03, P1-06, P2-04, P3-01 |
| QA5. Append-only state, retries and exam recovery | D06, D07, OD05, OD06. [Service contracts](ARCHITECTURE.md#services-and-durability), [playback](ARCHITECTURE.md#exam-playback-and-recovery) | P1-06, P2-02, P2-03, P2-04, P2-05 |
| QA6. Versioned grading, feedback and recovery | D08, D09, OD07. [Grading](ARCHITECTURE.md#grading-and-recovery), [prompt gaps](ARCHITECTURE.md#pending-prompt-changes) | P2-04, P2-06, P2-07 |

## Phase 1 — Core practice

- [ ] Scaffold the TypeScript app, Cloudflare D1 + Drizzle, Tailwind, dark mode and single-user auth. Include local setup, deployment command and `.env.example`.
- [ ] Implement logical schema and migrations needed for Phase 1. Build idempotent seed import with independent validation and offline human approvals per revision.
- [ ] Seed at least 300 grammar MCQs, 20 distinct reading passages and 20 distinct listening recordings with matching MP3/transcripts and scored questions, and 15 writing and 15 speaking prompts. Store Cantonese explanations for objective answers.
- [ ] Deliver 10-question drills, weak-point drill and reading/listening practice. Record attempts and mistakes append-only. Add dashboard counts, analytics and first-review readiness.

| Case | Planned acceptance |
| --- | --- |
| P1-01 Core path | From a fresh clone, install, migrate and seed using the documented local setup. At a mobile viewport, finish a 10-question drill. Commit a wrong answer and see the reviewed key, grammar point and Cantonese explanation. The mistake book and dashboard values match committed D1 records. Verify dark mode and MCQ keys 1–4. |
| P1-02 Seed inventory (D03, D04) | Audit the published revision manifest: ≥300 distinct grammar questions, ≥20 distinct passages and ≥20 distinct recordings, each linked to at least one approved scored question, and ≥15 distinct prompts of each productive section. Test the count with 20 scored questions attached to one passage and with one recording published under several revisions. They contribute one passage and one recording. Exclude an unscored stimulus. Repeat the seed import and compare IDs, evidence and counts. |
| P1-03 Publication (D04, OD03) | Confirm the AI solve payload contains no author key, explanation or answer-revealing metadata. A disagreeing solution, incorrect explanation, unreviewed productive prompt, audio/transcript mismatch or missing human approval blocks publication. Replace a passage or recording revision and try to attach an old approved question to it. Require fresh evidence. Verify an initial item can be published from exact offline approvals without the Phase 3 UI. |
| P1-04 First-review count (D05, OD04) | Record two wrong attempts on one stable question and one on another. Under the proposed card identity, show two ready cards, with three historical mistake events. Phase 1 exposes a due count and has no rating actions or computed future review dates. |
| P1-05 Drill selection (D02, OD02) | With a frozen server clock, include an attempt just inside the rolling 30 days and exclude one exactly at the lower bound. Four distinct question IDs plus a repeat leave a topic ineligible. A fifth unique question qualifies it. Verify the newest eligible outcome per question/topic, a tie at 4/8 vs 3/6 decided by sample size, and a 3/6 tie decided by stable topic ID. Test multi-tag deduplication, 10 distinct question IDs, general-pool fill, no-signal fallback and unavailable state if the pool totals fewer than 10. |
| P1-06 History and practice gate (D04, OD03) | Replay an answer request and race two duplicate commits. Expect one attempt, one outcome and at most one mistake per original judgment. Change the question or key via a successor and confirm old attempts still read the old revision. Append a judgment correction linked to its predecessor and keep both. For two served questions under one recording, allow replay and withhold the transcript API until both commits succeed under the proposed gate. |
| P1-07 Privacy (OD08) | Check unauthenticated and cross-learner access to learner state, media and review routes. Inspect production assets and logs for secrets, tracking scripts and learner payloads. Validate that the selected single-user auth closes private data to unauthenticated requests. |

Phase gate: pass Phase 1 before proceeding to Phase 2 or Phase 3. Record evidence with the implementation commit.

## Phase 2 — Daily review, writing, typed speaking and mock

- [ ] Add daily SM-2 scheduling and mixed due queue for mistakes and saved vocabulary, preserving Phase 1 history. Add save-from-reading/listening/feedback and card review.
- [ ] Add writing and typed-speaking drafts, saved responses, reviewed B2 examples and server-side versioned rubric grading with validated JSON and recoverable errors.
- [ ] Deliver the timed five-section mock with pinned versioned content and rules, private media grants, section results and review after final submission, and per-section results history. Finalize provider/blueprint assumptions, deadline behavior and supported-media evidence before mock acceptance.

| Case | Planned acceptance |
| --- | --- |
| P2-01 Ruleset (D01, D07, OD01) | Trace each configured section's time, count, media and playback rules, scoring settings and disclosure policy to the source reference or a documented adaptation. Start a mock, change the published blueprint and show that the started mock retains its original content, times, play limits and rubric versions. Check that the learner sees the provisional/mock and typed-speaking labels. |
| P2-02 SM-2 (D05, OD04) | With the candidate mapping and `Europe/Berlin`, review cloned new cards on 2026-03-28: Again, Hard, Good and Easy all yield 2026-03-29. Ease values are respectively 2.50, 2.36, 2.50 and 2.60. For the Good card, rate Good on 2026-03-29 (due 2026-04-04), Hard on 2026-04-04 (6 × 2.36 rounded up to 15 days, due 2026-04-19), and Again on 2026-04-19 (due 2026-04-20 with ease 2.36 and reset streak). Verify first-review backfill, overdue cards, the same behavior for vocabulary and mistakes, local midnight and DST, and no double transition after retries or competing ratings. |
| P2-03 Deadline and offline (OD05) | Save an answer before the server deadline. Reload with a changed device clock and see the same acknowledged response and deadline. At equality with the deadline and after it, reject new section saves and lock the acknowledged answer. Drop network during editing, recover an eligible save before the deadline, and test that a late unsynced edit is excluded. Retry after a lost final-submit response and get the same submission. Race a second tab to confirm one finalization. |
| P2-04 Mock disclosure and scores (D07, D08) | Before final submission, query the API for key, explanation, transcript, B2 example, score and grade feedback after an individual section closes. They remain sealed. Finish all five sections and submit. Confirm section results/feedback, typed-speaking label, review and per-section history, with no aggregate or pass estimate. Force a missing grade and verify pending/unavailable status with blank value. Append a corrected section result with a supersedes link and confirm the original score remains. |
| P2-05 Playback recovery (D06, OD06) | With one allowed presentation, start once despite duplicate requests. Interrupt at a server-verifiable position, reload before the deadline, resume the same grant and show unchanged play count/deadline. Check that unapproved seek, stale lease and a different asset are denied. Repeat with no verifiable position, and with an otherwise valid checkpoint after the deadline. Preserve each session as incomplete and offer a fresh mock with a different ID. Run the scenarios on supported desktop and mobile browsers with induced connectivity loss. |
| P2-06 Practice grading recovery (D08, OD07) | Save a productive response, then inject timeout and malformed provider results. In each failing case the error view retains the original response with a blank grade and immediately offers its reviewed B2 example when available. With no example, show the error and retry. A retry writes a linked request against the same response and attempt. Simulate a disconnect and stale provider completion, then recover without replacing saved content or publishing duplicate results. Edit and resubmit to test new response version linkage. |
| P2-07 Feedback (D09, OD07) | Grade reviewed fixtures representing no genuine issues and submissions with one, two or three priorities. An empty successful array renders an explicit Cantonese none message. Reject a fourth priority or invalid criterion value. Check that all rendered priorities are actionable and trace to real issues in the text, alongside rubric scores and Cantonese grammar explanations for actual corrections. |

Phase gate: the selected Phase 2 policies and all acceptance cases pass before MVP completion.

## Phase 3 — Generation pipeline and extras

- [ ] Provide the admin generation, independent validation and human review queue, using the same publication gate as initial seed loading.
- [ ] Evaluate speech-to-text accuracy before adding speaking audio recording and transcript grading. Evaluate pronunciation separately before enabling a score.
- [ ] Consider manual daily-news import, API integration and Telegram review reminders if requested. A telc B2 profile is out of scope unless Kakit requests it.

| Case | Planned acceptance |
| --- | --- |
| P3-01 Publication (D04) | Run a generation batch and obtain an auditable validation report, including blind solve and key/explanation review. Confirm missing or rejected validation, missing human approval and edited-after-approval revisions stay out of practice and exam selection. An approved group publishes only the exact reviewed versions. |
| P3-02 Speaking evaluation | Use reviewed Russian B2 samples and compare transcript fidelity and rubric behavior against human expectations before enabling audio grading. A failed evaluation leaves typed practice available. |

See [open decisions and owners](DECISIONS.md#open-decisions) and [implementation risks](ARCHITECTURE.md#feasibility-and-risks).
