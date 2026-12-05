/**
 * VizualMatematika — «E-taxta» (Elektron mektep doskası)
 * Pointer Events API (sichqansha / sensor / stilus), vektorlıq qatlamlar,
 * Undo/Redo, geometriya, funkciya grafigi, transportir, tolıq ekran hám PNG eksport.
 */
(function () {
  "use strict";

  const PALETTE = [
    "#0f172a", "#dc2626", "#2563eb", "#059669",
    "#d97706", "#7c3aed", "#0891b2", "#ffffff"
  ];

  const state = {
    initialized: false,
    tool: "pen",
    color: "#2563eb",
    size: 4,
    bgMode: "grid",
    objects: [],
    redoStack: [],
    activeStroke: null,
    dragStart: null,
    polyPoints: [],
    pendingTextPos: null,
    snapshotImg: null,
    snapshotTitle: "",
    isFullscreen: false,
    protractor: {
      visible: false,
      x: 420,
      y: 280,
      radius: 135,
      angleDeg: 0,
      dragging: false,
      dragOffsetX: 0,
      dragOffsetY: 0
    },
    tFn: (k) => k
  };

  let mainCanvas, previewCanvas, protCanvas;
  let mainCtx, prevCtx, protCtx;

  function tr(key, fallback) {
    const val = state.tFn ? state.tFn(key) : undefined;
    return typeof val === "string" ? val : (fallback || key);
  }

  function resizeCanvases() {
    const stage = document.getElementById("eboardStage");
    if (!stage || !mainCanvas || !previewCanvas || !protCanvas) return;
    const rect = stage.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(260, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    [mainCanvas, previewCanvas, protCanvas].forEach((c) => {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
      const ctx = c.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });

    if (state.protractor.x > w - 40) state.protractor.x = w / 2;
    if (state.protractor.y > h - 40) state.protractor.y = h / 2;
    renderAll();
    renderProtractor();
  }

  function getLogicalSize() {
    const stage = document.getElementById("eboardStage");
    if (!stage) return { w: 800, h: 520 };
    const r = stage.getBoundingClientRect();
    return { w: Math.max(300, r.width), h: Math.max(260, r.height) };
  }

  /* ================= BACKGROUND RENDERING ================= */
  function drawBackground(ctx, w, h) {
    const isChalk = state.bgMode === "dark";
    ctx.fillStyle = isChalk ? "#0f172a" : "#ffffff";
    ctx.fillRect(0, 0, w, h);

    if (state.bgMode === "grid" || state.bgMode === "axes") {
      const step = 32;
      ctx.strokeStyle = isChalk ? "rgba(148,163,184,0.16)" : "rgba(148,163,184,0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = step; x < w; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = step; y < h; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
    }

    if (state.bgMode === "axes") {
      const cx = Math.round(w / 2);
      const cy = Math.round(h / 2);
      const unit = 32;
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
      for (let i = -12; i <= 12; i++) {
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

    if (state.snapshotImg && state.snapshotImg.complete) {
      const maxW = w * 0.72;
      const maxH = h * 0.72;
      const ratio = Math.min(maxW / state.snapshotImg.width, maxH / state.snapshotImg.height, 1);
      const dw = state.snapshotImg.width * ratio;
      const dh = state.snapshotImg.height * ratio;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2;
      ctx.save();
      ctx.strokeStyle = "rgba(79,70,229,0.35)";
      ctx.lineWidth = 2;
      ctx.drawImage(state.snapshotImg, dx, dy, dw, dh);
      ctx.strokeRect(dx, dy, dw, dh);
      if (state.snapshotTitle) {
        ctx.fillStyle = "rgba(15,23,42,0.82)";
        ctx.fillRect(dx, Math.max(4, dy - 26), Math.min(dw, 380), 24);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 12px Inter, sans-serif";
        ctx.fillText(state.snapshotTitle, dx + 8, Math.max(20, dy - 10));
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

  function compileMathFunction(exprRaw) {
    let expr = String(exprRaw || "").trim();
    if (!expr) return null;
    expr = expr.replace(/^y\s*=\s*/i, "").replace(/^f\s*\(\s*x\s*\)\s*=\s*/i, "");
    if (!/^[0-9xX+\-*/^().,\sA-Za-z]+$/.test(expr)) return null;
    const jsExpr = expr
      .replace(/(\d)([xX(])/g, "$1*$2")
      .replace(/([xX)])(\d)/g, "$1*$2")
      .replace(/\^/g, "**")
      .replace(/\bpi\b/gi, "Math.PI")
      .replace(/\bsin\b/gi, "Math.sin")
      .replace(/\bcos\b/gi, "Math.cos")
      .replace(/\btan\b/gi, "Math.tan")
      .replace(/\babs\b/gi, "Math.abs")
      .replace(/\bsqrt\b/gi, "Math.sqrt")
      .replace(/\blog\b/gi, "Math.log10")
      .replace(/\bln\b/gi, "Math.log")
      .replace(/\be\b/g, "Math.E")
      .replace(/X/g, "x");
    try {
      const fn = new Function("x", `"use strict"; return (${jsExpr});`);
      fn(1);
      return fn;
    } catch (_) {
      return null;
    }
  }

  function drawObject(ctx, obj, w, h) {
    ctx.save();
    ctx.strokeStyle = obj.color || "#2563eb";
    ctx.fillStyle = obj.color || "#2563eb";
    ctx.lineWidth = obj.size || 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (obj.type === "stroke") {
      const strokeColor = obj.eraser ? (state.bgMode === "dark" ? "#0f172a" : "#ffffff") : obj.color;
      const strokeWidth = obj.eraser ? Math.max(16, obj.size * 3.5) : (obj.marker ? obj.size * 2.4 : obj.size);
      drawSmoothStroke(ctx, obj.points, strokeColor, strokeWidth, obj.marker ? 0.35 : 1);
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
      const fn = compileMathFunction(obj.expr);
      if (fn) {
        const cx = w / 2;
        const cy = h / 2;
        const unit = 32;
        ctx.strokeStyle = obj.color || "#4f46e5";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        let started = false;
        for (let px = 0; px <= w; px += 2) {
          const xVal = (px - cx) / unit;
          let yVal;
          try { yVal = fn(xVal); } catch (_) { yVal = NaN; }
          if (!Number.isFinite(yVal) || Math.abs(yVal) > 40) {
            started = false;
            continue;
          }
          const py = cy - yVal * unit;
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
        ctx.font = "700 13px 'JetBrains Mono', monospace";
        ctx.fillStyle = obj.color || "#4f46e5";
        ctx.fillText(`y = ${obj.expr}`, 18, 28 + (obj.labelOffset || 0) * 20);
      }
    }
    ctx.restore();
  }

  function renderAll() {
    if (!mainCtx) return;
    const { w, h } = getLogicalSize();
    drawBackground(mainCtx, w, h);
    state.objects.forEach((obj) => drawObject(mainCtx, obj, w, h));
    updateUndoRedoButtons();
  }

  function renderPreview(obj) {
    if (!prevCtx) return;
    const { w, h } = getLogicalSize();
    prevCtx.clearRect(0, 0, w, h);
    if (obj) drawObject(prevCtx, obj, w, h);
  }

  /* ================= PROTRACTOR OVERLAY ================= */
  function renderProtractor() {
    if (!protCtx) return;
    const { w, h } = getLogicalSize();
    protCtx.clearRect(0, 0, w, h);
    if (!state.protractor.visible) return;

    const p = state.protractor;
    const rad = p.radius;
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
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function isInsideProtractor(pos) {
    if (!state.protractor.visible) return false;
    return Math.hypot(pos.x - state.protractor.x, pos.y - state.protractor.y) <= state.protractor.radius * 0.85;
  }

  function onPointerDown(e) {
    if (!mainCanvas) return;
    e.preventDefault();
    const pos = getCanvasPos(e);

    if (state.protractor.visible && isInsideProtractor(pos) && state.tool === "protractor") {
      state.protractor.dragging = true;
      state.protractor.dragOffsetX = pos.x - state.protractor.x;
      state.protractor.dragOffsetY = pos.y - state.protractor.y;
      mainCanvas.setPointerCapture(e.pointerId);
      return;
    }

    if (state.tool === "text") {
      state.pendingTextPos = pos;
      openPopover("eboardTextPopover");
      const inp = document.getElementById("eboardTextInput");
      if (inp) setTimeout(() => inp.focus(), 30);
      return;
    }

    if (state.tool === "polygon") {
      state.polyPoints.push(pos);
      renderPreview({ type: "polygon", points: state.polyPoints, color: state.color, size: state.size, closed: false });
      return;
    }

    mainCanvas.setPointerCapture(e.pointerId);
    if (state.tool === "pen" || state.tool === "marker" || state.tool === "eraser") {
      state.activeStroke = {
        type: "stroke",
        color: state.color,
        size: state.size,
        marker: state.tool === "marker",
        eraser: state.tool === "eraser",
        points: [pos]
      };
      renderPreview(state.activeStroke);
    } else if (["line", "vector", "circle", "rect", "triangle"].includes(state.tool)) {
      state.dragStart = pos;
    }
  }

  function onPointerMove(e) {
    const pos = getCanvasPos(e);
    if (state.protractor.dragging) {
      state.protractor.x = pos.x - state.protractor.dragOffsetX;
      state.protractor.y = pos.y - state.protractor.dragOffsetY;
      renderProtractor();
      return;
    }

    if (state.tool === "polygon" && state.polyPoints.length > 0) {
      renderPreview({
        type: "polygon",
        points: [...state.polyPoints, pos],
        color: state.color,
        size: state.size,
        closed: false
      });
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
    if (state.protractor.dragging) {
      state.protractor.dragging = false;
      return;
    }
    const pos = getCanvasPos(e);
    if (state.activeStroke) {
      pushObject(state.activeStroke);
      state.activeStroke = null;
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
  function pushObject(obj) {
    state.objects.push(obj);
    state.redoStack = [];
    renderAll();
  }

  function undo() {
    if (state.objects.length === 0) return;
    state.redoStack.push(state.objects.pop());
    renderAll();
  }

  function redo() {
    if (state.redoStack.length === 0) return;
    state.objects.push(state.redoStack.pop());
    renderAll();
  }

  function clearBoard() {
    if (state.objects.length === 0 && !state.snapshotImg) return;
    if (!window.confirm(tr("eboard.clearConfirm", "Doskadaǵı barlıq sızılmalardı tazalawdı qáleysiz be?"))) return;
    state.objects = [];
    state.redoStack = [];
    state.polyPoints = [];
    state.snapshotImg = null;
    state.snapshotTitle = "";
    renderPreview(null);
    renderAll();
  }

  function exportPng() {
    if (!mainCanvas) return;
    const link = document.createElement("a");
    link.download = `vizual-matematika-etaxta-${Date.now()}.png`;
    link.href = mainCanvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function updateUndoRedoButtons() {
    const u = document.getElementById("eboardUndoBtn");
    const r = document.getElementById("eboardRedoBtn");
    if (u) u.disabled = state.objects.length === 0;
    if (r) r.disabled = state.redoStack.length === 0;
  }

  /* ================= FULLSCREEN MODE ================= */
  function enterFullscreen() {
    const shell = document.getElementById("eboardShell");
    if (!shell) return;
    state.isFullscreen = true;
    shell.classList.add("is-fullscreen");
    updateFullscreenBtn();
    if (shell.requestFullscreen) {
      shell.requestFullscreen().catch(() => {
        // CSS fixed 100vw x 100vh fallback already active via .is-fullscreen
      });
    }
    setTimeout(resizeCanvases, 60);
  }

  function exitFullscreen() {
    const shell = document.getElementById("eboardShell");
    state.isFullscreen = false;
    if (shell) shell.classList.remove("is-fullscreen");
    updateFullscreenBtn();
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    setTimeout(resizeCanvases, 60);
  }

  function toggleFullscreen() {
    if (state.isFullscreen) exitFullscreen();
    else enterFullscreen();
  }

  function updateFullscreenBtn() {
    const btn = document.getElementById("eboardFullscreenBtn");
    if (!btn) return;
    btn.textContent = state.isFullscreen
      ? tr("eboard.exitFullscreenBtn", "✕ Shıǵıw")
      : tr("eboard.fullscreenBtn", "⛶ Tolıq ekran");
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
    state.bgMode = mode;
    document.querySelectorAll("#eboardToolbar [data-eb-bg]").forEach((b) => {
      b.classList.toggle("active", b.dataset.ebBg === mode);
    });
    renderAll();
  }

  function updateStatusLabel() {
    const el = document.getElementById("eboardStatusPill");
    if (!el) return;
    if (state.tool === "polygon") el.textContent = tr("eboard.statusPolygonHint");
    else if (state.tool === "text") el.textContent = tr("eboard.statusTextHint");
    else if (state.protractor.visible) el.textContent = tr("eboard.statusProtractorOn");
    else el.textContent = tr("eboard.statusReady");
  }

  function loadSnapshot(dataUrl, title) {
    const img = new Image();
    img.onload = () => {
      state.snapshotImg = img;
      state.snapshotTitle = title || "";
      renderAll();
    };
    img.src = dataUrl;
  }

  function init(tFunc) {
    if (typeof tFunc === "function") state.tFn = tFunc;
    if (state.initialized) {
      resizeCanvases();
      updateFullscreenBtn();
      updateStatusLabel();
      return;
    }

    mainCanvas = document.getElementById("eboardMainCanvas");
    previewCanvas = document.getElementById("eboardPreviewCanvas");
    protCanvas = document.getElementById("eboardProtractorCanvas");
    if (!mainCanvas || !previewCanvas || !protCanvas) return;

    mainCtx = mainCanvas.getContext("2d");
    prevCtx = previewCanvas.getContext("2d");
    protCtx = protCanvas.getContext("2d");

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
    const colBtn = document.getElementById("eboardCollapseToolbarBtn");
    const toolbar = document.getElementById("eboardToolbar");
    if (colBtn && toolbar) {
      colBtn.addEventListener("click", () => {
        toolbar.classList.toggle("collapsed");
        colBtn.textContent = toolbar.classList.contains("collapsed")
          ? tr("eboard.expandBtn", "Ashıw")
          : tr("eboard.collapseBtn", "Jıynaw");
      });
    }

    // Header actions
    document.getElementById("eboardUndoBtn")?.addEventListener("click", undo);
    document.getElementById("eboardRedoBtn")?.addEventListener("click", redo);
    document.getElementById("eboardClearBtn")?.addEventListener("click", clearBoard);
    document.getElementById("eboardPngBtn")?.addEventListener("click", exportPng);
    document.getElementById("eboardFullscreenBtn")?.addEventListener("click", toggleFullscreen);

    // Graph plotter popover
    document.getElementById("eboardGraphPopover")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const expr = (document.getElementById("eboardGraphExpr")?.value || "").trim();
      if (!expr) return;
      if (state.bgMode === "white" || state.bgMode === "grid") setBgMode("axes");
      const graphCount = state.objects.filter((o) => o.type === "graph").length;
      pushObject({ type: "graph", expr, color: state.color, size: 3, labelOffset: graphCount });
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
      const { w, h } = getLogicalSize();
      const pos = state.pendingTextPos || { x: w * 0.35, y: h * 0.35 };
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
    mainCanvas.addEventListener("pointercancel", onPointerUp);
    mainCanvas.addEventListener("dblclick", () => {
      if (state.tool === "polygon") finishPolygon();
    });

    // Keyboard shortcuts (ESC exits fullscreen, Q/E rotates protractor)
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.isFullscreen) {
        exitFullscreen();
      } else if (state.protractor.visible && (e.key === "q" || e.key === "Q")) {
        state.protractor.angleDeg -= 5;
        renderProtractor();
      } else if (state.protractor.visible && (e.key === "e" || e.key === "E")) {
        state.protractor.angleDeg += 5;
        renderProtractor();
      }
    });

    document.addEventListener("fullscreenchange", () => {
      const shell = document.getElementById("eboardShell");
      if (!document.fullscreenElement && state.isFullscreen && shell && !shell.classList.contains("is-fullscreen")) {
        exitFullscreen();
      }
    });

    window.addEventListener("resize", resizeCanvases);
    state.initialized = true;
    resizeCanvases();
    updateStatusLabel();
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
      redoCount: state.redoStack.length,
      protractorVisible: state.protractor.visible
    })
  };
})();
