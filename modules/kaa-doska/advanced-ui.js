(function () {
  "use strict";
  const math = window.KAADoskaMath;
  const formulas = window.KAADoskaFormulas;
  const constructions = window.KAADoskaConstructions;
  const groups = {
    instruments: constructions.guides,
    constructions: ["point", "ray", "parallel", "perpendicular", "angle"],
    shapes: ["pentagon", "hexagon", "ellipse", "sector", "cube", "pyramid", "cylinder"],
    notation: ["formula"]
  };
  const parameters = ["a", "b", "c"];
  const defaults = { a: 1, b: 0, c: 0 };

  function create(tr, actions) {
    const get = id => document.getElementById(id);
    const t = key => tr("eboard." + key);
    const fields = get("eboardFormulaFields");
    const kind = get("eboardFormulaKind");
    const preview = get("eboardFormulaPreview");
    const context = preview.getContext("2d");
    const parameterInputs = {};
    let editing;
    let formulaTarget;

    function el(tag, text) {
      const node = document.createElement(tag);
      if (text !== undefined) node.textContent = text;
      return node;
    }

    for (const [group, tools] of Object.entries(groups)) {
      const details = el("details");
      details.className = "eb-advanced";
      const summary = el("summary");
      summary.dataset.ebIcon = { instruments: "ruler", constructions: "angle", shapes: "cube", notation: "formula" }[group];
      const caption = el("span", t(group));
      caption.className = "eb-caption";
      caption.dataset.i18n = "eboard." + group;
      summary.append(caption);
      details.append(summary);
      for (const tool of tools) {
        const button = el("button");
        button.type = "button";
        button.className = "eb-bg-chip";
        button.dataset.ebTool = tool;
        button.dataset.ebIcon = tool;
        const label = el("span", t(tool));
        label.className = "eb-caption";
        label.dataset.i18n = "eboard." + tool;
        button.append(label);
        button.addEventListener("click", () => { actions.tool(tool); details.open = false; });
        details.append(button);
      }
      get("eboardAdvancedTools").append(details);
    }
    const snap = el("details");
    snap.className = "eb-advanced";
    const summary = el("summary");
    summary.dataset.ebIcon = "grid";
    const snapCaption = el("span", t("snap"));
    snapCaption.className = "eb-caption";
    snapCaption.dataset.i18n = "eboard.snap";
    summary.append(snapCaption);
    snap.append(summary);
    const snapInputs = ["snapGrid", "snapPoints"].map(key => {
      const input = el("input");
      input.type = "checkbox";
      const label = el("label");
      const text = el("span", t(key));
      text.dataset.i18n = "eboard." + key;
      label.append(input, text);
      snap.append(label);
      return input;
    });
    get("eboardAdvancedTools").append(snap);

    for (const parameter of parameters) {
      const label = el("label");
      const slider = el("input"), number = el("input");
      slider.type = "range";
      number.type = "number";
      for (const input of [slider, number]) {
        input.min = "-20";
        input.max = "20";
        input.step = "0.01";
        input.value = defaults[parameter];
      }
      slider.setAttribute("aria-label", parameter);
      number.setAttribute("aria-label", parameter);
      slider.addEventListener("input", () => { number.value = slider.value; });
      number.addEventListener("input", () => { slider.value = number.value; });
      label.append(document.createTextNode(parameter), slider, number);
      get("eboardGraphParameters").append(label);
      parameterInputs[parameter] = { slider, number };
    }

    function params() {
      return Object.fromEntries(parameters.map(key => [key, parameterInputs[key].number.valueAsNumber]));
    }
    function startGraph(obj) {
      editing = obj?.id;
      const values = obj?.parameters || defaults;
      for (const key of parameters) {
        parameterInputs[key].number.value = parameterInputs[key].slider.value = values[key];
      }
      get("eboardGraphResults").replaceChildren();
      get("eboardGraphExpr").value = obj?.expr || get("eboardGraphExpr").value;
    }
    function graphDraft() {
      const expr = get("eboardGraphExpr").value.trim();
      const parameters = params();
      const fn = Object.values(parameters).every(v => Number.isFinite(v) && Math.abs(v) <= 20)
        && math.compile(expr, parameters);
      return { expr, parameters, fn, editing };
    }
    get("eboardAnalyze").addEventListener("click", () => {
      const draft = graphDraft();
      const lo = get("eboardGraphFrom").valueAsNumber, hi = get("eboardGraphTo").valueAsNumber;
      const results = get("eboardGraphResults");
      results.replaceChildren();
      if (!draft.fn || !(hi - lo >= 1e-8) || Math.max(Math.abs(lo), Math.abs(hi)) > 1e6) {
        results.textContent = t("analysisInvalid");
        return;
      }
      const format = value => Number.isFinite(value) ? String(Number(value.toPrecision(7))) : "—";
      function list(label, roots) {
        results.append(el("p", label + " · " + (roots === null ? t("coincident")
          : roots.slice(0, 16).map(format).join(", ") || "∅")));
      }
      list(t("roots"), math.zeros(draft.fn, lo, hi));
      const curves = [{ expr: draft.expr, fn: draft.fn }];
      for (const graph of actions.graphs()) {
        if (graph.id === draft.editing) continue;
        const fn = math.compile(graph.expr, graph.parameters);
        if (!fn) continue;
        list(t("intersections") + " · " + graph.expr, math.zeros(x => draft.fn(x) - fn(x), lo, hi));
        curves.push({ expr: graph.expr, fn });
      }
      const table = el("table");
      function row(section, tag, values) {
        const row = el("tr");
        values.forEach(value => row.append(el(tag, value)));
        section.append(row);
      }
      row(table.createTHead(), "th", ["x", ...curves.map(curve => curve.expr)]);
      const body = table.createTBody();
      for (let i = 0; i <= 8; i++) {
        const x = lo + (hi - lo) * i / 8;
        row(body, "td", [format(x), ...curves.map(curve => format(curve.fn(x)))]);
      }
      results.append(table);
    });

    function formula() {
      return { kind: kind.value, values: [...fields.querySelectorAll("input")].map(input => input.value.trim()) };
    }
    function drawFormula() {
      context.clearRect(0, 0, preview.width, preview.height);
      const layout = formulas.layout(context, formula(), 28);
      if (!layout) return;
      context.save();
      context.fillStyle = context.strokeStyle = "#0f172a";
      context.translate(8, 8);
      const fit = Math.min(1, (preview.width - 16) / layout.width);
      context.scale(fit, fit);
      layout.draw(0, 0);
      context.restore();
    }
    function buildFields(values = []) {
      fields.replaceChildren(...formulas.fields[kind.value].map((key, index) => {
        const label = el("label");
        const title = el("span", t(key));
        title.dataset.i18n = "eboard." + key;
        const input = el("input");
        input.maxLength = 80;
        input.required = true;
        input.value = values[index] || "";
        label.append(title, input);
        return label;
      }));
      drawFormula();
    }
    function localize() {
      const current = kind.value;
      kind.replaceChildren(...Object.keys(formulas.fields).map(key => new Option(t(key), key)));
      if (current) kind.value = current;
      if (!fields.children.length) buildFields();
    }
    kind.addEventListener("change", () => buildFields());
    fields.addEventListener("input", drawFormula);
    get("eboardFormulaPopover").addEventListener("submit", event => {
      event.preventDefault();
      const model = formula();
      if (formulas.valid(model) && model.values.every(Boolean)) actions.formula(model, formulaTarget);
    });
    get("eboardFormulaCancel").addEventListener("click", () => actions.tool("pen"));
    get("eboardTraceGuide").addEventListener("click", actions.traceGuide);
    get("eboardEditGraph").addEventListener("click", () => {
      const object = actions.selected();
      if (object?.type === "graph" && !object.locked) actions.editGraph(object);
      if (object?.type === "formula" && !object.locked) {
        formulaTarget = object.id;
        kind.value = object.formula.kind;
        buildFields(object.formula.values);
        actions.openFormula();
      }
    });
    get("eboardSolidYaw").addEventListener("change", event => {
      actions.modify({ yaw: event.target.valueAsNumber * Math.PI / 180 });
    });

    function update(obj) {
      const out = get("eboardMeasurement");
      out.textContent = "";
      const metrics = obj && constructions.metrics(obj);
      if (metrics) out.textContent = Object.entries(metrics)
        .filter(([, value]) => Number.isFinite(value))
        .map(([key, value]) => t(key) + " " + Number(value.toPrecision(5)) + (key === "angle" ? "°" : key === "area" ? " u²" : " u"))
        .join(" · ");
      get("eboardTraceGuide").hidden = !constructions.guides.includes(obj?.kind);
      const edit = get("eboardEditGraph");
      edit.hidden = !["graph", "formula"].includes(obj?.type);
      edit.disabled = Boolean(obj?.locked);
      const editKey = obj?.type === "formula" ? "editFormula" : "editGraph";
      window.KAADoskaWorkspaceUI.caption(edit, "eboard." + editKey, t(editKey));
      const solid = get("eboardSolidControl");
      solid.hidden = !["cube", "pyramid", "cylinder"].includes(obj?.kind);
      get("eboardSolidYaw").disabled = Boolean(obj?.locked);
      if (!solid.hidden) get("eboardSolidYaw").value = Math.round((obj.yaw ?? 0.55) * 180 / Math.PI);
    }
    localize();
    return { localize, update, startGraph, graphDraft, snap: () => snapInputs.map(input => input.checked),
      startFormula() { formulaTarget = undefined; } };
  }

  window.KAADoskaAdvancedUI = { create };
})();
