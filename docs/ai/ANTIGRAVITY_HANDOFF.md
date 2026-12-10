# Antigravity handoff for ASM-001 Stage E

## Checkout and launch

- Branch `codex/asm-001-assessment-professional` at the verified base `7fc101bbc377245967246e43ddf9e8f3d5c1cb68`.
- Existing isolated worktree `C:/Users/user/.codex/worktrees/asm-001-assessment-professional/mathKAA`. Use the ASM-001 release pull request to locate the published head and check status. Preserve the Stage A–E files and keep the separate FND-002 worktree out of the release diff.
- Serve the repository over local HTTP with a JavaScript MIME type for `.mjs`. Use a controlled browser profile and keep the same scheme, host and port for save/resume verification. Verify the repo instructions load in the owner's installed Antigravity client before it takes over.

## Review and reproduce

1. Use [the release notes](ASM-001_RELEASE_NOTES.md) and [final QA report](ASM-001_FINAL_QA.md) to review the candidate and the full path inventory.
2. Reproduce the assessment and gradebook unit tests and the five browser suites using the commands in the QA report. Existing browser scripts accept `QA_PLAYWRIGHT_PATH` and `QA_BROWSER_EXECUTABLE`. For visual evidence, set `QA_SINAW_SCREENSHOTS` and `QA_BAHA_SCREENSHOTS` to a fresh output directory.
3. Confirm one saved test per identical package and one grade per attempt revision. Use separate tabs for the stale-review check. Verify KAASınaw shows the reviewed score when returning to the result. Keep the teacher's chosen final scale grade in KAABaha.
4. Export gradebook and test packages before recovery work. Rehearse recovery in a clean browser profile and preserve unreadable source values. Avoid importing into a teacher's live profile during QA.

## Keys and approval boundaries

- `mathkaa.assessment.v1` holds assessment definitions, attempts and reviews. `mathkaa.kaabaha.v1` holds the gradebook, scales and preferences. Local exports are intentionally separate. Legacy `vm_diag_history` and `vm_practice_games_v1` keep their existing owners and format.
- FND-003 owns the known shell failure when all browser storage is denied. Legacy data migration requires separate approval.
- If a release review requires rollback, inspect the approved baseline in a separate worktree. Preserve the candidate checkout and browser keys. The owner authorized the ASM-001 feature-branch push, pull request and merge subject to passing checks and normal branch protection. Keep unrelated Git and deployment operations outside this approval.
