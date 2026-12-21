# MathKAA Task Handoff (`docs/ai/HANDOFF.md`)

## LAB-FACTORY-004A — Professional Geometry release review

Branch `codex/lab-factory-004a` from `6ebc2e74802f7a392118fd387874b415a297bbfa` includes LAB-061–070 and three geometry assets in `labs/`. All candidate SHA-256 hashes match owner-review QA, including the retained LAB-061/062 HTML. The existing QA covers mathematical boundaries, original controls, animations, exports, KAA/UZ/RU, Chromium responsiveness, HTTP and `file://`, and KAALab, KAADoska and KAASabaq launch and return with a synthetic lesson. LAB-068 uses the current legs for the area rearrangement. Audible narration, physical touch, Firefox, Safari and private lessons remain untested. Merge requires owner approval.

## Active handoff — SAB-RELEASE-002 (Grade 5 Public Content Release)

Audits and publishes the verified public Grade 5 `KAASabaq v0.5.9` curriculum (`13` chapters, `65` lessons, `1,073` slides: `37` Part 1 / `529` slides + `28` Part 2 / `544` slides) on `origin/main` (`4273eb9`) via branch `antigravity/sab-release-002-public-content`. Replaces all third-party textbook wording, stories, and workbook/page citations with independently authored MathKAA content, adds manifest-driven publication-status handling (`approved`/`active`/`draft` vs `restricted_rights`/`coming-soon`) in `sabaq-v040.mjs`, `renderer.mjs`, and `validate-content.mjs`, and passes `validate-content.mjs` (`65/1073`), `39/39` public `KAASabaq` tests, `5/5` `LAB-001`–`005` math tests, `40/40` platform tests, `validate-workspace.mjs`, `tests/static.mjs`, and Chromium verification. Textbook PDFs and private audit logs stay local.

## LAB-ADAPT-002 — Owner review

Branch `codex/lab-adapt-002` is based on `94b612ac70f5cc8ae9484c460579826816a87a3d`. LAB-007–010 add optional supplemental models at their existing routes. Pilot QA covered original modes, animation, SVG/CSV, localization, responsive layouts and host returns. A targeted rerun after the final LAB-009 Uzbek wording correction verified all three GCD definitions and the tiles and supplemental models. The inherited LAB-010 KAA “Koren (koren)” label remains a copy follow-up.

## LAB-ADAPT-PILOT v0.2 — Owner review

Branch `antigravity/lab-adapt-pilot-v02` is based on `43ba233a436bd9d921f3e969b89420ded142fc65`. LAB-006 and LAB-011 match their verified candidate SHA-256 hashes. Pilot Chrome QA covered six arithmetic modes, 143 fraction pairs per model, 4,004 rendered animation states, and return through KAALab, KAADoska and the synthetic KAASabaq lesson. The KAADoska unit test asserts the restored LAB-001 catalog path and rejects the alternate direct URL as an iframe source.

## Prior handoff — SAB-RELEASE-001 (`KAASabaq v0.5.9` Public Release, PR #25 `43ba233`)

Reconciles publication-safe `KAASabaq v0.5.9` engine, schema (`C01–C19`, `maxItems`/`order` `28`, `uniqueItems`), `MODEL_REGISTRY.json` (`46` model specs), eligible parameterized models (`decimal-models.mjs`, `ch07-models.mjs`–`ch12-13-models.mjs`), focused full-width player, non-overlapping flex-column footer (`UIX-001`), classic `file://` notice (`UIX-002`), validated `slideId:itemId` persistence (`UIX-003`), localized Ch 07–13 SVG ARIA labels (`UIX-004`), and `44/48 px` classroom touch/typography improvements (`UIX-005`) onto `origin/main` (`9d0bb07`, preserving all KAALab v6.0 updates). All textbook-derived lesson JSONs, private audit reports, and source mappings remain excluded (`manifest.json` -> `rightsStatus: "restricted_textbook_content_excluded_pending_clearance"`). Branch: `antigravity/sab-release-001-v059`.

## Prior handoff — SAB-009 KAASabaq v0.4.0 Professional (Public Engine Release)

Integrates the KAASabaq v0.4.0 Universal Lesson Engine (`sabaq-v040.mjs`, `sabaq-v040.css`, `engine/*.mjs`, `models/*.mjs`, `host-adapter.mjs`, `LESSON_SCHEMA.json`, `MODEL_REGISTRY.json`), `core/storage.js` persistence, localized `KAA`/`UZ`/`RU` shell synchronization, `#kaasabaqPlayerOverlay`, and the trusted `window.MathKAALessonHostV1` launch/return bridge (`KAADoska`, `KAAQural`, `KAALab`) on top of `origin/main` (`c1ca068`). All textbook-derived Grade 5 Part 1 lessons (`6` chapters, `37` topics, `529` slides) are excluded from the public PR by the publication-rights gate (`manifest.json` -> `rightsStatus: "restricted_textbook_content_excluded_pending_clearance"`) and remain preserved locally in `D:\Visual math` and `.worktrees/sab-009-kaasabaq-v040`. Branch: `antigravity/sab-009-kaasabaq-v040-release`.

## Prior handoff — CRE-004EF Balance, Ornament & KAAQural Final Audit

QR-046 KAATárezı and QR-047 KAAOrnament use new Professional routes with legacy editions preserved. Both catalogs derive display order from the same active registry. The branch is `codex/cre-004ef-final-qural-audit` from `5abb071963230767193667d24778c0ba45171547`. Forty active tools, six categories and 17 navigation modules passed the inventory check. QA-001 is still open. KAAQural modernization remains in owner review pending an approved merge and post-merge verification. [Release, compatibility and QA](CREATIVE_PACK_04EF.md).

## Previous handoff — CRE-004BCD Wheel, Probability & Blocks Professional

The four active entries for QR-041, QR-042, QR-043 and QR-045 use Professional 3.1.0 routes. QR-042 and QR-043 share one implementation and keep distinct modes and favorite keys. The branch is `codex/cre-004bcd-wheel-probability-blocks` from `a6f9dbde338174a1c8ffe5d3fa2ee621cb8b1f01`. Explicit legacy import, KAASabaq return and the KAADoska sandbox were verified. QA-001 reproduced on baseline and feature. [Release notes, QA and evidence](CREATIVE_PACK_04BCD.md).

## Previous handoff — CRE-004A Abacus & Trigonometry Professional

CRE-004A updates the active QR-044 and QR-048 slots while retaining both historical URLs, legacy favorites and KAAOyla’s saved puzzles. The branch is `codex/cre-004a-abacus-trigon` from `8cab20e63e7cd3c834cf6865881a8c28459a472b`, fast-forwarded to `6185ec25f72528bce4a15b00e83d9f44de4bf3d0`. The new tools launch from the catalog and KAASabaq dock. KAAAbak has no export. KAATrigon PNG uses manual KAADoska import. [Release, compatibility, QA and evidence](CREATIVE_PACK_04A.md)

## Active handoff — VIS-003 Visual & Search Pack 03

VIS-003 integrates QR-038 KAAKadr and QR-039 KAASalıstır and modernizes search in both KAAQural catalogs. The isolated branch is `codex/visual-search-pack-03` from the GEO-002 merge `bca37d2559e75961ff1804cc464102272d2a9347`. The registry contains 40 active tools in six categories. Owner approved the commit and pull request stage. [Release, QA and evidence](VISUAL_SEARCH_PACK_03.md)

## Active handoff — GEO-002 Geometry Pack 02

Codex integrated QR-021–024 and QR-029 on `codex/geometry-pack-02`, based on the PED-001 merge at `7f3bee05fc9cdb0c9b61a0587839478cf074bb36`. Five math groups, 15 Chrome groups, and the complete Chrome platform suite passed. Four geometry tools import into the Board with one undo. All five return to the active lesson. The assessment fixture issue QA-001 reproduces on baseline and feature. Owner approved the commit and pull request stage. See [release notes, QA and evidence](GEOMETRY_PACK_02.md).

Keep active handoffs compact (<40 lines). Update at the end of every coding session so Codex or Antigravity can resume immediately without re-auditing the repository.

## Merged — Pedagogical Pack 01

- Codex, 2026-12-13. Branch `codex/pedagogical-pack-01` from `dca0c6eedb2d60f52de3d1b7901a70df36b37085`. PED-001 integrates the three candidates and keeps the creative phase intact. GitHub PR #18 merged at `7f3bee0`. [Inventory, audit, QA and screenshots](PEDAGOGICAL_PACK_01.md).


## Active handoff — QURAL-MOD-004 / QR-031

- Codex, 2026-12-13. KAABulıt 3.0.0 Professional is available in the isolated `codex/qr-031-kaabulit-professional` checkout at base `d858d9d9561f4eb8ede8e555ea3175f2fa9c63e1`. See the [release notes](QR-031_RELEASE_NOTES.md), [QA and screenshots](QR-031_QA_REPORT.md), and [Antigravity integration](QR-031_ANTIGRAVITY_HANDOFF.md).


## Active handoff — QURAL-MOD-004 / QR-030

- Codex, 2026-12-12. KAAPikir 3.0.0 Professional is available in the isolated `codex/qr-030-kaapikir-professional` worktree at base `3a03f66b5cf743e5f8d578ec4d89a4e9f7af34f5`. See [release notes](QR-030_RELEASE_NOTES.md), [QA and evidence](QR-030_QA_REPORT.md), and [Antigravity integration](QR-030_ANTIGRAVITY_HANDOFF.md).


## Active handoff — ORAY-001 Compact Interactive Hero

- Antigravity, 2026-12-11. Branch `antigravity/oray-001-integrated` (PR #15), reconciled with `origin/main` (`1a99c2d5be8a86b1a71cc76abb6157a195377703`, post-ASM-003).
- Preserves both ORAY-001 (`KAAOray v3.1.0`, 10 verified Explorer models, 100 validated puzzles with owner Karakalpak edits, 360px tab delta `105px → 10px`) and ASM-003 (`KAAOyın` owns all 4 legacy games, `KAASınaw` assessment-only, 8 active modules / 17 routes) plus ASM-002 & FND-003 (`1028` locale keys in KAA/UZ/RU parity).
- Fresh integrated QA on `1a99c2d`: **255 passed** (105 platform Chrome, 42 KAAQural Chrome, 20 KAASınaw Chrome, 3 ASM-003 KAAOyın smoke, 14 KAABaha Chrome, 9 ORAY-001 Chrome, 5 ORAY-001 unit / 100-puzzle audit, 36 unit, 5 lab math, 10 static, 5 workspace, `git diff --check`); `tests/assessment-browser.mjs` remains separately tracked as pre-existing upstream fixture issue `QA-001`. See [ORAY-001 QA](ORAY-001.md) and [integration](../../modules/kaa-oray/INTEGRATION.md).

## Active handoff — FND-003 Storage Reliability

Codex, isolated branch `codex/fnd-003-storage-reliability`, base `e5311d3186bd0ebd24c4f17675082b08a5080c95`. See [audit and QA](FND-003.md) for storage access, compatibility, reproduction and limitations. The work awaits local owner review.

## Previous handoff — KAD-UI-001 Stage D

- Codex, 2026-12-11. Branch `codex/kad-ui-001-creative-professional`, base `ffddb93d38273c07cd4b761113c532d674a7f63b`. Registry and manifest agree on v4.1.0.
- [Final QA](KAD-UI-001_STAGE_D_QA.md) covers protected functionality, answer readability and privacy, the LAB-004 timeout investigation and screenshots. FND-003 remains separate.
- The board project schema and Bridge v1 remain in place. The worktree is uncommitted for owner review.

## Historical handoff — KAD-UI-001 Stage C

- Codex, 2026-12-11. Branch `codex/kad-ui-001-creative-professional`, base `ffddb93d38273c07cd4b761113c532d674a7f63b`.
- The board adds a compact SVG drawing rail, top file controls, exclusive panels, localized tooltips and reduced-motion styling. [Stage C QA and captures](KAD-UI-001_STAGE_C_QA.md).
- The worktree is uncommitted for owner review. The Stage B answer lifecycle, project serialization and Bridge v1 remain in place. FND-003 owns the shell storage-denial failure.

## Historical handoff — KAD-UI-001 Stage B

- Codex, 2026-12-11. Branch `codex/kad-ui-001-creative-professional`. Base `ffddb93d38273c07cd4b761113c532d674a7f63b`.
- D01–D12 are repaired and covered by dedicated Chrome cases. See [Stage B QA](KAD-UI-001_STAGE_B_QA.md) and [control inventory](KAD-UI-001_CONTROL_INVENTORY.md).
- Prepared answers use explicit Save, remain editable in version 4 projects, and reset visibility on content/page changes and imported project reopen. The existing Bridge and file outputs are preserved.
- FND-003 owns the shell storage-denial failure. The Stage B worktree remains uncommitted for owner review.

## Historical handoff — KAD-UI-001 Stage A

- Codex, 2026-12-11. Base `ffddb93d38273c07cd4b761113c532d674a7f63b`, branch `codex/kad-ui-001-creative-professional`.
- [Stage A report](KAD-UI-001.md), [control inventory](KAD-UI-001_CONTROL_INVENTORY.md), local Chrome logs and screenshots in `kad-ui-001-evidence/`.
- Regular Hide/Reveal works after preparation. Replacing or restoring a previously revealed answer can expose it without a fresh Reveal. The classroom panel can cover the card. The KAALab shortcut activates its route without leaving native fullscreen.
- Workspace, static, focused math, 105 platform, 42 KAAQural and 28 assessment browser checks passed, along with 35 unit tests. The FND-003 shell storage failure reproduced. Stage A made documentation and evidence changes. Await owner approval for repairs.


## Active handoff — ASM-001 Stage E

- Codex, 2026-12-11. Stage E has owner approval for the ASM-001 release. Base `7fc101bbc377245967246e43ddf9e8f3d5c1cb68`, branch `codex/asm-001-assessment-professional`, worktree `C:/Users/user/.codex/worktrees/asm-001-assessment-professional/mathKAA`. The release pull request records the published head, review state and merge outcome.
- See the [final QA and inventory](ASM-001_FINAL_QA.md), [release notes](ASM-001_RELEASE_NOTES.md) and [Antigravity handoff](ANTIGRAVITY_HANDOFF.md).
- The final focused Chrome suites passed. The 1024 px LAB-003 test passed on an isolated retry after one timeout in the full suite. Both release workflows, deduplication, recovery, all 17 navigation entries and Bridge v1 were verified.
- FND-003 owns the known shell `SecurityError` when all storage is denied. Independent linguistic sign-off, other browser engines, hosted CI and live migration were not tested.
- Preserve both browser storage keys and the existing worktree. Keep the release scoped to ASM-001 and use GitHub’s PR checks and review status for its merge gate.

## Historical handoff — ASM-001 Stage D

- Codex, 2026-12-11. Stage D adds KAABaha Professional to the existing `diagnostics` route. Verified local and live baseline `7fc101bbc377245967246e43ddf9e8f3d5c1cb68`, branch `codex/asm-001-assessment-professional`, worktree `C:/Users/user/.codex/worktrees/asm-001-assessment-professional/mathKAA`. The work remains uncommitted.
- Scope and exact paths are in [Stage D changed files](ASM-001.md#stage-d-changed-files). The workspace uses the shared assessment engine for quick grading, scale thresholds and rounding, rubric partial credit, written tasks and teacher review.
- The new gradebook key is `mathkaa.kaabaha.v1`. Validated package import merges new IDs. Earlier gradebook scores keep their original scale and rubric snapshots. Existing assessment storage retains its format. Teacher reviews write a revision-checked update to the existing submitted attempt and preserve automatic scores.
- Evidence is in [Stage D QA](ASM-001.md#stage-d-qa). The rubric lifecycle and actual KAASınaw-to-KAABaha route were exercised in Chrome. Legacy diagnostics retain all six questions, Bloom and old history. No persisted legacy data was migrated.
- FND-003 remains pending. The shared shell throws a baseline `SecurityError` under complete storage denial. Scoped gradebook denial and quota failures show a warning and leave the current session usable.
- Antigravity: follow [Stage D continuation](ASM-001.md#antigravity-continuation-after-stage-d) on local HTTP with isolated profiles. Reload KAASınaw to read shared updates. Await owner review before further implementation or Git operations.

## Historical handoff — ASM-001 Stage C

- Codex, 2026-12-11. Stage C integrates the KAASınaw Professional MVP on the preserved `constructor` route. Verified base `7fc101bbc377245967246e43ddf9e8f3d5c1cb68`, branch `codex/asm-001-assessment-professional`, worktree `C:/Users/user/.codex/worktrees/asm-001-assessment-professional/mathKAA`. The diff is uncommitted and FND-002 stays in its separate worktree.
- Stage C files are `index.html`, `translations.js`, `locales/{kaa,uz,ru}.json`, `modules/kaa-sinaw/{professional.mjs,professional-views.mjs,professional.css}`, `tests/{kaasinaw-browser,kaaqural-browser}.mjs`, `TASKS.md`, `HANDOVER.md`, this handoff and [ASM-001.md](ASM-001.md).
- The MVP saves editable test drafts, previews, manages the question bank, delivers eight question types, runs practice and timed exams, saves/resumes attempts, scores automatically and marks open work for review. The launch is lazy and the old games and KAABaha diagnostic routes and records are preserved. No live migration was performed.
- PASS: focused Chrome workflows, all 17 navigation entries, the four game launches, legacy Bloom/history, all five widths in KAA/UZ/RU and Light/Dark, plus assessment-only storage denial. Read [Stage C QA](ASM-001.md#stage-c-qa) for the final regression results.
- FAIL on baseline: denying the shell's browser storage getter reproduces `SecurityError` on startup. FND-003 remains pending. When only assessment storage is denied, the MVP warns and keeps changes in memory.
- NOT TESTED in this stage: Stage D manual grading interface, symbolic/geometry controls, persisted legacy migration and other browser engines.
- Antigravity: follow [Stage C continuation](ASM-001.md#antigravity-continuation-after-stage-c). Review on local HTTP and verify the legacy entry points. Await owner approval for Stage D and separate permission to migrate existing browser data.

## Historical handoff — ASM-001 Stages A and B

- Codex, 2026-12-10. Stage A legacy audit and Stage B standalone engine are ready for review. Base `7fc101bbc377245967246e43ddf9e8f3d5c1cb68`, verified against local and live `main`.
- Branch `codex/asm-001-assessment-professional`. Worktree `C:/Users/user/.codex/worktrees/asm-001-assessment-professional/mathKAA`. FND-002 remains separate. ASM-001 edits are uncommitted.
- Changed `modules/shared/assessment/{answers,attempt,grading,model,storage}.mjs`, `tests/assessment.mjs`, `tests/assessment-browser.mjs`, `TASKS.md`, `HANDOVER.md`, this handoff and [ASM-001 inventory and schema](ASM-001.md).
- Engine covers validated definitions, stable-ID question conversion, ten answer types including manual open responses, deterministic ordering, timed attempts, weighted grading, rubrics, versioned JSON and an injected storage adapter. It is not mounted in the shared shell.
- PASS: 11 engine test groups, focused Chromium persistence and storage-denial checks, workspace/static validation, LAB-001–005, 15 KAADoska unit regressions, all 17 navigation entries and KAAQural Bridge. See the [QA report](ASM-001.md#qa-results).
- FAIL on baseline: existing shared shell startup throws SecurityError with browser storage denied. FND-003 owns shell fallback. The assessment adapter reports denial and stays usable independently.
- NOT TESTED: future UI authoring, delivery, accessibility, printing and class workflows, direct-file route integration, symbolic/geometry validators and persisted-history migration. The two baseline routes are untouched and no legacy data was changed.
- Antigravity: use [the continuation notes](ASM-001.md#antigravity-continuation) to extend the engine and coordinate shell ownership. Await explicit route/shell approval before Stage C. Keep KAASınaw games and KAABaha history available and handle migration under separate explicit approval.

---

## Previous Antigravity workspace snapshot

- **Date:** 2026-12-09
- **Last Agent:** Antigravity
- **Goal Completed:** Merged `origin/main` (`ca9b66a`, `PR #1`–`#7`: `LAB-001`–`LAB-005`, `tests/*`, `quality.yml`, `HANDOVER.md`, `TASKS.md`) cleanly with local `KAAQural` (`41/48` tools + draggable `Kóshpeli KAAQural páneli`) and `Unified AI Workspace v1.0`.
- **KAALab Readiness:** `5 / 150` active (`LAB-001`–`LAB-005` in `modules/kaa-lab/01-arithmetic/`), `145` `coming-soon`.
- **KAAQural Readiness:** `41 / 48` active (`7` `coming-soon` overlay tools), integrated in `#section-tools` & draggable `#kaaquralHostPane`.
- **Recommended Next Task:** Author remaining Category 01 labs (`LAB-006`–`LAB-010`) using `LAB-001`/`LAB-002` + `shared/lab-studio.js` patterns and `exports/LAB_REGISTRY.json`.
- **Validation Status:** Executed `tests/static.mjs`, `tests/lab-001.mjs`, `tests/lab-002.mjs`, `tests/labs-003-005.mjs`, `scripts/validate-workspace.mjs`, `scripts/export-lab-registry.mjs`, `scripts/sync-locales.mjs`, and headless Edge QA (see final run report / `TEST_REPORT.md`).

---

## KAADoska v3.1.0

- Codex validated `feature/kaadoska-3.1.0` on `origin/main` at `84e9fa7`. Locale export conflicts were resolved by regenerating from `translations.js`.
- Passed 8 regression tests, 9 static checks, 5 workspace checks and 70 Chromium checks. The registry and manifest agree on version 3.1.0, and all three locales match the runtime translations (585 keys each).
- See [KAADoska integration](../../modules/kaa-doska/INTEGRATION.md). Physical touch and stylus input were not tested.

## KAADoska v3.2.0

- Codex implemented the multipage workspace, object editing, viewport controls and pressure-sensitive ink on `feature/kaadoska-3.2.0` from `74a38f1`.
- Passed 10 regression tests, 9 static checks, 5 workspace checks and 80 Chromium checks across 360–1920px. The 1024px LAB-003 navigation timeout cleared on retry. Localization parity holds at 615 keys per language.
- See [KAADoska integration](../../modules/kaa-doska/INTEGRATION.md) for storage migration and script order. Physical touch and stylus hardware were not tested.

## KAADoska v3.3.0

- Codex added drafting instruments, linked geometry, shape and solid tools, graph analysis, and visual formulas on `feature/kaadoska-3.3.0` from `186aa2a`.
- Passed 13 regressions, 9 static checks, 5 workspace checks and Chromium QA across 360–1920px. Four timed LAB-003 reruns passed. Shell load took 535–655 ms and lab interaction took 1.86–2.46 s. The prior shell-navigation timeout did not recur.
- See [integration notes](../../modules/kaa-doska/INTEGRATION.md). Physical drafting on touch and pen devices was not tested.

## KAADoska v3.4.0

- Codex added board recording, local file export and editable project/image/PDF import on `feature/kaadoska-3.4.0` from `175ce46` after validating the untouched v3.3.0 baseline.
- Passed 16 regression tests, 9 static checks, 5 workspace checks and 90 Chromium scenarios across 360–1920px. WebM playback, MP4 export, recording denial, file validity and migration passed. Chromium synthetic microphone audio and mute passed.
- Physical microphone, touch and stylus hardware were not tested. See [integration notes](../../modules/kaa-doska/INTEGRATION.md).

## KAADoska v4.0.0 Professional

- Codex added the board library, classroom overlays and storage recovery on `feature/kaadoska-4.0.0` from `dee805b`. See [integration notes](../../modules/kaa-doska/INTEGRATION.md).
- Passed 18 regressions, 9 static checks, 5 workspace checks and all 95 Chromium browser cases across 360–1920px, including targeted retries for the narrow and desktop recording checks. Offline direct-file launch, fullscreen library and synthetic microphone cleanup passed.
- A 30-second board-only WebM finalized after leaving KAADoska. Physical microphone, touch and stylus hardware and a full 45-minute recording were not tested.
- Clear, page deletion, and storage recovery use a shared confirmation dialog mounted in the board shell. Clear removes only the active page’s drawing objects. Undo restores the objects while the background, viewport, other pages and recorder retain their state. Browser coverage exercises both native fullscreen and the CSS fallback.
- Final release check on `de4bb70457b61e2080e142024a0beccf3ece188e` passed 18 regression tests, 9 static checks, 5 workspace checks and all 105 Chromium checks across 360–1920px. Version 4.0.0 matches the registry and manifest. KAA, UZ and RU have 749 matching keys. Fetched `origin/main` at `84e9fa7` is an ancestor of the release commit. The starting tree was clean, and only release documentation changed.

## KAAQural v3.0 Professional Phase 1 (2026-12-10)

- Codex audited local main at `09677b1`. GitHub main `4ba5677` is one commit ahead with KAALab-only changes. Revalidate the KAALab launch path on that base before promotion.
- All 41 active tools use the same v2 wrapper dependencies. Seven registered IDs are planned. Keep all 48 IDs and existing numbered HTML paths through migration.
- Workspace/static checks, 15 board tests, LAB-001–005 math and 41 direct tool launches passed. Browser suite had one 1920px navigation timeout that passed on isolated retry.
- Confirmed failures: timer controls remain in the original locale after a live switch, and native board fullscreen reloads the docked tool. Catalog-modal and board CSS fullscreen checks passed.
- Await approval. Start with a timer, an SVG math tool and a storage-backed tool. Keep legacy HTML and runtimes active for every other ID.
## KAAQural v3.0 Professional Phase 2 (2026-12-10)

- Pilot branch `feature/kaaqural-v3-pilot-001-005` starts at `4ba5677`. Preserved the three uncommitted Phase 1 documentation edits. Local main also points to the fetched base.
- Integrated the supplied standalone `QR-001`–`QR-005` files (KAABall v3.0.1). Registry, IDs, URLs, the 43 non-pilot entries and both legacy runtimes are unchanged.
- The dock preserves its live frames in native and CSS fullscreen. QR-005 stops on switch, minimize or close, including in the nested catalog. QR-002 can load the active locale’s legacy list without rewriting legacy keys.
- PASS: workspace/static, LAB-001–005 math, 15 board regressions, all 105 platform Chrome cases and 15 focused pilot checks. Run the pilot with `node tests/kaaqural-browser.mjs` using the browser test environment.
- NOT TESTED: physical microphone and touch hardware, Firefox/Safari, deployed permissions and GitHub CI. Chrome verified actual capture and cleanup with a synthetic input device.
- Rollback restores only the five canonical HTML files and the two host scripts from `4ba5677`, plus the matching browser check. Legacy storage and new pilot data use separate keys and survive file rollback. No commit, push or merge.

## KAAQural v3.0 Professional Phase 3 (2026-12-10)

- Integrated the five supplied canonical HTML pages QR-006–010 on the existing branch at `4ba5677`. Preserved all QR-001–005 production changes, shared host code, registry order and legacy runtimes.
- The packaged pages use self-contained rendering and language/theme handling. Applied focused fixes for queue roster migration, fullscreen-safe confirmations, seat keyboard focus and state/label retention.
- QR-006 reads the launch locale’s v2 roster when no v3 draft exists. Its previous-roster button loads the selected locale without overwriting the v2 key or replacing an active queue.
- Reproduced all 58 KAAEsap checks and 26 KAAFormula checks. Ten-tool browser coverage includes offline launches, host state, localized preference messages, board-library previews, clipboard and native and CSS fullscreen.
- Workspace, static, LAB-001–005 math and 15 KAADoska regressions passed. The 1024px LAB-001 browser case timed out in the full suite and passed on an isolated retry.
- Rollback only QR-006–010 from `4ba5677` and remove the accompanying Phase 3 test additions if needed. Keep QR-001–005 and existing host edits. Leave storage keys intact. Hardware, OS print output, Firefox/Safari and deployed permissions were not tested.

## KAAQural Professional Package 03 (2026-12-10)

- Preserved the working branch and earlier uncommitted edits at `4ba5677`. Installed QR-011–020 and merged QR-009–010 senders without changing the 48-entry registry order.
- Added one KAADoska receiver and a floating-catalog relay. Bridge v1 authenticates the tool window and origin, validates SVG and inserts one selectable PNG on the intended active page.
- QR-011 plots and analyzes discontinuities and tangent roots with sampling and residual checks. QR-012 comparison tolerates floating-point roundoff. QR-020 rejects invalid polygons and reports an invalid area when vertices are moved into a self-intersection.
- PASS: 42 focused Chromium groups (20 Package 03 groups), 105 platform cases, 15 KAADoska regressions, LAB-001–005 math, workspace and static checks. All twelve real senders delivered SVG. Reproduced the earlier 58 calculator and 26 formula cases. Run `node tests/kaaqural-browser.mjs` or set `QA_QURAL_PACKAGE_ONLY=1` for the new package.
- Keep the receiver and overlay registration in sync with bridge v1. See [KAADoska integration](../../modules/kaa-doska/INTEGRATION.md). Physical hardware and GitHub CI remain untested.

## KAAQural v3 Professional — Release handoff

- Release candidate uses `feature/kaaqural-v3-pilot-001-005` over `2625c6c`. The newer upstream commit activates LAB-021–030 and had no overlapping local edits.
- QR-001–020 and Bridge v1 are covered by the [release QA report](../../TEST_REPORT.md#kaaqural-v3-professional--package-03). The workflow runs the platform and focused KAAQural Chrome suites.
- Maintain canonical tool IDs and URLs and keep existing workspace/localStorage schemas. Bridge imports remain one raster image on the active page. See [receiver integration](../../modules/kaa-doska/INTEGRATION.md).
- The release run on `2625c6c` passed 42 focused Chromium groups, 105 platform cases, and workspace, static, LAB-001–005 math and KAADoska checks. PR approval and merge are separate. Real hardware and non-Chromium browsers require separate verification.

## Handoff Template (Copy for Next Session)

```markdown
## Previous Antigravity workspace snapshot
- **Date:** YYYY-MM-DD
- **Last Agent:** Codex | Antigravity
- **Goal Completed:** <1–2 concise lines>
- **Files Touched:** <exact relative paths>
- **Open Blockers / Edge Cases:** <exact path or none>
- **Next Task:** <exact ID/step>
- **Validation Status:** `tests/static.mjs`: PASS/FAIL | `validate-workspace.mjs`: PASS/FAIL | Browser QA: PASS/FAIL/NOT TESTED
```
