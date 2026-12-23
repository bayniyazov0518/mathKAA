# MathKAA Agent Bootstrap (`prompts/BOOTSTRAP.md`)

1. Read `AGENTS.md`, `docs/ai/PROJECT_STATE.md`, and `docs/ai/HANDOFF.md` in parallel.
2. Do **not** scan `.git/`, `Sabaqlıq/`, `assets/`, `design-reference/`, `locales/*.json`, or full tables in `data.js` / `modules/kaa-lab/catalog-150.js` unless the task directly modifies them.
3. Preserve all existing module code, comments, `localStorage` schemas, and uncommitted local changes unless instructed otherwise.
4. For repetitive tasks, prefer existing deterministic scripts:
   - `node scripts/validate-workspace.mjs`
   - `node scripts/export-lab-registry.mjs`
   - `node scripts/build-content.mjs`
5. Before reporting completion: run `node scripts/validate-workspace.mjs` (plus headless Edge QA if runtime UI/JS changed), update `docs/ai/HANDOFF.md`, and never commit/push/merge without explicit user permission.
