# MathKAA tasks

| Task | Status | Agent / branch | Acceptance check |
| --- | --- | --- | --- |
| LAB-FACTORY-004A Professional Geometry | Release PR review | Codex / `codex/lab-factory-004a` | Owner-review QA passed for LAB-061–070. Verified candidate hashes, synchronized SVG and original players, KAA/UZ/RU, Chromium responsive and offline operation, SVG exports, and three host returns. |
| SAB-RELEASE-002 (Grade 5 Public Content) | Release PR ready | Antigravity / `antigravity/sab-release-002-public-content` | Audited & remediated all `13` chapters / `65` lessons / `1,073` slides (`37` P1 + `28` P2) for public release (`original_mathkaa_public_verified`), `0` textbook citations/stories, `39/39` public `KAASabaq` tests, Chrome QA, `validate-content.mjs`, `static.mjs`. |
| Browser tab logo | Owner review | Codex / `codex/mathkaa-favicon` | Use the official SVG favicon at the GitHub Pages project path. |
| LAB-ADAPT-002 | PR review | Codex / `codex/lab-adapt-002` | Supplemental models for LAB-007–010. Existing engine and host contracts preserved. LAB-009 GCD definitions checked in KAA, UZ and RU after the wording correction. |
| LAB-ADAPT-PILOT v0.2 | Owner review | Codex / `antigravity/lab-adapt-pilot-v02` | Adaptive object grouping in LAB-006 and four fraction models in LAB-011. Pilot QA covered 143 fraction pairs per model, 4,004 rendered animation states, canonical routes and host returns. |
| LAB-RESTORE-001 (LAB-001–005) | Merged PR #26 (`77602b7`) | Antigravity / `antigravity/lab-restore-001-professional` | Restored original 6-tab professional studios (`modules/kaa-lab/catalog-150.js`, `modules/kaa-lab/01-arithmetic/lab-001-ui.js`), `LAB-001..005` math `5/5`, GitHub CI PASS. |
| SAB-RELEASE-001 (SAB-020 `v0.5.9`) | Merged PR #25 (`43ba233`) | Antigravity / `antigravity/sab-release-001-v059` | Publication-safe `KAASabaq v0.5.9` engine, Ch 07–13 models (`46` specs), focused player, `C10–C19` & `28`-slide schema, `uniqueItems`, `slideId:itemId` restore, `UIX-001`..`005`, GitHub CI PASS. |
| SAB-009 | Merged PR #24 (`2effc755`) | Antigravity / `antigravity/sab-009-kaasabaq-v040-release` | Public engine & `MathKAALessonHostV1` integration verified (`validate-workspace`, `tests/static.mjs`, `kaa-sabaq` synthetic unit tests, Chrome checks, GitHub CI). Textbook-derived content stays local pending rights clearance. |
| CRE-004EF + QURAL-QA-FINAL | Merged in `c1ca068` | Codex / `codex/cre-004ef-final-qural-audit` | QR-046/047 Professional, safe 01–40 display order and 40-tool audit. Closure requires owner-approved merge and post-merge verification. [Release and QA](docs/ai/CREATIVE_PACK_04EF.md). |
| CRE-004BCD Wheel, Probability & Blocks Professional | Pull request review | Codex / `codex/cre-004bcd-wheel-probability-blocks` | QR-041–043 and QR-045, 40 active tools, historical storage and favorites, offline Chrome, and KAASabaq return. [Release, QA and screenshots](docs/ai/CREATIVE_PACK_04BCD.md). |
| CRE-004A Abacus & Trigonometry Professional | Pull request review | Codex / `codex/cre-004a-abacus-trigon` | QR-044 and QR-048 Professional tools, legacy URLs and storage, math and browser QA, KAASabaq dock, and manual PNG import. [Compatibility, release, QA and evidence](docs/ai/CREATIVE_PACK_04A.md). |
| VIS-003 Visual & Search Professional Pack 03 | Pull request review | Codex / `codex/visual-search-pack-03` | QR-038, QR-039, both catalog search surfaces, offline and locale coverage, manual PNG imports and KAASabaq return. [Release, QA and evidence](docs/ai/VISUAL_SEARCH_PACK_03.md). |
| GEO-002 Mathematics & Geometry Professional Pack 02 | Pull request review | Codex / `codex/geometry-pack-02` | Integrate QR-021–024 and QR-029 on PED-001. Five math groups, 15 Chrome groups, Bridge v1, lesson return and platform regressions passed. [Release, QA and evidence](docs/ai/GEOMETRY_PACK_02.md). |
| ORAY-001 Compact Interactive Hero | Reconciling with ASM-003 | Antigravity / `antigravity/oray-001-integrated` | Reconciled onto `1a99c2d` (post-ASM-003). Compact two-tab hero card (`KAAOray v3.1.0`), 10 verified registry models, 100 validated puzzles, 8 Light/Dark desktop & mobile captures, 360px shift `105px → 10px`. [QA report](docs/ai/ORAY-001.md). |
| QA-001 Assessment Browser Fixture Compatibility | Proposed follow-up | Unassigned | Update `tests/assessment-browser.mjs` local module allowlist regex to include `media.mjs` (added by ASM-002 in `b60f06c`) so the shared assessment browser fixture stops returning HTTP 404. |
| ASM-003 KAAOyın game relocation | Done | Codex / PR #14 | Merged into `main` at `1a99c2d`. Four localized games in KAAOyın, original assets and launch paths, ASM-002 and KAABaha smoke. |
| ASM-002 Assessment authoring | Owner review | Codex / `codex/asm-002-assessment-authoring` | Multi-question editing, raster uploads and visual math with scoring and package compatibility. |
| FND-003 Storage Reliability | Owner review | Codex / `codex/fnd-003-storage-reliability` | Denial, quota, invalid records, language switching, assessment handoff and platform regressions. |
| KAD-UI-001 Stage A | Accepted | Codex / `codex/kad-ui-001-creative-professional` | Control inventory, 12 findings, Chrome baseline evidence and repair plan. [Audit](docs/ai/KAD-UI-001.md). |
| KAD-UI-001 Stage B | Accepted | Codex / `codex/kad-ui-001-creative-professional` | D01–D12 functional repairs and dedicated browser regressions. [QA and evidence](docs/ai/KAD-UI-001_STAGE_B_QA.md). |
| KAD-UI-001 Stage C | Accepted | Codex / `codex/kad-ui-001-creative-professional` | Floating Glass + Soft 3D controls, touch and keyboard QA, and retained D01–D12 coverage. [QA and captures](docs/ai/KAD-UI-001_STAGE_C_QA.md). |
| KAD-UI-001 Stage D | Owner review | Codex / `codex/kad-ui-001-creative-professional` | v4.1.0 final regressions, answer privacy and readability, LAB-004 investigation, and screenshot evidence. [Final QA](docs/ai/KAD-UI-001_STAGE_D_QA.md). |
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
| QURAL-MOD-004 / QR-030 KAAPikir 3.0.0 Professional | Release review | Codex / `codex/qr-030-kaapikir-professional` | 8 math and 8 Chrome groups passed. Board and lesson flows verified. QA-001 reproduces on the baseline. [QA and evidence](docs/ai/QR-030_QA_REPORT.md). |
| QURAL-MOD-004 / QR-031 KAABulıt 3.0.0 Professional | Release review | Codex / `codex/qr-031-kaabulit-professional` | Unicode analysis, seeded collision-safe layout, exports, lesson and board integration, and local QA. [QA and screenshots](docs/ai/QR-031_QA_REPORT.md). |
| PED-001 Pedagogical Pack 01 | Merged | Codex / PR #18 | Merged at `7f3bee0`. QR-025/032/033, eight scoped retirements, and six categories with stable IDs. [Inventory, audit and QA](docs/ai/PEDAGOGICAL_PACK_01.md). |

Before starting, record the assigned agent, branch, scope and acceptance checks. Move the task to review when the diff and verification results are ready. Record blockers and unfinished work in [HANDOVER.md](HANDOVER.md).

## ASM-001 professional assessment

- **Agent and stage** Codex. Stage D accepted. Stage E verified and authorized for GitHub release, subject to passing checks and normal merge rules.
- **Base** `7fc101bbc377245967246e43ddf9e8f3d5c1cb68`
- **Branch and worktree** `codex/asm-001-assessment-professional` at `C:/Users/user/.codex/worktrees/asm-001-assessment-professional/mathKAA`
- **Editable** `modules/shared/assessment/`, `tests/assessment.mjs`, `tests/assessment-browser.mjs`, `docs/ai/ASM-001.md`, `docs/ai/HANDOFF.md`, `HANDOVER.md`, `TASKS.md`.
- **Stage C editable** KAASınaw workspace files, the minimal registration in index.html, canonical UI strings and generated locale mirrors, browser test fixtures and handoff documentation.
- **Stage D editable** KAABaha workspace, additive loader and localizations, existing safe assessment adapter, tests and handoff. Acceptance covers both required browser workflows, legacy compatibility and storage failures.
- **Protected** Registry, shared application logic and protocols, existing module assets and legacy browser records. Keep all 17 route entries. Legacy-file deletion and persisted-data migration require separate owner approval.
- **Dependency at ASM-001 release** Shell-wide storage fallback is tracked in FND-003. KAASınaw uses the Stage B injected storage adapter and displays session-only warnings.
- **Acceptance and tests** Document the legacy behavior and migration plan, add the standalone versioned engine, and verify scoring, persistence failure paths and existing read-only regressions. Stage C acceptance covers authoring, bank, timed delivery, results, storage, locales, accessibility and legacy regressions. See [Stage C QA](docs/ai/ASM-001.md#stage-c-qa) and the canonical handoff.
- **Stage E evidence** Both professional workflows, storage replay and recovery, locale and layout checks, legacy regressions and browser screenshots are recorded in the [final QA report](docs/ai/ASM-001_FINAL_QA.md).
