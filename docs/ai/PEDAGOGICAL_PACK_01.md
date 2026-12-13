# PED-001 — Pedagogical Pack 01

**Branch** `codex/pedagogical-pack-01`
**Baseline** `dca0c6eedb2d60f52de3d1b7901a70df36b37085` from clean local and live GitHub `main`
**Worktree** `C:/Users/user/.codex/worktrees/pedagogical-pack-01/mathKAA`

The ZIP supplied the three v3.1.0 candidates. Its integration prompt and manifest establish their provenance and contracts. The owner’s separate request supplied the retirement and consolidation decisions. All three overlay SHA-256 values matched the manifest before integration.

## Result and scope

The catalog has **40 entries, 38 active**, across **six categories**. Platform navigation still has **17 modules**. QR-001–024 and the QR-030/031 tool implementations match the baseline byte-for-byte. Existing tool IDs carry their original numbers. Launcher lookup now uses the tool number explicitly so deleting preceding records does not shift routes.

The 30–35 target requires a later scope decision. The 24 protected tools, five required release or regression tools, and eight deferred creative tools already total 37. Current counts also retain QR-029 and the two audit-only presentation entries.

### Retained and integrated inventory

| Category | Count | Entries |
| --- | ---: | --- |
| Classroom organization | 8 | 001 KAAWaqıt, 002 KAATańla, 003 KAATopar, 004 KAABall, 005 KAATınıshlıq, 006 KAANáwbet, 007 KAAOrın, 008 KAAReje |
| Mathematical tools | 8 | 009 KAAEsap, 010 KAAFormula, 011 KAAGrafik, 012 KAASan, 013 KAABólshek, 014 KAAKonvertor, 015 KAATeńleme, 016 KAAMatrica |
| Geometry | 8 | 017 KAASızǵısh, 018 KAASirkul, 019 KAATransportir, 020 KAAGeo, 021 KAATor, 022 KAAVektor, 023 KAA3D, 024 KAAÓlshe |
| Classroom feedback | 5 | 025 KAASvetofor **integrated**, 029 KAASáykes, 030 KAAPikir, 031 KAABulıt, 032 KAAJuwmaq **integrated** |
| Presentation | 3 | 033 KAADıqqat **integrated and active**, 038 KAAKadr **planned**, 039 KAASalıstır **planned** |
| Creative and probability | 8 | 041 KAARuletka, 042 KAAKubik, 043 KAATanga, 044 KAAMashina, 045 KAABlok, 046 KAATarazı, 047 KAAOrnament, 048 KAAOyla |

| Retired ID | Disposition |
| --- | --- |
| QR-026 KAASoraw | KAASınaw's fill-in and numeric practice cover editable prompts, answer checking and feedback. Dedicated HTML and registry entry removed. |
| QR-027 KAADurıs | KAASınaw's authorable true/false practice covers the activity. Dedicated HTML and registry entry removed. |
| QR-028 KAAQáte | KAASınaw can author an incorrect worked example as a prompt and score the numeric or text correction. Dedicated HTML and registry entry removed. |
| QR-034 KAAPerde | Merged into QR-033 as a full or partial curtain with top and left reveal directions. Registry placeholder removed. |
| QR-035 KAAAsh | Explicit retirement. Dedicated step-reveal HTML, registry entry, and implementation branch removed. |
| QR-036 KAAÚlkeyt | Merged into QR-033 as a 2×–4× magnifier with pointer and keyboard control. Registry placeholder removed. |
| QR-037 KAALazer | Merged into QR-033 as a pointer, touch, and keyboard laser. Registry placeholder removed. |
| QR-040 KAAQaytala | Explicit retirement. Registry placeholder removed. It had no dedicated runtime. |

### Audit-only decisions

- **QR-029** remains launchable. The assessment engine models matching, but current KAASınaw authoring cannot create or practice this matching interaction. The retained matching workflow was exercised in Chrome.
- **QR-038** stays planned. KAADoska already exports its active page to PNG or SVG and records board sessions. Capture beyond the board was outside the demonstrated equivalence.
- **QR-039** stays planned. KAAPikir compares survey snapshots, KAALab compares numbers, and KAADoska can place two models on a board. No equivalent linked two-model comparison was verified.
- **QR-044** overlaps linear functions in QR-011, KAALab and KAAOray. Its hidden input/output rule gives it a distinct classroom prompt.
- **QR-045** overlaps LAB-001 place value and regrouping. Its direct hundred, ten and unit block display stays available.
- **QR-046** overlaps QR-015 linear equations and KAALab balance models. The creative-phase review can decide how the equation and balance activities should converge.
- **QR-048** overlaps KAASınaw's fill-in scoring and KAAOray's puzzle library. Its editable short puzzle still works and remains in the deferred phase.
- **QR-041–048** were reserved for the next integration phase. The dice and coin tools retain their probability workflows.

## Integration notes

- **QR-025** uses manual three- or five-level tallying, independent rounding, history and undo. Its existing candidate storage key remains in place. Stale tabs and denied or full storage report a session warning. Percentages are rounded independently.
- **QR-032** keeps its standalone math engine identical to the supplied test copy. The legacy import command reads the selected language's original question and response keys without writing them. Old answers become unrated records. Each historical answer is one record because the old format had no respondent grouping. A private export confirmation precedes JSON download. Teacher and student modes are local UI modes. Aggregates and presentation omit individual answers.
- **QR-033** adds curtain and laser controls to the existing lens and tour. These presentation controls are live-only. Exports retain saved spotlight regions. Imported raster materials export locally and can be inserted manually using PNG when the Bridge SVG sanitizer rejects embedded raster images.
- **Bridge v1** retains its original validation and transaction behavior. The allowlist adds only QR-025, QR-032 and QR-033. Each sender now observes the actual host theme message and preserves compatible candidate theme messages.
- Historical editor storage and favorite IDs are preserved. Removed entries do not appear in active launchers, catalog search results or visible favorite counts. Their four old dedicated pages are gone. Git history retains their source.

## Verification

| Check | Result |
| --- | --- |
| Archive provenance | PASS — all three overlay SHA-256 values match the ZIP manifest |
| Mathematics | PASS — 3 focused groups, including 8,000 QR-025 count combinations, QR-032 statistics and supplied-source parity, and QR-033 region geometry |
| Integrated Chrome | PASS — 11 case groups, real HTTP and offline file URLs, KAA/UZ/RU, both themes, 360/768/1024/1440/1920 px, and zero runtime or console errors |
| Storage and privacy | PASS — reload, denial, quota and stale-write protection, original legacy keys, QR-032 private answers excluded from presentation and aggregate exports |
| KAADoska and KAASabaq | PASS — all three tools launched from the lesson shortcut, inherited a live theme and language, returned to the lesson, and sent one undoable image per request |
| Catalog and protected scope | PASS — stable IDs and byte-identical protected tool files, six categories and 17 navigation entries; historical storage survives; removed URLs return HTTP 404 |
| Regressions | PASS — KAAQural, QR-030, QR-031, KAASınaw, KAABaha and ORAY Chrome, workspace, static, lab math and 56 Node test groups |
| Full platform Chrome | PASS — all 105 checks passed in a serial rerun with the unchanged assertions and timeouts. The earlier concurrent run timed out during the LAB-002 Cancel pairs click at 768 px and during generic page loading before the KAADoska pen and pinch case at 1920 px. Both cases also passed in separate scenario runs on the feature checkout and the clean baseline. The evidence points to timing instability rather than a reproducible product regression. |
| QA-001 | FAIL, pre-existing — the same assessment fixture `storage.mjs` dynamic-import error reproduced on the baseline and feature worktree |
| Other environments | NOT TESTED — Firefox, Safari, physical touch hardware, printer output and audible sound quality. Archive Python injection harnesses were adapted to the repository’s Playwright Node setup and replaced by hosted and offline QA. |

## Evidence and exact file changes

Actual Chrome captures are included for pull request review.

- [40-tool catalog](pedagogical-pack-01-evidence/catalog-40-tools.png)
- QR-025 [desktop](pedagogical-pack-01-evidence/qr-025-desktop.png), [mobile dark](pedagogical-pack-01-evidence/qr-025-mobile-dark.png), [board import](pedagogical-pack-01-evidence/qr-025-board.png)
- QR-032 [student](pedagogical-pack-01-evidence/qr-032-student.png), [presentation](pedagogical-pack-01-evidence/qr-032-presentation.png), [mobile dark](pedagogical-pack-01-evidence/qr-032-mobile-dark.png), [board import](pedagogical-pack-01-evidence/qr-032-board.png)
- QR-033 [magnifier](pedagogical-pack-01-evidence/qr-033-magnifier.png), [curtain and laser](pedagogical-pack-01-evidence/qr-033-curtain-laser.png), [mobile dark](pedagogical-pack-01-evidence/qr-033-mobile-dark.png), [board import](pedagogical-pack-01-evidence/qr-033-board.png)

- Integrated `modules/kaa-qural/04/QR-025.html`, `modules/kaa-qural/04/QR-032.html`, and new `modules/kaa-qural/05/QR-033.html`.
- Removed `modules/kaa-qural/04/QR-026.html`, `QR-027.html`, `QR-028.html`, and `modules/kaa-qural/05/QR-035.html`.
- Updated `modules/kaa-qural/tool-registry.js`, `catalog-host.js`, `shared/catalog.js`, `shared/engine.js`, `shared/upgrade.js`, and `README.md`.
- Updated `modules/kaa-doska/qural-bridge.js` and `scripts/validate-workspace.mjs`.
- Added `tests/pedagogical-pack-browser.mjs` and `tests/pedagogical-pack-math.mjs`. Updated the catalog count expectations in `tests/qr-030-browser.mjs` and `tests/qr-031-browser.mjs`.
- Updated `TASKS.md`, `HANDOVER.md`, `docs/ai/HANDOFF.md`, and `docs/ai/PROJECT_STATE.md`. Updated `AGENTS.md` for sparse tool IDs. Added this review report and the 12 linked screenshot files.

Run `node --test tests/pedagogical-pack-math.mjs` and `node tests/pedagogical-pack-browser.mjs`. The browser runner accepts `QA_PLAYWRIGHT_PATH`, `QA_BROWSER_EXECUTABLE`, and `QA_PEDAGOGICAL_SCREENSHOTS`.

The three modules package their own runtime into their HTML. Their local catalog links rely on the MathKAA checkout, and the board bridge needs a same-origin hosted parent.
