/**
 * MathKAA KAAOray — Math Explorer Module (ORAY-001)
 * Reuses verified active KAALab and KAAQural registry models with live SVG,
 * Canvas, and 3D simulations, daily featured model selection, 20-second
 * auto-carousel with strict pause rules, lazy initialization, cleanup, and
 * linear-function (y = kx + b) fallback.
 */
(function () {
  "use strict";

  const CAROUSEL_MS = 20000;
  const LINEAR_FALLBACK_ID = "ORAY-LINEAR-FALLBACK";

  function fmtNum(n, digits = 2) {
    const num = Number(n);
    if (!Number.isFinite(num)) return "0";
    if (Math.abs(num) < 1e-9) return "0";
    return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(digits)));
  }

  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function getLocalDaySeed(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const key = `${y}-${m}-${d}`;
    let hash = 2166136261;
    for (let i = 0; i < key.length; i++) {
      hash ^= key.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return { key, hash: hash >>> 0 };
  }

  function prefersReducedMotion() {
    return typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function themeColors() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      dark,
      bg: dark ? "#0b1220" : "#f4f7fb",
      grid: dark ? "rgba(148,163,184,0.16)" : "rgba(15,23,42,0.10)",
      axis: dark ? "rgba(226,232,240,0.48)" : "rgba(15,23,42,0.42)",
      text: dark ? "#e2e8f0" : "#1e293b",
      muted: dark ? "#94a3b8" : "#64748b",
      blue: dark ? "#60a5fa" : "#2563eb",
      teal: dark ? "#2dd4bf" : "#0d9488",
      amber: dark ? "#fbbf24" : "#d97706",
      green: dark ? "#4ade80" : "#16a34a",
      violet: dark ? "#a78bfa" : "#7c3aed"
    };
  }

  function setupHiDpiCanvas(canvas, cssW = 360, cssH = 178) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || cssW));
    const h = Math.max(140, Math.round(rect.height || cssH));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  /* =========================================================================
     Verified Model Simulation Factories (Lazy-instantiated per model)
     ========================================================================= */

  function createLinearModel(meta) {
    return {
      meta,
      kind: "svg",
      defaults: { p1: 1, p2: 0 },
      sliders: [
        { key: "p1", label: "k", min: -2, max: 2, step: 0.25 },
        { key: "p2", label: "b", min: -3, max: 3, step: 0.5 }
      ],
      animate(t, state) {
        state.p1 = Number((2 * Math.sin(t / 1600)).toFixed(2));
      },
      render({ svg, state }) {
        const k = Number(state.p1);
        const b = Number(state.p2);
        let eqStr = "";
        if (Math.abs(k) < 1e-9) {
          eqStr = `y = ${fmtNum(b)}`;
        } else {
          const kPart = k === 1 ? "x" : k === -1 ? "-x" : `${fmtNum(k)}x`;
          if (Math.abs(b) < 1e-9) eqStr = `y = ${kPart}`;
          else eqStr = `y = ${kPart} ${b > 0 ? "+" : "−"} ${fmtNum(Math.abs(b))}`;
        }

        const cx = 180;
        const cy = 90;
        const scale = 20;
        const xMin = -8;
        const xMax = 8;

        let grid = "";
        for (let gx = -8; gx <= 8; gx++) {
          const px = cx + gx * scale;
          grid += `<line x1="${px}" y1="6" x2="${px}" y2="174" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>`;
        }
        for (let gy = -4; gy <= 4; gy++) {
          const py = cy - gy * scale;
          grid += `<line x1="12" y1="${py}" x2="348" y2="${py}" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>`;
        }

        const x1Px = cx + xMin * scale;
        const y1Px = cy - (k * xMin + b) * scale;
        const x2Px = cx + xMax * scale;
        const y2Px = cy - (k * xMax + b) * scale;
        const oyPy = cy - b * scale;

        let oxMarker = "";
        let oxText = "OX: ∅";
        if (Math.abs(k) >= 1e-6) {
          const xZero = -b / k;
          const oxPx = cx + xZero * scale;
          oxText = `OX: (${fmtNum(xZero)}; 0)`;
          if (oxPx >= 12 && oxPx <= 348) {
            oxMarker = `<circle cx="${oxPx}" cy="${cy}" r="4.8" fill="#16A34A" stroke="#ffffff" stroke-width="1.6"/>`;
          }
        } else if (Math.abs(b) < 1e-6) {
          oxText = "OX: ∀x ∈ ℝ";
        }

        svg.innerHTML = `
          <defs><clipPath id="mkGraphClip"><rect x="12" y="6" width="336" height="168" rx="6"/></clipPath></defs>
          ${grid}
          <line x1="12" y1="${cy}" x2="348" y2="${cy}" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
          <line x1="${cx}" y1="6" x2="${cx}" y2="174" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
          <g clip-path="url(#mkGraphClip)">
            <line x1="${x1Px}" y1="${y1Px}" x2="${x2Px}" y2="${y2Px}" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/>
            ${oxMarker}
            <circle cx="${cx}" cy="${oyPy}" r="5.2" fill="#F59E0B" stroke="#ffffff" stroke-width="1.6"/>
          </g>
          <text x="336" y="${cy - 6}" fill="currentColor" fill-opacity="0.7" font-size="11" font-weight="700">x</text>
          <text x="${cx + 7}" y="18" fill="currentColor" fill-opacity="0.7" font-size="11" font-weight="700">y</text>
        `;

        return {
          formula: eqStr,
          readout: `OY: (0; ${fmtNum(b)}) • ${oxText}`
        };
      }
    };
  }

  function createPythagorasModel(meta) {
    return {
      meta,
      kind: "svg",
      defaults: { p1: 3, p2: 4 },
      sliders: [
        { key: "p1", label: "a", min: 2, max: 6, step: 0.5 },
        { key: "p2", label: "b", min: 2, max: 6, step: 0.5 }
      ],
      animate(t, state) {
        state.p1 = Number((3.8 + 1.4 * Math.sin(t / 1500)).toFixed(1));
      },
      render({ svg, state }) {
        const a = Number(state.p1);
        const b = Number(state.p2);
        const c = Math.hypot(a, b);
        const sc = 11.5;
        const ox = 152;
        const oy = 122;
        const ax = ox;
        const ay = oy - a * sc;
        const bx = ox + b * sc;
        const by = oy;

        // Hypotenuse vector from A(ax, ay) to B(bx, by): dx = b*sc, dy = a*sc
        // Outward normal for square on hypotenuse: (a*sc, -b*sc)
        const nx = a * sc;
        const ny = -b * sc;
        const c1x = ax + nx;
        const c1y = ay + ny;
        const c2x = bx + nx;
        const c2y = by + ny;

        const sqA = `M${ox},${oy} L${ax},${ay} L${ax - a * sc},${ay} L${ox - a * sc},${oy} Z`;
        const sqB = `M${ox},${oy} L${bx},${by} L${bx},${by + b * sc} L${ox},${oy + b * sc} Z`;
        const sqC = `M${ax},${ay} L${bx},${by} L${c2x},${c2y} L${c1x},${c1y} Z`;

        svg.innerHTML = `
          <defs><clipPath id="mkPythClip"><rect x="6" y="4" width="348" height="172" rx="6"/></clipPath></defs>
          <g clip-path="url(#mkPythClip)">
            <path d="${sqA}" fill="#2563EB" fill-opacity="0.18" stroke="#2563EB" stroke-width="1.6"/>
            <path d="${sqB}" fill="#0D9488" fill-opacity="0.18" stroke="#0D9488" stroke-width="1.6"/>
            <path d="${sqC}" fill="#F59E0B" fill-opacity="0.20" stroke="#D97706" stroke-width="1.6"/>
            <polygon points="${ox},${oy} ${ax},${ay} ${bx},${by}" fill="#2563EB" fill-opacity="0.10" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
            <rect x="${ox}" y="${oy - 9}" width="9" height="9" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.3"/>
            <text x="${ox - (a * sc) / 2}" y="${oy - (a * sc) / 2 + 4}" text-anchor="middle" fill="#2563EB" font-size="11" font-weight="800">a²=${fmtNum(a * a)}</text>
            <text x="${ox + (b * sc) / 2}" y="${oy + Math.min(26, (b * sc) / 2 + 4)}" text-anchor="middle" fill="#0D9488" font-size="11" font-weight="800">b²=${fmtNum(b * b)}</text>
            <text x="${(ax + bx + c1x + c2x) / 4}" y="${(ay + by + c1y + c2y) / 4 + 4}" text-anchor="middle" fill="#D97706" font-size="11" font-weight="800">c²=${fmtNum(a * a + b * b)}</text>
          </g>
        `;

        return {
          formula: `a² + b² = c²  (${fmtNum(a)}² + ${fmtNum(b)}² = ${fmtNum(a * a + b * b)})`,
          readout: `c = √${fmtNum(a * a + b * b)} ≈ ${fmtNum(c)}`
        };
      }
    };
  }

  function create3DSolidModel(meta) {
    return {
      meta,
      kind: "canvas",
      defaults: { p1: 4, p2: 32 },
      sliders: [
        { key: "p1", label: "a", min: 2, max: 8, step: 0.5 },
        { key: "p2", label: "θ°", min: 0, max: 360, step: 5 }
      ],
      animate(t, state) {
        state.p2 = Math.round(((t / 35) % 360));
      },
      render({ canvas, svg, state }) {
        const a = Number(state.p1);
        const deg = Number(state.p2);
        const rad = (deg * Math.PI) / 180;
        const pitch = 0.42;

        const { ctx, w, h } = setupHiDpiCanvas(canvas);
        const col = themeColors();
        ctx.clearRect(0, 0, w, h);

        const s = 26 + a * 4.8;
        const verts = [
          [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
          [-1, -1, 1],  [1, -1, 1],  [1, 1, 1],  [-1, 1, 1]
        ].map(([x, y, z]) => {
          const rx = x * Math.cos(rad) - z * Math.sin(rad);
          const rz = x * Math.sin(rad) + z * Math.cos(rad);
          const ry = y * Math.cos(pitch) - rz * Math.sin(pitch);
          const rz2 = y * Math.sin(pitch) + rz * Math.cos(pitch);
          const persp = 4.2 / (4.2 - rz2 * 0.55);
          return {
            x: w * 0.5 + rx * s * persp,
            y: h * 0.52 + ry * s * persp,
            z: rz2
          };
        });

        const faces = [
          { idx: [0, 1, 2, 3], fill: "rgba(37,99,235,0.16)" },
          { idx: [4, 5, 6, 7], fill: "rgba(13,148,136,0.20)" },
          { idx: [0, 1, 5, 4], fill: "rgba(245,158,11,0.18)" },
          { idx: [2, 3, 7, 6], fill: "rgba(37,99,235,0.12)" },
          { idx: [0, 3, 7, 4], fill: "rgba(13,148,136,0.14)" },
          { idx: [1, 2, 6, 5], fill: "rgba(245,158,11,0.14)" }
        ].map((f) => ({
          ...f,
          depth: f.idx.reduce((acc, i) => acc + verts[i].z, 0) / 4
        })).sort((f1, f2) => f1.depth - f2.depth);

        // Floor shadow
        ctx.save();
        ctx.fillStyle = col.dark ? "rgba(0,0,0,0.34)" : "rgba(15,23,42,0.08)";
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.87, s * 1.1, s * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        faces.forEach((f) => {
          ctx.beginPath();
          f.idx.forEach((vi, k) => {
            const p = verts[vi];
            if (k === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.closePath();
          ctx.fillStyle = f.fill;
          ctx.fill();
          ctx.strokeStyle = col.blue;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        });

        // Subtle vertex dots
        verts.forEach((v) => {
          ctx.beginPath();
          ctx.arc(v.x, v.y, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = col.teal;
          ctx.fill();
        });

        ctx.fillStyle = col.muted;
        ctx.font = "700 11px Inter, system-ui, sans-serif";
        ctx.fillText(`3D • a = ${fmtNum(a)}`, 12, 18);

        if (svg && !svg.firstChild) {
          svg.innerHTML = `<rect x="0" y="0" width="360" height="180" fill="none"/>`;
        }

        return {
          formula: `V = a³ = ${fmtNum(a * a * a)}`,
          readout: `S = 6a² = ${fmtNum(6 * a * a)} • d = a√3 ≈ ${fmtNum(a * Math.sqrt(3))}`
        };
      }
    };
  }

  function createTriangleAnglesModel(meta) {
    return {
      meta,
      kind: "svg",
      defaults: { p1: 55, p2: 65 },
      sliders: [
        { key: "p1", label: "α°", min: 25, max: 120, step: 5 },
        { key: "p2", label: "β°", min: 25, max: 120, step: 5 }
      ],
      animate(t, state) {
        state.p1 = Math.round(60 + 25 * Math.sin(t / 1500));
        state.p2 = Math.round(60 + 20 * Math.cos(t / 1800));
      },
      render({ svg, state }) {
        let alpha = Math.round(Number(state.p1));
        let beta = Math.round(Number(state.p2));
        if (alpha + beta > 160) {
          beta = Math.max(20, 160 - alpha);
          state.p2 = beta;
        }
        const gamma = 180 - alpha - beta;

        const A = { x: 64, y: 150 };
        const B = { x: 296, y: 150 };
        const radA = (alpha * Math.PI) / 180;
        const radB = (beta * Math.PI) / 180;
        const base = B.x - A.x;
        const tA = Math.tan(radA);
        const tB = Math.tan(radB);
        let dx = (base * tB) / (tA + tB);
        let h = dx * tA;
        if (h > 122) {
          const factor = 122 / h;
          h = 122;
          dx = dx * factor + (base * (1 - factor)) / 2;
        }
        const C = { x: A.x + dx, y: A.y - h };

        svg.innerHTML = `
          <line x1="28" y1="${C.y}" x2="332" y2="${C.y}" stroke="#94A3B8" stroke-dasharray="4 4" stroke-width="1.2"/>
          <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x.toFixed(1)},${C.y.toFixed(1)}" fill="#0D9488" fill-opacity="0.14" stroke="#2563EB" stroke-width="2.6" stroke-linejoin="round"/>
          <circle cx="${A.x}" cy="${A.y}" r="4.5" fill="#2563EB"/>
          <circle cx="${B.x}" cy="${B.y}" r="4.5" fill="#0D9488"/>
          <circle cx="${C.x.toFixed(1)}" cy="${C.y.toFixed(1)}" r="4.5" fill="#F59E0B"/>
          <text x="${A.x + 14}" y="${A.y - 8}" fill="#2563EB" font-size="11.5" font-weight="800">α=${alpha}°</text>
          <text x="${B.x - 52}" y="${B.y - 8}" fill="#0D9488" font-size="11.5" font-weight="800">β=${beta}°</text>
          <text x="${Math.min(285, Math.max(75, C.x))}" y="${Math.max(20, C.y - 8)}" text-anchor="middle" fill="#D97706" font-size="11.5" font-weight="800">γ=${gamma}°</text>
        `;

        return {
          formula: `α + β + γ = ${alpha}° + ${beta}° + ${gamma}° = 180°`,
          readout: `α = ${alpha}° • β = ${beta}° • γ = ${gamma}°`
        };
      }
    };
  }

  function createFractionsModel(meta) {
    return {
      meta,
      kind: "canvas",
      defaults: { p1: 3, p2: 8 },
      sliders: [
        { key: "p1", label: "p", min: 0, max: 12, step: 1 },
        { key: "p2", label: "q", min: 1, max: 12, step: 1 }
      ],
      animate(t, state) {
        const q = Math.max(2, Math.round(state.p2));
        state.p1 = Math.floor((t / 900) % (q + 1));
      },
      render({ canvas, svg, state }) {
        const q = Math.max(1, Math.round(Number(state.p2)));
        let p = Math.max(0, Math.round(Number(state.p1)));
        if (p > q) {
          p = q;
          state.p1 = p;
        }
        const g = gcd(p, q);
        const sp = p / g;
        const sq = q / g;
        const pct = (p / q) * 100;

        const { ctx, w, h } = setupHiDpiCanvas(canvas);
        const col = themeColors();
        ctx.clearRect(0, 0, w, h);

        // Pie diagram on left
        const cx = w * 0.30;
        const cy = h * 0.50;
        const r = Math.min(w * 0.21, h * 0.38);
        for (let i = 0; i < q; i++) {
          const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / q;
          const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / q;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, r, a0, a1);
          ctx.closePath();
          ctx.fillStyle = i < p ? col.blue : (col.dark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.06)");
          ctx.fill();
          ctx.strokeStyle = col.bg;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Bar diagram on right
        const bx = w * 0.56;
        const bw = w * 0.38;
        const by = h * 0.36;
        const bh = 28;
        const segW = bw / q;
        for (let i = 0; i < q; i++) {
          ctx.fillStyle = i < p ? col.teal : (col.dark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.06)");
          ctx.fillRect(bx + i * segW + 1, by, Math.max(2, segW - 2), bh);
        }
        ctx.strokeStyle = col.axis;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(bx, by, bw, bh);

        ctx.fillStyle = col.text;
        ctx.font = "800 15px Inter, system-ui, sans-serif";
        ctx.fillText(`${p}/${q} = ${fmtNum(p / q, 3)}`, bx, by + bh + 28);
        ctx.fillStyle = col.amber;
        ctx.font = "700 12px Inter, system-ui, sans-serif";
        ctx.fillText(`${fmtNum(pct, 1)}%`, bx, by + bh + 48);

        if (svg && !svg.firstChild) {
          svg.innerHTML = `<rect x="0" y="0" width="360" height="180" fill="none"/>`;
        }

        return {
          formula: g > 1 && p > 0 ? `${p}/${q} = ${sp}/${sq}` : `${p}/${q}`,
          readout: `${fmtNum(p / q, 3)} • ${fmtNum(pct, 1)}%`
        };
      }
    };
  }

  function createSquareIdentityModel(meta) {
    return {
      meta,
      kind: "svg",
      defaults: { p1: 4, p2: 2 },
      sliders: [
        { key: "p1", label: "a", min: 1, max: 6, step: 0.5 },
        { key: "p2", label: "b", min: 1, max: 5, step: 0.5 }
      ],
      animate(t, state) {
        state.p1 = Number((3.5 + 1.5 * Math.sin(t / 1500)).toFixed(1));
      },
      render({ svg, state }) {
        const a = Number(state.p1);
        const b = Number(state.p2);
        const total = a + b;
        const size = 144;
        const aw = (a / total) * size;
        const bw = size - aw;
        const sx = 108;
        const sy = 18;

        svg.innerHTML = `
          <rect x="${sx}" y="${sy}" width="${aw}" height="${aw}" fill="#2563EB" fill-opacity="0.22" stroke="#2563EB" stroke-width="1.8"/>
          <rect x="${sx + aw}" y="${sy}" width="${bw}" height="${aw}" fill="#0D9488" fill-opacity="0.22" stroke="#0D9488" stroke-width="1.8"/>
          <rect x="${sx}" y="${sy + aw}" width="${aw}" height="${bw}" fill="#0D9488" fill-opacity="0.22" stroke="#0D9488" stroke-width="1.8"/>
          <rect x="${sx + aw}" y="${sy + aw}" width="${bw}" height="${bw}" fill="#F59E0B" fill-opacity="0.28" stroke="#D97706" stroke-width="1.8"/>
          <text x="${sx + aw / 2}" y="${sy + aw / 2 + 4}" text-anchor="middle" fill="#2563EB" font-size="11.5" font-weight="800">a²=${fmtNum(a * a)}</text>
          <text x="${sx + aw + bw / 2}" y="${sy + aw / 2 + 4}" text-anchor="middle" fill="#0D9488" font-size="10.5" font-weight="800">ab=${fmtNum(a * b)}</text>
          <text x="${sx + aw / 2}" y="${sy + aw + bw / 2 + 4}" text-anchor="middle" fill="#0D9488" font-size="10.5" font-weight="800">ab</text>
          <text x="${sx + aw + bw / 2}" y="${sy + aw + bw / 2 + 4}" text-anchor="middle" fill="#D97706" font-size="10.5" font-weight="800">b²=${fmtNum(b * b)}</text>
          <text x="${sx + aw / 2}" y="${sy - 5}" text-anchor="middle" fill="currentColor" font-size="10.5" font-weight="700">a=${fmtNum(a)}</text>
          <text x="${sx + aw + bw / 2}" y="${sy - 5}" text-anchor="middle" fill="currentColor" font-size="10.5" font-weight="700">b=${fmtNum(b)}</text>
        `;

        return {
          formula: `(a + b)² = a² + 2ab + b²`,
          readout: `(${fmtNum(a)}+${fmtNum(b)})² = ${fmtNum(a * a)} + ${fmtNum(2 * a * b)} + ${fmtNum(b * b)} = ${fmtNum(total * total)}`
        };
      }
    };
  }

  function createVectorModel(meta) {
    return {
      meta,
      kind: "canvas",
      defaults: { p1: 3, p2: 2 },
      sliders: [
        { key: "p1", label: "uₓ", min: -4, max: 4, step: 0.5 },
        { key: "p2", label: "vᵧ", min: -3, max: 3.5, step: 0.5 }
      ],
      animate(t, state) {
        state.p1 = Number((3 * Math.cos(t / 1500)).toFixed(1));
        state.p2 = Number((2.5 * Math.sin(t / 1500)).toFixed(1));
      },
      render({ canvas, svg, state }) {
        const ux = Number(state.p1);
        const uy = 1.5;
        const vx = 1.5;
        const vy = Number(state.p2);
        const rx = ux + vx;
        const ry = uy + vy;

        const { ctx, w, h } = setupHiDpiCanvas(canvas);
        const col = themeColors();
        ctx.clearRect(0, 0, w, h);

        const cx = w * 0.45;
        const cy = h * 0.58;
        const sc = Math.min(w / 14, h / 8);

        // Grid
        ctx.strokeStyle = col.grid;
        ctx.lineWidth = 1;
        for (let x = -6; x <= 7; x++) {
          ctx.beginPath();
          ctx.moveTo(cx + x * sc, 6);
          ctx.lineTo(cx + x * sc, h - 6);
          ctx.stroke();
        }
        for (let y = -4; y <= 5; y++) {
          ctx.beginPath();
          ctx.moveTo(8, cy - y * sc);
          ctx.lineTo(w - 8, cy - y * sc);
          ctx.stroke();
        }
        ctx.strokeStyle = col.axis;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(8, cy);
        ctx.lineTo(w - 8, cy);
        ctx.moveTo(cx, 6);
        ctx.lineTo(cx, h - 6);
        ctx.stroke();

        const toP = (x, y) => [cx + x * sc, cy - y * sc];
        const drawArrow = (x0, y0, x1, y1, color, width = 2.4, dashed = false) => {
          const [px0, py0] = toP(x0, y0);
          const [px1, py1] = toP(x1, y1);
          ctx.save();
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = width;
          if (dashed) ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(px0, py0);
          ctx.lineTo(px1, py1);
          ctx.stroke();
          if (!dashed) {
            const ang = Math.atan2(py1 - py0, px1 - px0);
            ctx.beginPath();
            ctx.moveTo(px1, py1);
            ctx.lineTo(px1 - 8 * Math.cos(ang - 0.42), py1 - 8 * Math.sin(ang - 0.42));
            ctx.lineTo(px1 - 8 * Math.cos(ang + 0.42), py1 - 8 * Math.sin(ang + 0.42));
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        };

        drawArrow(ux, uy, rx, ry, col.muted, 1.3, true);
        drawArrow(vx, vy, rx, ry, col.muted, 1.3, true);
        drawArrow(0, 0, ux, uy, col.blue, 2.5);
        drawArrow(0, 0, vx, vy, col.teal, 2.5);
        drawArrow(0, 0, rx, ry, col.amber, 3);

        if (svg && !svg.firstChild) {
          svg.innerHTML = `<rect x="0" y="0" width="360" height="180" fill="none"/>`;
        }

        return {
          formula: `u + v = (${fmtNum(rx)}; ${fmtNum(ry)})`,
          readout: `|u + v| = ${fmtNum(Math.hypot(rx, ry))}`
        };
      }
    };
  }

  function createOrnamentModel(meta) {
    return {
      meta,
      kind: "svg",
      defaults: { p1: 8, p2: 24 },
      sliders: [
        { key: "p1", label: "n", min: 3, max: 16, step: 1 },
        { key: "p2", label: "r", min: 10, max: 42, step: 2 }
      ],
      animate(t, state) {
        state.p2 = Math.round(24 + 14 * Math.sin(t / 1200));
      },
      render({ svg, state }) {
        const n = Math.max(3, Math.round(Number(state.p1)));
        const ry = Number(state.p2);
        let petals = "";
        let axes = "";
        for (let i = 0; i < n; i++) {
          const deg = (i * 360) / n;
          const color = i % 2 === 0 ? "#2563EB" : "#0D9488";
          petals += `<ellipse cx="180" cy="90" rx="68" ry="${ry}" transform="rotate(${deg.toFixed(1)} 180 90)" fill="${color}" fill-opacity="0.06" stroke="${color}" stroke-width="1.8"/>`;
          if (i < Math.min(n, 8)) {
            const rad = (deg * Math.PI) / 180;
            axes += `<line x1="${(180 - 78 * Math.cos(rad)).toFixed(1)}" y1="${(90 - 78 * Math.sin(rad)).toFixed(1)}" x2="${(180 + 78 * Math.cos(rad)).toFixed(1)}" y2="${(90 + 78 * Math.sin(rad)).toFixed(1)}" stroke="#F59E0B" stroke-opacity="0.28" stroke-dasharray="3 3" stroke-width="1"/>`;
          }
        }
        svg.innerHTML = `${axes}${petals}<circle cx="180" cy="90" r="4" fill="#F59E0B"/>`;

        return {
          formula: `φ = 360° / ${n} = ${fmtNum(360 / n, 1)}°`,
          readout: `n = ${n} • r = ${fmtNum(ry)}`
        };
      }
    };
  }

  function createHeronModel(meta) {
    return {
      meta,
      kind: "svg",
      defaults: { p1: 5, p2: 5 },
      sliders: [
        { key: "p1", label: "a", min: 3.5, max: 8, step: 0.5 },
        { key: "p2", label: "b", min: 3.5, max: 8, step: 0.5 }
      ],
      animate(t, state) {
        state.p1 = Number((5.5 + 1.5 * Math.sin(t / 1600)).toFixed(1));
      },
      render({ svg, state }) {
        const c = 6;
        let a = Number(state.p1);
        let b = Number(state.p2);
        // Enforce strict triangle inequality: a + b > c and |a - b| < c
        if (a + b <= c + 0.4) {
          b = Number((c + 0.5 - a).toFixed(1));
          state.p2 = b;
        }
        const p = (a + b + c) / 2;
        const areaSq = Math.max(0, p * (p - a) * (p - b) * (p - c));
        const area = Math.sqrt(areaSq);
        const hUnit = (2 * area) / c;
        const xOff = (b * b + c * c - a * a) / (2 * c);

        const sc = 24;
        const A = { x: 108, y: 152 };
        const B = { x: A.x + c * sc, y: 152 };
        const C = {
          x: Math.min(330, Math.max(30, A.x + xOff * sc)),
          y: Math.max(20, A.y - Math.min(126, hUnit * sc))
        };

        svg.innerHTML = `
          <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x.toFixed(1)},${C.y.toFixed(1)}" fill="#0D9488" fill-opacity="0.18" stroke="#0D9488" stroke-width="2.6" stroke-linejoin="round"/>
          <line x1="${C.x.toFixed(1)}" y1="${C.y.toFixed(1)}" x2="${C.x.toFixed(1)}" y2="${A.y}" stroke="#F59E0B" stroke-dasharray="4 3" stroke-width="1.6"/>
          <text x="${(A.x + B.x) / 2}" y="${A.y + 15}" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">c = ${c}</text>
          <text x="${(A.x + C.x) / 2 - 14}" y="${(A.y + C.y) / 2}" text-anchor="middle" fill="#2563EB" font-size="11" font-weight="700">b = ${fmtNum(b)}</text>
          <text x="${(B.x + C.x) / 2 + 16}" y="${(B.y + C.y) / 2}" text-anchor="middle" fill="#0D9488" font-size="11" font-weight="700">a = ${fmtNum(a)}</text>
        `;

        return {
          formula: `S = √(p(p−a)(p−b)(p−c)) = ${fmtNum(area)}`,
          readout: `p = ${fmtNum(p)} • h = ${fmtNum(hUnit)}`
        };
      }
    };
  }

  function createInversePropModel(meta) {
    return {
      meta,
      kind: "canvas",
      defaults: { p1: 6, p2: 2 },
      sliders: [
        { key: "p1", label: "k", min: 1, max: 10, step: 0.5 },
        { key: "p2", label: "x₀", min: 0.75, max: 5, step: 0.25 }
      ],
      animate(t, state) {
        state.p2 = Number((2.5 + 1.5 * Math.sin(t / 1500)).toFixed(2));
      },
      render({ canvas, svg, state }) {
        const k = Number(state.p1);
        const x0 = Math.max(0.5, Number(state.p2));
        const y0 = k / x0;

        const { ctx, w, h } = setupHiDpiCanvas(canvas);
        const col = themeColors();
        ctx.clearRect(0, 0, w, h);

        const ox = 42;
        const oy = h - 22;
        const sx = (w - 64) / 6;
        const sy = (h - 38) / 6;

        // Grid
        ctx.strokeStyle = col.grid;
        ctx.lineWidth = 1;
        for (let i = 1; i <= 6; i++) {
          ctx.beginPath();
          ctx.moveTo(ox + i * sx, 12);
          ctx.lineTo(ox + i * sx, oy);
          ctx.moveTo(ox, oy - i * sy);
          ctx.lineTo(w - 16, oy - i * sy);
          ctx.stroke();
        }
        ctx.strokeStyle = col.axis;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ox, 10);
        ctx.lineTo(ox, oy);
        ctx.lineTo(w - 14, oy);
        ctx.stroke();

        // Constant area rectangle x0 * y0 = k
        const px = ox + x0 * sx;
        const py = Math.max(12, oy - Math.min(6.2, y0) * sy);
        ctx.fillStyle = "rgba(13,148,136,0.18)";
        ctx.fillRect(ox, py, px - ox, oy - py);
        ctx.strokeStyle = col.teal;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(ox, py, px - ox, oy - py);

        // Hyperbola curve y = k / x
        ctx.beginPath();
        let started = false;
        for (let xv = 0.25; xv <= 6; xv += 0.08) {
          const yv = k / xv;
          if (yv > 6.3) continue;
          const cxp = ox + xv * sx;
          const cyp = oy - yv * sy;
          if (!started) {
            ctx.moveTo(cxp, cyp);
            started = true;
          } else {
            ctx.lineTo(cxp, cyp);
          }
        }
        ctx.strokeStyle = col.blue;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Point marker
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fillStyle = col.amber;
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (svg && !svg.firstChild) {
          svg.innerHTML = `<rect x="0" y="0" width="360" height="180" fill="none"/>`;
        }

        return {
          formula: `y = ${fmtNum(k)} / x`,
          readout: `(${fmtNum(x0)}; ${fmtNum(y0)}) • S = x₀·y₀ = ${fmtNum(k)}`
        };
      }
    };
  }

  /* =========================================================================
     Registry Discovery — Strictly Verified Active Models + Linear Fallback
     ========================================================================= */

  const MODEL_BLUEPRINTS = [
    { source: "lab", id: "LAB-068", mode: "SVG", factory: createPythagorasModel },
    { source: "tool", id: "QR-011", mode: "SVG", factory: createLinearModel },
    { source: "tool", id: "QR-023", mode: "3D", factory: create3DSolidModel },
    { source: "lab", id: "LAB-062", mode: "SVG", factory: createTriangleAnglesModel },
    { source: "lab", id: "LAB-011", mode: "Canvas", factory: createFractionsModel },
    { source: "lab", id: "LAB-027", mode: "SVG", factory: createSquareIdentityModel },
    { source: "tool", id: "QR-022", mode: "Canvas", factory: createVectorModel },
    { source: "tool", id: "QR-047", mode: "SVG", factory: createOrnamentModel },
    { source: "lab", id: "LAB-070", mode: "SVG", factory: createHeronModel },
    { source: "lab", id: "LAB-018", mode: "Canvas", factory: createInversePropModel }
  ];

  function resolveRegistryModels() {
    const activeLabs = new Map();
    if (window.CentralLabRegistry && typeof window.CentralLabRegistry.getActiveLabs === "function") {
      window.CentralLabRegistry.getActiveLabs().forEach((lab) => {
        if (lab && lab.id && lab.status === "active") activeLabs.set(lab.id, lab);
      });
    } else if (window.KAALabCatalog150 && Array.isArray(window.KAALabCatalog150.LABS_150)) {
      window.KAALabCatalog150.LABS_150.forEach((lab) => {
        if (lab && lab.id && lab.status === "active") activeLabs.set(lab.id, lab);
      });
    }

    const activeTools = new Map();
    if (Array.isArray(window.KAA_TOOLS)) {
      window.KAA_TOOLS.forEach((tool) => {
        if (tool && tool.id && tool.status === "active") activeTools.set(tool.id, tool);
      });
    }

    const verified = [];
    for (const bp of MODEL_BLUEPRINTS) {
      if (bp.source === "lab" && activeLabs.has(bp.id)) {
        const rec = activeLabs.get(bp.id);
        verified.push({
          id: rec.id,
          source: "KAALab",
          sourceType: "lab",
          mode: bp.mode,
          title: rec.title || { kaa: rec.id, uz: rec.id, ru: rec.id },
          grades: Array.isArray(rec.gradeLevels) ? rec.gradeLevels : [],
          file: rec.file || null,
          factory: bp.factory
        });
      } else if (bp.source === "tool" && activeTools.has(bp.id)) {
        const rec = activeTools.get(bp.id);
        verified.push({
          id: rec.id,
          source: "KAAQural",
          sourceType: "tool",
          mode: bp.mode,
          name: rec.name || rec.id,
          title: rec.title || { kaa: rec.name || rec.id, uz: rec.name || rec.id, ru: rec.name || rec.id },
          grades: [],
          file: rec.file ? `modules/kaa-qural/${rec.file}` : null,
          factory: bp.factory
        });
      }
    }

    if (!verified.length) {
      verified.push({
        id: LINEAR_FALLBACK_ID,
        source: "KAAOray",
        sourceType: "fallback",
        mode: "SVG",
        title: {
          kaa: "Sızıqlı funkciya grafigi",
          uz: "Chiziqli funksiya grafigi",
          ru: "График линейной функции"
        },
        grades: [7],
        file: null,
        factory: createLinearModel
      });
    }

    return verified;
  }

  /* =========================================================================
     Explorer Controller Instance
     ========================================================================= */

  function createExplorer(options) {
    const models = resolveRegistryModels();
    const { hash: dayHash, key: dayKey } = getLocalDaySeed();
    const dailyIndex = models.length ? dayHash % models.length : 0;

    const instanceCache = new Map();
    const paramStates = new Map();

    let currentIndex = dailyIndex;
    let userPaused = false;
    let animating = false;
    let rafId = 0;
    let animStart = 0;
    let carouselTimer = 0;
    let progressRaf = 0;
    let carouselStart = 0;
    let interactionHold = false;
    let interactionTimer = 0;
    let isFullscreen = false;
    let isActiveTab = true;
    let isHomeVisible = true;
    let lang = options.lang || "kaa";
    let tFn = options.t || ((k) => k);
    let onOpenOriginal = options.onOpenOriginal || (() => {});
    let onToggleFullscreen = options.onToggleFullscreen || (() => {});
    let destroyed = false;

    const dom = options.dom;

    function getInstance(index) {
      const meta = models[index];
      if (!instanceCache.has(meta.id)) {
        const inst = meta.factory(meta);
        instanceCache.set(meta.id, inst);
        paramStates.set(meta.id, { ...inst.defaults });
      }
      return instanceCache.get(meta.id);
    }

    function getParamState(metaId) {
      return paramStates.get(metaId);
    }

    function canAutoRotate() {
      return (
        !destroyed &&
        models.length > 1 &&
        isActiveTab &&
        isHomeVisible &&
        !document.hidden &&
        !userPaused &&
        !isFullscreen &&
        !interactionHold &&
        !animating
      );
    }

    function clearCarouselTimers() {
      if (carouselTimer) {
        clearTimeout(carouselTimer);
        carouselTimer = 0;
      }
      if (progressRaf) {
        cancelAnimationFrame(progressRaf);
        progressRaf = 0;
      }
    }

    function stopModelAnimation() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      animating = false;
      updatePlayButton();
    }

    function scheduleCarousel() {
      clearCarouselTimers();
      if (dom.progressBar) {
        dom.progressBar.style.transform = "scaleX(0)";
      }
      if (!canAutoRotate()) return;
      carouselStart = performance.now();
      carouselTimer = setTimeout(() => {
        if (canAutoRotate()) {
          goTo((currentIndex + 1) % models.length, false);
        }
      }, CAROUSEL_MS);

      if (!prefersReducedMotion() && dom.progressBar) {
        const tick = (now) => {
          if (!carouselTimer || !canAutoRotate()) return;
          const pct = Math.min(1, (now - carouselStart) / CAROUSEL_MS);
          dom.progressBar.style.transform = `scaleX(${pct.toFixed(4)})`;
          progressRaf = requestAnimationFrame(tick);
        };
        progressRaf = requestAnimationFrame(tick);
      }
    }

    function holdForInteraction() {
      interactionHold = true;
      clearCarouselTimers();
      if (interactionTimer) clearTimeout(interactionTimer);
      interactionTimer = setTimeout(() => {
        interactionHold = false;
        scheduleCarousel();
      }, 12000);
    }

    function updatePlayButton() {
      if (!dom.playBtn) return;
      const isPlaying = animating || (!userPaused && canAutoRotate());
      const pauseLabel = tFn("home.oray.pause") || "⏸ Toqtatıw";
      const playLabel = tFn("home.oray.play") || "▶ Oynatıw";
      dom.playBtn.textContent = animating ? pauseLabel : (userPaused ? playLabel : pauseLabel);
      dom.playBtn.setAttribute("aria-pressed", String(animating || !userPaused));
      dom.playBtn.title = isPlaying ? pauseLabel : playLabel;
    }

    function syncSlidersUI(inst, state) {
      const [s1, s2] = inst.sliders;
      if (dom.slider1Label) dom.slider1Label.textContent = s1.label;
      if (dom.slider1Val) dom.slider1Val.textContent = fmtNum(state[s1.key]);
      if (dom.slider1Input) {
        dom.slider1Input.min = String(s1.min);
        dom.slider1Input.max = String(s1.max);
        dom.slider1Input.step = String(s1.step);
        dom.slider1Input.value = String(state[s1.key]);
        dom.slider1Input.setAttribute("aria-label", s1.label);
      }
      if (dom.slider2Label) dom.slider2Label.textContent = s2.label;
      if (dom.slider2Val) dom.slider2Val.textContent = fmtNum(state[s2.key]);
      if (dom.slider2Input) {
        dom.slider2Input.min = String(s2.min);
        dom.slider2Input.max = String(s2.max);
        dom.slider2Input.step = String(s2.step);
        dom.slider2Input.value = String(state[s2.key]);
        dom.slider2Input.setAttribute("aria-label", s2.label);
      }
    }

    function renderCurrentModel() {
      const meta = models[currentIndex];
      const inst = getInstance(currentIndex);
      const state = getParamState(meta.id);

      const useCanvas = inst.kind === "canvas";
      if (dom.canvas) dom.canvas.hidden = !useCanvas;
      if (dom.svg) {
        dom.svg.classList.toggle("is-canvas-mode", useCanvas);
        dom.svg.setAttribute("aria-label", meta.title[lang] || meta.title.kaa || meta.id);
      }

      const result = inst.render({
        svg: dom.svg,
        canvas: dom.canvas,
        state,
        lang
      });

      syncSlidersUI(inst, state);

      if (dom.titleEl) {
        dom.titleEl.textContent = meta.title[lang] || meta.title.kaa || meta.id;
      }
      if (dom.formulaEl) {
        dom.formulaEl.textContent = result.formula;
      }
      if (dom.readoutEl) {
        dom.readoutEl.textContent = result.readout;
      }
      if (dom.sourceBadge) {
        const dailyMark = currentIndex === dailyIndex ? `★ ${tFn("home.oray.dailyBadge") || "Kún modeli"} • ` : "";
        dom.sourceBadge.textContent = `${dailyMark}${meta.source} · ${meta.id} · ${meta.mode}`;
      }
      if (dom.counterEl) {
        dom.counterEl.textContent = `${currentIndex + 1}/${models.length}`;
      }
      if (dom.openBtn) {
        dom.openBtn.hidden = meta.sourceType === "fallback";
        dom.openBtn.dataset.modelSource = meta.sourceType;
        dom.openBtn.dataset.modelId = meta.id;
      }
      updatePlayButton();
    }

    function goTo(index, byUser = true) {
      stopModelAnimation();
      const target = ((index % models.length) + models.length) % models.length;
      currentIndex = target;
      if (dom.stageWrap && !prefersReducedMotion()) {
        dom.stageWrap.classList.remove("is-entering");
        void dom.stageWrap.offsetWidth;
        dom.stageWrap.classList.add("is-entering");
      }
      renderCurrentModel();
      if (byUser) {
        holdForInteraction();
      } else {
        scheduleCarousel();
      }
    }

    function togglePlayPause() {
      if (animating) {
        stopModelAnimation();
        userPaused = true;
        clearCarouselTimers();
        updatePlayButton();
        return;
      }
      if (userPaused) {
        userPaused = false;
        interactionHold = false;
        if (!prefersReducedMotion()) {
          startModelAnimation();
        } else {
          scheduleCarousel();
          updatePlayButton();
        }
        return;
      }
      // Currently auto-rotating, start live parameter animation OR pause?
      // Toggle to paused cleanly so Play/Pause always has immediate deterministic effect.
      userPaused = true;
      clearCarouselTimers();
      updatePlayButton();
    }

    function startModelAnimation() {
      const meta = models[currentIndex];
      const inst = getInstance(currentIndex);
      if (typeof inst.animate !== "function") return;
      clearCarouselTimers();
      animating = true;
      animStart = performance.now();
      updatePlayButton();

      const step = (now) => {
        if (!animating || destroyed || document.hidden || !isActiveTab || !isHomeVisible) {
          stopModelAnimation();
          return;
        }
        const state = getParamState(meta.id);
        inst.animate(now - animStart, state);
        renderCurrentModel();
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    }

    function resetCurrentModel() {
      stopModelAnimation();
      const meta = models[currentIndex];
      const inst = getInstance(currentIndex);
      paramStates.set(meta.id, { ...inst.defaults });
      renderCurrentModel();
      holdForInteraction();
    }

    // Event bindings (cleaned up on destroy)
    const cleanups = [];
    const on = (el, evt, fn) => {
      if (!el) return;
      el.addEventListener(evt, fn);
      cleanups.push(() => el.removeEventListener(evt, fn));
    };

    on(dom.slider1Input, "pointerdown", () => {
      stopModelAnimation();
      holdForInteraction();
    });
    on(dom.slider1Input, "input", () => {
      const meta = models[currentIndex];
      const inst = getInstance(currentIndex);
      const state = getParamState(meta.id);
      state[inst.sliders[0].key] = Number(dom.slider1Input.value);
      holdForInteraction();
      renderCurrentModel();
    });

    on(dom.slider2Input, "pointerdown", () => {
      stopModelAnimation();
      holdForInteraction();
    });
    on(dom.slider2Input, "input", () => {
      const meta = models[currentIndex];
      const inst = getInstance(currentIndex);
      const state = getParamState(meta.id);
      state[inst.sliders[1].key] = Number(dom.slider2Input.value);
      holdForInteraction();
      renderCurrentModel();
    });

    on(dom.prevBtn, "click", () => goTo(currentIndex - 1, true));
    on(dom.nextBtn, "click", () => goTo(currentIndex + 1, true));
    on(dom.playBtn, "click", togglePlayPause);
    on(dom.resetBtn, "click", resetCurrentModel);
    on(dom.fsBtn, "click", () => onToggleFullscreen());
    on(dom.openBtn, "click", () => {
      const meta = models[currentIndex];
      if (meta && meta.sourceType !== "fallback") {
        onOpenOriginal(meta);
      }
    });

    const onResize = () => {
      if (!destroyed && isActiveTab && isHomeVisible) renderCurrentModel();
    };
    window.addEventListener("resize", onResize);
    cleanups.push(() => window.removeEventListener("resize", onResize));

    // Initial render
    renderCurrentModel();
    scheduleCarousel();

    return {
      render: renderCurrentModel,
      goTo,
      next: () => goTo(currentIndex + 1, true),
      prev: () => goTo(currentIndex - 1, true),
      reset: resetCurrentModel,
      togglePlayPause,
      startAnimation: startModelAnimation,
      stopAnimation: () => {
        stopModelAnimation();
        clearCarouselTimers();
      },
      setContext({ lang: nextLang, t }) {
        if (nextLang) lang = nextLang;
        if (t) tFn = t;
        renderCurrentModel();
      },
      setTabActive(active) {
        isActiveTab = Boolean(active);
        if (!isActiveTab) {
          stopModelAnimation();
          clearCarouselTimers();
        } else {
          renderCurrentModel();
          scheduleCarousel();
        }
      },
      setHomeVisible(visible) {
        isHomeVisible = Boolean(visible);
        if (!isHomeVisible) {
          stopModelAnimation();
          clearCarouselTimers();
        } else if (isActiveTab) {
          renderCurrentModel();
          scheduleCarousel();
        }
      },
      setFullscreen(fs) {
        isFullscreen = Boolean(fs);
        if (isFullscreen) {
          clearCarouselTimers();
        } else {
          scheduleCarousel();
        }
        requestAnimationFrame(() => {
          if (!destroyed && isActiveTab) renderCurrentModel();
        });
      },
      onVisibilityChange(hidden) {
        if (hidden) {
          stopModelAnimation();
          clearCarouselTimers();
        } else {
          scheduleCarousel();
        }
      },
      getState() {
        const meta = models[currentIndex];
        return {
          dayKey,
          dailyIndex,
          currentIndex,
          modelCount: models.length,
          currentModelId: meta.id,
          currentSource: meta.source,
          currentMode: meta.mode,
          isFallback: meta.sourceType === "fallback",
          userPaused,
          animating,
          interactionHold,
          isAutoRotating: Boolean(carouselTimer),
          lazyLoadedCount: instanceCache.size,
          models: models.map((m) => ({ id: m.id, source: m.source, mode: m.mode }))
        };
      },
      destroy() {
        destroyed = true;
        stopModelAnimation();
        clearCarouselTimers();
        if (interactionTimer) {
          clearTimeout(interactionTimer);
          interactionTimer = 0;
        }
        cleanups.forEach((fn) => fn());
        instanceCache.clear();
      }
    };
  }

  window.KAAOrayExplorer = {
    CAROUSEL_MS,
    resolveRegistryModels,
    createExplorer
  };
})();

