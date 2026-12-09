# KAALab Development Standard (`LAB-001` through `LAB-150`)

## Authoring and registration

Create each lab as a standalone HTML page in its existing category directory under `modules/kaa-lab/`. For example, the file for `LAB-002` belongs at `modules/kaa-lab/01-arithmetic/LAB-002-butun-sonlar.html`. Use the category and ID already assigned in the [catalog](KAALAB_CATALOG.md).

Update the existing record in `modules/kaa-lab/catalog-150.js` using the [registry schema](LAB_REGISTRY.md). Keep the unique `id`, canonical `categoryId`, localized `title` and `description` objects keyed by `kaa`, `uz`, and `ru`, numeric `gradeLevels`, `icon`, `status`, `file`, `version`, `tags`, and `visualizationType`. Supported visualization types are `2d`, `3d`, `graph`, `simulation`, and `interactive`. Set `file` to the repository-relative HTML path when a file exists. Follow the [integration guide](LAB_INTEGRATION_GUIDE.md) for runtime registration and viewer behavior.

| Status | Use |
| --- | --- |
| `coming-soon` | Planned entry with no implementation. Keep `file` and `version` null. |
| `development` | Implementation is in progress. |
| `testing` | Implementation is ready for verification. |
| `active` | Verification is complete, `file` points to the working HTML page, and `version` identifies the release. |

## Shared runtime and state

Load `../shared/lab-common.css` and `../shared/lab-common.js`. Call `window.KAALabShared.init(({ lang, theme }) => { ... })` to apply the initial language and respond to viewer language and theme changes. Localize instructions, controls, feedback, and assessment in KAA, UZ, and RU. Use the shared Light/Dark styles and reduced-motion support. Update labels and colors in place so parameters, zoom, undo history, experiment logs, and assessment answers survive language and theme switches.

## Mathematics and teaching

- Define the learning objective, explain the model and formulas, and provide guided steps. Include a challenge, teacher notes, and a formative assessment with feedback that explains the reasoning.
- Check the mathematical domain and interpret invalid input clearly. Cover relevant edge cases such as zero denominators, negative bounds, degenerate triangles, and floating-point rounding. Keep the visualization consistent with the values and formulas shown.
- Include only controls that serve the model. Test the relevant controls, such as reset, undo/redo, drag, zoom, step or playback, and export, when offered.

## Release verification

Before assigning `active`, test the lab over local HTTP using the normal KAALab catalog launch and HTML viewer. For a candidate still in `testing`, use a temporary local registry override for the viewer check. Review responsive behavior at 360, 768, 1024, 1440, and 1920 px, mathematical edge cases, controls and assessment, all three languages, both themes, state preservation, and browser console errors.

Preserve `originContext` when launching from KAASabaq or KAADoska. Verify that the viewer return action (`#btnLabReturnToOrigin`) returns to the originating lesson slide or modal, or to the board, as applicable. Exercise the existing cross-module entry points described in the [integration guide](LAB_INTEGRATION_GUIDE.md).

Run `node tests/static.mjs` and `node tests/browser.mjs` using the setup in [TEST_REPORT.md](TEST_REPORT.md). Record the lab-specific checks separately from the shared smoke tests.
