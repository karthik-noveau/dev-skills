---
name: devpilot-change-review-summary
argument-hint: "[PR number or branch]"
description: Review code changes in a fresh session - a new subagent that sees only the diff, the code, and the goal, never the author's reasoning - then show the findings as a short, simple numbered list with severity, file:line, the problem in plain words, why it matters, and the fix. Also turns an existing review (pasted text, /code-review output, or a PR's review) into that list. Use when asked for a fresh review, an unbiased review, "review my changes", "review PR 123", or "summarise the review".
---

# Code Change Review + Summary

Get a review that is not anchored on the author's reasoning, then show it so it is understood at a glance.

## 1. Review or summarise only

- The user pasted a review, ran `/code-review`, or asks to summarise a PR's review: skip to step 4 with that text.
- `.devpilot/<branch>/review.md` exists for the current head commit and the user only wants the summary: skip to step 4.
- Otherwise: review first (steps 2–3).

## 2. Find the scope

- Argument is a PR number or URL: review that PR (`gh pr view`, `gh pr diff`).
- Otherwise: the current branch against its merge base with the target branch (from the PR, else `main` or `master`), plus staged and unstaged changes.

Record the base, the head commit, and whether uncommitted work is included.

## 3. Fresh review

Start a fresh reviewer that has none of this conversation: in Claude Code, the Agent tool (general-purpose subagent); in Codex, a spawned sub-agent. If neither is available, tell the user to run this skill in a new session, and stop. Give it a brief that contains only:

- The repository path, the base, the head, and how to get the diff.
- The goal of the change: from `.devpilot/<branch>/task.md`, the PR description, or the commit messages.
- `.devpilot/<branch>/test-scenarios.md`, if it exists, as the expected behaviour.
- The instructions below.

Do not include your own view of the code, earlier findings, or what you think is wrong.

Reviewer instructions:

> Review this change for real defects: correctness, edge cases, compatibility with callers, auth and data scoping, async and state races, error handling, security, and missing tests for required behaviour. Read the surrounding code, callers, and tests, not just the diff. Run the project's relevant lint, type, and test commands. Report only problems the change introduces or exposes, each with a concrete trigger and consequence. Do not report style issues that tooling enforces, or speculation. For each finding give: severity (Blocker / Required / Suggested), file:line, the trigger, what goes wrong, and the smallest fix. Also list the checks you ran and their results. Do not edit any files.

Spot-check each finding against the code. Drop any that do not hold up, and say that you dropped them. Save the full report to `.devpilot/<branch>/review.md`, with the reviewed commit at the top.

## 4. Short summary

One table, one row per issue, most severe first:

| # | Sev | Type | Where | Issue | Impact | Proposed fix |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 🔴 | Bug | `auth.ts:42` | Expired token is not checked | Logged-out users get a 500 | Check expiry before use and return 401 |
| 2 | 🟡 | Gap | `api.ts:88` | No retry on a network failure | Upload fails on a flaky connection | Wrap the call in retry(3) |
| 3 | ⚪ | Nit | `utils.ts:12` | Unused import | — | Remove it |

- Sev: 🔴 must fix (Blocker/Required), 🟡 should fix (Suggested with real impact), ⚪ nit.
- Type is one of Bug, Gap, Security, Untested, Nit.
- Issue includes the trigger. Each cell is a short, plain phrase, under about 12 words, with no line breaks. Merge duplicates.
- The proposed fix names what to change and where.
- Number every row, so the user can say "fix 2 and 4".

End with one line: `🔴 n · 🟡 n · ⚪ n — checks: lint ✅ tests ✅ types ❌`, then the next step (usually `devpilot-change-review-fix`).

Save the summary to `.devpilot/<branch>/review-short.md`.
