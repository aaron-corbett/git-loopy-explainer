const SUBS = [
{
  ico: "📥", w: "o", title: "Collect the Pool",
  lede: "Code gathers the only issues the agent is allowed to work.",
  what: [
    "Lists every open issue labeled [[ready-for-agent]] with <code>gh issue list</code>.",
    "Keeps only issues whose body has both <code>## What to build</code> and <code>## Acceptance criteria</code>.",
    "Excludes specs and planning documents, and any issue typed <code>task-type:planning</code> or <code>task-type:review</code>, even if labeled."
  ],
  why: "The agent is only ever offered approved, fully specified work. If it isn't in the Pool, it isn't on the table this Iteration.",
  ex: `
<div class="terminal rise"><div class="th"><i></i><i></i><i></i><span>Orchestrator</span></div><pre><span class="c-dim">$</span> gh issue list --label ready-for-agent --state open</pre></div>
<table class="tbl rise" style="margin-top:10px">
  <tr><th>Issue</th><th>Label</th><th>Required sections</th><th>Result</th></tr>
  <tr class="rise"><td>#41 Spec: Order fulfillment status</td><td><span class="lbl spec">spec</span></td><td class="c-dim">n/a</td><td><span class="pill dim">excluded · spec</span></td></tr>
  <tr class="rise"><td>#42 Fulfillment status badge</td><td><span class="lbl rfa">ready-for-agent</span></td><td class="ok">✓ ✓</td><td><span class="pill green">in Pool</span></td></tr>
  <tr class="rise"><td>#43 Delivery timeline</td><td><span class="lbl rfa">ready-for-agent</span></td><td class="ok">✓ ✓</td><td><span class="pill green">in Pool</span></td></tr>
  <tr class="rise"><td>#44 Filter by status</td><td><span class="lbl rfa">ready-for-agent</span></td><td class="ok">✓ ✓</td><td><span class="pill green">in Pool</span></td></tr>
  <tr class="rise"><td>#45 Late alerts</td><td><span class="lbl ni">needs-info</span></td><td class="c-dim">n/a</td><td><span class="pill dim">not collected</span></td></tr>
</table>
<div class="note rise" style="margin-top:10px">Even a labeled issue is skipped unless it has <b>What to build</b> and <b>Acceptance criteria</b>, so a half-written ticket can't slip through.</div>`
},
{
  ico: "🎯", w: "o", title: "Bind the issue at Pickup",
  lede: "Code, not the agent, decides what gets worked next.",
  what: [
    "Orders the Pool: [[priority]]-labeled issues first, then oldest first.",
    "Walks that order and binds the first issue it can admit. Blocked issues are passed over and reported; a skip costs no Strike.",
    "Takes a [[Lease]] so no other Run works the same issue, resolves its [[Task type]] to an [[Agent profile]] and a model, and only then starts the Agent.",
    "The Agent's [[Working marker]] confirms the binding. A marker naming a different issue is recorded, not obeyed."
  ],
  why: "Ordering and assignment are deterministic, so code owns them: repeatable, auditable, and free of model cost.",
  ex: `
<div class="g2">
  <div class="col">
    <div class="lab rise">Ordered Pool</div>
    <div class="ladder">
      <div class="hit rise"><b>1</b>#42 Status badge <span class="c-dim">· oldest · unblocked</span><span class="pill green" style="margin-left:auto">bound</span></div>
      <div class="rise"><b>2</b>#43 Delivery timeline <span class="pill dim" style="margin-left:auto">blocked by #42</span></div>
      <div class="rise"><b>3</b>#44 Status filter <span class="pill dim" style="margin-left:auto">blocked by #42</span></div>
    </div>
    <div class="card rise" style="margin-top:6px"><div class="card-h">⚙️ Binding for #42</div>
      Task type <code>implementation</code> → <b>implementation</b> profile (preloads <code>/tdd</code>)<br>Model + effort from routing · Lease <span class="ok">✓</span></div>
  </div>
  <div class="col">
    <div class="lab rise">Agent confirms</div>
    <div class="rise"><span class="marker">&lt;working issue=42&gt;</span></div>
    <table class="q rise" style="font-family:var(--mono);font-size:12px;margin-top:6px">
      <tr class="arow"><td>#42</td><td>Fulfillment status badge</td><td><span class="stt active">active</span></td><td>00:02</td></tr>
      <tr><td>#43</td><td>Delivery timeline</td><td><span class="stt queued">queued</span></td><td></td></tr>
    </table>
    <div class="note rise">Before this, agents picked their own work from the Pool. Now the choice is made in code before the session starts.</div>
  </div>
</div>`
},
{
  ico: "🧠", w: "a", title: "Recover the context",
  lede: "A fresh Agent rebuilds its understanding from the repo, not from memory.",
  what: [
    "Every Agent starts with a fresh context. Harness memory is disabled and reading other sessions' history is refused. This is the [[Memento Model]].",
    "It works in its own [[Issue clone]], inside the Copilot [[Sandbox]] when your policy enables it.",
    "It reads <code>AGENTS.md</code>, <code>GLOSSARY.md</code>, relevant ADRs, the issue and its comments, and recent commits, and stress-tests any non-trivial plan against them."
  ],
  why: "No drift, no stale assumptions, no ever-growing conversation. Each attempt starts sharp, inside the [[Smart Zone]].",
  ex: `
<div class="g2">
  <div class="col">
    <div class="lab rise">What the Agent reads</div>
    <div class="files">
      <div class="rise"><span>Run instructions + profile</span><span>✓ how to behave</span></div>
      <div class="rise"><span>AGENTS.md</span><span>✓ feedback loop commands</span></div>
      <div class="rise"><span>GLOSSARY.md</span><span>✓ "Fulfillment status"</span></div>
      <div class="rise"><span>docs/adr/0007-…</span><span>✓ derive at read time</span></div>
      <div class="rise"><span>Issue #42 + comments</span><span>✓ acceptance criteria</span></div>
      <div class="rise"><span>last 5 commits</span><span>✓ what's already done</span></div>
    </div>
  </div>
  <div class="col">
    <div class="lab rise">Context fill after reading</div>
    <div class="gauge rise"><i style="width:18%"></i><span class="cue" style="left:50%"></span></div>
    <div class="cite rise">18% · well inside the Smart Zone</div>
    <div class="note rise" style="margin-top:10px"><b>What it does NOT get:</b> any earlier session's transcript, memory, or scratch notes. If something matters, it must live in a commit, an issue, or a doc.</div>
  </div>
</div>`
},
{
  ico: "🧪", w: "a", title: "Build a vertical slice",
  lede: "Its Agent profile supplies the right Skills; it builds one behavior at a time, test first.",
  what: [
    "The [[Agent profile]] preloads its Required Skills and allows only its Permitted Skills. Anything outside your Skill policy or the profile is refused.",
    "<code>/tdd</code>: one failing test → minimal code → green → next behavior. Never all the tests first.",
    "Stays inside the area the issue touches; no grand tour of the codebase."
  ],
  why: "Test-first vertical slices produce small, proven increments, and the tests become the safety net for every later Iteration.",
  ex: `
<div class="g2">
  <div class="col">
    <div class="lab rise">Agent profiles (by Task type)</div>
    <table class="tbl rise">
      <tr><th>Profile</th><th>Preloaded</th><th>On demand</th></tr>
      <tr style="background:rgba(139,92,246,.12)"><td><b>implementation</b> (#42)</td><td><code>/tdd</code></td><td><code>/prototype</code> <code>/codebase-design</code></td></tr>
      <tr><td>bugfix</td><td><code>/diagnosing-bugs</code> <code>/tdd</code></td><td><code>/codebase-design</code></td></tr>
      <tr><td>test</td><td><code>/tdd</code></td><td>—</td></tr>
      <tr><td>docs · chore</td><td>—</td><td>—</td></tr>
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
    "Runs the [[Feedback loops]] declared in <code>AGENTS.md</code> that the change touched: tests, type checks, lint, build.",
    "Checks every acceptance criterion on the issue.",
    "Anything fails or a criterion is unmet? Back to building. No finishing commit until it's green."
  ],
  why: "Stack-agnostic quality gates: git-loopy doesn't care whether you use npm, pytest, or Maven. It uses your definition of done, so declare your loops before the first Run.",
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
    <div class="note rise">A repository that declares no runnable loop can't be gated, so autonomous work has nothing to prove itself against.</div>
  </div>
</div>`
},
{
  ico: "📝", w: "a", title: "Commit, don't ship",
  lede: "The Agent commits its work and stops. It never pushes, closes, or relabels.",
  what: [
    "Commits with a closing keyword (<code>Closes #42</code>) when finished, or <code>Refs #42</code> for partial work, plus key decisions, files changed, and follow-ups.",
    "Its final sequence: re-read the issue, make sure everything is committed, end the turn.",
    "It does <b>not</b> run <code>gh issue close</code>, push, or change labels. Shipping is the Run's job."
  ],
  why: "Separating the author from the publisher means no Agent can declare its own work done. The closing keyword tells code whether the work is finished or partial.",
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
    <div class="lab rise">Agent's final sequence</div>
    <div class="seq">
      <div class="rise"><span><code>gh issue view 42</code> → still open, still ready-for-agent</span></div>
      <div class="rise"><span>Everything committed with <code>Closes #42</code></span></div>
      <div class="rise"><span>End the turn. <span class="c-dim">No push. No close. No relabel.</span></span></div>
    </div>
    <div class="note rise">Partial work says <b>Refs #N</b>, so nothing can close early.</div>
  </div>
</div>`
},
{
  ico: "📤", w: "o", title: "Publish, close & account",
  lede: "Code ships the work, closes the issue only once it has landed, and keeps score.",
  what: [
    "Leftover edits? Saved as a [[Checkpoint]] on the Iteration's own branch. It never closes an issue and never counts as progress.",
    "<b>Publish:</b> merge the Iteration's commits onto base and push. A conflict or failed push publishes nothing and closes nothing.",
    "<b>Close only after publication lands</b>, with a comment linking the commit, then re-read the issue to verify.",
    "<b>Account:</b> a bad session ending charges that issue one [[Strike]]; at 3 it's skipped for this Run. Then the next Iteration starts fresh."
  ],
  why: "Agents never ship their own work, and an issue is only marked done after code has verified the change actually landed.",
  ex: `
<div class="g2">
  <div class="col">
    <div class="lab rise">End of Iteration 1</div>
    <div class="review">
      <div class="rise"><span class="ic c-b">1</span><span><b>Leftover edits?</b> None → no Checkpoint <span class="c-dim">(Iteration 2 will need one)</span></span></div>
      <div class="rise"><span class="ic c-b">2</span><span><b>Publish</b> a1c9e2f onto <code>main</code> and push <span class="ok">✓</span></span></div>
      <div class="rise"><span class="ic c-b">3</span><span><b>Close #42</b> with a link to the commit → re-read → <span class="ok">CLOSED ✓</span></span></div>
      <div class="rise"><span class="ic c-b">4</span><span><b>Progress?</b> Agent commit + closure → no Strike</span></div>
    </div>
  </div>
  <div class="col">
    <div class="lab rise">Summary after Iteration 1</div>
    <div class="sum rise" style="grid-template-columns:repeat(3,1fr)">
      <div><small>COMMITS</small><b>1</b></div><div><small>CLOSURES</small><b>1</b></div><div><small>STRIKES</small><b>0</b></div>
      <div><small>CHECKPOINTS</small><b>0</b></div><div><small>SKILLS</small><b>/tdd</b></div><div><small>NEXT</small><b>Iter 2</b></div>
    </div>
    <div class="note rise" style="margin-top:10px">Then the cycle restarts at <b>Collect the Pool</b> with a brand-new Agent. #43 and #44 are now unblocked.</div>
  </div>
</div>
<button class="drill rise" data-go="run">Watch a full Run →</button>`
}
];
