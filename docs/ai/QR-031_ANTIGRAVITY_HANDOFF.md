# QR-031 Antigravity integration handoff

- **Task** QURAL-MOD-004 / QR-031, KAABulıt 3.0.0 Professional.
- **Branch and baseline** `codex/qr-031-kaabulit-professional` at `d858d9d9561f4eb8ede8e555ea3175f2fa9c63e1` (merged PR #16).
- **Worktree** `C:/Users/user/.codex/worktrees/qr-031-kaabulit-professional/mathKAA`. The branch carries the QR-031 release candidate for pull request review.
- **Launch** Preserve registry ID QR-031 and `modules/kaa-qural/04/QR-031.html`. The existing dock and lesson shortcut send their language and theme to the tool. File use requires its four scripts and stylesheet plus `core/storage.js` and `core/icons.js` at the existing relative paths.
- **Layout** `qr-031-model.js` owns normalized token counts, case policy, statistics, validation and seeded placement. `qr-031-view.js` measures and renders with the same browser font metrics and exports the cloud without interactive SVG attributes. Placement does bounded grid search and reports every omitted word.
- **Storage** `kaaqural-v3-031` schema 1. Project JSON uses `MathKAA.QR-031` version 1. The legacy QR-031 editor had no persistence. Other tool keys are untouched. Storage denial and quota errors leave the in-memory session usable, with JSON available for recovery.
- **Board** The receiver adds QR-031 to its allowlist. Keep Bridge v1, canonical frame and origin checks, one pending request and matching ACKs. The board receives one raster chart object.
- **Verification** Run `node --test tests/qr-031-math.mjs` and `node tests/qr-031-browser.mjs`. Use the browser environment variables listed in the [QA report](QR-031_QA_REPORT.md). QA-001 remains the separate baseline fixture failure.

[Release notes](QR-031_RELEASE_NOTES.md)
