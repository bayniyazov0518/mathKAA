/**
 * MathKAA — Universal Lab Engine (KAALab Phase 01)
 * Reusable modular UI & pedagogical engines:
 * LabLayout, LabHeader, SimulationWorkspace, ParameterPanel, AnimationController,
 * FormulaRenderer, ExperimentPanel, ChallengePanel, TeacherPanel, AssessmentEngine,
 * FullscreenController, ExportController, ErrorHandler.
 */
(function () {
  "use strict";

  const LEARNING_MODES = ["explore", "guided", "experiment", "challenge", "teacher", "assessment"];
  const PEDAGOGY_FLOW = ["visualize", "manipulate", "predict", "experiment", "analyze", "conclude"];

  const engineState = {
    mode: "explore",
    dockTab: "theory",
    paramCollapsed: false,
    zoom: 1,
    speed: 1,
    playing: false,
    stepIndex: 0,
    rafId: null,
    lastTick: 0,
    undoStacks: {},
    redoStacks: {},
    experimentLogs: {},
    quizAnswers: {},
    originContext: null // e.g. { type: "lesson"|"board"|"eboard", lessonId, title }
  };

  const ErrorHandler = {
    mountSafe(fn, el) {
      if (window.CentralLabRegistry && window.CentralLabRegistry.mountLabSafe) {
        return window.CentralLabRegistry.mountLabSafe(fn, el);
      }
      try {
        return fn();
      } catch (err) {
        if (el) el.innerHTML = `<div class="insight-box" style="color:var(--danger);">${String(err.message || err)}</div>`;
        return null;
      }
    }
  };

  const FormulaRenderer = {
    render(latex, fallbackText) {
      if (window.MathEngine && typeof window.MathEngine.renderFormulaHtml === "function") {
        return window.MathEngine.renderFormulaHtml(latex || fallbackText || "");
      }
      return `<code>${String(fallbackText || latex || "").replace(/</g, "&lt;")}</code>`;
    }
  };

  function getLang() {
    return (document.documentElement && document.documentElement.lang) || "kaa";
  }

  function tr(tFn, key, fb = "") {
    if (typeof tFn === "function") {
      const v = tFn(key);
      if (v && v !== key) return v;
    }
    return fb || key;
  }

  const HistoryManager = {
    push(labId, paramsSnapshot) {
      if (!labId) return;
      engineState.undoStacks[labId] = engineState.undoStacks[labId] || [];
      const stack = engineState.undoStacks[labId];
      const serialized = JSON.stringify(paramsSnapshot);
      if (stack.length && JSON.stringify(stack[stack.length - 1]) === serialized) return;
      stack.push(JSON.parse(serialized));
      if (stack.length > 30) stack.shift();
      engineState.redoStacks[labId] = [];
    },
    canUndo(labId) {
      return Boolean(engineState.undoStacks[labId] && engineState.undoStacks[labId].length > 0);
    },
    canRedo(labId) {
      return Boolean(engineState.redoStacks[labId] && engineState.redoStacks[labId].length > 0);
    },
    undo(labId, currentParams) {
      const stack = engineState.undoStacks[labId];
      if (!stack || !stack.length) return null;
      engineState.redoStacks[labId] = engineState.redoStacks[labId] || [];
      engineState.redoStacks[labId].push(JSON.parse(JSON.stringify(currentParams)));
      return stack.pop();
    },
    redo(labId, currentParams) {
      const rStack = engineState.redoStacks[labId];
      if (!rStack || !rStack.length) return null;
      engineState.undoStacks[labId] = engineState.undoStacks[labId] || [];
      engineState.undoStacks[labId].push(JSON.parse(JSON.stringify(currentParams)));
      return rStack.pop();
    }
  };

  const AnimationController = {
    stop() {
      engineState.playing = false;
      if (engineState.rafId) {
        cancelAnimationFrame(engineState.rafId);
        engineState.rafId = null;
      }
    },
    toggle(onStepTick, onUiSync) {
      if (engineState.playing) {
        this.stop();
        if (onUiSync) onUiSync();
        return;
      }
      engineState.playing = true;
      engineState.lastTick = performance.now();
      if (onUiSync) onUiSync();
      const loop = (now) => {
        if (!engineState.playing) return;
        const elapsed = now - engineState.lastTick;
        const interval = 650 / Math.max(0.5, engineState.speed);
        if (elapsed >= interval) {
          engineState.lastTick = now;
          engineState.stepIndex = (engineState.stepIndex + 1) % 12;
          if (onStepTick) onStepTick(engineState.stepIndex);
        }
        engineState.rafId = requestAnimationFrame(loop);
      };
      engineState.rafId = requestAnimationFrame(loop);
    },
    step(delta, onStepTick, onUiSync) {
      this.stop();
      engineState.stepIndex = (engineState.stepIndex + delta + 12) % 12;
      if (onStepTick) onStepTick(engineState.stepIndex);
      if (onUiSync) onUiSync();
    },
    setSpeed(spd) {
      engineState.speed = Number(spd) || 1;
    }
  };

  const FullscreenController = {
    toggle(shellId, labState, onSync) {
      const shell = document.getElementById(shellId);
      if (!shell) return;
      if (document.fullscreenElement === shell) {
        labState.fullscreen = false;
        document.exitFullscreen().catch(() => {});
        if (onSync) onSync();
        return;
      }
      if (labState.fullscreen) {
        labState.fullscreen = false;
        if (onSync) onSync();
        return;
      }
      if (shell.requestFullscreen) {
        shell.requestFullscreen()
          .then(() => {
            labState.fullscreen = true;
            if (onSync) onSync();
          })
          .catch(() => {
            labState.fullscreen = true;
            if (onSync) onSync();
          });
      } else {
        labState.fullscreen = true;
        if (onSync) onSync();
      }
    }
  };

  const ExportController = {
    exportPng(canvasId, labId) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return false;
      const a = document.createElement("a");
      a.download = `mathkaa-kaalab-${labId}-${Date.now()}.png`;
      a.href = canvas.toDataURL("image/png");
      document.body.appendChild(a);
      a.click();
      a.remove();
      return true;
    },
    exportStateJson(labId, params) {
      const blob = new Blob([JSON.stringify({ labId, timestamp: new Date().toISOString(), params }, null, 2)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mathkaa-${labId}-state.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return true;
    }
  };

  const LabHeader = {
    render(container, opts) {
      if (!container) return;
      const { regEntry, activeLabId, tFn, escFn, onModeChange, onReturnOrigin } = opts;
      const lang = getLang();
      const cat = regEntry && window.CentralLabRegistry ? window.CentralLabRegistry.getCategoryById(regEntry.categoryId) : null;
      const catName = cat ? cat[lang] || cat.kaa : "";
      const trLab = (regEntry && regEntry.translations && (regEntry.translations[lang] || regEntry.translations.kaa)) || {};
      const title = trLab.title || tr(tFn, `visuals.labs.items.${activeLabId}.title`, activeLabId);
      const idCode = (regEntry && regEntry.id) || activeLabId;
      const objectives = (regEntry && regEntry.learningObjectives && (regEntry.learningObjectives[lang] || regEntry.learningObjectives.kaa)) || [];

      const activeStageMap = {
        explore: 0,
        guided: 1,
        experiment: 3,
        challenge: 2,
        teacher: 4,
        assessment: 5
      };
      const highlightIdx = activeStageMap[engineState.mode] ?? 0;

      const returnBtnHtml = engineState.originContext
        ? `<button type="button" class="btn btn-sm btn-outline" id="btnLabReturnToOrigin">${escFn(tr(tFn, "visuals.engine.returnOriginBtn", "← Sabaqqa qaytıw"))}</button>`
        : "";

      container.innerHTML = `
        <div class="lab-hdr-top">
          <div class="lab-hdr-title-group">
            <span class="badge badge-blue">${escFn(idCode)}</span>
            ${catName ? `<span class="badge badge-emerald">${escFn(catName)}</span>` : ""}
            <h2 class="lab-hdr-title">${escFn(title)}</h2>
          </div>
          <div class="lab-hdr-actions">
            ${returnBtnHtml}
            <button type="button" class="btn btn-sm btn-outline" id="btnToggleParamPanel" aria-expanded="${!engineState.paramCollapsed}">
              ${escFn(engineState.paramCollapsed ? tr(tFn, "visuals.engine.showParams", "Parametrlerdi ashıw") : tr(tFn, "visuals.engine.hideParams", "Paneldi jıynaw"))}
            </button>
          </div>
        </div>
        ${
          objectives.length
            ? `<div class="lab-hdr-objectives">${objectives.map((o) => `<span class="lab-obj-chip">🎯 ${escFn(o)}</span>`).join("")}</div>`
            : ""
        }
        <div class="lab-hdr-modes-row">
          <div class="lab-modes-pills" role="tablist" aria-label="Learning Modes">
            ${LEARNING_MODES.map(
              (m) =>
                `<button type="button" class="env-tab${engineState.mode === m ? " active" : ""}" data-engine-mode="${m}">${escFn(
                  tr(tFn, `visuals.engine.modes.${m}`, m)
                )}</button>`
            ).join("")}
          </div>
          <div class="lab-pedagogy-flow" aria-label="Pedagogy Stages">
            ${PEDAGOGY_FLOW.map(
              (st, idx) =>
                `<span class="lab-ped-step${idx === highlightIdx ? " is-active" : ""}">${escFn(
                  tr(tFn, `visuals.engine.flow.${st}`, st)
                )}</span>`
            ).join('<span class="lab-ped-arrow">→</span>')}
          </div>
        </div>`;

      container.querySelectorAll("[data-engine-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          engineState.mode = btn.dataset.engineMode;
          const tabMap = {
            explore: "theory",
            guided: "theory",
            experiment: "experiment",
            challenge: "challenge",
            teacher: "teacher",
            assessment: "assessment"
          };
          engineState.dockTab = tabMap[engineState.mode] || "theory";
          if (onModeChange) onModeChange(engineState.mode);
        });
      });

      const retBtn = document.getElementById("btnLabReturnToOrigin");
      if (retBtn && onReturnOrigin) {
        retBtn.addEventListener("click", () => onReturnOrigin(engineState.originContext));
      }

      const collapseBtn = document.getElementById("btnToggleParamPanel");
      if (collapseBtn) {
        collapseBtn.addEventListener("click", () => {
          engineState.paramCollapsed = !engineState.paramCollapsed;
          const ws = document.querySelector(".visual-workspace");
          if (ws) ws.classList.toggle("params-collapsed", engineState.paramCollapsed);
          collapseBtn.setAttribute("aria-expanded", String(!engineState.paramCollapsed));
          collapseBtn.textContent = engineState.paramCollapsed
            ? tr(tFn, "visuals.engine.showParams", "Parametrlerdi ashıw")
            : tr(tFn, "visuals.engine.hideParams", "Paneldi jıynaw");
        });
      }
    }
  };

  const SimulationWorkspace = {
    renderToolbar(container, opts) {
      if (!container) return;
      const { activeLabId, caps, tFn, escFn, onUndo, onRedo, onPlayToggle, onPrevStep, onNextStep, onSpeedChange, onZoomDelta, onExportPng } = opts;
      const c = caps || {};
      const parts = [];

      if (c.undoRedo) {
        parts.push(
          `<button type="button" class="btn btn-sm btn-outline" id="btnLabUndo" ${HistoryManager.canUndo(activeLabId) ? "" : "disabled"} title="Undo">↶</button>`,
          `<button type="button" class="btn btn-sm btn-outline" id="btnLabRedo" ${HistoryManager.canRedo(activeLabId) ? "" : "disabled"} title="Redo">↷</button>`
        );
      }
      if (c.playPause) {
        parts.push(
          `<button type="button" class="btn btn-sm btn-primary" id="btnLabPlayPause">${engineState.playing ? "⏸" : "▶"} ${escFn(
            tr(tFn, engineState.playing ? "visuals.engine.pause" : "visuals.engine.play", engineState.playing ? "Pauza" : "Animaciya")
          )}</button>`
        );
      }
      if (c.stepNav) {
        parts.push(
          `<button type="button" class="btn btn-sm btn-outline" id="btnLabPrevStep" title="Prev">⏮</button>`,
          `<button type="button" class="btn btn-sm btn-outline" id="btnLabNextStep" title="Next">⏭</button>`
        );
      }
      if (c.speed) {
        parts.push(
          `<select id="labSpeedSelect" class="form-control lab-mini-select" aria-label="Animation Speed">
            ${[0.5, 1, 2].map((s) => `<option value="${s}" ${engineState.speed === s ? "selected" : ""}>${s}x</option>`).join("")}
          </select>`
        );
      }
      if (c.zoom) {
        parts.push(
          `<button type="button" class="btn btn-sm btn-outline" id="btnLabZoomOut" title="Zoom Out">－</button>`,
          `<span class="lab-zoom-badge">${Math.round(engineState.zoom * 100)}%</span>`,
          `<button type="button" class="btn btn-sm btn-outline" id="btnLabZoomIn" title="Zoom In">＋</button>`
        );
      }
      if (c.dragDrop) {
        parts.push(`<span class="badge badge-amber lab-drag-chip">✋ ${escFn(tr(tFn, "visuals.engine.dragHint", "Súyrew"))}</span>`);
      }
      parts.push(`<button type="button" class="btn btn-sm btn-outline" id="btnLabExportPng">📷 PNG</button>`);

      container.innerHTML = parts.join("");

      const uBtn = document.getElementById("btnLabUndo");
      if (uBtn && onUndo) uBtn.addEventListener("click", onUndo);
      const rBtn = document.getElementById("btnLabRedo");
      if (rBtn && onRedo) rBtn.addEventListener("click", onRedo);
      const pBtn = document.getElementById("btnLabPlayPause");
      if (pBtn && onPlayToggle) pBtn.addEventListener("click", onPlayToggle);
      const prBtn = document.getElementById("btnLabPrevStep");
      if (prBtn && onPrevStep) prBtn.addEventListener("click", onPrevStep);
      const nxBtn = document.getElementById("btnLabNextStep");
      if (nxBtn && onNextStep) nxBtn.addEventListener("click", onNextStep);
      const spSel = document.getElementById("labSpeedSelect");
      if (spSel && onSpeedChange) spSel.addEventListener("change", () => onSpeedChange(Number(spSel.value)));
      const ziBtn = document.getElementById("btnLabZoomIn");
      if (ziBtn && onZoomDelta) ziBtn.addEventListener("click", () => onZoomDelta(0.15));
      const zoBtn = document.getElementById("btnLabZoomOut");
      if (zoBtn && onZoomDelta) zoBtn.addEventListener("click", () => onZoomDelta(-0.15));
      const exBtn = document.getElementById("btnLabExportPng");
      if (exBtn && onExportPng) exBtn.addEventListener("click", onExportPng);
    }
  };

  const ExperimentPanel = {
    render(activeLabId, params, liveSummary, tFn, escFn) {
      const logs = engineState.experimentLogs[activeLabId] || [];
      const rowsHtml = logs.length
        ? logs
            .map(
              (r, i) => `
              <tr>
                <td>#${i + 1}</td>
                <td><code>${escFn(r.params)}</code></td>
                <td>${escFn(r.prediction || "—")}</td>
                <td><strong>${escFn(r.result)}</strong></td>
              </tr>`
            )
            .join("")
        : `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);">${escFn(
            tr(tFn, "visuals.engine.expEmpty", "Házirshe jazba joq. Parametrlerdi ózgertip «Tájiriybe jazıw» túymesin basıń.")
          )}</td></tr>`;

      return `
        <div class="lab-dock-card">
          <div class="lab-exp-controls">
            <input type="text" id="labPredictInput" class="form-control" placeholder="${escFn(
              tr(tFn, "visuals.engine.predictPlaceholder", "Boljawıńızdı jazıń (máselen: maydan ózgermeydi)...")
            )}" />
            <button type="button" class="btn btn-sm btn-primary" id="btnRecordExperiment">${escFn(
              tr(tFn, "visuals.engine.recordTrial", "+ Tájiriybe jazıw")
            )}</button>
            ${logs.length ? `<button type="button" class="btn btn-sm btn-outline" id="btnClearExperiments">${escFn(tr(tFn, "visuals.engine.clearTrials", "Tazalaw"))}</button>` : ""}
          </div>
          <div class="lab-table-wrap">
            <table class="lab-exp-table">
              <thead>
                <tr>
                  <th>№</th>
                  <th>${escFn(tr(tFn, "visuals.engine.colParams", "Parametrler"))}</th>
                  <th>${escFn(tr(tFn, "visuals.engine.colPrediction", "Boljaw"))}</th>
                  <th>${escFn(tr(tFn, "visuals.engine.colResult", "Nátiyje"))}</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>`;
    }
  };

  const ChallengePanel = {
    render(ped, params, tFn, escFn) {
      const lang = getLang();
      const list = (ped && ped.challenges) || [];
      if (!list.length) return "";
      return `
        <div class="lab-challenges-grid">
          ${list
            .map((ch) => {
              const loc = ch[lang] || ch.kaa;
              const solved = Boolean(typeof ch.check === "function" && ch.check(params));
              return `
                <div class="lab-challenge-card${solved ? " is-solved" : ""}">
                  <div class="lab-challenge-top">
                    <strong>${escFn(loc.title)}</strong>
                    <span class="badge ${solved ? "badge-emerald" : "badge-amber"}">
                      ${escFn(solved ? tr(tFn, "visuals.engine.solvedBadge", "✓ Orınlandı") : tr(tFn, "visuals.engine.pendingBadge", "Kútilmekte"))}
                    </span>
                  </div>
                  <p>${escFn(loc.hint)}</p>
                </div>`;
            })
            .join("")}
        </div>`;
    }
  };

  const TeacherPanel = {
    render(ped, tFn, escFn) {
      const lang = getLang();
      const note = (ped && ped.teacher && (ped.teacher[lang] || ped.teacher.kaa)) || "";
      return `
        <div class="lab-dock-card">
          <p class="lab-teacher-note">${escFn(note)}</p>
          <div class="lab-teacher-actions">
            <button type="button" class="btn btn-sm btn-emerald" id="btnTeacherSendBoard">${escFn(
              tr(tFn, "visuals.sendToEboard", "🖥️ KAADoskaǵa jiberiw")
            )}</button>
            <button type="button" class="btn btn-sm btn-outline" id="btnTeacherExportJson">${escFn(
              tr(tFn, "visuals.engine.exportJson", "JSON eksport")
            )}</button>
          </div>
        </div>`;
    }
  };

  const AssessmentEngine = {
    render(activeLabId, ped, tFn, escFn) {
      const lang = getLang();
      const quiz = (ped && ped.quiz) || [];
      const answers = engineState.quizAnswers[activeLabId] || {};
      const answeredCount = Object.keys(answers).length;
      let correctCount = 0;
      quiz.forEach((item, idx) => {
        if (answers[idx] === item.ans) correctCount++;
      });

      return `
        <div class="lab-dock-card">
          <div class="lab-assess-head">
            <span>${escFn(tr(tFn, "visuals.engine.assessScore", "Nátiyje:"))} <strong>${correctCount} / ${quiz.length}</strong></span>
            ${answeredCount > 0 ? `<span class="badge badge-blue">${Math.round((correctCount / Math.max(1, quiz.length)) * 100)}%</span>` : ""}
          </div>
          <div class="lab-assess-list">
            ${quiz
              .map((qItem, qIdx) => {
                const loc = qItem[lang] || qItem.kaa;
                const picked = answers[qIdx];
                return `
                  <div class="lab-assess-q">
                    <div class="lab-assess-qtitle">${qIdx + 1}. ${escFn(loc.q)}</div>
                    <div class="lab-assess-opts">
                      ${loc.opts
                        .map((opt, oIdx) => {
                          let cls = "btn btn-sm btn-outline";
                          if (picked !== undefined) {
                            if (oIdx === qItem.ans) cls = "btn btn-sm btn-emerald";
                            else if (oIdx === picked) cls = "btn btn-sm btn-danger-ghost";
                          }
                          return `<button type="button" class="${cls}" data-assess-q="${qIdx}" data-assess-o="${oIdx}">${escFn(opt)}</button>`;
                        })
                        .join("")}
                    </div>
                    ${picked !== undefined ? `<div class="lab-assess-exp">${escFn(loc.exp)}</div>` : ""}
                  </div>`;
              })
              .join("")}
          </div>
        </div>`;
    }
  };

  const LabLayout = {
    renderPedagogyDock(container, opts) {
      if (!container) return;
      const { activeLabId, params, liveSummary, tFn, escFn, onSendEboard } = opts;
      const lang = getLang();
      const ped = window.KAALabPedagogy ? window.KAALabPedagogy[activeLabId] : null;
      const tabs = ["theory", "experiment", "challenge", "teacher", "assessment"];
      const tLoc = (ped && ped.theory && (ped.theory[lang] || ped.theory.kaa)) || { summary: "", guidedSteps: [] };

      let bodyHtml = "";
      if (engineState.dockTab === "theory") {
        bodyHtml = `
          <div class="lab-dock-card">
            <div class="lab-theory-grid">
              <div>
                <div class="lab-formula-box">${FormulaRenderer.render(ped && ped.formulaLatex, "")}</div>
                <p class="lab-theory-desc">${escFn(tLoc.summary)}</p>
              </div>
              <div class="lab-guided-box">
                <strong>${escFn(tr(tFn, "visuals.engine.guidedTitle", "Basqıshlı kórsetpeler"))}</strong>
                <ul>${(tLoc.guidedSteps || []).map((s) => `<li>${escFn(s)}</li>`).join("")}</ul>
              </div>
            </div>
          </div>`;
      } else if (engineState.dockTab === "experiment") {
        bodyHtml = ExperimentPanel.render(activeLabId, params, liveSummary, tFn, escFn);
      } else if (engineState.dockTab === "challenge") {
        bodyHtml = ChallengePanel.render(ped, params, tFn, escFn);
      } else if (engineState.dockTab === "teacher") {
        bodyHtml = TeacherPanel.render(ped, tFn, escFn);
      } else {
        bodyHtml = AssessmentEngine.render(activeLabId, ped, tFn, escFn);
      }

      container.innerHTML = `
        <div class="lab-dock-tabs" role="tablist">
          ${tabs
            .map(
              (tb) =>
                `<button type="button" class="env-tab${engineState.dockTab === tb ? " active" : ""}" data-dock-tab="${tb}">${escFn(
                  tr(tFn, `visuals.engine.dockTabs.${tb}`, tb)
                )}</button>`
            )
            .join("")}
        </div>
        <div class="lab-dock-body">${bodyHtml}</div>`;

      container.querySelectorAll("[data-dock-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          engineState.dockTab = btn.dataset.dockTab;
          LabLayout.renderPedagogyDock(container, opts);
        });
      });

      const recBtn = document.getElementById("btnRecordExperiment");
      if (recBtn) {
        recBtn.addEventListener("click", () => {
          const predEl = document.getElementById("labPredictInput");
          const prediction = predEl ? predEl.value.trim() : "";
          engineState.experimentLogs[activeLabId] = engineState.experimentLogs[activeLabId] || [];
          engineState.experimentLogs[activeLabId].push({
            params: Object.entries(params)
              .map(([k, v]) => `${k}=${v}`)
              .join(", "),
            prediction,
            result: liveSummary || "OK"
          });
          LabLayout.renderPedagogyDock(container, opts);
        });
      }

      const clrBtn = document.getElementById("btnClearExperiments");
      if (clrBtn) {
        clrBtn.addEventListener("click", () => {
          engineState.experimentLogs[activeLabId] = [];
          LabLayout.renderPedagogyDock(container, opts);
        });
      }

      const tBoard = document.getElementById("btnTeacherSendBoard");
      if (tBoard && onSendEboard) tBoard.addEventListener("click", onSendEboard);
      const tJson = document.getElementById("btnTeacherExportJson");
      if (tJson) tJson.addEventListener("click", () => ExportController.exportStateJson(activeLabId, params));

      container.querySelectorAll("[data-assess-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qIdx = Number(btn.dataset.assessQ);
          const oIdx = Number(btn.dataset.assessO);
          engineState.quizAnswers[activeLabId] = engineState.quizAnswers[activeLabId] || {};
          engineState.quizAnswers[activeLabId][qIdx] = oIdx;
          LabLayout.renderPedagogyDock(container, opts);
        });
      });
    }
  };

  window.UniversalLabEngine = {
    LEARNING_MODES,
    PEDAGOGY_FLOW,
    state: engineState,
    ErrorHandler,
    FormulaRenderer,
    HistoryManager,
    AnimationController,
    FullscreenController,
    ExportController,
    LabHeader,
    SimulationWorkspace,
    ExperimentPanel,
    ChallengePanel,
    TeacherPanel,
    AssessmentEngine,
    LabLayout,
    setOriginContext(ctx) {
      engineState.originContext = ctx || null;
    },
    clearOriginContext() {
      engineState.originContext = null;
    }
  };
})();
