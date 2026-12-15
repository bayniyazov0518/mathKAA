/**
 * KAAQural Persistent Floating Toolbar & Iframe Pool (Host Bridge)
 * - Preserves live tool state (timers, scores, wheels) across tool switches using a persistent iframe pool.
 * - Keeps live frames connected when entering and leaving fullscreen.
 * - Syncs Global KAA/UZ/RU language and Light/Dark theme safely across open tools.
 */
(function () {
  "use strict";

  const scriptEl = document.currentScript;
  const base = scriptEl ? new URL("../", scriptEl.src) : new URL("modules/kaa-qural/", window.location.href);

  let lang = "kaa";
  let theme = "light";
  let pane = null;
  let barEl = null;
  let stageEl = null;
  let selectEl = null;
  let closeBtnEl = null;
  let minBtn = null;
  let activeToolId = "";
  let hasCustomPos = false;
  let isMinimized = false;
  let savedHeight = "min(660px,84vh)";
  const iframePool = new Map();

  const tr = (a, b, c) => ({ kaa: a, uz: b, ru: c }[lang] || a);

  function getHostLabel() {
    return tr("Kóshpeli KAAQural páneli", "Ko‘chma KAAQural paneli", "Перемещаемая панель KAAQural");
  }

  function clampPaneToViewport() {
    if (!pane || !hasCustomPos || pane.style.display === "none") return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = pane.getBoundingClientRect();
    const w = rect.width || Math.min(740, vw - 24);
    const maxLeft = Math.max(8, vw - w - 8);
    const maxTop = Math.max(8, vh - 56);
    const left = Math.min(Math.max(8, parseFloat(pane.style.left) || rect.left), maxLeft);
    const top = Math.min(Math.max(8, parseFloat(pane.style.top) || rect.top), maxTop);
    pane.style.left = left + "px";
    pane.style.top = top + "px";
  }

  function syncThemeColors() {
    if (!pane) return;
    const dark = theme === "dark";
    pane.style.background = dark ? "#0f172a" : "#ffffff";
    pane.style.borderColor = dark ? "#334155" : "#94a3b8";
  }

  function ensureHostParent() {
    if (!pane) return;
    const fullscreen = document.fullscreenElement;
    const hostTarget = fullscreen && !pane.contains(fullscreen) ? fullscreen : document.body;
    if (!pane.isConnected) {
      document.body.appendChild(pane);
    }
    if (fullscreen && pane.contains(fullscreen)) return;
    if (pane.parentElement !== hostTarget && hostTarget.tagName !== "IFRAME" && typeof hostTarget.moveBefore === "function") {
      hostTarget.moveBefore(pane, null);
    }
    // A manual popover can share the fullscreen top layer without moving its iframes.
    if (fullscreen && pane.parentElement !== hostTarget && !pane.hidden
        && typeof pane.showPopover === "function") {
      pane.popover = "manual";
      if (!pane.matches(":popover-open")) pane.showPopover();
    } else if (pane.hasAttribute("popover")) {
      pane.hidePopover();
      pane.removeAttribute("popover");
    }
    clampPaneToViewport();
  }

  function fillSelect() {
    if (!selectEl) return;
    const prev = selectEl.value;
    selectEl.replaceChildren();
    const first = document.createElement("option");
    first.value = "";
    first.textContent = tr("Barlıq qurallar (KAAQural)", "Barcha vositalar (KAAQural)", "Все инструменты (KAAQural)");
    selectEl.append(first);
    (window.KAA_TOOLS || [])
      .filter((t) => t.status === "active")
      .forEach((t) => {
        const o = document.createElement("option");
        o.value = t.id;
        o.textContent = `${t.name} — ${(t.title && (t.title[lang] || t.title.kaa)) || t.id}`;
        selectEl.append(o);
      });
    selectEl.value = prev || activeToolId || "";
    if (pane) pane.setAttribute("aria-label", getHostLabel());
    if (barEl) barEl.title = getHostLabel();
    selectEl.setAttribute("aria-label", getHostLabel());
    if (minBtn) {
      minBtn.setAttribute("aria-label", isMinimized
        ? tr("Ashıw", "Ochish", "Развернуть")
        : tr("Jıynaw", "Yig‘ish", "Свернуть"));
      minBtn.setAttribute("aria-expanded", String(!isMinimized));
    }
    if (closeBtnEl) closeBtnEl.setAttribute("aria-label", tr("Jabıw", "Yopish", "Закрыть"));
  }

  function enableDrag() {
    if (!barEl || !pane) return;
    let dragging = false;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    barEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (e.target && e.target.closest("select, button, input, a, option")) return;
      const rect = pane.getBoundingClientRect();
      hasCustomPos = true;
      pane.style.right = "auto";
      pane.style.bottom = "auto";
      pane.style.left = rect.left + "px";
      pane.style.top = rect.top + "px";
      dragging = true;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      origLeft = rect.left;
      origTop = rect.top;
      barEl.style.cursor = "grabbing";
      if (stageEl) stageEl.style.pointerEvents = "none";
      try { barEl.setPointerCapture(pointerId); } catch (_) {}
      e.preventDefault();
    });

    barEl.addEventListener("pointermove", (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = pane.getBoundingClientRect();
      const maxLeft = Math.max(8, vw - (rect.width || 320) - 8);
      const maxTop = Math.max(8, vh - 56);
      const nextLeft = Math.min(Math.max(8, origLeft + dx), maxLeft);
      const nextTop = Math.min(Math.max(8, origTop + dy), maxTop);
      pane.style.left = nextLeft + "px";
      pane.style.top = nextTop + "px";
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      barEl.style.cursor = "grab";
      if (stageEl) stageEl.style.pointerEvents = "auto";
      try {
        if (pointerId !== null) barEl.releasePointerCapture(pointerId);
      } catch (_) {}
      pointerId = null;
    }

    barEl.addEventListener("pointerup", endDrag);
    barEl.addEventListener("pointercancel", endDrag);
  }

  function mount() {
    if (pane) {
      ensureHostParent();
      return;
    }
    pane = document.createElement("aside");
    pane.id = "kaaquralHostPane";
    pane.setAttribute("role", "dialog");
    pane.setAttribute("aria-label", getHostLabel());
    pane.style.cssText =
      "position:fixed;inset:auto 16px 16px auto;margin:0;z-index:10050;width:min(740px,calc(100vw - 24px));min-width:300px;max-width:calc(100vw - 16px);height:min(660px,84vh);max-height:calc(100vh - 16px);border:1px solid #94a3b8;border-radius:16px;box-shadow:0 16px 48px rgba(15,23,42,0.35);overflow:hidden;display:none;flex-direction:column;resize:both;";

    barEl = document.createElement("div");
    barEl.id = "kaaquralHostBar";
    barEl.title = getHostLabel();
    barEl.style.cssText =
      "display:flex;gap:8px;padding:10px 12px;background:#0f172a;color:#ffffff;align-items:center;cursor:grab;user-select:none;touch-action:none;";

    const grip = document.createElement("span");
    grip.textContent = "⋮⋮";
    grip.setAttribute("aria-hidden", "true");
    grip.style.cssText = "color:#94a3b8;font-weight:700;letter-spacing:-1px;padding-right:2px;";
    barEl.append(grip);

    const title = document.createElement("strong");
    title.innerHTML =
      '<span style="color:#60a5fa">K</span><span style="color:#2dd4bf">A</span><span style="color:#fbbf24">A</span>Qural';
    barEl.append(title);

    selectEl = document.createElement("select");
    selectEl.style.cssText =
      "flex:1;min-width:0;padding:6px 10px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#f8fafc;font:inherit;cursor:pointer;";
    barEl.append(selectEl);

    minBtn = document.createElement("button");
    minBtn.type = "button";
    minBtn.textContent = "—";
    minBtn.style.cssText =
      "padding:4px 10px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#fff;cursor:pointer;";
    minBtn.onclick = () => {
      if (!stageEl) return;
      if (!isMinimized) {
        savedHeight = pane.style.height || "min(660px,84vh)";
        isMinimized = true;
        stageEl.style.display = "none";
        pane.style.height = "auto";
        pane.style.resize = "none";
      } else {
        isMinimized = false;
        stageEl.style.display = "block";
        pane.style.height = savedHeight;
        pane.style.resize = "both";
      }
      fillSelect();
      syncFrameActivity();
      clampPaneToViewport();
    };
    barEl.append(minBtn);

    closeBtnEl = document.createElement("button");
    closeBtnEl.type = "button";
    closeBtnEl.textContent = "✕";
    closeBtnEl.setAttribute("aria-label", tr("Jabıw", "Yopish", "Закрыть"));
    closeBtnEl.style.cssText =
      "padding:4px 10px;border-radius:8px;border:1px solid #334155;background:#dc2626;color:#fff;cursor:pointer;";
    closeBtnEl.onclick = close;
    barEl.append(closeBtnEl);

    stageEl = document.createElement("div");
    stageEl.style.cssText = "position:relative;flex:1;width:100%;height:100%;overflow:hidden;";

    pane.append(barEl, stageEl);
    syncThemeColors();
    ensureHostParent();
    fillSelect();
    enableDrag();

    selectEl.onchange = () => open(selectEl.value);

    document.addEventListener("fullscreenchange", ensureHostParent);
    window.addEventListener("resize", clampPaneToViewport);
  }

  function getOrCreateFrame(toolKey, toolObj) {
    if (iframePool.has(toolKey)) {
      return iframePool.get(toolKey);
    }
    const frame = document.createElement("iframe");
    frame.title = (toolObj && toolObj.name) || "KAAQural";
    frame.style.cssText = "width:100%;height:100%;border:0;display:none;";
    frame.allow = "fullscreen; microphone";
    frame.allowFullscreen = true;
    const url = new URL((toolObj && toolObj.file) || "index.html", base);
    url.searchParams.set("lang", lang);
    url.searchParams.set("theme", theme);
    if (toolObj?.initialMode) url.searchParams.set("mode", toolObj.initialMode);
    frame.src = url.href;
    frame.addEventListener("load", () => {
      postStateToFrame(frame);
      syncFrameActivity();
    });
    stageEl.appendChild(frame);
    iframePool.set(toolKey, frame);
    return frame;
  }

  function open(id = "") {
    mount();
    pane.hidden = false;
    pane.style.display = "flex";
    isMinimized = false;
    if (stageEl) stageEl.style.display = "block";
    pane.style.height = savedHeight || "min(660px,84vh)";
    pane.style.resize = "both";
    ensureHostParent();

    const t = (window.KAA_TOOLS || []).find((item) => item.id === id && item.status === "active") || null;
    const key = t ? t.id : "__index__";
    activeToolId = t ? t.id : "";
    if (selectEl) selectEl.value = activeToolId;

    const targetFrame = getOrCreateFrame(key, t);
    iframePool.forEach((frm, k) => {
      frm.style.display = k === key ? "block" : "none";
    });
    postStateToFrame(targetFrame);
    syncFrameActivity();
    return true;
  }

  function close() {
    if (!pane) return;
    pane.hidden = true;
    pane.style.display = "none";
    syncFrameActivity();
    ensureHostParent();
  }

  function syncFrameActivity() {
    const activeKey = activeToolId || "__index__";
    const active = !pane.hidden && !isMinimized;
    for (const key of ["QR-005", "QR-041", "QR-042", "QR-043", "QR-047", "QR-048", "__index__"]) {
      const frame = iframePool.get(key);
      frame?.contentWindow?.postMessage({ type: "KAAQURAL_ACTIVE", active: active && key === activeKey }, targetOrigin());
    }
  }

  function targetOrigin() {
    return window.location.protocol === "file:" || window.location.origin === "null" ? "*" : window.location.origin;
  }

  function postStateToFrame(frame) {
    if (!frame || !frame.contentWindow) return;
    try {
      frame.contentWindow.postMessage({ type: "KAAQURAL_THEME", theme }, targetOrigin());
      frame.contentWindow.postMessage({ type: "KAAQURAL_SET_LANG", lang }, targetOrigin());
    } catch (_) {}
  }

  function configure(opts = {}) {
    if (["kaa", "uz", "ru"].includes(opts.lang)) lang = opts.lang;
    if (["light", "dark"].includes(opts.theme)) theme = opts.theme;
    syncThemeColors();
    fillSelect();
    iframePool.forEach((frm) => postStateToFrame(frm));
  }

  window.KAAQuralHost = {
    open,
    close,
    configure,
    tools: () => window.KAA_TOOLS || []
  };
})();
