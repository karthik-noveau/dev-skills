---
name: dev-explain
description: Explain how a specific flow or part of a codebase works - "how does login work", "where is X handled", "walk me through the scan flow" - with a Mermaid diagram, the key files, a numbered step-by-step walk-through with file:line links, and gotchas. Use for codebase explanations, onboarding, or understanding code before changing it.
---

# Explain Flow

Explain one flow in a codebase so that someone new can follow it and change it safely.

## 1. Pin the question

Take the flow from the argument, such as "login", "PR #352", or a file path. If there is no argument, explain the overall architecture at a high level. Ask only when the question could mean two very different flows.

## 2. Trace the real code

Find the entry point (route, page, command, job, or event handler), then follow the calls through each layer to storage or an external service, and back to the response or UI. Read the code rather than guessing from names. For a large search, use an Explore agent and keep only its conclusions.

## 3. Output

1. **In one line:** what the flow does.
2. **Diagram:** a Mermaid `sequenceDiagram` for request/response flows, or a `flowchart` for branching logic. Use real module and function names, and keep it under about 20 nodes.
3. **Key files:**

   | File | Role |
   | --- | --- |

4. **Step by step:** 5–12 numbered steps. Each step is one plain sentence plus a `file:line` link.
5. **Data:** the main shapes or tables that pass through the flow, when they matter.
6. **Gotchas:** the non-obvious parts, such as hidden side effects, caching, feature flags, retries, or places that break easily.
7. **To change X, start at:** 1–3 pointers for common changes.

Use simple language. Do not paste large code blocks; link to the line instead. Save the result to `docs/flows/<flow>.md` only when the user asks for a saved copy.
