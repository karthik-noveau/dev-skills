---
name: devpilot-change-review-fix
argument-hint: "[issue numbers or all]"
description: Fix code review findings (all, or the numbers or severities picked), re-run checks, and record each fix. Use for "fix the review", "fix 1 and 3", or after devpilot-change-review-summary.
---

# Fix Review

Fix review findings at the root, prove each fix, and record it for verification.

## Input

`.devpilot/<branch>/review.md` (and `review-short.md` for numbering), `.devpilot/<branch>/flow-review.md` when fixing a flow review, or the review in this conversation. With no argument, fix every 🔴 and 🟡 item. Accept "1,3", "red", or "all".

## Fix

For each selected finding:

1. Re-read the code and confirm the issue still exists. If it does not, mark it `no change needed` with the reason.
2. Make the smallest correct fix at the cause, not at the symptom.
3. Add or update a test that fails before the fix and passes after, when the behaviour can be tested.
4. Keep unrelated code and the user's other changes untouched.

Then check the fix. Run only the checks that cover the change: lint and types on the changed files, and the tests for the touched modules (the full suite only if the project has no way to narrow it). Show only failures and a pass/fail count, never full logs. If a check fails because of the fix, fix it. If it failed before your change, note it as pre-existing.

Commit locally, for example `fix: address review findings`. Do not push.

## Record

Save `.devpilot/<branch>/fixes.md` with the commit before and after (`base..head`) at the top and one row per finding:

| # | Sev | Where | Issue | Status | Fix made | Test |
| --- | --- | --- | --- | --- | --- | --- |

Status: ✅ fixed, ⏭ skipped (with the reason), or ➖ no change needed.

Show the table, then suggest `devpilot-change-verify-fixes`.
