---
name: devpilot-flow-suite
argument-hint: "[--quick] [what to build]"
description: Run the whole task-to-PR workflow (plan, build, fresh review, fix, verify, PR, PR comments), pausing for approval after planning and before the PR. Add --quick for small fixes. Use for "run dev flow" or "take this task end to end".
---

# Devpilot

Take one task from description to a reviewed PR. Every step is also its own skill; this one only runs them in order and carries state between them.

## 0. Set up

1. Read the task from the argument, a ticket link, or the conversation. If there is no task, ask for one.
2. Work on a feature branch. If on the default branch, create `<type>/<short-task-slug>` first.
3. Create `.devpilot/<branch>/` (replace `/` in the branch name with `-`), add `.devpilot/` to `.git/info/exclude` if missing, and save the task text to `task.md`.
4. If the folder already holds results, report which steps are done and continue from the first missing one instead of repeating finished work. A saved result is stale only when the commit it records differs from `HEAD`.

**`--quick`** (small fixes): skip the diagram and the separate test-case step; list 3–8 key scenarios inline at the checkpoint instead. Run one review round, not two.

**Keep it cheap:** each step reads its input from the `.devpilot/` files, not from this conversation. Hand subagents file paths and commit ranges, never pasted code or diffs. Do not re-read files already read in this session unless they changed.

## 1. Plan

1. Run the **devpilot-flow-explain-diagram** skill → `flow.html` (with `flow-data.js` and `flow.md`). Use `simple` for a task with one main path; `detailed` otherwise.
2. Run the **devpilot-flow-testcase-list** skill → `test-scenarios.md`.
3. **Checkpoint:** give the path of `flow.html` (open it with `open`), show the step list from `flow.md` and the scenario table, then ask the user to approve or adjust them. Wait for the answer.

## 2. Build

Implement the task with the approved scenarios as the acceptance criteria. Write tests for every scenario marked automatable. Run only the checks that cover the change: lint and types on the changed files, and the tests for the touched modules (the full suite only if the project has no way to narrow it). Show only failures and a pass/fail count, never full logs. Commit locally with a clear message.

## 3. Review loop

1. Run **devpilot-change-review-summary** → `review.md` and the summary table.
2. If there are 🔴 or 🟡 items, run **devpilot-change-review-fix**, then **devpilot-change-verify-fixes**.
3. If devpilot-change-verify-fixes reports ❌ items, run devpilot-change-review-fix on those items only, then verify again. Stop after 2 loops and report what is still open.

## 4. PR

**Checkpoint:** show a summary of the change, test results, and any open items. Ask whether to push and open the PR. Only after a yes, push and run `gh pr create` with a description built from `task.md`, `flow.md`, and `test-scenarios.md`. Do not commit `flow.html`; mention that it can be shared on request. Never merge.

## 5. PR comments loop

Run this when the user says reviewers have commented, or when asked to continue.

1. Run **devpilot-pr-comments-summary** → show the table.
2. Run **devpilot-pr-comments-fix**.
3. Run **devpilot-pr-verify-comments**.
4. Ask before pushing the fixes and posting the drafted replies.

## Report

End with one table: step, status (✅ done / ⏸ waiting / ❌ blocked), and output file. Then give the next action in one line.
