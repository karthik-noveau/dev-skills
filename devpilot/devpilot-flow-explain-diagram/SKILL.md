---
name: devpilot-flow-explain-diagram
argument-hint: "[simple|detailed] [flow, task or PR]"
description: Draw the flow of a task, ticket, or existing change as an interactive flow diagram page, in two variants - simple (the main steps and decisions at a glance) or detailed (the default - phases, step boxes coloured by layer, decision diamonds, parallel lanes, loops, a detail sheet per step, search, and Q&A - rendered from a data file with this skill's template. Use when asked for a flow diagram, "draw the flow", "show the complete flow", "a simple flow diagram", or before building a feature.
---

# Flow Diagram

Draw the complete flow of a task as one interactive page: every step, every decision and its branches, the parallel work, the loops, and the ways each step fails. The page format is fixed. You write only the data.

Live example of a finished page: https://devpilot-explain-flow-diagram.netlify.app

This skill's folder holds:

| File | Use |
| --- | --- |
| `template.html` | The page: layout, styles, theme, zoom, detail sheet, search, Q&A. Never edit it per diagram. |
| `render.mjs` | Checks a data file and writes the page: `node render.mjs <flow-data.js> <out.html>` |
| `example-data.js` | A complete **detailed** example (the dev task workflow). Read it before writing detailed data. |
| `example-simple-data.js` | The same workflow as a **simple** example. Read it before writing simple data. |

## 0. Pick the variant

The first word of the argument picks it: `simple` or `detailed`. With neither, use **detailed**, unless the user asked for something quick, short, or high-level.

| | Simple | Detailed |
| --- | --- | --- |
| For | Seeing the main steps in under a minute | Building, reviewing, or onboarding |
| Phases | 2–4 | 3–7 |
| Steps | 5–12 boxes, one per big step | One box per meaningful hop |
| Layers | 2–4 | 3–8 |
| Decisions | Only the ones that change the outcome | Every branch, including each error path |
| Parallel lanes | Only when the work truly runs at once | Wherever it happens |
| Per step | `t`, `s`, and 0–2 one-line `steps` | `run`, `io`, `tech`, `steps` with code and cases, `fail` |
| Q&A | None (`TOPICS = {}`, `QA = []`; the page hides the section) | 3–8 entries |
| Files | `flow-simple-data.js`, `flow-simple.html` | `flow-data.js`, `flow.html`, `flow.md` |

Everything below applies to both. Where a rule says "every", simple mode applies it only to the steps it draws.

## 1. Input

Use the first that exists:

1. The argument: task text, ticket link, file, PR number, or a part of the codebase.
2. `.devpilot/<branch>/task.md`.
3. The current branch's diff against its base.

Read the real code the flow passes through: entry points, routes, services, data layer, and external calls. Name real modules, endpoints, and commands. Do not guess from file names.

## 2. Plan the diagram

The counts below are for detailed mode. Simple mode uses the counts in the table in step 0.

- **Phases (`PHASES`, `mk`)**: 3–7 stages in time order, lettered A, B, C… such as Setup, Trigger, Process, Decide, Ship, After.
- **Layers (`LAYER_DEF`)**: where each step runs, such as Browser, Server, Worker, Database, External API, You. Use 3–8 layers, each with a `[light, dark]` colour from the palette below.
- **Steps (`N`)**: one box per meaningful hop. Give each an id that starts with its phase letter (A1, A2, B1…). Decisions get a letter-only id or a `D` suffix (BD, V).
- **Shape**: use `par` where work runs at once or there are several entry points; `dec` where the flow branches; `tm(…, "loop")` for a loop back; `tm(…, "stop")` and `tm(…, "ok")` for end states.
- **Every branch** (detailed): each decision lane ends in a step, a terminal, or a join. Include the error paths: invalid input, no permission, not found, timeout, partial failure, and retry limits.

Palette (light, dark):

```text
blue    #2766d1 #7eaaf6     violet #6847c2 #b39cf2     teal  #0b8170 #4fcdb8     orange #b45f0d #f0a35a
purple  #9c37a6 #dd94ee     green  #3b7a26 #91cf76     pink  #b62f6c #f08dbb     slate  #4a5d76 #9db0c8
```

## 3. Data format

Write plain JavaScript that defines these with `const`. The helpers `nd`, `dec`, `par`, `lane`, `tm`, and `mk` are already available.

```js
const META = { title, kicker, intro, keys: [[badgeKey, "what it means"]], footer };
const LAYER_DEF = { key: { name: "Server · Cloud Run", short: "Server", color: ["#6847c2", "#b39cf2"] } };
const BADGE = { pr: ["pr", "PR #123"], wip: ["wip", "Uncommitted"], plan: ["plan", "Planned"] }; // classes: pr | wip | plan
const N = {
  B1: { n: "B1", l: "server", t: "Title", s: "One line", b: "pr",            // b optional
        run: "Where and how it runs", io: ["What comes in", "What goes out"],
        tech: ["Express 4", "zod"],
        steps: [{ t: "Step", d: "Plain sentence", code: "optional snippet", par: [["case", "what happens"]] }],
        fail: ["How it goes wrong, and what the person sees"] },             // optional
};
const PHASES = [["start", "A", "Start"]];                                     // ids match mk() in FLOW, same order
const FLOW = [
  mk("start", "A", "Phase title", "One-line summary"),
  nd("A1"),
  par("in parallel · two checks", [lane("", "", [nd("A2")]), lane("", "", [nd("A3")])]),
  dec("AD", [lane("✓ Pass", "yes", []), lane("✕ Fail", "no", [tm("↺ Retry", "loop", "back to A1")], true)]),
  tm("Done", "ok"),
];
const TOPICS = { flow: "End to end" };
const QA = [{ topic: "flow", steps: ["A1", "AD"], q: "Question?", a: "<p>Answer.</p>", why: "Optional trade-off." }];
```

Rules:

- `lane(label, kind, items, end)`: `kind` is `""`, `"lane"` (layer-coloured), `"yes"`, `"no"`, or `"warn"`. Set `end` to `true` when the lane stops and does not rejoin.
- `tm(text, kind, sub)`: `kind` is `""`, `"ok"`, `"stop"`, `"loop"`, or `"go"`.
- `dec(id, lanes, join)` and `par(label, lanes, join)`: set `join` to `false` when none of the lanes come back together.
- Draw each step once. Use `tm(…, "loop", "back to X")` to point back instead of drawing a step again.
- Keep `t` to 2–5 words and `s` to one short line. Put detail in `steps`, `io`, and `fail`.
- Detailed: add 3–8 Q&A entries with the questions a reviewer or new teammate would ask. Each answer links to its steps. Simple: leave `TOPICS` and `QA` empty.

## 4. Render and check

`SKILL_DIR` is the folder this SKILL.md was loaded from (Claude Code and Codex each read skills from their own skills folder).

```bash
D=.devpilot/<branch>        # create it and add .devpilot/ to .git/info/exclude when missing
node "$SKILL_DIR/render.mjs" $D/flow-data.js $D/flow.html                 # detailed
node "$SKILL_DIR/render.mjs" $D/flow-simple-data.js $D/flow-simple.html   # simple
```

Fix every `✕` error and re-run until it prints `✓`. Read each `!` warning; a step that is never drawn is usually a mistake. Then open the page with `open` (`flow.html` or `flow-simple.html`). When browser tools are available, take a screenshot and check that there are no console errors.

When the user names a different place, such as `docs/flows/<name>.html`, write the data and page there instead.

## 5. Output

Save these files in `.devpilot/<branch>/` (simple mode: `flow-simple-data.js` and `flow-simple.html`; write `flow.md` too only when it does not exist yet):

| File | Contents |
| --- | --- |
| `flow-data.js` | The source data. Edit this and re-render; never edit the HTML. |
| `flow.html` | The rendered page. |
| `flow.md` | Text for other skills and PR descriptions: title, a one-line summary, the phases with their numbered steps (id, title, one line), every decision with its branches, and the open questions. |

Tell the user the path of the page. Show the phase and step list from `flow.md`, and only the open questions that change the flow.
