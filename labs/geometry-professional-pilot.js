
(() => {
  "use strict";

  const labels = {
    kaa: {
      title: "Sinxron SVG modeli",
      focus: "Modeldi úlkeytiw",
      restore: "Parametrlerdi ashıw",
      play: "Oynatıw",
      pause: "Toqtatıw",
      timeline: "Animaciya qádemi",
      voice: "Dawıslı oqıw",
      stop: "Dawıstı toqtatıw",
      noVoice: "Bul tilde dawıs joq. Subtitr bar.",
      fullscreen: "Tolıq ekran",
      exitFullscreen: "Tolıq ekrannan shıǵıw",
      noFullscreen: "Tolıq ekran ashılmadı.",
      save: "SVG júklew",
      angleMove: "Múyeshler ólshemin saqlap kóshiriledi."
    },
    uz: {
      title: "Sinxron SVG modeli",
      focus: "Modelni kattalashtirish",
      restore: "Parametrlarni ochish",
      play: "Ijro etish",
      pause: "To‘xtatish",
      timeline: "Animatsiya qadami",
      voice: "Ovozli o‘qish",
      stop: "Ovozni to‘xtatish",
      noVoice: "Mos ovoz yo‘q. Subtitr mavjud.",
      fullscreen: "To‘liq ekran",
      exitFullscreen: "To‘liq ekrandan chiqish",
      noFullscreen: "To‘liq ekran ochilmadi.",
      save: "SVG yuklash",
      angleMove: "Burchaklar o‘lchami saqlangan holda ko‘chiriladi."
    },
    ru: {
      title: "Синхронная SVG‑модель",
      focus: "Увеличить модель",
      restore: "Показать параметры",
      play: "Воспроизвести",
      pause: "Приостановить",
      timeline: "Шаг анимации",
      voice: "Озвучить",
      stop: "Остановить озвучивание",
      noVoice: "Подходящего голоса нет. Субтитры доступны.",
      fullscreen: "Полный экран",
      exitFullscreen: "Выйти из полноэкранного режима",
      noFullscreen: "Полный экран недоступен.",
      save: "Скачать SVG",
      angleMove: "Углы переносятся без изменения величины."
    }
  };
  const colors = ["#2563eb", "#0d9488", "#b45309"];
  const radians = degrees => degrees * Math.PI / 180;
  const number = value => String(Number(value.toFixed(2))).replace(".", ",");
  const turn = delta => Math.atan2(Math.sin(delta), Math.cos(delta));

  function fitTriangle(vertices, box) {
    const points = Object.values(vertices);
    const xs = points.map(p => p.x), ys = points.map(p => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const scale = Math.min(box.width / (x1 - x0), box.height / (y1 - y0));
    return points.map(p => [
      box.x + box.width / 2 + (p.x - (x0 + x1) / 2) * scale,
      box.y + box.height / 2 - (p.y - (y0 + y1) / 2) * scale
    ]);
  }

  function triangle(points) {
    return `<polygon data-triangle="" points="${points.map(p => p.join(",")).join(" ")}" fill="#2563eb" fill-opacity=".12" stroke="#2563eb" stroke-width="2.5"/>`;
  }

  function textAt(x, y, text, size = 16) {
    return `<text x="${x}" y="${y}" fill="currentColor" font-size="${size}" font-weight="650" text-anchor="middle">${text}</text>`;
  }

  function sector(origin, start, degrees, radius, index) {
    const at = angle => [origin[0] + radius * Math.cos(angle), origin[1] + radius * Math.sin(angle)];
    return `<path data-angle="${degrees}" d="M${origin} L${at(start)} A${radius} ${radius} 0 0 1 ${at(start + radians(degrees))} Z" fill="${colors[index]}" fill-opacity=".62" stroke="${colors[index]}" stroke-width="1.3"/>`;
  }

  function sourceAngle(points, index) {
    const center = points[index];
    const angleTo = ([x, y]) => Math.atan2(y - center[1], x - center[0]);
    const a = angleTo(points[(index + 1) % 3]), b = angleTo(points[(index + 2) % 3]);
    return turn(b - a) >= 0 ? a : b;
  }

  function classification(model) {
    if (!model.vertices) {
      const scale = 400 / Math.max(...model.sides);
      return model.sides.map((length, i) => {
        const y = 66 + i * 49, end = 94 + length * scale;
        return `<line data-side="${length}" x1="94" y1="${y}" x2="${end}" y2="${y}" stroke="${colors[i]}" stroke-width="6" stroke-linecap="round"/>${textAt(62, y + 5, "abc"[i])}${textAt(end + 26, y + 5, number(length))}`;
      }).join("");
    }
    const points = fitTriangle(model.vertices, { x: 170, y: 44, width: 260, height: 140 });
    const center = [0, 1].map(axis => points.reduce((total, p) => total + p[axis], 0) / 3);
    function outside([x, y], distance) {
      const dx = x - center[0], dy = y - center[1], length = Math.hypot(dx, dy);
      return [x + distance * dx / length, y + distance * dy / length];
    }
    return triangle(points) + points.map((p, i) => {
      const q = points[(i + 1) % 3], r = points[(i + 2) % 3];
      const [lx, ly] = outside(p, 21);
      const [ex, ey] = outside([(q[0] + r[0]) / 2, (q[1] + r[1]) / 2], 18);
      return (model.step >= 1 ? sector(p, sourceAngle(points, i), model.angles[i], 23, i) : "") +
        `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${colors[i]}"/>` +
        textAt(lx, ly + 5, "ABC"[i]) +
        textAt(ex, ey + 5, "abc"[i] + " = " + number(model.sides[i]), 13);
    }).join("");
  }

  function angleProof(model) {
    const points = fitTriangle(model.vertices, { x: 68, y: 55, width: 200, height: 116 });
    const progress = model.step / 3, target = [456, 170];
    let start = Math.PI;
    let picture = triangle(points) + '<path d="M389 170H523" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>';
    if (model.parallel && model.step >= 1) {
      picture += `<line data-parallel="" x1="29" y1="${points[0][1]}" x2="300" y2="${points[0][1]}" stroke="currentColor" stroke-dasharray="5 4"/>`;
    }
    for (const [i, degrees] of model.angles.entries()) {
      const angle = sourceAngle(points, i);
      const origin = points[i].map((value, axis) => value + progress * (target[axis] - value));
      picture += sector(origin, angle + progress * turn(start - angle), degrees, 39, i);
      start += radians(degrees);
    }
    return picture + textAt(456, 211, model.angles.map(angle => angle + "°").join(" + ") + " = 180°", 17);
  }

  function mount({
    id, panel, seek, togglePlayback, steps = 4,
    gridSelector = ".studio-grid", controlsSelector = ".controls-stack", visualSelector = ".visual-column"
  }) {
    const grid = panel.querySelector(gridSelector);
    const controls = grid.querySelector(controlsSelector);
    const workspace = document.createElement("section");
    workspace.className = "geometry-pilot card";
    workspace.innerHTML = `
      <div class="geometry-pilot-toolbar">
        <h2 id="geometry-pilot-title"></h2>
        <button type="button" data-pilot="focus" aria-expanded="true"></button>
      </div>
      <svg class="geometry-pilot-figure" viewBox="0 0 600 240" role="img" aria-labelledby="geometry-pilot-title geometry-pilot-measure"><g></g></svg>
      <p id="geometry-pilot-measure"></p>
      <div class="geometry-pilot-toolbar">
        <button type="button" data-pilot="play"></button>
        <input type="range" data-pilot="timeline" min="0" max="3" step="1">
        <output></output>
        <button type="button" data-pilot="full"></button>
        <button type="button" data-pilot="save"></button>
      </div>
      <p class="geometry-pilot-caption" aria-live="polite"></p>
      <div class="geometry-pilot-toolbar">
        <button type="button" data-pilot="voice"></button>
        <button type="button" data-pilot="stop" disabled></button>
      </div>
      <p class="geometry-pilot-status" role="status" hidden></p>`;
    grid.querySelector(visualSelector).prepend(workspace);
    controls.id = "geometry-pilot-parameters";
    grid.classList.add("geometry-pilot-grid");

    const actions = Object.fromEntries([...workspace.querySelectorAll("[data-pilot]")].map(el => [el.dataset.pilot, el]));
    const svg = workspace.querySelector("svg"), picture = svg.querySelector("g");
    const heading = workspace.querySelector("h2"), measure = workspace.querySelector("#geometry-pilot-measure");
    const caption = workspace.querySelector(".geometry-pilot-caption"), status = workspace.querySelector(".geometry-pilot-status");
    const count = workspace.querySelector("output"), synth = window.speechSynthesis;
    let language = "kaa", speech = null, lastPicture;

    function message(text) {
      status.textContent = text;
      status.hidden = !text;
    }

    function cancelSpeech() {
      if (speech) synth.cancel();
      speech = null;
      actions.stop.disabled = true;
    }

    function updateToolbar() {
      const t = labels[language], collapsed = grid.classList.contains("geometry-pilot-focus");
      actions.focus.textContent = collapsed ? t.restore : t.focus;
      actions.focus.setAttribute("aria-expanded", String(!collapsed));
      actions.full.textContent = document.fullscreenElement === workspace ? t.exitFullscreen : t.fullscreen;
    }

    actions.timeline.max = String(steps - 1);
    actions.focus.setAttribute("aria-controls", controls.id);
    actions.focus.addEventListener("click", () => {
      grid.classList.toggle("geometry-pilot-focus");
      window.dispatchEvent(new Event("resize"));
      updateToolbar();
    });
    actions.timeline.addEventListener("input", () => seek(actions.timeline.valueAsNumber));
    actions.play.addEventListener("click", togglePlayback);
    actions.full.addEventListener("click", async () => {
      message("");
      try {
        if (document.fullscreenElement === workspace) await document.exitFullscreen();
        else await workspace.requestFullscreen();
      } catch {
        message(labels[language].noFullscreen);
      }
    });
    document.addEventListener("fullscreenchange", updateToolbar);

    actions.save.addEventListener("click", () => {
      const copy = svg.cloneNode(true);
      const styles = getComputedStyle(svg);
      copy.setAttribute("color", styles.color);
      const background = document.createElementNS(svg.namespaceURI, "rect");
      background.setAttribute("width", "600");
      background.setAttribute("height", "240");
      background.setAttribute("fill", styles.backgroundColor);
      copy.prepend(background);
      copy.removeAttribute("aria-labelledby");
      copy.setAttribute("aria-label", heading.textContent + " — " + measure.textContent);
      const data = new XMLSerializer().serializeToString(copy);
      const url = URL.createObjectURL(new Blob([data], { type: "image/svg+xml" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `MathKAA-LAB-${id}.svg`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    actions.voice.addEventListener("click", () => {
      cancelSpeech();
      const voice = language === "kaa" ? null : synth?.getVoices().find(item =>
        item.lang.toLowerCase().split(/[-_]/)[0] === language);
      if (!voice) {
        message(labels[language].noVoice);
        return;
      }
      message("");
      const utterance = new SpeechSynthesisUtterance(caption.textContent);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.onend = utterance.onerror = () => {
        if (speech === utterance) {
          speech = null;
          actions.stop.disabled = true;
        }
      };
      speech = utterance;
      actions.stop.disabled = false;
      synth.speak(utterance);
    });
    actions.stop.addEventListener("click", cancelSpeech);
    window.addEventListener("pagehide", cancelSpeech);

    function setPlaying(playing) {
      actions.play.textContent = playing ? labels[language].pause : labels[language].play;
    }

    function render(model) {
      if (model.lang !== language) {
        cancelSpeech();
        message("");
      }
      language = model.lang;
      const t = labels[language];
      heading.textContent = t.title;
      actions.timeline.setAttribute("aria-label", t.timeline);
      actions.timeline.value = model.step;
      count.value = `${model.step + 1} / ${steps}`;
      actions.voice.textContent = t.voice;
      actions.stop.textContent = t.stop;
      actions.save.textContent = t.save;
      const nextCaption = model.caption + (id === "062" && model.step > 0 ? " " + t.angleMove : "");
      if (caption.textContent !== nextCaption) {
        cancelSpeech();
        caption.textContent = nextCaption;
      }
      if (id === "061") {
        measure.textContent = model.vertices
          ? `${model.classification} · ${model.angles.map(angle => number(angle) + "°").join(" · ")}${model.step >= 3 ? " · S ≈ " + number(model.area) : ""}`
          : model.classification;
      } else if (id === "062") {
        measure.textContent = `α = ${model.angles[0]}° · β = ${model.angles[1]}° · γ = ${model.angles[2]}°`;
      }
      const extended = id !== "061" && id !== "062" ? window.KAAGeometryPilotModels.render(id, model) : null;
      if (extended) measure.textContent = extended.measure;
      const nextPicture = extended?.picture ?? (id === "061" ? classification(model) : angleProof(model));
      if (nextPicture !== lastPicture) {
        picture.innerHTML = nextPicture;
        lastPicture = nextPicture;
      }
      updateToolbar();
      setPlaying(model.playing);
    }

    return { render, setPlaying };
  }

  window.KAAGeometryPilot = Object.freeze({ mount });
})();
