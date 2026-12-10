const SUBS = [
{
  ico: "📥", w: "o", title: "Collect the Pool",
  lede: "The Orchestrator gathers the only issues the agent is allowed to work.",
  what: [
    "Lists every open issue labeled [[ready-for-agent]] with <code>gh issue list</code>.",
    "Keeps only issues whose body has both <code>## What to build</code> and <code>## Acceptance criteria</code>. Bare specs are skipped.",
    "Hands the [[Pool]], the last 5 commits, and <code>PROMPT.md</code> to a <b>brand-new</b> Copilot agent session."
  ],
  why: "The agent is only offered approved work. If it isn't in the Pool, it isn't on the table this Iteration.",
  ex: `
<div class="terminal rise"><div class="th"><i></i><i></i><i></i><span>Orchestrator</span></div><pre><span class="c-dim">$</span> gh issue list --label ready-for-agent --state open</pre></div>
<table class="tbl rise" style="margin-top:10px">
  <tr><th>Issue</th><th>Label</th><th>Required sections</th><th>Result</th></tr>
  <tr class="rise"><td>#41 Spec: Order fulfillment status</td><td><span class="lbl spec">spec</span></td><td class="c-dim">n/a</td><td><span class="pill dim">not collected</span></td></tr>
  <tr class="rise"><td>#42 Fulfillment status badge</td><td><span class="lbl rfa">ready-for-agent</span></td><td class="ok">✓ ✓</td><td><span class="pill green">in Pool</span></td></tr>
  <tr class="rise"><td>#43 Delivery timeline</td><td><span class="lbl rfa">ready-for-agent</span></td><td class="ok">✓ ✓</td><td><span class="pill green">in Pool</span></td></tr>
  <tr class="rise"><td>#44 Filter by status</td><td><span class="lbl rfa">ready-for-agent</span></td><td class="ok">✓ ✓</td><td><span class="pill green">in Pool</span></td></tr>
  <tr class="rise"><td>#45 Late alerts</td><td><span class="lbl ni">needs-info</span></td><td class="c-dim">n/a</td><td><span class="pill dim">not collected</span></td></tr>
</table>
<div class="note rise" style="margin-top:10px">Discriminator: even a labeled issue is skipped unless it has <b>What to build</b> and <b>Acceptance criteria</b>, so a half-written ticket can't slip through.</div>`
},
{
  ico: "🎯", w: "a", title: "Declare the Active issue",
  lede: "The agent picks exactly one issue and announces it before doing anything else.",
  what: [
    "Picks by priority: critical bugs → dev infrastructure → tracer bullets → polish → refactors.",
    "Skips tickets whose blockers aren't closed yet.",
    "Emits a [[Working marker]] such as <code>&lt;working issue=42&gt;</code>. The [[Dashboard]] lights up the row and starts its timer. The first marker binds the whole Iteration."
  ],
  why: "One issue per Iteration keeps the blast radius small and makes every minute of work attributable to a specific ticket.",
  ex: `
<div class="g2">
  <div class="col">
    <div class="lab rise">Priority order (from PROMPT.md)</div>
    <div class="ladder">
      <div class="rise"><b>1</b>Critical bugfixes <span class="c-dim">→ /diagnosing-bugs</span></div>
      <div class="rise"><b>2</b>Development infrastructure</div>
      <div class="hit rise"><b>3</b>Tracer bullets for new features <span class="pill violet" style="margin-left:auto">#42</span></div>
      <div class="rise"><b>4</b>Polish and quick wins</div>
      <div class="rise"><b>5</b>Refactors <span class="c-dim">→ /codebase-design</span></div>
    </div>
  </div>
  <div class="col">
    <div class="lab rise">Blockers</div>
    <div class="note rise">#43 blocked by #42 · #44 blocked by #42<br>→ only <b>#42</b> is selectable right now</div>
    <div class="lab rise" style="margin-top:6px">Working marker</div>
    <div class="rise"><span class="marker">&lt;working issue=42&gt;</span></div>
    <table class="q rise" style="font-family:var(--mono);font-size:12px;margin-top:6px">
      <tr class="arow"><td>#42</td><td>Fulfillment status badge</td><td><span class="stt active">active</span></td><td>00:02</td></tr>
      <tr><td>#43</td><td>Delivery timeline</td><td><span class="stt queued">queued</span></td><td></td></tr>
    </table>
  </div>
</div>`
},
{
  ico: "🧠", w: "a", title: "Recover the context",
  lede: "A fresh agent rebuilds its understanding from the repo, not from memory.",
  what: [
    "The agent has <b>no memory</b> of earlier Iterations, on purpose. This is the [[Memento Model]].",
    "It reads <code>AGENTS.md</code>, <code>CONTEXT.md</code>, relevant ADRs, the issue and its comments, and recent commits.",
    "Before a non-trivial plan, it stress-tests the plan against the domain docs."
  ],
  why: "No drift, no stale assumptions, no ever-growing conversation. Each attempt starts sharp, inside the [[Smart Zone]].",
  ex: `
<div class="g2">
  <div class="col">
    <div class="lab rise">What the agent reads</div>
    <div class="files">
      <div class="rise"><span>PROMPT.md</span><span>✓ how to behave</span></div>
      <div class="rise"><span>AGENTS.md</span><span>✓ feedback loop commands</span></div>
      <div class="rise"><span>CONTEXT.md</span><span>✓ "Fulfillment status"</span></div>
      <div class="rise"><span>docs/adr/0007-…</span><span>✓ derive at read time</span></div>
      <div class="rise"><span>Issue #42 + comments</span><span>✓ acceptance criteria</span></div>
      <div class="rise"><span>git log -5</span><span>✓ what's already done</span></div>
    </div>
  </div>
  <div class="col">
    <div class="lab rise">Context fill after reading</div>
    <div class="gauge rise"><i style="width:18%"></i><span class="cue" style="left:50%"></span></div>
    <div class="cite rise">18% · well inside the Smart Zone (ceiling cue at 50%)</div>
    <div class="note rise" style="margin-top:10px"><b>What it does NOT get:</b> the chat transcript from Iteration 1, scratch notes, or a summary of "what we were thinking". If it matters, it must live in a commit, an issue, or a doc.</div>
  </div>
</div>`
},
{
  ico: "🧪", w: "a", title: "Build a vertical slice",
  lede: "Route to the right skill, then build one behavior at a time, test first.",
  what: [
    "Skill routing: <code>/diagnosing-bugs</code> for hard bugs, <code>/prototype</code> for uncertain designs, <code>/tdd</code> for implementation, <code>/codebase-design</code> for refactors.",
    "<code>/tdd</code>: one failing test → minimal code → green → next behavior. Never all the tests first.",
    "Stays inside the area the issue touches; no grand tour of the codebase."
  ],
  why: "Test-first vertical slices produce small, proven increments, and the tests become the safety net for every later Iteration.",
  ex: `
<div class="g2">
  <div class="col">
    <div class="lab rise">Skill routing</div>
    <table class="tbl rise">
      <tr><th>Task type</th><th>Skill</th></tr>
      <tr><td>Hard bug</td><td><code>/diagnosing-bugs</code></td></tr>
      <tr><td>Uncertain state or UI</td><td><code>/prototype</code> then <code>/tdd</code></td></tr>
      <tr style="background:rgba(139,92,246,.12)"><td><b>Tracer bullet (#42)</b></td><td><code>/tdd</code></td></tr>
      <tr><td>Refactor</td><td><code>/codebase-design</code> then <code>/tdd</code></td></tr>
    </table>
  </div>
  <div class="col">
    <div class="lab rise">/tdd cycle on #42</div>
    <div class="tdd">
      <div class="r rise">✗ RED · deriveFulfillmentStatus › 2 of 3 lines delivered → "Partially delivered"</div>
      <div class="g rise">✓ GREEN · minimal deriveFulfillmentStatus()</div>
      <div class="r rise">✗ RED · no deliveries → "Pending"</div>
      <div class="g rise">✓ GREEN</div>
      <div class="r rise">✗ RED · Orders list renders a badge per order</div>
      <div class="g rise">✓ GREEN · OrderStatusBadge wired into list</div>
      <div class="f rise">↻ REFACTOR · tidy, tests stay green</div>
    </div>
  </div>
</div>`
},
{
  ico: "✅", w: "a", title: "Run feedback loops",
  lede: "Prove it works using the repository's own checks, the same ones a human would run.",
  what: [
    "Runs the [[Feedback loops]] from <code>AGENTS.md</code> that the change touched: tests, type checks, lint, build.",
    "Checks every acceptance criterion on the issue.",
    "Anything fails or a criterion is unmet? Back to building. No commit until it's green."
  ],
  why: "Stack-agnostic quality gates: git-loopy doesn't care if you use npm, pytest, or Maven. It uses your definition of done.",
  ex: `
<div class="g2">
  <div class="col">
    <div class="file rise"><div class="file-h">AGENTS.md · Feedback loops</div><pre>| Loop       | Command          |
|------------|------------------|
| Tests      | npm test         |
| Lint       | npm run lint     |
| Build      | npm run build    |</pre></div>
    <div class="terminal rise"><div class="th"><i></i><i></i><i></i><span>agent shell</span></div><pre><span class="c-dim">$</span> npm test        <span class="c-g">✓ 48 passed</span>
<span class="c-dim">$</span> npm run lint    <span class="c-g">✓ 0 problems</span>
<span class="c-dim">$</span> npm run build   <span class="c-g">✓ built</span></pre></div>
  </div>
  <div class="col">
    <div class="lab rise">Acceptance criteria · #42</div>
    <div class="review">
      <div class="rise"><span class="ic ok">☑</span>2 of 3 lines delivered shows "Partially delivered"</div>
      <div class="rise"><span class="ic ok">☑</span>No deliveries shows "Pending"</div>
      <div class="rise"><span class="ic ok">☑</span>All lines delivered shows "Delivered"</div>
    </div>
    <div class="note rise">Not met? The agent loops back to <b>Build</b>. It doesn't get to declare victory early.</div>
  </div>
</div>`
},
{
  ico: "📝", w: "a", title: "Commit & close",
  lede: "Persist the work with a traceable commit and close the issue, verified.",
  what: [
    "Commits with a closing keyword (<code>Closes #42</code>) plus key decisions, files changed, and follow-ups.",
    "Runs the FINAL SEQUENCE: re-fetch state → <code>gh issue close</code> with a summary comment → verify it reads <code>CLOSED</code>.",
    "Backstop: if the agent forgets, the [[Orchestrator]] closes issues referenced by <code>Closes/Fixes/Resolves #N</code>, but <b>only</b> if they were in this Iteration's Pool.",
    "Partial work uses <code>Refs #N</code> so nothing closes early."
  ],
  why: "Every change is traceable from ticket → commit → closure comment, and the runner's auto-close backstop only touches issues from this Iteration's Pool.",
  ex: `
<div class="g2">
  <div class="terminal rise"><div class="th"><i></i><i></i><i></i><span>commit a1c9e2f</span></div><pre><b>feat(orders): fulfillment status badge on Orders list</b>

<span class="c-g">Closes #42</span>

Decisions: status derived at read time (ADR-0007);
  "Partially delivered" when some lines delivered.
Files: api/src/routes/order.ts,
  frontend/…/OrderStatusBadge.tsx, tests
Follow-ups: #43 can reuse deriveFulfillmentStatus()</pre></div>
  <div class="col">
    <div class="lab rise">FINAL SEQUENCE</div>
    <div class="seq">
      <div class="rise"><span><code>gh issue view 42</code> → still open, still ready-for-agent</span></div>
      <div class="rise"><span><code>gh issue close 42 --comment "Implemented in a1c9e2f…"</code></span></div>
      <div class="rise"><span><code>gh issue view 42</code> → <span class="ok">CLOSED</span> ✓</span></div>
    </div>
    <div class="note rise"><b>Backstop:</b> the Orchestrator scans new commits for close keywords, allow-listed to this Pool. The runner never closes or merges pull requests.</div>
  </div>
</div>`
},
{
  ico: "📊", w: "o", title: "Checkpoint, push & account",
  lede: "The Orchestrator makes sure nothing is lost, everything reaches the remote, and progress is measured.",
  what: [
    "Leftover uncommitted changes? It saves them in a [[Checkpoint]] commit, which never closes an issue and never counts as progress.",
    "Pushes new commits to the remote so work doesn't sit stranded on one machine. Push failures are reported as warnings.",
    "Progress = an agent commit or a closure. Neither? Record a [[Strike]]. 3 consecutive Strikes abort the Run (exit 1).",
    "Updates the Queue and Summary, then the next Iteration starts fresh."
  ],
  why: "Durability plus a stuck-detector: leftover work is saved and pushed, and a stuck loop stops instead of spinning.",
  ex: `
<div class="g2">
  <div class="col">
    <div class="lab rise">End-of-Iteration checks</div>
    <div class="review">
      <div class="rise"><span class="ic c-b">?</span><span><b>Worktree dirty?</b> No → no Checkpoint needed <span class="c-dim">(Iteration 2 will need one)</span></span></div>
      <div class="rise"><span class="ic c-b">?</span><span><b>New commits?</b> Yes → <code>git push</code> <span class="ok">✓</span></span></div>
      <div class="rise"><span class="ic c-b">?</span><span><b>Progress?</b> Agent commit + closure → <span class="ok">yes</span>, Strikes stay 0/3</span></div>
    </div>
  </div>
  <div class="col">
    <div class="lab rise">Summary after Iteration 1</div>
    <div class="sum rise" style="grid-template-columns:repeat(3,1fr)">
      <div><small>COMMITS</small><b>1</b></div><div><small>CLOSURES</small><b>1</b></div><div><small>STRIKES</small><b>0/3</b></div>
      <div><small>CHECKPOINTS</small><b>0</b></div><div><small>SKILLS</small><b>/tdd</b></div><div><small>NEXT</small><b>Iter 2</b></div>
    </div>
    <div class="note rise" style="margin-top:10px">Then the cycle restarts at <b>Collect the Pool</b> with a brand-new agent. #43 and #44 are now unblocked.</div>
  </div>
</div>
<button class="drill rise" data-go="run">Watch a full Run →</button>`
}
];
