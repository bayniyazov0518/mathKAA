# MathKAA handover

## Current work

- Date: 2026-12-08
- Agent: Codex
- Branch: `docs/shared-agent-workflow`
- Base: `5e75ba4e4ea9dfbe1febf027172a8f73158f6e98`. After fetching `origin`, local `main` and `origin/main` were 0 commits ahead and 0 behind.
- Scope: shared agent instructions, local preview instructions, this handover, and the task list.
- Status: ready for review on `docs/shared-agent-workflow`.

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
