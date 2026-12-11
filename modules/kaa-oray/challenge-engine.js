/**
 * MathKAA KAAOray — Math Challenge Interactive Engine (ORAY-001)
 * Renders 100 validated visual/logical puzzles with interactive SVG/3D stages,
 * animated solutions, monotonic 60-second timer after explicit Start, untimed
 * practice mode, muted-by-default sound, motivational scoring with duplicate
 * prevention, safe MathKAAStorage persistence, and zero KAABaha side effects.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "mk_oray_challenge_v1";
  const DURATION_MS = 60000;
  const GRADE_BANDS = ["5-7", "8-9", "10-11"];
  const BASE_POINTS = { "5-7": 10, "8-9": 15, "10-11": 20 };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function prefersReducedMotion() {
    return typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function defaultProgress() {
    return {
      version: 1,
      gradeBand: "5-7",
      untimed: false,
      sound: false,
      score: 0,
      streak: 0,
      bestStreak: 0,
      solvedIds: []
    };
  }

  function isValidProgress(val) {
    return Boolean(
      val &&
      typeof val === "object" &&
      !Array.isArray(val) &&
      typeof val.score === "number" &&
      Number.isFinite(val.score) &&
      Array.isArray(val.solvedIds)
    );
  }

  function loadProgress() {
    const store = window.MathKAAStorage;
    const raw = store ? store.readJSON(STORAGE_KEY, isValidProgress) : null;
    if (!raw) return defaultProgress();
    return {
      version: 1,
      gradeBand: GRADE_BANDS.includes(raw.gradeBand) ? raw.gradeBand : "5-7",
      untimed: Boolean(raw.untimed),
      sound: Boolean(raw.sound),
      score: Math.max(0, Math.floor(raw.score || 0)),
      streak: Math.max(0, Math.floor(raw.streak || 0)),
      bestStreak: Math.max(0, Math.floor(raw.bestStreak || 0)),
      solvedIds: [...new Set(raw.solvedIds.filter((id) => typeof id === "string"))]
    };
  }

  function saveProgress(progress) {
    const store = window.MathKAAStorage;
    if (!store) return;
    store.setItem(STORAGE_KEY, JSON.stringify({
      version: 1,
      gradeBand: progress.gradeBand,
      untimed: Boolean(progress.untimed),
      sound: Boolean(progress.sound),
      score: progress.score,
      streak: progress.streak,
      bestStreak: progress.bestStreak,
      solvedIds: progress.solvedIds
    }));
  }

  function playTone(kind, enabled) {
    if (!enabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "ok" ? "triangle" : "sine";
      const now = ctx.currentTime;
      if (kind === "ok") {
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
      } else {
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.setValueAtTime(220, now + 0.1);
      }
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
      osc.onended = () => ctx.close().catch(() => {});
    } catch (_) {
      // Ignore Web Audio errors in headless / restricted contexts
    }
  }

  /* =========================================================================
     Interactive SVG Visual Renderers (with animated solution overlays)
     ========================================================================= */

  function renderVisualSvg(challenge, state) {
    const v = challenge.visual || {};
    const solved = state.showSolution;
    const animClass = solved && !prefersReducedMotion() ? " mk-ch-sol-anim" : "";

    // 1. Dot / L-square patterns
    if (v.type === "dotPattern") {
      if (v.kind === "triangular") {
        let out = "";
        const groups = [1, 2, 3, 4];
        groups.forEach((n, gi) => {
          const ox = 28 + gi * 74;
          for (let r = 0; r < n; r++) {
            for (let c = 0; c <= r; c++) {
              const cx = ox + (c - r / 2) * 11;
              const cy = 22 + r * 12;
              out += `<circle cx="${cx}" cy="${cy}" r="3.8" fill="#2563EB"/>`;
            }
          }
          out += `<text x="${ox}" y="82" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">${(n * (n + 1)) / 2}</text>`;
        });
        if (solved) {
          const ox = 324;
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c <= r; c++) {
              const cx = ox + (c - r / 2) * 8.5;
              const cy = 18 + r * 11;
              out += `<circle class="${animClass}" cx="${cx}" cy="${cy}" r="3.2" fill="#16A34A"/>`;
            }
          }
          out += `<text x="${ox}" y="82" text-anchor="middle" fill="#16A34A" font-size="11" font-weight="800">15</text>`;
        } else {
          out += `<text x="324" y="54" text-anchor="middle" fill="#F59E0B" font-size="22" font-weight="800">?</text>`;
        }
        return out;
      }
      // L-square growth
      const cell = 17;
      let out = "";
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const isNew = r === 3 || c === 3;
          const fill = isNew ? (solved ? "#16A34A" : "rgba(245,158,11,0.32)") : "#2563EB";
          const op = isNew ? (solved ? "0.75" : "0.45") : "0.24";
          out += `<rect class="${isNew ? animClass : ""}" x="${140 + c * cell}" y="${12 + r * cell}" width="${cell - 2}" height="${cell - 2}" rx="3" fill="${fill}" fill-opacity="${op}" stroke="${fill}" stroke-width="1.3"/>`;
        }
      }
      out += `<text x="235" y="52" fill="currentColor" font-size="12" font-weight="800">${solved ? "+7 = 4²" : "+ ?"}</text>`;
      return out;
    }

    if (v.type === "rotationSeq") {
      let out = "";
      [0, 90, 180, 270].forEach((ang, i) => {
        const cx = 56 + i * 64;
        out += `<g transform="translate(${cx} 46) rotate(${ang})"><circle r="19" fill="#2563EB" fill-opacity="0.10" stroke="#2563EB" stroke-width="1.5"/><path d="M0 -11 L0 10 M-6 -4 L0 -11 L6 -4" fill="none" stroke="#2563EB" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
        out += `<text x="${cx}" y="80" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">#${i + 1}</text>`;
      });
      const cx = 316;
      if (solved) {
        out += `<g class="${animClass}" transform="translate(${cx} 46) rotate(${v.answerAngle})"><circle r="20" fill="#16A34A" fill-opacity="0.16" stroke="#16A34A" stroke-width="2"/><path d="M0 -11 L0 10 M-6 -4 L0 -11 L6 -4" fill="none" stroke="#16A34A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      } else {
        out += `<circle cx="${cx}" cy="46" r="20" fill="#F59E0B" fill-opacity="0.14" stroke="#F59E0B" stroke-dasharray="3 3" stroke-width="1.6"/><text x="${cx}" y="52" text-anchor="middle" fill="#D97706" font-size="17" font-weight="800">?</text>`;
      }
      out += `<text x="${cx}" y="80" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">#7</text>`;
      return out;
    }

    if (v.type === "gridBorder" || v.type === "checkerBoard" || v.type === "trominoGrid") {
      const n = v.size || 4;
      const cell = Math.floor(76 / n);
      const ox = 180 - (n * cell) / 2;
      const oy = 8;
      let out = "";
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const isCut = v.cutCorners && ((r === 0 && c === 0) || (r === n - 1 && c === n - 1));
          if (isCut) {
            out += `<rect x="${ox + c * cell}" y="${oy + r * cell}" width="${cell - 2}" height="${cell - 2}" rx="2" fill="none" stroke="#DC2626" stroke-dasharray="2 2" stroke-width="1.3"/>`;
            continue;
          }
          let filled = false;
          if (v.type === "gridBorder") filled = r === 0 || c === 0 || r === n - 1 || c === n - 1;
          else if (v.type === "checkerBoard") filled = (r + c) % 2 === 0;
          else if (v.type === "trominoGrid") filled = !(r === 0 && c === 0);
          const color = v.type === "trominoGrid" ? (filled ? "#0D9488" : "#DC2626") : (filled ? "#2563EB" : "transparent");
          out += `<rect x="${ox + c * cell}" y="${oy + r * cell}" width="${cell - 2}" height="${cell - 2}" rx="2" fill="${color}" fill-opacity="${filled ? (solved ? 0.55 : 0.34) : 0.06}" stroke="currentColor" stroke-opacity="0.32" stroke-width="1"/>`;
        }
      }
      if (solved && v.answer) {
        out += `<text class="${animClass}" x="292" y="52" text-anchor="middle" fill="#16A34A" font-size="16" font-weight="800">= ${v.answer}</text>`;
      }
      return out;
    }

    if (v.type === "hexRing") {
      let out = `<circle cx="180" cy="46" r="10" fill="#F59E0B" fill-opacity="0.45" stroke="#D97706" stroke-width="1.5"/>`;
      [1, 2, 3].forEach((ring) => {
        const count = ring * 6;
        const rad = ring * 14;
        const active = ring < 3 || solved;
        for (let i = 0; i < count; i++) {
          const a = (i * 2 * Math.PI) / count;
          const x = 180 + Math.cos(a) * rad;
          const y = 46 + Math.sin(a) * rad * 0.88;
          out += `<circle class="${ring === 3 ? animClass : ""}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${ring === 3 ? 3.2 : 4}" fill="${ring === 3 ? (solved ? "#16A34A" : "none") : (ring === 1 ? "#2563EB" : "#0D9488")}" stroke="${ring === 3 ? "#16A34A" : "none"}" stroke-width="1.2" opacity="${active ? 0.9 : 0.45}"/>`;
        }
      });
      out += `<text x="295" y="50" text-anchor="middle" fill="currentColor" font-size="12" font-weight="800">${solved ? "6×3 = 18" : "1 → 6 → 12 → ?"}</text>`;
      return out;
    }

    if (v.type === "pascal") {
      const rows = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]];
      let out = "";
      rows.forEach((row, ri) => {
        row.forEach((val, ci) => {
          const x = 155 + (ci - (row.length - 1) / 2) * 26;
          const y = 16 + ri * 15;
          out += `<text x="${x}" y="${y}" text-anchor="middle" fill="currentColor" font-size="10.5" font-weight="700">${val}</text>`;
        });
      });
      out += `<text class="${animClass}" x="296" y="48" text-anchor="middle" fill="${solved ? "#16A34A" : "#2563EB"}" font-size="13" font-weight="800">${solved ? "2⁵ = 32" : "Row 6 = ?"}</text>`;
      return out;
    }

    if (v.type === "chainShape" || v.type === "stairs" || v.type === "spiralGrid") {
      if (v.type === "chainShape") {
        let out = "";
        for (let i = 0; i < 4; i++) {
          out += `<rect x="${70 + i * 38}" y="28" width="38" height="38" fill="#2563EB" fill-opacity="0.16" stroke="#2563EB" stroke-width="2"/>`;
        }
        out += `<text x="275" y="52" fill="${solved ? "#16A34A" : "currentColor"}" font-size="13" font-weight="800">${solved ? "2·10 + 2 = 22" : "n=10 → P=?"}</text>`;
        return out;
      }
      if (v.type === "stairs") {
        let out = `<path d="M55 76 L95 76 L95 62 L135 62 L135 48 L175 48 L175 34 L215 34 L215 20 L255 20" fill="none" stroke="#2563EB" stroke-width="2.6" stroke-linecap="round"/>`;
        out += `<text x="295" y="52" text-anchor="middle" fill="${solved ? "#16A34A" : "#D97706"}" font-size="13" font-weight="800">${solved ? "F(5) = 8" : "+1 / +2"}</text>`;
        return out;
      }
      // Spiral 3x3
      const nums = [[7, 8, 9], [6, 1, 2], [5, 4, 3]];
      let out = "";
      nums.forEach((row, r) => row.forEach((val, c) => {
        const hi = val === 9;
        out += `<rect x="${112 + c * 26}" y="${8 + r * 26}" width="24" height="24" rx="4" fill="${hi ? "#F59E0B" : "#2563EB"}" fill-opacity="${hi ? 0.3 : 0.12}" stroke="currentColor" stroke-opacity="0.3"/>`;
        out += `<text x="${124 + c * 26}" y="${24 + r * 26}" text-anchor="middle" fill="currentColor" font-size="11" font-weight="800">${val}</text>`;
      }));
      out += `<text x="274" y="48" text-anchor="middle" fill="${solved ? "#16A34A" : "#2563EB"}" font-size="13" font-weight="800">${solved ? "5² = 25" : "5×5 → ?"}</text>`;
      return out;
    }

    if (v.type === "circleCuts" || v.type === "polygonDiags") {
      if (v.type === "circleCuts") {
        return `
          <circle cx="155" cy="46" r="36" fill="#0D9488" fill-opacity="0.12" stroke="#0D9488" stroke-width="2"/>
          <line x1="115" y1="32" x2="198" y2="56" stroke="#2563EB" stroke-width="2"/>
          <line x1="126" y1="74" x2="184" y2="14" stroke="#2563EB" stroke-width="2"/>
          <line x1="126" y1="16" x2="188" y2="74" stroke="#F59E0B" stroke-width="2"/>
          <text class="${animClass}" x="270" y="52" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="14" font-weight="800">${solved ? "7 regions" : "max = ?"}</text>
        `;
      }
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        return [150 + 36 * Math.cos(a), 46 + 36 * Math.sin(a)];
      });
      let diags = "";
      for (let i = 0; i < 6; i++) {
        for (let j = i + 2; j < 6; j++) {
          if (i === 0 && j === 5) continue;
          diags += `<line class="${animClass}" x1="${pts[i][0].toFixed(1)}" y1="${pts[i][1].toFixed(1)}" x2="${pts[j][0].toFixed(1)}" y2="${pts[j][1].toFixed(1)}" stroke="${solved ? "#16A34A" : "#F59E0B"}" stroke-opacity="${solved ? 0.7 : 0.32}" stroke-width="1.3"/>`;
        }
      }
      return `${diags}<polygon points="${pts.map((p) => p.map((x) => x.toFixed(1)).join(",")).join(" ")}" fill="#2563EB" fill-opacity="0.1" stroke="#2563EB" stroke-width="2.2"/><text x="270" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="13" font-weight="800">${solved ? "9 diag." : "n = 6"}</text>`;
    }

    // 2. Interactive Matchsticks
    if (v.type === "matchsticks") {
      const sticks = [];
      if (v.layout === "grid2x2" || v.layout === "grid3x3") {
        const n = v.layout === "grid3x3" ? 3 : 2;
        const step = n === 3 ? 25 : 34;
        const ox = 180 - (n * step) / 2;
        const oy = 11;
        for (let r = 0; r <= n; r++) {
          for (let c = 0; c < n; c++) sticks.push([ox + c * step + 3, oy + r * step, ox + (c + 1) * step - 3, oy + r * step]);
        }
        for (let r = 0; r < n; r++) {
          for (let c = 0; c <= n; c++) sticks.push([ox + c * step, oy + r * step + 3, ox + c * step, oy + (r + 1) * step - 3]);
        }
      } else if (v.layout === "twoTriangles") {
        sticks.push([120, 74, 176, 74], [120, 74, 148, 22], [176, 74, 148, 22], [148, 22, 204, 22], [176, 74, 204, 22]);
      } else if (v.layout === "tetrahedron") {
        sticks.push([132, 72, 212, 72], [132, 72, 172, 14], [212, 72, 172, 14], [132, 72, 196, 48], [212, 72, 196, 48], [172, 14, 196, 48]);
      } else if (v.layout === "threeDiagSquares") {
        [[92, 16], [156, 32], [220, 48]].forEach(([x, y]) => {
          sticks.push([x, y, x + 28, y], [x + 28, y, x + 28, y + 28], [x, y + 28, x + 28, y + 28], [x, y, x, y + 28]);
        });
      } else {
        // tri9
        sticks.push([126, 76, 176, 76], [176, 76, 226, 76], [126, 76, 151, 44], [151, 44, 176, 12], [226, 76, 201, 44], [201, 44, 176, 12], [151, 44, 201, 44], [151, 44, 176, 76], [201, 44, 176, 76]);
      }

      const removed = new Set(solved ? (v.removeIdx || []) : (state.toggledSticks || []));
      let out = "";
      sticks.forEach(([x1, y1, x2, y2], idx) => {
        const isOff = removed.has(idx);
        out += `
          <g data-stick-idx="${idx}" style="cursor:pointer;">
            <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="11"/>
            <line class="${isOff ? animClass : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isOff ? "#94A3B8" : "#D97706"}" stroke-width="${isOff ? 2 : 3.8}" stroke-dasharray="${isOff ? "3 3" : ""}" stroke-linecap="round" opacity="${isOff ? 0.4 : 1}"/>
            <circle cx="${x1}" cy="${y1}" r="${isOff ? 2 : 3.2}" fill="${isOff ? "#94A3B8" : "#DC2626"}"/>
          </g>`;
      });
      if (v.label) {
        out += `<text x="308" y="48" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="11.5" font-weight="800">${escapeHtml(v.label)}</text>`;
      }
      return out;
    }

    if (v.type === "matchEq") {
      return `
        <rect x="24" y="16" width="312" height="58" rx="10" fill="#F59E0B" fill-opacity="0.10" stroke="#D97706" stroke-width="1.6"/>
        <text class="${animClass}" x="180" y="54" text-anchor="middle" font-family="var(--font-mono)" font-size="26" font-weight="800" fill="${solved ? "#16A34A" : "#D97706"}">${escapeHtml(solved ? v.after : v.before)}</text>
      `;
    }

    // 3. Isometric 3D Cubes & Painted Cubes
    if (v.type === "isoCubes" || v.type === "paintedCube") {
      const heights = v.heights || (v.size === 4
        ? [[4, 4, 4, 4], [4, 4, 4, 4], [4, 4, 4, 4], [4, 4, 4, 4]]
        : [[3, 3, 3], [3, 3, 3], [3, 3, 3]]);
      const nR = heights.length;
      const nC = heights[0].length;
      const s = nR >= 4 ? 10.5 : (nR === 3 ? 13 : 17);
      const ox = 165;
      const oy = nR >= 4 ? 34 : 38;
      const xray = Boolean(state.cubeXray || solved);
      let out = `<g data-cube-xray="1" style="cursor:pointer;">`;

      for (let r = 0; r < nR; r++) {
        for (let c = 0; c < nC; c++) {
          const h = heights[r][c];
          for (let z = 0; z < h; z++) {
            const x = ox + (c - r) * s * 0.92;
            const y = oy + (c + r) * s * 0.48 - z * s * 0.92;
            let topC = "#60A5FA";
            let leftC = "#2563EB";
            let rightC = "#1D4ED8";
            let op = xray ? 0.62 : 0.96;

            if (v.type === "paintedCube" && solved) {
              const lim = nR - 1;
              const exposed = (r === 0 || r === lim ? 1 : 0) + (c === 0 || c === lim ? 1 : 0) + (z === 0 || z === lim ? 1 : 0);
              const match = (v.highlight === "inner" && exposed === 0) ||
                (v.highlight === "face" && exposed === 1) ||
                (v.highlight === "edge" && exposed === 2);
              if (match) {
                topC = "#4ADE80";
                leftC = "#16A34A";
                rightC = "#15803D";
                op = 0.98;
              } else {
                op = 0.16;
              }
            }

            const top = `${x},${y - s * 0.5} ${x + s * 0.92},${y} ${x},${y + s * 0.5} ${x - s * 0.92},${y}`;
            const left = `${x - s * 0.92},${y} ${x},${y + s * 0.5} ${x},${y + s * 1.42} ${x - s * 0.92},${y + s * 0.92}`;
            const right = `${x + s * 0.92},${y} ${x},${y + s * 0.5} ${x},${y + s * 1.42} ${x + s * 0.92},${y + s * 0.92}`;
            out += `
              <polygon points="${top}" fill="${topC}" fill-opacity="${op}" stroke="#0F172A" stroke-opacity="0.28" stroke-width="0.9"/>
              <polygon points="${left}" fill="${leftC}" fill-opacity="${op}" stroke="#0F172A" stroke-opacity="0.28" stroke-width="0.9"/>
              <polygon points="${right}" fill="${rightC}" fill-opacity="${op}" stroke="#0F172A" stroke-opacity="0.28" stroke-width="0.9"/>
            `;
          }
        }
      }
      out += `</g><text x="294" y="46" text-anchor="middle" fill="currentColor" font-size="10.5" font-weight="700">${xray ? "3D X-Ray" : "3D ↻"}</text>`;
      return out;
    }

    // 4. Balance Scales (QR-046 compatible)
    if (v.type === "scale") {
      const tilt = solved ? 0 : -4;
      const leftTxt = (v.left || []).join(" ");
      const rightTxt = (v.right || []).join(" ");
      return `
        <polygon points="180,50 166,80 194,80" fill="#64748B" fill-opacity="0.35" stroke="currentColor" stroke-width="1.6"/>
        <g transform="rotate(${tilt} 180 50)" style="transition:transform 320ms ease;">
          <line x1="72" y1="50" x2="288" y2="50" stroke="#2563EB" stroke-width="3.6" stroke-linecap="round"/>
          <rect x="44" y="24" width="84" height="22" rx="6" fill="#2563EB" fill-opacity="0.16" stroke="#2563EB" stroke-width="1.5"/>
          <text x="86" y="39" text-anchor="middle" fill="currentColor" font-size="11.5" font-weight="800">${escapeHtml(leftTxt)}</text>
          <rect x="232" y="24" width="84" height="22" rx="6" fill="#0D9488" fill-opacity="0.16" stroke="#0D9488" stroke-width="1.5"/>
          <text x="274" y="39" text-anchor="middle" fill="currentColor" font-size="11.5" font-weight="800">${escapeHtml(rightTxt)}</text>
        </g>
        <circle cx="180" cy="50" r="4.5" fill="${solved ? "#16A34A" : "#F59E0B"}"/>
        <text x="180" y="15" text-anchor="middle" fill="currentColor" font-size="11" font-weight="800">${escapeHtml(v.eq || "")}</text>
      `;
    }

    // 5. Symmetry & Reflections (QR-047 compatible)
    if (v.type === "mirrorGrid") {
      const n = v.size || 4;
      const cell = 17;
      const ox = 180 - (n * cell) / 2;
      const oy = 10;
      const leftSet = new Set((v.leftCells || []).map(([r, c]) => `${r},${c}`));
      const rightSet = new Set(solved
        ? (v.leftCells || []).map(([r, c]) => `${r},${n - 1 - c}`)
        : (state.mirrorCells || []));
      let out = "";
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const key = `${r},${c}`;
          const isLeft = c < n / 2;
          const active = isLeft ? leftSet.has(key) : rightSet.has(key);
          const fill = isLeft ? "#2563EB" : (solved ? "#16A34A" : "#0D9488");
          out += `<rect ${!isLeft ? `data-mirror-cell="${key}" style="cursor:pointer;"` : ""} x="${ox + c * cell}" y="${oy + r * cell}" width="${cell - 2}" height="${cell - 2}" rx="3" fill="${active ? fill : "transparent"}" fill-opacity="${active ? 0.65 : 0.06}" stroke="currentColor" stroke-opacity="0.32"/>`;
        }
      }
      out += `<line x1="180" y1="6" x2="180" y2="${oy + n * cell + 4}" stroke="#F59E0B" stroke-dasharray="4 3" stroke-width="2.2"/>`;
      return out;
    }

    if (v.type === "symAxes") {
      let shapeSvg = "";
      let axesSvg = "";
      if (v.shape === "square") {
        shapeSvg = `<rect x="148" y="14" width="64" height="64" fill="#2563EB" fill-opacity="0.14" stroke="#2563EB" stroke-width="2.2"/>`;
        if (solved) axesSvg = `<line x1="180" y1="6" x2="180" y2="86" stroke="#16A34A" stroke-dasharray="3 3" stroke-width="1.6"/><line x1="138" y1="46" x2="222" y2="46" stroke="#16A34A" stroke-dasharray="3 3" stroke-width="1.6"/><line x1="142" y1="8" x2="218" y2="84" stroke="#F59E0B" stroke-dasharray="3 3" stroke-width="1.6"/><line x1="218" y1="8" x2="142" y2="84" stroke="#F59E0B" stroke-dasharray="3 3" stroke-width="1.6"/>`;
      } else if (v.shape === "rect") {
        shapeSvg = `<rect x="128" y="20" width="104" height="52" fill="#2563EB" fill-opacity="0.14" stroke="#2563EB" stroke-width="2.2"/>`;
        if (solved) axesSvg = `<line x1="180" y1="10" x2="180" y2="82" stroke="#16A34A" stroke-dasharray="3 3" stroke-width="1.8"/><line x1="118" y1="46" x2="242" y2="46" stroke="#16A34A" stroke-dasharray="3 3" stroke-width="1.8"/>`;
      } else if (v.shape === "hex") {
        const pts = Array.from({ length: 6 }, (_, i) => [180 + 34 * Math.cos((i * Math.PI) / 3), 46 + 34 * Math.sin((i * Math.PI) / 3)]);
        shapeSvg = `<polygon points="${pts.map((p) => p.map((x) => x.toFixed(1)).join(",")).join(" ")}" fill="#0D9488" fill-opacity="0.16" stroke="#0D9488" stroke-width="2.2"/>`;
        if (solved) {
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 6;
            axesSvg += `<line x1="${(180 - 40 * Math.cos(a)).toFixed(1)}" y1="${(46 - 40 * Math.sin(a)).toFixed(1)}" x2="${(180 + 40 * Math.cos(a)).toFixed(1)}" y2="${(46 + 40 * Math.sin(a)).toFixed(1)}" stroke="#16A34A" stroke-dasharray="3 2" stroke-width="1.3"/>`;
          }
        }
      } else {
        // 5-star
        const pts = Array.from({ length: 10 }, (_, i) => {
          const r = i % 2 === 0 ? 35 : 15;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          return [180 + r * Math.cos(a), 46 + r * Math.sin(a)];
        });
        shapeSvg = `<polygon points="${pts.map((p) => p.map((x) => x.toFixed(1)).join(",")).join(" ")}" fill="#F59E0B" fill-opacity="0.22" stroke="#D97706" stroke-width="2"/>`;
        if (solved) axesSvg = `<text x="275" y="50" text-anchor="middle" fill="#16A34A" font-size="13" font-weight="800">360°/5 = 72°</text>`;
      }
      return `${shapeSvg}${axesSvg}`;
    }

    if (v.type === "paperFold" || v.type === "letterSym" || v.type === "mirrorAngle") {
      if (v.type === "letterSym") {
        return v.letters.map((ch, i) => {
          const x = 75 + i * 70;
          const ok = solved && ch === v.answer;
          return `<rect x="${x - 22}" y="18" width="44" height="54" rx="8" fill="${ok ? "#16A34A" : "#2563EB"}" fill-opacity="${ok ? 0.22 : 0.1}" stroke="${ok ? "#16A34A" : "currentColor"}" stroke-opacity="0.35"/><text x="${x}" y="55" text-anchor="middle" fill="${ok ? "#16A34A" : "currentColor"}" font-size="28" font-weight="800">${ch}</text>`;
        }).join("");
      }
      if (v.type === "mirrorAngle") {
        return `
          <line x1="140" y1="74" x2="140" y2="14" stroke="#2563EB" stroke-width="3"/>
          <line x1="140" y1="74" x2="220" y2="74" stroke="#2563EB" stroke-width="3"/>
          <circle cx="176" cy="44" r="6" fill="#F59E0B"/>
          ${solved ? `<circle class="${animClass}" cx="104" cy="44" r="5" fill="#16A34A" opacity="0.7"/><circle class="${animClass}" cx="176" cy="84" r="5" fill="#16A34A" opacity="0.7"/><circle class="${animClass}" cx="104" cy="84" r="5" fill="#16A34A" opacity="0.7"/>` : ""}
          <text x="275" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="13" font-weight="800">${solved ? "3 images" : "90°"}</text>
        `;
      }
      // paperFold
      const holes = v.holes === 8
        ? [[156, 26], [204, 26], [156, 66], [204, 66], [168, 38], [192, 38], [168, 54], [192, 54]]
        : [[160, 30], [200, 30], [160, 62], [200, 62]];
      return `
        <rect x="142" y="14" width="76" height="64" rx="4" fill="#2563EB" fill-opacity="0.12" stroke="#2563EB" stroke-width="1.8"/>
        <line x1="180" y1="14" x2="180" y2="78" stroke="#F59E0B" stroke-dasharray="3 3" stroke-width="1.4"/>
        <line x1="142" y1="46" x2="218" y2="46" stroke="#F59E0B" stroke-dasharray="3 3" stroke-width="1.4"/>
        ${(solved ? holes : [holes[0]]).map(([x, y]) => `<circle class="${animClass}" cx="${x}" cy="${y}" r="4.5" fill="${solved ? "#16A34A" : "#DC2626"}"/>`).join("")}
        <text x="282" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="13" font-weight="800">${solved ? `${v.holes} ●` : `${v.folds}× fold`}</text>
      `;
    }

    if (v.type === "mirrorClock") {
      const h = solved ? v.realH : v.mirrorH;
      const m = solved ? v.realM : v.mirrorM;
      const mAng = ((m / 60) * 360 - 90) * (Math.PI / 180);
      const hAng = ((((h % 12) + m / 60) / 12) * 360 - 90) * (Math.PI / 180);
      return `
        <circle cx="150" cy="46" r="35" fill="#2563EB" fill-opacity="0.08" stroke="currentColor" stroke-width="2"/>
        <line x1="150" y1="46" x2="${(150 + 18 * Math.cos(hAng)).toFixed(1)}" y2="${(46 + 18 * Math.sin(hAng)).toFixed(1)}" stroke="#2563EB" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="150" y1="46" x2="${(150 + 27 * Math.cos(mAng)).toFixed(1)}" y2="${(46 + 27 * Math.sin(mAng)).toFixed(1)}" stroke="#0D9488" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="150" cy="46" r="3" fill="#F59E0B"/>
        <text x="262" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="14" font-weight="800">${v.showAngle !== undefined ? (solved ? `${v.showAngle}°` : `${v.mirrorH}:${String(v.mirrorM).padStart(2, "0")}`) : (solved ? `${v.realH}:${String(v.realM).padStart(2, "0")}` : "🪞 ?")}</text>
      `;
    }

    // 6. Tangram & Dissection
    if (v.type === "tangram") {
      const ox = 136;
      const oy = 8;
      const s = 76;
      const hi = (key) => v.highlight === key ? (solved ? "#16A34A" : "#F59E0B") : "#2563EB";
      const op = (key) => v.highlight === key ? (solved ? 0.52 : 0.38) : 0.14;
      return `
        <polygon points="${ox},${oy} ${ox + s},${oy} ${ox + s / 2},${oy + s / 2}" fill="${hi("bigTri")}" fill-opacity="${op("bigTri")}" stroke="currentColor" stroke-width="1.3"/>
        <polygon points="${ox},${oy} ${ox},${oy + s} ${ox + s / 2},${oy + s / 2}" fill="#0D9488" fill-opacity="0.16" stroke="currentColor" stroke-width="1.3"/>
        <polygon points="${ox + s},${oy} ${ox + s},${oy + s / 2} ${ox + 0.75 * s},${oy + 0.25 * s}" fill="${hi("smallTri")}" fill-opacity="${op("smallTri")}" stroke="currentColor" stroke-width="1.3"/>
        <polygon points="${ox + s / 2},${oy + s / 2} ${ox + 0.75 * s},${oy + 0.25 * s} ${ox + s},${oy + s / 2} ${ox + 0.75 * s},${oy + 0.75 * s}" fill="${hi("square")}" fill-opacity="${op("square")}" stroke="currentColor" stroke-width="1.3"/>
        <polygon points="${ox + s / 2},${oy + s / 2} ${ox + 0.25 * s},${oy + 0.75 * s} ${ox + 0.75 * s},${oy + 0.75 * s}" fill="${hi("smallTri")}" fill-opacity="${op("smallTri")}" stroke="currentColor" stroke-width="1.3"/>
        <polygon points="${ox},${oy + s} ${ox + s / 2},${oy + s} ${ox + 0.75 * s},${oy + 0.75 * s} ${ox + 0.25 * s},${oy + 0.75 * s}" fill="${hi("para")}" fill-opacity="${op("para")}" stroke="currentColor" stroke-width="1.3"/>
        <polygon points="${ox + s / 2},${oy + s} ${ox + s},${oy + s} ${ox + s},${oy + s / 2}" fill="#7C3AED" fill-opacity="0.16" stroke="currentColor" stroke-width="1.3"/>
        <text x="278" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="14" font-weight="800">${solved ? v.fraction : "Tangram"}</text>
      `;
    }

    if (v.type === "midSquare" || v.type === "rectTri" || v.type === "tiltedSquare") {
      if (v.type === "midSquare") {
        return `
          <rect x="142" y="10" width="72" height="72" fill="#2563EB" fill-opacity="0.12" stroke="#2563EB" stroke-width="2"/>
          <polygon points="178,10 214,46 178,82 142,46" fill="${solved ? "#16A34A" : "#0D9488"}" fill-opacity="0.28" stroke="#0D9488" stroke-width="2"/>
          ${v.nested ? `<rect x="160" y="28" width="36" height="36" fill="${solved ? "#16A34A" : "#F59E0B"}" fill-opacity="0.38" stroke="#D97706" stroke-width="1.8"/>` : ""}
          <text x="278" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="13" font-weight="800">${solved ? `S = ${v.innerArea}` : `S₀ = ${v.outerArea}`}</text>
        `;
      }
      if (v.type === "rectTri") {
        return `
          <rect x="112" y="14" width="120" height="62" fill="#2563EB" fill-opacity="0.10" stroke="#2563EB" stroke-width="2"/>
          <polygon points="112,76 232,76 184,14" fill="${solved ? "#16A34A" : "#F59E0B"}" fill-opacity="0.32" stroke="#D97706" stroke-width="2"/>
          <text x="292" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="13" font-weight="800">${solved ? `S = ${v.triArea}` : `S□ = ${v.rectArea}`}</text>
        `;
      }
      return `
        <rect x="140" y="10" width="75" height="75" fill="none" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.4"/>
        <polygon points="155,10 215,25 200,85 140,70" fill="${solved ? "#16A34A" : "#0D9488"}" fill-opacity="0.28" stroke="#0D9488" stroke-width="2.2"/>
        <text x="282" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="13" font-weight="800">${solved ? `4²+1² = ${v.area}` : "5×5 grid"}</text>
      `;
    }

    // 7. Interactive Water Jugs
    if (v.type === "waterJugs") {
      const capA = v.capA || 5;
      const capB = v.capB || 3;
      const curA = solved ? (v.solA ?? 0) : (state.jugA ?? capA);
      const curB = solved ? (v.solB ?? 0) : (state.jugB ?? 0);
      const hA = Math.round((curA / capA) * 52);
      const hB = Math.round((curB / capB) * 44);
      return `
        <g data-jug-action="pourAtoB" style="cursor:pointer;">
          <rect x="82" y="18" width="54" height="58" rx="6" fill="none" stroke="#2563EB" stroke-width="2.2"/>
          <rect x="84" y="${74 - hA}" width="50" height="${hA}" rx="4" fill="#3B82F6" fill-opacity="0.45"/>
          <text x="109" y="50" text-anchor="middle" fill="currentColor" font-size="12" font-weight="800">${curA}/${capA}L</text>
        </g>
        <text x="164" y="50" text-anchor="middle" fill="#0D9488" font-size="16" font-weight="800">⇄</text>
        <g data-jug-action="pourBtoA" style="cursor:pointer;">
          <rect x="192" y="26" width="46" height="50" rx="6" fill="none" stroke="#0D9488" stroke-width="2.2"/>
          <rect x="194" y="${74 - hB}" width="42" height="${hB}" rx="4" fill="#14B8A6" fill-opacity="0.45"/>
          <text x="215" y="54" text-anchor="middle" fill="currentColor" font-size="11.5" font-weight="800">${curB}/${capB}L</text>
        </g>
        <text x="296" y="48" text-anchor="middle" fill="${solved ? (v.impossible ? "#DC2626" : "#16A34A") : "#D97706"}" font-size="12.5" font-weight="800">${v.impossible && solved ? "∅" : `🎯 ${v.target} L`}</text>
      `;
    }

    // 8. Spatial Reasoning
    if (v.type === "cubeNet") {
      const cells = [
        [1, 0, 1], [0, 1, 2], [1, 1, 3], [2, 1, 4], [3, 1, 5], [1, 2, 6]
      ];
      return cells.map(([c, r, num]) => {
        const hi = num === v.highlightA || (solved && num === v.highlightB);
        const fill = num === v.highlightA ? "#2563EB" : (solved && num === v.highlightB ? "#16A34A" : "#94A3B8");
        return `<rect x="${120 + c * 26}" y="${8 + r * 25}" width="24" height="23" rx="3" fill="${fill}" fill-opacity="${hi ? 0.36 : 0.12}" stroke="${fill}" stroke-width="1.5"/><text x="${132 + c * 26}" y="${24 + r * 25}" text-anchor="middle" fill="currentColor" font-size="11" font-weight="800">${num}</text>`;
      }).join("");
    }

    if (v.type === "gears") {
      const coords = v.ring ? [[145, 58, 22], [195, 58, 22], [170, 22, 22]]
        : (v.count === 2 ? [[138, 46, 28], [194, 46, 16]] : [[116, 46, 22], [164, 46, 22], [212, 46, 22]]);
      let out = coords.map(([cx, cy, r], i) => `
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${i % 2 === 0 ? "#2563EB" : "#0D9488"}" fill-opacity="0.16" stroke="${i % 2 === 0 ? "#2563EB" : "#0D9488"}" stroke-width="2.4" stroke-dasharray="6 3"/>
        <circle cx="${cx}" cy="${cy}" r="5" fill="currentColor" fill-opacity="0.35"/>
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="currentColor" font-size="11" font-weight="800">${v.ring ? (solved ? "✕" : i + 1) : (i % 2 === 0 ? "↻" : "↺")}</text>
      `).join("");
      if (v.teethA) {
        out += `<text x="285" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="12" font-weight="800">${v.teethA}:${v.teethB}${solved ? " = 3×" : ""}</text>`;
      }
      return out;
    }

    if (v.type === "gridPaths" || v.type === "antCube" || v.type === "projection") {
      if (v.type === "gridPaths") {
        let out = "";
        for (let r = 0; r <= 2; r++) out += `<line x1="115" y1="${18 + r * 28}" x2="235" y2="${18 + r * 28}" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.6"/>`;
        for (let c = 0; c <= 3; c++) out += `<line x1="${115 + c * 40}" y1="18" x2="${115 + c * 40}" y2="74" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.6"/>`;
        out += `<circle cx="115" cy="74" r="5" fill="#2563EB"/><circle cx="235" cy="18" r="5" fill="#16A34A"/>`;
        if (solved) out += `<path class="${animClass}" d="M115 74 L195 74 L195 46 L235 46 L235 18" fill="none" stroke="#16A34A" stroke-width="3"/>`;
        return out + `<text x="294" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="12" font-weight="800">${solved ? "C(5,2)=10" : "→ / ↑"}</text>`;
      }
      if (v.type === "antCube") {
        return `
          <rect x="96" y="20" width="60" height="52" fill="#2563EB" fill-opacity="0.14" stroke="#2563EB" stroke-width="1.8"/>
          <rect x="156" y="20" width="60" height="52" fill="#0D9488" fill-opacity="0.14" stroke="#0D9488" stroke-width="1.8"/>
          <line class="${animClass}" x1="96" y1="72" x2="216" y2="20" stroke="${solved ? "#16A34A" : "#F59E0B"}" stroke-width="2.6" stroke-dasharray="${solved ? "" : "4 3"}"/>
          <circle cx="96" cy="72" r="4.5" fill="#2563EB"/><circle cx="216" cy="20" r="4.5" fill="#16A34A"/>
          <text x="284" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="13" font-weight="800">${solved ? "√(2²+1²)=√5" : "2 × 1"}</text>
        `;
      }
      // projection
      if (v.solid === "cylinder") {
        return `<ellipse cx="140" cy="24" rx="28" ry="9" fill="#2563EB" fill-opacity="0.2" stroke="#2563EB" stroke-width="2"/><path d="M112 24 L112 68 A28 9 0 0 0 168 68 L168 24" fill="#2563EB" fill-opacity="0.12" stroke="#2563EB" stroke-width="2"/><text x="200" y="50" font-size="16" fill="currentColor">→</text><rect x="228" y="22" width="46" height="50" fill="${solved ? "#16A34A" : "#94A3B8"}" fill-opacity="0.22" stroke="${solved ? "#16A34A" : "currentColor"}" stroke-width="2"/>`;
      }
      if (v.solid === "cone") {
        return `<ellipse cx="140" cy="68" rx="28" ry="8" fill="#0D9488" fill-opacity="0.2" stroke="#0D9488" stroke-width="2"/><path d="M112 68 L140 16 L168 68" fill="#0D9488" fill-opacity="0.14" stroke="#0D9488" stroke-width="2"/><text x="200" y="50" font-size="16" fill="currentColor">→</text><polygon points="224,70 250,18 276,70" fill="${solved ? "#16A34A" : "#94A3B8"}" fill-opacity="0.22" stroke="${solved ? "#16A34A" : "currentColor"}" stroke-width="2"/>`;
      }
      return `<rect x="86" y="18" width="188" height="54" rx="10" fill="#2563EB" fill-opacity="0.12" stroke="#2563EB" stroke-width="1.8"/><text x="180" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="15" font-weight="800">${v.solid === "euler" ? (solved ? "8 − 12 + 6 = 2" : "V − E + F = 2") : (solved ? "1 × (2L)" : "∞ Möbius 180°")}</text>`;
    }

    // 9. Logic Diagrams
    if (v.type === "logicDiagram") {
      if (v.kind === "handshakes") {
        const pts = Array.from({ length: 5 }, (_, i) => {
          const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
          return [155 + 32 * Math.cos(a), 46 + 32 * Math.sin(a)];
        });
        let lines = "";
        for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
          lines += `<line x1="${pts[i][0].toFixed(1)}" y1="${pts[i][1].toFixed(1)}" x2="${pts[j][0].toFixed(1)}" y2="${pts[j][1].toFixed(1)}" stroke="${solved ? "#16A34A" : "#2563EB"}" stroke-opacity="0.5" stroke-width="1.4"/>`;
        }
        return lines + pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#F59E0B"/>`).join("") + `<text x="275" y="50" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="13" font-weight="800">${solved ? "5·4/2 = 10" : "5 🤝"}</text>`;
      }
      if (v.kind === "snail") {
        return `<line x1="130" y1="78" x2="130" y2="12" stroke="#0D9488" stroke-width="4" stroke-linecap="round"/><text x="148" y="20" fill="currentColor" font-size="11" font-weight="700">5m</text><text x="148" y="54" fill="#2563EB" font-size="11" font-weight="700">+3m / −2m</text><circle class="${animClass}" cx="130" cy="${solved ? 16 : 62}" r="6" fill="${solved ? "#16A34A" : "#F59E0B"}"/>`;
      }
      const badge = {
        pigeonhole: solved ? "2 + 1 = 3" : "5 ⚪ + 5 ⚫",
        river: solved ? "🐐 →" : "🐺 🐐 🥬 | 🚣",
        bridge: solved ? "2+1+10+2+2 = 17" : "🔦 1 · 2 · 5 · 10",
        bracket: solved ? "32 − 1 = 31" : "🏆 32 → 1",
        knights: solved ? "A: ✕ • B: ✓" : "A: «Both lie»",
        calendar: solved ? "100 ≡ 2 (mod 7)" : "+100 days"
      }[v.kind] || "Logic";
      return `<rect x="52" y="18" width="256" height="54" rx="10" fill="#2563EB" fill-opacity="0.10" stroke="#2563EB" stroke-width="1.6"/><text class="${animClass}" x="180" y="51" text-anchor="middle" fill="${solved ? "#16A34A" : "currentColor"}" font-size="15" font-weight="800">${escapeHtml(badge)}</text>`;
    }

    return `<rect x="20" y="14" width="320" height="62" rx="10" fill="#2563EB" fill-opacity="0.08"/>`;
  }

  /* =========================================================================
     Challenge Engine Controller
     ========================================================================= */

  function createChallengeEngine(options) {
    const bank = window.KAAOrayChallengeBank;
    const dom = options.dom;
    let lang = options.lang || "kaa";
    let tFn = options.t || ((k) => k);
    const onToggleFullscreen = options.onToggleFullscreen || (() => {});

    let progress = loadProgress();
    let pool = bank.getByGradeBand(progress.gradeBand);
    let dailyInfo = bank.getDailyChallenge(progress.gradeBand);
    let currentIndex = dailyInfo.index;

    let phase = "idle"; // "idle" | "running" | "answered" | "timeout"
    let remainingMs = DURATION_MS;
    let startedAt = 0;
    let timerId = 0;
    let selectedOption = -1;
    let lastPoints = 0;
    let lastDuplicate = false;
    let showSolution = false;
    let isTabActive = false;
    let isHomeVisible = true;
    let destroyed = false;

    // Interactive widget ephemeral state per puzzle
    let widgetState = {
      toggledSticks: [],
      mirrorCells: [],
      cubeXray: false,
      jugA: null,
      jugB: null
    };

    function resetWidgetState(ch) {
      const v = (ch && ch.visual) || {};
      widgetState = {
        toggledSticks: [],
        mirrorCells: [],
        cubeXray: false,
        jugA: v.type === "waterJugs" ? (v.capA || 5) : null,
        jugB: v.type === "waterJugs" ? 0 : null
      };
    }

    function currentChallenge() {
      return pool[currentIndex] || bank.CHALLENGES[0];
    }

    function stopTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = 0;
      }
    }

    function updateTimerDisplay() {
      if (!dom.timerBadge) return;
      if (progress.untimed) {
        dom.timerBadge.textContent = "∞";
        dom.timerBadge.classList.remove("is-urgent");
        return;
      }
      const sec = Math.max(0, Math.ceil(remainingMs / 1000));
      dom.timerBadge.textContent = `${sec}s`;
      dom.timerBadge.classList.toggle("is-urgent", phase === "running" && sec <= 10);
    }

    function startTimer() {
      stopTimer();
      remainingMs = DURATION_MS;
      startedAt = performance.now();
      updateTimerDisplay();
      if (progress.untimed) return;

      timerId = setInterval(() => {
        if (destroyed || phase !== "running" || document.hidden || !isTabActive || !isHomeVisible) return;
        const elapsed = performance.now() - startedAt;
        remainingMs = Math.max(0, DURATION_MS - elapsed);
        updateTimerDisplay();
        if (remainingMs <= 0) {
          stopTimer();
          phase = "timeout";
          showSolution = true;
          progress.streak = 0;
          saveProgress(progress);
          playTone("bad", progress.sound);
          render();
        }
      }, 100);
    }

    function startChallenge() {
      if (phase === "running") return;
      const ch = currentChallenge();
      resetWidgetState(ch);
      phase = "running";
      selectedOption = -1;
      lastPoints = 0;
      lastDuplicate = false;
      showSolution = false;
      startTimer();
      render();
    }

    function submitOption(optIdx) {
      if (phase !== "running") return;
      stopTimer();
      const ch = currentChallenge();
      selectedOption = optIdx;
      phase = "answered";
      showSolution = true;

      const isCorrect = optIdx === ch.answerIndex;
      if (isCorrect) {
        const alreadySolved = progress.solvedIds.includes(ch.id);
        if (alreadySolved) {
          lastPoints = 0;
          lastDuplicate = true;
        } else {
          const base = BASE_POINTS[ch.gradeBand] || 10;
          const bonus = progress.untimed ? 0 : Math.max(1, Math.ceil(remainingMs / 12000));
          lastPoints = base + bonus;
          lastDuplicate = false;
          progress.score += lastPoints;
          progress.streak += 1;
          if (progress.streak > progress.bestStreak) progress.bestStreak = progress.streak;
          progress.solvedIds.push(ch.id);
          saveProgress(progress);
        }
        playTone("ok", progress.sound);
      } else {
        lastPoints = 0;
        lastDuplicate = false;
        progress.streak = 0;
        saveProgress(progress);
        playTone("bad", progress.sound);
      }
      render();
    }

    function selectGradeBand(band) {
      if (!GRADE_BANDS.includes(band) || band === progress.gradeBand) return;
      stopTimer();
      progress.gradeBand = band;
      saveProgress(progress);
      pool = bank.getByGradeBand(band);
      dailyInfo = bank.getDailyChallenge(band);
      currentIndex = dailyInfo.index;
      phase = "idle";
      remainingMs = DURATION_MS;
      selectedOption = -1;
      showSolution = false;
      resetWidgetState(currentChallenge());
      render();
    }

    function goPuzzle(delta) {
      stopTimer();
      currentIndex = ((currentIndex + delta) % pool.length + pool.length) % pool.length;
      phase = "idle";
      remainingMs = DURATION_MS;
      selectedOption = -1;
      lastPoints = 0;
      lastDuplicate = false;
      showSolution = false;
      resetWidgetState(currentChallenge());
      render();
    }

    function toggleUntimed() {
      progress.untimed = !progress.untimed;
      saveProgress(progress);
      if (phase === "running") {
        if (progress.untimed) stopTimer();
        else startTimer();
      }
      render();
    }

    function toggleSound() {
      progress.sound = !progress.sound;
      saveProgress(progress);
      render();
    }

    function handleVisualClick(e) {
      const ch = currentChallenge();
      if (!ch || !ch.visual) return;
      const stickEl = e.target.closest("[data-stick-idx]");
      if (stickEl) {
        const idx = Number(stickEl.getAttribute("data-stick-idx"));
        const pos = widgetState.toggledSticks.indexOf(idx);
        if (pos >= 0) widgetState.toggledSticks.splice(pos, 1);
        else widgetState.toggledSticks.push(idx);
        renderVisualOnly();
        return;
      }
      const mirrorEl = e.target.closest("[data-mirror-cell]");
      if (mirrorEl) {
        const key = mirrorEl.getAttribute("data-mirror-cell");
        const pos = widgetState.mirrorCells.indexOf(key);
        if (pos >= 0) widgetState.mirrorCells.splice(pos, 1);
        else widgetState.mirrorCells.push(key);
        renderVisualOnly();
        return;
      }
      if (e.target.closest("[data-cube-xray]")) {
        widgetState.cubeXray = !widgetState.cubeXray;
        renderVisualOnly();
        return;
      }
      const jugEl = e.target.closest("[data-jug-action]");
      if (jugEl && ch.visual.type === "waterJugs") {
        const act = jugEl.getAttribute("data-jug-action");
        const capA = ch.visual.capA || 5;
        const capB = ch.visual.capB || 3;
        if (act === "pourAtoB") {
          if (widgetState.jugA === 0) widgetState.jugA = capA;
          else {
            const move = Math.min(widgetState.jugA, capB - widgetState.jugB);
            widgetState.jugA -= move;
            widgetState.jugB += move;
          }
        } else {
          if (widgetState.jugB === capB) widgetState.jugB = 0;
          else {
            const move = Math.min(widgetState.jugB, capA - widgetState.jugA);
            widgetState.jugB -= move;
            widgetState.jugA += move;
          }
        }
        renderVisualOnly();
      }
    }

    function renderVisualOnly() {
      if (!dom.visualSvg) return;
      const ch = currentChallenge();
      dom.visualSvg.innerHTML = renderVisualSvg(ch, {
        ...widgetState,
        showSolution
      });
    }

    function render() {
      const ch = currentChallenge();
      const loc = ch.text[lang] || ch.text.kaa;
      const catObj = bank.CATEGORIES.find((c) => c.id === ch.category);
      const catLabel = catObj ? (catObj.label[lang] || catObj.label.kaa) : ch.category;
      const isDaily = currentIndex === dailyInfo.index;
      const isSolvedBefore = progress.solvedIds.includes(ch.id);

      // Grade pills
      if (dom.gradeGroup) {
        dom.gradeGroup.querySelectorAll("[data-ch-grade]").forEach((btn) => {
          const active = btn.getAttribute("data-ch-grade") === progress.gradeBand;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
      }

      if (dom.metaBadge) {
        const dailyTxt = isDaily ? `★ ${tFn("home.oray.dailyChallenge") || "Kúnlik"} • ` : "";
        dom.metaBadge.textContent = `${dailyTxt}${catLabel} · ${ch.id}${isSolvedBefore ? " ✓" : ""}`;
      }

      if (dom.scoreBadge) {
        dom.scoreBadge.textContent = `★ ${progress.score} • ${progress.solvedIds.length}/${bank.CHALLENGES.length}`;
      }

      if (dom.untimedBtn) {
        dom.untimedBtn.classList.toggle("is-active", progress.untimed);
        dom.untimedBtn.setAttribute("aria-pressed", String(progress.untimed));
        dom.untimedBtn.textContent = progress.untimed
          ? (tFn("home.oray.untimedOn") || "∞ Shınıǵıw")
          : (tFn("home.oray.timedMode") || "⏱ 60s");
      }

      if (dom.soundBtn) {
        dom.soundBtn.setAttribute("aria-pressed", String(progress.sound));
        dom.soundBtn.textContent = progress.sound ? "🔊" : "🔇";
        dom.soundBtn.title = progress.sound
          ? (tFn("home.oray.soundOn") || "Ses ashıq")
          : (tFn("home.oray.soundOff") || "Ses óshik");
      }

      if (dom.promptEl) {
        dom.promptEl.textContent = `${loc.title}: ${loc.prompt}`;
      }

      renderVisualOnly();
      updateTimerDisplay();

      // Complex puzzle fullscreen hint button visibility
      if (dom.complexFsBtn) {
        dom.complexFsBtn.hidden = !ch.complex;
      }

      // Action zone: idle shows explicit Start; running shows options; answered/timeout shows feedback + explanation + Next
      if (dom.startWrap) dom.startWrap.hidden = phase !== "idle";
      if (dom.optionsWrap) {
        dom.optionsWrap.hidden = phase === "idle";
        dom.optionsWrap.innerHTML = ch.options.map((opt, idx) => {
          const label = typeof opt === "object" ? (opt[lang] || opt.kaa) : opt;
          let cls = "mk-ch-opt";
          if (phase === "answered" || phase === "timeout") {
            if (idx === ch.answerIndex) cls += " is-correct";
            else if (idx === selectedOption) cls += " is-wrong";
          }
          const disabled = phase !== "running" ? " disabled" : "";
          return `<button type="button" class="${cls}" data-ch-opt="${idx}"${disabled}>${escapeHtml(label)}</button>`;
        }).join("");
      }

      if (dom.feedbackEl) {
        if (phase === "answered" || phase === "timeout") {
          dom.feedbackEl.hidden = false;
          const correct = phase === "answered" && selectedOption === ch.answerIndex;
          dom.feedbackEl.classList.toggle("is-ok", correct);
          dom.feedbackEl.classList.toggle("is-bad", !correct);
          let statusLine = "";
          if (phase === "timeout") {
            statusLine = tFn("home.oray.timeUp") || "⏰ Waqıt tamamlandı!";
          } else if (correct) {
            statusLine = lastDuplicate
              ? (tFn("home.oray.solvedDuplicate") || "✅ Durıs! (Qayta shınıǵıw: +0)")
              : `${tFn("home.oray.solvedOk") || "✅ Durıs!"} +${lastPoints}`;
          } else {
            statusLine = tFn("home.oray.solvedWrong") || "❌ Qáte!";
          }
          dom.feedbackEl.innerHTML = `<strong>${escapeHtml(statusLine)}</strong> <span>${escapeHtml(loc.explanation)}</span>`;
        } else {
          dom.feedbackEl.hidden = true;
          dom.feedbackEl.textContent = "";
        }
      }
    }

    // Bind events with cleanup
    const cleanups = [];
    const on = (el, evt, fn) => {
      if (!el) return;
      el.addEventListener(evt, fn);
      cleanups.push(() => el.removeEventListener(evt, fn));
    };

    on(dom.startBtn, "click", startChallenge);
    on(dom.prevBtn, "click", () => goPuzzle(-1));
    on(dom.nextBtn, "click", () => goPuzzle(1));
    on(dom.untimedBtn, "click", toggleUntimed);
    on(dom.soundBtn, "click", toggleSound);
    on(dom.fsBtn, "click", () => onToggleFullscreen());
    on(dom.complexFsBtn, "click", () => onToggleFullscreen());
    on(dom.visualSvg, "click", handleVisualClick);

    on(dom.gradeGroup, "click", (e) => {
      const btn = e.target.closest("[data-ch-grade]");
      if (btn) selectGradeBand(btn.getAttribute("data-ch-grade"));
    });

    on(dom.optionsWrap, "click", (e) => {
      const btn = e.target.closest("[data-ch-opt]");
      if (btn && !btn.disabled) submitOption(Number(btn.getAttribute("data-ch-opt")));
    });

    resetWidgetState(currentChallenge());
    render();

    return {
      render,
      start: startChallenge,
      submitOption,
      selectGradeBand,
      next: () => goPuzzle(1),
      prev: () => goPuzzle(-1),
      toggleUntimed,
      toggleSound,
      pause() {
        if (phase === "running" && !progress.untimed && startedAt) {
          remainingMs = Math.max(0, DURATION_MS - (performance.now() - startedAt));
        }
        stopTimer();
      },
      setContext({ lang: nextLang, t }) {
        if (nextLang) lang = nextLang;
        if (t) tFn = t;
        render();
      },
      setTabActive(active) {
        isTabActive = Boolean(active);
        if (!isTabActive) {
          this.pause();
        } else if (phase === "running" && !progress.untimed && remainingMs > 0) {
          startedAt = performance.now() - (DURATION_MS - remainingMs);
          if (!timerId) {
            timerId = setInterval(() => {
              if (destroyed || phase !== "running" || document.hidden || !isTabActive || !isHomeVisible) return;
              remainingMs = Math.max(0, DURATION_MS - (performance.now() - startedAt));
              updateTimerDisplay();
              if (remainingMs <= 0) {
                stopTimer();
                phase = "timeout";
                showSolution = true;
                progress.streak = 0;
                saveProgress(progress);
                playTone("bad", progress.sound);
                render();
              }
            }, 100);
          }
        }
        render();
      },
      setHomeVisible(visible) {
        isHomeVisible = Boolean(visible);
        if (!isHomeVisible) this.pause();
      },
      onVisibilityChange(hidden) {
        if (hidden) this.pause();
      },
      getState() {
        const ch = currentChallenge();
        return {
          totalBankCount: bank.CHALLENGES.length,
          poolCount: pool.length,
          currentId: ch.id,
          category: ch.category,
          gradeBand: progress.gradeBand,
          phase,
          remainingMs,
          timerActive: Boolean(timerId),
          untimed: progress.untimed,
          sound: progress.sound,
          score: progress.score,
          streak: progress.streak,
          solvedCount: progress.solvedIds.length,
          solvedIds: progress.solvedIds.slice(),
          showSolution,
          lastPoints,
          lastDuplicate
        };
      },
      destroy() {
        destroyed = true;
        stopTimer();
        cleanups.forEach((fn) => fn());
      }
    };
  }

  window.KAAOrayChallengeEngine = {
    STORAGE_KEY,
    DURATION_MS,
    createChallengeEngine
  };
})();

