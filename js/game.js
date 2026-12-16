{
const KEY = "parolPoints.v1";
const COLORS = ["#E8CA04", "#FFFFFF", "#B9A8FF", "#FF8A8A"];
const NAMES = ["Team Parol", "Team Belen", "Team Bibingka", "Team Puto Bumbong"];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

let S; // game state, plain JSON
let ui = { tile: null, sel: null, revealed: false, stage: "ask", t: 0, timer: null };

const blankSetup = () => ({
  teams: 4, tiles: 30, timer: 20,
  names: NAMES.slice(),
  players: NAMES.map(() => [1, 2, 3, 4, 5, 6].map(n => "Player " + n)),
});

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- setup ---------- */
function renderSetup() {
  const d = S.setup;
  $("optTeams").value = d.teams; $("optTiles").value = d.tiles; $("optTimer").value = d.timer;
  $("teamForms").innerHTML = Array.from({ length: d.teams }, (_, t) => `
    <div class="tf" style="--c:${COLORS[t]};--i:${t}">
      <label>Team name<input class="tn" id="t${t}-name" data-t="${t}" value="${esc(d.names[t])}"></label>
      <ol>${d.players[t].map((p, i) => `<li><input id="t${t}-p${i}" data-t="${t}" data-p="${i}" aria-label="Team ${t + 1} player ${i + 1}" value="${esc(p)}"></li>`).join("")}</ol>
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
    players: d.players[t].map((p, i) => p.trim() || "Player " + (i + 1)),
    score: 0, next: 0,
  }));
  S.board = buildBoard(+d.tiles);
  S.turn = 0; S.phase = "game";
  save(); show();
}

/* ---------- board ---------- */
function renderTurn() {
  const t = S.teams[S.turn];
  $("turn").style.setProperty("--c", t.color);
  $("turn").innerHTML = `<span class="dot">${S.turn + 1}</span>
    <b><em>${esc(t.name)}</em> · ${esc(t.players[t.next])}, pick a parol!</b>
    <small>Player ${t.next + 1} of 6</small>`;
  // restart slide animation
  $("turn").style.animation = "none"; void $("turn").offsetWidth; $("turn").style.animation = "";
}

function renderBoard() {
  $("board").style.setProperty("--cols", 6);
  $("board").style.setProperty("--rows", Math.ceil(S.board.length / 6));
  $("board").innerHTML = S.board.map((b, i) => {
    const t = b.by != null ? S.teams[b.by] : null;
    const back = b.done ? (t ? `<span>${esc(t.name)}</span><strong>+${b.pts}</strong>` : `<strong>—</strong><span>No points</span>`) : "";
    return `<button class="tile${b.done ? " done" : ""}${b.done && !t ? " miss" : ""}" style="--i:${i};${t ? "--c:" + t.color : ""}" data-i="${i}"
      ${b.done ? 'aria-disabled="true"' : ""} aria-label="Parol ${b.n}${b.done ? ", already opened" : ""}">
      <span class="f"><span>${b.n}</span></span><span class="b">${back}</span></button>`;
  }).join("");
}

function renderScores(bumpIdx = -1) {
  const left = S.board.filter(b => !b.done).length;
  $("scores").innerHTML = S.teams.map((t, i) => `
    <div class="sc${i === S.turn ? " on" : ""}" style="--c:${t.color}">
      <h3>${esc(t.name)}</h3>
      <span class="n${i === bumpIdx ? " bump" : ""}" data-n="${i}">${t.score}</span>
      <div class="pl">${t.players.map((_, p) => `<i class="${p === t.next ? "cur" : ""}"></i>`).join("")}</div>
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
  b.done = true; save(); // lock immediately
  ui = { tile: i, sel: null, revealed: false, stage: b.kind === "s" ? "surprise" : "ask", t: S.setup.timer, timer: null };
  const btn = document.querySelector(`.tile[data-i="${i}"]`);
  if (btn) { btn.classList.add("done"); btn.setAttribute("aria-disabled", "true"); }
  setTimeout(renderModal, reduce ? 0 : 350);
}

function renderModal() {
  const b = S.board[ui.tile], team = S.teams[S.turn];
  $("modal").hidden = false;
  $("card").style.setProperty("--c", team.color);
  $("qNum").textContent = "Parol " + b.n;
  $("qWho").innerHTML = `For <em>${esc(team.name)}</em> · ${esc(team.players[team.next])}`;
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

function paintChoices() {
  const q = S.board[ui.tile].q;
  document.querySelectorAll("#qChoices button").forEach(btn => {
    const k = +btn.dataset.c;
    btn.classList.toggle("sel", k === ui.sel);
    btn.classList.toggle("right", ui.revealed && k === q.answer);
    btn.classList.toggle("wrong", ui.revealed && k !== q.answer);
  });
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
  const b = S.board[ui.tile], others = S.teams.map((t, i) => ({ t, i })).filter(x => x.i !== S.turn);
  let h = "";
  if (ui.stage === "ask") {
    h = `<button class="ok" data-a="correct">Correct</button><button class="no" data-a="wrong">Wrong</button>`;
  } else if (ui.stage === "steal") {
    h = `<p>Steal! Which team answered correctly?</p>` +
      others.map(x => `<button class="tm" style="--c:${x.t.color}" data-a="steal" data-t="${x.i}">${esc(x.t.name)}</button>`).join("") +
      `<button class="ghost" data-a="none">No one</button>`;
  } else if (ui.stage === "surprise") {
    h = b.s.type === "swipe"
      ? `<p>Take ${b.s.pts} from:</p>` + others.map(x => `<button class="tm" style="--c:${x.t.color}" data-a="swipe" data-t="${x.i}">${esc(x.t.name)}</button>`).join("")
      : `<button class="ok" data-a="collect">Collect +${b.s.pts}</button>`;
  } else if (ui.stage === "done") {
    h = `<button data-a="next">Next turn</button>`;
  }
  $("actions").innerHTML = h;
}

function award(team, pts) {
  const t = S.teams[team], from = t.score;
  t.score = Math.max(0, t.score + pts);
  return () => countUp(team, from, t.score);
}

function act(a, t) {
  const b = S.board[ui.tile], cur = S.turn;
  let anim = [];
  if (a === "correct") {
    stopTimer(); ui.revealed = true; paintChoices();
    b.by = cur; b.pts = b.q.pts; anim.push(award(cur, b.q.pts));
    beepWin(); burst(160); ui.stage = "done";
  } else if (a === "wrong") {
    stopTimer(); ui.revealed = true; paintChoices(); beep(160, .35, "square");
    const c = $("card"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake");
    ui.stage = S.teams.length > 1 ? "steal" : "done";
  } else if (a === "steal") {
    b.by = +t; b.pts = b.q.pts; anim.push(award(+t, b.q.pts)); beepWin(); burst(120); ui.stage = "done";
  } else if (a === "none") {
    ui.stage = "done";
  } else if (a === "collect") {
    b.by = cur; b.pts = b.s.pts; anim.push(award(cur, b.s.pts)); beepWin(); burst(160); ui.stage = "done";
  } else if (a === "swipe") {
    const take = Math.min(b.s.pts, S.teams[+t].score);
    b.by = cur; b.pts = take; anim.push(award(+t, -take), award(cur, take)); beepWin(); burst(100); ui.stage = "done";
  } else if (a === "next") {
    return closeModal();
  }
  save(); renderScores(); anim.forEach(f => f()); renderActions();
  setTimeout(() => document.querySelector("#actions button")?.focus({ preventScroll: true }), 30);
}

function closeModal() {
  stopTimer();
  $("modal").hidden = true;
  const t = S.teams[S.turn];
  t.next = (t.next + 1) % 6;
  S.turn = (S.turn + 1) % S.teams.length;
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
  if (el.dataset.p != null) d.players[t][+el.dataset.p] = el.value; else d.names[t] = el.value;
  save();
});
$("optTeams").onchange = e => { S.setup.teams = +e.target.value; save(); renderSetup(); };
$("optTiles").onchange = e => { S.setup.tiles = +e.target.value; save(); };
$("optTimer").onchange = e => { S.setup.timer = +e.target.value; save(); };
$("btnStart").onclick = startGame;
$("btnEnd").onclick = () => { if ($("btnEnd").dataset.sure) { delete $("btnEnd").dataset.sure; endGame(); } else { $("btnEnd").dataset.sure = 1; $("btnEnd").textContent = "Click again to end"; setTimeout(() => { delete $("btnEnd").dataset.sure; $("btnEnd").textContent = "End game"; }, 3000); } };
$("btnNew").onclick = () => { if ($("btnNew").dataset.sure) { delete $("btnNew").dataset.sure; $("btnNew").textContent = "New game"; S.phase = "setup"; save(); show(); } else { $("btnNew").dataset.sure = 1; $("btnNew").textContent = "Click again for new game"; setTimeout(() => { delete $("btnNew").dataset.sure; $("btnNew").textContent = "New game"; }, 3000); } };
$("btnAgain").onclick = () => { S.phase = "setup"; save(); show(); };
$("board").onclick = e => { const b = e.target.closest(".tile"); if (b) openTile(+b.dataset.i); };
$("scores").onclick = e => {
  const b = e.target.closest("[data-adj]"); if (!b) return;
  const i = +b.dataset.adj, f = award(i, +b.dataset.v); save(); renderScores(i); f();
};
$("qChoices").onclick = e => { const b = e.target.closest("[data-c]"); if (b) { ui.sel = +b.dataset.c; paintChoices(); } };
$("btnTimer").onclick = toggleTimer;
$("btnReveal").onclick = () => { ui.revealed = true; paintChoices(); };
$("actions").onclick = e => { const b = e.target.closest("[data-a]"); if (b) act(b.dataset.a, b.dataset.t); };
document.addEventListener("keydown", e => {
  if ($("modal").hidden || e.target.matches("input,select")) return;
  const b = S.board[ui.tile];
  if (e.key === "Escape") e.preventDefault(); // a tile can't be dismissed without a result
  if (b.kind !== "q") return;
  if (/^[1-4]$/.test(e.key)) { ui.sel = +e.key - 1; paintChoices(); }
  else if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); toggleTimer(); }
  else if (e.key.toLowerCase() === "r") { ui.revealed = true; paintChoices(); }
  else if (e.key.toLowerCase() === "c" && ui.stage === "ask") act("correct");
  else if (e.key.toLowerCase() === "w" && ui.stage === "ask") act("wrong");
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
