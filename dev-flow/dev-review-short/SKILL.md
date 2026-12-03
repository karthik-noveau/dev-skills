---
name: dev-review-short
description: Turn a code review (saved review, pasted text, /code-review output, or a PR's review) into a short, simple list - one line per issue with severity, file:line, the problem in plain words, why it matters, and the fix. Use when asked to "summarise the review", "make the review short", "explain the review simply", or after any review.
---

# Review Short

Make a review easy to understand at a glance.

## Input

Use the first that exists: pasted review text or the last review in this conversation; `.dev-flow/<branch>/review.md`; otherwise run the **dev-review** skill first.

## Format

Group by severity, with the most severe first. Use one line per issue:

```
🔴 path/file.ts:42 — Expired token not checked → API returns 500 for logged-out users → check expiry before use
🟡 path/api.ts:88 — No retry on network failure → upload fails on a flaky connection → wrap in retry(3)
⚪ path/utils.ts:12 — Unused import → remove
```

- 🔴 must fix (Blocker/Required), 🟡 should fix (Suggested with real impact), ⚪ nit.
- Pattern: **location — problem → impact → fix**. Use plain words and no jargon when a simple word works.
- Keep each line under about 25 words. Merge duplicates.
- Number the lines when there are more than 5, so the user can say "fix 2 and 4".

End with one line: `🔴 n · 🟡 n · ⚪ n — checks: lint ✅ tests ✅ types ❌`, then the suggested next step (usually `/dev-fix-review`).

Save to `.dev-flow/<branch>/review-short.md`.
