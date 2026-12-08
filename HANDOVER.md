# MathKAA handover

## Current work

- Date: 2026-12-08
- Agent: Codex
- Branch: `test/automated-quality-checks`
- Base: `21dfecaf270ea09f2da5936a442dfdf5ca4e8a97`. After fetching `origin`, local `main` was already at `origin/main`.
- Scope: `tests/static.mjs`, `.github/workflows/quality.yml`, `TEST_REPORT.md`, `HANDOVER.md`, and `TASKS.md`.
- Status: uncommitted, ready for review in the local MathKAA checkout. `node tests/static.mjs` returns 9 PASS and exit code 0. See [TEST_REPORT.md](TEST_REPORT.md).
- Browser automation is deferred to a separate task.
- Translation source: `translations.js` is canonical, as documented in [LOCALIZATION.md](LOCALIZATION.md). The 20 export differences were HTML-escaped characters in literal text. Locale JSON exports now match runtime values.
- Checks: `node tests/static.mjs` passes all 9 checks. The PR workflow invokes that same command.
- Next action: review the focused diff. All changes remain uncommitted on this branch.

## Local environment

- Python 3.14.2 was verified by running the installed interpreter directly. In the Codex shell, `python` resolved to a Microsoft Store alias and `py` did not find the interpreter. See [README.md](README.md) for the full-path example.
- A temporary Python HTTP server bound to `127.0.0.1` returned HTTP 200 for `/` and `/app.js`. It was stopped after verification.
- The Windows checkout and its `.git` directory are owned by the built-in Administrators group. Git runs as the regular Windows user, so Git flags the ownership mismatch. Check the owner with `(Get-Acl .).Owner` and `(Get-Acl .git).Owner`.
- For this verified checkout, use a command-scoped exception for Git. For a permanent fix, prefer a fresh clone created by the regular user in a user-owned directory. Keep any existing uncommitted work before switching checkouts. Avoid wildcard trust.

```powershell
$mathKaaRepo = (Get-Location).Path
git -c "safe.directory=$mathKaaRepo" status --short --branch
```

## Next handover

For each task, record the date, agent, branch and base commit, changed files, verification commands and results, blockers, and the next action. If changes are still uncommitted, identify the checkout where they are available. Update the matching entry in [TASKS.md](TASKS.md).
