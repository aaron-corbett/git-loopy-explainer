const GLOSS = {
  "Loop engineer": "The human who designs, triages, and supervises the loop. Owns intent, domain language, issue slicing, acceptance criteria, guardrails, and final judgment.",
  "Run": "One invocation of git-loopy, spanning many Iterations until the ready work is done, the Iteration cap is hit, every remaining issue is skipped or blocked, or an account problem stops it.",
  "Iteration": "One serial cycle: collect the Pool, bind one issue, let a fresh Agent work it, then publish, close, and account for the result.",
  "Pool": "The open ready-for-agent issues that have What to build and Acceptance criteria. Specs, planning documents, and planning- or review-typed issues are excluded.",
  "Pickup": "The moment the Orchestrator binds one issue to a unit of work, before the Agent session starts. Priority-labeled issues come first, then oldest first; blocked issues are passed over.",
  "Active issue": "The single issue bound to the current Iteration at Pickup.",
  "Working marker": "The Agent's up-front <working issue=N> line. It confirms the issue bound at Pickup; a marker naming a different issue is recorded, not obeyed.",
  "Task type": "An issue's task-type label: implementation, bugfix, test, docs, chore, planning, or review. Set by a human or inferred, it selects the Agent profile and the routed model.",
  "Agent profile": "A pinned role definition for one Task type: its Required Skills, Permitted Skills, and access. Five execution profiles, a read-only Reviewer, and the human-driven Planner.",
  "Planner": "The human-driven profile that git-loopy plan launches in your own Copilot CLI, outside any Run. Its ticket graph is only a proposal until the Loop engineer approves it.",
  "Strike": "One bad session ending (no progress, timeout, crash, no more tasks, or a content filter) charged to that issue. At the budget (default 3) the issue is skipped for the rest of the Run.",
  "Checkpoint": "A runner-authored commit that saves leftover uncommitted work at a session boundary. It never closes an issue and never counts as progress.",
  "Issue clone": "A self-contained clone in which one issue's Agent works, with its own refs and config. It keeps each Agent's edits out of your checkout and out of other Agents' work.",
  "Sandbox": "GitHub Copilot's local sandbox around an Agent's commands, applied under your effective Copilot policy. If your policy requires it and it is unavailable, the Run refuses to start.",
  "Lease": "A Run's exclusive, self-expiring claim on one issue, taken at Pickup, so several Runs can share one tracker without working the same issue.",
  "Queue": "The per-Run ledger of every issue seen in any Pool, each with a status such as queued, active, advanced, or closed.",
  "Dashboard": "The live interface: header, Queue, Activity, and Summary on one screen. Closing the terminal doesn't stop the Run; you can attach again.",
  "Smart Zone": "The context range where models still reason well, roughly 100k tokens per focused session. Work is sliced so each attempt stays inside it.",
  "Memento Model": "Every Agent starts with a fresh context, harness memory disabled. State survives only in reviewable artifacts: commits, issues, GLOSSARY.md, and ADRs.",
  "Compounding workflow": "A workflow you keep improving pays off in every later Run, unlike a one-off conversation that ends when the terminal closes.",
  "Orchestrator": "git-loopy's deterministic runner code. It collects and orders the Pool, binds issues, starts Agents, publishes and closes work, and keeps the accounting.",
  "Tracer bullet": "A thin vertical slice through every layer (data, API, UI, tests) that is demoable on its own.",
  "ready-for-agent": "The triage label a human applies to say 'the agent may work this'. It is the only way into the Pool.",
  "priority": "A label a human applies to move a ready issue to the front of the order. It never changes whether an issue is eligible.",
  "parallel-safe": "An extra label a human adds alongside ready-for-agent to assert an issue is independent enough to run concurrently. Never inferred.",
  "Wrapper contract": "The language-neutral behavior every Orchestrator implements, held in lockstep by a shared conformance suite in CI.",
  "Lane": "One concurrent execution slot in Parallel mode: one parallel-safe issue at a time, in its own Issue clone and branch.",
  "Integration": "Parallel mode's serialized stage: merge one finished Lane contribution into a private stage, re-run the feedback loops there, then publish to base and close the issue.",
  "Feedback loops": "The repository's own checks (tests, type checks, lint, build) declared in AGENTS.md. They are the gate every change must pass.",
  "Context fill": "One Agent's live context-window occupancy, shown with Smart Zone cues. It resets when a new session starts.",
  "Spec": "The durable destination issue created by /to-spec: problem, user stories, implementation decisions, testing seams, and exclusions."
};

const PH = {
  plan:    { name: "Plan · Human-led",           c: "#4ea1ff" },
  gate:    { name: "Gate · Human decision",      c: "#f59e0b" },
  exec:    { name: "Execute · Autonomous",       c: "#a78bfa" },
  judge:   { name: "Judge · Human-led",          c: "#34d399" },
  improve: { name: "Improve · Meta-engineering", c: "#2dd4bf" }
};

const OWN = { h: "🧑‍💻", a: "🤖", o: "⚙️" };

const STEPS = [
{
  n: 1, ph: "plan", t: 0.80, title: "Start with the vague idea", sub: "/grill-with-docs · /grill-me", lab: { dx: 0, dy: -48, a: "middle" },
  lede: "Turn a messy request into shared understanding before any code is written.",
  owners: [["h", "Loop engineer", "answers & decides"], ["a", "Agent", "interviews"]],
  what: [
    "<code>/grill-with-docs</code> interviews the [[Loop engineer]] one question at a time until no hidden decisions remain, writing settled terms into <code>GLOSSARY.md</code> and decisions into ADRs.",
    "Use <code>/grill-me</code> for a general plan, and <code>/to-questionnaire</code> when the answers live in someone else's head.",
    "Too big for one session? <code>/wayfinder</code> maps the fog into linked investigation tickets first."
  ],
  why: "Agents are fast but literal. Every ambiguity left here becomes a guess later. Grilling makes the decisions explicit while a human is still in the room.",
  skills: ["/grill-with-docs", "/grill-me", "/to-questionnaire", "/wayfinder"],
  io: ["Notes, threads, tickets, screenshots", "Settled decisions + shared vocabulary"],
  talk: "This is the step most teams skip with AI. Instead of prompting 'build delivery tracking', the agent interviews us like a senior engineer would, and writes the answers down so every future agent uses the same words.",
  ex: `
<div class="flow">
  <div class="col" style="flex:none">
    <div class="lab rise">Messy inputs</div>
    <div class="sticky rise" style="--r:-2deg">💬 <b>Slack</b> · "Branch managers keep emailing HQ to ask where their orders are."</div>
    <div class="sticky b rise" style="--r:1.5deg">🎫 <b>Support</b> · 37 "where is my order?" tickets last month</div>
    <div class="sticky p rise" style="--r:-1deg">📧 <b>VP Ops</b> · "Can we just show delivery status?"</div>
  </div>
  <div class="arrow rise">➜</div>
  <div class="col grow">
    <div class="lab rise">/grill-with-docs</div>
    <div class="chat">
      <div class="bub ai rise"><small>Agent</small>Is "delivered" tracked per order or per line item?</div>
      <div class="bub me rise"><small>Loop engineer</small>Per line. One order can arrive in several deliveries.</div>
      <div class="bub ai rise"><small>Agent</small>Then what should an order with 2 of 3 lines delivered say?</div>
      <div class="bub me rise"><small>Loop engineer</small>"Partially delivered."</div>
      <div class="bub ai rise"><small>Agent</small>Who sees it: branch managers only, or HQ too?</div>
      <div class="bub me rise"><small>Loop engineer</small>Both, same view.</div>
    </div>
    <div class="file rise"><div class="file-h">GLOSSARY.md</div><pre><span class="add">+ **Fulfillment status**: derived from an order's deliveries.
+   Pending · In transit · Partially delivered · Delivered
+   _Avoid_: shipping state, order state</span></pre></div>
  </div>
</div>`
},
{
  n: 2, ph: "plan", t: 0.96, title: "Buy evidence", sub: "/research · /prototype", lab: { dx: -34, dy: -6, a: "end" },
  lede: "Settle factual and behavioral questions with evidence, not confidence.",
  owners: [["h", "Loop engineer", "decides"], ["a", "Agent", "investigates & sketches"]],
  what: [
    "<code>/research</code> answers factual questions from primary sources (code, docs, APIs) and saves cited findings in the repo.",
    "<code>/prototype</code> builds a throwaway logic or UI sketch when running something is cheaper than another debate.",
    "Findings feed back into the grill. Evidence narrows the decision; it never replaces human judgment."
  ],
  why: "Cheap evidence now prevents expensive rework later. A ten-minute prototype can end a two-hour debate.",
  skills: ["/research", "/prototype"],
  io: ["Open questions from the grill", "Cited findings + a decision"],
  talk: "Notice the agent didn't guess the schema; it checked the code and cited it. And instead of arguing about UI in a meeting, we looked at two throwaway versions and picked one.",
  ex: `
<div class="g2">
  <div class="card qa rise">
    <div class="card-h"><span class="pill blue">/research</span> Factual question</div>
    <p class="q">"Do we already know when each line item ships and arrives?"</p>
    <p class="a"><span class="ok">✓ Yes.</span> Each <b>OrderDetail</b> links to one or more <b>Deliveries</b> through <b>OrderDetailDelivery</b>, and every Delivery carries a <code>status</code> and a <code>deliveryDate</code>. <b>No schema change needed.</b></p>
    <div class="cite">cited: api/src/models/orderDetailDelivery.ts<br>cited: api/src/models/delivery.ts</div>
  </div>
  <div class="card rise">
    <div class="card-h"><span class="pill blue">/prototype</span> UI question · throwaway</div>
    <div class="opt rise"><div class="opt-t">OPTION A · single chip</div><div class="orow"><span>#1043 Spring restock</span><span class="pill orange">In transit</span></div></div>
    <div class="opt pick rise"><div class="opt-t">OPTION B · chip + per-line progress <span class="ok">✓ chosen</span></div><div class="orow"><span>#1043 Spring restock</span><span class="pill blue">Partially delivered</span></div><div class="bar"><i style="width:66%"></i></div><div class="cite" style="margin-top:4px">2 of 3 lines delivered</div></div>
    <div class="note">Decision fed back into the grill: badge plus per-line progress.</div>
  </div>
</div>`
},
{
  n: 3, ph: "plan", t: 1.13, title: "Record the destination", sub: "/to-spec · GLOSSARY.md · ADRs", lab: { dx: 0, dy: 46, a: "middle" },
  lede: "Write down where we're going in durable, reviewable artifacts.",
  owners: [["h", "Loop engineer", "approves"], ["a", "Agent", "drafts"]],
  what: [
    "<code>/to-spec</code> turns the conversation into a [[Spec]] issue: problem, user stories, implementation decisions, testing seams, and explicit exclusions.",
    "<code>GLOSSARY.md</code> holds the shared vocabulary. ADRs in <code>docs/adr/</code> record consequential decisions and why.",
    "The spec is the destination that every later Iteration, and the final review, is judged against."
  ],
  why: "Conversations disappear; artifacts don't. Every future agent starts fresh and reads these, so intent survives without anyone re-explaining it.",
  skills: ["/to-spec", "/domain-modeling"],
  io: ["Shared understanding + evidence", "Spec issue #41, ADR, GLOSSARY.md"],
  talk: "This is the contract. When we review the agent's work at the end, we review it against this spec, not against someone's memory of a meeting.",
  ex: `
<div class="g2">
  <div class="gh rise">
    <div class="gh-top"><span class="gh-open">● Open</span><b>Spec: Order fulfillment status</b><span class="gh-num">#41</span><span class="lbl spec">spec</span></div>
    <div class="gh-body">
      <h5>Problem</h5><p>Branch managers can't see where their orders are, so they email HQ.</p>
      <h5>User stories</h5><ul><li>As a branch manager, I see each order's fulfillment status on the Orders list.</li><li>I see a per-line delivery timeline on an order.</li><li>I can filter to orders that aren't delivered yet.</li></ul>
      <h5>Implementation decisions</h5><p>Status is derived at read time (ADR-0007).</p>
      <h5>Testing seams</h5><p>Status derivation · Orders API · Orders list UI</p>
      <h5>Out of scope</h5><p>Carrier integrations · customer-facing tracking links</p>
    </div>
  </div>
  <div class="col">
    <div class="file rise"><div class="file-h">docs/adr/0007-derive-fulfillment-status.md</div><pre><span class="c-g">Status: accepted</span>
<b>Decision:</b> derive fulfillment status from
deliveries at read time.
<b>Rejected:</b> a stored status column; it
drifts from the records it summarizes.</pre></div>
    <div class="file rise"><div class="file-h">GLOSSARY.md</div><pre>Fulfillment status · Delivery · Order line</pre></div>
    <div class="note rise">The spec is the <b>destination</b>. Tickets (next step) are the <b>route</b>. A spec itself is never worked by the autonomous loop.</div>
  </div>
</div>`
},
{
  n: 4, ph: "plan", t: 1.34, title: "Create the route", sub: "git-loopy plan · /to-tickets", lab: { dx: -24, dy: 46, a: "middle" },
  lede: "Slice the spec into small, independently verifiable tickets with explicit dependencies.",
  owners: [["a", "Planner", "proposes slices"], ["h", "Loop engineer", "approves the graph"]],
  what: [
    "<code>git-loopy plan</code> launches the named [[Planner]] in your own Copilot CLI. It runs <code>/to-tickets</code> to draft [[Tracer bullet]] slices that each cut through every layer.",
    "Each ticket fits one fresh context window and states <code>## What to build</code>, <code>## Acceptance criteria</code>, and its blockers as native dependencies.",
    "The graph is a proposal until you approve it. Planning happens outside autonomous Runs, never inside them."
  ],
  why: "Small slices keep the agent in its [[Smart Zone]] and make every result easy to verify. Dependencies tell the loop what can run now.",
  skills: ["git-loopy plan", "/to-tickets"],
  io: ["Spec #41", "Approved issues #42 to #45 with dependencies"],
  talk: "We never hand the agent 'build the feature'. We hand it four small, testable slices, each of which works end to end on its own, and a person approves that breakdown first.",
  ex: `
<div class="terminal rise" style="margin-bottom:12px"><div class="th"><i></i><i></i><i></i><span>your Copilot CLI</span></div><pre><span class="c-dim">$</span> git-loopy plan https://github.com/your-org/octocat-supply/issues/41</pre></div>
<div class="g2">
  <div class="col">
    <div class="lab rise">Vertical, not horizontal</div>
    <div class="layers rise">
      <div></div><div class="lh">#42</div><div class="lh">#43</div><div class="lh">#44</div><div class="lh">#45</div>
      <div class="ll" style="grid-column:1;grid-row:2">UI</div><div class="ll" style="grid-column:1;grid-row:3">API</div><div class="ll" style="grid-column:1;grid-row:4">Data</div><div class="ll" style="grid-column:1;grid-row:5">Tests</div>
      <div class="vcol" style="grid-column:2;grid-row:2/6"></div><div class="vcol" style="grid-column:3;grid-row:2/6"></div><div class="vcol" style="grid-column:4;grid-row:2/6"></div><div class="vcol" style="grid-column:5;grid-row:2/6"></div>
      <div class="hband" style="grid-column:2/6;grid-row:3"><span>✗ horizontal</span></div>
    </div>
    <div class="note rise"><span class="ok">✓</span> Each ticket cuts through every layer and can be demoed alone.<br><span class="no">✗</span> Not "all the API first, then all the UI".</div>
  </div>
  <div class="col">
    <div class="lab rise">Blocking edges</div>
    <svg viewBox="0 0 400 210" class="rise" style="width:100%">
      <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#a78bfa"/></marker></defs>
      <g stroke="#a78bfa" stroke-width="2" fill="none" marker-end="url(#ah)">
        <path d="M118,105 C140,105 140,60 160,58"/><path d="M118,105 C140,105 140,150 160,152"/><path d="M262,58 L288,58"/>
      </g>
      <g font-family="Segoe UI,sans-serif" font-size="11.5">
        <rect x="14" y="82" width="104" height="46" rx="10" fill="#0e3b2c" stroke="#34d399" stroke-width="2"/>
        <text x="66" y="101" fill="#fff" font-weight="800" text-anchor="middle">#42 Status badge</text><text x="66" y="118" fill="#7ee2a8" text-anchor="middle">frontier · start now</text>
        <rect x="160" y="36" width="102" height="44" rx="10" fill="#141a45" stroke="#3d4690"/>
        <text x="211" y="55" fill="#fff" font-weight="800" text-anchor="middle">#43 Timeline</text><text x="211" y="71" fill="#9ba3cc" text-anchor="middle">blocked by #42</text>
        <rect x="160" y="130" width="102" height="44" rx="10" fill="#141a45" stroke="#3d4690"/>
        <text x="211" y="149" fill="#fff" font-weight="800" text-anchor="middle">#44 Status filter</text><text x="211" y="165" fill="#9ba3cc" text-anchor="middle">blocked by #42</text>
        <rect x="290" y="36" width="104" height="44" rx="10" fill="#141a45" stroke="#3d4690"/>
        <text x="342" y="55" fill="#fff" font-weight="800" text-anchor="middle">#45 Late alerts</text><text x="342" y="71" fill="#9ba3cc" text-anchor="middle">blocked by #43</text>
      </g>
    </svg>
    <div class="file rise"><div class="file-h">Issue #42 · Fulfillment status badge on Orders list</div><pre><b>## What to build</b>
Branch managers see a fulfillment status badge on every row of the Orders list.

<b>## Acceptance criteria</b>
- [ ] 2 of 3 lines delivered shows "Partially delivered"
- [ ] No deliveries shows "Pending"

<b>## Blocked by</b>
None, can start immediately</pre></div>
  </div>
</div>`
},
{
  n: 5, ph: "gate", t: 1.5, title: "Open the execution gate", sub: "/triage → ready-for-agent", lab: { dx: 0, dy: 186, a: "middle" }, lead: true,
  lede: "A human decides which issues the agent may work on, by applying one label.",
  owners: [["h", "Loop engineer", "makes the call"]],
  what: [
    "<code>/triage</code> checks each ticket is actionable: clear <i>What to build</i>, testable acceptance criteria, known blockers.",
    "Approved tickets get [[ready-for-agent]], the only door into the autonomous loop.",
    "Optional human assertions: [[priority]] moves a ticket to the front of the order, [[parallel-safe]] lets it run alongside others, and a <code>task-type:*</code> label picks its [[Agent profile]] (otherwise it's inferred).",
    "Anything needing a human decision gets <code>needs-info</code> and stays out. Specs, planning documents, and planning- or review-typed issues never run, even if labeled."
  ],
  why: "The label is a delegation decision, not a guess by the tool. You decide exactly which issues the agent works on.",
  skills: ["/triage"],
  io: ["Draft tickets", "The ready-for-agent Pool"],
  talk: "This is the control point. Nothing reaches the agent unless a person put this label on it, and #45 shows the gate saying no.",
  ex: `
<table class="tbl rise">
  <tr><th>Ticket</th><th>What to build</th><th>Acceptance criteria</th><th>Decision</th></tr>
  <tr class="rise"><td><b>#42</b> Status badge</td><td class="ok">✓</td><td class="ok">✓</td><td><span class="lbl rfa">ready-for-agent</span> <span class="lbl spec">task-type:implementation</span></td></tr>
  <tr class="rise"><td><b>#43</b> Delivery timeline</td><td class="ok">✓</td><td class="ok">✓</td><td><span class="lbl rfa">ready-for-agent</span> <span class="c-dim" style="font-size:12px">waits on #42</span></td></tr>
  <tr class="rise"><td><b>#44</b> Status filter</td><td class="ok">✓</td><td class="ok">✓</td><td><span class="lbl rfa">ready-for-agent</span> <span class="c-dim" style="font-size:12px">waits on #42</span></td></tr>
  <tr class="rise"><td><b>#45</b> Late alerts</td><td class="ok">✓</td><td class="no">✗ "late" is undefined</td><td><span class="lbl ni">needs-info</span></td></tr>
</table>
<div class="g2" style="margin-top:14px">
  <div class="card rise"><div class="card-h">🚪 Through the gate</div><p style="margin:0">#42, #43, #44 enter the <span class="gl" data-term="Pool">Pool</span>. Code still respects blockers: #43 and #44 wait until #42 is closed.</p></div>
  <div class="card rise"><div class="card-h">✋ Held back</div><p style="margin:0">#45 needs a business decision ("how late is late?"). It stays out of the loop until a human answers.</p></div>
</div>`
}
];
