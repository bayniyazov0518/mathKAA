# KAALab Development Standard (`LAB-002` .. `LAB-150`)

This document defines the mandatory engineering, mathematical, pedagogical, and QA standard for building and integrating any new virtual mathematics laboratory into `MathKAA` / `KAALab`.

## 1. Descriptor Contract (`CentralLabRegistry`)

Every laboratory MUST register with the complete metadata schema (`core/lab-registry.js`):

```js
{
  id: "LAB-002",               // Sequential ID: LAB-001 .. LAB-150
  legacyId: "integers",        // Optional short internal key
  categoryId: "cat-01-numbers",// One of the 15 official category IDs
  title: "Pútin sanlar",       // Primary KAA title
  description: "...",          // Primary KAA summary
  translations: {
    kaa: { title, description, badge },
    uz:  { title, description, badge },
    ru:  { title, description, badge }
  },
  gradeLevels: ["5", "6"],
  difficulty: "basic",         // "basic" | "intermediate" | "advanced"
  learningObjectives: {
    kaa: ["..."], uz: ["..."], ru: ["..."]
  },
  componentReference: "modules/kaa-lab/labs/lab-002.js",
  route: "visuals/LAB-002",
  status: "active",            // "active" | "soon"
  icon: "cat-01-numbers",
  version: "1.0.0",
  platforms: ["geogebra", "scratch"],
  capabilities: {
    dragDrop: true,
    svg: false,
    canvas: true,
    render3d: false,
    sliders: true,
    numericInputs: true,
    playPause: true,
    stepNav: true,
    speed: true,
    undoRedo: true,
    zoom: true,
    reset: true,
    fullscreen: true
  }
}
```

## 2. Capability-Driven Controls Rule

- Never force irrelevant tools onto a lab. Enable only the flags in `capabilities` that make mathematical sense for that simulation.
- `UniversalLabEngine.SimulationWorkspace.renderToolbar` inspects `capabilities` and renders only active tools.

## 3. Authoring Workflow for a New Laboratory

1. **Create standalone module file** under `modules/kaa-lab/labs/lab-XXX-<slug>.js` (self-contained IIFE compatible with offline `file://` and static HTTP, no external bundler required).
2. **Add 3-language translations** (`kaa`, `uz`, `ru`) to `translations.js` (`visuals.labs.items.<key>`) and regenerate `locales/{kaa,uz,ru}.json`.
3. **Add Pedagogical Content** to `modules/kaa-lab/lab-data.js` (`window.KAALabPedagogy[<key>]`):
   - `formulaLatex`: KaTeX string rendered via `FormulaRenderer`
   - `theory`: summary + `guidedSteps` (`kaa`, `uz`, `ru`)
   - `challenges`: live `check(params)` conditions
   - `teacher`: facilitation cues + board integration notes
   - `quiz`: formative multiple-choice check items with explanations
4. **Mount safely via `ErrorHandler`**: Wrap all rendering and parameter callbacks inside `CentralLabRegistry.mountLabSafe(...)`.
5. **Handle mathematical edge cases**: Division by zero (`a = 0` or `b = 0`), negative bounds, degenerate triangles (`a + b <= c`), `Math.round` vs floating precision formatting (`fmt()`).
6. **Preserve state on language/theme switch**: Switching `KAA | UZ | RU` or `Light | Dark` must never reset parameters, zoom, undo stack, experiment log rows, or quiz answers.
7. **Status Discipline**: Unimplemented labs MUST keep `status: "soon"` (`Tez arada` / `Tez orada` / `Скоро`) with no active broken launch buttons.

## 4. Testing Checklist Before Completion

- Headless Edge QA passes across viewports `360px`, `768px`, `1024px`, `1440px`, `1920px`.
- Verify `KAA`, `UZ`, `RU` rendering and proper Karakalpak glyphs (`Á á Ó ó Ú ú Ǵ ǵ Ń ń Í ı`).
- Verify Light & Dark canvas legibility.
- Test Undo/Redo, Reset, Play/Pause, Step Nav, Zoom, Drag-and-Drop (if enabled), Experiment Log, Live Challenge evaluation, Formative Assessment, PNG Export, `KAADoska` transfer, and `KAASabaq` origin return.
- Confirm `0` console/runtime JS errors (`errs.length === 0`).
