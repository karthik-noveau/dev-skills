---
name: devpilot-flow-explain-simple
argument-hint: "[what to explain]"
description: Explain how a flow or part of the code works in a short, plain answer with file:line steps and where to change it; no diagram. Use for "how does X work" or "where is X handled".
---

# Code Explain

Answer "how does this work?" so a person understands it in under a minute.

## 1. Find the flow

Take the flow from the argument ("login", "the scan", a file, a PR number). With no argument, explain the app's main flow. Ask only when the question could mean two very different things.

## 2. Read the real code

Start where the flow begins (a button, route, command, or job) and follow the calls to where it ends (saved data, an external service, or the reply). Read the code; never guess from names. Search for the entry point first (grep for the route, button text, or command) and read only the functions on the path, not whole files. For a big search, use a search subagent if your CLI has one, and keep only its conclusion.

## 3. Answer in this shape

**In short:** one or two sentences: what the flow does and why it exists.

**How it works:**

1. One short sentence per step, in the order it runs, with its `file:line`.
2. 3–7 steps. Merge small hops into one step; skip plumbing that does not change the outcome.
3. Where the flow branches, say it in the step: "if X, it does Y; otherwise Z".

**Key files:** 2–5 lines, `file` — what it holds, in a few words.

**Change it at:** 1–3 `file:line` pointers for the most likely changes.

## Rules

- Whole answer about 10–20 lines.
- Plain words. Name things as a person sees them first (the "Generate" button), then the code name if useful.
- No diagram and no code blocks; link to the line instead.
- Describe what the code does today, not what it was meant to do. If unsure, read more instead of guessing.
