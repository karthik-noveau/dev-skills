---
name: devpilot-change-verify-fixes
argument-hint: "[issue numbers or all]"
description: Verify review fixes in a fresh session - a new subagent checks each original finding against the fix diff, confirms it is really fixed, and looks for anything the fixes broke. Use when asked to "verify the fixes", "review the fixed errors", "check my fixes in a new session", or after devpilot-change-review-fix.
---

# Verify Fixes

Confirm with fresh eyes that each fix works and that nothing new broke.

## Input

- Findings: `.devpilot/<branch>/review.md`, else the review in this conversation.
- Fix range: the `base..head` in `fixes.md`. Without one, use the last commit, or uncommitted changes when present.

If there are no findings to check against, say so, and run **devpilot-change-review-summary** on the fix range instead.

## Spawn the verifier

Start a fresh reviewer that has none of this conversation: in Claude Code, the Agent tool (general-purpose subagent); in Codex, a spawned sub-agent. If neither is available, tell the user to run this skill in a new session, and stop. Give it the repository path, the fix range, and the list of original findings (location, trigger, expected behaviour) **without** the fixer's notes on how each was fixed.

Verifier instructions:

> For each finding: read the current code and the fix diff, then decide whether the trigger still causes the problem. Where practical, prove it with a focused test or check. Give a verdict: ✅ fixed, ⚠️ partly fixed (what is still missing), or ❌ not fixed (why). Then review the fix diff itself for new bugs, regressions, or broken tests, using the same bar as a normal code review: concrete trigger, consequence, file:line. Run the project's lint, type, and test commands and report the results. Do not edit any files.

## Output

Save to `.devpilot/<branch>/verify-fixes.md` and show it:

```
✅ 1 auth.ts:42 — expiry now checked; test added
⚠️ 2 api.ts:88 — retry added but not for timeouts
❌ 3 utils.ts:12 — import still present
🆕 api.ts:95 — retry loop never stops on 4xx → stop on non-retryable status
```

End with one line: `✅ n · ⚠️ n · ❌ n · 🆕 n — checks: …`. If anything is not ✅, suggest `devpilot-change-review-fix` for those items.
