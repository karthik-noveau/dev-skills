---
name: devpilot-pr-comments-fix
argument-hint: "[comment numbers or all]"
description: Fix the open review comments on the current PR - all of them, or the numbers the user picks - test each fix, commit locally, and draft a short reply per comment; push and post replies only after the user approves. Use when asked to "fix the PR comments", "fix comments 1 and 2", or after /devpilot-pr-comments-summary.
---

# Fix Comments

Fix what reviewers asked for, and prepare a clear reply for each comment.

## Input

`.dev-flow/<branch>/pr-comments.md`; if it is missing, run **devpilot-pr-comments-summary** first. With no argument, take every item under "To do". Accept "1,3" or "all".

## Fix

For each selected comment:

1. Read the code and the full thread.
2. Make the change the reviewer asked for. If the request is wrong or conflicts with the task, do not change the code. Draft a reply that explains why, and mark the comment 💬.
3. Add or update a test when behaviour changes.

Run the project's lint, type, and test scripts. Commit locally, for example `fix: address PR review comments`.

## Draft replies

Write one short reply per comment, such as "Fixed in `<sha>`: added a lock so the scan cannot run twice." Keep it to one or two sentences, and do not use `@mentions` unless they are needed.

## Record and ask

Save `.dev-flow/<branch>/comment-fixes.md` with the `base..head` range and this table:

| # | Reviewer | File:line | Comment (short) | Status | Change | Draft reply |
| --- | --- | --- | --- | --- | --- | --- |

Show the table. Suggest `/devpilot-pr-verify-comments`, then ask: **"Push and post these replies?"** Only after a yes:

- `git push`
- Reply in each thread: `gh api repos/<O>/<R>/pulls/<N>/comments/<databaseId>/replies -f body='…'`
- Resolve a thread only if the user asked for that.

Never merge the PR.
