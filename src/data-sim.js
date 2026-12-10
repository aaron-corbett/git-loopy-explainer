const SIM_ROWS = {
  42: "Fulfillment status badge on Orders list",
  43: "Delivery timeline on Order detail",
  44: "Filter Orders by fulfillment status"
};

const SCRIPT = [
  { nar: "<b>Iteration 1.</b> The Orchestrator collects the Pool: three <code>ready-for-agent</code> issues.", fx: s => { s.iter = 1; s.ctx = 0; }, log: ["orch", "collect · 3 issues in Pool (#42 #43 #44)"], secs: 5 },
  { nar: "At <b>Pickup</b>, code (not the agent) binds the work. #43 and #44 are blocked by #42, so #42 goes first, with the <b>implementation</b> Agent profile.", log: ["orch", "pickup · bound #42 (#43 #44 blocked by #42) · implementation profile · lease ✓"], fx: s => activate(s, 42), secs: 3 },
  { log: ["orch", "fresh Agent session · own Issue clone · Copilot Sandbox on · memory off · /tdd preloaded"], ctx: 5, secs: 6 },
  { log: ["mark", "<working issue=42>"], ctx: 7, secs: 2 },
  { log: ["agent", "reading AGENTS.md · GLOSSARY.md · ADR-0007 · issue #42 · last 5 commits"], ctx: 18, secs: 40 },
  { nar: "The Agent builds the slice test-first: red, green, repeat.", log: ["skill", "/tdd ▸ RED   deriveFulfillmentStatus › 2 of 3 lines → \"Partially delivered\""], ctx: 24, secs: 60 },
  { log: ["skill", "/tdd ▸ GREEN deriveFulfillmentStatus()"], ctx: 28, secs: 90 },
  { log: ["skill", "/tdd ▸ RED → GREEN  Orders list renders a status badge per order"], ctx: 35, secs: 150 },
  { nar: "Before committing, it runs the repo's own <b>feedback loops</b> from AGENTS.md.", log: ["tool", "npm test ✓  ·  npm run lint ✓  ·  npm run build ✓"], ctx: 38, secs: 70 },
  { nar: "It commits with <b>Closes #42</b> and ends its turn. It never pushes or closes the issue itself.", log: ["git", "commit a1c9e2f  feat(orders): fulfillment status badge · Closes #42"], fx: s => { s.commits++; }, secs: 8 },
  { nar: "Code <b>publishes</b> the commit onto main, closes #42 only after publication lands, and verifies the closure.", log: ["orch", "publish · a1c9e2f merged onto main and pushed ✓"], secs: 6 },
  { log: ["gh", "close #42 (links a1c9e2f) → re-read → CLOSED ✓"], fx: s => closeRow(s, 42), secs: 4 },
  { log: ["orch", "progress ✓ · no Strike"], fx: s => endIter(s, "closed", "#42 closed"), secs: 2 },

  { nar: "<b>Iteration 2.</b> Brand-new context. #42 is closed, so #43 and #44 are unblocked; #43 is older, so it binds first.", fx: s => { s.iter = 2; s.ctx = 0; }, log: ["orch", "collect · 2 issues · pickup · bound #43 (oldest eligible) · lease ✓"], secs: 6 },
  { log: ["mark", "<working issue=43>"], fx: s => activate(s, 43), ctx: 7, secs: 15 },
  { log: ["agent", "reading issue #43 · recent commits (a1c9e2f) · ADR-0007"], ctx: 17, secs: 40 },
  { log: ["skill", "/tdd ▸ RED → GREEN  timeline lists each line's deliveries by date"], ctx: 31, secs: 180 },
  { log: ["git", "commit b7d0f41  feat(orders): delivery timeline data · Refs #43"], fx: s => { s.commits++; }, ctx: 36, secs: 10 },
  { log: ["agent", "ends its turn with the timeline UI half-built"], ctx: 46, secs: 200 },
  { nar: "The unfinished UI edits are saved as a <b>Checkpoint</b>, so nothing is lost. The work is published, but <b>Refs #43</b> means the issue stays open.", log: ["orch", "Checkpoint c3e88aa (no close keyword) · publish ✓ · #43 stays open"], fx: s => { s.checkpoints++; }, secs: 6 },
  { nar: "The agent's own commit counts as progress, so no Strike. A Checkpoint alone would not have counted.", log: ["orch", "progress ✓ (agent commit b7d0f41) · #43 advanced · no Strike"], fx: s => endIter(s, "advanced", "#43 advanced + Checkpoint"), secs: 3 },

  { nar: "<b>Iteration 3.</b> A fresh Agent resumes #43 from the published commits and Checkpoint, not from memory.", fx: s => { s.iter = 3; s.ctx = 0; }, log: ["orch", "collect · 2 issues · pickup · bound #43 · lease ✓"], secs: 6 },
  { log: ["mark", "<working issue=43>"], fx: s => activate(s, 43), ctx: 7, secs: 15 },
  { log: ["agent", "reading recent commits: b7d0f41, c3e88aa (Checkpoint) · issue #43"], ctx: 20, secs: 35 },
  { log: ["skill", "/tdd ▸ RED → GREEN  Order detail shows the delivery timeline"], ctx: 33, secs: 140 },
  { log: ["tool", "npm test ✓  ·  npm run lint ✓  ·  npm run build ✓"], ctx: 36, secs: 70 },
  { log: ["git", "commit d41f0b3  feat(orders): delivery timeline on Order detail · Closes #43"], fx: s => { s.commits++; }, secs: 8 },
  { log: ["orch", "publish · d41f0b3 merged onto main and pushed ✓"], secs: 6 },
  { log: ["gh", "close #43 (links d41f0b3) → re-read → CLOSED ✓"], fx: s => closeRow(s, 43), secs: 4 },
  { log: ["orch", "progress ✓ · no Strike"], fx: s => endIter(s, "closed", "#43 closed"), secs: 2 },

  { nar: "<b>Iteration 4.</b> #44 binds, but the Agent discovers the test seed data has no delivered orders.", fx: s => { s.iter = 4; s.ctx = 0; }, log: ["orch", "collect · 1 issue · pickup · bound #44 · lease ✓"], secs: 6 },
  { log: ["mark", "<working issue=44>"], fx: s => activate(s, 44), ctx: 7, secs: 15 },
  { log: ["skill", "/tdd ▸ RED  filter \"Delivered\" returns only delivered orders"], ctx: 19, secs: 60 },
  { log: ["warn", "npm test ✗  seed fixtures contain no delivered orders, cannot reach GREEN"], ctx: 30, secs: 120 },
  { nar: "It leaves one useful issue comment for whoever comes next. Comments are durable; its memory is not.", log: ["gh", "gh issue comment 44 → \"Blocker: seed fixtures lack delivered orders; add one first.\""], ctx: 33, secs: 20 },
  { nar: "No agent commit means <b>no progress</b>, so <b>#44 is charged Strike 1 of 3</b>. Strikes belong to the issue, not the Run: #44 stays eligible for a retry.", log: ["warn", "no progress → Strike charged to #44 (1/3) · #44 stays eligible"], fx: s => { s.strikes++; s.rows[44].sk = 1; endIter(s, "strike", "#44 Strike 1/3 · will retry", "no-progress"); }, secs: 3 },

  { nar: "<b>Iteration 5.</b> The next fresh Agent reads the comment left behind, adds the fixture first, then finishes the filter.", fx: s => { s.iter = 5; s.ctx = 0; }, log: ["orch", "collect · 1 issue · pickup · bound #44 (1 of 3 Strikes used) · lease ✓"], secs: 6 },
  { log: ["mark", "<working issue=44>"], fx: s => activate(s, 44), ctx: 7, secs: 12 },
  { log: ["agent", "reading issue #44 comments: \"Blocker: seed fixtures lack delivered orders…\""], ctx: 16, secs: 30 },
  { log: ["skill", "/tdd ▸ add delivered-order fixture · RED → GREEN  filter by fulfillment status"], ctx: 34, secs: 160 },
  { log: ["tool", "npm test ✓  ·  npm run lint ✓  ·  npm run build ✓"], ctx: 37, secs: 70 },
  { log: ["git", "commit e92ab10  feat(orders): filter Orders by fulfillment status · Closes #44"], fx: s => { s.commits++; }, secs: 8 },
  { log: ["orch", "publish · e92ab10 merged onto main and pushed ✓"], secs: 6 },
  { log: ["gh", "close #44 (links e92ab10) → re-read → CLOSED ✓"], fx: s => closeRow(s, 44), secs: 4 },
  { log: ["orch", "progress ✓ · no Strike"], fx: s => endIter(s, "closed", "#44 closed"), secs: 2 },

  { nar: "<b>Iteration 6.</b> The Pool is empty, so the Run ends cleanly with <b>exit 0</b> and hands the result back to the loop engineer for review.", fx: s => { s.iter = 6; s.ctx = 0; }, log: ["orch", "collect · 0 issues in Pool"], secs: 4 },
  { log: ["orch", "Run complete · exit 0 · 3 closed · 4 agent commits · 1 Checkpoint · 1 Strike"], fx: s => { s.done = true; s.timeline.push({ n: 6, cls: "exit", txt: "Pool empty · exit 0" }); }, secs: 1 }
];

const GUARDS = [
  { i: "🚪", t: "Human-controlled gate", w: "BEFORE", p: "Only issues a human labeled ready-for-agent, with What to build and Acceptance criteria, ever enter the Pool.", m: "Specs, planning documents, and issues typed planning or review are excluded even if labeled. Anything needing a decision stays labeled needs-info." },
  { i: "🎯", t: "Code binds the work", w: "BEFORE", p: "At Pickup, the Orchestrator orders the Pool (priority first, then oldest) and binds one issue before any Agent starts.", m: "Blocked issues are passed over and reported. The Agent can't choose different work: a Working marker naming another issue is recorded, not obeyed. A Lease stops two Runs from working the same issue." },
  { i: "🎭", t: "Agent profiles & a closed Skill policy", w: "BEFORE", p: "Each issue's Task type selects one Agent profile with exactly the Skills that job needs.", m: "implementation preloads /tdd; bugfix preloads /diagnosing-bugs and /tdd. Skills outside your Skill policy or the profile are refused. Planning happens outside Runs, through the Planner, behind your approval." },
  { i: "🧠", t: "Fresh, memory-free sessions", w: "DURING", p: "Every Agent starts with a fresh context. Harness memory is off and reading other sessions' history is refused.", m: "Each attempt starts inside the Smart Zone. State travels only through reviewable artifacts: commits, issues, GLOSSARY.md, and ADRs." },
  { i: "🛡️", t: "Copilot Sandbox & Issue clones", w: "DURING", p: "The Run follows your Copilot Sandbox policy and refuses to start if required enforcement is unavailable.", m: "Each Agent works in its own Issue clone, never in your checkout. With the Sandbox on, it can write only to that clone, plus read-only access to git objects and your git config. Clone setup and Integration feedback loops run outside the Sandbox." },
  { i: "✅", t: "Your own feedback loops", w: "DURING", p: "Tests, type checks, lint, and build declared in AGENTS.md are the gate every change must pass.", m: "A repository that declares no runnable loop can't be gated. In Parallel mode, code re-runs the loops in a private Integration stage before anything reaches base." },
  { i: "🔐", t: "Tool permissions you control", w: "DURING", p: "Inside its session the Agent may use any tool by default, like a developer at the keyboard. Opt-in deny lists block specific named tools.", m: "Use --deny-tool (or GIT_LOOPY_DENY_TOOLS). Every permission decision is written to the event log. Turn on the Copilot Sandbox in your Copilot policy to confine what those tools can touch." },
  { i: "📤", t: "Only code publishes & closes", w: "AFTER", p: "The Agent commits and stops. The Orchestrator merges onto base, pushes, and closes the issue only after publication lands.", m: "A conflict or failed push publishes and closes nothing. The closure is verified by re-reading the issue, and only the Orchestrator's own closure counts as a completion." },
  { i: "💾", t: "Checkpoints", w: "AFTER", p: "Leftover uncommitted work is saved in a runner-authored commit.", m: "Checkpoints never contain a close keyword and never count as progress, so they can't hide a stuck session. The Run never checkpoints or pushes edits in your own checkout." },
  { i: "⚠️", t: "Per-issue Strikes", w: "AFTER", p: "Each bad session ending charges that issue one Strike; at the budget (default 3) the issue is skipped for the rest of the Run.", m: "Bad endings are no progress, timeout, crash, 'no more tasks', or a content filter. Other issues keep their own budgets. If every remaining issue is skipped or blocked, the Run ends with exit 1." },
  { i: "💳", t: "Account-safe stops", w: "RUN", p: "Quota, sign-in, or unrecoverable rate-limit failures stop or pause the Run instead of burning Strikes.", m: "The account failed, not the issue, so no Strike is charged and the affected work is kept but not published." },
  { i: "🔢", t: "Iteration cap", w: "RUN", p: "git-loopy 10 stops after at most 10 Iterations, even if work remains.", m: "A simple ceiling for time and spend. Serial Iterations and Lane starts share the same cap." },
  { i: "🔀", t: "PRs advanced, never merged", w: "RUN", p: "In PR mode the Agent pushes to the PR's own branch; a human merges.", m: "Progress on a PR is detected by its head commit moving. The runner never merges or closes PRs, and the Agent is instructed not to either." },
  { i: "📜", t: "Every transition is an event", w: "RUN", p: "Every transition a Run makes is written to a replayable JSONL event log.", m: "The live Dashboard shows activity, context fill, tokens, and billed cost as the Run happens. Optional OpenTelemetry tracing exports spans to your observability stack." }
];
