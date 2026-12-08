---
name: devpilot-pr-comments-summary
argument-hint: "[PR number]"
description: Summarise a GitHub PR's review comments in short, simple language - one line per open comment with who asked, what it means, and what to do - grouped into To do, Discuss, and Done. Use when asked to "explain the PR comments simply", "what do reviewers want", "short PR comments", or before fixing review comments. Accepts a PR number; defaults to the current branch's PR.
---

# PR Comments Short

Make every reviewer comment easy to understand and act on.

## 1. Fetch

Resolve the PR from the argument, else `gh pr list --head "$(git branch --show-current)" --state all`.

Fetch review threads with GraphQL, because only threads carry `isResolved`:

```bash
gh api graphql -f query='query { repository(owner:"<OWNER>", name:"<REPO>") { pullRequest(number:<N>) {
  reviewThreads(first:100){ nodes { id isResolved isOutdated path line
    comments(first:30){ nodes { id databaseId author{login} body createdAt } } } } } } }'
```

Also fetch top-level review bodies (`gh api repos/<O>/<R>/pulls/<N>/reviews`) and issue comments (`.../issues/<N>/comments`). Skip bot noise such as CI status and coverage, unless it reports a real problem.

## 2. Understand

For each thread, read the code it points at. Decide what the reviewer actually wants, and whether the current code already does it.

## 3. Output

One table, one row per open comment, grouped by status (To do, then Discuss, then Done) and most severe first within each:

| # | Status | Sev | Reviewer | Where | Comment means | Proposed fix / reply |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 📝 To do | 🔴 | alice | `scan.ts:42` | The scan can run twice at once | Add a lock, or skip when a scan is running |
| 2 | 📝 To do | 🟡 | bob | `api.ts:10` | The name is unclear | Rename to fetchScanStatus |
| 3 | 💬 Discuss | — | alice | `db.ts:5` | Asks whether we need a migration | Reply: no, the field is optional |
| 4 | ✅ Done | — | bob | `ui.tsx:30` | Fixed in a1b2c3, not resolved yet | Reply and resolve |

- Write reviewer names without `@` in the table, so nobody is notified by accident when it is pasted.
- Sev: 🔴 bug, security, or data issue · 🟡 should change · ⚪ nit or style.
- Each cell is a short, plain phrase with no line breaks. Do not copy the reviewer's paragraph.
- Leave out threads that are resolved and already answered.

End with one line of counts, then suggest `devpilot-pr-comments-fix`.

Save to `.devpilot/<branch>/pr-comments.md`, including each thread `id` and comment `databaseId` (needed to reply later).
