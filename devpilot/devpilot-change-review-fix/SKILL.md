---
name: devpilot-change-review-fix
argument-hint: "[issue numbers or all]"
description: Fix the findings from a code review - all of them, or only the numbers or severities the user picks - then re-run checks and record what changed per finding. Use when asked to "fix the review", "fix 1 and 3", "fix the red ones", or after devpilot-change-review-summary.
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

Then run the project's lint, type, and test scripts. If a check fails because of the fix, fix it. If it failed before your change, note it as pre-existing.

Commit locally, for example `fix: address review findings`. Do not push.

## Record

Save `.devpilot/<branch>/fixes.md` with the commit before and after (`base..head`) at the top and one row per finding:

| # | Sev | Where | Issue | Status | Fix made | Test |
| --- | --- | --- | --- | --- | --- | --- |

Status: ✅ fixed, ⏭ skipped (with the reason), or ➖ no change needed.

Show the table, then suggest `devpilot-change-verify-fixes`.
