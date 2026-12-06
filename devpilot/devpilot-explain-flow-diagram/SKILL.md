---
name: devpilot-explain-flow-diagram
argument-hint: "[flow, task or PR]"
description: Draw the complete flow of a task, ticket, or existing change as an interactive flow diagram page - phases, step boxes coloured by layer, decision diamonds, parallel lanes, loops, a detail sheet per step, search, and Q&A - rendered from a data file with this skill's template. Use when asked for a flow diagram, "draw the flow", "show the complete flow", or before building a feature.
---

# Flow Diagram

Draw the complete flow of a task as one interactive page: every step, every decision and its branches, the parallel work, the loops, and the ways each step fails. The page format is fixed. You write only the data.

Live example of a finished page: https://devpilot-explain-flow-diagram.netlify.app

This skill's folder holds:

| File | Use |
| --- | --- |
| `template.html` | The page: layout, styles, theme, zoom, detail sheet, search, Q&A. Never edit it per diagram. |
| `render.mjs` | Checks a data file and writes the page: `node render.mjs <flow-data.js> <out.html>` |
| `example-data.js` | A complete example (the dev task workflow). Read it before writing new data. |

## 1. Input

Use the first that exists:

1. The argument: task text, ticket link, file, PR number, or a part of the codebase.
2. `.devpilot/<branch>/task.md`.
3. The current branch's diff against its base.

Read the real code the flow passes through: entry points, routes, services, data layer, and external calls. Name real modules, endpoints, and commands. Do not guess from file names.

## 2. Plan the diagram

- **Phases (`PHASES`, `mk`)**: 3–7 stages in time order, lettered A, B, C… such as Setup, Trigger, Process, Decide, Ship, After.
- **Layers (`LAYER_DEF`)**: where each step runs, such as Browser, Server, Worker, Database, External API, You. Use 3–8 layers, each with a `[light, dark]` colour from the palette below.
- **Steps (`N`)**: one box per meaningful hop. Give each an id that starts with its phase letter (A1, A2, B1…). Decisions get a letter-only id or a `D` suffix (BD, V).
- **Shape**: use `par` where work runs at once or there are several entry points; `dec` where the flow branches; `tm(…, "loop")` for a loop back; `tm(…, "stop")` and `tm(…, "ok")` for end states.
- **Every branch**: each decision lane ends in a step, a terminal, or a join. Include the error paths: invalid input, no permission, not found, timeout, partial failure, and retry limits.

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
- Add 3–8 Q&A entries with the questions a reviewer or new teammate would ask. Each answer links to its steps.

## 4. Render and check

`SKILL_DIR` is the folder this SKILL.md was loaded from (Claude Code and Codex each read skills from their own skills folder).

```bash
D=.devpilot/<branch>        # create it and add .devpilot/ to .git/info/exclude when missing
node "$SKILL_DIR/render.mjs" $D/flow-data.js $D/flow.html
```

Fix every `✕` error and re-run until it prints `✓`. Read each `!` warning; a step that is never drawn is usually a mistake. Then open the page with `open $D/flow.html`. When browser tools are available, take a screenshot and check that there are no console errors.

When the user names a different place, such as `docs/flows/<name>.html`, write the data and page there instead.

## 5. Output

Save these files in `.devpilot/<branch>/`:

| File | Contents |
| --- | --- |
| `flow-data.js` | The source data. Edit this and re-render; never edit the HTML. |
| `flow.html` | The rendered page. |
| `flow.md` | Text for other skills and PR descriptions: title, a one-line summary, the phases with their numbered steps (id, title, one line), every decision with its branches, and the open questions. |

Tell the user the path of `flow.html`. Show the phase and step list from `flow.md`, and only the open questions that change the flow.
