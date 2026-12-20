/**
 * MathKAA — Antigravity-style Ambient Falling Snow Effect
 * Subtle, non-intrusive, GPU-friendly canvas snow with parallax depth,
 * gentle cursor float/repel, Light/Dark adaptation, and 1-click toggle.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "vm_snow";
  const LABELS = {
    kaa: { on: "Qar effekti: Qosıwlı (Óshiriw)", off: "Qar effekti: Óshirilgen (Qosıw)" },
    uz: { on: "Qor effekti: Yoqilgan (O‘chirish)", off: "Qor effekti: O‘chirilgan (Yoqish)" },
    ru: { on: "Эффект снега: Вкл (Выключить)", off: "Эффект снега: Выкл (Включить)" }
  };

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let enabled = false;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let flakes = [];
  let lastTime = 0;
  let pointer = { x: -9999, y: -9999, active: false };

  function safeGetStorage(key) {
    try { return window.localStorage.getItem(key); } catch (_e) { return null; }
  }

  function safeSetStorage(key, val) {
    try { window.localStorage.setItem(key, val); } catch (_e) { /* storage denied */ }
  }

  function prefersReducedMotion() {
    try { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch (_e) { return false; }
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function currentLang() {
    const lang = (document.documentElement.lang || "kaa").toLowerCase();
    return LABELS[lang] ? lang : "kaa";
  }

  function targetFlakeCount() {
    const w = window.innerWidth || 1280;
    if (w < 520) return 38;
    if (w < 1024) return 62;
    if (w < 1600) return 88;
    return 112;
  }

  function createFlake(randomY) {
    const layer = Math.random(); // 0 = far, 1 = near
    const radius = 1.1 + layer * 2.9;
    const speedY = 18 + layer * 42 + Math.random() * 14;
    const driftAmp = 8 + layer * 20;
    const driftFreq = 0.35 + Math.random() * 0.75;
    return {
      x: Math.random() * (width || window.innerWidth || 1280),
      y: randomY ? Math.random() * (height || window.innerHeight || 800) : -radius * 3 - Math.random() * 40,
      vx: 0,
      vy: 0,
      r: radius,
      layer,
      speedY,
      driftAmp,
      driftFreq,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.28 + layer * 0.56,
      crystal: layer > 0.84 && radius > 3.1,
      rot: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.9
    };
  }

  function ensureCanvas() {
    if (canvas && canvas.isConnected) return canvas;
    canvas = document.getElementById("mkSnowCanvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "mkSnowCanvas";
      canvas.className = "mk-snow-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);
    }
    ctx = canvas.getContext("2d");
    resize();
    return canvas;
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth || 1280;
    height = window.innerHeight || 800;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const desired = targetFlakeCount();
    while (flakes.length < desired) flakes.push(createFlake(true));
    if (flakes.length > desired) flakes.length = desired;
  }

  function drawCrystal(x, y, r, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.85;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-r * 1.35, 0);
      ctx.lineTo(r * 1.35, 0);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
  }

  function tick(now) {
    if (!enabled || document.hidden || !ctx) {
      rafId = null;
      return;
    }
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
    lastTime = now;
    const t = now * 0.001;

    ctx.clearRect(0, 0, width, height);
    const dark = isDarkTheme();

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      const wind = Math.sin(t * f.driftFreq + f.phase) * f.driftAmp;

      // Subtle Antigravity-style cursor buoyancy / repel
      if (pointer.active) {
        const dx = f.x - pointer.x;
        const dy = f.y - pointer.y;
        const distSq = dx * dx + dy * dy;
        const repelR = 115;
        if (distSq > 1 && distSq < repelR * repelR) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / repelR) * 140 * (0.4 + f.layer * 0.6);
          f.vx += (dx / dist) * force * dt;
          f.vy += ((dy / dist) * force - 28) * dt;
        }
      }

      // Gentle damping on interactive velocity
      f.vx *= Math.pow(0.08, dt);
      f.vy *= Math.pow(0.08, dt);

      f.x += (wind + f.vx) * dt;
      f.y += (f.speedY + f.vy) * dt;
      f.rot += f.rotSpeed * dt;

      if (f.y > height + f.r * 3) {
        flakes[i] = createFlake(false);
        continue;
      }
      if (f.x < -f.r * 4) f.x = width + f.r * 3;
      else if (f.x > width + f.r * 4) f.x = -f.r * 3;

      const alpha = dark ? f.alpha : Math.min(f.alpha * 0.92, 0.78);
      if (f.crystal) {
        const stroke = dark
          ? `rgba(226, 242, 255, ${alpha.toFixed(3)})`
          : `rgba(59, 130, 246, ${(alpha * 0.62).toFixed(3)})`;
        drawCrystal(f.x, f.y, f.r, f.rot, stroke);
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (dark) {
          ctx.fillStyle = `rgba(232, 244, 255, ${alpha.toFixed(3)})`;
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(96, 165, 250, ${(alpha * 0.55).toFixed(3)})`;
          ctx.fill();
          if (f.r > 2) {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r * 0.52, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(3)})`;
            ctx.fill();
          }
        }
      }
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function updateButton() {
    const btn = document.getElementById("btnToggleSnow");
    if (!btn) return;
    const text = LABELS[currentLang()][enabled ? "on" : "off"];
    btn.setAttribute("aria-pressed", String(enabled));
    btn.setAttribute("aria-label", text);
    btn.setAttribute("data-tooltip", text);
    btn.classList.toggle("is-active", enabled);
  }

  function startLoop() {
    if (!enabled || document.hidden || rafId !== null) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function enable(persist) {
    ensureCanvas();
    enabled = true;
    canvas.hidden = false;
    if (persist) safeSetStorage(STORAGE_KEY, "on");
    updateButton();
    startLoop();
  }

  function disable(persist) {
    enabled = false;
    stopLoop();
    if (ctx && canvas) {
      ctx.clearRect(0, 0, width, height);
      canvas.hidden = true;
    }
    if (persist) safeSetStorage(STORAGE_KEY, "off");
    updateButton();
  }

  function toggle() {
    if (enabled) disable(true);
    else enable(true);
  }

  function init() {
    const btn = document.getElementById("btnToggleSnow");
    if (btn) btn.addEventListener("click", toggle);

    window.addEventListener("resize", () => { if (canvas) resize(); }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopLoop();
      else if (enabled) startLoop();
    });
    window.addEventListener("pointermove", (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener("pointerleave", () => { pointer.active = false; }, { passive: true });

    const observer = new MutationObserver(updateButton);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "data-theme"] });

    const saved = safeGetStorage(STORAGE_KEY);
    const shouldStart = saved === "on" || (saved !== "off" && !prefersReducedMotion());
    if (shouldStart) enable(false);
    else updateButton();
  }

  window.MathKAASnow = { enable: () => enable(true), disable: () => disable(true), toggle, isEnabled: () => enabled };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
