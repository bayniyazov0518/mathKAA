/**
 * MathKAA — «KAADoska» (Elektron mektep doskası)
 * Pointer Events API (sichqansha / sensor / stilus), vektorlıq qatlamlar,
 * Undo/Redo, geometriya, funkciya grafigi, transportir, tolıq ekran hám PNG eksport.
 */
(function () {
  "use strict";

  const PALETTE = [
    "#0f172a", "#dc2626", "#2563eb", "#059669",
    "#d97706", "#7c3aed", "#0891b2", "#ffffff"
  ];

  const math = window.KAADoskaMath;
  const data = window.KAADoskaData;
  const history = data.history(onBoardChange);
  const graphFunctions = new WeakMap();
  const graphPaths = new WeakMap();
  const unit = 32;
  const state = {
    initialized: false,
    tool: "pen",
    color: "#2563eb",
    size: 4,
    bgMode: "grid",
    objects: [],
    pointerId: null,
    preview: null,
    activeStroke: null,
    dragStart: null,
    polyPoints: [],
    pendingTextPos: null,
    snapshot: null,
    isFullscreen: false,
    protractor: {
      visible: false,
      x: 0,
      y: 20,
      radius: 135,
      angleDeg: 0,
      dragging: false,
      dragOffsetX: 0,
      dragOffsetY: 0
    },
    tFn: (k) => k
  };

  let mainCanvas, previewCanvas, protCanvas;
  let mainCtx, prevCtx, protCtx, inkCanvas, inkCtx;
  let view = { w: 800, h: 520, cx: 400, cy: 260, dpr: 1 };
  let snapshotImg, displayedSnapshot, pendingSnapshot, protractorStart;
  let fullscreenFallback = false;
  let fullscreenRequest;
  let graphInvalid = false;

  function tr(key, fallback) {
    const val = state.tFn ? state.tFn(key) : undefined;
    return typeof val === "string" ? val : (fallback || key);
  }

  function resizeCanvases() {
    const stage = document.getElementById("eboardStage");
    if (!stage || !mainCanvas || !previewCanvas || !protCanvas) return;
    const rect = stage.getBoundingClientRect();
    const { width: w, height: h } = rect;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [mainCanvas, previewCanvas, protCanvas, inkCanvas].forEach(c => {
      const width = Math.round(w * dpr);
      const height = Math.round(h * dpr);
      if (c.width !== width) c.width = width;
      if (c.height !== height) c.height = height;
    });
    view = { w, h, cx: w / 2, cy: h / 2, dpr };
    renderAll();
    renderPreview(state.preview);
    renderProtractor();
  }

  function screenSpace(ctx) {
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  }

  function worldSpace(ctx) {
    screenSpace(ctx);
    ctx.translate(view.cx, view.cy);
  }

  /* ================= BACKGROUND RENDERING ================= */
  function drawBackground(ctx, w, h) {
    const isChalk = state.bgMode === "dark";
    ctx.fillStyle = isChalk ? "#0f172a" : "#ffffff";
    ctx.fillRect(0, 0, w + 1, h + 1);

    if (state.bgMode === "grid" || state.bgMode === "axes") {
      const { cx, cy } = view;
      ctx.strokeStyle = isChalk ? "rgba(148,163,184,0.16)" : "rgba(148,163,184,0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = cx % unit; x < w; x += unit) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = cy % unit; y < h; y += unit) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
    }

    if (state.bgMode === "axes") {
      const { cx, cy } = view;
      const ticks = Math.ceil(Math.max(cx, cy) / unit);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(w, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, h);
      ctx.stroke();

      // Axis arrowheads & ticks
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.moveTo(w - 10, cy - 5);
      ctx.lineTo(w - 2, cy);
      ctx.lineTo(w - 10, cy + 5);
      ctx.moveTo(cx - 5, 10);
      ctx.lineTo(cx, 2);
      ctx.lineTo(cx + 5, 10);
      ctx.fill();

      ctx.font = "600 11px Inter, sans-serif";
      ctx.fillStyle = "#475569";
      for (let i = -ticks; i <= ticks; i++) {
        if (i === 0) continue;
        const px = cx + i * unit;
        const py = cy - i * unit;
        if (px > 18 && px < w - 18) {
          ctx.fillRect(px, cy - 3, 1, 6);
          if (i % 2 === 0) ctx.fillText(String(i), px - 4, cy + 15);
        }
        if (py > 18 && py < h - 18) {
          ctx.fillRect(cx - 3, py, 6, 1);
          if (i % 2 === 0) ctx.fillText(String(i), cx + 7, py + 4);
        }
      }
      ctx.fillText("O", cx - 13, cy + 14);
      ctx.fillText("X", w - 16, cy - 8);
      ctx.fillText("Y", cx + 8, 16);
    }

    if (snapshotImg?.naturalWidth) {
      const { width: dw, height: dh } = state.snapshot;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2;
      ctx.save();
      ctx.strokeStyle = "rgba(79,70,229,0.35)";
      ctx.lineWidth = 2;
      ctx.drawImage(snapshotImg, dx, dy, dw, dh);
      ctx.strokeRect(dx, dy, dw, dh);
      if (state.snapshot.title) {
        ctx.fillStyle = "rgba(15,23,42,0.82)";
        ctx.fillRect(dx, Math.max(4, dy - 26), Math.min(dw, 380), 24);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 12px Inter, sans-serif";
        ctx.fillText(state.snapshot.title, dx + 8, Math.max(20, dy - 10));
      }
      ctx.restore();
    }
  }

  /* ================= OBJECT RENDERING ================= */
  function drawSmoothStroke(ctx, pts, color, size, alpha) {
    if (!pts || pts.length === 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (pts.length === 1) {
      ctx.arc(pts[0].x, pts[0].y, size / 2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
      return;
    }
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const midX = (pts[i].x + pts[i + 1].x) / 2;
      const midY = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawArrowHead(ctx, x1, y1, x2, y2, size, color) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.max(11, size * 2.8);
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - len * Math.cos(angle - Math.PI / 6), y2 - len * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - len * Math.cos(angle + Math.PI / 6), y2 - len * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawObject(ctx, obj) {
    ctx.save();
    ctx.strokeStyle = obj.color || "#2563eb";
    ctx.fillStyle = obj.color || "#2563eb";
    ctx.lineWidth = obj.size || 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (obj.type === "stroke" || obj.type === "erase") {
      const erase = obj.type === "erase";
      if (erase) ctx.globalCompositeOperation = "destination-out";
      const width = erase ? Math.max(16, obj.size * 3.5) : obj.size * (obj.marker ? 2.4 : 1);
      drawSmoothStroke(ctx, obj.points, erase ? "#000" : obj.color, width, obj.marker ? 0.35 : 1);
    } else if (obj.type === "line" || obj.type === "vector") {
      ctx.beginPath();
      ctx.moveTo(obj.x1, obj.y1);
      ctx.lineTo(obj.x2, obj.y2);
      ctx.stroke();
      if (obj.type === "vector") {
        drawArrowHead(ctx, obj.x1, obj.y1, obj.x2, obj.y2, obj.size, obj.color);
      }
    } else if (obj.type === "circle") {
      const r = Math.hypot(obj.x2 - obj.x1, obj.y2 - obj.y1);
      ctx.beginPath();
      ctx.arc(obj.x1, obj.y1, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(obj.x1 - 2, obj.y1 - 2, 4, 4);
    } else if (obj.type === "rect") {
      ctx.strokeRect(obj.x1, obj.y1, obj.x2 - obj.x1, obj.y2 - obj.y1);
    } else if (obj.type === "triangle") {
      const midX = (obj.x1 + obj.x2) / 2;
      ctx.beginPath();
      ctx.moveTo(midX, obj.y1);
      ctx.lineTo(obj.x2, obj.y2);
      ctx.lineTo(obj.x1, obj.y2);
      ctx.closePath();
      ctx.stroke();
    } else if (obj.type === "polygon" && obj.points && obj.points.length >= 2) {
      ctx.beginPath();
      ctx.moveTo(obj.points[0].x, obj.points[0].y);
      for (let i = 1; i < obj.points.length; i++) {
        ctx.lineTo(obj.points[i].x, obj.points[i].y);
      }
      if (obj.closed) ctx.closePath();
      ctx.stroke();
    } else if (obj.type === "text") {
      ctx.font = `700 ${Math.max(16, obj.size * 3.5)}px "Plus Jakarta Sans", "Inter", sans-serif`;
      ctx.fillText(obj.text, obj.x, obj.y);
    } else if (obj.type === "graph") {
      if (!graphFunctions.has(obj)) graphFunctions.set(obj, math.compile(obj.expr));
      const fn = graphFunctions.get(obj);
      if (fn) {
        let graph = graphPaths.get(obj);
        if (graph?.width !== view.w) {
          graph = { width: view.w, path: new Path2D() };
          math.trace(graph.path, fn, -view.cx, view.cx, unit);
          graphPaths.set(obj, graph);
        }
        ctx.lineWidth = 2.8;
        ctx.stroke(graph.path);
      }
    }
    ctx.restore();
  }

  function renderAll() {
    if (!mainCtx || !inkCtx) return;
    const { w, h } = view;
    screenSpace(mainCtx);
    drawBackground(mainCtx, w, h);

    screenSpace(inkCtx);
    inkCtx.clearRect(0, 0, w + 1, h + 1);
    worldSpace(inkCtx);
    state.objects.forEach(obj => drawObject(inkCtx, obj));
    if (state.activeStroke?.type === "erase") drawObject(inkCtx, state.activeStroke);
    mainCtx.drawImage(inkCanvas, 0, 0, inkCanvas.width / view.dpr, inkCanvas.height / view.dpr);

    mainCtx.font = "700 13px 'JetBrains Mono', monospace";
    for (const obj of state.objects) {
      if (obj.type !== "graph") continue;
      mainCtx.fillStyle = obj.color;
      mainCtx.fillText("y = " + obj.expr, 18, 28 + obj.labelOffset * 20);
    }
    updateUndoRedoButtons();
  }

  function renderPreview(obj) {
    state.preview = obj;
    if (!prevCtx) return;
    screenSpace(prevCtx);
    prevCtx.clearRect(0, 0, view.w + 1, view.h + 1);
    if (obj?.type === "erase") {
      renderAll();
    } else if (obj) {
      worldSpace(prevCtx);
      drawObject(prevCtx, obj);
    }
  }

  /* ================= PROTRACTOR OVERLAY ================= */
  function renderProtractor() {
    if (!protCtx) return;
    screenSpace(protCtx);
    protCtx.clearRect(0, 0, view.w + 1, view.h + 1);
    if (!state.protractor.visible) return;

    const p = state.protractor;
    const rad = p.radius;
    worldSpace(protCtx);
    protCtx.save();
    protCtx.translate(p.x, p.y);
    protCtx.rotate((p.angleDeg * Math.PI) / 180);

    // Semi-transparent glass semicircle
    protCtx.beginPath();
    protCtx.arc(0, 0, rad, Math.PI, 0, false);
    protCtx.closePath();
    protCtx.fillStyle = "rgba(56, 189, 248, 0.16)";
    protCtx.fill();
    protCtx.strokeStyle = "#0284c7";
    protCtx.lineWidth = 2;
    protCtx.stroke();

    // Degree ticks (0 to 180)
    protCtx.font = "700 10px Inter, sans-serif";
    protCtx.fillStyle = "#0369a1";
    protCtx.textAlign = "center";
    protCtx.textBaseline = "middle";
    for (let deg = 0; deg <= 180; deg += 5) {
      const a = Math.PI + (deg * Math.PI) / 180;
      const tickLen = deg % 30 === 0 ? 14 : deg % 10 === 0 ? 9 : 5;
      protCtx.beginPath();
      protCtx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      protCtx.lineTo(Math.cos(a) * (rad - tickLen), Math.sin(a) * (rad - tickLen));
      protCtx.strokeStyle = deg % 30 === 0 ? "#0369a1" : "rgba(3,105,161,0.55)";
      protCtx.lineWidth = deg % 30 === 0 ? 1.5 : 1;
      protCtx.stroke();
      if (deg % 30 === 0) {
        protCtx.fillText(`${deg}°`, Math.cos(a) * (rad - 24), Math.sin(a) * (rad - 24));
      }
    }

    // Center crosshair
    protCtx.beginPath();
    protCtx.arc(0, 0, 5, 0, Math.PI * 2);
    protCtx.fillStyle = "#4f46e5";
    protCtx.fill();
    protCtx.restore();
  }

  /* ================= POINTER EVENTS (MOUSE / TOUCH / STYLUS) ================= */
  function getCanvasPos(e) {
    const r = mainCanvas.getBoundingClientRect();
    return { x: e.clientX - r.left - view.cx, y: e.clientY - r.top - view.cy };
  }

  function isInsideProtractor(pos) {
    if (!state.protractor.visible) return false;
    return Math.hypot(pos.x - state.protractor.x, pos.y - state.protractor.y) <= state.protractor.radius * 0.85;
  }

  function onPointerDown(e) {
    if (!e.isPrimary || e.button !== 0 || state.pointerId !== null) return;
    e.preventDefault();
    const pos = getCanvasPos(e);

    if (state.protractor.visible && isInsideProtractor(pos) && state.tool === "protractor") {
      state.pointerId = e.pointerId;
      protractorStart = { x: state.protractor.x, y: state.protractor.y };
      state.protractor.dragging = true;
      state.protractor.dragOffsetX = pos.x - state.protractor.x;
      state.protractor.dragOffsetY = pos.y - state.protractor.y;
      mainCanvas.setPointerCapture(e.pointerId);
      return;
    }

    if (state.tool === "graph" || state.tool === "protractor") return;
    state.pointerId = e.pointerId;
    mainCanvas.setPointerCapture(e.pointerId);
    if (state.tool === "pen" || state.tool === "marker" || state.tool === "eraser") {
      state.activeStroke = {
        type: state.tool === "eraser" ? "erase" : "stroke",
        color: state.color,
        size: state.size,
        marker: state.tool === "marker",
        points: [pos]
      };
      renderPreview(state.activeStroke);
    } else if (["line", "vector", "circle", "rect", "triangle"].includes(state.tool)) {
      state.dragStart = pos;
    }
  }

  function onPointerMove(e) {
    if (!e.isPrimary || (state.pointerId !== null && state.pointerId !== e.pointerId)) return;
    const pos = getCanvasPos(e);
    if (state.protractor.dragging) {
      state.protractor.x = pos.x - state.protractor.dragOffsetX;
      state.protractor.y = pos.y - state.protractor.dragOffsetY;
      renderProtractor();
      return;
    }

    if (state.tool === "polygon" && state.polyPoints.length > 0) {
      previewPolygon([...state.polyPoints, pos]);
      return;
    }

    if (state.activeStroke) {
      state.activeStroke.points.push(pos);
      renderPreview(state.activeStroke);
      return;
    }

    if (state.dragStart) {
      renderPreview({
        type: state.tool,
        x1: state.dragStart.x,
        y1: state.dragStart.y,
        x2: pos.x,
        y2: pos.y,
        color: state.color,
        size: state.size
      });
    }
  }

  function onPointerUp(e) {
    if (state.pointerId !== e.pointerId) return;
    state.pointerId = null;
    if (state.protractor.dragging) {
      state.protractor.dragging = false;
      protractorStart = null;
      return;
    }
    const pos = getCanvasPos(e);
    if (state.tool === "text") {
      state.pendingTextPos = pos;
      openPopover("eboardTextPopover");
      document.getElementById("eboardTextInput")?.focus();
      return;
    }
    if (state.tool === "polygon") {
      const last = state.polyPoints.at(-1);
      if (!last || Math.hypot(last.x - pos.x, last.y - pos.y) > 3) {
        state.polyPoints.push(pos);
      }
      previewPolygon(state.polyPoints);
      return;
    }
    if (state.activeStroke) {
      const stroke = state.activeStroke;
      state.activeStroke = null;
      const last = stroke.points.at(-1);
      if (last.x !== pos.x || last.y !== pos.y) stroke.points.push(pos);
      pushObject(stroke);
      renderPreview(null);
      return;
    }
    if (state.dragStart) {
      if (Math.hypot(pos.x - state.dragStart.x, pos.y - state.dragStart.y) > 3) {
        pushObject({
          type: state.tool,
          x1: state.dragStart.x,
          y1: state.dragStart.y,
          x2: pos.x,
          y2: pos.y,
          color: state.color,
          size: state.size
        });
      }
      state.dragStart = null;
      renderPreview(null);
    }
  }

  function cancelGesture(e) {
    if (e && state.pointerId !== e.pointerId) return;
    const id = state.pointerId;
    const rerender = state.activeStroke?.type === "erase";
    state.pointerId = null;
    state.activeStroke = null;
    state.dragStart = null;
    if (state.protractor.dragging) {
      Object.assign(state.protractor, protractorStart, { dragging: false });
      protractorStart = null;
      renderProtractor();
    }
    if (id !== null && mainCanvas.hasPointerCapture(id)) mainCanvas.releasePointerCapture(id);
    if (state.tool === "polygon" && state.polyPoints.length) previewPolygon(state.polyPoints);
    else renderPreview(null);
    if (rerender) renderAll();
  }

  function previewPolygon(points) {
    renderPreview({ type: "polygon", points, color: state.color, size: state.size, closed: false });
  }

  function finishPolygon() {
    if (state.polyPoints.length >= 3) {
      pushObject({
        type: "polygon",
        points: [...state.polyPoints],
        color: state.color,
        size: state.size,
        closed: true
      });
    }
    state.polyPoints = [];
    renderPreview(null);
  }

  /* ================= UNDO / REDO / CLEAR / PNG ================= */
  function onBoardChange() {
    syncBackgroundButtons();
    syncSnapshotImage();
    data.save(state);
    renderAll();
  }

  function pushObject(obj, mode = state.bgMode) {
    const oldMode = state.bgMode;
    history.run({
      apply() {
        state.objects.push(obj);
        state.bgMode = mode;
      },
      revert() {
        state.objects.pop();
        state.bgMode = oldMode;
      }
    });
  }

  function changeBoard(next) {
    const previous = Object.fromEntries(Object.keys(next).map(key => [key, state[key]]));
    history.run({
      apply: () => Object.assign(state, next),
      revert: () => Object.assign(state, previous)
    });
  }

  function undo() {
    cancelGesture();
    pendingSnapshot = null;
    history.undo();
  }

  function redo() {
    cancelGesture();
    pendingSnapshot = null;
    history.redo();
  }

  function clearBoard() {
    if (!state.objects.length && !state.snapshot) {
      pendingSnapshot = null;
      return;
    }
    if (!window.confirm(tr("eboard.clearConfirm", "Doskadaǵı barlıq sızılmalardı tazalawdı qáleysiz be?"))) return;
    cancelGesture();
    pendingSnapshot = null;
    state.polyPoints = [];
    renderPreview(null);
    changeBoard({ objects: [], snapshot: null });
  }

  function exportPng() {
    if (!mainCanvas) return;
    const link = document.createElement("a");
    link.download = `mathkaa-kaadoska-${Date.now()}.png`;
    link.href = mainCanvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function updateUndoRedoButtons() {
    const u = document.getElementById("eboardUndoBtn");
    const r = document.getElementById("eboardRedoBtn");
    if (u) u.disabled = history.undoCount === 0;
    if (r) r.disabled = history.redoCount === 0;
  }

  /* ================= FULLSCREEN MODE ================= */
  function syncFullscreen() {
    const shell = document.getElementById("eboardShell");
    if (!shell) return;
    state.isFullscreen = fullscreenFallback || document.fullscreenElement === shell;
    shell.classList.toggle("is-fullscreen", state.isFullscreen);
    updateFullscreenBtn();
    resizeCanvases();
  }

  function enterFullscreen() {
    const shell = document.getElementById("eboardShell");
    if (!shell || state.isFullscreen) return;
    const request = {};
    fullscreenRequest = request;
    fullscreenFallback = true;
    syncFullscreen();
    if (shell.requestFullscreen) {
      shell.requestFullscreen().then(() => {
        if (fullscreenRequest !== request) {
          if (!fullscreenRequest && document.fullscreenElement === shell) exitFullscreen();
          return;
        }
        fullscreenFallback = false;
        syncFullscreen();
      }).catch(() => {
        // Keep the CSS fullscreen fallback when native fullscreen is unavailable.
      });
    }
  }

  function exitFullscreen() {
    const shell = document.getElementById("eboardShell");
    fullscreenRequest = null;
    fullscreenFallback = false;
    if (shell && document.fullscreenElement === shell && document.exitFullscreen) {
      document.exitFullscreen().then(syncFullscreen, syncFullscreen);
    }
    syncFullscreen();
  }

  function toggleFullscreen() {
    if (state.isFullscreen) exitFullscreen();
    else enterFullscreen();
  }

  function updateFullscreenBtn() {
    const btn = document.getElementById("eboardFullscreenBtn");
    if (!btn) return;
    const key = state.isFullscreen ? "eboard.exitFullscreenBtn" : "eboard.fullscreenBtn";
    btn.dataset.i18n = key;
    btn.textContent = tr(key, state.isFullscreen ? "✕ Shıǵıw" : "⛶ Tolıq ekran");
  }

  /* ================= POPOVERS & TOOLS ================= */
  function openPopover(id) {
    ["eboardGraphPopover", "eboardTextPopover"].forEach((pid) => {
      const el = document.getElementById(pid);
      if (el) el.classList.toggle("open", pid === id);
    });
  }

  function closePopovers() {
    ["eboardGraphPopover", "eboardTextPopover"].forEach((pid) => {
      const el = document.getElementById(pid);
      if (el) el.classList.remove("open");
    });
  }

  function setTool(toolName) {
    cancelGesture();
    if (toolName !== "graph") setGraphError(false);
    if (toolName !== "text") state.pendingTextPos = null;
    if (state.tool === "polygon" && toolName !== "polygon") {
      finishPolygon();
    }
    state.tool = toolName;
    if (toolName === "protractor") {
      state.protractor.visible = !state.protractor.visible;
      const box = document.getElementById("eboardProtAngleWrap");
      if (box) box.style.display = state.protractor.visible ? "flex" : "none";
      renderProtractor();
    }
    if (toolName === "graph") {
      openPopover("eboardGraphPopover");
    } else if (toolName !== "text") {
      closePopovers();
    }

    document.querySelectorAll("#eboardToolbar [data-eb-tool]").forEach((b) => {
      const isActive = b.dataset.ebTool === toolName && (toolName !== "protractor" || state.protractor.visible);
      b.classList.toggle("active", isActive);
    });
    updateStatusLabel();
  }

  function setBgMode(mode) {
    if (data.modes.includes(mode) && state.bgMode !== mode) changeBoard({ bgMode: mode });
  }

  function syncBackgroundButtons() {
    document.querySelectorAll("#eboardToolbar [data-eb-bg]").forEach(b => {
      b.classList.toggle("active", b.dataset.ebBg === state.bgMode);
    });
  }

  function setGraphError(invalid) {
    graphInvalid = invalid;
    const input = document.getElementById("eboardGraphExpr");
    const error = document.getElementById("eboardGraphError");
    if (input) input.setAttribute("aria-invalid", String(invalid));
    if (error) {
      error.textContent = invalid ? tr("eboard.graphInvalid", "Ańlatpa nadurıs.") : "";
      error.hidden = !invalid;
    }
  }

  function updateToolbarLabel() {
    const toolbar = document.getElementById("eboardToolbar");
    const button = document.getElementById("eboardCollapseToolbarBtn");
    if (!toolbar || !button) return;
    toolbar.setAttribute("aria-label", tr("eboard.toolbarTitle", "Ásbaplar paneli"));
    const collapsed = toolbar.classList.contains("collapsed");
    const key = collapsed ? "eboard.expandBtn" : "eboard.collapseBtn";
    button.dataset.i18n = key;
    button.textContent = tr(key, collapsed ? "Ashıw" : "Jıynaw");
    button.setAttribute("aria-expanded", String(!collapsed));
  }

  function updateStatusLabel() {
    const el = document.getElementById("eboardStatusPill");
    if (!el) return;
    if (state.tool === "polygon") el.textContent = tr("eboard.statusPolygonHint");
    else if (state.tool === "text") el.textContent = tr("eboard.statusTextHint");
    else if (state.protractor.visible) el.textContent = tr("eboard.statusProtractorOn");
    else el.textContent = tr("eboard.statusReady");
  }

  function syncSnapshotImage() {
    if (displayedSnapshot === state.snapshot) return;
    displayedSnapshot = state.snapshot;
    snapshotImg = null;
    if (!displayedSnapshot) return;
    const img = new Image();
    const snapshot = displayedSnapshot;
    img.onload = () => {
      if (displayedSnapshot !== snapshot) return;
      snapshotImg = img;
      renderAll();
    };
    img.src = snapshot.src;
  }

  function loadSnapshot(dataUrl, title) {
    const img = new Image();
    pendingSnapshot = img;
    const { w, h } = view;
    img.onload = () => {
      if (pendingSnapshot !== img) return;
      pendingSnapshot = null;
      if (!img.naturalWidth || !img.naturalHeight) return;
      const ratio = Math.min(w * 0.72 / img.naturalWidth, h * 0.72 / img.naturalHeight, 1);
      const snapshot = {
        src: String(dataUrl), title: String(title || ""),
        width: img.naturalWidth * ratio, height: img.naturalHeight * ratio
      };
      changeBoard({ snapshot });
    };
    img.onerror = () => {
      if (pendingSnapshot === img) pendingSnapshot = null;
    };
    img.src = dataUrl;
  }

  function init(tFunc) {
    if (typeof tFunc === "function") state.tFn = tFunc;
    if (state.initialized) {
      resizeCanvases();
      updateFullscreenBtn();
      updateStatusLabel();
      updateToolbarLabel();
      setGraphError(graphInvalid);
      return;
    }

    mainCanvas = document.getElementById("eboardMainCanvas");
    previewCanvas = document.getElementById("eboardPreviewCanvas");
    protCanvas = document.getElementById("eboardProtractorCanvas");
    if (!mainCanvas || !previewCanvas || !protCanvas) return;

    mainCtx = mainCanvas.getContext("2d");
    prevCtx = previewCanvas.getContext("2d");
    protCtx = protCanvas.getContext("2d");
    inkCanvas = document.createElement("canvas");
    inkCtx = inkCanvas.getContext("2d");
    if (!history.undoCount && !history.redoCount) Object.assign(state, data.load());
    syncBackgroundButtons();
    syncSnapshotImage();

    // Color swatches
    const swatchesEl = document.getElementById("eboardColorSwatches");
    if (swatchesEl) {
      swatchesEl.innerHTML = PALETTE.map(
        (c) =>
          `<button type="button" class="eb-swatch ${c === state.color ? "active" : ""}" data-eb-color="${c}" style="background:${c}; ${c === "#ffffff" ? "box-shadow:inset 0 0 0 1px #cbd5e1;" : ""}" aria-label="${c}"></button>`
      ).join("");
      swatchesEl.querySelectorAll("[data-eb-color]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.color = btn.dataset.ebColor;
          swatchesEl.querySelectorAll(".eb-swatch").forEach((b) => b.classList.toggle("active", b === btn));
        });
      });
    }

    // Tool buttons
    document.querySelectorAll("#eboardToolbar [data-eb-tool]").forEach((btn) => {
      btn.addEventListener("click", () => setTool(btn.dataset.ebTool));
    });

    // Background buttons
    document.querySelectorAll("#eboardToolbar [data-eb-bg]").forEach((btn) => {
      btn.addEventListener("click", () => setBgMode(btn.dataset.ebBg));
    });

    // Stroke width & protractor angle
    const strokeInp = document.getElementById("eboardStrokeSize");
    if (strokeInp) {
      strokeInp.addEventListener("input", (e) => {
        state.size = Number(e.target.value) || 4;
      });
    }
    const protAng = document.getElementById("eboardProtAngle");
    if (protAng) {
      protAng.addEventListener("input", (e) => {
        state.protractor.angleDeg = Number(e.target.value) || 0;
        renderProtractor();
      });
    }

    // Collapse toolbar
    document.getElementById("eboardCollapseToolbarBtn")?.addEventListener("click", () => {
      document.getElementById("eboardToolbar")?.classList.toggle("collapsed");
      updateToolbarLabel();
    });

    // Header actions
    document.getElementById("eboardUndoBtn")?.addEventListener("click", undo);
    document.getElementById("eboardRedoBtn")?.addEventListener("click", redo);
    document.getElementById("eboardClearBtn")?.addEventListener("click", clearBoard);
    document.getElementById("eboardPngBtn")?.addEventListener("click", exportPng);
    document.getElementById("eboardFullscreenBtn")?.addEventListener("click", toggleFullscreen);

    // Graph plotter popover
    document.getElementById("eboardGraphExpr")?.addEventListener("input", () => setGraphError(false));
    document.getElementById("eboardGraphPopover")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const expr = (document.getElementById("eboardGraphExpr")?.value || "").trim();
      const fn = math.compile(expr);
      setGraphError(!fn);
      if (!fn) return;
      const mode = ["white", "grid"].includes(state.bgMode) ? "axes" : state.bgMode;
      const labelOffset = state.objects.filter(o => o.type === "graph").length;
      const graph = { type: "graph", expr, color: state.color, size: 3, labelOffset };
      graphFunctions.set(graph, fn);
      pushObject(graph, mode);
      closePopovers();
      setTool("pen");
    });
    document.getElementById("eboardGraphCancelBtn")?.addEventListener("click", () => {
      closePopovers();
      setTool("pen");
    });

    // Text / Formula popover
    document.getElementById("eboardTextPopover")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = (document.getElementById("eboardTextInput")?.value || "").trim();
      if (!text) return;
      const pos = state.pendingTextPos || { x: -view.w * 0.15, y: -view.h * 0.15 };
      pushObject({ type: "text", text, x: pos.x, y: pos.y, color: state.color, size: Math.max(4, state.size) });
      document.getElementById("eboardTextInput").value = "";
      state.pendingTextPos = null;
      closePopovers();
      setTool("pen");
    });
    document.getElementById("eboardTextCancelBtn")?.addEventListener("click", () => {
      state.pendingTextPos = null;
      closePopovers();
      setTool("pen");
    });

    // Pointer Events on Main Canvas
    mainCanvas.addEventListener("pointerdown", onPointerDown);
    mainCanvas.addEventListener("pointermove", onPointerMove);
    mainCanvas.addEventListener("pointerup", onPointerUp);
    mainCanvas.addEventListener("pointercancel", cancelGesture);
    mainCanvas.addEventListener("lostpointercapture", cancelGesture);
    mainCanvas.addEventListener("dblclick", () => {
      if (state.tool === "polygon") finishPolygon();
    });

    // Keyboard shortcuts (ESC exits fullscreen, Q/E rotates protractor)
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.isFullscreen) {
        exitFullscreen();
      } else if (e.target.matches?.("input, textarea, [contenteditable]")) {
        return;
      } else if (state.protractor.visible && (e.key === "q" || e.key === "Q")) {
        state.protractor.angleDeg -= 5;
        renderProtractor();
      } else if (state.protractor.visible && (e.key === "e" || e.key === "E")) {
        state.protractor.angleDeg += 5;
        renderProtractor();
      }
    });

    document.addEventListener("fullscreenchange", () => {
      if (document.fullscreenElement === document.getElementById("eboardShell")) {
        fullscreenFallback = false;
      }
      syncFullscreen();
    });

    if (typeof ResizeObserver === "function") {
      new ResizeObserver(resizeCanvases).observe(document.getElementById("eboardStage"));
    }
    window.addEventListener("resize", resizeCanvases);
    state.initialized = true;
    resizeCanvases();
    updateStatusLabel();
    updateToolbarLabel();
  }

  window.EBoard = {
    init,
    resize: resizeCanvases,
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen,
    setTool,
    setBgMode,
    undo,
    redo,
    clearBoard,
    exportPng,
    loadSnapshot,
    getState: () => ({
      tool: state.tool,
      bgMode: state.bgMode,
      isFullscreen: state.isFullscreen,
      objectCount: state.objects.length,
      redoCount: history.redoCount,
      protractorVisible: state.protractor.visible
    })
  };
})();
