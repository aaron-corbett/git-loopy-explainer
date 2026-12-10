const NS = "http://www.w3.org/2000/svg";
const PI = Math.PI, A = 430, CX = 500, CY = 215;
const TABS = ["loop", "iteration", "run", "guardrails", "parallel", "concepts"];
let cur = 0, curSub = 0, curTab = "loop", talkOpen = false;
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

function S(tag, attrs, parent, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
function L(t) { const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s; return [CX + A * c / d, CY + A * s * c / d]; }
function pd(t0, t1, n) {
  let d = "";
  for (let i = 0; i <= n; i++) { const p = L(t0 + (t1 - t0) * i / n); d += (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1); }
  return d;
}
function fmt(s) { return s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, t, l) => `<span class="gl" data-term="${t}">${l || t}</span>`); }
function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function stagger(root) { root.querySelectorAll(".rise").forEach((e, k) => e.style.setProperty("--d", Math.min(k * 55, 1400) + "ms")); }
function setHash(h) { history.replaceState(null, "", "#" + h); }

/* ---------- loop map ---------- */
function buildMap() {
  const svg = document.getElementById("loopmap");
  svg.setAttribute("viewBox", "-150 -24 1300 452");
  const defs = S("defs", {}, svg);
  const f = S("filter", { id: "glow", x: "-30%", y: "-30%", width: "160%", height: "160%" }, defs);
  S("feGaussianBlur", { stdDeviation: "7" }, f);
  const gl = S("linearGradient", { id: "gL", x1: "0", x2: "1" }, defs);
  S("stop", { offset: "0", "stop-color": "#38bdf8" }, gl); S("stop", { offset: "1", "stop-color": "#4ea1ff" }, gl);
  const gr = S("linearGradient", { id: "gR", x1: "0", x2: "1" }, defs);
  S("stop", { offset: "0", "stop-color": "#8b5cf6" }, gr); S("stop", { offset: "1", "stop-color": "#c084fc" }, gr);

  S("text", { x: 262, y: 206, class: "lobe-t", fill: "#4ea1ff" }, svg, "PLAN");
  S("text", { x: 262, y: 225, class: "lobe-s" }, svg, "human-led · plan, judge, improve");
  S("text", { x: 738, y: 206, class: "lobe-t", fill: "#a78bfa" }, svg, "EXECUTE");
  S("text", { x: 738, y: 225, class: "lobe-s" }, svg, "autonomous · one issue per Iteration");

  const left = pd(PI / 2, 1.5 * PI, 180), right = pd(1.5 * PI, 2.5 * PI, 180);
  S("path", { d: left, stroke: "#4ea1ff", "stroke-width": 18, fill: "none", opacity: .22, filter: "url(#glow)" }, svg);
  S("path", { d: right, stroke: "#8b5cf6", "stroke-width": 18, fill: "none", opacity: .3, filter: "url(#glow)" }, svg);
  S("path", { d: left, stroke: "url(#gL)", "stroke-width": 7, fill: "none", "stroke-linecap": "round" }, svg);
  S("path", { d: right, stroke: "url(#gR)", "stroke-width": 7, fill: "none", "stroke-linecap": "round" }, svg);

  [0.635, 0.745, 0.88, 1.045, 1.235, 1.43, 1.59, 1.84, 2.15, 2.42].forEach(tt => {
    const t = tt * PI, p = L(t), q = L(t + 0.01);
    const ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / PI;
    S("path", { d: "M-4,-5 L4,0 L-4,5", fill: "none", stroke: "#fff", "stroke-width": 2.2, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: .8, transform: `translate(${p[0].toFixed(1)},${p[1].toFixed(1)}) rotate(${ang.toFixed(1)})` }, svg);
  });

  const full = pd(PI / 2, 2.5 * PI, 360);
  for (let k = 0; k < (RM ? 0 : 6); k++) {
    const c = S("circle", { r: 3.4, fill: "#fff", opacity: .9 }, svg);
    S("animateMotion", { dur: "20s", repeatCount: "indefinite", begin: (-k * 20 / 6).toFixed(2) + "s", path: full }, c);
  }

  const pe = L(2.3 * PI);
  S("circle", { cx: pe[0], cy: pe[1], r: 8, fill: "#0c1131", stroke: "#a78bfa", "stroke-width": 2.5 }, svg);
  S("text", { x: pe[0] + 18, y: pe[1] + 26, class: "st-t", style: "font-size:13px" }, svg, "Run ends");
  S("text", { x: pe[0] + 18, y: pe[1] + 42, class: "st-s" }, svg, "Pool empty · cap · Strikes");

  STEPS.forEach((st, i) => {
    const [x, y] = L(st.t * PI), col = PH[st.ph].c, r = st.big ? 31 : 22;
    const g = S("g", { class: "st", tabindex: 0, role: "button", "aria-label": `Step ${st.n}: ${st.title}` }, svg);
    g.style.setProperty("--pc", col);
    if (st.ph === "gate") {
      S("rect", { x: x - 33, y: y - 33, width: 66, height: 66, rx: 12, fill: col, "fill-opacity": .3, class: "halo", transform: `rotate(45 ${x} ${y})` }, g);
      S("rect", { x: x - 22, y: y - 22, width: 44, height: 44, rx: 8, class: "node", stroke: col, transform: `rotate(45 ${x} ${y})` }, g);
    } else {
      S("circle", { cx: x, cy: y, r: r + 12, fill: col, "fill-opacity": .3, class: "halo" }, g);
      S("circle", { cx: x, cy: y, r: r, class: "node", stroke: col }, g);
    }
    if (st.big && !RM) {
      const ring = S("circle", { cx: x, cy: y, r: r + 8, fill: "none", stroke: col, "stroke-width": 2, "stroke-dasharray": "6 7", opacity: .85 }, g);
      S("animateTransform", { attributeName: "transform", type: "rotate", from: `0 ${x} ${y}`, to: `360 ${x} ${y}`, dur: "7s", repeatCount: "indefinite" }, ring);
    }
    S("text", { x: x, y: y + 1, class: "num" }, g, String(st.n));
    const lx = x + st.lab.dx, ly = y + st.lab.dy;
    if (st.lead) S("line", { x1: x, y1: y + 34, x2: x, y2: ly - 18, stroke: col, "stroke-width": 1.5, "stroke-dasharray": "3 4", opacity: .75 }, g);
    S("text", { x: lx, y: ly, class: "st-t", "text-anchor": st.lab.a }, g, st.title);
    S("text", { x: lx, y: ly + 17, class: "st-s", "text-anchor": st.lab.a }, g, st.sub);
    g.addEventListener("click", () => selectStep(i));
    g.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); selectStep(i); } });
  });
}

function selectStep(i) {
  cur = (i + STEPS.length) % STEPS.length;
  document.querySelectorAll("#loopmap .st").forEach((g, k) => g.classList.toggle("sel", k === cur));
  renderStep(cur);
  if (curTab === "loop") setHash("loop-" + (cur + 1));
}

function detailHTML(o) {
  return `
  <div class="d-head">
    <div class="d-num ${o.diamond ? "diamond" : ""}" style="${o.numStyle || ""}"><span>${o.num}</span></div>
    <div class="d-titles"><div class="d-phase">${o.phase}</div><h2>${o.title}</h2><p class="d-lede">${fmt(o.lede)}</p></div>
    <div class="d-nav"><button data-nav="-1" aria-label="Previous">←</button><span>${o.pos}</span><button data-nav="1" aria-label="Next">→</button></div>
  </div>
  <div class="d-body">
    <div class="d-left">
      <h4>What happens</h4><ul>${o.what.map(w => `<li>${fmt(w)}</li>`).join("")}</ul>
      <h4>Why it matters</h4><div class="why">${fmt(o.why)}</div>
      ${o.owners ? `<h4>Who owns it</h4><div class="owners">${o.owners.map(w => `<span class="own ${w[0]}"><i>${OWN[w[0]]}</i>${w[1]} <small>· ${w[2]}</small></span>`).join("")}</div>` : ""}
      ${o.skills ? `<h4>Skills &amp; tools</h4><div class="chips">${o.skills.map(s => `<span class="chip ${o.exec ? "p" : ""}">${s}</span>`).join("")}</div>` : ""}
      ${o.io ? `<h4>In → Out</h4><div class="io"><div class="box"><small>Input</small>${o.io[0]}</div><div class="arr">➜</div><div class="box"><small>Output</small>${o.io[1]}</div></div>` : ""}
      ${o.talk ? `<details class="talk" ${talkOpen ? "open" : ""}><summary>🎤 Presenter notes</summary><p>"${o.talk}"</p></details>` : ""}
    </div>
    <div class="d-right"><div class="ex-h">Example <span>· OctoCAT Supply (sample app): order fulfillment status</span></div>${fmt(o.ex)}</div>
  </div>
  <div class="d-foot">${o.prev ? `<button ${o.prev[0]}>← ${o.prev[1]}</button>` : "<span></span>"}${o.next ? `<button class="nx" ${o.next[0]}>${o.next[1]} →</button>` : ""}</div>`;
}

function renderStep(i) {
  const st = STEPS[i], ph = PH[st.ph], d = document.getElementById("step-detail");
  d.style.setProperty("--pc", ph.c);
  d.innerHTML = detailHTML({ num: st.n, diamond: st.ph === "gate", phase: ph.name, title: st.title, lede: st.lede, pos: `${st.n} / ${STEPS.length}`, what: st.what, why: st.why, owners: st.owners, skills: st.skills, exec: st.ph === "exec", io: st.io, talk: st.talk, ex: st.ex,
    prev: i > 0 ? ['data-nav="-1"', "Previous: " + STEPS[i - 1].title] : null,
    next: i < STEPS.length - 1 ? ['data-nav="1"', "Next: " + STEPS[i + 1].title] : ['data-go="run"', "Next: Watch a Run"] });
  stagger(d);
}

/* ---------- iteration drill-in ---------- */
function buildPipe() {
  const p = document.getElementById("pipe");
  p.innerHTML = SUBS.map((s, i) => `<div class="ps" data-sub="${i}" tabindex="0" style="--pc:${s.w === "o" ? "#38bdf8" : "#a78bfa"}"><div class="ico">${s.ico}</div><div class="l">7.${i + 1}</div><div class="t">${s.title}</div><span class="w ${s.w}">${s.w === "o" ? "⚙️ Orchestrator" : "🤖 Agent"}</span></div>`).join("") + `<div class="pipe-loop">↺ next Iteration: brand-new agent, back to 7.1</div>`;
  p.addEventListener("click", e => { const c = e.target.closest(".ps"); if (c) selectSub(+c.dataset.sub); });
  p.addEventListener("keydown", e => { const c = e.target.closest(".ps"); if (c && e.key === "Enter") selectSub(+c.dataset.sub); });
}
function selectSub(i) {
  curSub = (i + SUBS.length) % SUBS.length;
  document.querySelectorAll("#pipe .ps").forEach((c, k) => c.classList.toggle("sel", k === curSub));
  const s = SUBS[curSub], d = document.getElementById("sub-detail"), col = s.w === "o" ? "#38bdf8" : "#a78bfa";
  d.style.setProperty("--pc", col);
  d.innerHTML = detailHTML({ num: "7." + (curSub + 1), numStyle: "font-size:15px", phase: s.w === "o" ? "Orchestrator · deterministic code" : "Agent · engineering work", title: s.title, lede: s.lede, pos: `${curSub + 1} / ${SUBS.length}`, what: s.what, why: s.why, ex: s.ex,
    prev: curSub > 0 ? ['data-nav="-1"', "Previous: " + SUBS[curSub - 1].title] : ['data-go="loop-7"', "Back to the full loop"],
    next: curSub < SUBS.length - 1 ? ['data-nav="1"', "Next: " + SUBS[curSub + 1].title] : ['data-go="run"', "Next: Watch a Run"] });
  stagger(d);
  if (curTab === "iteration") setHash("iteration-" + (curSub + 1));
}

/* ---------- run simulation ---------- */
let tlCount = 0, simS, simI = 0, simTimer = null, simPlaying = false, simSpeed = 1, simPrevIter = 0;
const TAG = { orch: "orch", agent: "agent", skill: "skill", tool: "tool", git: "git", gh: "gh", mark: "marker", warn: "warn" };
function activate(s, n) { s.active = n; const r = s.rows[n]; r.st = "active"; r.it++; }
function closeRow(s, n) { s.rows[n].st = "closed"; s.closures++; }
function endIter(s, cls, txt, rowSt) {
  if (s.active) { const r = s.rows[s.active]; if (r.st === "active") r.st = rowSt || "advanced"; }
  s.active = null; s.timeline.push({ n: s.iter, cls, txt });
}
function hms(t) { const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return [h, m, s].map(v => String(v).padStart(2, "0")).join(":"); }
function mmss(t) { return t ? String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0") : ""; }
function setNarr(h) { document.getElementById("sim-nar").innerHTML = "<span>" + h + "</span>"; }

function simReset() {
  clearTimeout(simTimer); simPlaying = false; simI = 0; simPrevIter = 0; tlCount = 0;
  simS = { iter: 0, strikes: 0, commits: 0, closures: 0, checkpoints: 0, ctx: 0, clock: 9 * 3600, active: null, done: false, timeline: [], rows: {} };
  Object.keys(SIM_ROWS).forEach(k => simS.rows[k] = { t: SIM_ROWS[k], st: "queued", it: 0, time: 0, sk: 0 });
  document.getElementById("dash-a").innerHTML = `<div class="ln k-tool" style="opacity:1;translate:0 0"><span class="ts">09:00:00</span><span class="tg">ready</span><span class="tx">$ git-loopy 10  (press Play)</span></div>`;
  setNarr("Press <b>Play</b> to watch git-loopy work the OctoCAT Supply Pool, or <b>Step</b> through one event at a time.");
  simRender(); updPlay();
}
function addLog(k, t) {
  const a = document.getElementById("dash-a");
  if (simS.iter !== simPrevIter && simS.iter) {
    simPrevIter = simS.iter;
    const sep = document.createElement("div");
    sep.style.cssText = "color:#6b7299;font-size:11px;margin:6px 0 2px;border-top:1px dashed #1b2050;padding-top:4px";
    sep.textContent = "── Iteration " + simS.iter + " · fresh agent session ──";
    a.appendChild(sep);
  }
  const d = document.createElement("div");
  d.className = "ln k-" + k;
  d.innerHTML = `<span class="ts">${hms(simS.clock)}</span><span class="tg">${TAG[k]}</span><span class="tx">${esc(t)}</span>`;
  a.appendChild(d); a.scrollTop = a.scrollHeight;
}
function simStep() {
  if (simI >= SCRIPT.length) return false;
  const ev = SCRIPT[simI++];
  if (ev.fx) ev.fx(simS);
  if (ev.ctx != null) simS.ctx = ev.ctx;
  const secs = ev.secs || 5;
  simS.clock += secs;
  if (simS.active) simS.rows[simS.active].time += secs;
  if (ev.nar) setNarr(ev.nar);
  if (ev.log) addLog(ev.log[0], ev.log[1]);
  simRender();
  return true;
}
function simRender() {
  const s = simS, ctxCol = s.ctx >= 50 ? "#f87171" : s.ctx >= 40 ? "#fbbf24" : "#34d399";
  document.getElementById("dash-h").innerHTML = `<span class="br">git-loopy</span><span>run <b>7f3a2c</b></span><span>Iteration <b>${s.iter || "–"}</b> / 10</span><span>Strike budget <b>3</b> per issue</span><span class="ctx">Context fill <span class="gauge"><i style="width:${s.ctx}%;background:${ctxCol}"></i><span class="cue" style="left:50%"></span></span><b>${s.ctx}%</b></span>`;
  document.getElementById("dash-q").innerHTML = `<tr><th>Issue</th><th>Title</th><th>Status</th><th>Iter.</th><th>Strikes</th><th>Active</th></tr>` +
    Object.keys(s.rows).map(k => { const r = s.rows[k]; return `<tr class="${+k === s.active ? "arow" : ""}"><td>#${k}</td><td>${r.t}</td><td><span class="stt ${r.st}">${r.st}</span></td><td>${r.it || ""}</td><td style="color:${r.sk ? "#f87171" : "#4b5288"}">${r.sk}/3</td><td>${mmss(r.time)}</td></tr>`; }).join("");
  document.getElementById("dash-s").innerHTML = [["ITERATIONS", s.iter], ["AGENT COMMITS", s.commits], ["CLOSURES", s.closures], ["CHECKPOINTS", s.checkpoints], ["STRIKES CHARGED", s.strikes, s.strikes ? "bad" : ""]].map(x => `<div class="${x[2] || ""}"><small>${x[0]}</small><b>${x[1]}</b></div>`).join("");
  document.getElementById("sim-tl").innerHTML = s.timeline.length ? s.timeline.map((t, k) => `<div class="itc ${t.cls}${k >= tlCount ? " rise" : ""}"><small>ITER ${t.n}</small><b>${t.txt}</b></div>`).join("") : `<div class="c-dim" style="font-size:13px">Outcomes appear here as each Iteration ends.</div>`;
  tlCount = s.timeline.length;
  document.getElementById("sim-done").classList.toggle("on", s.done);
}
function updPlay() {
  const b = document.getElementById("sim-play");
  b.textContent = simPlaying ? "❚❚ Pause" : (simS && simS.done ? "↺ Replay" : (simI ? "▶ Resume" : "▶ Play"));
}
function simLoop() {
  if (!simPlaying) return;
  const ok = simStep();
  if (!ok || simS.done) { simPlaying = false; updPlay(); return; }
  const ev = SCRIPT[simI - 1];
  simTimer = setTimeout(simLoop, (ev.nar ? 2800 : 1250) / simSpeed);
}
function simToggle() {
  if (simS.done) simReset();
  simPlaying = !simPlaying; updPlay();
  if (simPlaying) simLoop(); else clearTimeout(simTimer);
}
function simManualStep() {
  if (simS.done) return;
  if (simPlaying) { simPlaying = false; clearTimeout(simTimer); }
  simStep(); updPlay();
}

/* ---------- guardrails ---------- */
function buildGuards() {
  const g = document.getElementById("gr-grid");
  g.innerHTML = GUARDS.map(x => `<div class="gr" tabindex="0"><span class="tagw">${x.w}</span><div class="gi">${x.i}</div><h3>${x.t}</h3><p>${x.p}</p><div class="more">${x.m}</div></div>`).join("");
  g.addEventListener("click", e => { const c = e.target.closest(".gr"); if (c) c.classList.toggle("open"); });
  g.addEventListener("keydown", e => { const c = e.target.closest(".gr"); if (c && e.key === "Enter") c.classList.toggle("open"); });
}

/* ---------- tabs, navigation, tooltips ---------- */
function showTab(name, noHash) {
  TABS.forEach(t => {
    document.getElementById("tab-" + t).classList.toggle("active", t === name);
    document.querySelector(`.tabs button[data-tab="${t}"]`).classList.toggle("active", t === name);
  });
  curTab = name;
  if (!noHash) setHash(name === "loop" ? "loop-" + (cur + 1) : name === "iteration" ? "iteration-" + (curSub + 1) : name);
  window.scrollTo({ top: 0 });
}
function go(target) {
  if (target.startsWith("loop-")) { showTab("loop"); selectStep(+target.slice(5) - 1); }
  else if (target.startsWith("iteration-")) { showTab("iteration"); selectSub(+target.slice(10) - 1); }
  else if (TABS.includes(target)) showTab(target);
}
function toggleFs() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen();
}

function setPresenter(on) {
  document.body.classList.toggle("presenter", on);
  document.getElementById("hint").innerHTML = on
    ? "<b>Presenter mode</b> · <kbd>←</kbd> <kbd>→</kbd> step · <kbd>1</kbd>–<kbd>6</kbd> views · <kbd>T</kbd> notes · <kbd>F</kbd> full screen · <kbd>P</kbd> exit"
    : "<kbd>←</kbd> <kbd>→</kbd> step · <kbd>1</kbd>–<kbd>6</kbd> views · <kbd>F</kbd> full screen";
}
function buildGloss() {
  document.getElementById("gloss").innerHTML = Object.keys(GLOSS).sort((a, b) => a.localeCompare(b)).map(k => `<div><b>${k}</b>${esc(GLOSS[k])}</div>`).join("");
}
function showTipFor(el) {
  const def = GLOSS[el.dataset.term]; if (!def) return;
  tip.innerHTML = `<b>${el.dataset.term}</b>${esc(def)}`; tip.classList.add("on");
  const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
  let x = Math.min(Math.max(8, r.left), innerWidth - w - 8), y = r.bottom + 8;
  if (y + h > innerHeight - 8) y = r.top - h - 8;
  tip.style.left = x + "px"; tip.style.top = y + "px";
}

document.addEventListener("click", e => {
  const gt = e.target.closest(".gl");
  if (gt) { showTipFor(gt); return; } else tip.classList.remove("on");
  const t = e.target.closest("[data-tab]"); if (t) { showTab(t.dataset.tab); return; }
  const g = e.target.closest("[data-go]"); if (g) { go(g.dataset.go); return; }
  const n = e.target.closest("[data-nav]");
  if (n) { const d = +n.dataset.nav; if (curTab === "loop") selectStep(cur + d); else selectSub(curSub + d); }
});
document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches("details.talk")) talkOpen = e.target.open; }, true);

document.addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key >= "1" && e.key <= "6") { showTab(TABS[+e.key - 1]); return; }
  if (e.key === "f" || e.key === "F") { toggleFs(); return; }
  if (e.key === "p" || e.key === "P") { setPresenter(!document.body.classList.contains("presenter")); return; }
  if ((e.key === "t" || e.key === "T") && document.body.classList.contains("presenter")) { const d = document.querySelector(".tab.active details.talk"); if (d) d.open = !d.open; return; }
  if (curTab === "loop" || curTab === "iteration") {
    const sel = curTab === "loop" ? (i => selectStep(i)) : (i => selectSub(i));
    const c = curTab === "loop" ? cur : curSub;
    if (e.key === "ArrowRight") { e.preventDefault(); sel(c + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); sel(c - 1); }
  } else if (curTab === "run") {
    if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); simToggle(); }
    if (e.key === "ArrowRight") { e.preventDefault(); simManualStep(); }
    if (e.key === "r" || e.key === "R") simReset();
  }
});

const tip = document.getElementById("tip");
document.addEventListener("mouseover", e => {
  const g = e.target.closest && e.target.closest(".gl");
  if (!g) return;
  const term = g.dataset.term, def = GLOSS[term];
  if (!def) return;
  tip.innerHTML = `<b>${term}</b>${esc(def)}`; tip.classList.add("on");
});
document.addEventListener("mouseout", e => { if (e.target.closest && e.target.closest(".gl")) tip.classList.remove("on"); });
document.addEventListener("mousemove", e => {
  if (!tip.classList.contains("on")) return;
  const w = tip.offsetWidth, h = tip.offsetHeight;
  let x = e.clientX + 14, y = e.clientY + 16;
  if (x + w > innerWidth - 8) x = e.clientX - w - 14;
  if (y + h > innerHeight - 8) y = e.clientY - h - 16;
  tip.style.left = x + "px"; tip.style.top = y + "px";
});

document.getElementById("sim-play").addEventListener("click", simToggle);
document.getElementById("sim-step").addEventListener("click", simManualStep);
document.getElementById("sim-reset").addEventListener("click", simReset);
document.querySelectorAll(".speed button").forEach(b => b.addEventListener("click", () => {
  simSpeed = +b.dataset.sp;
  document.querySelectorAll(".speed button").forEach(x => x.classList.toggle("on", x === b));
}));
document.getElementById("fs").addEventListener("click", toggleFs);

const initHash = (location.hash || "#loop-1").slice(1);
setPresenter(new URLSearchParams(location.search).has("presenter"));
buildMap(); buildPipe(); buildGuards(); buildGloss(); simReset();
selectStep(0); selectSub(0);
go(initHash);
