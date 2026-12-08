# MathKAA tasks

| Task | Status | Agent / branch | Acceptance check |
| --- | --- | --- | --- |
| Shared Antigravity and Codex workflow | Done | Codex / PR #1 | Merged into `main` at `21dfeca`. |
| Reproducible static checks | Done | PR #2 | Merged into `main` at `bac8a65`. |
| Browser smoke automation | In review | Codex / `test/browser-smoke` | Verify core browser flows locally and on PRs. See [TEST_REPORT.md](TEST_REPORT.md). |
| KAALab documentation alignment | Backlog | Unassigned | Update the legacy authoring guide to match the current catalog, registry and viewer. |
| First end-to-end KAALab simulation | Backlog | Unassigned | One catalog entry launches a working simulation in KAA, UZ and RU with mathematical edge cases and navigation tested. |
| Translation export sync | Done | Codex / `test/automated-quality-checks` | `translations.js` is canonical. JSON exports had HTML entities in 20 values. Literal catalog text is restored and the strict parity test passes. |
| Incremental `app.js` modularization | Backlog | Unassigned | Use the regression checks to preserve the existing flows and browser storage compatibility. |

Before starting, record the assigned agent, branch, scope and acceptance checks. Move the task to review when the diff and verification results are ready. Record blockers and unfinished work in [HANDOVER.md](HANDOVER.md).
