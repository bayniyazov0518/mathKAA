# MathKAA handover

## LAB-FACTORY-004A — Professional Geometry

Owner-review QA passed for LAB-061–070 at baseline `6ebc2e74802f7a392118fd387874b415a297bbfa`. [Release scope, QA evidence and pending checks](docs/ai/HANDOFF.md#lab-factory-004a--professional-geometry-release-review)

## MathKAA browser tab logo

The `codex/mathkaa-favicon` branch from `97d130e` adds the existing brand SVG as the platform favicon. The relative link supports the GitHub Pages `/mathKAA/` path. Awaiting publication approval.

## Active handoff — SAB-009 KAASabaq v0.4.0 Professional (Public Engine Release)

Integrates the KAASabaq v0.4.0 Universal Lesson Engine (`sabaq-v040.mjs`, `sabaq-v040.css`, `engine/*.mjs`, `models/*.mjs`, `host-adapter.mjs`, `LESSON_SCHEMA.json`, `MODEL_REGISTRY.json`), `core/storage.js` persistence, localized `KAA`/`UZ`/`RU` shell synchronization, `#kaasabaqPlayerOverlay`, and the trusted `window.MathKAALessonHostV1` launch/return bridge (`KAADoska`, `KAAQural`, `KAALab`) on top of `origin/main` (`c1ca068`). All textbook-derived Grade 5 Part 1 lessons (`6` chapters, `37` topics, `529` slides) are excluded from the public PR by the publication-rights gate (`manifest.json` -> `rightsStatus: "restricted_textbook_content_excluded_pending_clearance"`) and remain preserved locally in `D:\Visual math` and `.worktrees/sab-009-kaasabaq-v040`. Branch: `antigravity/sab-009-kaasabaq-v040-release`.

## Prior handoff — CRE-004EF Balance, Ornament & KAAQural Final Audit

QR-046 KAATárezı and QR-047 KAAOrnament use new Professional routes with legacy editions preserved. Both catalogs derive display order from the same active registry. The branch is `codex/cre-004ef-final-qural-audit` from `5abb071963230767193667d24778c0ba45171547`. Forty active tools, six categories and 17 navigation modules passed the inventory check. QA-001 is still open. KAAQural modernization remains in owner review pending an approved merge and post-merge verification. [Release, compatibility and QA](docs/ai/CREATIVE_PACK_04EF.md).

## Previous handoff — CRE-004BCD Wheel, Probability & Blocks Professional

The four active entries for QR-041, QR-042, QR-043 and QR-045 use Professional 3.1.0 routes. QR-042 and QR-043 share one implementation and keep distinct modes and favorite keys. The branch is `codex/cre-004bcd-wheel-probability-blocks` from `a6f9dbde338174a1c8ffe5d3fa2ee621cb8b1f01`. Explicit legacy import, KAASabaq return and the KAADoska sandbox were verified. QA-001 reproduced on baseline and feature. [Release notes, QA and evidence](docs/ai/CREATIVE_PACK_04BCD.md).

## Previous handoff — CRE-004A Abacus & Trigonometry Professional

CRE-004A updates the active QR-044 and QR-048 slots while retaining both historical URLs, legacy favorites and KAAOyla’s saved puzzles. The branch is `codex/cre-004a-abacus-trigon` from `8cab20e63e7cd3c834cf6865881a8c28459a472b`, fast-forwarded to `6185ec25f72528bce4a15b00e83d9f44de4bf3d0`. The new tools launch from the catalog and KAASabaq dock. KAAAbak has no export. KAATrigon PNG uses manual KAADoska import. [Release, compatibility, QA and evidence](docs/ai/CREATIVE_PACK_04A.md)

## Active handoff — VIS-003 Visual & Search Pack 03

VIS-003 integrates QR-038 KAAKadr and QR-039 KAASalıstır and modernizes search in both KAAQural catalogs. The isolated branch is `codex/visual-search-pack-03` from the GEO-002 merge `bca37d2559e75961ff1804cc464102272d2a9347`. The registry contains 40 active tools in six categories. Owner approved the commit and pull request stage. [Release, QA and evidence](docs/ai/VISUAL_SEARCH_PACK_03.md)

## Active handoff — GEO-002 Geometry Pack 02

Codex integrated QR-021–024 and QR-029 on `codex/geometry-pack-02`, based on the PED-001 merge at `7f3bee05fc9cdb0c9b61a0587839478cf074bb36`. Five math groups, 15 Chrome groups, and the complete Chrome platform suite passed. Four geometry tools import into the Board with one undo. All five return to the active lesson. The assessment fixture issue QA-001 reproduces on baseline and feature. Owner approved the commit and pull request stage. See [release notes, QA and evidence](docs/ai/GEOMETRY_PACK_02.md).

## Merged — Pedagogical Pack 01

Branch `codex/pedagogical-pack-01` at `dca0c6eedb2d60f52de3d1b7901a70df36b37085`. QR-025, QR-032 and QR-033 v3.1.0 are integrated. Eight retirements leave 40 entries across six categories, with stable IDs and preserved user storage. [Inventory, release and QA](docs/ai/PEDAGOGICAL_PACK_01.md). GitHub PR #18 merged at `7f3bee0`.


## Current handoff — QURAL-MOD-004 / QR-031

Codex implemented KAABulıt 3.0.0 Professional in `codex/qr-031-kaabulit-professional` from `d858d9d9561f4eb8ede8e555ea3175f2fa9c63e1`. Word counts, seeded geometry, browser workflows, Bridge v1 and KAASabaq passed focused verification. QA-001 reproduced on the baseline and feature checkout. The release is prepared for pull request review. [QA and screenshots](docs/ai/QR-031_QA_REPORT.md) · [Antigravity handoff](docs/ai/QR-031_ANTIGRAVITY_HANDOFF.md).


## Current handoff — QURAL-MOD-004 / QR-030

Codex implemented KAAPikir 3.0.0 Professional in `codex/qr-030-kaapikir-professional` from `3a03f66b5cf743e5f8d578ec4d89a4e9f7af34f5`. Focused math, Chrome, Bridge v1 and KAASabaq checks passed. The existing QA-001 fixture failure reproduced on the baseline. The release is prepared for pull request review. [QA and screenshots](docs/ai/QR-030_QA_REPORT.md) · [Antigravity handoff](docs/ai/QR-030_ANTIGRAVITY_HANDOFF.md).


## Current handoff — ORAY-001 Compact Interactive Hero

Antigravity reconciled `ORAY-001` (`KAAOray v3.1.0`) with `origin/main` (`1a99c2d5be8a86b1a71cc76abb6157a195377703`, post-ASM-003) on branch `antigravity/oray-001-integrated` in `D:/Antigravity/MathKAA/mathKAA`. All ASM-003 (`KAAOyın` legacy game relocation), ASM-002, and FND-003 functionality is preserved intact alongside ORAY-001. `tests/assessment-browser.mjs` remains tracked separately as pre-existing upstream fixture issue `QA-001`. See [ORAY-001 QA report](docs/ai/ORAY-001.md) and [integration guide](modules/kaa-oray/INTEGRATION.md).

## Current handoff — ASM-003 KAAOyın game relocation

Codex isolated `codex/kaasinaw-games-to-kaaoyin` from `b60f06c651712df1f2fc2949836daf43ae65392f`. KAAOyın now owns the four game cards and their Admin controls. Game files, catalog IDs, saved records, and the iframe launcher retain their existing paths and formats. The diff covers the shell, two module manifests and READMEs, translations and their mirrors, and targeted tests. Run `node tests/kaasinaw-browser.mjs --games-move-smoke` with Chrome and Playwright to verify navigation, games, and assessment integration.

## Current handoff — ASM-002

Codex isolated `codex/asm-002-assessment-authoring` from `92d2036fd6f5255161f79193c4c86ae9aa94f8a9`. Changes cover the KAASınaw authoring views, controller and styles, shared assessment validation and rendering, KAABaha review, three locales, and focused tests. Authors can save and add a question or save and move to a neighboring question. Questions and choice options support formula templates, live preview and optional raster images with descriptions. Images are capped at 192 KiB each and 1 MiB of encoded images per test. Existing package version and scoring engine are retained. Browser quota still limits the number of image-heavy attempts stored locally.

Targeted Chrome KAASınaw and KAABaha browser suites and 21 shared assessment and grading unit tests passed. The browser authoring case covers question navigation, formula insertion, invalid uploads, image replacement, JSON export/import, persisted data, and weighted automatic and manual scoring. Other browser engines and unrelated suites were not run. The feature worktree is uncommitted.

## Current handoff — FND-003

Codex reproduced the shell startup failure on `e5311d3186bd0ebd24c4f17675082b08a5080c95`. The uncommitted branch `codex/fnd-003-storage-reliability` contains per-key memory fallback, localized warnings, shared session assessment results and regression coverage. [Storage audit, changed files and QA](docs/ai/FND-003.md).

## Current handoff — KAD-UI-001 Stage D

The v4.1.0 candidate remains uncommitted on `codex/kad-ui-001-creative-professional`, based on `ffddb93d38273c07cd4b761113c532d674a7f63b`. The [final QA report](docs/ai/KAD-UI-001_STAGE_D_QA.md) records the long-answer repair, export privacy, version verification, LAB-004 investigation and final Chrome evidence. FND-003 remains separate. Await owner review.

## Historical handoff — KAD-UI-001 Stage C

Stage C is in the existing `codex/kad-ui-001-creative-professional` worktree at base `ffddb93d38273c07cd4b761113c532d674a7f63b`. The [Stage C report](docs/ai/KAD-UI-001_STAGE_C_QA.md) records the scoped design, required regressions and actual captures. The board retains its project schema and Bridge v1. FND-003 remains separate. The changes await owner review.

## Historical handoff — KAD-UI-001 Stage B

Codex implemented D01–D12 on `codex/kad-ui-001-creative-professional`, based on `ffddb93d38273c07cd4b761113c532d674a7f63b`. The [Stage B QA report](docs/ai/KAD-UI-001_STAGE_B_QA.md) covers the changed files, regression matrix, Chrome results, screenshots and remaining limitations. The explicit Save Answer workflow retains per-page project data and resets visibility across changes and imports. FND-003 remains separate. The isolated changes are uncommitted and await owner review.

## Historical handoff — KAD-UI-001 Stage A

Codex audited the existing KAADoska on baseline `ffddb93d38273c07cd4b761113c532d674a7f63b` in `codex/kad-ui-001-creative-professional`. The uncommitted branch contains the [Stage A report](docs/ai/KAD-UI-001.md), [control inventory](docs/ai/KAD-UI-001_CONTROL_INVENTORY.md), Chrome evidence and coordination notes. The existing regression suites passed. The audit found 12 defects or usability issues, including unexpected answer re-exposure and a native-fullscreen KAALab navigation failure. FND-003 remains separate. Await owner review before repairs.


## Current handoff — ASM-001 Stage E

See [active ASM-001 handoff](docs/ai/HANDOFF.md#active-handoff--asm-001-stage-e) for the worktree, test evidence and owner-approved ASM-001 release scope. The [legacy inventory and schema](docs/ai/ASM-001.md) records how to continue the assessment work.

## Historical LAB-001 work

- Date: 2026-12-08
- Agent: Codex
- Branch: `feature/lab-001`
- Base: `4024bcf`, the merge commit for PR #4.
- Scope: implement and verify standalone LAB-001 Natural Numbers. Only the LAB-001 record was activated.
- Checks: `node tests/lab-001.mjs`, `node tests/static.mjs`, and `node tests/browser.mjs`. Results are in [TEST_REPORT.md](TEST_REPORT.md).
- Reusable patterns: pure place-value model in `lab-001.js`, shared `lab-common` runtime, data-attribute language strings, place controls, experiment log, assessment shell, and responsive panel layout.
- Translation source: `translations.js` is canonical, as documented in [LOCALIZATION.md](LOCALIZATION.md). The 20 export differences were HTML-escaped characters in literal text. Locale JSON exports now match runtime values.
- Checks: `node tests/static.mjs` passes all 9 checks. The PR workflow invokes that same command.
- Next action: review the focused diff. All changes remain uncommitted on this branch.

## Local environment

- Python 3.14.2 was verified by running the installed interpreter directly. In the Codex shell, `python` resolved to a Microsoft Store alias and `py` did not find the interpreter. See [README.md](README.md) for the full-path example.
- A temporary Python HTTP server bound to `127.0.0.1` returned HTTP 200 for `/` and `/app.js`. It was stopped after verification.
- The Windows checkout and its `.git` directory are owned by the built-in Administrators group. Git runs as the regular Windows user, so Git flags the ownership mismatch. Check the owner with `(Get-Acl .).Owner` and `(Get-Acl .git).Owner`.
- For this verified checkout, use a command-scoped exception for Git. For a permanent fix, prefer a fresh clone created by the regular user in a user-owned directory. Keep any existing uncommitted work before switching checkouts. Avoid wildcard trust.

```powershell
$mathKaaRepo = (Get-Location).Path
git -c "safe.directory=$mathKaaRepo" status --short --branch
```

## Next handover

For each task, record the date, agent, branch and base commit, changed files, verification commands and results, blockers, and the next action. If changes are still uncommitted, identify the checkout where they are available. Update the matching entry in [TASKS.md](TASKS.md).

## LAB-001 studio UI refinement (2026-12-09)

Codex, feature/lab-001, base 4024bcf. Updated the LAB-001 HTML, UI script and stylesheet, and added opt-in studio layout styles to shared lab-common.css. The numerical model is unchanged. Reverse exchange shows equivalent blocks without changing the represented number. Review the screenshots and verify touch gestures on physical hardware if available.

Verification: 9 static checks, LAB-001 math, 45 browser smoke checks and focused browser checks at five widths passed. Verified desktop drag and mobile emulated tap; physical touch drag was not verified.

## LAB-002 Integers (2026-12-09)

Base: LAB-001 commit fc4eb94 (PR #5). Branch: feature/lab-002. The Grade 6 simulation has a pure integer model and four synchronized views. Shared opt-in studio helpers provide keyboard tabs, assessment cards and file downloads. The HTML viewer validates the return message against its current frame, origin and lab ID, then restores catalog focus. Keep this work on its own branch until LAB-001 merges.
## LAB-003–005 arithmetic studios (2026-12-09)

PR #6 merged at a853fde, the base of feature/labs-003-005. The number classification, absolute value and comparison labs use separate entry pages, localized curriculum and a common arithmetic model, studio controller and layout. They reuse the LAB-002 studio styles, shared tabs and assessment helper, and the existing catalog return protocol. Local verification and the LAB-005 drag retest are recorded in TEST_REPORT.md.

## KAADoska v3.1.0 (2026-12-09)

Codex, `feature/kaadoska-3.1.0`, rebased onto `origin/main` at `84e9fa7`.
The changes cover the board scripts and manifest, EBoard markup
and fullscreen CSS, module registry, translations and locale exports, focused
tests, and [Antigravity integration notes](modules/kaa-doska/INTEGRATION.md).

Verification passed in `node --test tests/kaadoska.mjs` (5),
`node tests/static.mjs` (9), and `node tests/browser.mjs` (70) with
headless Chromium across 360–1920px. A 360px theme-click timeout on an earlier
run cleared on rerun. Physical touch and stylus input were not tested.

## KAADoska v3.2.0 (2026-12-09)

Codex, `feature/kaadoska-3.2.0`, base `74a38f1`. Added the multipage workspace,
object transforms and locking, viewport controls, stylus pressure and safe
storage migration. Changes cover the board module, its markup, icons and
styles, locales, version metadata and tests. Integration details and browser
results are in [INTEGRATION.md](modules/kaa-doska/INTEGRATION.md) and
[the project handoff](docs/ai/HANDOFF.md).

## KAADoska v3.3.0 (2026-12-09)

Codex, `feature/kaadoska-3.3.0`, base `186aa2a`. Board tools, renderers, parser,
storage validation, markup, styles, localized strings and regression tests were
updated. Validation and LAB-003 timing are in the [project handoff](docs/ai/HANDOFF.md).

## KAADoska v3.4.0 (2026-12-09)

Codex, `feature/kaadoska-3.4.0`, base `175ce46`. Added local canvas recording,
board export, project migration and image/PDF insertion. See [the project
handoff](docs/ai/HANDOFF.md) for verification and [integration notes](modules/kaa-doska/INTEGRATION.md)
for codec, storage and recording limits.

## KAADoska v4.0.0 Professional (2026-12-09)

Codex, `feature/kaadoska-4.0.0`, base `dee805b`. Added the board library,
classroom controls, storage recovery, and rendering and recording improvements.
See [the project handoff](docs/ai/HANDOFF.md) for validation and
[INTEGRATION.md](modules/kaa-doska/INTEGRATION.md) for offline behavior.

The board shell now hosts Clear, page deletion, and recovery confirmations.
Clear preserves the active page's background and viewport and remains undoable.

Final readiness passed on `de4bb704` against fetched `origin/main` at `84e9fa7`.
See the [release notes](CHANGELOG.md) and [verification results](docs/ai/HANDOFF.md).

## KAAQural v3.0 Professional Phase 1 (2026-12-10)

Codex audited main at `09677b1`. Only audit documentation changed.
See the [Phase 1 handoff](docs/ai/HANDOFF.md#kaaqural-v30-professional-phase-1-2026-12-10) for baseline results, confirmed defects and the approval gate.

## KAAQural v3.0 Professional Phase 2 (2026-12-10)

Codex integrated and locally validated the five-tool pilot from `4ba5677`.
See the [Phase 2 handoff](docs/ai/HANDOFF.md#kaaqural-v30-professional-phase-2-2026-12-10) for verification and rollback.

## KAAQural v3.0 Professional Phase 3 (2026-12-10)

Codex integrated QR-006–010 from the supplied package on the current pilot branch at `4ba5677`.
See the [Phase 3 handoff](docs/ai/HANDOFF.md#kaaqural-v30-professional-phase-3-2026-12-10) for results and rollback.

## KAAQural Professional Package 03 (2026-12-10)

QR-009–020 use the new KAADoska receiver on the existing pilot branch.
See the [Package 03 handoff](docs/ai/HANDOFF.md#kaaqural-professional-package-03-2026-12-10) for the protocol and test commands.
