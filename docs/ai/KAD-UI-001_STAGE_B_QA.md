# KAD-UI-001 Stage B · Functional repair and verification

**Owner review · 2026-12-11, Asia/Tashkent**

- **Branch** `codex/kad-ui-001-creative-professional` in the existing isolated worktree.
- **Baseline** `ffddb93d38273c07cd4b761113c532d674a7f63b`. The starting branch, local `main`, and fetched `origin/main` matched. Stage A audit evidence remains in the worktree.
- **Scope** Functional repairs for D01–D12. The Floating Glass + Soft 3D proposal remains in [Stage A](KAD-UI-001.md). No redesign or schema change is included.

## Defect-by-defect acceptance

The dedicated browser suite is [tests/kaadoska-stage-b-browser.mjs](../../tests/kaadoska-stage-b-browser.mjs). Each D01–D12 row has a named case with actual browser actions and observed outcomes. `presenter.js`, `eboard.js`, `workspace-ui.js`, and `media-ui.js` below are under `modules/kaa-doska/`. Locale changes are in `translations.js` and its three generated JSON mirrors.

| Finding | Root cause | Changed runtime files | Correction | Automated regression | Result | Remaining limitations |
| --- | --- | --- | --- | --- | --- | --- |
| D01 · Preparation unclear | Native disabled Reveal had no associated reason or save path. | `index.html`, `presenter.js`, `styles.css`, locales | Attach localized empty-state guidance to Reveal. Keep a labeled Prepare disclosure, editor help, and a distinct disabled appearance. | D01 checks disabled state, rendered styling, description, editor and Save. Responsive cases cover all three locales. | **PASS** | Screen-reader speech was not tested. |
| D02 · Save on blur | Textarea `change` committed implicitly. | `index.html`, `presenter.js`, locales | Treat typed text as a draft. Save commits trimmed text. Cancel restores the saved answer. Editing a revealed answer hides it immediately. | D02 changes focus and switches panels, checks storage before Save, then verifies Cancel, Save, and hidden state. | **PASS** | Drafts are session-local and reset when the active page or saved answer changes. |
| D03 · Stale answer visibility | Reveal flag survived changes to content on the same page ID. | `presenter.js`, `eboard.js` | Track active page object and saved answer. Reset visibility on edits, clears, page transitions and relevant history changes. Clear both canvas and live text. | D03 checks replacement, clearing, undo/redo, page switching, return and reload. Export and recorder cases inspect generated outputs. | **PASS** | Video retains earlier frames already recorded while the answer was visible. |
| D04 · Escape leaves panels open | Board key handling skipped workspace disclosures. | `eboard.js`, `workspace-ui.js`, locales | Close the open workspace panel first and restore summary focus. Active dialogs retain their existing native handling. | D04 sends real keyboard input from the answer textarea and checks closure and focus. | **PASS** | Tested in Chrome on Windows. |
| D05 · Accessibility names/state | Protractor and text fields lacked associated labels. Swatch activation changed CSS only. | `index.html`, `eboard.js`, `styles.css`, locales | Associate input labels and provide localized palette names and pressed states. | D05 queries the accessible roles and names, selects Red, verifies pressed state and the color of a saved stroke. | **PASS** | Accessibility tree was checked. Speech output was not tested. |
| D06 · Overlapping panels | Several disclosures occupied the same anchor and stayed open. | `workspace-ui.js`, `media-ui.js`, `eboard.js`, `styles.css` | Make all five footer disclosures mutually exclusive. Close them on Escape, switching tools or leaving the route. | D06 opens all five in sequence, checks a single open panel, runs/resets the timer, downloads and reimports a PNG, and locks the resulting image. | **PASS** | Embedded library content retains its own modal controls. |
| D07 · Classroom panel covers answer | Bottom-anchored controls intersected the painted answer. | `presenter.js`, `styles.css`, `index.html`, `eboard.js` | Close the classroom panel on Reveal, focus a reachable Hide button, and reserve space above the card when the panel reopens. | D07 compares actual canvas alpha bounds against the open panel. Additional cases cover normal/native/CSS presentation and a simulated mobile touch workflow. | **PASS** | Very long multiline answers can be shortened visually on short canvases. The full text remains in the editor, live region and editable project. |
| D08 · Geometry buttons clipped | Content-sized grid tracks exceeded the toolbar width. | `styles.css` | Constrain the four tracks and allow their labels to wrap. | D08 checks visual hit targets before horizontal scrolling. The width/language/theme matrix checks both grid widths. | **PASS** | Physical touch hardware was not tested. |
| D09 · Same-ID reopen retains reveal | Project replacement preserved an ID and the transient flag survived. | `presenter.js` | Compare the active page object and reset presentation state when the accepted import replaces it. | D09 exports and reopens the project using a real file chooser event and checks hidden canvas, same page ID, version and text. | **PASS** | Native OS file dialog interaction was handled by Playwright. |
| D10 · Escape commits polygon later | Escape failed to clear the draft vertices and preview before switching tools. | `eboard.js`, `index.html`, `styles.css`, locales | Clear vertices, preview and pointer gesture on Cancel or Escape. Give mouse and touch users Finish and Cancel controls. Preserve Enter, double-click and legacy switch-to-finish. | D10 checks transparent preview, no object after tool switch, and a persisted polygon after Finish. Simulated touch also cancels through the on-board button. | **PASS** | Physical multitouch was not tested. |
| D11 · Graph stays open on Text | Text was exempt from closing previous popovers. | `eboard.js` | Close the existing popover when entering Text. A canvas click opens the Text field at the chosen point. | D11 switches from Graph to Text, checks both popovers, then places text on the canvas. | **PASS** | No change to graph parsing or formulas. |
| D12 · Native fullscreen covers lab route | Header navigation activated the catalog before exiting board fullscreen. | `app.js`, `eboard.js`, `index.html`, locales | Await board fullscreen exit before switching routes. If the browser rejects exit, stay on the board and report how to proceed. | D12 tests rejected exit feedback, native and CSS exit, catalog hit testing, lab search and board return. | **PASS** | Native fullscreen was tested in installed Windows Chrome. CSS fullscreen was forced by rejecting the native request. |

## Answer workflow and output

1. Open **Classroom → Prepare Answer**. Enter text and choose **Save answer**. Save a blank field to remove an existing answer. **Cancel** restores the prior saved text.
2. Choose **Reveal Answer**. The classroom panel closes and the focused **Hide Answer** control stays in the workspace footer. Reopening the classroom controls leaves the answer card visible below the panel. Reveal is unavailable when the answer is empty, has unsaved edits, or the curtain is closed. Each state has guidance.
3. The page owns the saved text. Visibility is transient. Changing the text, switching pages, reopening the project and refreshing all leave the answer hidden until explicitly revealed. Hide changes no document data.
4. PNG, SVG and PDF use the board-only representation. The browser test compares file bytes with the answer shown and hidden. Version 4 project JSON still carries the original editable answer field and omits visibility. Recording composites the displayed presentation layer and verified frames before, during and after a reveal.

## Regression results

| Suite | Result | Evidence |
| --- | --- | --- |
| Stage B Chrome cases | **PASS** | 20 groups, including 12 individually named defect regressions, recording/output checks, simulated touch and five responsive widths. |
| Platform browser | **PASS** | 105 cases across 360, 768, 1024, 1440 and 1920 px. The existing KAADoska-specific cases exercised ink, pages, lock, history, math, fullscreen, class controls, recording, file import/export and pressure/pinch. |
| KAAQural and Bridge v1 | **PASS** | 42 groups, including the 12 real Bridge senders, acknowledgments and board insertion. |
| Assessment browser | **PASS** | 13 KAASınaw, 13 KAABaha, and 2 engine checks. Existing assessments, games and diagnostics remained on their routes. |
| Existing unit and focused math | **PASS** | 35 unit tests, including all 15 KAADoska tests, and five KAALab math checks. |
| Workspace and static | **PASS** | 17 navigation modules, 989 locale keys per language, valid mirrors and static assets. |
| Full browser storage denial | **FAIL — known baseline** | The app shell `SecurityError` reproduced. FND-003 remains separate. |
| Hardware and additional environments | **NOT TESTED** | Physical touch, stylus and microphone hardware, screen-reader speech, Firefox/Safari, long recording caps, and Windows native file dialog interaction. |

Chrome ran over isolated loopback HTTP with Node 24.22.3 and Playwright 1.58.2. The simulated touch case used Playwright touchscreen input with `hasTouch`. Native fullscreen used the installed Chrome API. The fallback test deliberately rejected the native request. See [focused browser output](kad-ui-001-stage-b-evidence/focused-chrome.txt) and [regression summary](kad-ui-001-stage-b-evidence/regression-summary.txt).

The first integrated pass caught a mobile image-lock regression introduced during Stage B. Programmatic Select after import was dismissing Files before the teacher could read the status. The repair limits tool-driven dismissal to explicit drawing-tool actions. D06 now checks that Files remains open through image import and the image can be locked after closing it.

### Browser evidence

| Scenario | Stage A before | Stage B after |
| --- | --- | --- |
| Preparation and disabled Reveal | [Desktop baseline](kad-ui-001-evidence/desktop-answer-empty.png) | [Explicit Save and disabled explanation](kad-ui-001-stage-b-evidence/desktop-answer-preparation.png) |
| Answer behind classroom controls | [Covered answer](kad-ui-001-evidence/desktop-answer-covered.png) | [Visible answer with controls open](kad-ui-001-stage-b-evidence/desktop-answer-unobscured.png) |
| Native fullscreen to KAALab | [Catalog hidden by fullscreen](kad-ui-001-evidence/fullscreen-lab-native.png) | [Catalog visible after exit](kad-ui-001-stage-b-evidence/desktop-fullscreen-returns-to-lab.png) |
| Mobile and fullscreen | [Russian Dark baseline](kad-ui-001-evidence/mobile-dark-teacher.png) | [Russian Dark controls](kad-ui-001-stage-b-evidence/mobile-dark-answer-controls.png), [simulated touch reveal](kad-ui-001-stage-b-evidence/mobile-touch-answer-revealed.png), [native fullscreen](kad-ui-001-stage-b-evidence/fullscreen-native-answer.png), [CSS fullscreen](kad-ui-001-stage-b-evidence/fullscreen-css-answer.png) |

### Reproduce

Set `QA_PLAYWRIGHT_PATH` to the Playwright package directory if it is not installed in the worktree, and set `QA_BROWSER_EXECUTABLE` to Chrome. To capture screenshots, set `QA_KAD_SCREENSHOTS` to a writable directory. Run Chrome suites serially.

```text
node tests/kaadoska-stage-b-browser.mjs
node tests/browser.mjs
node tests/kaaqural-browser.mjs
node tests/kaasinaw-browser.mjs
node tests/kaabaha-browser.mjs
node tests/assessment-browser.mjs
node --test tests/assessment.mjs tests/kaabaha.mjs tests/kaadoska.mjs
node tests/lab-001.mjs
node tests/lab-002.mjs
node tests/labs-003-005.mjs
node scripts/validate-workspace.mjs
node tests/static.mjs
git diff --check
```

## Stage B changed files

- **Shared shell integration** `index.html` adds accessible board controls. `styles.css` updates board-only selectors. `app.js` waits for fullscreen exit in the existing KAALab shortcut handler.
- **Board behavior** `modules/kaa-doska/{presenter,eboard,workspace-ui,media-ui}.js`.
- **Localization** `translations.js` and `locales/{kaa,uz,ru}.json`.
- **Browser tests** `tests/kaadoska-stage-b-browser.mjs` adds focused coverage. `tests/browser.mjs` uses explicit Save and verifies the restored curtain flow.
- **Docs and evidence** `docs/ai/KAD-UI-001.md`, `docs/ai/KAD-UI-001_CONTROL_INVENTORY.md`, this report, `TASKS.md`, `HANDOVER.md`, `docs/ai/HANDOFF.md` and Stage B logs/screenshots under `docs/ai/kad-ui-001-stage-b-evidence/`. The Stage A evidence remains intact.

The isolated worktree is left uncommitted for owner review. Local `main` still matches the approved baseline.
