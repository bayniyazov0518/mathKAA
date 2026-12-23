/**
 * Maydan iyelew: pure rules, shared by the game page and tests/oyin-maydan.mjs.
 * A board is { cols, rows, cells }, where a cell holds null, 0 or 1 (the owner).
 * A rectangle is { x, y, w, h } in cells. Player 0 starts top left, player 1 bottom right.
 */
(function (root) {
  "use strict";

  const newBoard = ({ cols, rows }) => ({ cols, rows, cells: Array(cols * rows).fill(null) });
  const owner = (b, x, y) => (x < 0 || y < 0 || x >= b.cols || y >= b.rows ? undefined : b.cells[y * b.cols + x]);
  const score = (b, player) => b.cells.filter(c => c === player).length;
  const corner = (b, player) => (player === 0 ? { x: 0, y: 0 } : { x: b.cols - 1, y: b.rows - 1 });

  function makeTask(mode, random = Math.random) {
    const pick = (from, to) => from + Math.floor(random() * (to - from + 1));
    if (mode.dice) return { type: mode.id, a: pick(...mode.dice), b: pick(...mode.dice) };
    return { type: mode.id, v: mode.values[pick(0, mode.values.length - 1)] };
  }

  /** Side pairs [w, h], both orientations, that solve the task. */
  function shapes(task) {
    const list = [];
    if (task.type === "sides") {
      list.push([task.a, task.b]);
      if (task.a !== task.b) list.push([task.b, task.a]);
    } else if (task.type === "area") {
      for (let w = 1; w <= task.v; w++) if (task.v % w === 0) list.push([w, task.v / w]);
    } else {
      for (let w = 1; w < task.v / 2; w++) list.push([w, task.v / 2 - w]);
    }
    return list;
  }

  const fits = (task, r) => shapes(task).some(([w, h]) => w === r.w && h === r.h);

  /** Why the rectangle cannot stand here: "busy", "first", "touch", or null when it can. */
  function placeError(b, player, r) {
    let touches = false;
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        if (owner(b, x, y) !== null) return "busy";
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => owner(b, x + dx, y + dy) === player)) touches = true;
      }
    }
    if (touches) return null;
    if (score(b, player) > 0) return "touch";
    const c = corner(b, player);
    const covers = c.x >= r.x && c.x < r.x + r.w && c.y >= r.y && c.y < r.y + r.h;
    return covers ? null : "first";
  }

  function moves(b, player, task) {
    const list = [];
    for (const [w, h] of shapes(task)) {
      for (let y = 0; y + h <= b.rows; y++) {
        for (let x = 0; x + w <= b.cols; x++) {
          if (!placeError(b, player, { x, y, w, h })) list.push({ x, y, w, h });
        }
      }
    }
    return list;
  }

  function place(b, player, r) {
    const cells = b.cells.slice();
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) cells[y * b.cols + x] = player;
    return { ...b, cells };
  }

  /** The computer takes the largest area, then the place that opens the most free neighbouring cells. */
  function computerMove(b, player, task, random = Math.random) {
    let best = null, bestValue = -Infinity;
    for (const r of moves(b, player, task)) {
      let open = 0;
      for (let x = r.x; x < r.x + r.w; x++) open += (owner(b, x, r.y - 1) === null) + (owner(b, x, r.y + r.h) === null);
      for (let y = r.y; y < r.y + r.h; y++) open += (owner(b, r.x - 1, y) === null) + (owner(b, r.x + r.w, y) === null);
      const value = r.w * r.h * 3 + open + random();
      if (value > bestValue) { bestValue = value; best = r; }
    }
    return best;
  }

  root.MaydanMath = { newBoard, owner, score, corner, makeTask, shapes, fits, placeError, moves, place, computerMove };
})(globalThis);
