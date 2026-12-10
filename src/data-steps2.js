STEPS.push(
{
  n: 6, ph: "exec", t: 1.68, title: "Start the Run", sub: "git-loopy", lab: { dx: -18, dy: -46, a: "middle" },
  lede: "Launch git-loopy and step back. It works the Pool one bounded unit at a time.",
  owners: [["h", "Loop engineer", "launches & supervises"], ["o", "Orchestrator (code)", "runs the loop"]],
  what: [
    "One-time setup: install the Python Runner, then <code>git-loopy init</code> records your scope, Task-type routing, and closed-world Skill policy.",
    "Start a [[Run]] with <code>git-loopy</code>, or <code>git-loopy 10</code> to cap it at 10 Iterations.",
    "Preflight checks <code>gh</code>, your issue-tracker setup, routing, and your Copilot [[Sandbox]] policy, and refuses rather than starting unsafely.",
    "On a terminal, the Run detaches and the live [[Dashboard]] attaches. Closing the terminal doesn't stop the Run; attach again any time."
  ],
  why: "The human moves from typing code to supervising a system, with every transition recorded as an event you can replay.",
  skills: ["git-loopy CLI", "Copilot SDK", "gh", "git"],
  io: ["ready-for-agent Pool + Config", "A Run with a live Dashboard and an event log"],
  talk: "From here the agent works on its own, but it's never a black box. Everything shows up live on the Dashboard and in a replayable event log, and the Run refuses to start if the safety settings aren't met.",
  ex: `
<div class="terminal rise"><div class="th"><i></i><i></i><i></i><span>octocat-supply · illustrative output</span></div><pre><span class="c-dim">$</span> <b>git-loopy 10</b>
<span class="c-v">git-loopy</span> · run <b>7f3a2c</b> · Python Runner
routing   per Task type · Skill policy: project
preflight <span class="c-g">✓</span> gh authenticated   <span class="c-g">✓</span> issue tracker configured
          <span class="c-g">✓</span> Copilot Sandbox policy met   <span class="c-g">✓</span> AGENTS.md loops declared
attached  · closing this terminal won't stop the Run
<span class="c-b">Iteration 1</span> · collecting ready-for-agent Pool…</pre></div>
<div class="g2" style="margin-top:12px">
  <div class="card rise"><div class="card-h">🐍 Python Runner · active</div>Live Dashboard, Task-type routing, Agent profiles, Parallel mode, Copilot Sandbox support, and optional OpenTelemetry.</div>
  <div class="card rise"><div class="card-h">🐚 Bash &nbsp;·&nbsp; 💠 PowerShell · dormant</div>Retained at v0.11.2. Every runner shares one <span class="gl" data-term="Wrapper contract">Wrapper contract</span>, held in lockstep by a conformance suite.</div>
</div>
<div class="note rise" style="margin-top:12px">Every Run writes a replayable event log under <code>.git-loopy/logs/</code>. Every transition a Run makes gets an event.</div>`
},
{
  n: 7, ph: "exec", t: 2.0, title: "Complete one Iteration", sub: "repeats ×N", lab: { dx: 52, dy: -4, a: "start" }, big: true,
  lede: "Code binds one issue. A fresh Agent builds it. Code publishes it and closes the issue.",
  owners: [["o", "Orchestrator (code)", "binds, publishes, accounts"], ["a", "Agent", "does the engineering"]],
  what: [
    "<b>Collect the Pool</b> of eligible [[ready-for-agent]] issues.",
    "<b>Bind at [[Pickup]]</b>: code orders the Pool and binds one issue, then picks its [[Agent profile]] and model.",
    "<b>Recover context</b>: a fresh, memory-free Agent in its own [[Issue clone]] reads AGENTS.md, GLOSSARY.md, ADRs, the issue, and recent commits.",
    "<b>Build a vertical slice</b> with its profile's Skills (e.g. <code>/tdd</code>), then run the repo's [[Feedback loops]].",
    "<b>Commit</b> with <code>Closes #N</code>. Code then saves leftovers as a [[Checkpoint]], publishes onto base, closes the issue, and charges a [[Strike]] if the session ended badly."
  ],
  why: "Deterministic steps (choosing, publishing, closing, counting) belong to code. The Agent spends its judgment only where judgment is needed, one bounded issue at a time.",
  skills: ["/tdd", "/diagnosing-bugs", "/prototype", "/codebase-design"],
  io: ["One bound issue + last 5 commits", "Published commits + a verified closed issue"],
  talk: "Think of each Iteration as code handing one ticket to a brand-new engineer, who reads the docs, builds test-first, runs the checks, and commits. Then code ships it and closes the ticket. The engineer never ships their own work.",
  ex: `
<div class="lab rise">Iteration 1 on issue #42</div>
<div class="mini">
  <div class="o rise"><b>① Collect</b>Pool: #42 #43 #44</div>
  <div class="o rise"><b>② Bind</b>Pickup → #42 · implementation profile</div>
  <div class="a rise"><b>③ Recover</b>fresh Agent · own Issue clone</div>
  <div class="a rise"><b>④ Build</b>/tdd red → green ×2</div>
  <div class="a rise"><b>⑤ Verify</b>test · lint · build <span class="ok">✓</span></div>
  <div class="a rise"><b>⑥ Commit</b>Closes #42</div>
  <div class="o rise"><b>⑦ Publish</b>push → close → verify</div>
</div>
<div class="note rise" style="margin-top:12px"><b>Fresh context, every time.</b> Iteration 2 won't remember any of this. It reads the published commit and the closed issue instead. That's the <span class="gl" data-term="Memento Model">Memento Model</span>.</div>
<button class="drill rise" data-go="iteration">Drill into the Iteration →</button>`
},
{
  n: 8, ph: "judge", t: 2.58, title: "Repeat, then judge", sub: "review vs. spec", lab: { dx: 20, dy: -40, a: "start" },
  lede: "Iterations repeat until the work runs out. Then a human judges the result.",
  owners: [["o", "Orchestrator (code)", "repeats & stops"], ["h", "Loop engineer", "judges"]],
  what: [
    "Each new [[Iteration]] re-collects the [[Pool]] with a fresh context. Closed issues and commits carry state forward.",
    "An issue whose sessions keep ending badly is skipped once it has used its [[Strike]] budget (default 3). Other issues keep going.",
    "The Run ends when the work is done, the cap is hit, every remaining issue is skipped or blocked, or an account problem (quota or sign-in) stops it.",
    "The [[Loop engineer]] reviews the published result against the spec, acceptance criteria, and standards, then accepts it, reopens an issue, or slices a new one."
  ],
  why: "Autonomous execution does not outsource accountability. The human stays the judge, and every miss becomes a new, smaller ticket.",
  skills: ["/code-review", "/to-tickets", "/triage"],
  io: ["Published commits + closed issues", "Accepted value or new sliced issues"],
  talk: "The loop doesn't end with 'the AI said it's done'. It ends with us checking the result against the spec we wrote at the start. Anything off becomes a new small ticket.",
  ex: `
<div class="lab rise">The Run · 6 Iterations</div>
<div class="itl">
  <div class="itc closed rise"><small>ITER 1</small><b>#42 closed</b></div>
  <div class="itc advanced rise"><small>ITER 2</small><b>#43 advanced</b> + Checkpoint</div>
  <div class="itc closed rise"><small>ITER 3</small><b>#43 closed</b></div>
  <div class="itc strike rise"><small>ITER 4</small><b>#44 Strike 1/3</b> · will retry</div>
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
},
{
  n: 9, ph: "improve", t: 2.69, title: "Improve the workflow", sub: "/retro · routing · AGENTS.md", lab: { dx: -18, dy: 38, a: "end" },
  lede: "Fix the system that builds the code, not just the code.",
  owners: [["h", "Loop engineer", "improves the workflow"], ["o", "Every later Run", "inherits it"]],
  what: [
    "Every red gate, wasted Iteration, and mis-routed task is evidence about the workflow, not just about one branch.",
    "Fix it where it lives: sharpen the ticket shape or <code>GLOSSARY.md</code>, add a feedback loop to <code>AGENTS.md</code>, adjust Task-type routing, or tune a Skill.",
    "<code>/retro</code> reviews a session with you and suggests improvements to the agent's environment; <code>/set-task-models</code> tunes which model each Task type uses.",
    "Each improvement pays off in every later Run. That's meta-engineering."
  ],
  why: "A one-off conversation ends when the terminal closes and takes what it learned with it. A workflow you keep improving compounds: the next hundred Runs get cheaper and more reliable.",
  skills: ["/retro", "/set-task-models", "AGENTS.md", "GLOSSARY.md"],
  io: ["Evidence from the Run and the review", "A better workflow for every later Run"],
  talk: "This is the real shift. We're not just shipping a feature; we're improving the system that ships features, so the next hundred tickets go better than these four did.",
  ex: `
<table class="tbl rise">
  <tr><th>Evidence from this Run</th><th>Improve the workflow (not just the code)</th></tr>
  <tr class="rise"><td><span class="pill red">Strike</span> Iteration 4: seed data had no delivered orders</td><td>Add a seed-data check to the <code>AGENTS.md</code> feedback loops so no future ticket hits it</td></tr>
  <tr class="rise"><td><span class="pill orange">Checkpoint</span> #43 needed two Iterations</td><td>Slice smaller: separate "timeline data" and "timeline UI" tickets next time</td></tr>
  <tr class="rise"><td><span class="pill blue">Review</span> #43 showed UTC, not local time</td><td>Add "times shown in branch timezone" to <code>GLOSSARY.md</code> and the acceptance-criteria template</td></tr>
  <tr class="rise"><td><span class="pill violet">Cost</span> simple docs follow-ups used the top model</td><td>Route the <code>docs</code> Task type to a lighter model</td></tr>
</table>
<div class="note rise" style="margin-top:12px"><b>Coming next:</b> measured routing, which calibrates each Task type's model from what Runs actually cost and deliver, is in progress upstream.</div>
<button class="drill rise" data-go="concepts">Why this compounds →</button>`
}
);
