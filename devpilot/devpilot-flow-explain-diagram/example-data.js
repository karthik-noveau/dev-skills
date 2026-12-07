/* Example flow data: the /devpilot-flow-suite itself.
   Render with:  node render.mjs example-data.js example.html

   Shape of every value is described in SKILL.md ("Data format"). Helpers available here:
   nd(id)                          a step box
   dec(id, [lane…], join=true)     a decision diamond; each lane is one answer
   par(label, [lane…], join=true)  work that forks into side-by-side lanes
   lane(label, kind, [items], end) kind: "" | "lane" | "yes" | "no" | "warn"; end=true stops the lane (no join)
   tm(text, kind, sub)             a terminal pill; kind: "" | "ok" | "stop" | "loop" | "go"
   mk(id, letter, title, sub)      a phase marker; ids must match PHASES */

const META = {
  title: "Dev Task Workflow",
  kicker: "Claude Code · dev- skills · task to reviewed PR",
  intro:
    "Every step a task takes from a one-line request to a reviewed pull request: plan, build, review in a fresh session, fix, verify, open the PR, then handle reviewer comments the same way. Click any box for how it runs.",
  keys: [
    ["plan", "a checkpoint that waits for you"],
    ["wip", "runs in a fresh agent"],
  ],
  footer: "Example data shipped with /devpilot-flow-explain-diagram. Replace it with your own flow.",
};

const LAYER_DEF = {
  you: { name: "You", short: "You", color: ["#b62f6c", "#f08dbb"] },
  claude: { name: "Claude · main session", short: "Claude", color: ["#2766d1", "#7eaaf6"] },
  agent: { name: "Fresh agent", short: "Agent", color: ["#9c37a6", "#dd94ee"] },
  git: { name: "Git · GitHub", short: "Git", color: ["#0b8170", "#4fcdb8"] },
  store: { name: ".devpilot files", short: "Files", color: ["#3b7a26", "#91cf76"] },
};

const BADGE = { pr: ["pr", "Pushes"], wip: ["wip", "Fresh agent"], plan: ["plan", "Waits for you"] };

/* Every step: n, l (layer), t (title), s (one line), b (badge), run, io [in, out], tech, steps [{t, d, code, par}], fail */
const N = {
  /* ---------- A · plan ---------- */
  A1: { n: "A1", l: "you", t: "Give the task", s: "One line, a ticket link, or a spec",
    run: "Your prompt", io: ["An idea or ticket", "task.md in .devpilot/<branch>/"], tech: ["/devpilot-flow-suite"],
    steps: [{ t: "Start the flow", code: "/devpilot-flow-suite add retry to file upload" },
      { t: "Branch first", d: "On the default branch, Claude creates <type>/<slug> before writing anything." }],
    fail: ["No task given: Claude asks for one and does nothing else."] },
  A2: { n: "A2", l: "claude", t: "Draw the flow", s: "This page, for the task",
    run: "/devpilot-flow-explain-diagram", io: ["task.md and the code it touches", "flow-data.js and flow.html"], tech: ["render.mjs", "template.html"],
    steps: [{ t: "Read the real code", d: "Entry points, callers and the data layer the task touches." },
      { t: "Write the data", d: "Steps, phases, decisions and lanes in flow-data.js." },
      { t: "Render and check", code: "node render.mjs flow-data.js flow.html" }],
    fail: ["render.mjs finds a step drawn but not defined: fix the data and render again."] },
  A3: { n: "A3", l: "claude", t: "List test scenarios", s: "Happy, edge and error cases",
    run: "/devpilot-flow-testcase-list", io: ["flow-data.js", "test-scenarios.md"], tech: ["markdown table"],
    steps: [{ t: "One scenario per branch", d: "Every decision and guard in the flow gets at least one row." },
      { t: "Cover each category", par: [["Input", "empty, max, wrong type"], ["Permissions", "wrong role, other user"], ["Failure", "timeout, 5xx, partial"]] }] },
  AD: { n: "AD", l: "you", t: "Approve the plan?", b: "plan",
    run: "Checkpoint in the chat", io: ["Diagram and scenarios", "Your yes, or changes"], tech: [],
    steps: [{ t: "Review both", d: "Change anything now: it is cheapest before code exists." }] },

  /* ---------- B · build ---------- */
  B1: { n: "B1", l: "claude", t: "Implement", s: "Code and tests from the scenarios",
    run: "Main session", io: ["Approved scenarios", "Code and tests"], tech: ["the project's stack"],
    steps: [{ t: "Write the code" }, { t: "Write a test per automatable scenario" }] },
  B2: { n: "B2", l: "claude", t: "Lint", run: "Project script", io: ["Changed files", "No lint errors"], tech: ["eslint"],
    steps: [{ t: "Run the project's lint script" }], fail: ["Lint fails: fix and run again."] },
  B3: { n: "B3", l: "claude", t: "Types", run: "Project script", io: ["Changed files", "No type errors"], tech: ["tsc"],
    steps: [{ t: "Run the project's type check" }], fail: ["A type error: fix and run again."] },
  B4: { n: "B4", l: "claude", t: "Tests", run: "Project script", io: ["Tests", "All green"], tech: ["jest / vitest"],
    steps: [{ t: "Run the project's tests" }], fail: ["A failing test: fix the code, not the test."] },
  B5: { n: "B5", l: "git", t: "Commit locally", s: "Nothing is pushed yet",
    run: "git", io: ["Green checks", "A local commit"], tech: ["git commit"], steps: [{ t: "Commit with a clear message" }] },

  /* ---------- C · review ---------- */
  C1: { n: "C1", l: "agent", t: "Fresh review", s: "Sees only the diff and the goal", b: "wip",
    run: "/devpilot-change-review-summary", io: ["Diff and task.md", "review.md"], tech: ["Agent tool"],
    steps: [{ t: "Brief without opinions", d: "The agent gets the diff, the goal and the scenarios: never the author's reasoning." },
      { t: "Evidence only", d: "Each finding has a trigger, a consequence and a file:line." }] },
  C2: { n: "C2", l: "claude", t: "Make it short", s: "One line per issue",
    run: "/devpilot-change-review-summary", io: ["review.md", "review-short.md"], tech: ["🔴 🟡 ⚪"],
    steps: [{ t: "location — problem → impact → fix", code: "🔴 auth.ts:42 — expiry not checked → 500 → check before use" }] },
  CD: { n: "CD", l: "claude", t: "Any 🔴 or 🟡?", run: "From review-short.md", io: ["Short list", "Fix or move on"], steps: [{ t: "Count the must and should items" }] },
  C3: { n: "C3", l: "claude", t: "Fix the findings", s: "Root cause, with a test each",
    run: "/devpilot-change-review-fix", io: ["review.md", "fixes.md and a commit"], tech: ["git"],
    steps: [{ t: "Confirm, fix, test" }, { t: "Re-run lint, types and tests" }] },
  C4: { n: "C4", l: "agent", t: "Verify the fixes", s: "A new agent, the original findings", b: "wip",
    run: "/devpilot-change-verify-fixes", io: ["Findings and the fix diff", "verify-fixes.md"], tech: ["Agent tool"],
    steps: [{ t: "Judge each finding", par: [["✅", "fixed"], ["⚠️", "partly"], ["❌", "not fixed"], ["🆕", "new bug"]] }] },
  CV: { n: "CV", l: "agent", t: "All ✅?", run: "verify-fixes.md", io: ["Verdicts", "Ready or loop"], steps: [{ t: "Read the verdicts" }] },
  C5: { n: "C5", l: "claude", t: "Report open items", s: "After 2 loops, stop and say what is left",
    run: "Main session", io: ["Open items", "A list for you"], steps: [{ t: "List what is still open and why" }] },

  /* ---------- D · PR ---------- */
  DD: { n: "DD", l: "you", t: "Push and open the PR?", b: "plan",
    run: "Checkpoint in the chat", io: ["Summary and checks", "Your yes or no"], steps: [{ t: "Read the summary first" }] },
  D1: { n: "D1", l: "git", t: "Push and open the PR", b: "pr",
    run: "gh", io: ["Branch", "An open PR"], tech: ["git push", "gh pr create"],
    steps: [{ t: "Description from the plan", d: "Built from task.md, the flow and the scenarios." }],
    fail: ["Never merged by Claude: only the lead merges."] },

  /* ---------- E · comments ---------- */
  E1: { n: "E1", l: "claude", t: "Explain the comments", s: "What each reviewer means, and what to do",
    run: "/devpilot-pr-comments-summary", io: ["PR threads", "pr-comments.md"], tech: ["gh api graphql"],
    steps: [{ t: "Sort into groups", par: [["To do", "change the code"], ["Discuss", "reply with a reason"], ["Done", "reply and resolve"]] }] },
  E2: { n: "E2", l: "claude", t: "Fix the comments", s: "And draft one reply each",
    run: "/devpilot-pr-comments-fix", io: ["pr-comments.md", "comment-fixes.md and a commit"], steps: [{ t: "Fix, test, commit locally" }, { t: "Draft the replies" }] },
  E3: { n: "E3", l: "agent", t: "Verify the comment fixes", b: "wip",
    run: "/devpilot-pr-verify-comments", io: ["Reviewer text and the fix diff", "verify-comments.md"], tech: ["Agent tool"],
    steps: [{ t: "Would the reviewer accept it?", d: "Judged from the reviewer's own words, not the fixer's notes." }] },
  ED: { n: "ED", l: "you", t: "Push and post replies?", b: "plan",
    run: "Checkpoint in the chat", io: ["Fixes and drafted replies", "Your yes or no"], steps: [{ t: "Read the replies before they go out" }] },
  E4: { n: "E4", l: "git", t: "Push and reply", b: "pr",
    run: "gh", io: ["Commit and replies", "Updated PR"], tech: ["git push", "gh api …/replies"], steps: [{ t: "One reply per thread" }] },
};

/* ---------- the flowcharts ---------- */
const PHASES = [["plan", "A", "Plan"], ["build", "B", "Build"], ["review", "C", "Review"], ["pr", "D", "PR"], ["comments", "E", "Comments"]];
const FLOW = [
  mk("plan", "A", "Plan the task", "Draw the flow and list every case before any code is written."),
  nd("A1"), nd("A2"), nd("A3"),
  dec("AD", [
    lane("✓ Approved", "yes", []),
    lane("✕ Change it", "no", [tm("↺ Redraw", "loop", "back to A2")], true)]),
  mk("build", "B", "Build it", "Code and tests from the approved scenarios, then three checks at once."),
  nd("B1"),
  par("in parallel · three checks", [lane("", "", [nd("B2")]), lane("", "", [nd("B3")]), lane("", "", [nd("B4")])]),
  nd("B5"),
  mk("review", "C", "Review in a fresh session", "A new agent reviews; the main session fixes; another new agent verifies. Two loops at most."),
  nd("C1"), nd("C2"),
  dec("CD", [
    lane("✓ None", "yes", []),
    lane("✕ Some", "no", [nd("C3"), nd("C4"), dec("CV", [
      lane("✓ All fixed", "yes", []),
      lane("✕ Loop 1", "no", [tm("↺ Fix again", "loop", "back to C3")], true),
      lane("✕ Loop 2", "warn", [nd("C5")])])])]),
  mk("pr", "D", "Open the PR", "Only after your yes. Claude never merges."),
  dec("DD", [
    lane("Yes", "yes", [nd("D1")]),
    lane("Not yet", "", [tm("Stays local", "stop", "commit kept")], true)]),
  mk("comments", "E", "Reviewer comments", "When reviewers comment: explain, fix, verify in a fresh agent, then reply."),
  nd("E1"), nd("E2"), nd("E3"),
  dec("ED", [
    lane("Yes", "yes", [nd("E4"), tm("Ready for re-review", "ok", "the lead merges")]),
    lane("Not yet", "", [tm("Stays local", "stop")], true)], false),
];

/* ---------- Q&A ---------- */
const TOPICS = { flow: "End to end", review: "Reviews", safety: "What needs your yes" };
const QA = [
  { topic: "flow", steps: ["A1", "AD"], q: "Can I run one step on its own?",
    a: "<p>Yes. Every box is its own /dev- skill. Each reads what earlier steps saved in .devpilot/&lt;branch&gt;/, or works from the code when nothing is saved.</p>" },
  { topic: "review", steps: ["C1", "C4", "E3"], q: "Why a fresh agent for reviews?",
    a: "<p>An agent that wrote the code, or was told what to look for, tends to confirm it. A new agent with only the diff and the goal reads it cold.</p>",
    why: "It costs one more agent per review, in exchange for findings that are not anchored on the author's view." },
  { topic: "safety", steps: ["AD", "DD", "ED", "D1"], q: "What happens without my approval?",
    a: "<p>Everything stays local: plans, code, commits and drafted replies. Pushing, opening the PR and posting replies each wait for your yes, and merging is never done by Claude.</p>" },
];
