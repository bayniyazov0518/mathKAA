# MathKAA tasks

| Task | Status | Agent / branch | Acceptance check |
| --- | --- | --- | --- |
| Shared Antigravity and Codex workflow | Done | Codex / PR #1 | Merged into `main` at `21dfeca`. |
| Reproducible static checks | Done | PR #2 | Merged into `main` at `bac8a65`. |
| Browser smoke automation | Done | PR #3 | Merged into `main` at `4a69031` after static and browser CI passed. |
| KAALab documentation alignment | Done | PR #4 | Merged into `main` at `4024bcf`. |
| LAB-001 Natural Numbers | In review | Codex / `feature/lab-001` | Verify normal catalog viewer launch, supported interactions, localization, edge cases, and browser checks. |
| LAB-001 studio UI refinement | In review | Codex / `feature/lab-001` | Six tabs, place-value presentation, localized assessment and focused desktop/mobile interaction checks. |
| LAB-002 Integers | Done | PR #6 | Merged into main at `a853fde`. |
| LAB-003–005 | In review | Codex / `feature/labs-003-005` | Verify signs, absolute value, sorting and catalog launch/return. |
| Translation export sync | Done | Codex / `test/automated-quality-checks` | `translations.js` is canonical. JSON exports had HTML entities in 20 values. Literal catalog text is restored and the strict parity test passes. |
| Incremental `app.js` modularization | Backlog | Unassigned | Use the regression checks to preserve the existing flows and browser storage compatibility. |
| KAADoska v3.1.0 | In review | Codex / `feature/kaadoska-3.1.0` | Validate graph parsing and drawing, ink erasure, history, local storage, pointer cancellation and fullscreen. |
| KAADoska v3.2.0 | In review | Codex / `feature/kaadoska-3.2.0` | Object editing, page isolation, viewport, pressure, migration and localization validated. |
| KAADoska v3.3.0 | In review | Codex / `feature/kaadoska-3.3.0` | Drafting, linked geometry, graph analysis and formula rendering validated. |
| KAADoska v3.4.0 | In review | Codex / `feature/kaadoska-3.4.0` | Board recording, exports, project import and embedded images validated. |
| KAADoska v4.0.0 | In review | Codex / `feature/kaadoska-4.0.0` | Library, classroom tools, storage, accessibility and media regressions validated. |

| KAAQural v3.0 Professional Phase 1 audit | Done | Codex / main (`09677b1`) | Preserve 48 IDs and launch paths. Add failing locale and native fullscreen coverage before pilot migration. |

| KAAQural v3.0 Professional Phase 2 pilot | Validated locally | Codex / `feature/kaaqural-v3-pilot-001-005` | Five standalone tools, live KAA/UZ/RU, fullscreen state, microphone cleanup, CSV and regression suites validated. |

| KAAQural v3.0 Professional Phase 3 | Validated locally | Codex / `feature/kaaqural-v3-pilot-001-005` | Integrate QR-006–010, retain QR-001–005, and reproduce the supplied calculator and formula QA. |

| KAAQural Professional Package 03 | Release QA passed locally | Codex / `feature/kaaqural-v3-pilot-001-005` | QR-009–020 offline and same-origin bridge delivery, image transforms, persistence and regression QA. |

Before starting, record the assigned agent, branch, scope and acceptance checks. Move the task to review when the diff and verification results are ready. Record blockers and unfinished work in [HANDOVER.md](HANDOVER.md).
