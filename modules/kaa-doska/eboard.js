/**
 * MathKAA — «KAADoska» (Elektron mektep doskası)
 * Pointer Events API (sichqansha / sensor / stilus), vektorlıq qatlamlar,
 * Undo/Redo, geometriya, funkciya grafigi, transportir, tolıq ekran hám PNG eksport.
 */
(function () {
  "use strict";

  const PALETTE = [
    ["Navy", "#0f172a"], ["Red", "#dc2626"], ["Blue", "#2563eb"], ["Teal", "#0d9488"],
    ["Amber", "#f59e0b"], ["Violet", "#7c3aed"], ["Cyan", "#0891b2"], ["White", "#ffffff"]
  ];

  const math = window.KAADoskaMath;
  const data = window.KAADoskaData;
  const geo = window.KAADoskaGeometry;
  const drafting = window.KAADoskaConstructions;
  const formulas = window.KAADoskaFormulas;
  let advanced, constructionAngle, constructionReference, preferredReference;
  let board = data.workspace(null, onBoardChange);
  let ui;
  let selectedId, selectedPage, selectionAnchor, drag, draft, pan, pinch, spaceHeld;
  const touches = new Map();
  const graphFunctions = new WeakMap();
  const graphPaths = new WeakMap();
  const unit = 32;
  const files = window.KAADoskaFiles;
  const imageCache = new Map();
  let renderingPage, renderingSnapshot, media, library, presenter;
  let autosave, viewportFrame, frameRevision = 0, lastCaptured, capturedAt = 0, captureBurst = 0;
  const visiblePage = () => renderingPage || board.page;
  const state = {
    initialized: false,
    tool: "pen",
    color: "#2563eb",
    size: 4,
    get bgMode() { return visiblePage().bgMode; },
    get objects() { return visiblePage().objects; },
    get viewport() { return visiblePage().viewport; },
    pointerId: null,
    preview: null,
    activeStroke: null,
    dragStart: null,
    polyPoints: [],
    pendingTextPos: null,
    get snapshot() { return visiblePage().snapshot; },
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

  let mainCanvas, previewCanvas, protCanvas, presentationCanvas;
  let mainCtx, prevCtx, protCtx, inkCanvas, inkCtx, layerCanvas, layerCtx;
  let view = { w: 800, h: 520, cx: 400, cy: 260, dpr: 1 };
  let snapshotImg, displayedSnapshot, pendingSnapshot, protractorStart;
  let fullscreenFallback = false;
  let fullscreenRequest;
  let graphInvalid = false;

  function tr(key, fallback) {
    const val = state.tFn ? state.tFn(key) : undefined;
    return typeof val === "string" && val !== key ? val
      : window.TRANSLATIONS?.kaa?.eboard?.[key.split(".").at(-1)] || fallback || key;
  }

  function resizeCanvases() {
    const stage = document.getElementById("eboardStage");
    if (!stage || !mainCanvas || !previewCanvas || !protCanvas) return;
    const rect = stage.getBoundingClientRect();
    const { width: w, height: h } = rect;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (view.w === w && view.h === h && view.dpr === dpr
        && mainCanvas.width === Math.round(w * dpr)
        && presentationCanvas.width === Math.round(w * dpr)) return;
    [mainCanvas, previewCanvas, protCanvas, presentationCanvas, inkCanvas, layerCanvas].filter(Boolean).forEach(c => {
      const width = Math.round(w * dpr);
      const height = Math.round(h * dpr);
      if (c.width !== width) c.width = width;
      if (c.height !== height) c.height = height;
    });
    view = { w, h, cx: w / 2, cy: h / 2, dpr };
    stage.parentElement.style.setProperty("--eb-stage-height", Math.floor(h) + "px");
    renderAll();
    renderPreview(state.preview);
    renderProtractor();
    presenter?.paint();
  }

  function screenSpace(ctx) {
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  }

  function worldSpace(ctx) {
    screenSpace(ctx);
    const { x, y, zoom } = state.viewport;
    ctx.translate(view.cx - x * zoom, view.cy - y * zoom);
    ctx.scale(zoom, zoom);
  }

  /* ================= BACKGROUND RENDERING ================= */
  function drawBackground(ctx, w, h) {
    const isChalk = state.bgMode === "dark";
    ctx.fillStyle = isChalk ? "#0f172a" : "#ffffff";
    ctx.fillRect(0, 0, w + 1, h + 1);

    const { x: cx, y: cy } = geo.screen(view, state.viewport, { x: 0, y: 0 });
    const step = unit * state.viewport.zoom;
    if (state.bgMode === "grid" || state.bgMode === "axes") {
      ctx.strokeStyle = isChalk ? "rgba(148,163,184,0.16)" : "rgba(148,163,184,0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = cx % step; x < w; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = cy % step; y < h; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
    }

    if (state.bgMode === "axes") {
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
      const labels = Math.ceil(36 / step);
      for (let i = Math.ceil(-cx / step); i * step + cx < w - 18; i++) {
        const px = cx + i * step;
        if (!i || px < 18) continue;
        ctx.fillRect(px, cy - 3, 1, 6);
        if (i % labels === 0) ctx.fillText(String(i), px - 4, cy + 15);
      }
      for (let i = Math.ceil((cy - h) / step); cy - i * step > 18; i++) {
        const py = cy - i * step;
        if (!i || py > h - 18) continue;
        ctx.fillRect(cx - 3, py, 6, 1);
        if (i % labels === 0) ctx.fillText(String(i), cx + 7, py + 4);
      }
      ctx.fillText("O", cx - 13, cy + 14);
      ctx.fillText("X", w - 16, cy - 8);
      ctx.fillText("Y", cx + 8, 16);
    }

    const image = renderingPage ? renderingSnapshot : snapshotImg;
    if (image?.naturalWidth) {
      const { width: dw, height: dh } = state.snapshot;
      const dx = -dw / 2;
      const dy = -dh / 2;
      ctx.save();
      worldSpace(ctx);
      ctx.strokeStyle = "rgba(79,70,229,0.35)";
      ctx.lineWidth = 2;
      ctx.drawImage(image, dx, dy, dw, dh);
      ctx.strokeRect(dx, dy, dw, dh);
      if (state.snapshot.title) {
        ctx.fillStyle = "rgba(15,23,42,0.82)";
        ctx.fillRect(dx, dy - 26, Math.min(dw, 380), 24);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 12px Inter, sans-serif";
        ctx.fillText(state.snapshot.title, dx + 8, dy - 10);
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
    if (pts.some(point => point.pressure !== undefined)) {
      drawPressureStroke(ctx, pts, color, size);
      ctx.restore();
      return;
    }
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

  function drawPressureStroke(ctx, points, color, size) {
    const radius = p => size * (0.25 + 0.5 * (p.pressure ?? 0.5));
    ctx.fillStyle = color;
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const r = radius(p);
      ctx.moveTo(p.x + r, p.y);
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      const previous = points[i - 1];
      if (!previous) continue;
      const d = geo.distance(p, previous);
      if (!d) continue;
      const nx = (previous.y - p.y) / d;
      const ny = (p.x - previous.x) / d;
      const start = radius(previous);
      ctx.moveTo(previous.x + nx * start, previous.y + ny * start);
      ctx.lineTo(previous.x - nx * start, previous.y - ny * start);
      ctx.lineTo(p.x - nx * r, p.y - ny * r);
      ctx.lineTo(p.x + nx * r, p.y + ny * r);
      ctx.closePath();
    }
    ctx.fill();
  }

  function graphFunction(obj) {
    if (!graphFunctions.has(obj)) graphFunctions.set(obj, math.compile(obj.expr, obj.parameters));
    return graphFunctions.get(obj);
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

  function constrained(obj, seen = new Set()) {
    if (!obj.reference || seen.has(obj.id)) return obj;
    const upstream = state.objects.find(item => item.id === obj.reference);
    if (!upstream) return obj;
    seen.add(obj.id);
    const reference = constrained(!renderingPage && draft?.id === upstream.id ? draft : upstream, seen);
    const points = editablePoints(reference, true);
    if (points.length < 2) return obj;
    return { ...obj, direction: drafting.direction(...points) + geo.pose(reference).angle - geo.pose(obj).angle
      + (obj.kind === "perpendicular" ? Math.PI / 2 : 0) };
  }

  function drawObject(ctx, obj) {
    obj = constrained(obj);
    ctx.save();
    if (obj.pose) {
      const { x, y, angle, scale } = obj.pose;
      const center = geo.bounds(obj, ctx);
      ctx.translate(center.x + x, center.y + y);
      ctx.rotate(angle);
      ctx.scale(scale, scale);
      ctx.translate(-center.x, -center.y);
    }
    ctx.strokeStyle = obj.color || "#2563eb";
    ctx.fillStyle = obj.color || "#2563eb";
    ctx.lineWidth = obj.size || 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (obj.type === "construction") {
      const start = geo.toWorld(obj.points[0], geo.bounds(obj, ctx), geo.pose(obj));
      const origin = geo.world(view, state.viewport, { x: 0, y: 0 });
      const reach = (geo.distance(start, origin) + Math.hypot(view.w, view.h) / state.viewport.zoom) / geo.pose(obj).scale;
      drafting.draw(ctx, obj, reach);
    } else if (obj.type === "image") {
      const asset = imageAsset(obj.src);
      if (asset.image) ctx.drawImage(asset.image, obj.x, obj.y, obj.width, obj.height);
    } else if (obj.type === "formula") {
      ctx.lineWidth = Math.max(1, obj.size / 3);
      formulas.layout(ctx, obj.formula, Math.max(16, obj.size * 4)).draw(obj.x, obj.y);
    } else if (obj.type === "stroke" || obj.type === "erase") {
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
      ctx.font = geo.textFont(obj.size);
      ctx.fillText(obj.text, obj.x, obj.y);
    } else if (obj.type === "graph") {
      const fn = graphFunction(obj);
      if (fn) {
        const center = geo.bounds(obj, ctx);
        const corners = [0, view.w].flatMap(x => [0, view.h].map(y =>
          geo.toLocal(geo.world(view, state.viewport, { x, y }), center, geo.pose(obj)).x));
        const left = Math.floor(Math.min(...corners) / unit) * unit;
        const right = Math.ceil(Math.max(...corners) / unit) * unit;
        const density = state.viewport.zoom * geo.pose(obj).scale;
        const sampleStep = geo.clamp(2 / density, 0.25, 12);
        ctx.lineWidth = obj.size * 2.8 / 3;
        if (ctx.vector) {
          ctx.beginPath();
          math.trace(ctx, fn, left, right, unit, sampleStep);
          ctx.stroke();
          ctx.restore();
          return;
        }
        let graph = graphPaths.get(obj);
        if (!graph || graph.left !== left || graph.right !== right || graph.sampleStep !== sampleStep) {
          graph = { left, right, sampleStep, path: new Path2D() };
          math.trace(graph.path, fn, left, right, unit, sampleStep);
          graphPaths.set(obj, graph);
        }
        ctx.stroke(graph.path);
      }
    }
    ctx.restore();
  }

  function imageAsset(src) {
    if (imageCache.has(src)) return imageCache.get(src);
    const asset = {};
    asset.promise = files.decode(src).then(image => {
      asset.image = image;
      if (board.page.objects.some(obj => obj.src === src)) renderAll();
      return image;
    });
    asset.promise.catch(() => {});
    imageCache.set(src, asset);
    return asset;
  }

  function renderAll() {
    if (!mainCtx || !inkCtx) return;
    frameRevision++;
    const objects = state.objects.map(obj => obj.id === draft?.id ? draft : obj);
    if (state.activeStroke?.type === "erase") objects.push(state.activeStroke);
    paintBoard(mainCtx, inkCtx, objects);
    updateUndoRedoButtons();
  }

  function paintBoard(ctx, ink, objects) {
    screenSpace(ctx);
    drawBackground(ctx, view.w, view.h);
    resetInk(ink);
    if (objects.some(obj => obj.protectedIds?.length)) {
      renderProtectedInk(objects, ink);
    } else {
      objects.forEach(obj => drawObject(ink, obj));
    }
    ctx.drawImage(ink.canvas, 0, 0, ink.canvas.width / view.dpr, ink.canvas.height / view.dpr);
    graphLabels(ctx, objects);
  }

  function graphLabels(ctx, objects) {
    ctx.font = "700 13px 'JetBrains Mono', monospace";
    let labelRow = 0;
    for (const obj of objects) {
      if (obj.type !== "graph") continue;
      ctx.fillStyle = obj.color;
      ctx.fillText("y = " + obj.expr, 18, 28 + labelRow++ * 20);
    }
  }

  function resetInk(ctx) {
    screenSpace(ctx);
    ctx.clearRect(0, 0, view.w + 1, view.h + 1);
    worldSpace(ctx);
  }

  function renderProtectedInk(objects, ink) {
    // Replay each layer against later masks that apply to it, then composite in draw order.
    if (!layerCtx) {
      layerCanvas = document.createElement("canvas");

      layerCtx = layerCanvas.getContext("2d");
    }
    if (layerCanvas.width !== ink.canvas.width) layerCanvas.width = ink.canvas.width;
    if (layerCanvas.height !== ink.canvas.height) layerCanvas.height = ink.canvas.height;
    const erasures = objects.flatMap((obj, i) => obj.type === "erase" ? [{ mask: obj, i }] : []);
    screenSpace(ink);
    objects.forEach((obj, i) => {
      if (obj.type === "erase") return;
      resetInk(layerCtx);
      drawObject(layerCtx, obj);
      for (const { mask, i: index } of erasures) {
        if (index > i && !mask.protectedIds?.includes(obj.id)) drawObject(layerCtx, mask);
      }
      ink.drawImage(layerCanvas, 0, 0, layerCanvas.width / view.dpr, layerCanvas.height / view.dpr);
    });
  }

  function renderPreview(obj) {
    state.preview = obj;
    if (!prevCtx) return;
    frameRevision++;
    screenSpace(prevCtx);
    prevCtx.clearRect(0, 0, view.w + 1, view.h + 1);
    if (obj?.type === "erase") {
      renderAll();
    } else if (obj) {
      worldSpace(prevCtx);
      drawObject(prevCtx, obj);
    }
    drawSelection();
  }

  /* ================= PROTRACTOR OVERLAY ================= */
  function renderProtractor() {
    if (!protCtx) return;
    frameRevision++;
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
  function pointerPixel(e) {
    const r = mainCanvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function getCanvasPos(e) {
    return geo.world(view, state.viewport, pointerPixel(e));
  }

  function strokePoint(e) {
    const point = getCanvasPos(e);
    if (e.pointerType === "pen") point.pressure = geo.clamp(e.pressure, 0, 1);
    return point;
  }

  function isInsideProtractor(pos) {
    if (!state.protractor.visible) return false;
    return Math.hypot(pos.x - state.protractor.x, pos.y - state.protractor.y) <= state.protractor.radius * 0.85;
  }

  function setViewport(next, persist = true) {
    next = { ...next, x: geo.clamp(next.x, -1e6, 1e6), y: geo.clamp(next.y, -1e6, 1e6) };
    board.setViewport(next, false);
    if (persist) {
      saveBoard();
      if (viewportFrame) cancelAnimationFrame(viewportFrame);
      viewportFrame = 0;
      refreshWorkspace();
    } else if (!viewportFrame) {
      viewportFrame = requestAnimationFrame(() => {
        viewportFrame = 0;
        refreshWorkspace();
      });
    }
  }

  function zoomAt(pixel, zoom, deferred = false) {
    setViewport(geo.anchoredViewport(view, geo.world(view, state.viewport, pixel), pixel, zoom), !deferred);
    if (deferred) {
      clearTimeout(autosave);
      autosave = setTimeout(saveBoard, 250);
    }
  }

  function zoomBy(factor) {
    zoomAt({ x: view.cx, y: view.cy }, state.viewport.zoom * factor);
  }

  function touchPair() {
    const [a, b] = touches.values();
    return { pixel: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, distance: Math.max(1, geo.distance(a, b)) };
  }

  function startTouch(e) {
    if (e.pointerType !== "touch") return false;
    if (touches.size >= 2) return true;
    touches.set(e.pointerId, pointerPixel(e));
    if (touches.size < 2) return false;
    e.preventDefault();
    cancelGesture(undefined, true);
    const { pixel, distance } = touchPair();
    pinch = { original: state.viewport, anchor: geo.world(view, state.viewport, pixel), distance };
    for (const id of touches.keys()) mainCanvas.setPointerCapture(id);
    return true;
  }

  function endTouch(e, cancelled) {
    if (!touches.delete(e.pointerId) || !pinch) return false;
    const { original } = pinch;
    pinch = null;
    if (cancelled) setViewport(original);
    else data.save(board);
    return true;
  }

  function selectedObject() {
    return selectedPage === board.page.id ? state.objects.find(obj => obj.id === selectedId) : undefined;
  }

  function selectObject(obj, local) {
    selectedId = obj?.id;
    selectedPage = board.page.id;
    selectionAnchor = local;
    renderPreview(null);
    ui?.update();
    advanced?.update(selectedObject() ? constrained(selectedObject()) : null);
  }

  function selectionFrame(obj) {
    obj = constrained(obj);
    const center = geo.bounds(obj, prevCtx);
    let { left, right, top, bottom } = center;
    if (obj.type === "graph" && selectionAnchor) {
      left = selectionAnchor.x - 24;
      right = selectionAnchor.x + 24;
      top = selectionAnchor.y - 24;
      bottom = selectionAnchor.y + 24;
    }
    const density = state.viewport.zoom * geo.pose(obj).scale;
    const px = Math.max(7 / density, (28 / density - right + left) / 2);
    const py = Math.max(7 / density, (28 / density - bottom + top) / 2);
    const point = (x, y) => geo.screen(view, state.viewport, geo.toWorld({ x, y }, center, geo.pose(obj)));
    return {
      corners: [point(left - px, top - py), point(right + px, top - py),
        point(right + px, bottom + py), point(left - px, bottom + py)],
      top: point((left + right) / 2, top - py),
      rotate: point((left + right) / 2, top - py - 25 / density),
      vertices: controlPoints(obj).map(p => point(p.x, p.y))
    };
  }

  function drawSelection() {
    const obj = draft || selectedObject();
    if (!obj || state.tool !== "select") return;
    const frame = selectionFrame(obj);
    screenSpace(prevCtx);
    prevCtx.save();
    prevCtx.strokeStyle = obj.locked ? "#f59e0b" : "#2563eb";
    prevCtx.fillStyle = "#ffffff";
    prevCtx.lineWidth = 1.5;
    prevCtx.beginPath();
    frame.corners.forEach((point, index) => index ? prevCtx.lineTo(point.x, point.y) : prevCtx.moveTo(point.x, point.y));
    prevCtx.closePath();
    prevCtx.stroke();
    if (!obj.locked) {
      prevCtx.beginPath();
      prevCtx.moveTo(frame.top.x, frame.top.y);
      prevCtx.lineTo(frame.rotate.x, frame.rotate.y);
      prevCtx.stroke();
      for (const point of [...frame.corners, frame.rotate]) {
        prevCtx.beginPath();
        prevCtx.arc(point.x, point.y, 4, 0, Math.PI * 2);
        prevCtx.fill();
        prevCtx.stroke();
      }
    }
    if (!obj.locked) {
      prevCtx.fillStyle = "#0d9488";
      for (const vertex of frame.vertices) {
        prevCtx.beginPath();
        prevCtx.arc(vertex.x, vertex.y, 5, 0, Math.PI * 2);
        prevCtx.fill();
      }
    }
    prevCtx.restore();
  }

  function editablePoints(obj, resolved = false) {
    if (!resolved) obj = constrained(obj);
    if (obj.type === "construction") return drafting.vertices(obj).slice(0, obj.points.length);
    if (obj.type === "polygon") return obj.points;
    if (["line", "vector", "circle", "rect", "triangle"].includes(obj.type)) {
      return [{ x: obj.x1, y: obj.y1 }, { x: obj.x2, y: obj.y2 }];
    }
    return [];
  }

  function controlPoints(obj) {
    if (["pentagon", "hexagon"].includes(obj.kind)) return obj.points;
    return editablePoints(obj);
  }

  function lineReference(obj) {
    return obj && (["line", "vector"].includes(obj.type)
      || ["ray", "parallel", "perpendicular"].includes(obj.kind));
  }

  function snapped(point, exclude) {
    const [grid, nearby] = advanced?.snap() || [];
    const targets = nearby ? state.objects.filter(obj => obj.id !== exclude).flatMap(obj =>
      (obj.type === "construction" ? drafting.vertices(obj) : editablePoints(obj))
        .map(p => geo.toWorld(p, geo.bounds(obj, mainCtx), geo.pose(obj)))) : [];
    return drafting.snap(point, targets, grid ? unit : 0, 12 / state.viewport.zoom);
  }

  function startSelection(pos, pixel) {
    const current = selectedObject();
    if (current && !current.locked) {
      const frame = selectionFrame(current);
      const near = point => geo.distance(point, pixel) <= 13;
      const handleDistance = Math.min(...[...frame.corners, frame.rotate].map(p => geo.distance(p, pixel)));
      const index = frame.vertices.findIndex(p => near(p) && geo.distance(p, pixel) < handleDistance);
      if (index !== -1) {
        drag = { kind: "vertex", original: current, start: pos, index };
        return;
      }
      const kind = near(frame.rotate) ? "rotate" : frame.corners.some(near) ? "resize" : "";
      if (kind) {
        drag = { kind, original: current, start: pos };
        return;
      }
    }
    const obj = state.objects.findLast(obj => obj.type !== "erase"
      && geo.hit(constrained(obj), pos, 10 / state.viewport.zoom, mainCtx, x => -unit * graphFunction(obj)(x / unit)));
    const local = obj?.type === "graph" ? geo.toLocal(pos, geo.bounds(obj, mainCtx), geo.pose(obj)) : undefined;
    selectObject(obj, local);
    if (obj && !obj.locked) drag = { kind: "move", original: obj, start: pos };
  }

  function updateDraft(pos) {
    const { kind, original, start } = drag;
    if (!draft && geo.distance(start, pos) * state.viewport.zoom < 2) return;
    const center = geo.bounds(original, mainCtx);
    if (kind === "vertex") {
      const points = [...controlPoints(original)];
      points[drag.index] = geo.toLocal(snapped(pos, original.id), center, geo.pose(original));
      draft = original.points ? { ...original, points } : { ...original,
        x1: points[0].x, y1: points[0].y, x2: points[1].x, y2: points[1].y };
      const pivot = geo.bounds(draft, mainCtx);
      const anchor = geo.toWorld(pivot, center, geo.pose(original));
      draft.pose = { ...geo.pose(original), x: anchor.x - pivot.x, y: anchor.y - pivot.y };
    } else {
      draft = { ...original, pose: geo.dragPose(kind, original, center, start, pos) };
    }
    renderAll();
    renderPreview(null);
  }

  function modifySelection(changes) {
    const obj = selectedObject();
    if (!obj || (obj.locked && !("locked" in changes))) return;
    changeBoard({ objects: state.objects.map(item => item.id === obj.id ? { ...item, ...changes } : item) });
  }

  function objectAction(action) {
    const obj = selectedObject();
    if (!obj) return;
    if (action === "lock") {
      modifySelection({ locked: !obj.locked });
    } else if (!obj.locked && action === "delete") {
      selectObject(null);
      changeBoard({ objects: state.objects.filter(item => item.id !== obj.id) });
    } else if (!obj.locked && action === "duplicate") {
      const pose = geo.pose(obj);
      const copy = { ...obj, id: data.id(), pose: { ...pose, x: pose.x + 20, y: pose.y + 20 } };
      pushObject(copy);
      selectObject(copy, selectionAnchor);
    }
  }

  function onPointerDown(e) {
    if (presenter?.blocked()) {
      e.preventDefault();
      presenter.move(pointerPixel(e));
      return;
    }
    if (startTouch(e) || (!e.isPrimary && e.pointerType !== "touch")
        || ![0, 1].includes(e.button) || state.pointerId !== null) return;
    e.preventDefault();
    mainCanvas.focus({ preventScroll: true });
    const pos = getCanvasPos(e);
    if (state.tool === "pan" || spaceHeld || e.button === 1 || state.tool === "select") {
      state.pointerId = e.pointerId;
      mainCanvas.setPointerCapture(e.pointerId);
      if (state.tool === "pan" || spaceHeld || e.button === 1) {
        pan = { anchor: pos, original: state.viewport };
      } else {
        startSelection(pos, pointerPixel(e));
      }
      return;
    }

    if (state.protractor.visible && isInsideProtractor(pos) && state.tool === "protractor") {
      state.pointerId = e.pointerId;
      protractorStart = { x: state.protractor.x, y: state.protractor.y };
      state.protractor.dragging = true;
      state.protractor.dragOffsetX = pos.x - state.protractor.x;
      state.protractor.dragOffsetY = pos.y - state.protractor.y;
      mainCanvas.setPointerCapture(e.pointerId);
      return;
    }

    if (["graph", "protractor", "formula"].includes(state.tool)) return;
    state.pointerId = e.pointerId;
    mainCanvas.setPointerCapture(e.pointerId);
    if (state.tool === "pen" || state.tool === "marker" || state.tool === "eraser") {
      state.activeStroke = {
        type: state.tool === "eraser" ? "erase" : "stroke",
        color: state.color,
        size: state.size,
        marker: state.tool === "marker",
        points: [strokePoint(e)],
        protectedIds: state.tool === "eraser" ? state.objects.filter(obj => obj.locked).map(obj => obj.id) : undefined
      };
      renderPreview(state.activeStroke);
    } else if (drafting.kinds.includes(state.tool) || ["line", "vector", "circle", "rect", "triangle"].includes(state.tool)) {
      state.dragStart = snapped(pos);
      if (["parallel", "perpendicular"].includes(state.tool)) {
        const reference = state.objects.find(obj => obj.id === preferredReference && lineReference(obj))
          || state.objects.findLast(lineReference);
        const points = reference ? editablePoints(reference) : [{ x: 0, y: 0 }, { x: 1, y: 0 }];
        constructionReference = reference?.id;
        constructionAngle = drafting.direction(...points) + (reference ? geo.pose(reference).angle : 0)
          + (state.tool === "perpendicular" ? Math.PI / 2 : 0);
      }
    }
  }

  function onPointerMove(e) {
    if (presenter?.blocked()) {
      presenter.move(pointerPixel(e));
      return;
    }
    if (touches.has(e.pointerId)) touches.set(e.pointerId, pointerPixel(e));
    if (pinch && touches.has(e.pointerId)) {
      const { pixel, distance } = touchPair();
      setViewport(geo.anchoredViewport(view, pinch.anchor, pixel,
        pinch.original.zoom * distance / pinch.distance), false);
      return;
    }
    if ((!e.isPrimary && e.pointerType !== "touch")
        || (state.pointerId !== null && state.pointerId !== e.pointerId)) return;
    if (pan) {
      setViewport(geo.anchoredViewport(view, pan.anchor, pointerPixel(e), pan.original.zoom), false);
      return;
    }
    const pos = getCanvasPos(e);
    if (drag) {
      updateDraft(pos);
      return;
    }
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
      const samples = e.getCoalescedEvents?.();
      for (const sample of samples?.length ? samples : [e]) {
        const point = strokePoint(sample);
        if (e.pointerType === "pen") point.pressure = geo.clamp(sample.pressure, 0, 1);
        state.activeStroke.points.push(point);
      }
      renderPreview(state.activeStroke);
      return;
    }

    if (state.dragStart) renderPreview(drawing(snapped(pos)));
  }

  function drawing(end) {
    const start = state.dragStart;
    const style = { color: state.color, size: state.size };
    if (!drafting.kinds.includes(state.tool)) return { ...style, type: state.tool,
      x1: start.x, y1: start.y, x2: end.x, y2: end.y };
    const kind = state.tool;
    const points = kind === "point" ? [end] : [start, end];
    if (["angle", "angleGuide", "sector"].includes(kind)) {
      points.splice(1, 0, { x: start.x + geo.distance(start, end), y: start.y });
    }
    return { ...style, type: "construction", kind, points, direction: constructionAngle, reference: constructionReference };
  }

  function onPointerUp(e) {
    if (endTouch(e, false) || state.pointerId !== e.pointerId) return;
    state.pointerId = null;
    if (pan) {
      setViewport(geo.anchoredViewport(view, pan.anchor, pointerPixel(e), pan.original.zoom));
      pan = null;
      return;
    }
    if (drag) {
      updateDraft(getCanvasPos(e));
      const result = draft;
      draft = drag = null;
      if (result) modifySelection(result);
      return;
    }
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
        state.polyPoints.push(snapped(pos));
        updatePolygonControls();
      }
      previewPolygon(state.polyPoints);
      return;
    }
    if (state.activeStroke) {
      const stroke = state.activeStroke;
      state.activeStroke = null;
      const last = stroke.points.at(-1);
      if (last.x !== pos.x || last.y !== pos.y) stroke.points.push({ ...pos, pressure: last.pressure });
      pushObject(stroke);
      renderPreview(null);
      return;
    }
    if (state.dragStart) {
      const end = snapped(pos);
      if (state.tool === "point" || geo.distance(end, state.dragStart) * state.viewport.zoom > 3) pushObject(drawing(end));
      constructionAngle = constructionReference = undefined;
      state.dragStart = null;
      renderPreview(null);
    }
  }

  function cancelGesture(e, keepCapture = false) {
    if (e && (endTouch(e, true) || state.pointerId !== e.pointerId)) return;
    if (!e && !keepCapture && pinch) {
      const { original } = pinch;
      pinch = null;
      const ids = [...touches.keys()];
      touches.clear();
      for (const touch of ids) {
        if (mainCanvas.hasPointerCapture(touch)) mainCanvas.releasePointerCapture(touch);
      }
      setViewport(original);
    }
    const id = state.pointerId;
    const rerender = state.activeStroke?.type === "erase" || Boolean(draft);
    state.pointerId = null;
    state.activeStroke = null;
    state.dragStart = null;
    constructionAngle = constructionReference = undefined;
    if (state.protractor.dragging) {
      Object.assign(state.protractor, protractorStart, { dragging: false });
      protractorStart = null;
      renderProtractor();
    }
    drag = draft = null;
    if (pan) {
      const { original } = pan;
      pan = null;
      setViewport(original);
    }
    if (!keepCapture && id !== null && mainCanvas.hasPointerCapture(id)) mainCanvas.releasePointerCapture(id);
    if (state.tool === "polygon" && state.polyPoints.length) previewPolygon(state.polyPoints);
    else renderPreview(null);
    if (rerender) renderAll();
  }

  function previewPolygon(points) {
    renderPreview({ type: "polygon", points, color: state.color, size: state.size, closed: false });
  }

  function updatePolygonControls() {
    const count = state.polyPoints.length;
    document.getElementById("eboardPolygonActions").hidden = !count;
    document.getElementById("eboardPolygonFinish").disabled = count < 3;
  }

  function cancelPolygon() {
    if (!state.polyPoints.length) return false;
    state.polyPoints = [];
    cancelGesture();
    updatePolygonControls();
    return true;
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
    cancelPolygon();
  }

  /* ================= UNDO / REDO / CLEAR / PNG ================= */
  function saveBoard() {
    clearTimeout(autosave);
    autosave = 0;
    const saved = data.save(board);
    media?.storage(saved);
  }

  function trimImages() {
    const attached = new Set(board.page.objects.filter(obj => obj.type === "image").map(obj => obj.src));
    for (const src of imageCache.keys()) if (!attached.has(src)) imageCache.delete(src);
  }

  function onBoardChange() {
    syncBackgroundButtons();
    syncSnapshotImage();
    saveBoard();
    trimImages();
    refreshWorkspace();
    library?.update();
    presenter?.update();
    media?.frame();
  }

  function refreshWorkspace() {
    renderAll();
    renderPreview(state.preview);
    renderProtractor();
    ui?.update();
    advanced?.update(selectedObject() ? constrained(selectedObject()) : null);
  }

  function pushObject(obj, mode = state.bgMode) {
    changeBoard({ objects: [...state.objects, { ...obj, id: obj.id || data.id() }], bgMode: mode });
  }

  function changeBoard(next, page) {
    board.patch(next, page);
  }

  async function insertImage(image, page, current = () => board.pages.includes(page)) {
    if (!current()) throw new Error("Target page is unavailable");
    await imageAsset(image.src).promise;
    if (!current()) {
      trimImages();
      throw new Error("Target page is unavailable");
    }
    const factor = Math.min(1, view.w * 0.55 / (image.width * page.viewport.zoom),
      view.h * 0.55 / (image.height * page.viewport.zoom));
    const width = image.width * factor, height = image.height * factor;
    const object = { ...image, id: data.id(), type: "image", color: state.color, size: 3,
      x: page.viewport.x - width / 2, y: page.viewport.y - height / 2, width, height };
    changeBoard({ objects: [...page.objects, object] }, page);
    setTool("select");
    selectObject(object);
  }

  function resetSession() {
    if (!cancelPolygon()) cancelGesture();
    pendingSnapshot = null;
    state.pendingTextPos = null;
    selectObject(null);
    closePopovers();
  }

  function navigate(pageId) {
    if (board.activeId === pageId) return;
    resetSession();
    board.navigate(pageId);
  }

  function undo() {
    resetSession();
    board.history.undo();
  }

  function redo() {
    resetSession();
    board.history.redo();
  }

  function confirmBoard(message, label, action, trigger = document.activeElement) {
    const dialog = document.getElementById("eboardConfirm");
    const section = document.getElementById("section-eboard");
    if (!section.classList.contains("active") || dialog.open
        || document.getElementById("eboardLibrary").open) return;
    for (const [id, key] of [["eboardConfirmMessage", message], ["eboardConfirmOk", label]]) {
      const element = document.getElementById(id);
      if (element.id === "eboardConfirmOk") window.KAADoskaWorkspaceUI.caption(element, key, tr(key));
      else {
        element.dataset.i18n = key;
        element.textContent = tr(key);
      }
    }
    function submit(event) {
      event.preventDefault();
      dialog.close();
      if (event.submitter?.value === "confirm" && section.classList.contains("active")) action();
    }
    dialog.addEventListener("submit", submit, { once: true });
    dialog.showModal();
    dialog.addEventListener("close", () => {
      dialog.removeEventListener("submit", submit);
      if (!section.classList.contains("active") || dialog.open) return;
      if (trigger?.isConnected && !trigger.disabled && trigger.getClientRects().length) trigger.focus({ preventScroll: true });
      else document.getElementById("eboardPageSelect").focus({ preventScroll: true });
    }, { once: true });
  }

  function clearBoard() {
    const page = board.page;
    if (!page.objects.length) return;
    confirmBoard("eboard.clearConfirm", "eboard.clearBtn", () => {
      if (board.page !== page || !page.objects.length) return;
      if (!cancelPolygon()) cancelGesture();
      selectObject(null);
      changeBoard({ objects: [] }, page);
    }, document.getElementById("eboardClearBtn"));
  }

  function exportPng() {
    return media?.exportPng();
  }

  async function renderExport(page, vector, dimensions, maxRaster) {
    const snapshot = page.snapshot ? await files.decode(page.snapshot.src) : null;
    await Promise.all(page.objects.filter(obj => obj.type === "image").map(obj => imageAsset(obj.src).promise));
    const previousView = view;
    renderingPage = page;
    renderingSnapshot = snapshot;
    const w = Math.round(dimensions.w), h = Math.round(dimensions.h);
    view = { w, h, cx: w / 2, cy: h / 2, dpr: 1 };
    try {
      if (vector) return renderSvg(page.objects);
      const ratio = Math.min(dimensions.dpr, maxRaster / Math.max(w, h));
      view.dpr = ratio;
      const surface = files.canvas(Math.round(w * ratio), Math.round(h * ratio));
      const ink = files.canvas(surface.width, surface.height);
      paintBoard(surface.getContext("2d"), ink.getContext("2d"), page.objects);
      return surface;
    } finally {
      renderingPage = renderingSnapshot = null;
      view = previousView;
      trimImages();
    }
  }

  function renderSvg(objects) {
    const svg = window.KAADoskaVector.documentFor(view.w, view.h);
    const background = svg.context();
    drawBackground(background, view.w, view.h);
    const ink = svg.context();
    worldSpace(ink);
    function applyMask(layer, erase) {
      const mask = svg.context(true);
      worldSpace(mask);
      drawObject(mask, erase);
      svg.erase(layer, mask);
    }
    if (!objects.some(obj => obj.protectedIds?.length)) {
      for (const obj of objects) {
        if (obj.type === "erase") applyMask(ink, obj);
        else drawObject(ink, obj);
      }
    } else {
      const erasures = objects.map((obj, index) => ({ obj, index })).filter(item => item.obj.type === "erase");
      objects.forEach((obj, index) => {
        if (obj.type === "erase") return;
        const layer = svg.context();
        worldSpace(layer);
        drawObject(layer, obj);
        for (const mask of erasures) {
          if (mask.index > index && !mask.obj.protectedIds?.includes(obj.id)) applyMask(layer, mask.obj);
        }
        ink.elements.push(layer.elements.join(""));
      });
    }
    const labels = svg.context();
    graphLabels(labels, objects);
    return svg.serialize(background, ink, labels);
  }

  function paintRecording(ctx, force = false) {
    const now = performance.now();
    if (force || lastCaptured !== frameRevision) captureBurst = now + 250;
    if (!force && now > captureBurst && now - capturedAt < 750) return;
    lastCaptured = frameRevision;
    capturedAt = now;
    const { width, height } = ctx.canvas;
    const ratio = Math.min(width / view.w, height / view.h);
    const w = view.w * ratio, h = view.h * ratio;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, width, height);
    const x = (width - w) / 2, y = (height - h) / 2;
    [mainCanvas, previewCanvas, protCanvas, presentationCanvas].forEach(surface => ctx.drawImage(surface, x, y, w, h));
  }

  function updateUndoRedoButtons() {
    const u = document.getElementById("eboardUndoBtn");
    const r = document.getElementById("eboardRedoBtn");
    if (u) u.disabled = board.history.undoCount === 0;
    if (r) r.disabled = board.history.redoCount === 0;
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

  async function exitFullscreen() {
    const shell = document.getElementById("eboardShell");
    fullscreenRequest = null;
    fullscreenFallback = false;
    if (shell && document.fullscreenElement === shell && document.exitFullscreen) {
      try { await document.exitFullscreen(); } catch { /* Keep the exit button available for retry. */ }
    }
    syncFullscreen();
    return !state.isFullscreen;
  }

  function toggleFullscreen() {
    if (state.isFullscreen) exitFullscreen();
    else enterFullscreen();
  }

  function updateFullscreenBtn() {
    const btn = document.getElementById("eboardFullscreenBtn");
    if (!btn) return;
    const key = state.isFullscreen ? "eboard.exitFullscreenBtn" : "eboard.fullscreenBtn";
    const label = tr(key).replace(/^[⛶✕]\s*/u, "");
    window.KAADoskaWorkspaceUI.caption(btn, key, label, state.isFullscreen ? "exitFullscreen" : "fullscreen");
    btn.setAttribute("aria-label", label);
  }

  /* ================= POPOVERS & TOOLS ================= */
  function openPopover(id) {
    ["eboardGraphPopover", "eboardTextPopover", "eboardFormulaPopover"].forEach((pid) => {
      const el = document.getElementById(pid);
      if (el) el.classList.toggle("open", pid === id);
    });
  }

  function closePopovers() {
    ["eboardGraphPopover", "eboardTextPopover", "eboardFormulaPopover"].forEach((pid) => {
      const el = document.getElementById(pid);
      if (el) el.classList.remove("open");
    });
  }

  function setTool(toolName) {
    const previousSelection = selectedObject();
    preferredReference = ["parallel", "perpendicular"].includes(toolName) && lineReference(previousSelection)
      ? previousSelection.id : undefined;
    cancelGesture();
    if (toolName !== "graph") setGraphError(false);
    if (toolName !== "select") selectObject(null);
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
      advanced?.startGraph();
      openPopover("eboardGraphPopover");
    } else if (toolName === "formula") {
      advanced?.startFormula();
      openPopover("eboardFormulaPopover");
    } else {
      closePopovers();
    }

    document.querySelectorAll("#eboardToolbar [data-eb-tool]").forEach((b) => {
      const isActive = b.dataset.ebTool === toolName && (toolName !== "protractor" || state.protractor.visible);
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-pressed", String(isActive));
    });
    mainCanvas && (mainCanvas.dataset.tool = toolName);
    updateStatusLabel();
    ui?.update();
  }

  function setBgMode(mode) {
    if (data.modes.includes(mode) && state.bgMode !== mode) changeBoard({ bgMode: mode });
  }

  function syncBackgroundButtons() {
    document.querySelectorAll("#eboardToolbar [data-eb-bg]").forEach(b => {
      const active = b.dataset.ebBg === state.bgMode;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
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
    window.KAADoskaWorkspaceUI.caption(button, key, tr(key), collapsed ? "expand" : "collapse");
    button.setAttribute("aria-expanded", String(!collapsed));
  }

  function updateStatusLabel() {
    const el = document.getElementById("eboardStatusPill");
    if (!el) return;
    if (state.tool === "polygon") el.textContent = tr("eboard.statusPolygonHint");
    else if (state.tool === "text") el.textContent = tr("eboard.statusTextHint");
    else if (state.tool === "pan") el.textContent = tr("eboard.statusPan");
    else if (state.tool === "select") el.textContent = tr("eboard.statusSelect");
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
    const page = board.page;
    img.onload = () => {
      if (pendingSnapshot !== img) return;
      pendingSnapshot = null;
      if (!img.naturalWidth || !img.naturalHeight) return;
      const ratio = Math.min(w * 0.72 / img.naturalWidth, h * 0.72 / img.naturalHeight, 1);
      const snapshot = {
        src: String(dataUrl), title: String(title || ""),
        width: img.naturalWidth * ratio, height: img.naturalHeight * ratio
      };
      changeBoard({ snapshot }, page);
    };
    img.onerror = () => {
      if (pendingSnapshot === img) pendingSnapshot = null;
    };
    img.src = dataUrl;
  }

  function onKeyDown(e) {
    if (!document.getElementById("section-eboard")?.classList.contains("active") || e.defaultPrevented) return;
    if (document.getElementById("eboardLibrary")?.open || document.getElementById("eboardConfirm")?.open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (ui.closeMenus(true)) return;
      if (document.querySelector(".eb-popover.open")) {
        const tool = state.tool;
        setTool("pen");
        const button = document.querySelector("#eboardToolbar [data-eb-tool=\"" + tool + "\"]");
        const trigger = button?.getClientRects().length ? button : button?.closest(".eb-tool-menu")?.querySelector("summary");
        trigger?.focus({ preventScroll: true });
      } else if (cancelPolygon()) mainCanvas.focus({ preventScroll: true });
      else if (state.pointerId !== null || pinch) cancelGesture();
      else if (presenter.escape()) return;
      else if (state.isFullscreen) exitFullscreen();
      else selectObject(null);
      return;
    }
    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    const shortcut = e.code?.startsWith("Key") ? e.code.slice(3).toLowerCase() : e.key.toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && ["z", "y", "d"].includes(shortcut)) {
      if (shortcut === "d" && !selectedObject()) return;
      e.preventDefault();
      if (shortcut === "d") objectAction("duplicate");
      else if (shortcut === "y" || e.shiftKey) redo();
      else undo();
      return;
    }
    if (ctrl) return;
    if (e.altKey && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      ui.changePage(e.key === "ArrowLeft" ? "previous" : "next");
      return;
    }
    if (e.altKey) return;
    if (e.code === "Space" && !e.target.closest?.("button, summary")) {
      e.preventDefault();
      spaceHeld = true;
    } else if (e.key === "Delete" || e.key === "Backspace") {
      if (selectedObject()) {
        e.preventDefault();
        objectAction("delete");
      }
    } else if (["+", "=", "-"].includes(e.key)) {
      e.preventDefault();
      zoomBy(e.key === "-" ? 0.8 : 1.25);
    } else if (e.key === "0") {
      e.preventDefault();
      setViewport({ ...data.defaultViewport });
    } else if (["v", "h", "p"].includes(shortcut)) {
      ui.closeMenus();
      setTool({ v: "select", h: "pan", p: "pen" }[shortcut]);
    } else if (shortcut === "f" && !e.repeat) toggleFullscreen();
    else if (e.key === "Enter" && state.tool === "polygon" && e.target === mainCanvas) finishPolygon();
    else if (state.protractor.visible && ["q", "e"].includes(shortcut)) {
      const next = state.protractor.angleDeg + (shortcut === "q" ? -5 : 5);
      state.protractor.angleDeg = ((next + 540) % 360) - 180;
      document.getElementById("eboardProtAngle").value = state.protractor.angleDeg;
      renderProtractor();
    }
  }

  function init(tFunc) {
    if (typeof tFunc === "function") state.tFn = tFunc;
    if (state.initialized) {
      resizeCanvases();
      updateFullscreenBtn();
      updateStatusLabel();
      updateToolbarLabel();
      setGraphError(graphInvalid);
      ui.localize();
      media.localize();
      advanced.localize();
      advanced.update(selectedObject());
      library.localize();
      presenter.update();
      return;
    }

    mainCanvas = document.getElementById("eboardMainCanvas");
    previewCanvas = document.getElementById("eboardPreviewCanvas");
    protCanvas = document.getElementById("eboardProtractorCanvas");
    presentationCanvas = document.getElementById("eboardPresentationCanvas");
    if (!mainCanvas || !previewCanvas || !protCanvas || !presentationCanvas) return;

    mainCtx = mainCanvas.getContext("2d");
    prevCtx = previewCanvas.getContext("2d");
    protCtx = protCanvas.getContext("2d");
    inkCanvas = document.createElement("canvas");
    inkCtx = inkCanvas.getContext("2d");
    board = data.workspace(data.load(), onBoardChange);
    const confirmation = document.getElementById("eboardConfirm");
    const section = document.getElementById("section-eboard");
    new MutationObserver(() => {
      if (section.classList.contains("active")) return;
      if (confirmation.open) confirmation.close("cancel");
      ui?.closeMenus();
      presenter?.hideAnswer();
      resetSession();
    }).observe(section, { attributes: true, attributeFilter: ["class"] });
    ui = window.KAADoskaWorkspaceUI.create(board, tr, {
      confirm: confirmBoard,
      dismissPopover() { if (document.querySelector(".eb-popover.open")) setTool("pen"); },
      selected: selectedObject, resetSession, navigate, zoom: zoomBy,
      resetViewport: () => setViewport({ ...data.defaultViewport }),
      modify: modifySelection, object: objectAction
    });
    advanced = window.KAADoskaAdvancedUI.create(tr, {
      tool: setTool, selected: selectedObject, modify: modifySelection,
      graphs: () => state.objects.filter(object => object.type === "graph"),
      editGraph(obj) {
        advanced.startGraph(obj);
        setGraphError(false);
        openPopover("eboardGraphPopover");
      },
      openFormula: () => openPopover("eboardFormulaPopover"),
      formula(model, target) {
        if (target) {
          const obj = state.objects.find(obj => obj.id === target);
          if (obj?.type === "formula" && !obj.locked) {
            changeBoard({ objects: state.objects.map(item => item === obj ? { ...obj, formula: model } : item) });
          }
        } else {
          const pos = geo.world(view, state.viewport, { x: view.w * 0.44, y: view.h * 0.42 });
          pushObject({ type: "formula", formula: model, ...pos, color: state.color, size: Math.max(4, state.size) });
        }
        setTool("select");
        selectObject(state.objects.find(obj => obj.id === target) || state.objects.at(-1));
      },
      traceGuide() {
        const object = selectedObject();
        if (!object || !drafting.guides.includes(object.kind)) return;
        const [a, b, c] = drafting.vertices(object);
        const style = { id: data.id(), color: state.color, size: state.size };
        const replacement = object.kind === "angleGuide" ? { type: "construction", kind: "angle", points: [a, b, c] }
          : object.kind === "squareGuide" ? { type: "polygon", points: [a, b, c], closed: true }
            : { type: object.kind === "compass" ? "circle" : "line", x1: a.x, y1: a.y, x2: b.x, y2: b.y };
        const mark = { ...replacement, ...style };
        const center = geo.bounds(mark, mainCtx);
        const pivot = geo.toWorld(center, geo.bounds(object, mainCtx), geo.pose(object));
        mark.pose = { ...geo.pose(object), x: pivot.x - center.x, y: pivot.y - center.y };
        pushObject(mark);
        selectObject(mark);
      }
    });
    media = window.KAADoskaMediaUI.create(tr, {
      confirm: confirmBoard,
      board, paint: paintRecording,
      renderer() {
        const dimensions = { ...view };
        return (page, vector = false, maxRaster = Infinity) => renderExport(page, vector, dimensions, maxRaster);
      },
      open(project) {
        resetSession();
        board.changePages(project.pages, project.activeId);
      },
      insert: insertImage
    });
    library = window.KAADoskaLibrary.create(tr, {
      page: () => board.page,
      change: resources => changeBoard({ resources }),
      excerpt(title, paragraph) {
        const origin = geo.world(view, state.viewport, { x: view.w * 0.27, y: view.h * 0.27 });
        const wrap = (value, font, width) => {
          mainCtx.font = geo.textFont(font);
          const lines = [""];
          for (const word of value.trim().split(/\s+/u)) {
            const prev = lines.at(-1);
            const next = prev ? prev + " " + word : word;
            if (prev && mainCtx.measureText(next).width > width) lines.push(word);
            else lines[lines.length - 1] = next;
          }
          return lines;
        };
        const width = view.w * 0.65 / state.viewport.zoom;
        mainCtx.save();
        const sizes = [[title, 6], [paragraph, 4]];
        let y = origin.y;
        const objects = sizes.flatMap(([value, size]) => wrap(value, size, width).slice(0, 12).map(text => {
          const obj = { id: data.id(), type: "text", x: origin.x, y, text, size,
            color: state.bgMode === "dark" ? "#ffffff" : "#0f172a" };
          y += Math.max(20, size * 4.5);
          return obj;
        }));
        mainCtx.restore();
        changeBoard({ objects: [...state.objects, ...objects] });
      }
    });
    presenter = window.KAADoskaPresenter.create(tr, {
      page: () => board.page, view: () => view, changed: () => { frameRevision++; },
      cancel: () => cancelGesture(), answer: answer => changeBoard({ answer })
    });
    saveBoard();
    syncBackgroundButtons();
    syncSnapshotImage();

    // Color swatches
    const swatchesEl = document.getElementById("eboardColorSwatches");
    swatchesEl.innerHTML = PALETTE.map(([name, color]) => {
      const active = color === state.color;
      return '<button type="button" class="eb-swatch' + (active ? " active" : "")
        + '" data-eb-color="' + color + '" data-eb-label="eboard.color' + name
        + '" aria-pressed="' + active + '" style="--eb-swatch-color:' + color + '"></button>';
    }).join("");
    const swatches = swatchesEl.querySelectorAll("[data-eb-color]");
    swatches.forEach(btn => btn.addEventListener("click", () => {
      state.color = btn.dataset.ebColor;
      swatches.forEach(swatch => {
        swatch.classList.toggle("active", swatch === btn);
        swatch.setAttribute("aria-pressed", String(swatch === btn));
      });
    }));
    ui.localize();

    // Explicit drawing-tool choices dismiss the workspace menu. Imports may select an object
    // while the Files panel is still showing their completion status.
    document.getElementById("eboardToolbar").addEventListener("click", event => {
      const choice = event.target.closest("[data-eb-tool]");
      if (!choice) return;
      const menu = choice.closest(".eb-tool-menu");
      ui.closeMenus();
      if (menu && !document.activeElement.closest(".eb-popover")) menu.querySelector("summary").focus({ preventScroll: true });
    });
    document.querySelectorAll("#eboardToolbar .eb-tool-btn[data-eb-tool]").forEach((btn) => {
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
      ui.closeMenus();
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
      const { expr, parameters, fn, editing } = advanced.graphDraft();
      setGraphError(!fn);
      if (!fn) return;
      const existing = state.objects.find(obj => obj.id === editing && !obj.locked);
      if (existing) {
        changeBoard({ objects: state.objects.map(obj => obj === existing ? { ...obj, expr, parameters } : obj) });
      } else {
        const mode = ["white", "grid"].includes(state.bgMode) ? "axes" : state.bgMode;
        const labelOffset = state.objects.filter(obj => obj.type === "graph").length;
        pushObject({ type: "graph", expr, parameters, color: state.color, size: 3, labelOffset }, mode);
      }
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
      const pos = state.pendingTextPos || geo.world(view, state.viewport, { x: view.w * 0.35, y: view.h * 0.35 });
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

    for (const [id, action] of [["eboardPolygonFinish", finishPolygon], ["eboardPolygonCancel", cancelPolygon]]) {
      document.getElementById(id).addEventListener("click", () => {
        action();
        mainCanvas.focus({ preventScroll: true });
      });
    }

    // Pointer Events on Main Canvas
    mainCanvas.addEventListener("pointerdown", onPointerDown);
    mainCanvas.addEventListener("pointermove", onPointerMove);
    mainCanvas.addEventListener("pointerup", onPointerUp);
    mainCanvas.addEventListener("pointercancel", cancelGesture);
    mainCanvas.addEventListener("lostpointercapture", cancelGesture);
    mainCanvas.addEventListener("dblclick", () => {
      if (state.tool === "polygon") finishPolygon();
    });

    mainCanvas.addEventListener("wheel", e => {
      e.preventDefault();
      if (state.pointerId !== null || pinch || presenter.blocked()) return;
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? view.h : 1);
      zoomAt(pointerPixel(e), state.viewport.zoom * Math.exp(-geo.clamp(delta, -400, 400) / 400), true);
    }, { passive: false });
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", e => {
      if (e.code === "Space") spaceHeld = false;
    });
    window.addEventListener("blur", () => {
      spaceHeld = false;
      cancelGesture();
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
    window.addEventListener("pagehide", () => { if (autosave) saveBoard(); });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && autosave) saveBoard();
    });
    state.initialized = true;
    resizeCanvases();
    setTool(state.tool);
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
      redoCount: board.history.redoCount,
      protractorVisible: state.protractor.visible,
      pageId: board.activeId,
      pageCount: board.pages.length,
      viewport: { ...state.viewport },
      selectedId: selectedObject()?.id ?? null
    })
  };

  window.KAADoskaQuralBridge?.start(async (loadImage, isCurrent) => {
    if (!state.initialized || !isCurrent()) return false;
    const page = board.page;
    const current = () => board.page === page && isCurrent();
    const image = await loadImage();
    await insertImage(image, page, current);
    return true;
  });
})();
