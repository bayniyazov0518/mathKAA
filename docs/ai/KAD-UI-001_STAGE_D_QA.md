# KAD-UI-001 Stage D · KAADoska v4.1.0 final QA

**Owner review · 2026-12-11, Asia/Tashkent**

The v4.1.0 candidate is in the existing `codex/kad-ui-001-creative-professional` worktree. Branch HEAD, local `main`, and fetched `origin/main` matched `ffddb93d38273c07cd4b761113c532d674a7f63b`. Stage C is accepted. Stage D verified the cumulative candidate and changed the confirmed long-answer regression and version metadata.

## Long answers and privacy

The 360 × 800 portrait probe reproduced a regression. Chrome painted all 16 lines on the approved baseline, while Stage C painted 15 lines and an ellipsis, despite having a taller canvas. The fixed vertical reserve and 1.4 line-height forced the extra truncation. The renderer now tightens line spacing only when necessary. It keeps the existing font size, at least 1.25 line-height, and room for the classroom panel above the answer. The final Chrome test observed all 16 lines at 14 px, a working Hide button, and a cleared canvas and live region after hiding.

A 32-line stress case still ends with an ellipsis. The revealed live region, answer editor, and editable project retain the complete text. The rendered answer and live region clear when hidden. An editable project includes the prepared answer by design. A recording retains frames in which the answer was previously revealed.

The enhanced export case compares PNG, SVG and PDF bytes in three states on the same board: before an answer exists, with the saved answer hidden, and with the answer revealed. The bytes matched in all three states. The existing project reopen case checks schema version 4, the original page ID and answer text, and hidden visibility on reopen. The recording case decodes the captured video and checks frames before, during and after reveal.

## LAB-004 at 768 px

Stage C recorded one timeout waiting for the Uzbek language control to become actionable. Playwright had resolved the button, and the click had yet to occur. The existing case passed an isolated retry with its original assertions and 5-second locator timeout. In Stage D it passed 10 out of 10 additional runs in fresh browser contexts, including the language switch, assessment progress, state preservation and return focus checks. No LAB-004 code or test timeout changed. A persistent cause could not be reproduced.

## PASS / FAIL / NOT TESTED

| Area | Result | Evidence |
| --- | --- | --- |
| Stage B and C acceptance | **PASS** | 20 Stage B groups including D01–D12, and six Stage C checks for SVG semantics, keyboard focus, contrast, tooltips, motion, landscape and simulated touch. |
| Stage D focused acceptance | **PASS** | Two additional browser checks for v4.1.0 metadata and 360 px long-answer readability and privacy. 28 focused groups total. |
| Protected integrations and math | **PASS** | 42 KAAQural and Bridge groups, including 12 actual Bridge senders. 28 assessment browser checks, 35 unit tests, five focused KAALab math checks, workspace and static validation. |
| Platform browser regression | **PASS** | All 105 cases passed in the final full Chrome run. The 768 px LAB-004 case also passed in this run. |
| Responsive and accessible interaction | **PASS** | Chrome at 360, 768, 1024, 1440 and 1920 px, in KAA/UZ/RU and Light/Dark. Tested native and CSS fullscreen, simulated touch, keyboard, reduced motion, and sampled control contrast of at least 5.17:1. |
| Full storage denial | **FAIL — known baseline** | The shell still throws `SecurityError` under complete browser storage denial. FND-003 remains separate. |
| Additional environments | **NOT TESTED** | Physical touch, stylus and microphone hardware, screen-reader speech, Firefox and Safari. |

Chrome 158.0.8127.108, Playwright 1.58.2 and Node 24.22.3 ran over loopback HTTP. See the [focused log](kad-ui-001-stage-d-evidence/focused-chrome.txt), [regression summary](kad-ui-001-stage-d-evidence/regression-summary.txt), [mobile before measurement](kad-ui-001-stage-d-evidence/long-answer-probe.txt), and [LAB-004 repetition log](kad-ui-001-stage-d-evidence/lab-004-repeat.txt). The commands and Chrome setup in [Stage B QA](KAD-UI-001_STAGE_B_QA.md#reproduce) still apply.

## Final Chrome screenshots

- [Desktop Light](kad-ui-001-stage-d-evidence/desktop-light-workspace.png) and [Desktop Dark](kad-ui-001-stage-d-evidence/desktop-dark-workspace.png)
- [Mobile long answer](kad-ui-001-stage-d-evidence/mobile-long-answer.png) and [Mobile Russian Dark classroom sheet](kad-ui-001-stage-d-evidence/mobile-dark-answer-controls.png)
- [Native fullscreen](kad-ui-001-stage-d-evidence/fullscreen-native-answer.png) and [CSS fullscreen](kad-ui-001-stage-d-evidence/fullscreen-css-answer.png)

## Final diff and release metadata

- The registry and module manifest agree on `4.1.0`. Only the board's version entry changed in the shared registry. Route `eboard`, module identity and permissions are preserved.
- Stage D's runtime repair is confined to line spacing in `modules/kaa-doska/presenter.js`. The existing board browser suite gained version parity and long-answer checks and a stronger export comparison.
- The cumulative candidate retains all 17 module registrations, board project schema 4, earlier compatible project imports, Bridge v1 and the separate FND-003 baseline. The diff left the assessment modules, legacy games, Bridge receiver and lab implementation untouched.
- The changelog, audit, task tracker, integration notes and handoffs record the candidate. The worktree remains uncommitted for owner review.

**Release blockers:** None found in Stage D. FND-003 remains an out-of-scope baseline failure.
