# Engineering verification

## Match evidence to the claim

Start with the requirement or acceptance case and state the expected observation. Keep a routine check short. Record the setup and steps when another person needs them to repeat the result.

| Claim | Evidence |
| --- | --- |
| Documentation is accurate and navigable | Inspect the changed text against its source and resolve changed relative links and heading fragments. Check the diff scope and whitespace. |
| A user-visible behavior works | Run the affected flow through its normal UI, API or CLI entry point. Observe the relevant response or screen and verify persisted outcomes when the claim includes them. |
| A constraint holds | Exercise a valid input and a relevant rejected or boundary case. Check for unintended writes if the operation can mutate state. |
| Appearance or performance meets a target | Capture the relevant viewport and state for appearance. Use comparable inputs, environments and measurements for performance. |

A passing build supports a build claim. A screenshot supports the visible state it captures. Scope findings to the revision, environment and actions observed. Trace the relevant code and data flow before diagnosing a cause. Label a suspected cause as a hypothesis until evidence distinguishes it from plausible alternatives.

For a bug fix, reproduce the failure on the starting revision and repeat the same steps on the changed revision. Record the observed failure and the corrected result. If reproduction is blocked, record the missing prerequisite and which conclusion is still uncertain. Check a neighboring behavior or invariant that the fix could break. Use existing checks where they cover the risk.

## Discover and run checks

Use the [README](../README.md), [task acceptance cases](TASKS.md), tracked files and any checked-in scripts or CI definitions to find the available setup, run and test commands. Verify that the command and its prerequisites are present before running it. Record each check as `passed`, `failed`, `blocked` or `planned`. A blocked check identifies the missing tool, access, fixture or environment and the claim it leaves open. A substitute check gets credit only for the evidence it produces.

### Documentation-only checks

The requirements-stage tree contains Markdown documentation and prompt templates. From a committed candidate, run these Git checks from the repository root. Substitute the actual commit IDs for `<base>` and `<revision>`.

```text
git ls-tree -r --name-only <revision>
git diff --name-status <base> <revision>
git diff --check <base> <revision>
git diff --no-ext-diff <base> <revision>
```

Use the tree listing to identify available tooling. Compare the changed paths to the authorized scope. A successful whitespace check has exit status 0 and no output. Read the patch for wording, requirements, phase and review gates, and privacy. For each changed relative Markdown link, resolve the path from the source file's directory. At the candidate revision, `git cat-file -e <revision>:<resolved-path>` checks whether the repository-relative target exists. Open any referenced heading in the target to verify the fragment. Inspect the rendered link when a Markdown viewer is available.

For a routine positive case, follow the [AGENTS.md workflow](../AGENTS.md#workflow) link from this guide and its link back here. Both files and the `workflow` heading should resolve. To exercise rejection without editing files, hold `docs/verification-example-missing.md` as an in-memory target and pass it to the same Git existence check. Expect a nonzero exit if the path is absent. Recheck that the real target succeeds. This checks target existence only. External link availability and application behavior require separate evidence.

### First Phase 1 flow to verify once reachable

P1-01 in [Phase 1 acceptance](TASKS.md#phase-1--core-practice) is planned. Once the scaffold and reviewed fixtures are present, find the actual local startup, migration and seed instructions in the README and tracked configuration. Find the drill entry in the implemented navigation and trace it through the answer handler to persistence and the mistake book and dashboard. Confirm prerequisites in an isolated local test environment. Record the verified route, setup and fixture revision for the next run.

At a mobile viewport, open the drill through normal navigation, finish 10 questions from reviewed fixtures, and commit a known wrong choice. Verify the reviewed key, grammar point and Cantonese explanation after the answer commits. Compare the mistake book and dashboard to the corresponding committed local records. Exercise dark mode and MCQ keys 1–4 as specified by P1-01. Record actual observations against each expectation. If any entry point, fixture or tool is missing, record the affected steps as blocked and leave Phase 1 acceptance open.

## Evidence and handoff

Use isolated test data such as synthetic identifiers, fixed clocks and injected failures. Learner-facing Russian questions and explanations still require independent validation and approval on the exact revision under [content publication](ARCHITECTURE.md#content-publication). Use test-only storage for writes. Preserve append-only history and describe how the isolated test state was handled.

Treat GitHub as public and app data as private. Review outgoing patches, commit author and committer fields, messages and shared evidence for secrets, personal details, machine paths, correspondence, real learner data and private identities. Share relative paths and sanitized observations. Keep private captures and logs in an authorized private location.

Copy only the fields needed for the claim, with enough detail to repeat the check.

```text
Claim or acceptance case:
Revision (full SHA and baseline if comparing):
Setup (tool versions, environment and fixture prerequisites):
Inputs and steps (commands or user actions):
Expected result:
Actual result and status:
Evidence (sanitized output or accessible artifact):
Cleanup (test state and artifacts):
Limitations (blocked or planned checks and claims left open):
```

### Before handoff and review

- Confirm the authorized scope and candidate revision. Provide the full base and verified remote head, a summary of the patch, commands and observed results, and remaining limitations.
- Check the evidence against each claim. Review code and architecture separately from functional results. Review regressions and relevant product, phase and privacy requirements.
- Follow the [Git workflow](../AGENTS.md#git-workflow). QA independently validates the exact pushed SHA and the Solution Architect reviews the same SHA. Both checks must pass before the Tech Lead creates a PR targeting `main`. Repeat both checks if the pushed SHA changes. Merging into `main` requires explicit approval.
