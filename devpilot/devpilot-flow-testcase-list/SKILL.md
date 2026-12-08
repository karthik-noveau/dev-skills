---
name: devpilot-flow-testcase-list
argument-hint: "[task, file or PR]"
description: List test cases for the happy path, edge cases, and error cases of a task, flow, or diff, as a table with expected results. Use for "test cases", "edge cases", or "what should I test".
---

# Test Scenarios

Produce a test scenario list that covers everything that can happen in the flow, with nothing padded.

## Input

Use the first that exists: the argument (task, file, PR number, or diff); `.devpilot/<branch>/flow-data.js` (every decision lane and every `fail` entry needs a scenario) or `flow.md`; `task.md`; the current diff. Read the code involved: validation, branches, error handling, and data constraints. Each branch and each guard needs at least one scenario.

## Cover each category that applies

| Category | Check for |
| --- | --- |
| Happy path | The main success flow, plus each valid variant |
| Input edges | Empty, null or missing, whitespace, max length or size, min/max numbers, zero, negative, special characters, unicode, wrong type |
| Collections | Empty list, one item, many items, page boundaries, duplicates |
| Permissions | Unauthenticated, wrong role, another user's resource |
| State | Item not found, already deleted, already done (idempotency), stale data |
| Concurrency | Double submit, two users editing, out-of-order responses |
| Failure | Network or timeout, downstream 5xx, partial failure, retry behaviour |
| UI | Loading, empty, error, and success states; keyboard and mobile when UI changes |
| Compatibility | Old data shape, existing callers, migrations |

Skip a category that cannot happen in this flow. Do not invent scenarios for it.

## Output

Save to `.devpilot/<branch>/test-scenarios.md`, and show it:

| # | Category | Scenario | Input / setup | Expected result | Priority | Auto? |
| --- | --- | --- | --- | --- | --- | --- |

- Priority: 🔴 must, 🟡 should, ⚪ nice to have.
- Auto?: ✅ can be an automated test, or 👁 manual check.
- Keep each cell short, with one scenario per row.

End with one line: total count by priority, and any scenario that needs a product decision.
