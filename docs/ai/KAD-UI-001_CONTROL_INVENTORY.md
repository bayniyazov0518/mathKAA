# KAADoska v4.0.0 control inventory

Recorded on the approved baseline with Chrome over local HTTP. Controls with a shared selector family are listed by value. Browser checkpoints A, B and C refer to the [focused evidence](kad-ui-001-evidence/browser-evidence.txt). "Platform" refers to the existing Playwright suite in [tests/browser.mjs](../../tests/browser.mjs). The measurements, status badges, and preview canvases are outputs. The canvas input surface and dynamically generated controls are included below.

## Header, drawing, and geometry

| Location and control | Expected effect | Observed result and evidence | Recommended correction |
| --- | --- | --- | --- |
| Header · Undo, Redo | Step backward or forward through board commands. Disable when no command is available. | **PASS.** Pen returns to empty and back. Undo/redo also restores an edited prepared answer and page deletion. A05, Platform. See D03 for answer visibility. | Preserve command and transient-state boundaries. |
| Header · Clear board | Confirm active-page object removal; Cancel and Escape leave data intact. | **PASS.** Confirmation, cancellation, focus restoration, object-only clear and undo in native and CSS fullscreen. Platform. | Keep dialog in fullscreen shell. Describe the scope in the dialog. |
| Header · KAALab | Open the platform lab catalog. | **PASS normal and CSS launch / FAIL native view.** Native mode activates the route but leaves the board fullscreen and the catalog does not receive pointer hits. CSS exposes the catalog and retains fullscreen on board return. B06, C07/C09, D12. | Exit/suspend board fullscreen before route change. Preserve the snapshot adapter. |
| Header · KAAQural | Open floating catalog. | **PASS.** Host pane opened normally and received pointer hits inside the native fullscreen board shell. Bridge suite verifies transfers, acknowledgments and insertion. B06/C07, Bridge. | Preserve launcher topology and Bridge v1. |
| Header · PNG | Download current board page. | **PASS.** Real PNG arrives and equals Files PNG in the same state. A07, Platform. | Clarify that document exports omit presentation effects. |
| Header · Fullscreen, exit fullscreen | Expand or restore board using native fullscreen or CSS fallback. | **PASS.** Both transitions and canvas input exercised. A06, B02, Platform. | Preserve both paths and clear focus return. |
| Header · Protractor angle slider | Rotate active protractor and expose a usable name/value. | **FAIL accessibility / PASS rotation.** Setting 45°, Q/E and −50° changes angle and pixels. Accessibility tree exposes an unnamed slider. B02, A10, D05. | Associate a localized label and expose degrees. |
| Toolbar · Collapse/expand | Reclaim canvas and restore tools locally. | **PASS.** Space and Enter update visibility and `aria-expanded`. A08, Platform. | Retain keyboard behavior and accessible active tool. |
| Toolbar · Select | Select, drag, resize, rotate, or edit objects. | **PASS.** Selection and persisted object transforms. B04, Platform. | Provide a keyboard-accessible object list and handles in a later stage. |
| Toolbar · Pan | Drag viewport without changing drawings. | **PASS.** Persisted viewport moves. B02, Platform. | Keep tool and temporary Space/middle-button behavior distinct. |
| Toolbar · Pen, Marker, Eraser | Draw normal ink, translucent marker, or erase in canvas compositing. | **PASS.** Separate stroke/marker/erase records and erasure pixels verified. B01, Platform. | Keep protected locked ink behavior and preview. |
| Toolbar · Text | Click canvas, enter text, place it, or cancel. | **PASS workflow / FAIL labeling and popover transition.** Enter inserts exact text. Cancel inserts nothing. Switching Graph to Text leaves Graph visible until a canvas click. A10, B02, B15, D05/D11. | Name the field with a persistent label and close prior tool popovers. |
| Toolbar Geometry · Line, Vector, Circle, Rectangle, Triangle | Pointer gesture creates the corresponding editable object. | **PASS effects / FAIL default reachability.** Five distinct saved types. Rectangle is clipped initially in affected layout. B01, B10, D08. | Fit grid columns to real localized labels. |
| Toolbar Geometry · Polygon | Collect vertices and close with Enter or double-click. Escape should cancel the unfinished shape. | **PASS creation / FAIL cancel.** Both finish methods persist a closed polygon. Escape leaves draft, then Pen commits it. B01, B15, D10. | Make explicit finish/cancel transitions and expose them to touch. |
| Toolbar Geometry · Graph | Open expression controls and plot validated input. | **PASS.** Valid expression becomes a graph and changes appropriate background. Platform, B03. | Keep math validation independent from layout. |
| Toolbar Geometry · Protractor | Toggle a temporary overlay. Drag overlay or rotate with slider/Q/E. | **PASS.** Toggle and rotation affect rendering, and drag shifts the alpha-pixel centroid. B02, C06. | Name and group transient overlay controls. |
| Advanced toolbar · Instruments, Constructions, Shapes, Notation, Snap disclosures | Expand their tool/control groups. | **PASS.** Controls revealed and exercised. Tool choices close their group. B01/B03/B05. | Use responsive grouping with section names and preserved keyboard order. |
| Instruments · Ruler, Compass, Angle guide, Square guide | Place distinct guides. | **PASS.** All four saved under their own kinds. Tracing each guide produced its corresponding independent object. B01, C10, Platform. | Retain guide actions, model, and measurements. |
| Constructions · Point, Ray, Parallel, Perpendicular, Angle | Place the selected construction. Linked lines use the reference. | **PASS.** All five saved under distinct kinds. Board math unit suite covers direction/measurement. B01, board unit. | Keep constraints and show linked reference in inspector. |
| Shapes · Pentagon, Hexagon, Ellipse, Sector, Cube, Pyramid, Cylinder | Draw distinct planar or solid objects. | **PASS.** All seven kind values written. B01. | Avoid an always-visible second toolbar. |
| Notation · Formula | Open editor and insert structured notation. | **PASS.** All six templates previewed and inserted. B03. | Retain formula data, typography, and edit path. |
| Snap · Grid, Points | Snap near targets without changing tool or current marks. | **PASS.** Grid sample `[128,-96,192,-64]`, then point snap matches both stored endpoint coordinates. B05. | Expose snap toggles with reliable persistent names. |
| Stroke size slider | Set width for the next mark. | **PASS.** Width 11 persisted in subsequent marks. B01. | Show numeric width next to slider. |
| Color swatches · Navy, Red, Blue, Teal, Amber, Violet, Cyan, White | Apply to next mark and announce the selected color. | **PASS effect / FAIL selected state accessibility.** All eight exact colors persisted. Accessible names are hex strings, active swatch has no pressed state. B01/B12, D05. | Use localized name, visible outline and `aria-pressed`. |
| Background · White, Grid, Axes, Dark | Change and save active page's background. | **PASS.** Each board mode stored and platform checks background/ink restoration. B01, Platform. | Separate board background from platform theme. |

## Popovers, object properties, and page navigation

| Location and control | Expected effect | Observed result and evidence | Recommended correction |
| --- | --- | --- | --- |
| Graph · Expression and Cancel/Add | Reject malformed expressions, add valid graph, or close without adding. | **PASS workflows / FAIL stable field label.** Invalid errors and valid submit verified, Cancel closes. AX name comes from an example placeholder. A10, B03, Platform, D05. | Persistent label, separate example and error. |
| Graph · Parameters disclosure and a/b/c sliders and numeric boxes | Expose parameters; keep paired controls synchronized and use values on submit. | **PASS.** All six inputs changed and graph stored `{a:3,b:4,c:5}`. B03. | Give each paired field a differentiated accessible name if needed. |
| Graph · Analysis disclosure, From, To, Calculate | Evaluate selected interval and report sampled roots/table or invalid range. | **PASS valid interval, roots and result table.** Nine rows and known roots checked. Platform, B03. | Keep quantitative range and numerical tolerance constraints. |
| Text · Value, Cancel, Place | Enter text in board, cancel edits, or submit by Enter. | **PASS workflows / FAIL stable field name.** Observed placeholder-derived AX name. B02, D05. | Label value explicitly. |
| Formula · Template select, generated fields, preview, Cancel, Place/Edit | Change inputs by template and render live notation. | **PASS.** Fraction, power, root, equation, integral and 2×2 matrix all previewed and persisted. Formula edit replaced first field with `9`. B03. | Retain structured values and preserve quick keyboard entry. |
| Properties · Color, Width, Scale, Rotation | Apply edits to selected unlocked object. | **PASS.** Exact red, width 9, 125% scale and 25° persisted. B04, Platform. | Keep validation and locked states visible. |
| Properties · Trace guide | Convert selected guide into an independent geometry mark. | **PASS.** Ruler → line, compass → circle, angle guide → angle, and square guide → polygon. Existing suite verified undo for ruler trace. C10, Platform. | Keep original guide and new editable mark. |
| Properties · Edit graph / Edit formula | Reopen editor with current definition and update same object. | **PASS.** Graph expression replaced without adding a graph and formula edited in place. B03/B04. | Keep object identity and focus return. |
| Properties · Solid yaw | Rotate selected wireframe solid. | **PASS cube yaw.** Value changed using input and ArrowRight, model stored radians. B05. | Show degrees and use contextual label. |
| Properties · Lock/unlock, Duplicate, Delete | Protect object, copy, or remove its drawing. | **PASS.** Locked property and Delete disabled, drag protection, unlock, duplicate, delete and history. Platform. | Keep Lock distinct from classroom Hide Answer. |
| Footer Pages · Previous, selector, Next, Add | Move between pages or create a blank one without affecting others. | **PASS.** Page IDs, count, isolated ink, viewport and content after reload. A05, B02, Platform. | Make page-switch context explicit. |
| Page menu · Name, Move earlier, Move later, Duplicate, Delete | Rename, reorder, copy content or confirm deletion. | **PASS effects / FAIL overlay collision.** Rename via Enter, move both ways, copy, delete/cancel, undo and redo. Page Duplicate can be intercepted by Files if open together. C01, Platform, D06. | Make panels mutually exclusive and retain confirmation. |
| Footer View · Zoom out, reset percentage, zoom in | Change viewport scale or reset view to 100%. | **PASS.** 80%, 100%, 125% and persisted view tested. B02, C01, Platform. | Keep numeric value meaningful and reset obvious. |
| Footer View · Shortcuts disclosure | Show keyboard help. | **PASS opens / FAIL guidance completeness.** Keyboard list visible. It omits some live handlers and Escape behavior. C01, D04/D10. | Document tool cancellation, key conflicts, and canvas focus. |
| Confirmation dialog · Cancel, Confirm, Escape | Return safely or run a single accepted operation. | **PASS.** Clear, page delete and storage replacement flows. Cancel and focus restoration tested in fullscreen. Platform, C01. | Keep browser dialog semantics and accessible destructive action. |

## Classroom, library, recording, and files

| Location and control | Expected effect | Observed result and evidence | Recommended correction |
| --- | --- | --- | --- |
| Footer Classroom disclosure | Open lesson controls without covering teaching content or another panel. | **FAIL.** Functional disclosure overlaps Answers/Files and Escape leaves it open. A08, B10/B12, D04/D06/D07. | One panel, Escape and focus return. Collapse or re-anchor on Reveal. |
| Classroom · Laser | Toggle cursor effect without adding ink. | **PASS.** Laser interaction blocks canvas drawing. Platform. | Retain transient paint and accessible pressed state. |
| Classroom · Curtain | Cover/reopen stage. Answer must be absent from the live output behind curtain. | **PASS.** Opaque canvas pixels, empty live text, and restoring the previous reveal when reopened. A06, Platform. | Preserve explicit curtain behavior across fullscreen. |
| Classroom · Prepare Answer disclosure and textarea | Author a per-page text answer with an explicit way to apply. | **FAIL discoverability.** Committed text is trimmed and stored on field change/blur. Input has no inline apply or pending signal. Empty action has no guidance. A01/A03, D01/D02. | Put entry and save feedback beside visibility state. |
| Classroom · Reveal Answer / Hide Answer | Show or remove the prepared overlay without changing ink or exporting visibility. | **PASS normal toggle / FAIL state edge cases.** Repeated toggles affect canvas and live text. Empty/reset/redo/same-ID reopen can re-expose an answer. Panel can cover painted text. A02/A04–A07, B10/B11/B13, D03/D07/D09. | Force hidden on deletion and explicit reload/import. Keep an editable but separate draft. |
| Classroom · Timer minutes, Start/Pause/Resume, Reset | Validate duration and run, pause, resume or clear countdown. | **PASS effect.** Zero rejected, 1 minute ticks to 00:59, pause/resume and reset affect timer and badge. **FAIL reachability** when another panel overlaps. B09/B12, C08, Platform, D06. | Keep persistent countdown status and dismiss unrelated panels. |
| Library · Open, Close, Escape, Search, Category select | Show/dismiss dialog, restore focus, search/filter results. | **PASS.** Empty state and All/Labs/Tools/Lessons filters, modal focus and close. B07, C01, Platform. | Keep category names and focus behavior. |
| Library · Search result, pinned item, remove pin | Pin/open searchable item, open pinned item, and remove. | **PASS.** LAB-001 pin/open/remove changes stored refs. The platform test opens live LAB-001 and QR-001 frames and verifies sandboxing. B07, Platform. | Preserve canonical catalog IDs. |
| Library · Insert excerpt | Turn lesson notes into editable board text. | **PASS.** Inserts objects, undo removes them and pins remain. Platform. | Keep library source intact and board excerpt editable. |
| Library · Open in new tab | For direct-file mode, open packaged interactive resource separately. | **PASS** in supplemental direct-file Chrome test. The link launched packaged LAB-001 in a separate file tab and the opener was null. C11. | Keep the optional file-mode path. |
| Record disclosure, Quality, Format, Microphone checkbox | Expose recording controls and selectable supported quality, encoding, and mic. | **PASS** WebM 720p, MP4 1080p under Chrome (decoded width 1920 and MP4 signature), and fake-mic path. Physical microphone **NOT TESTED**. B14, C04, Platform. | Expose codec availability and mic status. |
| Record · Start, Pause/Resume, Stop, Mute/Unmute, level | Capture, pause/resume, finalize and control mic, including denial feedback. | **PASS.** Active clock, pause/resume, denied mic, fake input and mute toggle confirmed. B14, Platform. | Keep recorder and browser permission state visible. |
| Record · Native video controls, Download | Preview the finished capture and save the actual media. | **PASS** decoded local video plays and yields a real WebM download. Other Chrome-provided buttons (seek, PiP, captions and media fullscreen when exposed) **NOT TESTED individually**. B14, Platform. | Preserve native semantics and provide download after finalization. |
| Files disclosure · PNG, SVG, PDF, Project | Download board page/view or editable project. | **PASS.** PNG signature and SVG/PDF structure, document bytes independent of answer overlay, JSON retains answer. A07, Platform. | Distinguish printable document from teacher project and video. |
| Files · Open project, Import picture, Insert PDF, PDF page, file picker | Load validated JSON or insert a local image/PDF page. | **PASS payload handling / FAIL presentation state on same-ID reopen.** Picture and second PDF page insert, invalid project rejected, valid project read. Imported same-ID page can stay revealed. B13, Platform, D09. Native OS chooser behavior beyond Playwright file selection **NOT TESTED**. | Reset visibility on explicit document load and keep parse feedback. |
| Files Recovery · Download unreadable data, Replace local save | Preserve raw bytes and ask before replacing persistent value. | **PASS.** Raw fixture downloaded intact; explicit confirmation clears recoverable status. Platform. | Preserve non-destructive recovery. |

## Canvas and keyboard input

| Location and control | Expected effect | Observed result and evidence | Recommended correction |
| --- | --- | --- | --- |
| Main canvas · Pointer drag/click, object/resize/rotation/vertex handles | Draw tools, choose objects, and transform selected objects. | **PASS** representative gestures, guides and linked geometry with persisted transforms. B01/B04/B05 and Platform. | Keep canvas focus and add accessible alternatives for handles. |
| Main canvas · Wheel zoom, press/drag Space, middle-button drag, touch pinch, pen pressure | Navigate without painting and retain appropriate pressure information. | **PASS** Space and middle-button pan, wheel movement, simulated pinch and pressure. Physical devices **NOT TESTED**. B02/C03/C06, Platform. | Keep keyboard, pointer and touch interaction separable. |
| Keyboard · V, H, P, F, +/=, −, 0 | Select, pan, pen, fullscreen, zoom and reset. | **PASS.** Tool state, view and native fullscreen verified. B02. | Keep shortcuts scoped to a focused board. |
| Keyboard · Ctrl/Command+Z, Ctrl/Command+Shift+Z, Ctrl/Command+Y | Undo and redo. | **PASS** Windows Ctrl variants. **NOT TESTED** real macOS Command keyboard. B02, Platform. | List both redo choices in help. |
| Keyboard · Ctrl/Command+D, Delete, Backspace | Duplicate or delete selected object. | **PASS** Windows duplicate, Delete and Backspace. Mac Command **NOT TESTED**. B04/C03. | Announce action and selection. |
| Keyboard · Alt+Left/Right | Navigate to previous/next page. | **PASS.** Selected page IDs follow keys. B02. | Keep focus in workspace. |
| Keyboard · Q/E, Enter, double-click | Protractor rotation, graph/text/formula native submission, or polygon completion in context. | **PASS** Q/E, Enter polygon/text and double-click polygon. Graph and formula submit via their buttons. B01–B03. | Expose context-specific help and single-tap polygon completion. |
| Keyboard · Escape | Dismiss topmost transient interaction safely. | **PASS** Library/confirmation and curtain/answer effect path. **FAIL** Idle classroom panel and polygon cancellation. A06/A08, B15, Platform, D04/D10. | Establish one priority order for Escape and return focus. |
| Keyboard · Tab, Shift+Tab, Enter, Space | Navigate focus and activate native controls. | **PASS sampled workflow / FAIL** selected-state labeling and competing panels. Disabled answer skipped until prepared. A01/A03/A08, B02/B12. Screen-reader speech and exhaustive tab sequences across every state **NOT TESTED**. | Preserve semantics with scoped disclosure, status, and focus styling. |


## Stage B verification of the repaired controls

The tables above retain the Stage A observations. All 12 findings have passing named Chrome regressions in [the Stage B QA report](KAD-UI-001_STAGE_B_QA.md). The repaired control effects are listed below.

| Location | Findings | Stage B observed effect |
| --- | --- | --- |
| Classroom → Prepare Answer | D01, D02 | Localized disabled guidance, visible preparation and editor instructions, explicit Save, and Cancel. Blur and panel changes preserve the draft without changing saved data. |
| Classroom → Reveal, footer Hide, and presentation canvas | D03, D07, D09 | Repeated hide/reveal, reserved answer-card space, and a footer Hide action. Changing content, switching pages, importing and refreshing start hidden. Board-image outputs omit the overlay. The editable project retains the full text. |
| Workspace disclosures and keyboard Escape | D04, D06 | Single open panel, accessible timer and file actions, and Escape returning focus to the summary. |
| Protractor, Graph, Text, and palette | D05 | Persistent associated labels and localized swatches with pressed-state feedback. Selecting a swatch applies it to the next stroke. |
| Geometry grid | D08 | Controls fit without horizontal scrolling at the refreshed test widths and locale/theme combinations. |
| Polygon draft and tool transitions | D10, D11 | Escape and Cancel discard the transient polygon. Finish commits it. Switching from Graph to Text closes Graph and the next canvas click opens Text. |
| Header → KAALab | D12 | Native and CSS fullscreen exit before showing the interactive catalog. Rejected exit leaves the board available with a localized status message. |

Physical hardware and speech output remain untested. The simulated touch case uses Chrome touchscreen input. The remaining limits and before-and-after captures are in [Stage B QA](KAD-UI-001_STAGE_B_QA.md).


## Stage C control locations

The top strip contains history, Clear, Files, PNG, integration launchers and fullscreen. The floating rail contains Select, Pan, Pen, Marker, Eraser and Text. Open Geometry for shapes, Graph, drafting tools, notation and Snap. Open drawing settings for stroke size, palette and background. The bottom dock retains page navigation, zoom, shortcuts, library, classroom controls, Hide Answer and recording. Icon-only controls have localized names and keyboard or pointer tooltips. The [Stage C QA report](KAD-UI-001_STAGE_C_QA.md) verifies the new locations and the retained Stage B behavior.
