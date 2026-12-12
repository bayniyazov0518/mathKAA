# QR-030 QA report

**Candidate** KAAPikir 3.0.0 Professional · QURAL-MOD-004

**Baseline** `3a03f66b5cf743e5f8d578ec4d89a4e9f7af34f5`, verified against local `main`, local `origin/main` and live GitHub `main`.
**Environment** Windows, Node 24.24.0, Playwright 1.58.2 and headless Chrome 158.0.8127.108.

| Check | Status | Result |
| --- | --- | --- |
| Mathematical model and geometry | PASS | 8 deterministic groups. Verified 10/20/30 frequencies, angles 60°/120°/180°, the all-zero case, three tied modes, both denominators for 15/10/5 with 20 respondents, invalid counts, full-circle geometry, stable category IDs and JSON/CSV validation. |
| QR-030 functional browser QA | PASS | 8 case groups and zero runtime or console errors. All five display modes, authoring, vote changes and reset, presets, snapshots, save and reopen, JSON validation, CSV neutralization and Unicode, inert SVG, PNG and print layout. |
| Responsive, language and theme | PASS | 360, 768, 1024, 1440 and 1920 px in KAA, UZ and RU with light and dark themes. Keyboard navigation, native fullscreen entry and exit, and reduced-motion test context. |
| Offline and storage | PASS | Packaged `file://` page, offline PNG and return to the local catalog. The tested legacy KAA editor text migrated with its original key intact. Storage denial kept a working session and downloadable JSON. |
| KAADoska Bridge v1 | PASS | Hosted dock sends inert SVG. One ACKed raster import creates one object on the active page, duplicate pending clicks create no extra object, and one undo removes it. Timeout and standalone guidance verified. Existing Bridge v1 security and other senders passed their regression suite. |
| KAASabaq | PASS | Opened a real local lesson and selected QR-030 through the lesson’s existing KAAQural shortcut. Verified language and theme propagation and the same lesson frame on return. The site catalog modal also opened and closed QR-030. |
| Protected scope | PASS | Registry and navigation checks cover 48 tools, six categories and 17 entries. QR-001–029 and QR-031–048 files and registrations are intact. Bridge changes are limited to the QR-030 allowlist entry. |
| Regression | PASS | Platform, KAAQural, KAASınaw, KAABaha, and ORAY-001 browser suites. Workspace and static validation, LAB-001–005 mathematical checks, and 38 existing Node test groups passed. |
| Shared assessment browser fixture | FAIL | `tests/assessment-browser.mjs` fails on both the feature worktree and baseline when dynamically importing the fixture’s `storage.mjs`. The fixture allowlist omits its `media.mjs` dependency. Tracked as QA-001 in [TASKS.md](../../TASKS.md). |
| Other environments | NOT TESTED | Firefox, Safari, physical mobile/tablet hardware, printer output and quota exhaustion specific to the QR-030 library. |

## Screenshot evidence

Playwright captured these nine images from the sample surveys in headless Chrome.

- [Desktop bar chart](qr-030-evidence/desktop-bar-light.png), [dark pie chart](qr-030-evidence/desktop-pie-dark.png), [doughnut](qr-030-evidence/desktop-doughnut.png)
- [Horizontal bar chart](qr-030-evidence/horizontal-bar.png), [frequency table](qr-030-evidence/frequency-table.png), [snapshot comparison](qr-030-evidence/comparison-mode.png)
- [Mobile 360 px](qr-030-evidence/mobile-360.png), [tablet 768 px](qr-030-evidence/tablet-768.png), [KAADoska import](qr-030-evidence/kaadoska-bridge.png)

The studio uses original code-drawn SVG, system fonts, browser APIs, and the repository storage adapter. There are no new third-party assets or runtime packages. Offline use requires the local scripts and stylesheet in their repository locations.

## Reproduce

Run `node --test tests/qr-030-math.mjs` and `node tests/qr-030-browser.mjs`. The browser runner accepts `QA_PLAYWRIGHT_PATH`, `QA_BROWSER_EXECUTABLE` and `QA_QR030_SCREENSHOTS`.

Regression commands include `node scripts/validate-workspace.mjs`, `node tests/static.mjs`, the three LAB-001–005 scripts and the `browser.mjs`, `kaaqural-browser.mjs`, `kaasinaw-browser.mjs`, `kaabaha-browser.mjs`, `oray-001-browser.mjs` and `assessment-browser.mjs` suites in `tests/`.
