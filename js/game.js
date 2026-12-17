{
const KEY = "jingleJeopardy.v2";
const TEAMS = [{ name: "Team A", color: "#E8CA04" }, { name: "Team B", color: "#7DD3FC" }];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Every card on the board, column by column.
const CARDS = CATEGORIES.flatMap((c, col) => c.questions.map((q, row) => ({ ...q, cat: c.name, col, row })));
const ROWS = Math.max(...CATEGORIES.map(c => c.questions.length));

// Card colors go from cool to hot as the questions get harder.
const HEAT = [["#6344F5", "#4226C4"], ["#9530F5", "#6413BD"], ["#D62F9B", "#9C1471"], ["#EE6414", "#B93D08"]];
const level = row => Math.round(row / Math.max(1, ROWS - 1) * (HEAT.length - 1));
const heat = row => { const [a, b] = HEAT[level(row)]; return `--h:${a};--h2:${b}`; };

const svg = (cls, box, body) => `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="xMidYMin" aria-hidden="true">${body}</svg>`;
const ICONS = {
  music: svg("ic bob", "0 0 24 24", `<path d="M8.5 18V6.2L20 3.5v12" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="5.8" cy="18" r="3.2"/><circle cx="17.3" cy="15.5" r="3.2"/>`),
  movies: svg("ic clap", "0 0 24 24", `<rect x="2.5" y="10.5" width="19" height="11" rx="2"/><path class="arm" d="M2.5 9.3 20.4 4.5l-1-3.6L1.5 5.7z"/>`),
  bulb: svg("ic bulb", "0 0 24 24", `<path d="M12 4.5a6.2 6.2 0 0 0-3.7 11.2c.7.6 1 1.2 1 2h5.4c0-.8.3-1.4 1-2A6.2 6.2 0 0 0 12 4.5zM9.4 19h5.2v1.4a2.6 2.6 0 0 1-5.2 0z"/><path class="ray" d="M12 0v2.6M2.4 3.4l2 2M21.6 3.4l-2 2M0 11.5h2.8M24 11.5h-2.8" stroke="currentColor" stroke-width="2" fill="none"/>`),
  parol: svg("ic swing", "0 0 24 24", `<path fill-rule="evenodd" d="M12 0a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 2.4L10 7l-5 .4 3.800 3.300L7.600 15.600 12 13l4.400 2.600-1.200-4.900L19 7.400 14 7z"/><path d="M6.500 18.300 4.500 24h4l1-4.800zM17.500 18.300l2 5.700h-4l-1-4.800z"/>`),
  tech: svg("ic", "0 0 24 24", `<path fill-rule="evenodd" d="M5 3h14a2 2 0 0 1 2 2v11H3V5a2 2 0 0 1 2-2zm.5 2.500v8h13v-8z"/><path d="M0 17.500h24l-1.500 3.500h-21z"/><path d="M8 7l2.500 2.500L8 12" fill="none" stroke="currentColor" stroke-width="1.800"/><path class="cursor" d="M12.500 11h4v1.800h-4z"/>`),
  crown: svg("crown", "0 0 24 18", `<path d="M2.500 17h19L24 4.500l-6.300 4L12 0 6.300 8.500 0 4.500z"/>`),
};

// Split text so each word or letter can be animated. Screen readers still get the plain text.
const words = text => text.split(/\s+/).map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(" ");
const letters = text => { let i = 0; return text.split(/\s+/).map(w => `<span class="w">${[...w].map(l => `<span class="l" style="--i:${i++}">${esc(l)}</span>`).join("")}</span>`).join(" "); };

const center = el => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };

// Game state, plain JSON. cards[i] = { seen: was the answer shown, by: 0, 1 or null (which team got it) }
let S;
let open = null;       // index of the card on screen
let finishing = false; // true when the card on screen is the last one being played
let wasBy = null;      // who had the card on screen before it was opened

const blankCards = () => CARDS.map(() => ({ seen: false, by: null }));
const teamName = t => S.names[t].trim() || TEAMS[t].name;
// Members are kept as typed (one per line or separated by commas) and tidied up for display.
const memberList = t => S.members[t].split(/[\n,]/).map(m => m.trim()).filter(Boolean).join(", ");
// Scores are always added up from the board, so changing who got a card can never leave a wrong total.
const score = t => S.cards.reduce((sum, c, i) => sum + (c.by === t ? CARDS[i].pts : 0), 0);

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- board ---------- */
function renderBoard(deal = false) {
  let h = CATEGORIES.map((c, col) => `<h2 class="cat" style="--col:${col}">${ICONS[c.icon] || ""}<span>${esc(c.name)}</span></h2>`).join("");
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < CATEGORIES.length; col++) {
      const i = CARDS.findIndex(c => c.col === col && c.row === row);
      if (i < 0) { h += "<span></span>"; continue; }
      const c = CARDS[i], { seen, by } = S.cards[i];
      const result = by != null ? teamName(by) : "No points";
      h += `<button class="tile${seen ? " done" : ""}${by != null ? " won" : ""}" data-i="${i}"
        style="--col:${col};--row:${row};--i:${row * CATEGORIES.length + col};--d:${row + col};${heat(row)};${by != null ? `--c:${TEAMS[by].color}` : ""}"
        aria-label="${esc(c.cat)}, ${c.pts} points${seen ? `, played, ${esc(result)}` : ""}">` +
        (seen ? `<strong>${by != null ? "+" + c.pts : c.pts}</strong><small>${esc(result)}</small>` : `<span class="num">${c.pts}</span><span class="lv">${"<i></i>".repeat(level(row) + 1)}</span>`) +
        `</button>`;
    }
  }
  $("board").style.setProperty("--cols", CATEGORIES.length);
  $("board").style.setProperty("--rows", ROWS);
  $("board").classList.toggle("deal", deal);
  $("board").innerHTML = h;
}

const membersButton = t => `<button class="mem" data-mem="${t}">${memberList(t) ? `<span>${esc(memberList(t))}</span> <u>Edit</u>` : "<u>+ Add members</u>"}</button>`;

// wait: how long the old score stays up before counting to the new one (while the points fly over)
function renderScores(wait = 0) {
  const before = TEAMS.map((_, t) => +(document.querySelector(`[data-n="${t}"]`)?.dataset.v ?? score(t)));
  $("scores").innerHTML = TEAMS.map((team, t) => `
    <div class="sc${score(t) > score(1 - t) ? " lead" : ""}" style="--c:${team.color}">
      <div class="who">
        <input data-name="${t}" value="${esc(S.names[t])}" placeholder="${team.name}" maxlength="24" aria-label="Name of ${team.name}" title="Click to rename" autocomplete="off" spellcheck="false">
        ${membersButton(t)}
      </div>
      ${score(t) > score(1 - t) ? ICONS.crown : ""}
      <span class="n" data-n="${t}" data-v="${score(t)}">${score(t)}</span>
    </div>`).join("");
  TEAMS.forEach((_, t) => { if (before[t] !== score(t)) countUp(document.querySelector(`[data-n="${t}"]`), before[t], score(t), wait); });
}

function countUp(el, from, to, wait = 0) {
  if (reduce) return;
  el.textContent = from;
  setTimeout(() => {
    el.classList.add("bump");
    const t0 = performance.now(), dur = 700;
    const step = now => { const k = Math.min(1, Math.max(0, (now - t0) / dur)); el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, wait);
}

// The points leave the card they were won on and land on the team's score.
function flyPoints(i, t, wait) {
  if (reduce) return;
  const a = center(document.querySelector(`.tile[data-i="${i}"]`)), b = center(document.querySelector(`[data-n="${t}"]`));
  const el = document.createElement("div");
  el.className = "fly"; el.textContent = "+" + CARDS[i].pts; el.style.setProperty("--c", TEAMS[t].color);
  document.body.append(el);
  const at = (x, y, s) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`;
  el.animate([
    { transform: at(a.x, a.y, .4), opacity: 0 },
    { transform: at(a.x, a.y - 30, 1.5), opacity: 1, offset: .25 },
    { transform: at((a.x + b.x) / 2, Math.min(a.y, b.y) + Math.abs(a.y - b.y) * .3, 1.2), opacity: 1, offset: .65 },
    { transform: at(b.x, b.y, .6), opacity: .9 },
  ], { duration: FLY, delay: wait, easing: "ease-in-out", fill: "backwards" }).onfinish = () => {
    el.remove(); burst(36, { ...b, cols: [TEAMS[t].color, "#fff"], speed: .55 }); beep(1047, .15, "triangle");
  };
}
const MORPH = 320, FLY = 800; // how long a card takes to shrink back, and points to fly, in ms

/* ---------- title screen ---------- */
function renderIntro() {
  $("title").innerHTML = `<span aria-hidden="true">${letters("Jingle Jeopardy")}</span>`;
  $("count").textContent = `Two teams, ${CATEGORIES.length} categories, ${CARDS.length} questions.`;
  renderVersus();
}
function renderVersus() {
  $("versus").innerHTML = TEAMS.map((team, t) => `<div class="vs" style="--c:${team.color}"><b>${esc(teamName(t))}</b>${membersButton(t)}</div>`).join(`<i>vs</i>`);
}

// A San Fernando style giant lantern: rings of colored lamps around a star, lit in a chase.
function lantern() {
  const ring = (n, body, ringNo, turn = 0) => Array.from({ length: n }, (_, i) =>
    `<g transform="rotate(${i * 360 / n + turn})"><g class="lamp" style="--w:${(ringNo * .35 + i * 2.4 / n * (ringNo % 2 ? 2 : 1)).toFixed(2)}">${body(i)}</g></g>`).join("");
  const of = (...c) => i => c[i % c.length];
  const bulb = of("#FFE45C", "#FF9A3D", "#8EE05A", "#C9A8FF"), petal = of("#F26A1B", "#E8388F"), gem = of("#7AC70C", "#FFE45C"), kite = of("#A64DFF", "#FF7AB8");
  const star = Array.from({ length: 10 }, (_, i) => {
    const p = k => { const a = k * Math.PI / 5 - Math.PI / 2, R = k % 2 ? 34 : 84; return `${(Math.cos(a) * R).toFixed(1)},${(Math.sin(a) * R).toFixed(1)}`; };
    return `<polygon points="0,0 ${p(i)} ${p(i + 1)}" fill="${i % 2 ? "#C79A00" : "#FFE45C"}"/>`;
  }).join("");
  const tail = x => `<g transform="translate(${x} 172)"><g class="tail"><path d="M-14 0h28l10 96-12-10-12 10-12-10-12 10z" fill="#E8388F"/><path d="M-6 0H6l4 86-10 8-10-8z" fill="#FFE45C"/></g></g>`;
  return svg("lantern", "-210 -330 420 640", `<path d="M0-330V-190" stroke="#E8CA04" stroke-width="4"/>${tail(-92)}${tail(92)}
    <circle r="196" fill="#180a4d" stroke="#E8CA04" stroke-width="6"/>` +
    ring(28, i => `<circle cy="-178" r="8.500" fill="${bulb(i)}"/>`, 0) +
    ring(14, i => `<path d="M0-164C24-148 22-116 0-100-22-116-24-148 0-164z" fill="${petal(i)}"/>`, 1) +
    ring(14, i => `<path d="M0-162l8 13-8 13-8-13z" fill="${gem(i)}"/>`, 2, 360 / 28) +
    ring(10, i => `<path d="M0-98l15 20L0-40-15-78z" fill="${kite(i)}"/>`, 3, 18) +
    `<g class="star">${star}</g>`);
}

/* ---------- team names and members ---------- */
function openTeams(t) {
  $("teamForms").innerHTML = TEAMS.map((team, i) => `
    <div class="tf" style="--c:${team.color}">
      <label>Team name<input data-name="${i}" value="${esc(S.names[i])}" placeholder="${team.name}" maxlength="24" autocomplete="off" spellcheck="false"></label>
      <label>Members, one per line<textarea data-members="${i}" rows="6" spellcheck="false">${esc(S.members[i])}</textarea></label>
    </div>`).join("");
  $("teamsBack").textContent = S.phase === "intro" ? "← Back" : "← Back to the board";
  $("teams").showModal();
  document.querySelector(`[data-members="${t}"]`).focus();
}

/* ---------- question ---------- */
function openCard(i) {
  open = i; wasBy = S.cards[i].by;
  finishing = !S.cards[i].seen && S.cards.filter(c => !c.seen).length === 1;
  const c = CARDS[i], icon = CATEGORIES[c.col].icon;
  $("modal").style.cssText = heat(c.row);
  $("qCat").innerHTML = (ICONS[icon] || "") + `<span>${esc(c.cat)}</span>`;
  $("qPts").textContent = c.pts + " points";
  $("qText").innerHTML = words(c.q);
  renderAnswer();
  $("frame").getAnimations().forEach(a => a.cancel());
  $("modal").classList.remove("closing");
  $("modal").hidden = false;
  $("game").inert = $("top").inert = true; // keep the keyboard inside the question
  $("card").scrollTop = 0;
  $("card").focus({ preventScroll: true });
  morph(i, true); beep(392, .12, "triangle"); setTimeout(() => beep(587, .16, "triangle"), 90);
}

// Grow the question out of its card on the board, or shrink it back in.
function morph(i, opening) {
  if (reduce) return null;
  const a = document.querySelector(`.tile[data-i="${i}"]`).getBoundingClientRect(), b = $("frame").getBoundingClientRect();
  const small = { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width},${a.height / b.height})`, opacity: opening ? .5 : 0 };
  const full = { transform: "none", opacity: 1 };
  return $("frame").animate(opening ? [small, full] : [full, small], { duration: opening ? 480 : MORPH, easing: opening ? "cubic-bezier(.2,1.15,.3,1)" : "ease-in", fill: "forwards" });
}

function renderAnswer() {
  const c = CARDS[open], { seen, by } = S.cards[open];
  $("answer").innerHTML = seen ? `<span>Answer</span><strong><span class="sr">${esc(c.a)}</span><span aria-hidden="true">${letters(c.a)}</span></strong>` : "";
  $("btnBack").classList.toggle("ghost", by == null);
  if (!seen) {
    $("actions").innerHTML = `<button class="big pulse" data-a="reveal">Show answer</button>`;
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
  [440, 554, 660].forEach((f, i) => setTimeout(() => beep(f, .2, "triangle"), i * 80));
  $("card").focus({ preventScroll: true });
  $("card").scrollTo({ top: $("card").scrollHeight, behavior: reduce ? "auto" : "smooth" }); // small screens: bring the team buttons into view
}

// team is 0, 1, or null for "No one". Picking again moves the points, it never adds them twice.
function award(team) {
  const card = S.cards[open], changed = card.by !== team;
  card.by = team; save();
  if (team == null) { beep(196, .3, "triangle"); return closeCard(); }
  renderAnswer();
  if (changed) {
    const btn = document.querySelector(`#actions [data-t="${team}"]`);
    btn.classList.add("hit"); beepWin(); burst(170, { ...center(btn), cols: [TEAMS[team].color, "#fff", "#E8CA04", "#FF7AB8"] });
  }
  $("btnBack").focus({ preventScroll: true });
}

function closeCard() {
  const i = open, finished = finishing && S.cards[i].seen, by = S.cards[i].by, won = by != null && by !== wasBy;
  open = null; finishing = false;
  $("game").inert = $("top").inert = false;
  const hide = () => { if (open == null) { $("modal").hidden = true; $("modal").classList.remove("closing"); } };
  if (finished) { hide(); renderBoard(); renderScores(); return endGame(); }
  renderBoard(); renderScores(won ? MORPH + FLY : MORPH);
  const tile = document.querySelector(`.tile[data-i="${i}"]`);
  const a = morph(i, false);
  if (a) { $("modal").classList.add("closing"); tile.classList.add("just"); a.onfinish = hide; } else hide();
  if (won) flyPoints(i, by, MORPH);
  tile.focus({ preventScroll: true });
}

/* ---------- end ---------- */
function endGame() {
  S.phase = "end"; save(); go();
  if (!TEAMS.some((_, t) => score(t))) return;
  jingle();
  [[.2, .35], [.8, .3], [.5, .25]].forEach(([x, y], i) => setTimeout(() => burst(130, { x: innerWidth * x, y: innerHeight * y }), 500 + i * 450));
  rain(5000);
}

function renderEnd() {
  const ranked = TEAMS.map((team, t) => ({ name: teamName(t), members: memberList(t), color: team.color, score: score(t) })).sort((a, b) => b.score - a.score);
  const lead = ranked[0].score - ranked[1].score, tie = lead === 0, left = S.cards.filter(c => !c.seen).length;
  $("winTitle").innerHTML = words(!ranked[0].score ? "No points yet" : tie ? "It's a tie! Maligayang Pasko!" : `${ranked[0].name} wins! Maligayang Pasko!`);
  $("winBy").textContent = [tie ? "" : `Ahead by ${lead} points`, left ? `${left} of ${CARDS.length} cards not played yet` : ""].filter(Boolean).join(" · ");
  $("podium").classList.toggle("tie", tie);
  $("podium").innerHTML = ranked.map((t, k) => `
    <li style="--c:${t.color};--k:${k}">
      <div class="nm">${!tie && k === 0 ? ICONS.crown : ""}<b>${esc(t.name)}</b>${t.members ? `<small>${esc(t.members)}</small>` : ""}</div>
      <div class="bar"><span>${t.score}</span></div>
    </li>`).join("");
  document.querySelectorAll("#podium span").forEach((el, k) => { if (ranked[k].score) countUp(el, 0, ranked[k].score, 900); });
}

function newGame() { S.cards = blankCards(); S.phase = "intro"; save(); go(); }

/* ---------- screens ---------- */
function show(deal = false) {
  const p = S.phase;
  $("intro").hidden = p !== "intro";
  $("top").hidden = p === "intro";
  $("game").hidden = $("tools").hidden = p !== "game";
  $("end").hidden = p !== "end";
  if (p === "intro") renderIntro();
  if (p === "game") { renderBoard(deal); renderScores(); }
  if (p === "end") renderEnd();
  scrollTo(0, 0);
}
// Change screens with a circle that opens from wherever was clicked (browsers without it just switch).
function go(deal) {
  if (reduce || !document.startViewTransition) return show(deal);
  const t = document.startViewTransition(() => show(deal));
  t.ready.catch(() => {}); t.finished.catch(() => {});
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
// The chorus of "Jingle Bells" (1857, public domain)
function jingle() {
  let at = 0;
  [[659, 1], [659, 1], [659, 2], [659, 1], [659, 1], [659, 2], [659, 1], [784, 1], [523, 1.5], [587, .5], [659, 3]]
    .forEach(([f, len]) => { setTimeout(() => beep(f, .16 * len + .12, "triangle"), at); at += len * 190; });
}
function beepWin() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .18, "triangle"), i * 90)); }

const fx = $("fx"), cx = fx.getContext("2d");
let parts = [], raf = 0, unit = 1; // unit: canvas pixels per CSS pixel, grown on big screens like the rest of the page
const CONFETTI = ["#E8CA04", "#ffffff", "#B98CFF", "#FF7AB8", "#FF9A3D", "#8EE05A"];
function burst(n, { x = innerWidth / 2, y = innerHeight * .45, cols = CONFETTI, speed = 1 } = {}) {
  if (reduce) return;
  sizeFx();
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = (6 + Math.random() * 12) * speed;
    parts.push({ x: x * devicePixelRatio, y: y * devicePixelRatio, vx: Math.cos(a) * v * unit, vy: (Math.sin(a) * v - 8 * speed) * unit,
      r: (4 + Math.random() * 6) * unit, c: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .4, star: i % 3 === 0, life: 1 });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}
function sizeFx() {
  const w = innerWidth * devicePixelRatio, h = innerHeight * devicePixelRatio;
  if (fx.width !== w || fx.height !== h) { fx.width = w; fx.height = h; }
  unit = devicePixelRatio * parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
}
// Confetti falling from the top while the winner is on screen
function rain(ms) {
  if (reduce) return;
  const stop = performance.now() + ms, id = setInterval(() => {
    if (S.phase !== "end" || performance.now() > stop) return clearInterval(id);
    sizeFx();
    for (let i = 0; i < 4; i++) parts.push({ x: Math.random() * fx.width, y: -20, vx: (Math.random() - .5) * 3 * unit, vy: (1 + Math.random() * 2) * unit,
      r: (4 + Math.random() * 6) * unit, c: CONFETTI[Math.floor(Math.random() * CONFETTI.length)], rot: Math.random() * 6, vr: (Math.random() - .5) * .3, star: i === 0, life: 1.3, g: .06 });
    if (!raf) raf = requestAnimationFrame(tick);
  }, 70);
}
function drawStar(r) { cx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .45 : r; const a = i * Math.PI / 5 - Math.PI / 2; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } cx.closePath(); cx.fill(); }
function tick() {
  cx.clearRect(0, 0, fx.width, fx.height);
  parts = parts.filter(p => p.life > 0 && p.y < fx.height + 40);
  for (const p of parts) {
    p.vy += (p.g || .35) * unit; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= .006;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = Math.max(0, Math.min(1, p.life)); cx.fillStyle = p.c;
    if (p.star) drawStar(p.r * 1.4); else cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
    cx.restore();
  }
  raf = parts.length ? requestAnimationFrame(tick) : 0;
  if (!raf) cx.clearRect(0, 0, fx.width, fx.height);
}

function makeScene() {
  $("hero").innerHTML = lantern();
  // string lights across the top: each piece is one drape of wire with four bulbs
  const cols = ["#E8CA04", "#FF8A2B", "#C08BFF", "#8EE05A"];
  $("lights").innerHTML = Array.from({ length: 26 }, (_, k) => svg("", "0 0 160 40", `<path d="M0 3Q80 34 160 3" fill="none" stroke="#12063d" stroke-width="2.500"/>` +
    [20, 60, 100, 140].map((x, i) => { const u = x / 160, y = 3 + 62 * u * (1 - u); return `<g class="lb" style="--i:${k * 4 + i}" fill="${cols[i]}"><rect x="${x - 2.5}" y="${y - 2}" width="5" height="6" fill="#12063d"/><ellipse cx="${x}" cy="${y + 10}" rx="4.800" ry="7"/></g>`; }).join(""))).join("");
  if (reduce) return;
  $("sky").innerHTML = `<b></b><b></b><b></b>` + Array.from({ length: 20 }, () => {
    const s = 8 + Math.random() * 22;
    return `<i style="left:${Math.random() * 100}%;--s:${s}px;--d:${14 + Math.random() * 16}s;--dl:${-Math.random() * 30}s;--x:${(Math.random() - .5) * 160}px"></i>`;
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
$("scores").onclick = $("versus").onclick = e => { const b = e.target.closest("[data-mem]"); if (b) openTeams(+b.dataset.mem); };
$("teams").onclose = () => { renderScores(); renderBoard(); renderVersus(); };
const startGame = () => { S.phase = "game"; save(); go(true); };
$("btnStart").onclick = startGame;
$("btnHow").onclick = () => { $("how").returnValue = ""; $("how").showModal(); };
$("how").onclose = () => { if ($("how").returnValue === "start") startGame(); };
// remember where the click was, for the circle that changes screens
document.addEventListener("pointerdown", e => { const r = document.documentElement.style; r.setProperty("--vx", e.clientX + "px"); r.setProperty("--vy", e.clientY + "px"); }, true);
// cards lean toward the pointer
$("board").onpointermove = e => {
  const t = e.target.closest(".tile"); if (!t || e.pointerType !== "mouse") return;
  const b = t.getBoundingClientRect();
  t.style.setProperty("--ry", ((e.clientX - b.left) / b.width - .5) * 16 + "deg");
  t.style.setProperty("--rx", ((e.clientY - b.top) / b.height - .5) * -16 + "deg");
};
$("board").onpointerout = e => { const t = e.target.closest(".tile"); if (t && !t.contains(e.relatedTarget)) { t.style.removeProperty("--rx"); t.style.removeProperty("--ry"); } };
$("scores").onchange = () => renderBoard(); // played cards show the team name
$("actions").onclick = e => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  if (b.dataset.a === "reveal") reveal(); else award(b.dataset.t === "" ? null : +b.dataset.t);
};
$("btnBack").onclick = closeCard;
$("btnEnd").onclick = endGame;
$("btnBoard").onclick = () => { S.phase = "game"; save(); go(); };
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
  S = valid(saved) ? saved : { phase: "intro", names: TEAMS.map(t => t.name), cards: blankCards() };
  if (!Array.isArray(S.members)) S.members = TEAMS.map(() => "");
  makeScene(); show(true);
}
window.claude?.hot?.snapshot?.(() => S);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
