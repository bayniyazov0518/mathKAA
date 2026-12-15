# QURAL-QA-FINAL — 40-tool inventory and display order

Approved baseline `5abb071963230767193667d24778c0ba45171547`. This audit covers the active routes in `modules/kaa-qural/`. Display numbers come from category order and existing tool numbers. The IDs, original numbers and historical launch contracts retain their original meanings.

## Individual audit

Each row passed an HTTP launch from **both catalogs and the KAASabaq dock**, a direct `file:` launch offline, first Tab focus and width checks at 360, 768, 1024, 1440 and 1920 px. The direct sweep found no page errors, console errors, failed HTTP responses, or external network requests. For QR-011 the existing saved preference wins on reload. A fresh browser-storage test confirmed all three query languages and both themes on baseline and feature. All other entries accepted KAA, UZ, RU and light/dark in the direct sweep. Basic keyboard checks cover first focus on every tool, plus the controls exercised by the regression suites.

The evidence column lists the additional checks actually exercised by this audit or a rerun of an existing suite. A PASS applies to the checks listed for that tool. Versions are the advertised versions where available. NT means NOT TESTED.

| Display | Canonical tool | Category | Active route | Version | Status | Additional evidence | Defect / severity |
|---:|---|---|---|---|---|---|---|
| 01 | QR-001 KAAWaqıt | Classroom | `01/QR-001.html` | 3.0 | Active · PASS | Timer values, RU dock controls and draft across Board fullscreen; long-duration accuracy NT | — |
| 02 | QR-002 KAATańla | Classroom | `01/QR-002.html` | 3.0 | Active · PASS | Wheel teacher-list compatibility, persistent draw history and CSV | — |
| 03 | QR-003 KAATopar | Classroom | `01/QR-003.html` | 3.0 | Active · PASS | Groups generated and exported as a teacher roster | — |
| 04 | QR-004 KAABall | Classroom | `01/QR-004.html` | 3.0.1 | Active · PASS | 2–8 teams, scoring, CSV, native and CSS presentations | — |
| 05 | QR-005 KAATınıshlıq | Classroom | `01/QR-005.html` | 3.0.0 | Active · PASS | Microphone denial and simulated grant, demo and stream cleanup; physical audio NT | — |
| 06 | QR-006 KAANáwbet | Classroom | `01/QR-006.html` | 3.0.0 | Active · PASS | Queue duplicates, defer, completion, undo, CSV, migration and denied storage | — |
| 07 | QR-007 KAAOrın | Classroom | `01/QR-007.html` | 3.0 | Active · PASS | Seat capacity, swaps, shrink, undo, print, CSV, reload and denied storage | — |
| 08 | QR-008 KAAReje | Classroom | `01/QR-008.html` | 3.0.0 | Active · PASS | Plan reorder, clock, pause, transitions, persistence and denied storage | — |
| 09 | QR-009 KAAEsap | Mathematics | `02/QR-009.html` | 3.0 | Active · PASS | 58 supplied math/precision checks, clipboard, history and denied storage | — |
| 10 | QR-010 KAAFormula | Mathematics | `02/QR-010.html` | 3.0.0 | Active · PASS | 26 supplied checks, stored formulas, clipboard, export pixels and denied storage | — |
| 11 | QR-011 KAAGrafik | Mathematics | `02/QR-011.html` | 3.0.0 | Active · PASS | Functions, roots, intersections and discontinuities; saved language/theme precedence observed | Info · saved preferences override new URL parameters |
| 12 | QR-012 KAASan | Mathematics | `02/QR-012.html` | 3.0.0 | Active · PASS | Number-line parsing, operations and decimal comparison | — |
| 13 | QR-013 KAABólshek | Mathematics | `02/QR-013.html` | 3.0.0 | Active · PASS | Exact fraction arithmetic and local output | — |
| 14 | QR-014 KAAKonvertor | Mathematics | `02/QR-014.html` | 3.0.0 | Active · PASS | Unit conversions and local output | — |
| 15 | QR-015 KAATeńleme | Mathematics | `02/QR-015.html` | 3.0.0 | Active · PASS | Exact equations and negative-fraction parsing | — |
| 16 | QR-016 KAAMatrica | Mathematics | `02/QR-016.html` | 3.0.0 | Active · PASS | Matrix determinant, output and stale-result handling | — |
| 17 | QR-017 KAASızǵısh | Geometry | `03/QR-017.html` | 3.0.0 | Active · PASS | Distance measurement and local output | — |
| 18 | QR-018 KAASirkul | Geometry | `03/QR-018.html` | 3.0.0 | Active · PASS | Full-circle arc generation and local output | — |
| 19 | QR-019 KAATransportir | Geometry | `03/QR-019.html` | 3.0.0 | Active · PASS | Angle classification and local output | — |
| 20 | QR-020 KAAGeo | Geometry | `03/QR-020.html` | see tool | Active · PASS | Area, perimeter and invalid polygons | — |
| 21 | QR-021 KAATor | Geometry | `03/QR-021.html` | 3.1.2 | Active · PASS | Pointer dragging, geometric transformations, prior Bridge v1 cases | — |
| 22 | QR-022 KAAVektor | Geometry | `03/QR-022.html` | 3.1.0 | Active · PASS | Vector operations and animation, prior Bridge v1 cases | — |
| 23 | QR-023 KAA3D | Geometry | `03/QR-023.html` | 3.1.0 | Active · PASS | Solid formulae, nets and prior Bridge v1 cases | — |
| 24 | QR-024 KAAÓlshe | Geometry | `03/QR-024.html` | 3.1.0 | Active · PASS | Measurement formulae and drag handles, prior Bridge v1 cases | — |
| 25 | QR-025 KAASvetofor | Formative assessment | `04/QR-025.html` | 3.1.0 | Active · PASS | Traffic-light workflow and Pedagogical Pack regressions | — |
| 26 | QR-029 KAASáykes | Formative assessment | `04/QR-029.html` | 3.1.1 | Active · PASS | Match editor, images, JSON and persistence, Geometry Pack regressions | — |
| 27 | QR-030 KAAPikir | Formative assessment | `04/QR-030.html` | 3.0.0 | Active · PASS | Idea authoring, comparison and votes, exports, storage and Bridge v1, QR-030 tests | — |
| 28 | QR-031 KAABulıt | Formative assessment | `04/QR-031.html` | 3.0.0 | Active · PASS | Unicode corpus, deterministic geometry, storage, SVG/PNG and Bridge v1, QR-031 tests | — |
| 29 | QR-032 KAAJuwmaq | Formative assessment | `04/QR-032.html` | 3.1.0 | Active · PASS | Exit-ticket workflow and stored responses, Pedagogical Pack regressions | — |
| 30 | QR-033 KAADıqqat | Attention | `05/QR-033.html` | 3.1.0 | Active · PASS | Focus controls and timers, Pedagogical Pack regressions | — |
| 31 | QR-038 KAAKadr | Attention | `05/QR-038.html` | 3.1.0 | Active · PASS | Frame composition and raster output, VIS-003 regressions | — |
| 32 | QR-039 KAASalıstır | Attention | `05/QR-039.html` | 3.1.0 | Active · PASS | Compare modes, image validation, keyboard wipe and raster output, VIS-003 regressions | — |
| 33 | QR-041 KAARuletka | Creative | `06/QR-041-wheel.html` | 3.1.0 | Active · PASS | Sector alignment, scoring, raster/JSON, real storage and three legacy import languages | — |
| 34 | QR-042 KAAItimallıq · KAAKubik | Creative | `06/QR-042-probability.html?mode=dice` | 3.1.0 | Active · PASS | 3D orientation, dice counts/frequency and CSV, inactivity cancellation | — |
| 35 | QR-043 KAAItimallıq · KAATańge | Creative | `06/QR-042-probability.html?mode=coin` | 3.1.0 | Active · PASS | Coin animation, separate mode/counts/favorites and CSV | — |
| 36 | QR-044 KAAAbak | Creative | `06/QR-044-abacus.html` | 3.1.0 | Active · PASS | Soroban arithmetic, bead modes, input, legacy machine route and favorites | — |
| 37 | QR-045 KAABlok | Creative | `06/QR-045-blocks.html` | 3.1.0 | Active · PASS | Number conversion, reversible exchanges, undo, practice and SVG rendering | — |
| 38 | QR-046 KAATárezı | Creative | `06/QR-046-balance.html` | 3.1.0 | Active · PASS | Rational equivalence, operation limits, identities, contradictions, trial and undo | — |
| 39 | QR-047 KAAOrnament | Creative | `06/QR-047-ornament.html` | 3.1.0 | Active · PASS | Rotations/reflections, four motifs, axes, animation, SVG/PNG and manual Board import | — |
| 40 | QR-048 KAATrigon | Creative | `06/QR-048-trigon.html` | 3.1.0 | Active · PASS | 361 angles, trigonometric singularities, graph gaps, exports, legacy puzzle data | — |
## Findings and limitations

- **FAIL — QA-001, pre-existing.** The assessment fixture fails at the same `storage.mjs` import on the approved baseline and this branch. Its transitive `media.mjs` import is outside the fixture allowlist. The fixture and assessment implementation are unchanged.
- **Info — QR-011, pre-existing.** A saved language/theme overrides URL preferences on later direct visits. A clean start honors each tested parameter. The host and on-page controls have their own locale paths, covered by the KAAQural suite.
- **NOT TESTED.** Full screen-reader and accessibility conformance, exhaustive keyboard flows for every control, complete linguistic review, physical touch/pen, audible quality, and browser engines other than Chrome. Offline PASS records a successful local launch with visible controls. Deeper offline operation, fullscreen, storage denial, conflict handling, exports and cleanup cover the tools exercised in the named tests. The audit does not extend those checks to tools that lack such features or were outside the named cases.

## Overlap

- **QR-015 and QR-046** both solve equations. QR-015 is a solver, and QR-046 presents equivalent operations as a symbolic balance with a trial and undo. This supports different classroom tasks.
- **QR-044 and QR-045** both teach place value. The Soroban exercises bead arithmetic and the blocks visualize base-ten exchanges with individual denominations.
- **QR-042 and QR-043** share one implementation. Separate IDs, launch modes and favorite keys keep established lesson links and allow distinct dice and coin activities.

## Release evidence

See the [release notes, screenshots and exact changed-file inventory](CREATIVE_PACK_04EF.md). Run `node tests/qural-final-browser.mjs`. Set `QA_QURAL_AUDIT_REPORT` to a local output path to capture the machine-readable direct-launch observations. The regression suites were run separately.
