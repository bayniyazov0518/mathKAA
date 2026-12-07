# Virtual Laboratory Integration Guide (`KAALab`)

`KAALab` uses `window.CentralLabRegistry` (`core/lab-registry.js`), `window.UniversalLabEngine` (`modules/kaa-lab/universal-lab-engine.js`), and `window.VisualLabs` (`modules/kaa-lab/visual_labs.js`) to support 15 mathematical categories and scale cleanly to 150+ interactive laboratories (`LAB-001`–`LAB-150`).

## 1. Opening KAALab from KAASabaq & KAADoska

- **From KAASabaq Lesson Card / Modal / Slide:**
  Pass an origin context object to preserve a 1-click return link in `LabHeader`:
  ```js
  window.VisualLabs.selectLabFromLegacy("LAB-031", {
    type: "iframeLesson", // or "lessonModal" | "lessons" | "eboard"
    lessonId: "lesson-5-ch3-1"
  });
  ```
- **From KAADoska:** `#eboardOpenLabBtn` opens `KAALab` with `{ type: "eboard" }`. Clicking `#btnLabReturnToOrigin` restores `KAADoska`.
- **Snapshot to KAADoska:** `#btnSendVisualToEboard` or Teacher Panel `#btnTeacherSendBoard` exports `mathCanvas` to `window.EBoard.loadSnapshot(dataUrl, title)`.

## 2. Integrating a New Laboratory

Follow `LAB_DEVELOPMENT_STANDARD.md`:
1. Register complete metadata (`id: "LAB-XXX"`, `categoryId`, `translations`, `gradeLevels`, `difficulty`, `learningObjectives`, `capabilities`, `status`) via `window.CentralLabRegistry.registerLab(descriptor)`.
2. Attach theory, guided steps, challenge checks, teacher notes, and quiz items in `window.KAALabPedagogy`.
3. Render controls using `paramFieldHtml(key, label, value, min, max, step)` and record history snapshots via `UniversalLabEngine.HistoryManager.push(...)`.
4. Wrap mounting inside `CentralLabRegistry.mountLabSafe(renderFn, container)`.
5. Verify Light/Dark mode, `KAA`/`UZ`/`RU`, `360px`–`1920px` responsiveness, and zero console errors.
