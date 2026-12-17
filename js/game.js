{
const KEY = "jingleJeopardy.v2";
const TEAMS = [{ name: "Team A", color: "#E8CA04" }, { name: "Team B", color: "#7DD3FC" }];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Every card on the board, column by column.
const CARDS = CATEGORIES.flatMap((c, col) => c.questions.map((q, row) => ({ ...q, cat: c.name, col, row })));
const ROWS = Math.max(...CATEGORIES.map(c => c.questions.length));

// Game state, plain JSON. cards[i] = { seen: was the answer shown, by: 0, 1 or null (which team got it) }
let S;
let open = null;       // index of the card on screen
let finishing = false; // true when the card on screen is the last one being played

const blankCards = () => CARDS.map(() => ({ seen: false, by: null }));
const teamName = t => S.names[t].trim() || TEAMS[t].name;
// Members are kept as typed (one per line or separated by commas) and tidied up for display.
const memberList = t => S.members[t].split(/[\n,]/).map(m => m.trim()).filter(Boolean).join(", ");
// Scores are always added up from the board, so changing who got a card can never leave a wrong total.
const score = t => S.cards.reduce((sum, c, i) => sum + (c.by === t ? CARDS[i].pts : 0), 0);

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- board ---------- */
function renderBoard(deal = false) {
  let h = CATEGORIES.map(c => `<h2 class="cat">${esc(c.name)}</h2>`).join("");
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < CATEGORIES.length; col++) {
      const i = CARDS.findIndex(c => c.col === col && c.row === row);
      if (i < 0) { h += "<span></span>"; continue; }
      const c = CARDS[i], { seen, by } = S.cards[i];
      const result = by != null ? teamName(by) : "No points";
      h += `<button class="tile${seen ? " done" : ""}${by != null ? " won" : ""}" data-i="${i}"
        style="--i:${row * CATEGORIES.length + col};${by != null ? `--c:${TEAMS[by].color}` : ""}"
        aria-label="${esc(c.cat)}, ${c.pts} points${seen ? `, played, ${esc(result)}` : ""}">` +
        (seen ? `<strong>${by != null ? "+" + c.pts : c.pts}</strong><small>${esc(result)}</small>` : `<span>${c.pts}</span>`) +
        `</button>`;
    }
  }
  $("board").style.setProperty("--cols", CATEGORIES.length);
  $("board").style.setProperty("--rows", ROWS);
  $("board").classList.toggle("deal", deal);
  $("board").innerHTML = h;
}

function renderScores() {
  const before = TEAMS.map((_, t) => +(document.querySelector(`[data-n="${t}"]`)?.dataset.v ?? score(t)));
  $("scores").innerHTML = TEAMS.map((team, t) => `
    <div class="sc" style="--c:${team.color}">
      <div class="who">
        <input data-name="${t}" value="${esc(S.names[t])}" placeholder="${team.name}" maxlength="24" aria-label="Name of ${team.name}" title="Click to rename" autocomplete="off" spellcheck="false">
        <button class="mem" data-mem="${t}">${memberList(t) ? `<span>${esc(memberList(t))}</span> <u>Edit</u>` : "<u>+ Add members</u>"}</button>
      </div>
      <span class="n" data-n="${t}" data-v="${score(t)}">${score(t)}</span>
    </div>`).join("");
  TEAMS.forEach((_, t) => { if (before[t] !== score(t)) countUp(t, before[t], score(t)); });
}

function countUp(t, from, to) {
  const el = document.querySelector(`[data-n="${t}"]`);
  if (reduce) return;
  el.classList.add("bump");
  const t0 = performance.now(), dur = 700;
  const step = now => { const k = Math.min(1, Math.max(0, (now - t0) / dur)); el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- team names and members ---------- */
function openTeams(t) {
  $("teamForms").innerHTML = TEAMS.map((team, i) => `
    <div class="tf" style="--c:${team.color}">
      <label>Team name<input data-name="${i}" value="${esc(S.names[i])}" placeholder="${team.name}" maxlength="24" autocomplete="off" spellcheck="false"></label>
      <label>Members, one per line<textarea data-members="${i}" rows="6" spellcheck="false">${esc(S.members[i])}</textarea></label>
    </div>`).join("");
  $("teams").showModal();
  document.querySelector(`[data-members="${t}"]`).focus();
}

/* ---------- question ---------- */
function openCard(i) {
  open = i;
  finishing = !S.cards[i].seen && S.cards.filter(c => !c.seen).length === 1;
  const c = CARDS[i];
  $("qCat").textContent = c.cat;
  $("qPts").textContent = c.pts + " points";
  $("qText").textContent = c.q;
  renderAnswer();
  $("modal").hidden = false;
  $("game").inert = $("top").inert = true; // keep the keyboard inside the question
  $("card").focus({ preventScroll: true });
}

function renderAnswer() {
  const c = CARDS[open], { seen, by } = S.cards[open];
  $("answer").innerHTML = seen ? `<span>Answer</span><strong>${esc(c.a)}</strong>` : "";
  $("btnBack").classList.toggle("ghost", by == null);
  if (!seen) {
    $("actions").innerHTML = `<button class="big" data-a="reveal">Show answer</button>`;
    return;
  }
  $("actions").innerHTML = `<p>Who got it right?</p>` +
    TEAMS.map((team, t) => `<button class="big tm" style="--c:${team.color}" data-a="award" data-t="${t}" aria-pressed="${by === t}">${esc(teamName(t))}</button>`).join("") +
    `<button class="big tm none" data-a="award" data-t="" aria-pressed="false">No one</button>` +
    `<p class="tally" role="status">${by != null ? `<b style="--c:${TEAMS[by].color}">+${c.pts} for ${esc(teamName(by))}!</b> ` : ""}Score: ${TEAMS.map((_, t) => `${esc(teamName(t))} ${score(t)}`).join(", ")}</p>`;
}

function reveal() {
  S.cards[open].seen = true; save();
  renderAnswer();
  $("answer").classList.remove("in"); void $("answer").offsetWidth; $("answer").classList.add("in");
  beep(660, .2, "triangle");
  $("card").focus({ preventScroll: true });
}

// team is 0, 1, or null for "No one". Picking again moves the points, it never adds them twice.
function award(team) {
  const card = S.cards[open], changed = card.by !== team;
  card.by = team; save();
  if (team == null) return closeCard();
  renderAnswer();
  if (changed) { beepWin(); burst(160); }
  $("btnBack").focus({ preventScroll: true });
}

function closeCard() {
  const i = open, finished = finishing && S.cards[i].seen;
  open = null; finishing = false;
  $("modal").hidden = true;
  $("game").inert = $("top").inert = false;
  renderBoard(); renderScores();
  if (finished) return endGame();
  document.querySelector(`.tile[data-i="${i}"]`).focus({ preventScroll: true });
}

/* ---------- end ---------- */
function endGame() { S.phase = "end"; save(); show(); if (TEAMS.some((_, t) => score(t))) burst(400); }

function renderEnd() {
  const ranked = TEAMS.map((team, t) => ({ name: teamName(t), members: memberList(t), color: team.color, score: score(t) })).sort((a, b) => b.score - a.score);
  const lead = ranked[0].score - ranked[1].score, tie = lead === 0, left = S.cards.filter(c => !c.seen).length;
  $("winTitle").textContent = !ranked[0].score ? "No points yet" : tie ? "It's a tie! Maligayang Pasko!" : `${ranked[0].name} wins! Maligayang Pasko!`;
  $("winBy").textContent = [tie ? "" : `Ahead by ${lead} points`, left ? `${left} of ${CARDS.length} cards not played yet` : ""].filter(Boolean).join(" · ");
  $("podium").classList.toggle("tie", tie);
  $("podium").innerHTML = ranked.map((t, k) => `<li style="--c:${t.color};--i:${ranked.length - k}">${tie ? "" : `<b>${k + 1}.</b>`}<div>${esc(t.name)}${t.members ? `<small>${esc(t.members)}</small>` : ""}</div><span>${t.score}</span></li>`).join("");
}

function newGame() { S.cards = blankCards(); S.phase = "game"; save(); show(true); }

/* ---------- screens ---------- */
function show(deal = false) {
  const end = S.phase === "end";
  $("game").hidden = $("tools").hidden = end;
  $("end").hidden = !end;
  if (end) renderEnd(); else { renderBoard(deal); renderScores(); }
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
$("board").onclick = e => { const b = e.target.closest(".tile"); if (b) openCard(+b.dataset.i); };
document.addEventListener("input", e => { // saves while typing
  const { name, members } = e.target.dataset;
  if (name != null) S.names[+name] = e.target.value;
  if (members != null) S.members[+members] = e.target.value;
  save();
});
$("scores").onclick = e => { const b = e.target.closest("[data-mem]"); if (b) openTeams(+b.dataset.mem); };
$("teams").onclose = () => { renderScores(); renderBoard(); };
$("scores").onchange = () => renderBoard(); // played cards show the team name
$("actions").onclick = e => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  if (b.dataset.a === "reveal") reveal(); else award(b.dataset.t === "" ? null : +b.dataset.t);
};
$("btnBack").onclick = closeCard;
$("btnEnd").onclick = endGame;
$("btnBoard").onclick = () => { S.phase = "game"; save(); show(); };
$("btnAgain").onclick = newGame;
let sure = 0;
const resetNew = () => { clearTimeout(sure); sure = 0; $("btnNew").textContent = "New game"; };
$("btnNew").onclick = () => { // asks twice, because it clears the scores
  if (sure) { resetNew(); return newGame(); }
  $("btnNew").textContent = "Click again to clear scores";
  sure = setTimeout(resetNew, 3000);
};
document.addEventListener("keydown", e => {
  if (open == null) return;
  if (e.key === "Escape") closeCard();
  else if (e.key === "Enter" && !e.repeat && e.target.tagName !== "BUTTON" && !S.cards[open].seen) { e.preventDefault(); reveal(); }
});

/* ---------- boot ---------- */
const valid = d => d && Array.isArray(d.names) && Array.isArray(d.cards) && d.cards.length === CARDS.length;
function start(data) {
  let saved = data;
  if (!valid(saved)) try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  S = valid(saved) ? saved : { phase: "game", names: TEAMS.map(t => t.name), cards: blankCards() };
  if (!Array.isArray(S.members)) S.members = TEAMS.map(() => "");
  makeSky(); show(true);
}
window.claude?.hot?.snapshot?.(() => S);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
