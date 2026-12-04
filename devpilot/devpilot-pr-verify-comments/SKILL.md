---
name: devpilot-pr-verify-comments
argument-hint: "[PR number]"
description: Verify PR comment fixes in a fresh session - a new subagent pairs each reviewer comment with the code change and decides whether the fix really answers it, and checks the fixes for new bugs. Use when asked to "verify the comment fixes", "review the fixed comments", "check comments in a new session", or after devpilot-pr-comments-fix.
---

# Verify Comments

Check with fresh eyes that each reviewer would accept the fix.

## Input

- `.devpilot/<branch>/comment-fixes.md`: the comments and the `base..head` range.
- If it is missing: the PR's open threads (as in **devpilot-pr-comments-summary**) and the commits since the last review.

## Spawn the verifier

Start a fresh reviewer that has none of this conversation: in Claude Code, the Agent tool (general-purpose subagent); in Codex, a spawned sub-agent. If neither is available, tell the user to run this skill in a new session, and stop. Give it the repository path, the fix range, and each comment's **original reviewer text** and file:line. Do not give it the fixer's notes or draft replies.

Verifier instructions:

> For each reviewer comment, read the current code and the fix diff. Decide whether the change does what the reviewer asked: ✅ answered, ⚠️ partly (what is missing), ❌ not answered (why), or 💬 not changed on purpose (judge whether the stated reason is sound; the reason is given separately). Then check the fix diff for new bugs or broken tests, with file:line, trigger, and consequence. Run the project's lint, type, and test commands. Do not edit any files.

Give the 💬 reasons to the verifier only after it has judged the code.

## Output

Save to `.devpilot/<branch>/verify-comments.md` and show it:

```
✅ 1 @alice scan.ts:42 — lock added, test covers double run
⚠️ 2 @bob api.ts:10 — renamed, but old name still used in docs
🆕 scan.ts:50 — lock never released on error → release in finally
```

End with one line of counts. If everything is ✅, say the PR is ready for the reviewers' re-review (never merge). Otherwise suggest `devpilot-pr-comments-fix` for the open items.
