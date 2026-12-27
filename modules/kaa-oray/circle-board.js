/**
 * MathKAA KAAOray — Circle Board
 * The visitor draws a circle by hand on #orayCircleSvg. The board says how
 * round it is and compares its length with its diameter, which gives about π.
 * The visitor's own best lasts until the page is reloaded. The record of all
 * visitors is in circle-record.js; the server measures it with measure() too.
 */
(function (root) {
  "use strict";

  const WIDTH = 740;
  const HEIGHT = 440;
  const CELL = 20; // one unit of length on the board
  const SAMPLES = 180;
  const MIN_RADIUS = 35;
  const MIN_STEP = 7; // skips the tremble of the pointer, which would lengthen the line

  /**
   * Measures a closed line. Points are spread evenly along it first, because
   * a slow hand leaves more of them than a fast one.
   * score: 100 % minus four times the relative deviation of the radius.
   * precise: the same with one decimal, for the record.
   */
  function measure(points) {
    const n = points.length;
    if (n < 12) return null;
    const lengths = points.map((p, i) => {
      const q = points[(i + 1) % n];
      return Math.hypot(q[0] - p[0], q[1] - p[1]);
    });
    const length = lengths.reduce((a, b) => a + b, 0);
    if (!length) return null;

    const even = [];
    let i = 0;
    let passed = 0;
    for (let k = 0; k < SAMPLES; k++) {
      const at = (length * k) / SAMPLES;
      while (i < n - 1 && passed + lengths[i] < at) passed += lengths[i++];
      const p = points[i];
      const q = points[(i + 1) % n];
      const part = lengths[i] ? (at - passed) / lengths[i] : 0;
      even.push([p[0] + (q[0] - p[0]) * part, p[1] + (q[1] - p[1]) * part]);
    }

    const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
    const cx = mean(even.map((p) => p[0]));
    const cy = mean(even.map((p) => p[1]));
    const radii = even.map((p) => Math.hypot(p[0] - cx, p[1] - cy));
    const r = mean(radii);
    const deviation = Math.sqrt(mean(radii.map((x) => (x - r) ** 2)));

    let turn = 0;
    for (let k = 0; k < SAMPLES; k++) {
      const p = even[k];
      const q = even[(k + 1) % SAMPLES];
      let step = Math.atan2(q[1] - cy, q[0] - cx) - Math.atan2(p[1] - cy, p[0] - cx);
      if (step > Math.PI) step -= 2 * Math.PI;
      if (step < -Math.PI) step += 2 * Math.PI;
      turn += step;
    }

    const small = r <= MIN_RADIUS;
    const wentRoundOnce = Math.abs(Math.abs(turn) - 2 * Math.PI) < 0.1;
    const gap = lengths[n - 1];
    const exact = Math.max(0, 100 * (1 - (4 * deviation) / r));
    return {
      closed: !small && wentRoundOnce && gap < r * 0.5,
      small,
      cx,
      cy,
      r,
      length: length / CELL,
      diameter: (2 * r) / CELL,
      ratio: length / (2 * r),
      score: Math.round(exact),
      precise: Math.round(exact * 10) / 10
    };
  }

  function samplePoints(shift) {
    const points = [];
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * 2 * Math.PI;
      const r = 160 + 6 * Math.sin(3 * a + shift) + 4 * Math.cos(5 * a - shift);
      points.push([WIDTH / 2 + r * Math.cos(a), HEIGHT / 2 + r * Math.sin(a)]);
    }
    return points;
  }

  function createCircleBoard({ dom, t, onFinish = () => {} }) {
    let translate = t;
    let points = samplePoints(0.4);
    let isSample = true;
    let pointerId = null;
    let best = 0;
    let precise = false;

    const number = (x) => x.toFixed(2).replace(".", ",");
    const path = (closed) =>
      points.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("") + (closed ? "Z" : "");

    function messageKey(result) {
      if (pointerId !== null) return "drawing";
      if (!result || result.small) return "small";
      if (!result.closed) return "open";
      if (isSample) return "sampleHint";
      return result.score >= 95 && Math.abs(result.ratio - Math.PI) < 0.07 ? "good" : "again";
    }

    function render() {
      const result = pointerId === null ? measure(points) : null;
      const done = Boolean(result && result.closed);
      dom.line.setAttribute("d", path(done));
      dom.result.setAttribute("visibility", done ? "visible" : "hidden");
      if (done) {
        dom.ideal.setAttribute("cx", result.cx);
        dom.ideal.setAttribute("cy", result.cy);
        dom.ideal.setAttribute("r", result.r);
        dom.center.setAttribute("cx", result.cx);
        dom.center.setAttribute("cy", result.cy);
        dom.diameter.setAttribute("d", `M${result.cx - result.r} ${result.cy}H${result.cx + result.r}`);
        dom.score.setAttribute("x", result.cx);
        dom.score.setAttribute("y", result.cy - 20);
        dom.score.textContent = `${precise ? String(result.precise).replace(".", ",") : result.score}%`;
      }
      dom.length.textContent = done ? number(result.length) : "–";
      dom.diameterValue.textContent = done ? number(result.diameter) : "–";
      dom.ratio.textContent = done ? number(result.ratio) : "–";
      dom.best.textContent = best ? `${best}%` : "–";
      dom.message.textContent = translate(`home.circle.${messageKey(result)}`);
      dom.svg.setAttribute("aria-label", translate("home.circle.boardLabel") + (done ? `: ${result.score}%` : ""));
    }

    function pointAt(event) {
      const p = dom.svg.createSVGPoint();
      p.x = event.clientX;
      p.y = event.clientY;
      const q = p.matrixTransform(dom.svg.getScreenCTM().inverse());
      // One decimal is enough, and the server then measures the very same points.
      return [Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10];
    }

    dom.svg.addEventListener("pointerdown", (event) => {
      if (pointerId !== null || event.button !== 0) return;
      event.preventDefault();
      pointerId = event.pointerId;
      dom.svg.setPointerCapture(pointerId);
      points = [pointAt(event)];
      isSample = false;
      render();
    });

    dom.svg.addEventListener("pointermove", (event) => {
      if (event.pointerId !== pointerId) return;
      const p = pointAt(event);
      const last = points[points.length - 1];
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) < MIN_STEP) return;
      points.push(p);
      dom.line.setAttribute("d", path(false));
    });

    function finish(event) {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      const result = measure(points);
      if (result && result.closed) best = Math.max(best, result.score);
      render();
      onFinish(points, result);
    }
    dom.svg.addEventListener("pointerup", finish);
    dom.svg.addEventListener("pointercancel", finish);

    dom.sampleBtn.addEventListener("click", () => {
      points = samplePoints(Math.random() * 6);
      isSample = true;
      render();
    });

    // Fullscreen, or the whole window where the browser has no fullscreen (iPhone)
    let isFullscreen = false;
    function setFullscreen(next) {
      isFullscreen = next;
      dom.card.classList.toggle("is-fullscreen", next);
      dom.fsBtn.setAttribute("aria-pressed", String(next));
    }
    dom.fsBtn.addEventListener("click", () => {
      setFullscreen(!isFullscreen);
      if (isFullscreen && dom.card.requestFullscreen) {
        dom.card.requestFullscreen().then(() => {
          // Escape was pressed before the browser had finished opening fullscreen
          if (!isFullscreen && document.fullscreenElement === dom.card) return document.exitFullscreen();
        }).catch(() => {});
      } else if (document.fullscreenElement === dom.card) document.exitFullscreen().catch(() => {});
    });
    document.addEventListener("fullscreenchange", () => {
      if (isFullscreen && document.fullscreenElement !== dom.card) setFullscreen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isFullscreen) setFullscreen(false);
    });

    render();
    return {
      setContext(ctx) {
        translate = ctx.t;
        render();
      },
      setPrecise(next) {
        if (next === precise) return;
        precise = next;
        if (pointerId === null) render();
      },
      isDrawing: () => pointerId !== null,
      getState: () => ({ isSample, best, isFullscreen, result: measure(points) })
    };
  }

  root.KAAOrayCircle = { measure, createCircleBoard };
})(typeof window === "undefined" ? globalThis : window);
