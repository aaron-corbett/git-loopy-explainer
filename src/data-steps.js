const GLOSS = {
  "Loop engineer": "The human who designs, triages, and supervises the loop. Owns intent, domain language, issue slicing, acceptance criteria, guardrails, and final judgment.",
  "Run": "One invocation of git-loopy, spanning many Iterations until the work runs out, the Iteration cap is hit, or Strikes trip.",
  "Iteration": "One cycle: collect the Pool, a fresh agent works exactly one issue, then commit accounting and a progress check.",
  "Pool": "The open ready-for-agent issues (with What to build + Acceptance criteria) collected at the start of each Iteration and offered to the agent together.",
  "Active issue": "The single issue the agent is working in the current Iteration, self-selected from the Pool.",
  "Working marker": "The agent's up-front declaration, <working issue=N>, that binds the Iteration to its Active issue so time and output are attributed live.",
  "Strike": "An Iteration with no meaningful progress: no agent commit and no closure. Consecutive Strikes (default 3) abort the Run.",
  "Checkpoint": "A runner-authored commit that saves leftover uncommitted work at an Iteration boundary. It never closes an issue and never counts as progress.",
  "Queue": "The per-Run ledger of every issue seen in any Pool, each with a status: queued, active, advanced, closed, no-progress, gone.",
  "Dashboard": "The live interface: header, Queue, Activity, and Summary on one screen. Selecting a Queue row opens that issue's Log.",
  "Smart Zone": "The context range where models still reason well, roughly 100k tokens per focused session. Work is sliced so each attempt stays inside it.",
  "Memento Model": "Every Iteration starts with no memory. State survives only in reviewable artifacts: commits, issues, CONTEXT.md, and ADRs.",
  "Orchestrator": "The runner's loop logic (Python, Bash, or PowerShell): collects the Pool, runs the agent, backstops closures, Checkpoints, pushes, and counts Strikes.",
  "Tracer bullet": "A thin vertical slice through every layer (data, API, UI, tests) that is demoable on its own.",
  "ready-for-agent": "The triage label a human applies to say 'the agent may work this'. It is the only way into the Pool.",
  "Wrapper contract": "The language-neutral spec every Orchestrator implements, held in lockstep by a shared conformance suite in CI.",
  "Lane": "One concurrent execution slot in Parallel mode: its own git worktree, branch, and agent session.",
  "Integration": "Parallel mode's serialized stage: bring each finished Lane branch into the base branch one at a time, re-run feedback loops, then close the issue.",
  "parallel-safe": "An extra label a human adds alongside ready-for-agent to assert an issue is independent enough to run concurrently. Never inferred.",
  "Feedback loops": "The repository's own checks (tests, type checks, lint, build) listed in AGENTS.md and run before every commit.",
  "Context fill": "Live context-window occupancy for the current Iteration. It resets at every Iteration boundary.",
  "Spec": "The durable destination issue created by /to-spec: problem, user stories, implementation decisions, testing seams, and exclusions."
};

const PH = {
  plan:  { name: "Plan · Human-led",      c: "#4ea1ff" },
  gate:  { name: "Gate · Human decision", c: "#f59e0b" },
  exec:  { name: "Execute · Autonomous",  c: "#a78bfa" },
  judge: { name: "Judge · Human-led",     c: "#34d399" }
};

const OWN = { h: "🧑‍💻", a: "🤖", o: "⚙️" };

const STEPS = [
{
  n: 1, ph: "plan", t: 0.78, title: "Start with the vague idea", sub: "/intake · /grill-with-docs", lab: { dx: 0, dy: -48, a: "middle" },
  lede: "Turn a messy request into shared understanding before any code is written.",
  owners: [["h", "Loop engineer", "answers & decides"], ["a", "Agent", "interviews"]],
  what: [
    "<code>/intake</code> bundles scattered notes, threads, and screenshots into one grill-ready brief.",
    "<code>/grill-with-docs</code> interviews the [[Loop engineer]] one question at a time until no hidden decisions remain, writing settled terms into <code>CONTEXT.md</code>.",
    "Too big for one session? <code>/wayfinder</code> maps the fog into linked investigation tickets first."
  ],
  why: "Agents are fast but literal. Every ambiguity left here becomes a guess later. Grilling makes the decisions explicit while a human is still in the room.",
  skills: ["/intake", "/grill-me", "/grill-with-docs", "/wayfinder"],
  io: ["Notes, threads, tickets, screenshots", "Grill-ready brief + settled vocabulary"],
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
    <div class="file rise"><div class="file-h">CONTEXT.md</div><pre><span class="add">+ **Fulfillment status**: derived from an order's deliveries.
+   Pending · In transit · Partially delivered · Delivered
+   _Avoid_: shipping state, order state</span></pre></div>
  </div>
</div>`
},
{
  n: 2, ph: "plan", t: 0.95, title: "Buy evidence", sub: "/research · /prototype", lab: { dx: -34, dy: -6, a: "end" },
  lede: "Settle factual and behavioral questions with evidence, not confidence.",
  owners: [["h", "Loop engineer", "decides"], ["a", "Agent", "investigates & sketches"]],
  what: [
    "<code>/research</code> answers factual questions from primary sources (code, docs, APIs) and saves cited findings in the repo.",
    "<code>/prototype</code> builds a throwaway logic or UI sketch when running something is cheaper than another debate.",
    "Findings feed back into the grill. Evidence narrows the decision; it never replaces human judgment."
  ],
  why: "Cheap evidence now prevents expensive rework later. A ten-minute prototype can end a two-hour debate.",
  skills: ["/research", "/prototype", "/handoff"],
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
  n: 3, ph: "plan", t: 1.12, title: "Record the destination", sub: "/to-spec · CONTEXT.md · ADRs", lab: { dx: 0, dy: 46, a: "middle" },
  lede: "Write down where we're going in durable, reviewable artifacts.",
  owners: [["h", "Loop engineer", "approves"], ["a", "Agent", "drafts"]],
  what: [
    "<code>/to-spec</code> turns the conversation into a [[Spec]] issue: problem, user stories, implementation decisions, testing seams, and explicit exclusions.",
    "<code>CONTEXT.md</code> holds the shared vocabulary. ADRs in <code>docs/adr/</code> record consequential decisions and why.",
    "The spec is the destination that every later Iteration, and the final review, is judged against."
  ],
  why: "Conversations disappear; artifacts don't. Every future agent starts fresh and reads these, so intent survives without anyone re-explaining it.",
  skills: ["/to-spec", "/domain-modeling"],
  io: ["Shared understanding + evidence", "Spec issue #41, ADR, CONTEXT.md"],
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
    <div class="file rise"><div class="file-h">CONTEXT.md</div><pre>Fulfillment status · Delivery · Order line</pre></div>
    <div class="note rise">The spec is the <b>destination</b>. Tickets (next step) are the <b>route</b>.</div>
  </div>
</div>`
},
{
  n: 4, ph: "plan", t: 1.33, title: "Create the route", sub: "/to-tickets", lab: { dx: -24, dy: 46, a: "middle" },
  lede: "Slice the spec into small, independently verifiable tickets with explicit dependencies.",
  owners: [["a", "Agent", "proposes slices"], ["h", "Loop engineer", "approves breakdown"]],
  what: [
    "<code>/to-tickets</code> breaks the spec into [[Tracer bullet]] slices. Each cuts through every layer and is demoable on its own.",
    "Each ticket fits one fresh context window and states <code>## What to build</code>, <code>## Acceptance criteria</code>, and <code>## Blocked by</code>.",
    "The human checks granularity and blocking edges before anything is published."
  ],
  why: "Small slices keep the agent in its [[Smart Zone]] and make every result easy to verify. Blocking edges tell the loop what can run now.",
  skills: ["/to-tickets"],
  io: ["Spec #41", "Issues #42 to #45 with blocking edges"],
  talk: "We never hand the agent 'build the feature'. We hand it four small, testable slices, each of which works end to end on its own.",
  ex: `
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
    "Anything needing a human decision gets <code>needs-info</code> or <code>ready-for-human</code> and stays out.",
    "Optional: add [[parallel-safe]] to assert a ticket can run alongside others."
  ],
  why: "The label is a delegation decision, not a guess by the tool. You decide exactly which issues the agent works on.",
  skills: ["/triage"],
  io: ["Draft tickets", "The ready-for-agent Pool"],
  talk: "This is the control point. Nothing reaches the agent unless a person put this label on it, and #45 shows the gate saying no.",
  ex: `
<table class="tbl rise">
  <tr><th>Ticket</th><th>What to build</th><th>Acceptance criteria</th><th>Decision</th></tr>
  <tr class="rise"><td><b>#42</b> Status badge</td><td class="ok">✓</td><td class="ok">✓</td><td><span class="lbl rfa">ready-for-agent</span></td></tr>
  <tr class="rise"><td><b>#43</b> Delivery timeline</td><td class="ok">✓</td><td class="ok">✓</td><td><span class="lbl rfa">ready-for-agent</span> <span class="c-dim" style="font-size:12px">waits on #42</span></td></tr>
  <tr class="rise"><td><b>#44</b> Status filter</td><td class="ok">✓</td><td class="ok">✓</td><td><span class="lbl rfa">ready-for-agent</span></td></tr>
  <tr class="rise"><td><b>#45</b> Late alerts</td><td class="ok">✓</td><td class="no">✗ "late" is undefined</td><td><span class="lbl ni">needs-info</span></td></tr>
</table>
<div class="g2" style="margin-top:14px">
  <div class="card rise"><div class="card-h">🚪 Through the gate</div><p style="margin:0">#42, #43, #44 enter the <span class="gl" data-term="Pool">Pool</span>. The agent will still respect blockers: #43 and #44 wait until #42 is closed.</p></div>
  <div class="card rise"><div class="card-h">✋ Held back</div><p style="margin:0">#45 needs a business decision ("how late is late?"). It stays out of the loop until a human answers.</p></div>
</div>`
},
{
  n: 6, ph: "exec", t: 1.68, title: "Start the Run", sub: "git-loopy 10", lab: { dx: -18, dy: -46, a: "middle" },
  lede: "Launch git-loopy and step back. It works the Pool one Iteration at a time.",
  owners: [["h", "Loop engineer", "launches & supervises"], ["o", "Orchestrator", "runs the loop"]],
  what: [
    "One command starts a [[Run]]: <code>git-loopy</code> (unlimited) or <code>git-loopy 10</code> (cap at 10 Iterations).",
    "Config sets the model, reasoning effort, and the [[Strike]] limit (default 3).",
    "Pick a runner that fits your platform: Python (reference, live Dashboard), Bash, or PowerShell, all on one [[Wrapper contract]].",
    "Supervise live from the [[Dashboard]], or detach and let it run unattended."
  ],
  why: "The human moves from typing code to supervising a system, with every action observable and replayable from JSONL logs.",
  skills: ["git-loopy CLI", "Copilot SDK", "gh", "git"],
  io: ["ready-for-agent Pool + guardrails", "A Run with a live Dashboard and replay logs"],
  talk: "From here the agent works on its own, but it is never a black box. Everything shows up live on the Dashboard and in a replayable log.",
  ex: `
<div class="terminal rise"><div class="th"><i></i><i></i><i></i><span>octocat-supply · illustrative output</span></div><pre><span class="c-dim">$</span> <b>git-loopy 10</b>
<span class="c-v">git-loopy</span> · run <b>7f3a2c</b> · model claude-opus-4.8 · effort max
guardrails · max strikes <b>3</b> · iteration cap <b>10</b>
preflight  <span class="c-g">✓</span> gh authenticated  <span class="c-g">✓</span> issue tracker configured  <span class="c-g">✓</span> PROMPT.md
<span class="c-b">Iteration 1</span> · collecting ready-for-agent Pool…</pre></div>
<div class="g2" style="margin-top:12px">
  <div class="card rise"><div class="card-h">🐍 Python · reference</div>Live Textual Dashboard, model picker, cost estimates, optional OpenTelemetry, Parallel mode.</div>
  <div class="card rise"><div class="card-h">🐚 Bash &nbsp;·&nbsp; 💠 PowerShell</div>Same loop contract with streamed output. Conformance suite in CI keeps every runner in lockstep.</div>
</div>
<div class="note rise" style="margin-top:12px">Every Run writes <code>.git-loopy/logs/&lt;run&gt;.jsonl</code> (replayable events) and <code>.git-loopy/runs/&lt;run&gt;.json</code> (per-Iteration rollup).</div>`
},
{
  n: 7, ph: "exec", t: 2.0, title: "Complete one Iteration", sub: "repeats ×N", lab: { dx: 52, dy: -4, a: "start" }, big: true, drill: true,
  lede: "One fresh agent. One issue. One verified, committed slice.",
  owners: [["a", "Agent", "does the work"], ["o", "Orchestrator", "keeps the books"]],
  what: [
    "<b>Collect the Pool</b>: open [[ready-for-agent]] issues with the required sections.",
    "<b>Declare the Active issue</b>: pick exactly one and emit a [[Working marker]].",
    "<b>Recover context</b>: read AGENTS.md, CONTEXT.md, ADRs, the issue, and recent commits.",
    "<b>Build a vertical slice</b> with <code>/tdd</code>, then run the repo's [[Feedback loops]].",
    "<b>Commit &amp; close</b> with <code>Closes #N</code>; the Orchestrator Checkpoints leftovers, pushes, and accounts for progress."
  ],
  why: "Bounding each attempt to one issue in a fresh context is what keeps autonomous work small, focused, and reviewable.",
  skills: ["/tdd", "/diagnosing-bugs", "/prototype", "/codebase-design"],
  io: ["Pool + last 5 commits + PROMPT.md", "One closed issue, pushed commits"],
  talk: "Each Iteration is like handing one ticket to a brand-new engineer who reads the docs, does the work test-first, runs the checks, and closes the ticket. Then they leave and the next one starts fresh.",
  ex: `
<div class="lab rise">Iteration 1 on issue #42</div>
<div class="mini">
  <div class="o rise"><b>① Collect</b>Pool: #42 #43 #44</div>
  <div class="a rise"><b>② Declare</b><span class="c-y">&lt;working issue=42&gt;</span></div>
  <div class="a rise"><b>③ Recover</b>AGENTS · CONTEXT · ADR-0007</div>
  <div class="a rise"><b>④ Build</b>/tdd red → green ×2</div>
  <div class="a rise"><b>⑤ Verify</b>test · lint · build <span class="ok">✓</span></div>
  <div class="a rise"><b>⑥ Commit</b>Closes #42 · CLOSED</div>
  <div class="o rise"><b>⑦ Account</b>push · strikes 0/3</div>
</div>
<div class="note rise" style="margin-top:12px"><b>Fresh context, every time.</b> Iteration 2 won't remember any of this. It will read the commit and closed issue instead. That's the <span class="gl" data-term="Memento Model">Memento Model</span>.</div>
<button class="drill rise" data-go="iteration">Drill into the Iteration →</button>`
},
{
  n: 8, ph: "judge", t: 2.62, title: "Repeat, then judge", sub: "review vs. spec", lab: { dx: 34, dy: -38, a: "start" },
  lede: "Iterations repeat until the work runs out. Then a human judges the result.",
  owners: [["o", "Orchestrator", "repeats & stops"], ["h", "Loop engineer", "judges"]],
  what: [
    "Each new [[Iteration]] re-collects the [[Pool]] with a fresh context. Closed issues and commits carry state forward.",
    "The Run ends cleanly when the Pool is empty or the cap is hit, or aborts (exit 1) when consecutive [[Strike]]s show it's stuck.",
    "The [[Loop engineer]] reviews pushed commits against the spec, acceptance criteria, and standards: accept, reopen, or slice a new issue back through the gate."
  ],
  why: "Autonomous execution does not outsource accountability. The human stays the judge, and every miss becomes a new, smaller ticket.",
  skills: ["/code-review", "/to-tickets", "/triage"],
  io: ["Pushed commits + closed issues", "Accepted value or new sliced issues"],
  talk: "The loop doesn't end with 'the AI said it's done'. It ends with us checking the result against the spec we wrote at the start. Anything off becomes a new small ticket.",
  ex: `
<div class="lab rise">The Run · 6 Iterations</div>
<div class="itl">
  <div class="itc closed rise"><small>ITER 1</small><b>#42 closed</b></div>
  <div class="itc advanced rise"><small>ITER 2</small><b>#43 advanced</b> + Checkpoint</div>
  <div class="itc closed rise"><small>ITER 3</small><b>#43 closed</b></div>
  <div class="itc strike rise"><small>ITER 4</small><b>#44 Strike 1/3</b></div>
  <div class="itc closed rise"><small>ITER 5</small><b>#44 closed</b></div>
  <div class="itc exit rise"><small>ITER 6</small><b>Pool empty</b> · exit 0</div>
</div>
<div class="lab rise" style="margin-top:14px">Loop engineer review against spec #41</div>
<div class="review">
  <div class="rise"><span class="ic ok">✓</span><span><b>#42 Status badge</b>: matches acceptance criteria. Accepted.</span></div>
  <div class="rise"><span class="ic ok">✓</span><span><b>#44 Status filter</b>: accepted.</span></div>
  <div class="rise"><span class="ic c-o">↺</span><span><b>#43 Timeline</b>: shows UTC, branches expect local time. New slice <b>#46 "Show delivery times in branch timezone"</b> goes back through the gate.</span></div>
  <div class="rise"><span class="ic c-dim">…</span><span><b>#45 Late alerts</b>: still waiting on the "how late is late?" decision.</span></div>
</div>
<button class="drill rise" data-go="run">Watch this Run play out →</button>`
}
];
