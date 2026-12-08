# Devpilot

Small skills that each do one step of the task → PR workflow. Run any of them on its own, in any order, or run all of them with `/devpilot-flow-suite`.

| Command | Step | Input when no argument is given |
| --- | --- | --- |
| `/devpilot-flow-suite [--quick] <task>` | Runs every step below in order, pausing at two approval points; `--quick` skips the diagram and test-case steps for small fixes | — |
| `/devpilot-flow-explain-diagram [simple\|detailed]` | Interactive flow diagram page: simple (main steps at a glance) or detailed (every branch, step details, Q&A; the default) | Task text, ticket, or the current diff |
| `/devpilot-flow-explain-simple <question>` | How a flow works, very short and simple: what it does, the steps, key files, where to change it; no diagram | — |
| `/devpilot-flow-review-gaps <flow>` | Fresh-agent review of one whole flow (not a diff) for bugs and gaps, as a short numbered list | Saved flow, else asks which flow |
| `/devpilot-flow-testcase-list` | Test cases covering happy, edge, and error paths | Saved flow, else the task or diff |
| `/devpilot-flow-mock-test [--serve] <flow>` | Mocks every outside service of one flow and tests it end to end, one test per scenario; `--serve` runs the app on the mocks | Saved flow and test cases |
| `/devpilot-change-review-summary` | Fresh-agent code review, shown as a short numbered 🔴 🟡 ⚪ list (also summarises a pasted or PR review) | Current branch vs. its base, plus uncommitted work |
| `/devpilot-change-review-fix` | Fixes the review findings and re-runs checks | Saved review |
| `/devpilot-change-verify-fixes` | Fresh agent checks that every fix is correct and nothing new broke | Saved review + fix diff |
| `/devpilot-pr-comments-summary` | PR comments as a short "means / do" list | The current branch's PR |
| `/devpilot-pr-comments-fix` | Fixes PR comments and drafts a reply for each | Saved PR comments |
| `/devpilot-pr-verify-comments` | Fresh agent checks that each fix answers its comment | Saved comment fixes |

## Shared state

Each step saves its result in the target repository under `.devpilot/<branch>/`, so a later step can pick it up in any session:

```text
.devpilot/<branch>/
├── task.md              # the task text
├── flow-data.js         # /devpilot-flow-explain-diagram  (source data)
├── flow.html            # /devpilot-flow-explain-diagram  (the page to open)
├── flow.md              # /devpilot-flow-explain-diagram  (text version)
├── flow-simple-data.js  # /devpilot-flow-explain-diagram simple  (source data)
├── flow-simple.html     # /devpilot-flow-explain-diagram simple  (the page to open)
├── test-scenarios.md    # /devpilot-flow-testcase-list
├── flow-review.md       # /devpilot-flow-review-gaps
├── mock-test.md         # /devpilot-flow-mock-test
├── review.md            # /devpilot-change-review-summary  (full)
├── review-short.md      # /devpilot-change-review-summary
├── fixes.md             # /devpilot-change-review-fix
├── verify-fixes.md      # /devpilot-change-verify-fixes
├── pr-comments.md       # /devpilot-pr-comments-summary
├── comment-fixes.md     # /devpilot-pr-comments-fix
└── verify-comments.md   # /devpilot-pr-verify-comments
```

A step that finds no saved input works from the code, branch, or PR directly. The first step to create the folder adds `.devpilot/` to `.git/info/exclude`, so it is never committed and the repository's `.gitignore` is untouched.

## The flow diagram page

`/devpilot-flow-explain-diagram` draws the interactive page: phases, step boxes coloured by layer, decision diamonds, parallel lanes, loops, a detail sheet for every step, search, and Q&A. The page lives in `devpilot-flow-explain-diagram/`:

- `template.html` is the fixed page.
- `render.mjs` checks a data file and renders it: `node render.mjs flow-data.js flow.html`.
- `example-data.js` is a full detailed example that draws this workflow.
- `example-simple-data.js` draws the same workflow in simple mode.
- Live example of a finished page: https://devpilot-explain-flow-diagram.netlify.app

## Rules every step follows

- **Fresh session** means a new subagent given only the diff, files, and goal: never the author's reasoning or conclusions.
- Short output: one line per item, with a file:line, plain words, and the fix.
- Low token use: steps hand each other `.devpilot/` files, not pasted code; checks run only on what changed and show only failures; verify agents read only the fix diff and use a cheaper model where the CLI allows.
- Never merge a PR. Push, open a PR, or post PR replies only after the user says so.
- Do not commit `.devpilot/`.

## Install

The skills work in Claude Code and Codex. Link each one into the skills folder of the CLI you use (run from this repo's root):

```bash
# Claude Code (or your Claude profile's skills folder, if you use one)
for d in devpilot/devpilot-*/; do ln -sfn "$PWD/${d%/}" ~/.claude/skills/"$(basename "$d")"; done

# Codex
for d in devpilot/devpilot-*/; do ln -sfn "$PWD/${d%/}" ~/.codex/skills/"$(basename "$d")"; done
```

Start a new session after linking so the CLI loads them.

| | Claude Code | Codex |
| --- | --- | --- |
| Run a skill | `/devpilot-flow-suite add login` | `$devpilot-flow-suite add login` |
| Hint in the menu | `argument-hint` in `SKILL.md` | `agents/openai.yaml` |
| Fresh reviewer (review and verify steps) | Agent tool subagent | spawned sub-agent |
