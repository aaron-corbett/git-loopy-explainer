const SIM_ROWS = {
  42: "Fulfillment status badge on Orders list",
  43: "Delivery timeline on Order detail",
  44: "Filter Orders by fulfillment status"
};

const SCRIPT = [
  { nar: "<b>Iteration 1.</b> The Orchestrator collects the Pool: three <code>ready-for-agent</code> issues. A brand-new agent session starts.", fx: s => { s.iter = 1; s.ctx = 4; }, log: ["orch", "collect · 3 issues in Pool (#42 #43 #44) · fresh agent session"], secs: 6 },
  { log: ["agent", "#43 and #44 are blocked by #42 → selecting #42 (tracer bullet)"], ctx: 9, secs: 25 },
  { nar: "The agent emits its <b>Working marker</b>. The Dashboard lights up #42 and starts its timer.", log: ["mark", "<working issue=42>"], fx: s => activate(s, 42), secs: 2 },
  { log: ["agent", "reading AGENTS.md · CONTEXT.md · ADR-0007 · issue #42 · last 5 commits"], ctx: 18, secs: 40 },
  { nar: "It builds the slice test-first with <b>/tdd</b>: red, green, repeat.", log: ["skill", "/tdd ▸ RED   deriveFulfillmentStatus › 2 of 3 lines → \"Partially delivered\""], ctx: 24, secs: 60 },
  { log: ["skill", "/tdd ▸ GREEN deriveFulfillmentStatus()"], ctx: 28, secs: 90 },
  { log: ["skill", "/tdd ▸ RED → GREEN  Orders list renders a status badge per order"], ctx: 35, secs: 150 },
  { nar: "Before committing, it runs the repo's own <b>feedback loops</b> from AGENTS.md.", log: ["tool", "npm test ✓  ·  npm run lint ✓  ·  npm run build ✓"], ctx: 38, secs: 70 },
  { log: ["git", "commit a1c9e2f  feat(orders): fulfillment status badge · Closes #42"], fx: s => { s.commits++; }, secs: 8 },
  { nar: "It closes #42 and verifies it reads <b>CLOSED</b>. The Orchestrator pushes and records progress, so Strikes stay at 0.", log: ["gh", "gh issue close 42 → state CLOSED ✓"], fx: s => closeRow(s, 42), secs: 6 },
  { log: ["orch", "worktree clean (no Checkpoint) · git push ✓ · progress ✓ · strikes 0/3"], fx: s => endIter(s, "closed", "#42 closed"), secs: 4 },

  { nar: "<b>Iteration 2.</b> Brand-new context. #42 is closed, so #43 and #44 are unblocked.", fx: s => { s.iter = 2; s.ctx = 4; }, log: ["orch", "collect · 2 issues in Pool (#43 #44) · fresh agent session"], secs: 6 },
  { log: ["mark", "<working issue=43>"], fx: s => activate(s, 43), ctx: 8, secs: 20 },
  { log: ["agent", "reading issue #43 · recent commits (a1c9e2f) · ADR-0007"], ctx: 17, secs: 40 },
  { log: ["skill", "/tdd ▸ RED → GREEN  timeline lists each line's deliveries by date"], ctx: 31, secs: 180 },
  { log: ["git", "commit b7d0f41  feat(orders): delivery timeline data · Refs #43"], fx: s => { s.commits++; }, ctx: 36, secs: 10 },
  { log: ["agent", "building timeline UI… session ends before it is finished"], ctx: 46, secs: 200 },
  { nar: "The agent stopped with uncommitted UI work. The Orchestrator saves it in a <b>Checkpoint</b> commit and pushes, so nothing is lost and nothing closes early.", log: ["orch", "worktree dirty → Checkpoint c3e88aa (no close keyword) · git push ✓"], fx: s => { s.checkpoints++; }, secs: 5 },
  { log: ["orch", "progress ✓ (agent commit b7d0f41) · #43 advanced · strikes 0/3"], fx: s => endIter(s, "advanced", "#43 advanced + Checkpoint"), secs: 3 },

  { nar: "<b>Iteration 3.</b> A fresh agent resumes #43 from the commits and Checkpoint, not from memory.", fx: s => { s.iter = 3; s.ctx = 4; }, log: ["orch", "collect · 2 issues in Pool (#43 #44) · fresh agent session"], secs: 6 },
  { log: ["mark", "<working issue=43>"], fx: s => activate(s, 43), ctx: 8, secs: 15 },
  { log: ["agent", "reading recent commits: b7d0f41, c3e88aa (Checkpoint) · issue #43"], ctx: 20, secs: 35 },
  { log: ["skill", "/tdd ▸ RED → GREEN  Order detail shows the delivery timeline"], ctx: 33, secs: 140 },
  { log: ["tool", "npm test ✓  ·  npm run lint ✓  ·  npm run build ✓"], ctx: 36, secs: 70 },
  { log: ["git", "commit d41f0b3  feat(orders): delivery timeline on Order detail · Closes #43"], fx: s => { s.commits++; }, secs: 8 },
  { log: ["gh", "gh issue close 43 → state CLOSED ✓"], fx: s => closeRow(s, 43), secs: 6 },
  { log: ["orch", "worktree clean · git push ✓ · progress ✓ · strikes 0/3"], fx: s => endIter(s, "closed", "#43 closed"), secs: 4 },

  { nar: "<b>Iteration 4.</b> The agent picks #44 but discovers the test seed data has no delivered orders.", fx: s => { s.iter = 4; s.ctx = 4; }, log: ["orch", "collect · 1 issue in Pool (#44) · fresh agent session"], secs: 6 },
  { log: ["mark", "<working issue=44>"], fx: s => activate(s, 44), ctx: 8, secs: 15 },
  { log: ["skill", "/tdd ▸ RED  filter \"Delivered\" returns only delivered orders"], ctx: 19, secs: 60 },
  { log: ["warn", "npm test ✗  seed fixtures contain no delivered orders, cannot reach GREEN"], ctx: 30, secs: 120 },
  { nar: "It leaves one useful issue comment for whoever comes next. Comments are durable; its memory is not.", log: ["gh", "gh issue comment 44 → \"Blocker: seed fixtures lack delivered orders; add one first.\""], ctx: 33, secs: 20 },
  { nar: "No agent commit and no closure means <b>no meaningful progress</b>. The Orchestrator records <b>Strike 1 of 3</b>.", log: ["warn", "no agent commit · no closure → Strike 1/3"], fx: s => { s.strikes = 1; endIter(s, "strike", "#44 Strike 1/3", "no-progress"); }, secs: 4 },

  { nar: "<b>Iteration 5.</b> The next fresh agent reads the comment left behind, adds the fixture first, then finishes the filter.", fx: s => { s.iter = 5; s.ctx = 4; }, log: ["orch", "collect · 1 issue in Pool (#44) · fresh agent session"], secs: 6 },
  { log: ["mark", "<working issue=44>"], fx: s => activate(s, 44), ctx: 8, secs: 12 },
  { log: ["agent", "reading issue #44 comments: \"Blocker: seed fixtures lack delivered orders…\""], ctx: 16, secs: 30 },
  { log: ["skill", "/tdd ▸ add delivered-order fixture · RED → GREEN  filter by fulfillment status"], ctx: 34, secs: 160 },
  { log: ["tool", "npm test ✓  ·  npm run lint ✓  ·  npm run build ✓"], ctx: 37, secs: 70 },
  { log: ["git", "commit e92ab10  feat(orders): filter Orders by fulfillment status · Closes #44"], fx: s => { s.commits++; }, secs: 8 },
  { log: ["gh", "gh issue close 44 → state CLOSED ✓"], fx: s => closeRow(s, 44), secs: 6 },
  { nar: "Progress again, so the Strike counter <b>resets to 0</b>.", log: ["orch", "git push ✓ · progress ✓ · strikes reset 0/3"], fx: s => { s.strikes = 0; endIter(s, "closed", "#44 closed"); }, secs: 4 },

  { nar: "<b>Iteration 6.</b> The Pool is empty, so the Run ends cleanly with <b>exit 0</b> and hands the result back to the loop engineer for review.", fx: s => { s.iter = 6; s.ctx = 0; }, log: ["orch", "collect · 0 issues in Pool"], secs: 4 },
  { log: ["orch", "Run complete · exit 0 · 3 closed · 4 agent commits · 1 Checkpoint · 1 Strike (recovered)"], fx: s => { s.done = true; s.timeline.push({ n: 6, cls: "exit", txt: "Pool empty · exit 0" }); }, secs: 1 }
];

const GUARDS = [
  { i: "🚪", t: "Human-controlled gate", w: "BEFORE", p: "Only issues a human labeled ready-for-agent, with What to build + Acceptance criteria, ever enter the Pool.", m: "The Orchestrator's discriminator drops any labeled issue missing the required sections. Anything needing a decision stays labeled needs-info or ready-for-human." },
  { i: "☝️", t: "One issue per Iteration", w: "DURING", p: "The agent works exactly one Active issue, declared up front with a Working marker.", m: "The first valid marker binds the Iteration; later conflicting markers can't reassign it. Small blast radius, clear attribution." },
  { i: "🧠", t: "Fresh context every time", w: "DURING", p: "Each Iteration is a new agent session, so it starts inside the Smart Zone instead of drifting through one long conversation.", m: "State travels only through reviewable artifacts (commits, issues, CONTEXT.md, ADRs), never through an opaque, growing conversation." },
  { i: "✅", t: "Your own feedback loops", w: "DURING", p: "Tests, type checks, lint, and build from AGENTS.md run before every commit.", m: "Stack-agnostic: git-loopy uses your repo's definition of done, the same commands a human contributor runs." },
  { i: "🎯", t: "Allow-listed auto-close", w: "AFTER", p: "The close backstop only acts on issues that were in this Iteration's Pool.", m: "A stale or mistyped 'Closes #N' in a commit won't make the runner close an unrelated issue. The backstop only acts on issues, never on pull requests." },
  { i: "💾", t: "Checkpoints", w: "AFTER", p: "Leftover uncommitted work is saved in a runner-authored commit.", m: "Checkpoints never contain a close keyword and never count as progress, so they don't hide a stuck agent from the Strike counter." },
  { i: "☁️", t: "Auto-push", w: "AFTER", p: "New commits are pushed to the remote at the end of every Iteration.", m: "Work doesn't pile up on one machine. Push failures are reported as warnings rather than stopping the Run, so local-only repos still work." },
  { i: "⚠️", t: "Strikes", w: "AFTER", p: "Consecutive no-progress Iterations (default 3) abort the Run with exit 1.", m: "Progress means an agent commit or a closure. This is the built-in 'get a human' valve: a stuck loop stops instead of spinning and burning budget." },
  { i: "🔢", t: "Iteration cap", w: "RUN", p: "git-loopy 10 stops after at most 10 Iterations, even if work remains.", m: "A simple ceiling for time and spend. Omit it (or pass 0) for unlimited." },
  { i: "🙅", t: "Human-only skills stay out", w: "RUN", p: "Planning and approval skills (/triage, /to-spec, /grill-*, /implement) are kept out of the autonomous loop.", m: "Most are flagged human-only so the agent can't call them, and the loop's prompt excludes the rest. The agent is instructed not to relabel issues or edit the parent spec, and a human, not the agent, judges the result." },
  { i: "🔀", t: "PRs advanced, never merged", w: "RUN", p: "In PR mode the agent pushes to the PR branch; a human merges.", m: "Progress on a PR is detected by its head SHA moving. The runner never merges or closes PRs, and the agent is instructed not to either." },
  { i: "🔐", t: "Tool permissions you control", w: "RUN", p: "By default the agent may use any tool, like a developer at the keyboard. Opt-in deny lists block specific named tools and skills.", m: "Use --deny-tool / --deny-skill (or GIT_LOOPY_DENY_TOOLS / GIT_LOOPY_DENY_SKILLS). Every permission decision is written to the Run's event log. We recommend running git-loopy in an isolated environment such as a dev container, Codespace, or VM. A per-Iteration OS sandbox has been designed and is waiting on upstream SDK support." },
  { i: "📜", t: "Full audit trail", w: "RUN", p: "Every event is written to a replayable JSONL log plus a per-Iteration rollup.", m: "Optional OpenTelemetry tracing (Python runner) exports the full SDK and wrapper span tree to your observability stack." }
];
