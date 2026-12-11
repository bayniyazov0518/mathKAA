# KAD-UI-001 Stage C · Floating Glass and Soft 3D QA

**Stage C accepted · 2026-12-11, Asia/Tashkent**

See the [Stage D v4.1.0 final QA report](KAD-UI-001_STAGE_D_QA.md) for the final candidate and the follow-up on long answers and LAB-004.

Stage C implements the [approved Stage A proposal](KAD-UI-001.md#floating-glass--soft-3d-proposal) on top of the [accepted Stage B repairs](KAD-UI-001_STAGE_B_QA.md). The checkout is `codex/kad-ui-001-creative-professional` with baseline `ffddb93d38273c07cd4b761113c532d674a7f63b`. Local and fetched `main` matched the approved baseline.

## What changed

- Undo, Redo, Clear and Files share the top command strip. Six primary drawing tools stay on a compact floating rail. Geometry, Graph, mathematical notation, Snap, stroke settings and board backgrounds are available by opening their groups.
- Page navigation, zoom, classroom controls, library and recording stay in the lower dock. The teacher panel opens on the right at desktop widths and becomes a single sheet on narrow screens. Opening a new panel closes the old one. The inspector and any overlapping rail are temporarily hidden while a panel uses their space.
- The shared SVG registry supplies 24 × 24 duotone icons, including paired reveal/hide, fullscreen/exit, pause/resume and mic/mute glyphs. Mouse and keyboard tooltips use existing translations and shortcuts. Current tool, pressed toggle, open menu, disabled control, and keyboard focus have visible states.
- Board-specific surfaces use blue, teal, amber and navy. The rail and panels use translucent surfaces with a solid fallback, subtle shadows, and 180 ms entry and control transitions. Reduced motion removes these transitions and animations. Native selectors, ranges and recording controls retain their platform semantics.
- Reveal closes its panel and leaves a dedicated footer Hide control. The canvas reserves space for the answer card away from the panels. Per-page answer data, editable project serialization, board-only exports, and recording composition retain their Stage B behavior.

## QA results

| Area | Result | Verified |
| --- | --- | --- |
| Stage B functional acceptance | **PASS** | 20 Chrome groups, including one dedicated case for each D01–D12 repair. Answer save, hide/reveal, undo/redo, page changes, same-ID project reopen, reload, exports, recording and fullscreen. |
| Stage C visual and interaction acceptance | **PASS** | Six Chrome groups for icon semantics, focus and tooltips, motion, compact grouping, simulated touch, and 768 × 540 and 1024 × 540 fullscreen landscape. The responsive matrix also verifies 360, 768, 1024, 1440 and 1920 px in KAA/UZ/RU and both themes. |
| Contrast and input | **PASS** | Sampled enabled Pen, Text, PNG, Clear and Fullscreen controls ranged from 5.17:1 to 16.13:1 in Light and 8.18:1 to 12.32:1 in Dark. Verified a visible 3 px focus ring, Escape dismissal, effect of keyboard and mouse activation, and 44 px mobile drawing targets. |
| Existing platform and integrations | **PASS after retry** | 104 platform cases passed in the final full run. The 768 px LAB-004 case timed out while clicking the Uzbek language button and passed in isolation with the same assertions and timeout. All 42 KAAQural and Bridge checks, 28 assessment browser checks, 35 unit tests and five KAALab math checks passed. Workspace and static validation verified all 17 module registrations and 990 locale keys in each language. |
| Full browser storage denial | **FAIL — known baseline** | The shell still throws `SecurityError` when all browser storage is denied. FND-003 remains separate. |
| Additional environments | **NOT TESTED** | Physical touch, stylus, and microphone devices. Screen-reader speech, Firefox and Safari. Contrast was measured for the listed controls and states. |

Tests ran over loopback HTTP with installed Chrome 158.0.8127.108, Playwright 1.58.2 and Node 24.22.3 using fresh browser contexts. Touch input was simulated. Native fullscreen used Chrome's API. CSS fullscreen was exercised by rejecting the native request. The first accessibility pass caught a legacy focus-rule override. The final Chrome assertions verify the visible focus ring after the correction.

Very long answers can still be shortened visually on short canvases, and the full text remains in the live region and editable project. The board background remains an independent page setting, so switching the platform theme does not rewrite a teacher's board. The storage schema, Bridge protocol and platform route registrations remain unchanged.

## Real browser evidence

| View | Before | Stage C |
| --- | --- | --- |
| Desktop workspace and classroom controls | [Stage B answer shown with classroom controls](kad-ui-001-stage-b-evidence/desktop-answer-unobscured.png) | [After](kad-ui-001-stage-c-evidence/desktop-answer-unobscured.png) |
| Desktop drawing | [Stage A default rail](kad-ui-001-evidence/desktop-light.png) | [Light workspace](kad-ui-001-stage-c-evidence/desktop-light-workspace.png), [geometry expanded](kad-ui-001-stage-c-evidence/desktop-light-geometry.png), [Dark workspace](kad-ui-001-stage-c-evidence/desktop-dark-workspace.png) |
| Mobile | [Stage B Russian Dark](kad-ui-001-stage-b-evidence/mobile-dark-answer-controls.png) | [Russian Dark teacher sheet](kad-ui-001-stage-c-evidence/mobile-dark-answer-controls.png), [Light reveal via simulated touch](kad-ui-001-stage-c-evidence/mobile-light-workspace.png) |
| Fullscreen | [Stage B native fullscreen](kad-ui-001-stage-b-evidence/fullscreen-native-answer.png) | [Native](kad-ui-001-stage-c-evidence/fullscreen-native-answer.png), [CSS](kad-ui-001-stage-c-evidence/fullscreen-css-answer.png), [768 × 540](kad-ui-001-stage-c-evidence/landscape-768-fullscreen.png), [1024 × 540](kad-ui-001-stage-c-evidence/landscape-1024-fullscreen.png) |

[Focused Chrome output](kad-ui-001-stage-c-evidence/focused-chrome.txt) and [full regression counts](kad-ui-001-stage-c-evidence/regression-summary.txt) record the final results. Run the focused and established browser suites with the same environment described in [Stage B QA](KAD-UI-001_STAGE_B_QA.md#reproduce). The focused suite now reports Stage C cases alongside the maintained Stage B cases.

## Stage C change boundaries

The production changes are scoped to the KAADoska markup in `index.html`, the board's SVG entries in `core/icons.js`, `modules/kaa-doska/workspace.css`, and the board control scripts `advanced-ui.js`, `eboard.js`, `library.js`, `media-ui.js`, `presenter.js` and `workspace-ui.js`. The localized appearance-menu label and board fullscreen captions are in `translations.js` and the three generated locale mirrors. Stage C reused the existing board controllers, without new dependencies.

`tests/browser.mjs` uses the new Geometry entry point and keeps the drawing, media and integration assertions. `tests/kaadoska-stage-b-browser.mjs` retains the Stage B coverage and adds six Stage C checks. The canonical audit, inventory, tasks, handoffs and board integration notes link to this report. The existing worktree remains uncommitted for owner review.
