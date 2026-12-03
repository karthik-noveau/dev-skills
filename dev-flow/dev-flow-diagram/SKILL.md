---
name: dev-flow-diagram
description: Draw a Mermaid flow diagram of the complete flow for a task, ticket, or existing change - user actions, frontend, API, services, data, and every decision and error branch. Use when asked for a flow diagram, "draw the flow", "show the complete flow", or before building a feature.
---

# Flow Diagram

Show the complete flow of a task in one diagram, including failure paths.

## Input

Use the first that exists:

1. The argument: task text, ticket link, file, or PR number.
2. `.dev-flow/<branch>/task.md`.
3. The current branch's diff against its base.

When the task touches existing code, read the entry points, callers, and data layer it affects, so the diagram shows real components and not guesses.

## Draw

Use a Mermaid `flowchart TD`:

- Start from the trigger (user action, API call, cron, event) and end at every final outcome.
- Show each decision as a diamond with labelled yes/no branches.
- Include the error branches: validation failure, permission denied, not found, timeout or network failure, and partial failure.
- Name real modules, endpoints, and tables where they exist, such as `POST /api/scan` or `ScanService.run`.
- Mark new or changed parts with `:::new` and define `classDef new fill:#e6f4ea,stroke:#2e7d32`.
- Keep it readable. If a diagram passes about 25 nodes, split it into a high-level flow plus one diagram per complex part.

## Output

Save to `.dev-flow/<branch>/flow.md` (create the folder and add `.dev-flow/` to `.git/info/exclude` when missing):

1. Title and a one-line summary.
2. The Mermaid diagram.
3. **Steps:** a numbered list of 5–12 short lines, one per main step.
4. **Open questions:** only the unknowns that change the flow.

Show the diagram and steps to the user.
