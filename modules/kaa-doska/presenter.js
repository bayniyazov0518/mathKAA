(function () {
  "use strict";

  function create(tr, actions) {
    const get = name => document.getElementById("eboard" + name);
    const canvas = get("PresentationCanvas");
    const ctx = canvas.getContext("2d");
    const answer = get("AnswerInput"), live = get("AnswerLive"), reveal = get("AnswerReveal");
    const editor = get("AnswerEditor"), save = get("AnswerSave"), status = get("AnswerStatus");
    const teacher = reveal.closest(".eb-teacher-menu"), hide = get("AnswerHide");
    const summary = teacher.querySelector("summary"), shell = get("Shell");
    const laser = get("LaserToggle"), curtain = get("CurtainToggle");
    const minutes = get("TimerMinutes"), timerButton = get("TimerToggle"), timerOutput = get("TimerValue");
    let concealed = false, pointing = false, revealed = false, point, fade, clock;
    let deadline = 0, remaining = 0, timerVisible = false;
    let page, saved = "";
    const timeLeft = () => deadline ? Math.max(0, deadline - performance.now()) : remaining;
    const t = key => tr("eboard." + key);
    const formatted = ms => {
      const seconds = Math.ceil(ms / 1000);
      return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
    };

    function paint() {
      const { w, h, dpr } = actions.view();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w + 1, h + 1);
      if (concealed) {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, w + 1, h + 1);
      }
      let answerSpace = 0;
      if (!concealed && revealed) {
        const size = Math.max(14, Math.min(20, w / 24));
        ctx.font = "600 " + size + "px sans-serif";
        const lines = [];
        const maxWidth = Math.max(1, Math.min(w - 50, 600));
        for (const paragraph of saved.split("\n")) {
          let line = "";
          for (const word of paragraph.split(/\s+/)) {
            for (const piece of word.match(/.{1,24}/gu) || [""]) {
              const next = line ? line + " " + piece : piece;
              if (line && ctx.measureText(next).width > maxWidth) {
                lines.push(line);
                line = piece;
              } else line = next;
            }
          }
          lines.push(line);
        }
        const available = Math.max(0, h - 110);
        const lineHeight = Math.max(size * 1.25, Math.min(size * 1.4, available / lines.length));
        const count = Math.max(1, Math.min(lines.length, Math.floor((available + 0.01) / lineHeight)));
        if (count < lines.length) lines[count - 1] += "…";
        const boxWidth = Math.min(maxWidth + 28, w);
        const boxHeight = count * lineHeight + 22;
        const x = (w - boxWidth) / 2, y = Math.max(0, h - boxHeight - 20);
        answerSpace = Math.ceil(h - y);
        ctx.fillStyle = "#14243d";
        ctx.strokeStyle = "#0d9488";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(x + 0.5, y + 0.5, boxWidth - 1, boxHeight - 1, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f8fafc";
        ctx.textBaseline = "top";
        lines.slice(0, count).forEach((line, index) => ctx.fillText(line, x + 14, y + 11 + lineHeight * index, maxWidth));
      }
      if (timerVisible) {
        const label = formatted(timeLeft());
        ctx.font = "700 17px monospace";
        const width = ctx.measureText(label).width + 22;
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(w - width - 10, 10, width, 32);
        ctx.fillStyle = timeLeft() ? "#fff" : "#fbbf24";
        ctx.textBaseline = "middle";
        ctx.fillText(label, w - width + 1, 26);
      }
      if (pointing && !concealed && point) {
        for (const [radius, color] of [[13, "rgba(220,38,38,.28)"], [6, "#ef4444"], [2.5, "#fff"]]) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const offset = answerSpace ? answerSpace + "px" : "";
      if (shell.style.getPropertyValue("--eb-answer-space") !== offset) shell.style.setProperty("--eb-answer-space", offset);
      actions.changed();
    }

    function button(el, pressed, key) {
      el.setAttribute("aria-pressed", String(pressed));
      const glyph = el === reveal ? (pressed ? "eyeOff" : "eye") : undefined;
      window.KAADoskaWorkspaceUI.caption(el, "eboard." + key, t(key), glyph);
    }

    function update() {
      const next = actions.page();
      const text = next.answer || "";
      // A different page object also covers reopening a project with the same page ID.
      if (page !== next || saved !== text) {
        page = next;
        saved = text;
        revealed = false;
        answer.value = saved;
      }
      const dirty = answer.value.trim() !== saved;
      const available = Boolean(saved.trim());
      button(laser, pointing, "laserToggle");
      button(curtain, concealed, concealed ? "curtainOpen" : "curtainClose");
      button(reveal, revealed, revealed ? "answerHide" : "answerReveal");
      reveal.disabled = !revealed && (!available || dirty || concealed);
      save.disabled = !dirty;
      if (!revealed && document.activeElement === hide) summary.focus({ preventScroll: true });
      hide.hidden = !revealed;
      const message = t(dirty ? "answerUnsaved" : !available ? "answerEmpty"
        : concealed ? "answerCurtain" : revealed ? "answerShown" : "answerReady");
      if (status.textContent !== message) status.textContent = message;
      const output = revealed && !concealed ? saved : "";
      if (live.textContent !== output) live.textContent = output;
      const timerKey = deadline ? "timerPause" : "timerStart";
      window.KAADoskaWorkspaceUI.caption(timerButton, "eboard." + timerKey, t(timerKey), deadline ? "pause" : "play");
      get("TimerBadge").classList.toggle("eb-time-warning", timerVisible && timeLeft() <= 10000);
      timerOutput.textContent = formatted(timeLeft());
      get("TimerBadge").textContent = timerVisible ? timerOutput.textContent : "";
      minutes.disabled = Boolean(deadline || remaining);
      paint();
    }

    function tick() {
      const before = timerOutput.textContent;
      if (deadline && !timeLeft()) {
        clearInterval(clock);
        deadline = remaining = 0;
        update();
      } else if (before !== formatted(timeLeft())) update();
    }

    laser.addEventListener("click", () => {
      actions.cancel();
      pointing = !pointing;
      point = null;
      update();
    });
    curtain.addEventListener("click", () => {
      actions.cancel();
      concealed = !concealed;
      point = null;
      update();
    });
    answer.addEventListener("input", () => {
      if (answer.value.trim() !== saved) revealed = false;
      update();
    });
    save.addEventListener("click", () => {
      const value = answer.value.trim();
      if (value !== saved) actions.answer(value);
      editor.open = false;
      (reveal.disabled ? editor.querySelector("summary") : reveal).focus({ preventScroll: true });
    });
    get("AnswerCancel").addEventListener("click", () => {
      answer.value = saved;
      editor.open = false;
      update();
      editor.querySelector("summary").focus({ preventScroll: true });
    });
    reveal.addEventListener("click", () => {
      revealed = !revealed;
      update();
      if (revealed) {
        editor.open = false;
        teacher.open = false;
        hide.focus({ preventScroll: true });
      }
    });
    hide.addEventListener("click", () => { revealed = false; update(); });
    timerButton.addEventListener("click", () => {
      if (deadline) {
        remaining = timeLeft();
        deadline = 0;
        clearInterval(clock);
      } else {
        const duration = minutes.valueAsNumber;
        if (!remaining && (!Number.isInteger(duration) || duration < 1 || duration > 180)) {
          minutes.reportValidity();
          return;
        }
        deadline = performance.now() + (remaining || duration * 60000);
        timerVisible = true;
        clock = setInterval(tick, 200);
      }
      update();
    });
    get("TimerReset").addEventListener("click", () => {
      clearInterval(clock);
      deadline = remaining = 0;
      timerVisible = false;
      update();
    });
    window.addEventListener("pagehide", () => { clearInterval(clock); clearTimeout(fade); });
    window.addEventListener("pageshow", () => { if (deadline) { clearInterval(clock); clock = setInterval(tick, 200); } });
    update();

    return {
      update, paint,
      hideAnswer() { if (revealed) { revealed = false; update(); } },
      blocked: () => concealed || pointing,
      move(p) {
        if (!pointing || concealed) return;
        point = p;
        clearTimeout(fade);
        fade = setTimeout(() => { point = null; paint(); }, 700);
        paint();
      },
      escape() {
        if (concealed) concealed = false;
        else if (pointing) { pointing = false; point = null; }
        else if (revealed) revealed = false;
        else return false;
        update();
        return true;
      }
    };
  }

  window.KAADoskaPresenter = { create };
})();
