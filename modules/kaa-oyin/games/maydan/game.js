/**
 * Maydan iyelew: game page. All texts, task values and the board size come from content.json.
 * Changing the language keeps the current game.
 */
(async function () {
  "use strict";

  const M = window.MaydanMath;
  const $ = id => document.getElementById(id);
  const SAVE_KEY = "mathkaa_oyin_maydan_v1";
  const CELL = 40;

  const shell = await window.GameShell.load("content.json", () => drawAll());
  if (!shell) return;
  const { data, store, t, raw, pick } = shell;
  const { cols, rows } = data.board;

  const saved = store.read(SAVE_KEY) || {};
  let mode = data.modes.find(m => m.id === saved.mode) || data.modes[0];
  let versus = saved.versus === "friend" ? "friend" : "computer";

  let game;             // { board, shapes, player, task, round, passes, over }
  let draft = null;     // The rectangle being drawn.
  let anchor = null;    // First corner of the draft.
  let cursor = { x: 0, y: 0 };
  let messages = [];    // Functions, so that a language change can redraw them.
  let timer = 0;
  let landed = 0;       // Shapes already animated.
  let starter = 0;      // The first move is an advantage, so it alternates between games.

  const isComputer = () => versus === "computer" && game.player === 1;
  const name = p => (versus === "computer" ? t(p === 0 ? "you" : "computer") : t(`p${p}`));

  function start(first = 0) {
    clearTimeout(timer);
    starter = first;
    game = { board: M.newBoard(data.board), shapes: [], player: starter, task: M.makeTask(mode), round: 1, passes: 0, over: false };
    messages = [];
    landed = 0;
    cursor = M.corner(game.board, starter);
    draft = anchor = null;
    store.write(SAVE_KEY, { mode: mode.id, versus });
    beginTurn();
  }

  function endTurn(passed) {
    draft = anchor = null;
    game.passes = passed ? game.passes + 1 : 0;
    const full = !game.board.cells.includes(null);
    if (full || game.passes >= 4 || (game.player !== starter && game.round >= data.rounds)) {
      game.over = true;
      drawAll();
      return;
    }
    if (game.player !== starter) game.round++;
    game.player = 1 - game.player;
    game.task = M.makeTask(mode);
    beginTurn();
  }

  function beginTurn() {
    const now = game;
    game.waiting = !M.moves(game.board, game.player, game.task).length;
    if (game.waiting) {
      const p = game.player;
      messages.push(() => `<p>${t("noMove", { p: name(p) })}</p>`);
      drawAll();
      timer = setTimeout(() => { if (now === game) endTurn(true); }, 1600);
      return;
    }
    drawAll();
    if (isComputer()) {
      timer = setTimeout(() => { if (now === game) commit(M.computerMove(game.board, 1, game.task)); }, 1100);
    }
  }

  function commit(r) {
    const p = game.player, task = game.task;
    const top = M.moves(game.board, p, task).reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a), r);
    game.board = M.place(game.board, p, r);
    game.shapes.push({ ...r, p });
    messages = messages.filter(m => m.keep).slice(-1).concat(() => `<p>${t("placed", { p: name(p), w: r.w, h: r.h, s: r.w * r.h })}</p>`);
    messages.at(-1).keep = true;
    if (task.type === "perimeter" && !isComputer() && top.w * top.h > r.w * r.h) {
      messages.push(() => `<p class="soft">${t("bigger", { w: top.w, h: top.h, s: top.w * top.h })}</p>`);
      messages.at(-1).keep = true;
    }
    endTurn(false);
  }

  function canPlay() { return !game.over && !game.waiting && !isComputer(); }

  function tryPlace() {
    if (!canPlay() || !draft) return;
    const { w, h } = draft, task = game.task;
    let html = null;
    if (!M.fits(task, draft)) {
      if (task.type === "sides") html = () => t("wrongSides", { w, h, a: task.a, b: task.b });
      else if (task.type === "area") html = () => t("wrongArea", { w, h, s: w * h, v: task.v });
      else html = () => t("wrongPerimeter", { w, h, s: 2 * (w + h), v: task.v });
    } else {
      const error = M.placeError(game.board, game.player, draft);
      if (error) html = () => t(error);
    }
    if (!html) { commit(draft); return; }
    messages = [() => `<p class="bad">${html()}</p>`];
    drawFeedback();
  }

  /* ---------- Drawing ---------- */
  function drawBoard() {
    const W = cols * CELL, H = rows * CELL;
    let lines = "";
    for (let x = 1; x < cols; x++) lines += `M${x * CELL} 0V${H}`;
    for (let y = 1; y < rows; y++) lines += `M0 ${y * CELL}H${W}`;
    let s = `<defs><pattern id="stripes" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="12" fill="#fff" opacity=".16"/></pattern></defs><path class="lines" d="${lines}"/>`;
    [0, 1].forEach(p => {
      if (M.score(game.board, p)) return;
      const c = M.corner(game.board, p);
      s += `<rect class="home h${p}" x="${c.x * CELL + 4}" y="${c.y * CELL + 4}" width="${CELL - 8}" height="${CELL - 8}" rx="4"/>`;
    });
    game.shapes.forEach((r, i) => {
      const box = `x="${r.x * CELL}" y="${r.y * CELL}" width="${r.w * CELL}" height="${r.h * CELL}" rx="5"`;
      const cx = (r.x + r.w / 2) * CELL, cy = (r.y + r.h / 2) * CELL;
      s += `<rect class="shape r${r.p}${i >= landed ? " fresh" : ""}" ${box}/>`;
      if (r.p === 1) s += `<rect class="stripe" ${box}/>`;
      s += r.w === 1 && r.h === 1 ? `<text x="${cx}" y="${cy}">1</text>`
        : `<text x="${cx}" y="${cy}"${r.w === 1 ? ` transform="rotate(-90 ${cx} ${cy})"` : ""}>${r.w} × ${r.h}</text>`;
    });
    landed = game.shapes.length;
    if (draft) {
      s += `<rect class="draft r${game.player}" x="${draft.x * CELL}" y="${draft.y * CELL}" width="${draft.w * CELL}" height="${draft.h * CELL}" rx="5"/>`;
      const cx = Math.max(38, Math.min(W - 38, (draft.x + draft.w / 2) * CELL));
      s += `<text class="size" x="${cx}" y="${(draft.y + draft.h / 2) * CELL}">${draft.w} × ${draft.h}</text>`;
    }
    s += `<rect class="cursor" x="${cursor.x * CELL + 3}" y="${cursor.y * CELL + 3}" width="${CELL - 6}" height="${CELL - 6}" rx="4"/>`;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
    $("board").setAttribute("aria-label", raw("board", { c: cols, r: rows }));
    $("board").innerHTML = s;
  }

  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function die(n) {
    if (!PIPS[n]) return `<span>${n}</span>`;
    return `<svg viewBox="0 0 68 68" role="img" aria-label="${n}"><rect x="3" y="3" width="62" height="62" rx="13"/>${PIPS[n].map(i => `<circle cx="${17 + (i % 3) * 17}" cy="${17 + Math.floor(i / 3) * 17}" r="6"/>`).join("")}</svg>`;
  }

  function drawPanel() {
    const { task, player } = game;
    $("scores").innerHTML = [0, 1].map(p => {
      const own = game.shapes.filter(r => r.p === p).map(r => r.w * r.h);
      return `<div class="score p${p}${!game.over && p === player ? " on" : ""}"><b>${name(p)}</b><span>${t("cells", { n: M.score(game.board, p) })}</span><small>${own.length > 1 ? own.join(" + ") : ""}</small></div>`;
    }).join("");
    $("turn").innerHTML = game.over ? "" : `${t("turn", { p: name(player) })}<small>${t("round", { n: game.round, all: data.rounds })}</small>`;
    $("task").innerHTML = game.over ? "" : task.type === "sides" ? `${die(task.a)}<span>×</span>${die(task.b)}` : `<span><i>${task.type === "area" ? "S" : "P"}</i> = ${task.v}</span>`;
    $("ask").innerHTML = game.over ? "" : pick(mode.task, { a: task.a, b: task.b, v: task.v });
    $("place").disabled = !canPlay() || !draft;
    $("rotate").disabled = !canPlay() || !draft || draft.w === draft.h;
    $("modes").setAttribute("aria-label", raw("mode"));
    $("modes").innerHTML = data.modes.map(m => `<button type="button" data-mode="${m.id}" aria-pressed="${m === mode}">${pick(m.name)}</button>`).join("");
    $("opponents").setAttribute("aria-label", raw("opponent"));
    $("opponents").innerHTML = ["computer", "friend"].map(v => `<button type="button" data-versus="${v}" aria-pressed="${v === versus}">${t(v)}</button>`).join("");
  }

  function drawFeedback() {
    let s = messages.map(m => m()).join("");
    if (game.over) {
      const [a, b] = [0, 1].map(p => M.score(game.board, p));
      const win = a > b ? 0 : 1;
      s = `<p class="end">${a === b ? t("tie", { a, b }) : t("win", { p: name(win), a, b })}</p>${s}`;
    } else if (!game.waiting && isComputer()) {
      s += `<p class="soft">${t("thinking")}</p>`;
    } else if (!game.waiting && !M.score(game.board, game.player)) {
      s += `<p class="soft">${t("draw")} ${t("first")}</p>`;
    }
    $("feedback").innerHTML = s;
  }

  function drawAll() { drawPanel(); drawBoard(); drawFeedback(); }

  /* ---------- Input ---------- */
  const between = (a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x) + 1, h: Math.abs(a.y - b.y) + 1 });
  function cellAt(e) {
    const box = $("board").getBoundingClientRect();
    const at = (v, n) => Math.max(0, Math.min(n - 1, Math.floor(v * n)));
    return { x: at((e.clientX - box.left) / box.width, cols), y: at((e.clientY - box.top) / box.height, rows) };
  }
  function setDraft(next) {
    draft = next;
    $("place").disabled = !draft;
    $("rotate").disabled = !draft || draft.w === draft.h;
    drawBoard();
  }

  let dragging = false;
  $("board").addEventListener("pointerdown", e => {
    if (!canPlay()) return;
    dragging = true;
    $("board").setPointerCapture(e.pointerId);
    anchor = cursor = cellAt(e);
    setDraft(between(anchor, cursor));
  });
  $("board").addEventListener("pointermove", e => {
    if (!dragging || !canPlay()) return;
    const c = cellAt(e);
    if (c.x === cursor.x && c.y === cursor.y) return;
    cursor = c;
    setDraft(between(anchor, cursor));
  });
  ["pointerup", "pointercancel"].forEach(type => $("board").addEventListener(type, () => { dragging = false; anchor = null; }));

  $("board").addEventListener("keydown", e => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step) {
      e.preventDefault();
      cursor = { x: Math.max(0, Math.min(cols - 1, cursor.x + step[0])), y: Math.max(0, Math.min(rows - 1, cursor.y + step[1])) };
      if (anchor && canPlay()) setDraft(between(anchor, cursor)); else drawBoard();
    } else if ((e.key === "Enter" || e.key === " ") && canPlay()) {
      e.preventDefault();
      if (anchor) { anchor = null; $("place").focus(); } else { anchor = cursor; setDraft(between(anchor, cursor)); }
    }
  });

  $("place").addEventListener("click", tryPlace);
  $("rotate").addEventListener("click", () => {
    if (!draft || !canPlay()) return;
    const w = draft.h, h = draft.w;
    setDraft({ x: Math.max(0, Math.min(draft.x, cols - w)), y: Math.max(0, Math.min(draft.y, rows - h)), w: Math.min(w, cols), h: Math.min(h, rows) });
  });
  $("newGame").addEventListener("click", () => start(1 - starter));
  $("modes").addEventListener("click", e => {
    const b = e.target.closest("[data-mode]");
    if (b) { mode = data.modes.find(m => m.id === b.dataset.mode); start(); }
  });
  $("opponents").addEventListener("click", e => {
    const b = e.target.closest("[data-versus]");
    if (b) { versus = b.dataset.versus; start(); }
  });

  start();
})();
