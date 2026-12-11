function upgradeTool(n, w, tr) {
  const E = (tag, text, parent = w) => {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    parent.append(e);
    return e;
  };
  const B = (text, fn, p = w) => {
    const b = E("button", text, p);
    b.type = "button";
    b.onclick = fn;
    return b;
  };
  const T = (a, b, c) => tr(a, b, c);
  const lang = document.documentElement.lang || "kaa";
  const key = "kaaqural-v2-" + n + "-" + lang;
  const read = (d) => {
    try {
      return window.MathKAAStorage.readJSON(key, value => typeof value === "string") ?? d;
    } catch {
      return d;
    }
  };
  const save = (v) => {
    try {
      return window.MathKAAStorage.setItem(key, JSON.stringify(v));
    } catch {
      return false;
    }
  };
  const palette = ["#2563eb", "#0f766e", "#b45309", "#7c3aed", "#be185d", "#0369a1", "#15803d", "#4338ca"];

  // QR-002 (Random Student), QR-006 (Answer Queue), QR-041 (Question Wheel)
  if ([2, 6, 41].includes(n)) {
    const layout = E("div", null);
    layout.className = "wheel-layout";
    const stage = E("section", null, layout);
    stage.className = "wheel-stage";
    const shell = E("div", null, stage);
    shell.className = "wheel-shell";
    const canvas = E("canvas", null, shell);
    canvas.width = 800;
    canvas.height = 800;
    canvas.setAttribute("aria-label", T("Tańlaw dóńgelegi", "Tanlash g‘ildiragi", "Колесо выбора"));
    E("div", null, shell).className = "wheel-pointer";

    const result = E("div", "—", stage);
    result.className = "winner";
    result.setAttribute("aria-live", "polite");

    const spin = B(T("Aylantırıw", "Aylantirish", "Вращать"), run, stage);
    spin.className = "primary spin-button";

    const side = E("section", null, layout);
    side.className = "editor-panel";
    E(
      "h3",
      n === 41
        ? T("Sorawlar dizimi", "Savollar ro‘yxati", "Список вопросов")
        : T("Oqıwshılar dizimi", "O‘quvchilar ro‘yxati", "Список учеников"),
      side
    );
    E(
      "p",
      T("Hár qatarda bir jazıw. Qálewińizshe ózgertiń.", "Har qatorda bitta yozuv. Tahrirlashingiz mumkin.", "Каждая строка — отдельная запись."),
      side
    );

    const a = E("textarea", null, side);
    a.value = read(
      n === 41
        ? "2 + 3 = ?\n7 × 8 = ?\n√81 = ?"
        : T("Aydos\nAziza\nDaniyar\nMadina", "Aziz\nAziza\nDoniyor\nMadina", "Алексей\nАнна\nДанияр\nМадина")
    );
    const l = E("label", null, side);
    const exclude = E("input", null, l);
    exclude.type = "checkbox";
    exclude.checked = true;
    l.append(T(" Tańlanǵandı qayta tańlama", " Tanlanganni qayta tanlama", " Не повторять выбранное"));
    const hist = E("div", null, side);
    hist.className = "history";

    let pool = [], used = [], rotation = 0, busy = false;
    const ctx = canvas.getContext("2d");

    function entries() {
      return [...new Set(a.value.split("\n").map((s) => s.trim()).filter(Boolean))].slice(0, 100);
    }

    function paint() {
      const count = pool.length;
      ctx.clearRect(0, 0, 800, 800);
      if (!count) return;
      const step = (2 * Math.PI) / count;
      pool.forEach((s, i) => {
        const angle = -Math.PI / 2 + i * step;
        ctx.beginPath();
        ctx.moveTo(400, 400);
        ctx.arc(400, 400, 380, angle, angle + step);
        ctx.closePath();
        ctx.fillStyle = palette[i % palette.length];
        ctx.fill();
        ctx.strokeStyle = "#ffffff99";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.save();
        ctx.translate(400, 400);
        ctx.rotate(angle + step / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "white";
        ctx.font = `700 ${Math.max(14, Math.min(34, 780 / count))}px system-ui`;
        ctx.fillText(s.length > 24 ? s.slice(0, 23) + "…" : s, 350, 5, 270);
        ctx.restore();
      });
      ctx.beginPath();
      ctx.arc(400, 400, 74, 0, 2 * Math.PI);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.strokeStyle = "white";
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.fillStyle = "white";
      ctx.font = "bold 35px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("KAA", 400, 412);
    }

    function refresh() {
      pool = entries().filter((s) => !exclude.checked || !used.includes(s));
      rotation = 0;
      canvas.style.transition = "none";
      canvas.style.transform = "rotate(0deg)";
      void canvas.offsetWidth; // Force reflow before next spin transition
      paint();
      spin.disabled = !pool.length;
      hist.textContent = used.length ? T("Tańlanǵanlar: ", "Tanlanganlar: ", "Выбранные: ") + used.join(" · ") : "";
    }

    function run() {
      if (busy || !pool.length) return;
      busy = true;
      spin.disabled = a.disabled = exclude.disabled = true;
      const i = Math.floor(Math.random() * pool.length);
      const target = 360 - ((i + 0.5) * 360) / pool.length;
      const delta = (((target - rotation) % 360) + 360) % 360;
      rotation += 1800 + delta;
      const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 4200;
      canvas.style.transition = `transform ${ms}ms cubic-bezier(.12,.75,.12,1)`;
      canvas.style.transform = `rotate(${rotation}deg)`;
      setTimeout(() => {
        const s = pool[i];
        used.push(s);
        result.textContent = s;
        result.classList.remove("celebrate");
        void result.offsetWidth;
        result.classList.add("celebrate");
        hist.textContent = T("Tańlanǵanlar: ", "Tanlanganlar: ", "Выбранные: ") + used.join(" · ");
        busy = false;
        a.disabled = exclude.disabled = false;
        spin.disabled = false;
        if (exclude.checked) {
          spin.onclick = () => {
            refresh();
            spin.onclick = run;
            run();
          };
          if (!entries().some((x) => !used.includes(x))) spin.disabled = true;
        }
      }, ms + 40);
    }

    a.oninput = () => {
      save(a.value);
      used = [];
      result.textContent = "—";
      spin.onclick = run;
      refresh();
    };
    exclude.onchange = () => {
      spin.onclick = run;
      refresh();
    };
    B(T("Qayta baslaw", "Qayta boshlash", "Сброс"), () => {
      if (busy) return;
      used = [];
      result.textContent = "—";
      spin.onclick = run;
      refresh();
    }, side);
    refresh();
    return true;
  }

  // QR-026..030, QR-032, QR-035, QR-048 (Editable Formative Quiz & Step Reveal Tools)
  if ([26, 27, 28, 29, 30, 32, 35, 48].includes(n)) {
    const defaults =
      n === 27
        ? "3 × 4 = 12 | 1\n5 × 5 = 20 | 0"
        : n === 29
          ? "2 × 3 | 6\n3 × 4 | 12\n5 × 5 | 25"
          : n === 30
            ? T("Qaysı juwap durıs?", "Qaysi javob to‘g‘ri?", "Какой ответ верный?") + "\nA\nB\nC\nD"
            : n === 32
              ? T(
                  "Búgin neni úyrendińiz?\nQaysı bólim qıyın boldı?",
                  "Bugun nimani o‘rgandingiz?\nQaysi qism qiyin bo‘ldi?",
                  "Что вы сегодня узнали?\nЧто было трудным?"
                )
              : n === 35
                ? T("1. Problema qoyıw\n2. Vizual model\n3. Juwmaq shıǵarıw", "1. Muammo qo‘yish\n2. Vizual model\n3. Xulosa", "1. Постановка\n2. Визуальная модель\n3. Вывод")
                : n === 28
                  ? "3 × 4 = 13 → ? | 12"
                  : n === 48
                    ? "3 + ? = 9 | 6"
                    : "7 × 8 = ? | 56\n√81 = ? | 9";

    const layout = E("div", null);
    layout.className = "question-layout";
    const editor = E("section", null, layout);
    editor.className = "editor-panel";
    E("h3", T("Sorawlardı ózgertiw", "Savollarni tahrirlash", "Редактор вопросов"), editor);
    const pair = ![30, 32, 35].includes(n);
    E(
      "p",
      pair
        ? T("Hár qatarda: soraw | durıs juwap.", "Har qatorda: savol | to‘g‘ri javob.", "Каждая строка: вопрос | ответ.") +
            (n === 27 ? " (1 = ✓, 0 = ×)" : "")
        : T("Hár qatarda bir jazıw.", "Har qatorda bitta yozuv.", "Одна запись на строку."),
      editor
    );

    const a = E("textarea", null, editor);
    a.value = read(defaults);
    const status = E("small", null, editor);
    const stage = E("section", null, layout);
    stage.className = "quiz-stage";
    let data = [], idx = 0, points = 0, answered = false, revealedCount = 1;

    function render() {
      stage.replaceChildren();
      if (!data.length) {
        E("p", T("Dizim bos yamasa nadurıs.", "Ro‘yxat bo‘sh yoki noto‘g‘ri.", "Список пуст или неверен."), stage);
        return;
      }
      if (n === 30) {
        E("h2", data[0], stage);
        const counts = data.slice(1).map(() => 0);
        const box = E("div", null, stage);
        data.slice(1).forEach((s, i) => {
          const rowBox = E("div", null, box);
          rowBox.style.marginBottom = "10px";
          B(s, () => {
            counts[i]++;
            v.textContent = counts[i];
            bar.style.width = (100 * counts[i]) / Math.max(...counts, 1) + "%";
          }, rowBox);
          const v = E("strong", "0", rowBox);
          v.style.marginLeft = "8px";
          const bar = E("div", null, rowBox);
          bar.className = "vote-bar";
        });
        return;
      }
      if (n === 29) {
        const selects = data.map(([qItem, ans]) => {
          const r = E("div", null, stage);
          r.className = "row";
          E("strong", qItem, r);
          const s = E("select", null, r);
          E("option", "—", s);
          [...new Set(data.map((p) => p[1]))].sort().forEach((x) => E("option", x, s));
          return [s, ans];
        });
        const o = E("div", "", stage);
        o.className = "feedback";
        B(T("Tekseriw", "Tekshirish", "Проверить"), () => {
          o.textContent = selects.filter(([s, ans]) => s.value === ans).length + " / " + data.length;
        }, stage);
        return;
      }
      if (n === 35) {
        E("small", `${Math.min(revealedCount, data.length)} / ${data.length}`, stage);
        const listBox = E("div", null, stage);
        listBox.style.textAlign = "left";
        data.slice(0, revealedCount).forEach((item) => {
          const p = E("p", item, listBox);
          p.style.cssText = "background:rgba(255,255,255,.12);padding:10px 14px;border-radius:10px;margin:8px 0;font-weight:700;";
        });
        if (revealedCount < data.length) {
          B(T("Keyingisin ashıw", "Keyingisini ochish", "Открыть следующий"), () => {
            revealedCount++;
            render();
          }, stage);
        }
        B(T("Qayta baslaw", "Qayta boshlash", "Сброс"), () => {
          revealedCount = 1;
          render();
        }, stage);
        return;
      }

      E("small", `${idx + 1} / ${data.length} · ${points} ✓`, stage);
      E("h2", pair ? data[idx][0] : data[idx], stage);
      const feedback = E("div", "", stage);
      feedback.className = "feedback";
      if (n === 32) {
        const ans = E("textarea", null, stage);
        B(T("Saqlaw", "Saqlash", "Сохранить"), () => {
          try {
            const k = key + "-responses";
            const v = window.MathKAAStorage.readJSON(k, Array.isArray) ?? [];
            v.push({ question: data[idx], answer: ans.value });
            window.MathKAAStorage.setItem(k, JSON.stringify(v));
            feedback.textContent = "✓";
          } catch {
            feedback.textContent = "×";
          }
        }, stage);
      } else {
        const test = (v) => {
          if (answered) return;
          const ok = v.trim().toLowerCase() === data[idx][1].trim().toLowerCase();
          if (ok) {
            points++;
            answered = true;
          }
          feedback.textContent = ok ? T("Durıs!", "To‘g‘ri!", "Верно!") : T("Qayta sınap kóriń.", "Qayta urinib ko‘ring.", "Попробуйте ещё.");
        };
        if (n === 27) {
          B(T("Durıs", "To‘g‘ri", "Верно"), () => test("1"), stage);
          B(T("Nadurıs", "Noto‘g‘ri", "Неверно"), () => test("0"), stage);
        } else {
          const input = E("input", null, stage);
          input.placeholder = T("Juwabıńız", "Javobingiz", "Ваш ответ");
          B(T("Tekseriw", "Tekshirish", "Проверить"), () => test(input.value), stage);
        }
      }
      B(T("Keyingi", "Keyingi", "Далее"), () => {
        idx = (idx + 1) % data.length;
        answered = false;
        if (idx === 0) points = 0;
        render();
      }, stage);
    }

    function apply() {
      const raw = a.value.split("\n").map((x) => x.trim()).filter(Boolean);
      data = pair
        ? raw.map((x) => x.split("|").map((y) => y.trim())).filter((x) => x.length === 2 && x.every(Boolean) && (n !== 27 || ["0", "1"].includes(x[1])))
        : raw;
      idx = points = 0;
      answered = false;
      revealedCount = 1;
      const valid = data.length === raw.length && data.length > 0 && (n !== 30 || data.length > 1);
      if (!valid) {
        data = [];
        status.textContent = T("Jazıwlardı tekseriń.", "Yozuvlarni tekshiring.", "Проверьте записи.");
      } else {
        status.textContent = save(a.value)
          ? T("Saqlandı.", "Saqlandi.", "Сохранено.")
          : T("Tek usı aynada saqlandı.", "Faqat shu oynada saqlandi.", "Только в текущем окне.");
      }
      render();
    }

    B(T("Saqlaw hám baslaw", "Saqlash va boshlash", "Сохранить и начать"), apply, editor).className = "primary";
    apply();
    return true;
  }

  return false;
}
