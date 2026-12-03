---
name: dev-review
description: Review code changes in a fresh session - a new subagent that sees only the diff, the code, and the goal, never the author's reasoning - and report evidenced bugs with severity. Use when asked for a fresh review, an unbiased review, "review my changes in a new session", or "review PR <n>".
---

# Fresh Review

Get a review that is not anchored on the author's reasoning: a new subagent reads the change cold.

## 1. Find the scope

- Argument is a PR number or URL: review that PR (`gh pr view`, `gh pr diff`).
- Otherwise: the current branch against its merge base with the target branch (from the PR, else `main` or `master`), plus staged and unstaged changes.

Record the base, the head commit, and whether uncommitted work is included.

## 2. Spawn the reviewer

Use the Agent tool (general-purpose) with a brief that contains only:

- The repository path, the base, the head, and how to get the diff.
- The goal of the change: from `.dev-flow/<branch>/task.md`, the PR description, or the commit messages.
- `.dev-flow/<branch>/test-scenarios.md`, if it exists, as the expected behaviour.
- The instructions below.

Do not include your own view of the code, earlier findings, or what you think is wrong.

Reviewer instructions:

> Review this change for real defects: correctness, edge cases, compatibility with callers, auth and data scoping, async and state races, error handling, security, and missing tests for required behaviour. Read the surrounding code, callers, and tests, not just the diff. Run the project's relevant lint, type, and test commands. Report only problems the change introduces or exposes, each with a concrete trigger and consequence. Do not report style issues that tooling enforces, or speculation. For each finding give: severity (Blocker / Required / Suggested), file:line, the trigger, what goes wrong, and the smallest fix. Also list the checks you ran and their results. Do not edit any files.

## 3. Check and save

Spot-check each finding against the code. Drop any that do not hold up, and say that you dropped them.

Save the full report to `.dev-flow/<branch>/review.md`, with the reviewed commit at the top. Then run the **dev-review-short** skill to show the result, unless the caller only wants the file.
