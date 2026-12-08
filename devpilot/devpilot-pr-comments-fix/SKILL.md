---
name: devpilot-pr-comments-fix
argument-hint: "[comment numbers or all]"
description: Fix PR review comments (all, or the numbers picked), commit locally, and draft a reply per comment; push and post only after approval. Use for "fix the PR comments" or after devpilot-pr-comments-summary.
---

# Fix Comments

Fix what reviewers asked for, and prepare a clear reply for each comment.

## Input

`.devpilot/<branch>/pr-comments.md`; if it is missing, run **devpilot-pr-comments-summary** first. With no argument, take every item under "To do". Accept "1,3" or "all".

## Fix

For each selected comment:

1. Read the code and the full thread.
2. Make the change the reviewer asked for. If the request is wrong or conflicts with the task, do not change the code. Draft a reply that explains why, and mark the comment 💬.
3. Add or update a test when behaviour changes.

Run only the checks that cover the change: lint and types on the changed files, and the tests for the touched modules (the full suite only if the project has no way to narrow it). Show only failures and a pass/fail count, never full logs. Commit locally, for example `fix: address PR review comments`.

## Draft replies

Write one short reply per comment, such as "Fixed in `<sha>`: added a lock so the scan cannot run twice." Keep it to one or two sentences, and do not use `@mentions` unless they are needed.

## Record and ask

Save `.devpilot/<branch>/comment-fixes.md` with the `base..head` range and this table:

| # | Reviewer | File:line | Comment (short) | Status | Change | Draft reply |
| --- | --- | --- | --- | --- | --- | --- |

Show the table. Suggest `devpilot-pr-verify-comments`, then ask: **"Push and post these replies?"** Only after a yes:

- `git push`
- Reply in each thread: `gh api repos/<O>/<R>/pulls/<N>/comments/<databaseId>/replies -f body='…'`
- Resolve a thread only if the user asked for that.

Never merge the PR.
