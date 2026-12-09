# Export Gemini Lab Factory Package (`prompts/EXPORT_FACTORY.md`)

Run this deterministic export flow instead of copying catalog arrays manually:

1. Run:
   ```powershell
   node scripts/export-lab-registry.mjs
   node scripts/validate-workspace.mjs
   ```
2. Verify `exports/LAB_REGISTRY.json` reports `"status": "EXPORTED"` and `"exported_count": 150` across `"categories": 15`.
3. Check `docs/ai/REFERENCE_AUDIT.md`:
   - If pilot `LAB-001` exists and passed QA, copy it as `REFERENCE_LAB.html`.
   - Upload `REFERENCE_LAB.html` + `exports/LAB_REGISTRY.json` to the Gemini Gem Knowledge base (never upload `.zip` or the full repo).
