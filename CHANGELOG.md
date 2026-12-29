# Changelog

## KAAAtest planned in place of KAATallaw (2026-12-29)

- KAAAtest, preparation of mathematics teachers for attestation, takes the place of KAATallaw as a planned section. It is marked "Tez arada" and has its own icon. Old links to `#analytics` open it.

## The lesson count no longer starts at 0 (2026-12-28)

- Until the lesson library has loaded, the home page shows a dash in place of the number of lessons, and the KAASabaq card says "Ashıw". It used to show 0 for two or three seconds.

## One set of design tokens for the whole platform (2026-12-28)

- Shared colours, radii, spacing and shadows now live only in `styles/tokens.css`, for the light and the dark theme. The second copy in `styles.css` is gone, and KAASabaq, KAASınaw and KAAKlass use the same tokens and the same dark banner.
- Buttons, badges and small labels are easier to read: text in the checked sections has a contrast of at least 4.5:1 (3:1 for large text), apart from the KAA brand letters. Dark mode had white text on light blue buttons.
- The section cards on the home page are aligned left, four in a row. The names in the side menu are no longer cut off in any language. The menu, snow and theme buttons use line icons instead of emoji.

## KAAOray: the record of the Circle Board (2026-12-27)

- With the server, the card shows the best circle of all visitors and the name of whoever drew it. Whoever beats it is asked for a name, without an account. The server measures the drawn line itself, and an administrator can delete a record.
- Until a server address is set, nothing changes: the card shows the visitor's own best.

## KAAOray: a circle drawn by hand on the home page (2026-12-27)

- The card at the top of the home page is now a small blackboard. The visitor draws a circle by hand, sees how round it is in percent, and compares its length with its diameter, which gives about π. It works with a mouse, a pen and a finger, in fullscreen, and in three languages.
- The model of the day and the puzzles moved to the bottom of the home page. Nothing in them changed, except that the models take turns only while the card is on screen.

## KAAOray: a light entrance animation (2026-12-27)

- The blocks and section cards of the home page fade in over 0.25 s each, and the whole page is in place after about half a second. It is plain CSS (opacity and transform), with no new library and no change to scrolling.
- It plays on opening the home page only, not on a language change, and is off when the device asks for reduced motion.

## KAAKlass: KAASat questions as tasks, results by link (2026-12-27)

- A teacher can give KAASat questions as a task: a set by area and level, a module of a test, or the diagnostic. Questions that are not needed can be left out.
- KAAOyın's seven games can be given as tasks again: the list had been empty since the new games came. The task wizard now names each choice by its section: KAASabaq, KAALab, KAAOyın, KAASınaw, KAASat.
- The student answers in KAASınaw and gets a score. In a class on the server the result reaches the teacher by itself.
- In a class without a server the student copies a result link after any test and sends it to the teacher. The teacher opens it, or pastes it on the results page, and saves the mark. The score is counted on the teacher's page from the answers.
- A dollar sign inside a formula (`\$`) no longer breaks the formula in tests and worksheets.

## KAASat: a personal study plan (2026-12-27)

- A diagnostic of 16 new questions shows in which of the four SAT areas a student makes the most mistakes.
- The plan gives 4 weeks of 4 short days. Weaker areas get more questions, and the answers of each week shape the next one. It ends with the full-length test 4.
- The plan is saved in this browser under `mathkaa.kaasat.plan.v1` and is part of "Meniń maǵlıwmatım".

## KAASat: a full-length test (2026-12-27)

- Test 4 has 22 questions and 35 minutes in each module, as in the exam. All 66 questions are our own, with explanations in three languages.
- Four questions that repeated another one in the bank are replaced. The section now has 172 questions.

## KAASat: six new questions (2026-12-27)

- Six questions that followed published SAT questions with other numbers are replaced by our own on the same skills and of the same difficulty.

## KAAKlass: accepting a student no longer closes the next page (2026-12-27)

- On a slow connection, a teacher who accepted a student and at once pressed "Give a task" was thrown back to the class page when the server answered. The page they opened now stays.

## KAASat: preparation for SAT Math (2026-12-27)

- KAASat is now an active section, built from its own repository into `modules/kaa-sat/app/`: three adaptive tests in the Digital SAT format, 106 questions with explained answers in three languages, a glossary of 50 terms, an error log and an AI tutor.
- The section has its own graphing calculator. It reads formulas with a parser, so typed text is never run as code, and no script from another site is loaded.
- It works without an account. Results stay in this browser and are part of "Meniń maǵlıwmatım".
- The AI tutor uses the existing `POST /api/aqil/solve` route, so the Worker does not need a new version.
- SAT is a trademark of the College Board, which is not involved in this section. The score it shows is an estimate.

## KAAOyın: seven games (2026-12-27)

- KAAOyın is now an active section, built from its own repository into `modules/kaa-oyin/app/`: Tez Esap (mental arithmetic), Kakuro, Sudoku, 2048, chess, checkers and dominoes, in three languages.
- Every Kakuro and Sudoku puzzle has exactly one solution. Chess and checkers can be played against the computer or by two people on one screen.
- Results, the top 10 and achievements stay in this browser. The top 10 asks for a profile name. "Meniń maǵlıwmatım" saves them to a file and deletes them.
- Games a teacher saved in this browser earlier are listed below the section's games.

## KAAJarat: AI cards after the first live test (2026-12-26)

- A sentence in a formula field is shown as text with its spaces, `%` no longer cuts a formula off, and `log`, `sin` and the like are upright even without a backslash.
- Worker 2.11 has the model choose different answers first, tries once more when too few cards come back, asks for written calculations in "find the error" cards and keeps the solution formula off A/B/C cards.

## KAAJarat: printable handouts and cards (2026-12-26)

- KAAJarat is now an active section, built from its own repository into `modules/kaa-jarat/app/`. It makes matching cards, dominoes, exit tickets, reference cards, "find the error" cards and A/B/C levels for 40 topics of grades 5–11, without the internet.
- A teacher can edit every card, add topics, print on A4 with the answers on a separate page, and save as Word or JSON.
- Language and theme follow the platform. Sets and topics stay in this browser. "Meniń maǵlıwmatım" saves them to a file and deletes them only when the teacher's own work is ticked.
- AI cards for any topic go through the shared Cloudflare Worker (version 2.8 or later, `POST /api/jarat/generate-cards`), which has to be deployed separately. It drops cards with repeated or missing answers. Only the topic, grade, language and the teacher's wish are sent.

## Mark journal linked to classes (2026-12-26)

- A mark can name a class and a student from KAAKlass: quick marks, written work, criteria, and tests graded in KAASınaw. Once a class is chosen, a student is needed too.
- New "Klassqa baha" tab: one piece of work, one maximum, and a score for each student of the class.
- Choosing a class in the journal shows its page: students, works, grades and averages, with a download for Excel. The class page has a button to it.
- "Baha jurnalına ótkiziw" in a class's results moves a task's scores to the journal. Doing it again brings in newer scores.
- The default scale is now the five-mark one from the school regulation (No. 2117, clause 187): 86–100, 66–85, 30–65, 0–29. The A–D sample stays, and marks already saved keep their scale.
- A saved mark can be deleted. Marks keep the names of the class and the student, so they stay readable after either is removed. Older marks without a class are kept as they were.
- Real names stay in the teacher's browser. Nothing in the journal is sent to a server.

## KAABaha closed, KAASat planned (2026-12-26)

- The KAABaha section is closed. Its grading tools moved to `modules/shared/grading/` and are shown in two places. KAASınaw has a new tab for checking and grading submitted tests. KAAKlass has "Baha jurnalı" with the saved marks, quick marks, written work, criteria and scales.
- Saved marks are kept: the browser key `mathkaa.kaabaha.v1` and the journal file format have not changed. Old links to the section open KAASınaw.
- The six-question diagnostics are removed. The questions stay in the KAASınaw question bank.
- KAASat (preparation for the SAT mathematics test) takes the place of KAABaha as a planned section.
- The home page shows the number of teacher tools instead of diagnostic tasks, and the KAASınaw card no longer shows "function Object()".

## KAAKlass: worksheets with a copy for each student (2026-12-26)

- New task type "Jumıs beti" for server classes. The teacher writes exercises with formulas once and can give the sheet to several classes. Every student answers in a copy of their own, saved while typing.
- The teacher sees who has started and who has handed in, opens each copy, gives a mark and a comment, or returns it for more work.
- New table `copies` in `klass-server/schema.sql`; copies are removed with the results on 1 August. New browser keys: `mathkaa.kaaklass.sheets.v1`, `mathkaa.kaaklass.drafts.v1`.

## KAAKlass: one code, for the class (2026-12-26)

- In a server class the code, the link and the QR code are for joining the class. After the teacher accepts, tasks appear under "Meniń klasım" by themselves.
- A task has no code or link. The server gives it only to the class's teacher and accepted students, so results come only from signed-in members. With a server, opening a class needs a teacher's account. Classes without a server work as before.

## KAAKlass, stage 2: the server (2026-12-24)

- New folder `klass-server/`: a Cloudflare Worker with a D1 database for accounts, classes, tasks and results. The same file runs on one computer with `node klass-server/dev.mjs`, without Cloudflare or installed packages. Until an address is set in `core/klass-server-config.js`, the site works as in stage 1.
- A teacher signs in with Google. A student signs up with a profile name, an icon, a password and a reminder word, or uses Google. Nothing needs an account except opening a class, joining one, or seeing results on another device.
- Students join a class by code or link after the teacher accepts them. Two equal profile names do not fit in one class. Real names stay in the teacher's browser.
- Every task, tests included, gets a 6-character code; files and tests no longer have to fit in a link. Anyone with the code starts at once, with or without an account.
- Results arrive by themselves. Tests are graded on the server, and the student's copy has no answers. Without internet, answers wait in the browser and are sent later.
- The teacher sees each answer, the questions most often missed, can change a score, and downloads a table for Excel. Results are kept until 1 August.
- KAASınaw hands a finished server test to KAAKlass instead of scoring it, because the copy has no real answers.
- A saved work file never contains the sign-in. Short messages are readable in the dark theme.

## Files in KAAKlass tasks (2026-12-23)

- A teacher can add up to five files to a task by link: Google Drive, Telegram, Yandex Disk, OneDrive, Dropbox or YouTube. Other addresses are refused, both when giving a task and when opening one. Files themselves are not stored, because there is no server.
- Files travel in the link. The 8-character code has no room for them and opens the task without files; the pages say so.
- The big screen shows a QR code of the link (`vendor/qrcode`, MIT), so a test or a task with files can be opened in class without typing.
- The big screen says that capital letters in the site address matter: `/mathKAA/` opens, `/mathkaa/` does not.

## KAAKlass, stage 1 (2026-12-23)

- New section for classes and tasks, without a server. A teacher opens a class, picks a lesson, lab, game or KAASınaw test, and gets a link; everything except a test also gets an 8-character code. Classes, names and marks stay in the teacher's browser.
- A student opens the link or enters the code without signing up, does the task, and shows the result on screen. The teacher marks it by hand.
- The code carries the material and the deadline itself. A test travels inside its link, so it has no code yet, and its answers can be read by someone who decodes the link.
- "Meniń maǵlıwmatım" saves and opens the classes too, and deletes them only when the teacher's-work checkbox is ticked.
- `app.js` shares its "open this lesson, lab or game" functions through `MathKAAShell`; KAASınaw can start a test that came from a link.

## Save work to a file (2026-12-23)

- The footer button is now "Meniń maǵlıwmatım" (My data). It saves all work kept in this browser to one file, opens such a file on another computer, and still deletes the data from a shared one.
- Opening a file replaces only the matching work. A wrong or damaged file, or a full browser, changes nothing.
- QR-011, QR-017 and QR-019 check their saved state, so an opened file cannot add HTML to the page.

## Security fixes (2026-12-23)

- KaTeX 0.16.11 is served from `vendor/katex` instead of a CDN, so no outside script runs on the main page and formulas work offline.
- A footer button deletes the data MathKAA saved on this device: names, answers, grades and KAAQural data. A teacher's own lessons, tests, boards and tasks are deleted only when a checkbox is ticked.
- Recent activity shows saved titles as text, never as HTML.
- The AI proxy (2.7, needs a separate Cloudflare deploy) counts one IPv6 `/64` network as one visitor.

## Content separated from code (2026-12-23)

- Interface text (`locales/*.json`), KAAOray puzzles, the KAALab catalog and the KAAQural catalog (`content/*.json`) are now edited as JSON. `scripts/build-content.mjs` checks them and generates the scripts the platform loads. It replaces `scripts/sync-locales.mjs`.
- What the platform loads is unchanged: every generated value equals the previous one.

## KAASabaq archive and old KAAOyın games removed (2026-12-23)

- Removed the lesson archive: 28 lesson records, the grade/section/chapter catalog, 20 HTML decks and `curriculum.json`. The interactive lesson library is unchanged.
- Removed the five old game files and their catalog entries. KAAOyın shows a notice until new games are added.
- Lessons and games a teacher uploaded and saved in a browser still open, under "Meniń sabaqlarım" and in KAAOyın. Saved data is not deleted.

## Admin PIN and browser-only Admin mode removed (2026-12-23)

- Removed the Admin button, the PIN, and the add, delete, import, export and reset controls for lessons, games and labs. The default PIN was public in `app.js`, and changes were saved only in the visitor's own browser.
- Lessons, games and lab overrides already saved in a browser still load. A stored `vm_admin_pin` is deleted on the next visit.

## ORAY-001 / KAAOray v3.1.0 Compact Interactive Hero (2026-12-11, ready for commit approval)

- Reconciled cleanly onto `origin/main` (`b60f06c651712df1f2fc2949836daf43ae65392f`, post-ASM-002), preserving all ASM-002 authoring, media, formula, weighted grading, and JSON functionality.
- Upgraded only the existing right-side `#mkShowcaseCard` in `KAAOray` into a compact two-tab interactive card (**Math Explorer** default + **Math Challenge** user-selected) with zero desktop hero height growth, `0px` tab shift across `768–1920px`, and `360px` mobile tab-height shift tightened from `105px` to `10px`.
- **Math Explorer** dynamically loads 10 verified active models from `CentralLabRegistry` (`KAALab`) and `KAA_TOOLS` (`KAAQural`) across live SVG, Canvas, and 3D simulations, with daily featured selection, 20-second carousel, lazy instantiation, strict pause/cleanup lifecycle, original-model launch (`↗`), and `y = kx + b` fallback.
- **Math Challenge** adds 100 mathematically validated distinct creative visual/logical puzzles across 9 categories and 3 balanced grade bands (`5–7`: 34, `8–9`: 33, `10–11`: 33), interactive SVG/3D visuals with animated solutions, accurate 60-second timer after explicit `Start`, optional untimed practice, muted-by-default Web Audio feedback, duplicate-score prevention, safe `MathKAAStorage` persistence (`mk_oray_challenge_v1`), and complete KAABaha isolation.
- Added 22 trilingual `home.oray.*` localization keys (`1028` keys total per KAA/UZ/RU locale) and updated `KAAOray` version to `3.1.0`. See [QA report](docs/ai/ORAY-001.md) and [integration guide](modules/kaa-oray/INTEGRATION.md).

## KAADoska v4.1.0 Creative Professional (2026-12-11, owner review)

- Added a compact SVG drawing rail, contextual tool groups, localized tooltips and accessible interaction states. Light and Dark share the Floating Glass + Soft 3D layout.
- Repaired the prepared-answer workflow with explicit Save, predictable visibility, safer project reopen and dedicated Hide. Improved long-answer line spacing while retaining the full editable text and the existing project schema.
- Fixed overlapping panels, keyboard dismissal, polygon cancellation and KAALab navigation from fullscreen. Preserved the board routes and integrations, including Bridge v1.
- See the [final QA report](docs/ai/KAD-UI-001_STAGE_D_QA.md) for checks, screenshots and known limitations.

## ASM-001 / KAASınaw and KAABaha Professional (2026-12-11)

- Added KAASınaw assessment authoring, timed delivery and automatic scoring, plus KAABaha rubric, written-work and manual review workflows.
- Made repeated assessment and gradebook imports idempotent for equivalent tests and the same graded attempt revision. KAASınaw refreshes saved results after a teacher review.
- Preserved existing routes, games, diagnostic history and Bridge v1. The shared shell storage-denial baseline is tracked in FND-003.
- See the [release notes](docs/ai/ASM-001_RELEASE_NOTES.md), [final QA report](docs/ai/ASM-001_FINAL_QA.md) and [Antigravity handoff](docs/ai/ANTIGRAVITY_HANDOFF.md).

## KAAQural v3 Professional — Package 03 (2026-12-10)

- QR-001–020 run as standalone tools with Karakalpak as the default and Uzbek and Russian available. Canonical IDs, URLs, the 48-entry registry order, and the legacy runtime are preserved.
- The floating tool panel retains iframe state across native and CSS fullscreen. The noise meter stops capture when the tool is hidden, minimized or closed.
- QR-009–020 can send SVG to an initialized KAADoska workspace over same-origin HTTP(S). The receiver verifies the sending frame, origin and request ID, validates the SVG and inserts one undoable image on the active page.
- The board rasterizes incoming SVG to an embedded PNG. Move, scale and rotation apply to the whole image, and board projects retain it after export and reopening.
- Graph analysis checks discontinuities and tangent roots. Number comparisons tolerate floating-point roundoff, and geometry validates polygon construction.
- See the [QA report](TEST_REPORT.md#kaaqural-v3-professional--package-03) and [Antigravity handoff](docs/ai/HANDOFF.md#kaaqural-v3-professional--release-handoff).

## KAADoska v4.0.0 Professional (2026-12-09)

- The board library pins packaged KAASabaq, KAALab, and KAAQural resources to individual pages. Teachers can place lesson excerpts directly on the board.
- Classroom controls add a laser pointer, countdown, screen curtain, and answer reveal. Board recording includes these overlays and stays local.
- Clear, page deletion, and storage recovery use accessible confirmations inside the board shell. Clearing drawings preserves fullscreen, the page background and viewport, other pages, and any active recording. Undo restores the drawings.
- Editable project files accept schemas 1–4. PNG, SVG, and PDF export, image and PDF insertion, and supported WebM and MP4 recording formats remain available.
- For direct `file://` use, interactive library items open in a separate tab. PDF insertion uses the bundled worker over HTTP(S). See [integration notes](modules/kaa-doska/INTEGRATION.md).

## v3.3.0 — KAAQural Digital Classroom Tools Integration (2026-12-07)

### Added
- Integrated the `KAAQural` classroom tools module into `modules/kaa-qural/` with `6` categories and `48` entries (`41` interactive standalone `.html` tools across `01/`–`06/` + `7` planned overlay tools `QR-033`, `QR-034`, `QR-036`–`QR-040` honestly marked `Tez arada` / `Tez orada` / `Скоро`).
- Created native MathKAA catalog UI `modules/kaa-qural/catalog-host.js` (`#section-tools` & `#kaaquralToolModalBackdrop`) with category pills, status/favorite filters, search, and live theme/language `postMessage` sync.
- Integrated persistent floating toolbar `KAAQuralHost` (`modules/kaa-qural/shared/host-bridge.js`) with an iframe pool that keeps active timers/state alive across tool switches, fullscreen re-parenting, and quick-launch shortcuts in `KAADoska`, `KAASabaq` slides, and Classroom Board.
- Activated `tools` (`KAAQural`) in `core/module-registry.js`, global `Ctrl+K` search & `app.js` hooks, `core/dashboard.js` (`41`), `translations.js`, and regenerated `locales/{kaa,uz,ru}.json`.

### Fixed
- Fixed `KAAEsap` (`QR-009`) unary ops (`√a`, `sin(a°)`, `cos(a°)`, `ln(a)`), zero-division guard, and floating-point precision (`cos(90°) = 0`), plus `KAAKonvertor` (`QR-014`) floating-point rounding.
- Fixed Wheel of Fortune (`QR-002`, `QR-006`, `QR-041`) spin reflow after resetting selections and `KAAAsh` (`QR-035`) progressive step reveal (`1..revealedCount`).
- Fixed standalone `modules/kaa-qural/shared/catalog.js` live `KAAQURAL_THEME`/`KAAQURAL_SET_LANG` listener, `shared/style.css` `360px` mobile responsiveness, and Karakalpak terminology (`tool-registry.js`).

## v3.2.0 — KAALab 150 Virtual Mathematics Laboratories Catalog (2026-12-07)

### Added
- Complete **15-category × 10-lab = 150-laboratory registry** (`LAB-001`..`LAB-150`) in pure Karakalpak (`kaa`), Uzbek (`uz`), and Russian (`ru`) via `modules/kaa-lab/catalog-150.js` & `core/lab-registry.js`.
- 15 numbered topic directories (`modules/kaa-lab/01-arithmetic/`..`15-creative-math/`) plus `modules/kaa-lab/shared/lab-common.{css,js}` for future standalone HTML labs.
- 26 duotone mathematical SVG icons (`MathKAAIcons.LAB_ICON_SHAPES` + `clock`) with `prefers-reduced-motion` support in `core/icons.js`.
- Interactive 15-category cards with live auto-calculated progress bars, real-time 150-lab search & multi-filters (Category, Grade 5–11, Status, Visualization Type), Coming Soon info modal (`#labSoonModalBackdrop`), Universal HTML Lab Viewer (`#kaalabHtmlViewerBackdrop`), and PIN-protected Admin Registry editor (`#labAdminModalBackdrop` + JSON export).
- Complete catalog table documented in `KAALAB_CATALOG.md`.

### Preserved
- All 5 integrated interactive engines (`LAB-001` / `numbers`, `LAB-041` / `functions`, `LAB-070` / `geometry`, `LAB-092` / `space3d`, `LAB-130` / `probability`), `UniversalLabEngine`, `KAASabaq`, `KAADoska`, `KAABaha`, `KAASınaw`, and `localStorage` backward compatibility.

## v3.1.0 — KAALab Phase 01 Universal Lab Engine (2026-12-07)

### Added
- `modules/kaa-lab/universal-lab-engine.js` & `lab-data.js`: 14 universal lab components, 6 Learning Modes (`explore`, `guided`, `experiment`, `challenge`, `teacher`, `assessment`), Canvas Zoom, Drag-and-Drop, Undo/Redo, Step/Play animations, Experiment Log, and cross-module origin return (`KAASabaq` ↔ `KAALab` ↔ `KAADoska`).

## v3.0.0 — MathKAA Professional EdTech Redesign & Integration (2026-12-05)

### Added
- Official MathKAA logo (`assets/logos/MathKAA-logo.svg`) and tri-color `KAA` brand identity (`#2563EB`, `#0D9488`, `#F59E0B`).
- Modular CSS architecture (`styles/tokens.css`, `styles/layout.css`, `styles/components.css`, `styles/animations.css`, `styles/responsive.css`).
- Central `ModuleRegistry` (`core/module-registry.js`), 17-icon duotone animated SVG library (`core/icons.js`), scalable `CentralLabRegistry` (`core/lab-registry.js`), and interactive `KAAOray` dashboard (`core/dashboard.js`).
- Global search (`Ctrl+K`) across modules, lessons, labs, and games.
- Real `localStorage`-backed Recent Activity tracker (`mk_recent_activity_v1`).
- Collapsible desktop sidebar & responsive mobile drawer (`360px`–`1920px`).
- JSON locale exports (`locales/kaa.json`, `locales/uz.json`, `locales/ru.json`).
- GitHub-ready `.gitignore` and full 11-document documentation suite.

### Preserved
- All 28 curriculum lessons & 20 interactive HTML slide decks (`KAASabaq`).
- All 5 GeoGebra/Scratch/Blockly/Desmos laboratories (`KAALab`).
- Fullscreen HTML5 electronic board (`KAADoska`), Diagnostics (`KAABaha`), Practical `.html` Games (`KAASınaw`), and PIN-protected Admin CRUD (`2026`).
