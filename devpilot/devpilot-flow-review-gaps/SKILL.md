---
name: devpilot-flow-review-gaps
argument-hint: "[flow to review]"
description: Review one specific flow end to end in a fresh session - a new subagent traces the real code from entry point to end state and finds bugs and gaps - missing error handling, unhandled branches, races, missing checks, dead ends, and behaviour that does not match the intent - then shows them as a short numbered list. Works on existing code, not only a diff. Use when asked to "review the login flow", "find gaps in the scan flow", "check this flow for bugs", or "what is missing in X".
---

# Flow Review: Gaps and Bugs

Review one flow as it runs today, from where it starts to where it ends, and find what is broken or missing. This is not a diff review: it covers all the code the flow passes through.

## 1. Pick the flow

Take the flow from the argument: a feature name ("checkout", "the code scan"), an entry point (a route, button, command, or job), a file, or a ticket. With no argument, use the flow in `.devpilot/<branch>/flow.md` if it exists; else ask which flow to review. Ask only if the name could mean two very different flows.

Find the expected behaviour, in this order: the argument, `.devpilot/<branch>/task.md`, `flow.md`, `test-scenarios.md`, the docs, then the tests.

## 2. Fresh review

Start a fresh reviewer that has none of this conversation: in Claude Code, the Agent tool (general-purpose subagent); in Codex, a spawned sub-agent. If neither is available, tell the user to run this skill in a new session, and stop. Give it only:

- The repository path and the flow's name and entry point.
- The expected behaviour you found in step 1, with its source.
- The instructions below.

Do not include your own view of the code or what you think is wrong.

Reviewer instructions:

> Trace this flow in the real code from its entry point to every end state: success, each error, and each early exit. Follow every call across layers (UI, API, services, jobs, data, external calls). Read the code; never guess from names.
>
> Find:
> - **Bugs**: wrong logic, wrong conditions, off-by-one, wrong data saved or returned, races and double submits, stale state after refresh or retry, leaks.
> - **Gaps**: a branch nobody handles, a missing check (input, permission, ownership, limits), an error swallowed or shown as success, a timeout or retry missing, a partial failure that leaves bad data, a dead end the user cannot leave, a state the UI does not show.
> - **Mismatch**: behaviour that differs from the expected behaviour you were given.
> - **Untested**: an important path with no test.
>
> Report only problems you can point to in the code, each with a concrete trigger and what the user or system sees. No style notes, no speculation. For each finding give: severity (Blocker / Required / Suggested), type (bug / gap / mismatch / untested), file:line, the trigger, what goes wrong, and the smallest fix. Also give the traced path as a short numbered list of steps with file:line. Do not edit any files.

Spot-check each finding against the code. Drop any that do not hold up, and say that you dropped them. Save the full report to `.devpilot/<branch>/flow-review.md`, with the flow name and the commit at the top (create the folder and add `.devpilot/` to `.git/info/exclude` when missing).

## 3. Short summary

First the traced path in one line: `entry → step → step → end` (3–8 hops).

Then one numbered block per issue, most severe first:

```
1. 🔴 Bug · api/pay.ts:42
   Issue:        A second click sends a second charge.
   When:         The user double-clicks Pay on a slow network.
   Impact:       The customer pays twice.
   Proposed fix: Disable the button while paying and send an idempotency key.

2. 🟡 Gap · jobs/sync.ts:88
   Issue:        A timeout from the bank is not handled.
   When:         The bank does not answer within 30 s.
   Impact:       The order stays "pending" forever.
   Proposed fix: Mark the order failed after 30 s and show a Retry button.

3. ⚪ Untested · pay.test.ts
   Issue:        No test for a declined card.
   Proposed fix: Add a test that a declined card shows the error and saves nothing.
```

- 🔴 must fix (Blocker/Required), 🟡 should fix, ⚪ nit or missing test.
- Type is one of Bug, Gap, Mismatch, Untested.
- Each field is one short, plain sentence. `When` and `Impact` may be left out for ⚪ items.
- The proposed fix names what to change and where, not just "handle it".
- Number every block, so the user can say "fix 1 and 3".

End with `🔴 n · 🟡 n · ⚪ n`, then the next step: `devpilot-change-review-fix` to fix them, or `devpilot-flow-explain-diagram` to draw the flow.
