/* QR-031 SVG rendering and frequency views. */
window.KAABulitView = (function () {
  "use strict";

  const ns = "http://www.w3.org/2000/svg";
  const font = { sans: "Arial, sans-serif", serif: "Georgia, serif", mono: "Courier New, monospace" };
  const colors = {
    mathkaa: [
      ["#1e40af", "#0f766e", "#92400e", "#4338ca", "#0f172a"],
      ["#93c5fd", "#5eead4", "#fde68a", "#c4b5fd", "#e2e8f0"]
    ],
    ocean: [
      ["#075985", "#155e75", "#115e59", "#1e40af", "#365314"],
      ["#7dd3fc", "#67e8f9", "#5eead4", "#a5b4fc", "#d9f99d"]
    ],
    warm: [
      ["#9a3412", "#92400e", "#9f1239", "#701a75", "#6d28d9"],
      ["#fdba74", "#fde68a", "#fda4af", "#f0abfc", "#c4b5fd"]
    ]
  };

  function element(name, parent, text) {
    const node = document.createElement(name);
    if (text !== undefined) node.textContent = text;
    parent?.append(node);
    return node;
  }

  function svg(name, attrs, parent, text) {
    const node = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    parent?.append(node);
    return node;
  }

  const scratch = svg("svg", { class: "measure", "aria-hidden": "true" }, document.body);
  const probe = svg("text", { "font-weight": 700 }, scratch);

  function measure(word, size, family) {
    probe.setAttribute("font-family", font[family]);
    probe.setAttribute("font-size", size);
    probe.textContent = word;
    const { x, y, width, height } = probe.getBBox();
    return { x, y, width, height };
  }

  function guide(root, settings, fill) {
    const { shape, width, height } = settings;
    if (shape === "ellipse" || shape === "circle") {
      const rx = (shape === "circle" ? Math.min(width, height) : width) / 2 - 12;
      const ry = shape === "circle" ? rx : height / 2 - 12;
      svg("ellipse", { cx: width / 2, cy: height / 2, rx, ry, fill }, root);
    } else {
      const areas = window.KAABulitModel.shapeRects(shape, width, height);
      for (const box of areas) {
        svg("rect", { x: box.left, y: box.top, width: box.right - box.left, height: box.bottom - box.top, fill }, root);
      }
    }
  }

  function wordCloud(settings, layout, title, t, fmt, choose) {
    const { width, height, theme, palette } = settings;
    const dark = theme === "dark";
    const ink = dark ? "#e2e8f0" : "#334155";
    const root = svg("svg", { width, height, viewBox: "0 0 " + width + " " + height,
      role: choose ? "group" : "img", "aria-label": t("visual") });
    svg("title", {}, root, title);
    svg("rect", { width, height, fill: dark ? "#18263a" : "#ffffff" }, root);
    guide(root, settings, dark ? "#1d304b" : "#edf4ff");
    if (!layout.placed.length) {
      svg("text", { x: width / 2, y: height / 2, "text-anchor": "middle", fill: ink,
        "font-size": 17, "font-family": font.sans }, root, t("empty"));
    }
    for (const row of layout.placed) {
      const fill = colors[palette][Number(dark)][row.colorIndex % colors[palette][Number(dark)].length];
      const x = -row.glyph.x - row.glyph.width / 2;
      const y = -row.glyph.y - row.glyph.height / 2;
      const transform = "translate(" + row.x + " " + row.y + ") rotate(" + row.angle + ")";
      const text = svg("text", { x, y, transform, "font-family": font[settings.font], fill,
        "font-size": row.size, "font-weight": 700 }, root, row.word);
      if (choose) {
        text.setAttribute("role", "button");
        text.setAttribute("tabindex", "0");
        text.setAttribute("aria-label", row.word + " · " + fmt(row.count));
        text.dataset.word = row.word;
        text.addEventListener("click", () => choose(row.word));
        text.addEventListener("keydown", event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            choose(row.word);
          }
        });
      }
    }
    return root;
  }

  function entryButton(parent, row, choose, label = row.word) {
    const button = element("button", parent, label);
    button.type = "button";
    button.dataset.word = row.word;
    button.onclick = () => choose(row.word);
    return button;
  }

  function table(parent, data, t, fmt, choose) {
    const wrap = element("div", parent);
    wrap.className = "table-wrap";
    const table = element("table", wrap);
    const header = element("tr", element("thead", table));
    for (const key of ["word", "frequency", "relative", "percent"]) {
      element("th", header, t(key)).scope = "col";
    }
    const body = element("tbody", table);
    for (const row of data.rows) {
      const tr = element("tr", body);
      const head = element("th", tr);
      head.scope = "row";
      entryButton(head, row, choose);
      element("td", tr, fmt(row.count));
      element("td", tr, fmt(row.relative, 4));
      element("td", tr, fmt(row.percentage) + "%");
    }
  }

  function bars(parent, data, t, fmt, choose) {
    const list = element("ol", parent);
    list.className = "bars";
    if (data.rows.length > 15) element("p", parent, t("topBars"));
    const maximum = data.rows[0]?.count || 1;
    for (const row of data.rows.slice(0, 15)) {
      const item = element("li", list);
      entryButton(item, row, choose, row.word + " · " + fmt(row.count));
      const bar = element("meter", item);
      bar.max = maximum;
      bar.value = row.count;
      bar.setAttribute("aria-label", row.word + " · " + t("frequency"));
    }
  }

  return { element, measure, wordCloud, table, bars };
})();
