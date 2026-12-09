# Laboratory Import & Batch Integration Workflow (`docs/ai/LAB_IMPORT_WORKFLOW.md`)

End-to-end reusable pipeline linking ChatGPT, Gemini (`MathKAA Lab Factory`), Codex / Antigravity, and GitHub.

## 1. Stage Pipeline

1. **Export Ground-Truth Registry (`Codex / Antigravity`):**
   ```powershell
   node scripts/export-lab-registry.mjs
   ```
   Generates `exports/LAB_REGISTRY.json` (`150` real entries, `15` categories) directly from `modules/kaa-lab/catalog-150.js`. Supply this + approved `REFERENCE_LAB.html` to Gemini Gem Knowledge.

2. **Generate Standalone Labs (`Gemini — 1 lab per chat`):**
   - Feed `[EXACT_ID]` using `MathKAA_Lab_Factory` (`LAB-001` .. `LAB-150`).
   - Collect generated standalone UTF-8 `.html` files into `imports/batch-XXX/` (e.g., `imports/batch-001/LAB-001.html`).

3. **Pre-Flight Deterministic Batch Validation (`Codex / Antigravity`):**
   ```powershell
   node scripts/validate-workspace.mjs --batch imports/batch-001
   ```
   Verifies before touching core code:
   - Valid `LAB-XXX` filename matches `catalog-150.js`,
   - Non-empty UTF-8 `<!doctype html>`,
   - Zero external `http://` / `https://` script/stylesheet/CDN links, zero `eval(` / secrets,
   - Presence of `kaa`, `uz`, `ru` localization keys and `setLang` / `setTheme` sync support.

4. **Target Integration (`Codex / Antigravity`):**
   - Rename & copy each verified file to `modules/kaa-lab/<categoryId>/<ID>-<slug>.html`.
   - Ensure relative hook or embedded compatibility with `modules/kaa-lab/shared/lab-common.{css,js}` (`?lang=`, `?theme=`, `setLang`, `setTheme`).
   - Update only that lab row in `modules/kaa-lab/catalog-150.js` (`file` path + active marker or helper registration) — never modify `index.html`.
   - Note: `modules/kaa-lab/catalog-150.js` checks `engineKey` (`Boolean(engineKey)`) OR `file`! Verify `LABS_150` mapping preserves `file` when setting `status: "active"` (update tuple/mapper cleanly if activating external `.html` files!).

5. **Post-Integration Verification:**
   ```powershell
   node scripts/validate-workspace.mjs
   node scripts/export-lab-registry.mjs
   ```
   Then run headless Microsoft Edge QA (`KAA/UZ/RU`, `Light/Dark`, `360px`–`1920px`, `0` console/JS errors, open inside `#kaalabHtmlViewerBackdrop`) and update `TEST_REPORT.md` + `docs/ai/HANDOFF.md`.
