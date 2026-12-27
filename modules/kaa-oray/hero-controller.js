/**
 * MathKAA KAAOray — Compact Interactive Hero Controller (ORAY-001)
 * Starts the Circle Board at the top of the home page.
 * Coordinates the two compact tabs inside #mkShowcaseCard (Math Explorer
 * default + Math Challenge user-selected), keyboard tab accessibility,
 * fullscreen lifecycle, theme/locale sync, and pause/cleanup rules.
 */
(function () {
  "use strict";

  let initialized = false;
  let activeTab = "explorer";
  let isFullscreen = false;
  let circle = null;
  let circleRecord = null;
  let cardOnScreen = false;
  let homeOpen = false;
  let explorer = null;
  let challenge = null;
  let themeObserver = null;
  let currentCtx = {
    lang: "kaa",
    t: (k) => k,
    openLabById: null,
    openToolById: null
  };

  function getCard() {
    return document.getElementById("mkShowcaseCard");
  }

  function applyFullscreenState(nextFs) {
    const card = getCard();
    if (!card) return;
    isFullscreen = Boolean(nextFs);
    card.classList.toggle("is-fullscreen", isFullscreen);
    const fsBtns = card.querySelectorAll("[data-oray-fs]");
    fsBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isFullscreen));
    });
    if (explorer) explorer.setFullscreen(isFullscreen);
  }

  function toggleFullscreen() {
    const card = getCard();
    if (!card) return;
    if (document.fullscreenElement === card) {
      document.exitFullscreen().catch(() => {});
      applyFullscreenState(false);
      return;
    }
    const target = !isFullscreen;
    applyFullscreenState(target);
    if (target && typeof card.requestFullscreen === "function") {
      card.requestFullscreen().then(() => {
        // Escape was pressed before the browser had finished opening fullscreen
        if (!isFullscreen && document.fullscreenElement === card) return document.exitFullscreen();
      }).catch(() => {
        // Keep CSS fullscreen fallback active if native fullscreen is blocked
      });
    } else if (!target && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function handleOpenOriginal(meta) {
    if (!meta) return;
    if (isFullscreen) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      applyFullscreenState(false);
    }
    if (meta.sourceType === "lab" && typeof currentCtx.openLabById === "function") {
      currentCtx.openLabById(meta.id);
    } else if (meta.sourceType === "tool" && typeof currentCtx.openToolById === "function") {
      currentCtx.openToolById(meta.id);
    }
  }

  function ensureCircle() {
    if (circle || !window.KAAOrayCircle) return;
    const el = (id) => document.getElementById(id);
    circle = window.KAAOrayCircle.createCircleBoard({
      t: currentCtx.t,
      onFinish(points, result) {
        if (!circleRecord) return;
        if (result && result.closed) circleRecord.drawn(points, result.precise);
        circleRecord.finished();
      },
      dom: {
        card: el("orayCircleCard"),
        svg: el("orayCircleSvg"),
        line: el("orayCircleLine"),
        result: el("orayCircleResult"),
        ideal: el("orayCircleIdeal"),
        diameter: el("orayCircleDiameter"),
        center: el("orayCircleCenter"),
        score: el("orayCircleScore"),
        message: el("orayCircleMessage"),
        length: el("orayCircleLength"),
        diameterValue: el("orayCircleDiameterValue"),
        ratio: el("orayCircleRatio"),
        best: el("orayCircleBest"),
        sampleBtn: el("orayCircleSampleBtn"),
        fsBtn: el("orayCircleFsBtn")
      }
    });
    // Without a server nothing changes: the card keeps the visitor's own best.
    if (!window.KAAKlassServer || !window.KAAOrayCircleRecord) return;
    circleRecord = window.KAAOrayCircleRecord.createCircleRecord({
      t: currentCtx.t,
      server: window.KAAKlassServer,
      board: circle,
      dom: {
        own: el("orayCircleOwn"),
        record: el("orayCircleRecord"),
        recordValue: el("orayCircleRecordValue"),
        recordName: el("orayCircleRecordName"),
        deleteBtn: el("orayCircleRecordDelete"),
        form: el("orayCircleForm"),
        formTitle: el("orayCircleFormTitle"),
        name: el("orayCircleName"),
        error: el("orayCircleFormError"),
        saveBtn: el("orayCircleSave"),
        closeBtn: el("orayCircleFormClose")
      }
    });
  }

  // The card is at the bottom of the page. The model of the day must still be
  // there when the visitor scrolls down, so models change only on screen.
  function watchCard() {
    if (typeof IntersectionObserver !== "function") {
      cardOnScreen = true;
      return;
    }
    new IntersectionObserver((entries) => {
      cardOnScreen = entries[entries.length - 1].isIntersecting;
      if (explorer) explorer.setHomeVisible(homeOpen && cardOnScreen);
    }, { threshold: 0.3 }).observe(getCard());
  }

  function ensureExplorer() {
    if (explorer || !window.KAAOrayExplorer) return explorer;
    explorer = window.KAAOrayExplorer.createExplorer({
      lang: currentCtx.lang,
      t: currentCtx.t,
      onOpenOriginal: handleOpenOriginal,
      onToggleFullscreen: toggleFullscreen,
      dom: {
        stageWrap: document.getElementById("orayExpStageWrap"),
        svg: document.getElementById("mkShowcaseSvg"),
        canvas: document.getElementById("orayExpCanvas"),
        progressBar: document.getElementById("orayExpProgress"),
        titleEl: document.getElementById("orayExpTitle"),
        sourceBadge: document.getElementById("orayExpSource"),
        counterEl: document.getElementById("orayExpCounter"),
        formulaEl: document.getElementById("mkShowcaseEq"),
        readoutEl: document.getElementById("mkShowcaseCoords"),
        slider1Label: document.getElementById("oraySlider1Label"),
        slider1Val: document.getElementById("mkShowcaseKv"),
        slider1Input: document.getElementById("mkShowcaseK"),
        slider2Label: document.getElementById("oraySlider2Label"),
        slider2Val: document.getElementById("mkShowcaseBv"),
        slider2Input: document.getElementById("mkShowcaseB"),
        prevBtn: document.getElementById("orayExpPrevBtn"),
        nextBtn: document.getElementById("orayExpNextBtn"),
        playBtn: document.getElementById("mkShowcaseAnimBtn"),
        resetBtn: document.getElementById("mkShowcaseResetBtn"),
        fsBtn: document.getElementById("mkShowcaseFsBtn"),
        openBtn: document.getElementById("orayExpOpenBtn")
      }
    });
    return explorer;
  }

  function ensureChallenge() {
    if (challenge || !window.KAAOrayChallengeEngine || !window.KAAOrayChallengeBank) return challenge;
    challenge = window.KAAOrayChallengeEngine.createChallengeEngine({
      lang: currentCtx.lang,
      t: currentCtx.t,
      onToggleFullscreen: toggleFullscreen,
      dom: {
        gradeGroup: document.getElementById("orayChGrades"),
        metaBadge: document.getElementById("orayChMeta"),
        scoreBadge: document.getElementById("orayChScore"),
        timerBadge: document.getElementById("orayChTimer"),
        untimedBtn: document.getElementById("orayChUntimedBtn"),
        soundBtn: document.getElementById("orayChSoundBtn"),
        fsBtn: document.getElementById("orayChFsBtn"),
        complexFsBtn: document.getElementById("orayChComplexFsBtn"),
        promptEl: document.getElementById("orayChPrompt"),
        visualSvg: document.getElementById("orayChSvg"),
        startWrap: document.getElementById("orayChStartWrap"),
        startBtn: document.getElementById("orayChStartBtn"),
        optionsWrap: document.getElementById("orayChOptions"),
        feedbackEl: document.getElementById("orayChFeedback"),
        prevBtn: document.getElementById("orayChPrevBtn"),
        nextBtn: document.getElementById("orayChNextBtn")
      }
    });
    return challenge;
  }

  function selectTab(tabName, moveFocus = false) {
    if (tabName !== "explorer" && tabName !== "challenge") return;
    activeTab = tabName;

    const expTab = document.getElementById("orayTabExplorer");
    const chTab = document.getElementById("orayTabChallenge");
    const expPanel = document.getElementById("orayPanelExplorer");
    const chPanel = document.getElementById("orayPanelChallenge");

    const isExp = activeTab === "explorer";
    if (expTab) {
      expTab.classList.toggle("is-active", isExp);
      expTab.setAttribute("aria-selected", String(isExp));
      expTab.tabIndex = isExp ? 0 : -1;
      if (moveFocus && isExp) expTab.focus();
    }
    if (chTab) {
      chTab.classList.toggle("is-active", !isExp);
      chTab.setAttribute("aria-selected", String(!isExp));
      chTab.tabIndex = !isExp ? 0 : -1;
      if (moveFocus && !isExp) chTab.focus();
    }
    if (expPanel) expPanel.hidden = !isExp;
    if (chPanel) chPanel.hidden = isExp;
    const expSource = document.getElementById("orayExpSource");
    if (expSource) expSource.hidden = !isExp;

    if (isExp) {
      if (challenge) challenge.setTabActive(false);
      ensureExplorer();
      if (explorer) explorer.setTabActive(true);
    } else {
      if (explorer) explorer.setTabActive(false);
      ensureChallenge();
      if (challenge) challenge.setTabActive(true);
    }
  }

  function bindGlobalEvents() {
    const tabList = document.getElementById("orayHeroTabs");
    if (tabList) {
      tabList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-oray-tab]");
        if (btn) selectTab(btn.getAttribute("data-oray-tab"), false);
      });
      tabList.addEventListener("keydown", (e) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
        e.preventDefault();
        if (e.key === "Home") selectTab("explorer", true);
        else if (e.key === "End") selectTab("challenge", true);
        else selectTab(activeTab === "explorer" ? "challenge" : "explorer", true);
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isFullscreen) {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        applyFullscreenState(false);
      }
    });

    document.addEventListener("fullscreenchange", () => {
      const card = getCard();
      if (isFullscreen && document.fullscreenElement !== card) {
        applyFullscreenState(false);
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (explorer) explorer.onVisibilityChange(document.hidden);
      if (challenge) challenge.onVisibilityChange(document.hidden);
    });

    if (typeof MutationObserver === "function") {
      themeObserver = new MutationObserver(() => {
        if (explorer && activeTab === "explorer") explorer.render();
        if (challenge && activeTab === "challenge") challenge.render();
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"]
      });
    }
  }

  function sync(ctx) {
    currentCtx = { ...currentCtx, ...(ctx || {}) };
    if (!initialized) {
      initialized = true;
      bindGlobalEvents();
      watchCard();
      ensureCircle();
      ensureExplorer();
      selectTab("explorer", false);
    }
    homeOpen = true;
    if (circle) circle.setContext({ t: currentCtx.t });
    if (circleRecord) circleRecord.setContext({ t: currentCtx.t });
    if (explorer) {
      explorer.setHomeVisible(cardOnScreen);
      explorer.setContext({ lang: currentCtx.lang, t: currentCtx.t });
    }
    if (challenge) {
      challenge.setHomeVisible(true);
      challenge.setContext({ lang: currentCtx.lang, t: currentCtx.t });
    }
  }

  function stopAnimation() {
    homeOpen = false;
    if (explorer) {
      explorer.setHomeVisible(false);
      explorer.stopAnimation();
    }
    if (challenge) {
      challenge.setHomeVisible(false);
      challenge.pause();
    }
  }

  function getDebugState() {
    return {
      initialized,
      activeTab,
      isFullscreen,
      circle: circle ? circle.getState() : null,
      explorer: explorer ? explorer.getState() : null,
      challenge: challenge ? challenge.getState() : null
    };
  }

  window.KAAOrayHero = {
    sync,
    selectTab,
    toggleFullscreen,
    stopAnimation,
    getDebugState,
    getExplorer: () => explorer,
    getChallenge: () => challenge
  };
})();
