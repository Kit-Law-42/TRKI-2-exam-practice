# Russian B2 Exam Practice

A standalone, single-user study app for Kakit. Exam content is in Russian at B2 level, explanations and UI copy are in Cantonese (Traditional Chinese), and vocabulary can include German glosses. The app owns its database and has no dependency on Muse or the daily-news Space. See [optional integrations](docs/ARCHITECTURE.md#optional-integrations).

## Exam target

Kakit confirmed TRKI-2 (ТРКИ-II, B2): лексика и грамматика, чтение, аудирование, письмо, говорение. Pushkin Institute materials are the provisional design reference while the actual provider and delivery format are open. Phase 2 mock results report sections and feedback, including a typed-speaking proxy, without an aggregate score or pass estimate. The profile model leaves room for future providers or exams. A telc profile requires a separate decision. See [exam reference and app assumptions](docs/SPEC.md#5-mock-exam) and [Phase 0.4 decisions](docs/DECISIONS.md#phase-04-approved-decisions).

## Read order

1. [AGENTS.md](AGENTS.md) for working and Git rules.
2. [Product specification](docs/SPEC.md) for learner behavior and exam provenance.
3. [Decisions](docs/DECISIONS.md) for approved decisions, proposals and owners.
4. [Architecture](docs/ARCHITECTURE.md) for the logical schema and service contracts.
5. [Tasks and acceptance](docs/TASKS.md) for phase gates and planned checks.
6. [Prompt templates](prompts/) and the [pending prompt changes](docs/ARCHITECTURE.md#pending-prompt-changes) before generation, validation or grading is implemented.

## MVP completion

- Phase 1 delivers reviewed content, grammar, reading and listening practice, a mistake book and dashboard.
- Phase 2 adds writing, typed speaking, daily SM-2 reviews for mistakes and vocabulary, and a timed TRKI-2-style mock.
- All [Phase 1 and 2 acceptance criteria](docs/TASKS.md) pass.

## OD08 local proof

The [local verification guide](docs/LOCAL-PROOF.md) covers the SvelteKit Worker, loopback Wrangler run, synthetic Access assertions, isolated D1 and R2 fixtures, and cleanup. It exercises the foundation ahead of Phase 1 acceptance.
