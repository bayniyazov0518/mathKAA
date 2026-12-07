# KAALAB Architecture — Audit & Phase 01 Universal Engine

## 1. Existing System Audit (Checkpoint `73d9070`)

Before Phase 01 implementation, the existing `KAALab` module was audited across code, UI, math models, and persistence:

| Area | Pre-Phase 01 State | Phase 01 Enhancement |
|---|---|---|
| **Active Laboratories** | 5 core labs in `modules/kaa-lab/visual_labs.js` (`numbers`, `geometry`, `space3d`, `functions`, `probability`) + 13 `LEGACY_TO_LAB` lesson mappings | Preserved 100% and indexed as `LAB-001`, `LAB-031`, `LAB-041`, `LAB-021`, `LAB-051` inside `CentralLabRegistry` |
| **Catalog & Categories** | Flat 5-card grid with GeoGebra/Scratch/Blockly/Desmos filter tabs; `core/lab-registry.js` had a stub `MATH_DIRECTIONS` list | 15 official mathematical categories with MathKAA `viewBox="0 0 24 24"` duotone SVG icons (`core/icons.js`) + Category 1 (`LAB-001`–`LAB-010`) metadata |
| **Rendering & Math Engines** | High-DPI HTML5 Canvas + `MathEngine` (`KaTeX 0.16.11` with Unicode/HTML offline fallback) | Added Canvas zoom transform, direct pointer Drag-and-Drop (`geometry`, `functions`, `space3d`), KaTeX formula rendering via `FormulaRenderer` |
| **UI & Workspace Controls** | Toolbar with Hide/Show, KAADoska snapshot, Fullscreen, Reset; synced slider + number inputs; external GeoGebra/Scratch/Blockly/Desmos embed | Added modular `UniversalLabEngine`: `LabHeader`, 6 Learning Modes, collapsible `ParameterPanel`, conditional `SimulationWorkspace` (`Undo/Redo`, `Play/Pause`, `Step`, `Speed`, `Zoom`, `PNG`), and bottom Pedagogical Dock (`Theory`, `Experiment`, `Challenge`, `Teacher`, `Assessment`) |
| **State & Localization** | `KAA \| UZ \| RU` (`vm_lang`), `Light \| Dark` (`vm_theme`), `vm_lab_embeds_v1` | All new UI strings localized in `translations.js` & `locales/{kaa,uz,ru}.json`; language & theme changes preserve parameters, zoom, logs, and quiz state |
| **Cross-Module Integration** | One-way open from `KAASabaq` lesson card/modal + snapshot send to `KAADoska` | Bidirectional integration from `KAASabaq` (`#btnIframeOpenLab`, modal, cards) and `KAADoska` (`#eboardOpenLabBtn`) with 1-click `#btnLabReturnToOrigin` |

## 2. File Structure (`modules/kaa-lab/` & `core/`)

- `core/icons.js` — `MathKAAIcons.renderCategory(catId)` for all 15 KAALab categories.
- `core/lab-registry.js` — `window.CentralLabRegistry` (15 categories, `LAB-001`–`LAB-150+` registry, legacy resolver, `searchLabs`, `mountLabSafe`).
- `modules/kaa-lab/lab-data.js` — `window.KAALabPedagogy` structured 3-language theory, guided steps, interactive predicate challenges, teacher notes, and formative assessments.
- `modules/kaa-lab/universal-lab-engine.js` — `window.UniversalLabEngine` exporting:
  - `LabLayout`, `LabHeader`, `SimulationWorkspace`, `AnimationController`, `FormulaRenderer`, `ExperimentPanel`, `ChallengePanel`, `TeacherPanel`, `AssessmentEngine`, `FullscreenController`, `ExportController`, `HistoryManager`, `ErrorHandler`.
- `modules/kaa-lab/visual_labs.js` — `window.VisualLabs` integrating the 5 active mathematical simulations with `CentralLabRegistry` and `UniversalLabEngine`.
- `modules/kaa-lab/module.json` & `modules/kaa-lab/README.md` — Module metadata & documentation.

## 3. Pedagogical Flow & 6 Learning Modes

Every active lab rendered through `LabLayout` supports:
1. **Explore Mode** (`explore`) — Free manipulation of parameters & canvas objects.
2. **Guided Learning** (`guided`) — Step-by-step discovery checklist.
3. **Experiment Mode** (`experiment`) — Hypothesis (`Predict`), live recording (`Record Trial`), and comparison table.
4. **Challenge Mode** (`challenge`) — Live condition-verified mathematical targets (`check(params)`).
5. **Teacher Mode** (`teacher`) — Facilitation cues, `KAADoska` board transfer, JSON state export, and lesson return.
6. **Assessment Mode** (`assessment`) — Formative mini-check with immediate localized feedback.

Pedagogical cycle indicator rendered in `LabHeader`:
**Visualize → Manipulate → Predict → Experiment → Analyze → Conclude**
