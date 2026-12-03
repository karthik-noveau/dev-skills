# Dev Flow

Small skills that each do one step of the task → PR workflow. Run any of them on its own, in any order, or run all of them with `/dev-task-workflow`.

| Command | Step | Input when no argument is given |
| --- | --- | --- |
| `/dev-task-workflow <task>` | Runs every step below in order, pausing at two approval points | — |
| `/dev-flow-diagram` | Interactive flow diagram page of the complete flow | Task text, ticket, or the current diff |
| `/dev-test-scenarios` | Test cases covering happy, edge, and error paths | Saved flow, else the task or diff |
| `/dev-review` | Code review by a fresh agent that sees only the code | Current branch vs. its base, plus uncommitted work |
| `/dev-review-short` | Any review as a short 🔴 🟡 ⚪ list | Saved review, else runs `/dev-review` |
| `/dev-fix-review` | Fixes the review findings and re-runs checks | Saved review |
| `/dev-verify-fixes` | Fresh agent checks that every fix is correct and nothing new broke | Saved review + fix diff |
| `/dev-pr-comments` | PR comments as a short "means / do" list | The current branch's PR |
| `/dev-fix-comments` | Fixes PR comments and drafts a reply for each | Saved PR comments |
| `/dev-verify-comments` | Fresh agent checks that each fix answers its comment | Saved comment fixes |
| `/dev-explain <question>` | How a flow works in the codebase: the same diagram page, files, steps | — |

## Shared state

Each step saves its result in the target repository under `.dev-flow/<branch>/`, so a later step can pick it up in any session:

```text
.dev-flow/<branch>/
├── task.md              # the task text
├── flow-data.js         # /dev-flow-diagram  (source data)
├── flow.html            # /dev-flow-diagram  (the page to open)
├── flow.md              # /dev-flow-diagram  (text version)
├── test-scenarios.md    # /dev-test-scenarios
├── review.md            # /dev-review  (full)
├── review-short.md      # /dev-review-short
├── fixes.md             # /dev-fix-review
├── verify-fixes.md      # /dev-verify-fixes
├── pr-comments.md       # /dev-pr-comments
├── comment-fixes.md     # /dev-fix-comments
└── verify-comments.md   # /dev-verify-comments
```

A step that finds no saved input works from the code, branch, or PR directly. The first step to create the folder adds `.dev-flow/` to `.git/info/exclude`, so it is never committed and the repository's `.gitignore` is untouched.

## The flow diagram page

`/dev-flow-diagram` and `/dev-explain` draw the same interactive page: phases, step boxes coloured by layer, decision diamonds, parallel lanes, loops, a detail sheet for every step, search, and Q&A. The page lives in `dev-flow-diagram/`:

- `template.html` is the fixed page.
- `render.mjs` checks a data file and renders it: `node render.mjs flow-data.js flow.html`.
- `example-data.js` is a full example that draws this workflow.

## Rules every step follows

- **Fresh session** means a new subagent given only the diff, files, and goal: never the author's reasoning or conclusions.
- Short output: one line per item, with a file:line, plain words, and the fix.
- Never merge a PR. Push, open a PR, or post PR replies only after the user says so.
- Do not commit `.dev-flow/`.

## Install

Link each skill into the personal skills folder:

```bash
for d in dev-flow/*/; do ln -sfn "$PWD/${d%/}" ~/.claude/skills/"$(basename "$d")"; done
```
