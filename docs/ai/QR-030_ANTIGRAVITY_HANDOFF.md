# QR-030 Antigravity integration handoff

- **Task** QURAL-MOD-004 / QR-030, KAAPikir 3.0.0 Professional.
- **Worktree** `C:/Users/user/.codex/worktrees/qr-030-kaapikir-professional/mathKAA`.
- **Branch and base** `codex/qr-030-kaapikir-professional` at `3a03f66b5cf743e5f8d578ec4d89a4e9f7af34f5`. The branch contains the QR-030 release candidate for pull request review.
- **Launch** The existing QR-030 registry entry continues to resolve to `modules/kaa-qural/04/QR-030.html`. Keep its five `qr-030.*` / `qr-030-*.js` assets next to it. Hosted launch uses the existing KAAQural language and theme messages and works from the existing KAASabaq lesson shortcut.
- **Board** The sole receiver change adds QR-030 to the Bridge v1 allowlist. The sender uses canonical frame targeting, one pending request, matching ACK and the four-second timeout. The receiver rasterizes inert SVG and inserts one undoable image. The sender uses the existing same-origin floating-pane or modal route. Open KAADoska first. Individual chart elements are part of the single image.
- **Storage** Version 1 under `kaaqural-v3-030`. Valid `kaaqural-v2-30-{kaa,uz,ru}` question/option strings are copied and retained at their original keys. Explicit Save writes the survey. Browser denial or quota issues retain session use and allow JSON export. The supported JSON format is `MathKAA.QR-030` version 1.
- **Verification** Run `node --test tests/qr-030-math.mjs` and `node tests/qr-030-browser.mjs`. Set `QA_PLAYWRIGHT_PATH` and `QA_BROWSER_EXECUTABLE` as needed. Set `QA_QR030_SCREENSHOTS` for captures. See the [QA report](QR-030_QA_REPORT.md) for exact results and evidence.
- **Owner review** Review the scoped worktree diff and browser evidence before integration. The roadmap decision remains 8 upgrades and 11 replacements. QR-031 is outside this delivery.
