# Staging Area for Standalone Labs (`imports/`)

Place Gemini-generated or candidate HTML labs inside numbered batch folders:

```text
imports/
  batch-001/
    LAB-001.html
    LAB-002.html
```

Run `node scripts/validate-workspace.mjs --batch imports/batch-001` before promoting files into `modules/kaa-lab/<categoryId>/`.
