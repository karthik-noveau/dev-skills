/* Example SIMPLE flow data: the /devpilot-flow-suite at a glance.
   Render with:  node render.mjs example-simple-data.js example-simple.html

   Simple mode: few phases, one box per big step, a one-line detail per step, no Q&A. */

const META = {
  title: "Dev Task Workflow",
  kicker: "Simple view · task to reviewed PR",
  intro: "The main steps a task takes from a one-line request to a reviewed pull request.",
  keys: [["plan", "waits for you"]],
  footer: "Simple example shipped with /devpilot-flow-explain-diagram.",
};

const LAYER_DEF = {
  you: { name: "You", short: "You", color: ["#b62f6c", "#f08dbb"] },
  claude: { name: "Claude", short: "Claude", color: ["#2766d1", "#7eaaf6"] },
  agent: { name: "Fresh agent", short: "Agent", color: ["#9c37a6", "#dd94ee"] },
  git: { name: "GitHub", short: "GitHub", color: ["#0b8170", "#4fcdb8"] },
};

const BADGE = { plan: ["plan", "Waits for you"] };

const N = {
  A1: { n: "A1", l: "you", t: "Give the task", s: "A line, a ticket, or a spec", steps: [{ t: "Run /devpilot-flow-suite with the task" }] },
  A2: { n: "A2", l: "claude", t: "Plan the flow", s: "Flow diagram and test cases", steps: [{ t: "Draw the flow, then list the test cases" }] },
  AD: { n: "AD", l: "you", t: "Plan OK?", s: "You approve or adjust", b: "plan", steps: [] },
  B1: { n: "B1", l: "claude", t: "Build it", s: "Code and tests, checks pass", steps: [{ t: "Write the code and a test per scenario" }] },
  B2: { n: "B2", l: "agent", t: "Fresh review", s: "Findings as a table", steps: [{ t: "A new agent reviews only the diff" }] },
  BD: { n: "BD", l: "claude", t: "Issues found?", s: "Any 🔴 or 🟡", steps: [] },
  B3: { n: "B3", l: "claude", t: "Fix and verify", s: "Fix, then a fresh agent re-checks", steps: [{ t: "Fix each finding; a new agent confirms it" }] },
  C1: { n: "C1", l: "git", t: "Open the PR", s: "After you say yes", b: "plan", steps: [{ t: "Push and open the PR; never merge" }] },
  C2: { n: "C2", l: "claude", t: "Handle comments", s: "Fix, verify, reply", steps: [{ t: "Fix reviewer comments and draft replies" }] },
};

const PHASES = [["plan", "A", "Plan"], ["build", "B", "Build"], ["ship", "C", "Ship"]];

const FLOW = [
  mk("plan", "A", "Plan", "Agree what to build"),
  nd("A1"),
  nd("A2"),
  dec("AD", [lane("✓ Approved", "yes", []), lane("✕ Change it", "no", [tm("↺ Re-plan", "loop", "back to A2")], true)]),
  mk("build", "B", "Build", "Write it and review it"),
  nd("B1"),
  nd("B2"),
  dec("BD", [lane("✓ Clean", "yes", []), lane("✕ Issues", "no", [nd("B3"), tm("↺ Re-check", "loop", "up to 2 times")], true)]),
  mk("ship", "C", "Ship", "PR and reviewer comments"),
  nd("C1"),
  nd("C2"),
  tm("Ready for re-review", "ok"),
];

const TOPICS = {};
const QA = [];
