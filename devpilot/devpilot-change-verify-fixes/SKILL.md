---
name: devpilot-change-verify-fixes
argument-hint: "[issue numbers or all]"
description: Fresh-agent check that each review fix really works and nothing new broke. Use for "verify the fixes" or after devpilot-change-review-fix.
---

# Verify Fixes

Confirm with fresh eyes that each fix works and that nothing new broke.

## Input

- Findings: `.devpilot/<branch>/review.md`, else the review in this conversation.
- Fix range: the `base..head` in `fixes.md`. Without one, use the last commit, or uncommitted changes when present.

If there are no findings to check against, say so, and run **devpilot-change-review-summary** on the fix range instead.

## Spawn the verifier

Start a fresh reviewer that has none of this conversation: in Claude Code, the Agent tool (general-purpose subagent); in Codex, a spawned sub-agent. If neither is available, tell the user to run this skill in a new session, and stop. Give it the repository path, the fix range, and the list of original findings (location, trigger, expected behaviour) **without** the fixer's notes on how each was fixed. Use a smaller, cheaper model for this agent when the CLI allows it (in Claude Code, `model: sonnet`): checking known items is narrower work than a full review.

Verifier instructions:

> For each finding: read the current code and the fix diff, then decide whether the trigger still causes the problem. Where practical, prove it with a focused test or check. Give a verdict: ✅ fixed, ⚠️ partly fixed (what is still missing), or ❌ not fixed (why). Then review the fix diff itself for new bugs, regressions, or broken tests, using the same bar as a normal code review: concrete trigger, consequence, file:line. Read only the fix diff and the files it touches. Run lint and types on those files and the tests for the touched modules; report only failures and counts. Return only the verdict table and the checks. Do not edit any files.

## Output

Save to `.devpilot/<branch>/verify-fixes.md` and show it as one table, original findings first (by number), then new issues:

| # | Result | Where | Issue | Verdict | Proposed fix |
| --- | --- | --- | --- | --- | --- |
| 1 | ✅ | `auth.ts:42` | Expired token not checked | Expiry now checked; test added | — |
| 2 | ⚠️ | `api.ts:88` | No retry on network failure | Retry added, but not for timeouts | Retry on timeout too |
| 3 | ❌ | `utils.ts:12` | Unused import | Import still present | Remove it |
| N1 | 🆕 | `api.ts:95` | Retry loop never stops on a 4xx | New bug from the fix | Stop on non-retryable status |

- Result: ✅ fixed, ⚠️ partly fixed, ❌ not fixed, 🆕 new issue from the fixes (numbered N1, N2…).
- Each cell is a short, plain phrase with no line breaks.

End with one line: `✅ n · ⚠️ n · ❌ n · 🆕 n — checks: …`. If anything is not ✅, suggest `devpilot-change-review-fix` for those items.
