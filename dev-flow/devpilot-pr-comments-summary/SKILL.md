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

```
📝 To do (n)
1. 🔴 @alice · scan.ts:42 — Means: the scan can run twice at once → Do: add a lock or skip when running
2. 🟡 @bob · api.ts:10 — Means: name is unclear → Do: rename to fetchScanStatus

💬 Discuss (n)
3. @alice · db.ts:5 — Asks whether we need a migration → Reply: no, the field is optional (explain)

✅ Done, not resolved yet (n)
4. @bob · ui.tsx:30 — fixed in a1b2c3 → reply and resolve
```

- 🔴 bug, security, or data issue · 🟡 should change · ⚪ nit or style.
- Keep each line short and in plain words. Do not copy the reviewer's paragraph.
- Leave out threads that are resolved and already answered.

End with one line of counts, then suggest `/devpilot-pr-comments-fix`.

Save to `.dev-flow/<branch>/pr-comments.md`, including each thread `id` and comment `databaseId` (needed to reply later).
