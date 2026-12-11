# KAD-UI-001 Stage A · KAADoska Creative Professional audit

**Stage A accepted · 2026-12-11, Asia/Tashkent**

Stage B repaired D01–D12 in this worktree. The [Stage B QA report](KAD-UI-001_STAGE_B_QA.md) records the corrections, automated regressions, and before-and-after captures. Stage C implements the approved Floating Glass + Soft 3D proposal. The [Stage C QA report](KAD-UI-001_STAGE_C_QA.md) has the control changes and before-and-after evidence. The [Stage D v4.1.0 final QA report](KAD-UI-001_STAGE_D_QA.md) records the final candidate, answer readability and privacy, and regression results. The baseline audit below is retained for comparison.

The core Hide Answer control works for a prepared text answer. The audit reproduced three ways a teacher can lose confidence in it: the preparation step is hidden behind a second disclosure, the classroom panel can cover the revealed answer, and stale visibility can reveal replacement text or reopen a saved answer without an explicit Reveal action.

- **Baseline** `ffddb93d38273c07cd4b761113c532d674a7f63b`, the ASM-001 merge from PR #10. Live GitHub `main`, the fetched `origin/main`, local `main`, and the clean starting checkout all matched.
- **Isolated branch** `codex/kad-ui-001-creative-professional` under `C:/Users/user/.codex/worktrees/kad-ui-001-creative-professional/mathKAA`.
- **Scope** Stage A audit, evidence, and design proposal. Stage A changed documentation and QA evidence. The audit exercised the approved baseline.
- [Full functional control inventory](KAD-UI-001_CONTROL_INVENTORY.md) · [Focused browser evidence](kad-ui-001-evidence/browser-evidence.txt) · [Baseline regression results](kad-ui-001-evidence/regression-summary.txt)

## Audit setup

Node 24.22.3, Playwright 1.58.2, Chrome 158.0.8127.108 on Windows. The harness served the unmodified app over loopback HTTP with isolated contexts. It stubbed external asset requests for deterministic local runs. Checks used actual clicks, keyboard input, persisted objects and page records, canvas pixels, downloads, decoded video, focus, and element hit testing. The capture tests use a synthetic browser microphone and intentionally reject the native API for the CSS fallback. The baseline runner exercised both professional assessment modules, Bridge, and the existing platform and lab suites.

With Playwright 1.58.2 available, set `QA_PLAYWRIGHT_PATH` to its installed package directory and `QA_BROWSER_EXECUTABLE` to Chrome. Run `node tests/browser.mjs`, `node tests/kaaqural-browser.mjs`, `node tests/kaasinaw-browser.mjs`, `node tests/kaabaha-browser.mjs`, and `node tests/assessment-browser.mjs` serially. Also run `node --test tests/assessment.mjs tests/kaabaha.mjs tests/kaadoska.mjs`, `node scripts/validate-workspace.mjs`, `node tests/static.mjs`, `node tests/lab-001.mjs`, `node tests/lab-002.mjs`, and `node tests/labs-003-005.mjs`.

## Architecture and control path

KAADoska mounts at `#section-eboard` with route ID `eboard`. [index.html](../../index.html#L312) holds the shell, canvas stack, toolbar, footer and dialogs. [styles.css](../../styles.css#L3094) defines overlays, tool grids, viewport behavior and responsive rules. [app.js](../../app.js#L4949) binds the KAALab and KAAQural shortcuts and supplies app language, theme and route context.

| Runtime area | Responsibility |
| --- | --- |
| [eboard.js](../../modules/kaa-doska/eboard.js) | Pointer and keyboard input, selection, drawing, view, fullscreen, rendering, transactions and exports. |
| [workspace-ui.js](../../modules/kaa-doska/workspace-ui.js) and [advanced-ui.js](../../modules/kaa-doska/advanced-ui.js) | Pages, object properties, disclosures, drafting tools, snap, graph parameters, analysis and formula editor. |
| [board-data.js](../../modules/kaa-doska/board-data.js), [geometry.js](../../modules/kaa-doska/geometry.js), [constructions.js](../../modules/kaa-doska/constructions.js), [formulas.js](../../modules/kaa-doska/formulas.js), [math.js](../../modules/kaa-doska/math.js) | Schema/version 4, compatibility with earlier formats, command history, coordinate transforms, geometry constraints, notation and safe graph evaluation. |
| [presenter.js](../../modules/kaa-doska/presenter.js) and [library.js](../../modules/kaa-doska/library.js) | Per-page prepared answer and transient classroom state, resource catalog, pins, previews and lesson excerpts. |
| [media-ui.js](../../modules/kaa-doska/media-ui.js), [recorder.js](../../modules/kaa-doska/recorder.js), [board-files.js](../../modules/kaa-doska/board-files.js), [vector-export.js](../../modules/kaa-doska/vector-export.js) | Local capture, import/export, storage recovery, and render formats. PDF tests exercise the packaged PDF.js worker through the UI. |
| [qural-bridge.js](../../modules/kaa-doska/qural-bridge.js) and [INTEGRATION.md](../../modules/kaa-doska/INTEGRATION.md) | Bridge v1, KAALab snapshots, library adapters and protected application integration. |

## Hide Answer walkthrough

1. Open KAADoska over HTTP. In the bottom toolbar, open Classroom controls, then **Prepare Answer**. Type a text answer for the current page. Move focus out of the field to commit it. The handler trims the text and records it in `page.answer` through the normal board command and autosave path.
2. Choose **Reveal Answer**. The presentation canvas draws a separate text card and the live region receives the answer. The same button becomes **Hide Answer**. Clicking it clears both layers. A drawn or selected object has no role in this workflow. Text drawn with the canvas Text tool continues to be part of the board after hiding the prepared answer.
3. Hide and Reveal worked three successive times in the ordinary workspace. Both native and CSS fullscreen could reveal and hide it. Closing the classroom curtain covered the answer and cleared the live region. Reopening the curtain restored the previous reveal. The classroom controls operate inside the same board shell in each mode.
4. Undo/redo stores or removes the prepared string as a board edit. Visibility is presenter state outside the command stack. Changing pages or refreshing resets visibility, while the answer survives on its original page. Undoing a revealed answer to empty and then redoing it exposes it again. Same-ID project reopen can also retain visible state.
5. PNG, SVG and PDF were byte-for-byte identical with the answer hidden and revealed on an unchanged board. Editable JSON includes the answer in plain text, with no visibility flag. The recorded video had a light board, then the answer card, then a light board after hiding it. Earlier frames retain what was displayed during recording.

Relevant implementation: [classroom markup](../../index.html#L489), [presenter state and event handlers](../../modules/kaa-doska/presenter.js#L83), [board change/save path](../../modules/kaa-doska/eboard.js#L1002), [separate export and recording paths](../../modules/kaa-doska/eboard.js#L1112), and [project JSON](../../modules/kaa-doska/board-data.js#L152).

## Confirmed defects and reproduction

| ID / Priority | Reproduce in baseline | Expected and observed | Root cause and proposed correction |
| --- | --- | --- | --- |
| D01 / P1 | Open Classroom controls on a new page. Look for Hide Answer or try Reveal Answer. | The workflow should explain the prerequisite. Reveal is disabled with no associated guidance. The answer editor is in another collapsed section. Canvas objects do not enable it. A01/A02. | The presenter only sets a native disabled flag based on `page.answer`. Put a visible **Prepare answer** action and an empty-state explanation next to the control. |
| D02 / P1 | Open Prepare Answer and type on a blank page. Inspect Reveal while the field still has focus, then Tab or click Reveal. | The editing state should make the save boundary clear. Reveal stayed disabled while typing. The pointer attempt did commit and reveal in this Chrome build. While editing an already revealed answer the old answer stayed live until blur, then changed immediately. A03. | The handler commits only on textarea `change`. Add explicit **Save answer** and **Cancel** actions with a localized state message. A saved edit should start hidden. |
| D03 / P0 | Prepare and reveal an answer. Clear the field and Tab. Type a replacement and Tab. Separately, reveal and undo the edit to blank, then redo it. | An empty page should show a preparation state and a restored/replacement answer should require an explicit Reveal. The disabled button still said Hide. The replacement and the redo answer appeared automatically. A04/B11. | `revealed` resets on page ID change only. Reset on deletion and when answer content changes through authoring or board history. Use a distinct empty state. |
| D04 / P2 | Focus Classroom summary, press Enter, then Escape with all presentation effects off. | Escape should close the open panel and restore logical focus. The panel stayed open. A08. | Board Escape handles presentation effects, popovers, fullscreen and selection, without targeting the footer disclosures. Define a layer priority and restore focus to the initiating summary. |
| D05 / P2 | Open Protractor, Graph and Text. Inspect Chrome's accessibility tree, then inspect the active color swatch. | Controls should have persistent names and expose selected state. Angle slider was unnamed. The two text inputs used their example placeholders as the AX name. Active blue swatch read as a hex-named button without a selected/pressed state. A10/B02/B12. | The angle label is an unassociated span. Graph/Text headings are not bound to inputs. Swatch activation only changes a CSS class. Use associated localized labels and pressed-state semantics. |
| D06 / P1 | At 1440 px, open Pages, Classroom, then Files without closing the previous disclosures. Try the Page Duplicate or Timer Reset buttons. | Active controls should remain reachable. All three panels remained open. Center hit tests for Page Duplicate, Timer Start and Timer Reset landed in Files. B08/B12. | Footer panels share `left` and `bottom` anchoring. Only Record and Files mutually close. Use one open contextual panel and close it on Escape or route/tool transition. |
| D07 / P1 | At 1440 px, open Classroom, prepare `x = 7`, collapse the textarea disclosure, then click Reveal and leave the panel open. | The student-visible answer should be fully readable. The answer painted correctly and was announced, but the panel covered its start. Closing the panel exposed it. A02/B10 and desktop capture. | The answer canvas draws a bottom-centered card. The independently anchored footer panel sits above it. Close or reposition the panel on Reveal and keep a compact Hide action visible. |
| D08 / P1 | Open the default KAA toolbar at 1440 px. Inspect the rightmost Geometry column before scrolling. | The first view should expose the controls in its tool group. Rectangle and Protractor were clipped; Rectangle's center hit fell outside its button. Scrolling it into view reached the handler and created a rectangle. B01/B10 and desktop capture. | A 218 px toolbar contains four content-sized tracks. Measured grid width was 195 px with 243 px of content. Use adaptive track count and deliberate wrapping. |
| D09 / P1 | Prepare an answer, reveal it, export the editable project, then reopen that project in the same session without navigating away. | A freshly opened teaching document should start with answers hidden. Reopening returned to the same page ID with the answer still live. B13. | Explicit project open uses the generic workspace reset and retains presenter visibility when page ID is unchanged. Reset on an accepted project replacement even when IDs match. |
| D10 / P1 | Choose Polygon, click three vertices, press Escape, then click Pen. | Escape should discard the uncommitted polygon. The draft remains and switching tools saves it. B15. | Escape falls through to selection when there is no captured pointer. Leaving Polygon invokes `finishPolygon()`. Add explicit draft cancellation and clarify whether tool changes should commit a shape. |
| D11 / P2 | Open Graph, then choose Text without clicking the canvas. | A tool change should dismiss the previous tool's popover. Graph stays open after Text becomes active. B15. | `setTool()` exempts Text from its popover close branch even though Text's editor is opened by the next canvas click. Close the old popover on entry to Text. |
| D12 / P1 | Enter native board fullscreen, then click the header KAALab shortcut. Wait for the route to switch. Repeat with CSS fallback. | The catalog should be visible and interactive. Native mode left `eboardShell` as the fullscreen element after the Catalog route activated. The viewport center hit the HTML element and the lab heading could not be hit. CSS fallback showed the catalog but returned to a still-fullscreen board. C09. | The header handler switches section without calling the existing board fullscreen exit API. Exit or safely suspend fullscreen before leaving the board; explicitly test restoration for both modes. |

## PASS / FAIL / NOT TESTED

| Area | Result | Evidence |
| --- | --- | --- |
| Core drawing and geometry | **PASS** effects, **FAIL** clipping and draft/popup transitions | Primitive and construction objects, swatches, backgrounds, snap, formulas, graph analysis, and measured defects D08/D10/D11. |
| Per-page answer workflow | **PASS** normal toggle, **FAIL** setup, occlusion and stale visibility | A01–A07, B10/B11/B13, C02. |
| Object editing, history, files and recovery | **PASS** tested operations, with D03/D09 presentation exceptions | Transform, lock, duplicate/delete, page isolation and reorder, JSON import, PDF/image insertion, export and raw backup. |
| Classroom recording and exports | **PASS** tested classic and fallback modes | Video frames include the answer only while shown. Static view exports omit it. Project JSON retains source text. Fake microphone mute/unmute, WebM at 720p and MP4 at 1080p confirmed. |
| Viewports and locales | **PASS** audited language/theme combinations and reveal control availability; **FAIL** identified overlaps and clipping | 360, 768, 1024, 1440 and 1920 px in KAA/UZ/RU, Light and Dark. 360 px Reveal measured 118–130 px wide by 38 px high. A09, B10/B12. |
| Keyboard and accessible names | **PASS** exercised shortcuts and native dialog restoration; **FAIL** D04/D05/D10 | Chrome accessibility snapshots and real focus/key sequences. |
| Protected platform areas | **PASS** | 105 platform browser cases, 42 KAAQural groups, 28 assessment browser groups, 35 unit tests including 15 board tests, five focused KAALab math checks, workspace and static checks. All 17 navigation entries present. Legacy games, both assessment modules, KAASabaq, and Bridge v1 including all 12 senders passed their existing coverage. The newly tested native fullscreen exit via the KAALab shortcut failed (D12). |
| FND-003 | **FAIL — known baseline** | Shell throws `SecurityError` when all browser storage is denied. Both assessment browser suites reproduced it. |
| Coverage gaps | **NOT TESTED** | Physical stylus, touch and microphones, macOS shortcuts, other browser engines and screen-reader speech, native OS picker interaction, all embedded resource controls, long recording/size caps, and exhaustive control-by-control viewport/theme permutations. Per-control gaps appear in the inventory. |

### Browser screenshots

- [Default desktop workspace, 1440 × 960](kad-ui-001-evidence/desktop-light.png)
- [Desktop preparation state with Reveal disabled](kad-ui-001-evidence/desktop-answer-empty.png)
- [Desktop answer drawn behind the open classroom panel](kad-ui-001-evidence/desktop-answer-covered.png)
- [Native fullscreen](kad-ui-001-evidence/fullscreen-native-answer.png) and [CSS fullscreen](kad-ui-001-evidence/fullscreen-css-answer.png)
- [Russian Dark mobile classroom controls, 360 × 800](kad-ui-001-evidence/mobile-dark-teacher.png) and [overlapping mobile disclosures](kad-ui-001-evidence/mobile-overlapping-menus.png)
- [KAALab route behind native fullscreen](kad-ui-001-evidence/fullscreen-lab-native.png) and [visible in CSS fallback](kad-ui-001-evidence/fullscreen-lab-css.png)

## Repair order for owner review

1. **P0 — Answer visibility.** Define empty, prepared/hidden, and revealed states. Exercise new/empty, replace, undo/redo, page return, import with the same ID, reload and recording. Keep the existing per-page answer string and transient visibility semantics.
2. **P1 — Teaching workflow.** Put preparation, explicit save, Reveal and Hide in one meaningful group. Fix panel collision and answer occlusion, make touch-sized controls fit within the toolbar, and give Polygon a reliable cancel action, and make navigation to KAALab leave fullscreen safely. Keep printed exports distinct from the editable teacher project.
3. **P2 — Access and consistency.** Add missing labels and states, clean up popup transitions, and unify Escape and focus return. Walk the keyboard path with localized long labels and reduced motion before the visual rollout.
4. **Release gate for the eventual implementation.** Re-run the focused matrix and the existing platform, assessment, Bridge and mathematical suites. Verify compatibility with older board/project records and recording/print behavior. Use each documented defect as a separate acceptance check.

## Floating Glass + Soft 3D proposal

**Layout.** Give the canvas the remaining workspace. Use a slim top command strip with Undo, Redo, Clear, Files, and Fullscreen. Desktop gets one floating strip for Select, Pan, Pen, Marker, Eraser, and Text. Geometry, Graph, Formula and Snap open secondary groups only when called. Keep page steps and zoom together along the bottom edge. Hide unused inspectors and open context properties only for a selected object. Place Teacher controls at the opposite edge from the drawing strip or use a single bottom sheet on narrow layouts. On Reveal, close the sheet and leave a compact Hide action next to a safe-edge answer card.

**Palette.** Blue `#2563EB` for the chosen drawing tool or primary action. Teal `#0D9488` for prepared/active classroom actions and confirmation. Amber `#F59E0B` for temporary warnings or a time threshold, with a text label. Navy `#0F172A` for ink, framing and dark surfaces. Use low-opacity light and dark surfaces with a solid fallback and a short shadow. Keep blur confined to transient panels, away from mathematical content and small text.

**Icons and states.** Reuse `core/icons.js` and its 24 × 24 SVG viewBox. Design paired eye/eye-off icons for Reveal/Hide, distinct from curtain and Lock. Use current-color strokes and optional restrained duotone fill. Give icon-only buttons localized accessible names. Use focus/hover tooltips with the shortcut where one exists, dismissible by Escape. Distinguish selected, disabled, pending and warning states through shape, label and programmatic state. Disabled Reveal needs adjacent guidance and a reachable preparation action.

**Motion and touch.** Use a short 180–200 ms opacity/transform change for floating panels and a small pressed response. Disable movement for reduced motion. Use 44 px minimum touch targets with spacing. Collapse groups when width is limited so all controls remain reachable without horizontal toolbar scrolling. At 360 px, keep a single bottom sheet above the page row and avoid leaving it over the answer. At 768/1024 px, verify portrait and landscape layouts and allow tool groups to wrap. At 1440/1920 px, leave the center of the stage uninterrupted. Preserve a visible focus ring, label wrapping and a clear exit in native and CSS fullscreen.

**Teaching validation.** Test a lesson sequence in which the teacher writes a problem, prepares a separate answer, reveals it after student work, briefly closes the curtain, hides the answer, then continues to a different page. Rehearse it with touch, keyboard and a laptop trackpad. Include a long answer, dark background and a timed activity. Show where answer data appears in editable JSON and that video includes whatever was actually presented.

## Scope and review

Stage A evidence and coordination records are the deliverables. Runtime files, storage formats, Bridge v1, protected platforms, and GitHub refs are preserved. Review the findings and acceptance order before starting Stage B.
