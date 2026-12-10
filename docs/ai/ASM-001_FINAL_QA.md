# ASM-001 Stage E final QA and release readiness

- **Candidate** KAASınaw and KAABaha Professional, local owner review
- **Baseline** `7fc101bbc377245967246e43ddf9e8f3d5c1cb68`
- **Worktree** `C:/Users/user/.codex/worktrees/asm-001-assessment-professional/mathKAA` on `codex/asm-001-assessment-professional`
- **Verified** 2026-12-11, Asia/Tashkent

The candidate includes Stages A–D and the Stage E release fixes. Local `main`, the local `origin/main` ref and live GitHub `main` all matched the baseline. The isolated worktree was verified against the shared baseline before publishing. The release pull request records GitHub checks and merge status. The original feature checkout and the separate FND-002 worktree were kept outside the release diff.

## Workflow and regression matrix

| Check | Result | Evidence |
| --- | --- | --- |
| Mathematical grading and validation | PASS | 12 assessment unit groups and 8 KAABaha unit groups. Decimal boundaries, interval ordering, explicit rounding, exact fractions, weighted rubric partial credit, invalid data and manual scoring gates. |
| Test creation, student submission and automatic scoring | PASS | 13 final KAASınaw Chrome groups. All eight question types, timed submission, keyboard controls, save/resume, automatic scoring and partial credit. |
| Open response, pending review and final grade | PASS | 13 final KAABaha Chrome groups. A real KAASınaw attempt stayed pending until teacher review produced 5/6 and grade B. The shared score appeared in KAASınaw on return and after reload. |
| Rubric evaluation and gradebook reload | PASS | A weighted 6/10 rubric result and criterion feedback survived save and reload. Written work reopened with the original decimals. |
| Validated JSON restore and duplicate prevention | PASS | Repeated test packages and grades for the same attempt revision were skipped. A distinct test revision received a new ID. Validated packages recovered in a clean profile and originally unreadable values were preserved. |
| Shared storage and compatibility | PASS | The stale-tab review was rejected. Repeated grade save retained one record. Denial and quota checks stayed session-local. All 17 navigation entries, four legacy launch/return paths, six diagnostic questions, Bloom breakdown and prior history passed. |
| KAA/UZ/RU parity | PASS | 972 keys per language. Canonical dictionaries match JSON mirrors. All 223 assessment-workspace labels are nonempty and preserve interpolation tokens across languages. The baseline platform labels remain intact. |
| Terminology and language review | PASS | Source-level review across KAA, UZ and RU standardized Karakalpak answer wording, clarified scale thresholds and imported-package messages, made Uzbek default-scale wording consistent and refined Russian rounding and teacher-review labels. See the separate sign-off limitation below. |
| Light/Dark and responsive widths | PASS | Both modules passed at 360, 768, 1024, 1440 and 1920 px in KAA/UZ/RU and both themes. |
| Platform regressions | PASS after retry | 104 of 105 cases passed on the full Chrome run. A 1024 px LAB-003 language-button timeout passed in isolation with the same assertions and timeout. All 42 KAAQural/Bridge groups and both assessment-engine Chrome checks passed. |
| Board, lab mathematics and repository checks | PASS | 15 KAADoska unit regressions, LAB-001–005 focused math, static resources/module/locale checks and workspace validation. |
| Shell startup with entirely denied browser storage | FAIL — known baseline | The existing shell produces `SecurityError` when access to `window.localStorage` is denied. FND-003 retains ownership of the failure. |
| Independent native-speaker sign-off, browser engines and rollout | NOT TESTED | Independent linguistic sign-off, Firefox/Safari, hosted CI, deployment, devices with physical touch/stylus and live legacy-data migration. |

## GitHub release preflight

The owner-authorized release rerun passed all 105 platform Chrome cases in one run, all 42 KAAQural/Bridge groups, both professional suites at 13 groups each, and both shared-engine browser checks. The workspace, static, 35 unit, and five focused lab math checks also passed. The known full-storage-denial startup failure reproduced in both focused suites. The final release diff contains 36 paths, including four browser captures.

## Commands used

Run the browser suites serially on a loopback server. QA used local Node 24, Playwright 1.58.2 and installed Chrome with isolated contexts. Set `QA_PLAYWRIGHT_PATH` and `QA_BROWSER_EXECUTABLE` if Playwright or Chrome are outside the defaults.

```text
node scripts/validate-workspace.mjs
node tests/static.mjs
node --test tests/assessment.mjs tests/kaabaha.mjs tests/kaadoska.mjs
node tests/lab-001.mjs
node tests/lab-002.mjs
node tests/labs-003-005.mjs
node tests/assessment-browser.mjs
node tests/kaasinaw-browser.mjs
node tests/kaabaha-browser.mjs
node tests/kaaqural-browser.mjs
node tests/browser.mjs
git diff --check
```

The captures show the [KAASınaw dashboard](asm-001-screenshots/kaasinaw-desktop.png), [student view](asm-001-screenshots/kaasinaw-mobile.png), [KAABaha rubric result](asm-001-screenshots/kaabaha-desktop.png) and [teacher review](asm-001-screenshots/kaabaha-mobile.png). Each module has a 1440 px desktop and a 360 px mobile capture.

The captures are `kaasinaw-desktop.png`, `kaasinaw-mobile.png`, `kaabaha-desktop.png` and `kaabaha-mobile.png`. A first focused run found errors in the corrupt-storage fixture when it ran inside sandboxed legacy frames. Scoping the fixture to the top-level test page resolved those errors on both final reruns. The LAB-003 retry used a temporary harness with the original assertions and timeout.

## Known limitations

- The new workspaces use local browser storage under an HTTP origin with JavaScript MIME support for `.mjs`. Direct-file preview keeps the original activities available. Under workspace-specific denial or quota errors, the current session remains usable and warns about persistence. Full shell denial remains the FND-003 baseline failure.
- Revision checks reject stale writes when the newer value is visible to the caller. They do not provide an atomic multi-tab lock. Use one active editor for an attempt or gradebook when preparing a release. Session edits after a conflict should be exported where applicable and reviewed before recovery. Unreadable source values and older pre-release history entries are preserved.
- KAASınaw test JSON stores definitions. The KAABaha backup stores grading records. Live student attempts and manual-review snapshots are in assessment storage. A test definition export is not an attempt backup. Neither import migrates legacy history.
- The supported eight question types are listed in [the release notes](ASM-001_RELEASE_NOTES.md). Symbolic evaluation, geometry, matching and ordering authoring controls are outside this candidate. Client timers are not examination proctoring.
- The locale review was a source and browser QA pass. Independent native-speaker sign-off remains open.

## Changed files inventory

This list covers the release diff from the verified baseline, including changes from Stages A–E and the four review captures.

| Area | Paths |
| --- | --- |
| Shared engine | `modules/shared/assessment/answers.mjs`, `attempt.mjs`, `grading.mjs`, `model.mjs`, `storage.mjs` |
| KAASınaw | `modules/kaa-sinaw/professional.mjs`, `professional-views.mjs`, `professional.css` |
| KAABaha | `modules/kaa-baha/gradebook.mjs`, `professional.mjs`, `professional-views.mjs`, `professional.css` |
| Shell and locales | `index.html`, `translations.js`, `locales/kaa.json`, `locales/uz.json`, `locales/ru.json` |
| Tests | `tests/assessment.mjs`, `tests/assessment-browser.mjs`, `tests/kaasinaw-browser.mjs`, `tests/kaabaha.mjs`, `tests/kaabaha-browser.mjs`, `tests/kaaqural-browser.mjs` |
| Browser captures | `docs/ai/asm-001-screenshots/kaasinaw-desktop.png`, `docs/ai/asm-001-screenshots/kaasinaw-mobile.png`, `docs/ai/asm-001-screenshots/kaabaha-desktop.png`, `docs/ai/asm-001-screenshots/kaabaha-mobile.png` |
| Project docs | `CHANGELOG.md`, `TEST_REPORT.md`, `TASKS.md`, `HANDOVER.md`, `docs/ai/HANDOFF.md`, `docs/ai/ASM-001.md`, `docs/ai/ASM-001_FINAL_QA.md`, `docs/ai/ASM-001_RELEASE_NOTES.md`, `docs/ai/ANTIGRAVITY_HANDOFF.md` |

Stage E runtime edits are confined to equivalent-test import and refresh in KAASınaw, attempt-revision deduplication in KAABaha, the shared import helper, and localized assessment wording. The Stage E tests add replay, collision, stale-tab and corrupt-source recovery checks. Repository integrity checks cover the full diff. `app.js`, module registries, the legacy games and diagnostics, Bridge runtime, lesson and lab assets, the translation generator and CI configuration were preserved.
