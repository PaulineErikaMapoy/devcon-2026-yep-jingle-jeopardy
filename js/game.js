{
const KEY = "parolPoints.v1";
const COLORS = ["#E8CA04", "#FFFFFF", "#B9A8FF", "#FF8A8A", "#6EE7B7", "#7DD3FC", "#FDBA74", "#F9A8D4"];
const NAMES = ["Team Parol", "Team Belen", "Team Bibingka", "Team Puto Bumbong", "Team Salabat", "Team Noche Buena", "Team Lechon", "Team Simbang Gabi"];
const MIN = 2, MAX = 8;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

let S; // game state, plain JSON
let dealt = false; // deal animation plays once per game
let ui = { tile: null, sel: null, out: [], stealer: null, verdict: null, revealed: false, stage: "ask", t: 0, timer: null };

const blankSetup = () => ({
  step: 1, teams: 4, tiles: 30, timer: 20,
  names: NAMES.slice(),
  players: NAMES.map(() => [1, 2, 3, 4, 5, 6].map(n => "Player " + n)),
});

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- setup ---------- */
function renderSetup() {
  const d = S.setup;
  d.step = d.step === 2 ? 2 : 1;
  $("step1").hidden = d.step !== 1; $("step2").hidden = d.step !== 2;
  d.names = NAMES.map((n, i) => d.names[i] ?? n);
  if (document.activeElement !== $("optTeams")) $("optTeams").value = d.teams;
  $("optTiles").value = d.tiles; $("optTimer").value = d.timer;
  $("nTeams").textContent = d.teams;
  $("teamForms").innerHTML = Array.from({ length: d.teams }, (_, t) => `
    <div class="tf" style="--c:${COLORS[t]};--i:${t}">
      <label>Group ${t + 1}<input class="tn" id="t${t}-name" data-t="${t}" value="${esc(d.names[t])}"></label>
    </div>`).join("");
}

function buildBoard(n) {
  const half = Math.round((n - 3) / 2);
  const pick = (cat, k) => shuffle(QUESTIONS.filter(q => q.cat === cat)).slice(0, k);
  let items = [...pick("pasko", half), ...pick("devcon", n - 3 - half)];
  items = items.map(q => ({ kind: "q", q }));
  SURPRISES.forEach(s => items.push({ kind: "s", s }));
  while (items.length < n) items.push({ kind: "s", s: SURPRISES[0] });
  return shuffle(items).slice(0, n).map((it, i) => ({ ...it, n: i + 1, done: false, by: null, pts: 0 }));
}

function startGame() {
  const d = S.setup;
  S.teams = Array.from({ length: d.teams }, (_, t) => ({
    name: d.names[t].trim() || NAMES[t], color: COLORS[t],
    score: 0,
  }));
  S.board = buildBoard(+d.tiles);
  S.floor = null; S.phase = "game"; dealt = false;
  save(); show();
}

/* ---------- board ---------- */
function renderTurn() {
  const f = S.floor != null ? S.teams[S.floor] : null;
  $("turn").style.setProperty("--c", f ? f.color : "#E8CA04");
  $("turn").classList.toggle("open", !f);
  $("turn").innerHTML = (f
    ? `<b><em>${esc(f.name)}</em> has the floor. Pick a parol!</b>`
    : `<b>Who has the floor? First hand up picks a parol!</b>`) +
    `<span class="fl">${S.teams.map((t, i) => `<button class="tm${i === S.floor ? " on" : ""}" style="--c:${t.color}" data-floor="${i}" aria-pressed="${i === S.floor}">${esc(t.name)}</button>`).join("")}</span>`;
  $("board").classList.toggle("locked", !f);
  $("turn").style.animation = "none"; void $("turn").offsetWidth; $("turn").style.animation = "";
}

function renderBoard() {
  $("board").style.setProperty("--cols", 6);
  $("board").style.setProperty("--rows", Math.ceil(S.board.length / 6));
  $("board").classList.toggle("dealt", dealt);
  $("board").innerHTML = S.board.map((b, i) => {
    const t = b.by != null ? S.teams[b.by] : null;
    const back = b.done ? (t ? `<span>${esc(t.name)}</span><strong>+${b.pts}</strong>` : `<strong>—</strong><span>No points</span>`) : "";
    return `<button class="tile${b.done ? " done" : ""}${b.done && !t ? " miss" : ""}" style="--i:${i};${t ? "--c:" + t.color : ""}" data-i="${i}"
      ${b.done ? 'aria-disabled="true"' : ""} aria-label="Parol ${b.n}${b.done ? ", already opened" : ""}">
      <span class="f"><span>${b.n}</span></span><span class="b">${back}</span></button>`;
  }).join("");
  dealt = true;
}

function renderScores(bumpIdx = -1) {
  $("game").classList.toggle("many", S.teams.length > 4);
  const left = S.board.filter(b => !b.done).length;
  $("scores").innerHTML = S.teams.map((t, i) => `
    <div class="sc${i === S.floor ? " on" : ""}" style="--c:${t.color}">
      <h3>${esc(t.name)}</h3>
      <span class="n${i === bumpIdx ? " bump" : ""}" data-n="${i}">${t.score}</span>
      <div class="adj"><button class="ghost" data-adj="${i}" data-v="-100" aria-label="Minus 100 for ${esc(t.name)}">−100</button><button class="ghost" data-adj="${i}" data-v="100" aria-label="Plus 100 for ${esc(t.name)}">+100</button></div>
    </div>`).join("") + `<p class="left">${left} of ${S.board.length} parols left</p>`;
}

function countUp(i, from, to) {
  const el = document.querySelector(`[data-n="${i}"]`);
  if (!el || reduce) return;
  const t0 = performance.now(), dur = 700;
  const step = now => { const k = Math.min(1, (now - t0) / dur); el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- question ---------- */
function openTile(i) {
  const b = S.board[i];
  if (!b || b.done || ui.tile != null) return; // opened tiles never reopen this session
  if (S.floor == null) { const t = $("turn"); t.classList.remove("nudge"); void t.offsetWidth; t.classList.add("nudge"); return; }
  b.done = true; save(); // lock immediately
  ui = { tile: i, team: S.floor, tried: [], sel: null, out: [], stealer: null, verdict: null, revealed: false, stage: b.kind === "s" ? "surprise" : "ask", t: S.setup.timer, timer: null };
  const btn = document.querySelector(`.tile[data-i="${i}"]`);
  if (btn) { btn.classList.add("done"); btn.setAttribute("aria-disabled", "true"); }
  setTimeout(renderModal, reduce ? 0 : 350);
}

function renderModal() {
  const b = S.board[ui.tile], team = S.teams[ui.team];
  $("modal").hidden = false;
  $("card").style.setProperty("--c", team.color);
  $("qNum").textContent = "Parol " + b.n;
  paintWho();
  const isQ = b.kind === "q";
  $("timerRow").hidden = !isQ;
  document.querySelector(".keys").hidden = !isQ;
  if (isQ) {
    const q = b.q;
    $("qCat").textContent = q.cat === "devcon" ? "DEVCON" : "Paskong Pinoy";
    $("qCat").className = "chip" + (q.cat === "devcon" ? " dv" : "");
    $("qPts").textContent = q.pts + " pts";
    $("qText").textContent = q.q;
    $("qChoices").innerHTML = q.choices.map((c, k) => `<li><button data-c="${k}" style="--i:${k}"><b>${"ABCD"[k]}</b><span>${esc(c)}</span></button></li>`).join("");
    paintChoices(); paintTimer(); renderActions();
  } else {
    const s = b.s;
    $("qCat").textContent = "Surprise"; $("qCat").className = "chip";
    $("qPts").textContent = (s.type === "swipe" ? "Take " : "+") + s.pts;
    $("qText").innerHTML = `<span class="surprise">${esc(s.title)}</span><br>${esc(s.text)}`;
    $("qChoices").innerHTML = "";
    renderActions();
    burst(60);
  }
  const c = $("card"); c.style.animation = "none"; void c.offsetWidth; c.style.animation = "";
  setTimeout(() => (isQ ? $("card") : document.querySelector("#actions button")).focus({ preventScroll: true }), 50);
}

function paintWho() {
  const team = S.teams[ui.team], st = ui.stealer != null ? S.teams[ui.stealer] : null;
  $("card").style.setProperty("--c", (st || team).color);
  $("qWho").innerHTML = st
    ? `<em>${esc(st.name)}</em> grabbed the floor`
    : `<em>${esc(team.name)}</em> has the floor`;
}

const picking = () => ui.stage === "ask" || ui.stage === "steal";

function paintChoices() {
  const q = S.board[ui.tile].q;
  document.querySelectorAll("#qChoices button").forEach(btn => {
    const k = +btn.dataset.c, out = ui.out.includes(k);
    btn.classList.toggle("sel", k === ui.sel && !ui.revealed);
    btn.classList.toggle("out", out && !(ui.revealed && k === q.answer));
    btn.classList.toggle("right", ui.revealed && k === q.answer);
    btn.classList.toggle("wrong", ui.revealed && k !== q.answer && !out);
    btn.disabled = !picking() || out;
  });
}

function pick(k) {
  if (!picking() || ui.out.includes(k)) return;
  ui.sel = k; paintChoices(); renderActions();
}

function paintTimer() {
  const max = S.setup.timer, f = ui.t / max;
  $("ringBar").style.strokeDashoffset = 119.4 * (1 - f);
  const low = ui.t <= 5;
  $("ringBar").classList.toggle("low", low);
  $("timeLeft").textContent = ui.t;
  $("timeLeft").classList.toggle("low", low && ui.timer != null);
  $("btnTimer").textContent = ui.timer ? "Pause" : ui.t === max ? "Start timer" : ui.t === 0 ? "Restart timer" : "Resume";
}

function toggleTimer() {
  if (ui.timer) { clearInterval(ui.timer); ui.timer = null; paintTimer(); return; }
  if (ui.t === 0) ui.t = S.setup.timer;
  ui.timer = setInterval(() => {
    ui.t--; if (ui.t <= 5 && ui.t > 0) beep(880, .08);
    if (ui.t <= 0) { ui.t = 0; clearInterval(ui.timer); ui.timer = null; beep(220, .5, "sawtooth"); }
    paintTimer();
  }, 1000);
  paintTimer();
}

function stopTimer() { if (ui.timer) clearInterval(ui.timer); ui.timer = null; }

function renderActions() {
  const b = S.board[ui.tile], others = S.teams.map((t, i) => ({ t, i })).filter(x => x.i !== ui.team && !(ui.tried || []).includes(x.i));
  const v = ui.verdict ? `<p class="verdict ${ui.verdict.yes ? "vy" : "vn"}">${esc(ui.verdict.text)}</p>` : "";
  let h = "";
  if (ui.stage === "ask" || ui.stage === "steal") {
    const who = S.teams[ui.stage === "steal" ? ui.stealer : ui.team];
    h = v + `<button class="rv" data-a="reveal" ${ui.sel == null ? "disabled" : ""}>Reveal answer</button>` +
      `<span>${ui.sel == null ? `Click the answer ${esc(who.name)} gives` : `Locked in: ${"ABCD"[ui.sel]}`}</span>`;
  } else if (ui.stage === "pickStealer") {
    h = v + `<p>Who grabs the floor next?</p>` +
      others.map(x => `<button class="tm" style="--c:${x.t.color}" data-a="stealer" data-t="${x.i}">${esc(x.t.name)}</button>`).join("") +
      `<button class="ghost" data-a="nosteal">No one, show the answer</button>`;
  } else if (ui.stage === "surprise") {
    h = b.s.type === "swipe"
      ? `<p>Take ${b.s.pts} from:</p>` + others.map(x => `<button class="tm" style="--c:${x.t.color}" data-a="swipe" data-t="${x.i}">${esc(x.t.name)}</button>`).join("")
      : `<button class="ok" data-a="collect">Collect +${b.s.pts}</button>`;
  } else if (ui.stage === "done") {
    h = v + `<button data-a="next">Back to the board</button>`;
  }
  $("actions").innerHTML = h;
}

function award(team, pts) {
  const t = S.teams[team], from = t.score;
  t.score = Math.max(0, t.score + pts);
  return () => countUp(team, from, t.score);
}

function shake() { const c = $("card"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); }

function act(a, t) {
  const b = S.board[ui.tile], cur = ui.team;
  let anim = [];
  if (a === "reveal") {
    if (ui.sel == null || !picking()) return;
    stopTimer();
    const team = ui.stage === "steal" ? ui.stealer : cur, q = b.q;
    if (ui.sel === q.answer) {
      ui.revealed = true; b.by = team; b.pts = q.pts; anim.push(award(team, q.pts));
      ui.verdict = { yes: true, text: `Correct! +${q.pts} for ${S.teams[team].name}` };
      beepWin(); burst(ui.stage === "steal" ? 120 : 160); ui.stage = "done";
    } else {
      ui.out.push(ui.sel); ui.sel = null; beep(160, .35, "square"); shake();
      ui.tried = [...(ui.tried || []), team];
      const left = S.teams.some((_, i) => i !== ui.team && !ui.tried.includes(i));
      if (left && ui.out.length < 3) {
        ui.verdict = { yes: false, text: `Wrong! No points for ${S.teams[team].name}` }; ui.stage = "pickStealer";
      } else {
        ui.revealed = true; ui.stage = "done";
        ui.verdict = { yes: false, text: `Wrong! The answer is ${"ABCD"[q.answer]}: ${q.choices[q.answer]}` };
      }
    }
    paintChoices();
  } else if (a === "stealer") {
    ui.stealer = +t; ui.stage = "steal"; ui.verdict = null; ui.t = S.setup.timer; paintWho(); paintTimer(); paintChoices();
  } else if (a === "nosteal") {
    const q = b.q; ui.revealed = true; ui.stage = "done";
    ui.verdict = { yes: false, text: `The answer is ${"ABCD"[q.answer]}: ${q.choices[q.answer]}` }; paintChoices();
  } else if (a === "collect") {
    b.by = cur; b.pts = b.s.pts; anim.push(award(cur, b.s.pts)); beepWin(); burst(160); ui.stage = "done";
  } else if (a === "swipe") {
    const take = Math.min(b.s.pts, S.teams[+t].score);
    b.by = cur; b.pts = take; anim.push(award(+t, -take), award(cur, take)); beepWin(); burst(100); ui.stage = "done";
  } else if (a === "next") {
    return closeModal();
  }
  save(); renderScores(); anim.forEach(f => f()); renderActions();
  setTimeout(() => (picking() ? $("card") : document.querySelector("#actions button") || $("card")).focus({ preventScroll: true }), 30);
}

function closeModal() {
  stopTimer();
  $("modal").hidden = true;
  S.floor = null;
  ui.tile = null; save();
  if (S.board.every(b => b.done)) return endGame();
  renderBoard(); renderScores(); renderTurn();
}

/* ---------- end ---------- */
function endGame() {
  S.phase = "end"; save(); show();
  burst(400);
}
function renderEnd() {
  const ranked = S.teams.map((t, i) => ({ ...t, i })).sort((a, b) => b.score - a.score);
  const tie = ranked.length > 1 && ranked[0].score === ranked[1].score;
  $("winTitle").textContent = tie ? "It's a tie! Maligayang Pasko!" : `${ranked[0].name} wins! Maligayang Pasko!`;
  $("podium").innerHTML = ranked.map((t, k) => `<li style="--c:${t.color};--i:${ranked.length - k}">${k + 1}. ${esc(t.name)}<span>${t.score}</span></li>`).join("");
}

/* ---------- screens ---------- */
function show() {
  $("setup").hidden = S.phase !== "setup";
  $("game").hidden = S.phase !== "game";
  $("end").hidden = S.phase !== "end";
  $("tools").hidden = S.phase !== "game";
  if (S.phase === "setup") renderSetup();
  if (S.phase === "game") { renderTurn(); renderBoard(); renderScores(); }
  if (S.phase === "end") renderEnd();
}

/* ---------- sound + confetti ---------- */
let ac;
function beep(f, d, type = "sine") {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.15, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
  } catch (e) {}
}
function beepWin() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .18, "triangle"), i * 90)); }

const fx = $("fx"), cx = fx.getContext("2d");
let parts = [], raf = 0;
function burst(n) {
  if (reduce) return;
  fx.width = innerWidth * devicePixelRatio; fx.height = innerHeight * devicePixelRatio;
  const cols = ["#E8CA04", "#ffffff", "#B9A8FF", "#FF8A8A", "#3ddc84"];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 6 + Math.random() * 12;
    parts.push({ x: fx.width / 2, y: fx.height * .45, vx: Math.cos(a) * v * devicePixelRatio, vy: (Math.sin(a) * v - 8) * devicePixelRatio,
      r: (4 + Math.random() * 6) * devicePixelRatio, c: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .4, star: i % 4 === 0, life: 1 });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}
function drawStar(r) { cx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .45 : r; const a = i * Math.PI / 5 - Math.PI / 2; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } cx.closePath(); cx.fill(); }
function tick() {
  cx.clearRect(0, 0, fx.width, fx.height);
  parts = parts.filter(p => p.life > 0 && p.y < fx.height + 40);
  for (const p of parts) {
    p.vy += .35 * devicePixelRatio; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= .006;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = Math.max(0, p.life); cx.fillStyle = p.c;
    if (p.star) drawStar(p.r * 1.4); else cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
    cx.restore();
  }
  raf = parts.length ? requestAnimationFrame(tick) : 0;
  if (!raf) cx.clearRect(0, 0, fx.width, fx.height);
}

function makeSky() {
  if (reduce) return;
  $("sky").innerHTML = Array.from({ length: 18 }, () => {
    const s = 10 + Math.random() * 22;
    return `<i style="left:${Math.random() * 100}%;--s:${s}px;--d:${14 + Math.random() * 16}s;--dl:${-Math.random() * 30}s;--x:${(Math.random() - .5) * 120}px"></i>`;
  }).join("");
}

/* ---------- events ---------- */
document.addEventListener("input", e => {
  const el = e.target, d = S.setup;
  if (el.dataset.t == null) return;
  const t = +el.dataset.t;
  d.names[t] = el.value;
  save();
});
function readCount() {
  const v = parseInt($("optTeams").value, 10), ok = v >= MIN && v <= MAX;
  $("countErr").hidden = ok || $("optTeams").value === "";
  if (ok) { S.setup.teams = v; save(); }
  return ok;
}
$("optTeams").oninput = readCount;
$("step1").onsubmit = e => { e.preventDefault(); if (!readCount()) { $("countErr").hidden = false; $("optTeams").focus(); return; } S.setup.step = 2; save(); renderSetup(); scrollTo(0, 0); setTimeout(() => $("t0-name")?.focus(), 50); };
$("btnBack").onclick = () => { S.setup.step = 1; save(); renderSetup(); };
$("optTiles").onchange = e => { S.setup.tiles = +e.target.value; save(); };
$("optTimer").onchange = e => { S.setup.timer = +e.target.value; save(); };
$("btnStart").onclick = startGame;
$("btnEnd").onclick = () => { if ($("btnEnd").dataset.sure) { delete $("btnEnd").dataset.sure; endGame(); } else { $("btnEnd").dataset.sure = 1; $("btnEnd").textContent = "Click again to end"; setTimeout(() => { delete $("btnEnd").dataset.sure; $("btnEnd").textContent = "End game"; }, 3000); } };
$("btnNew").onclick = () => { if ($("btnNew").dataset.sure) { delete $("btnNew").dataset.sure; $("btnNew").textContent = "New game"; S.phase = "setup"; S.setup.step = 1; save(); show(); } else { $("btnNew").dataset.sure = 1; $("btnNew").textContent = "Click again for new game"; setTimeout(() => { delete $("btnNew").dataset.sure; $("btnNew").textContent = "New game"; }, 3000); } };
$("btnAgain").onclick = () => { S.phase = "setup"; S.setup.step = 1; save(); show(); };
$("turn").onclick = e => {
  const b = e.target.closest("[data-floor]"); if (!b || ui.tile != null) return;
  const i = +b.dataset.floor; S.floor = S.floor === i ? null : i; save(); renderTurn(); renderScores();
};
$("board").onclick = e => { const b = e.target.closest(".tile"); if (b) openTile(+b.dataset.i); };
$("scores").onclick = e => {
  const b = e.target.closest("[data-adj]"); if (!b) return;
  const i = +b.dataset.adj, f = award(i, +b.dataset.v); save(); renderScores(i); f();
};
$("qChoices").onclick = e => { const b = e.target.closest("[data-c]"); if (b) pick(+b.dataset.c); };
$("btnTimer").onclick = toggleTimer;
$("actions").onclick = e => { const b = e.target.closest("[data-a]"); if (b) act(b.dataset.a, b.dataset.t); };
document.addEventListener("keydown", e => {
  if ($("modal").hidden || e.target.matches("input,select")) return;
  const b = S.board[ui.tile];
  if (e.key === "Escape") e.preventDefault(); // a tile can't be dismissed without a result
  if (b.kind !== "q") return;
  if (/^[1-4]$/.test(e.key)) pick(+e.key - 1);
  else if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); if (picking()) toggleTimer(); }
  else if (e.key === "Enter" && e.target.tagName !== "BUTTON") { e.preventDefault(); act("reveal"); }
});

/* ---------- boot ---------- */
function start(data) {
  let saved = data && data.phase ? data : null;
  if (!saved) try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  S = saved && saved.setup ? saved : { phase: "setup", setup: blankSetup() };
  makeSky(); show();
}
window.claude?.hot?.snapshot?.(() => S);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
