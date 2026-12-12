/* Render charts and export cards using the same full-precision geometry. */
window.KAAPikirChart = (function () {
  "use strict";

  const ns = "http://www.w3.org/2000/svg";
  const { sector } = window.KAAPikirMath;
  const light = { ink: "#0f172a", bg: "#ffffff", line: "#64748b", muted: "#475569" };
  const dark = { ink: "#f1f5f9", bg: "#18263a", line: "#94a3b8", muted: "#cbd5e1" };

  function draw(container, survey, data, prefs, t, fmt, exporting = false) {
    const { rows, max, total } = data;
    const width = exporting ? 640 : Math.max(240, Math.min(640, container.clientWidth || 640));
    const palette = !exporting && prefs.theme === "dark" ? dark : light;
    const horizontal = prefs.chart === "horizontal";
    const radial = ["pie", "doughnut"].includes(prefs.chart);
    const table = prefs.chart === "table";
    const height = horizontal ? 45 + rows.length * 42 : Math.min(radial ? 302 : 330, width);
    const font = "Arial, sans-serif";
    const measure = document.createElement("canvas").getContext("2d");

    function svg(tag, attrs, parent, content) {
      const node = document.createElementNS(ns, tag);
      for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
      if (content !== undefined) node.textContent = content;
      parent?.append(node);
      return node;
    }

    function caption(parent, content, x, y, size = 16, extra = {}) {
      svg("text", { x, y, fill: palette.ink, "font-size": size, "font-family": font, ...extra }, parent, content);
    }

    function wrap(value, size, available) {
      measure.font = size + "px " + font;
      const result = [];
      let line = "";
      for (const word of value.split(/\s+/u)) {
        const joined = line ? line + " " + word : word;
        if (measure.measureText(joined).width <= available) { line = joined; continue; }
        if (line) result.push(line);
        line = "";
        for (const char of word) {
          if (line && measure.measureText(line + char).width > available) {
            result.push(line);
            line = "";
          }
          line += char;
        }
      }
      if (line) result.push(line);
      return result;
    }

    const titleLines = exporting ? wrap(survey.title, 25, width - 48) : [];
    const questionLines = exporting ? wrap(survey.question, 16, width - 48) : [];
    const start = exporting ? 46 + 30 * titleLines.length + 21 * questionLines.length : 0;
    const hasRespondents = survey.mode === "multiple" && survey.respondents !== null;
    const legendLines = exporting ? rows.map((row, index) => {
      const extra = table
        ? fmt(row.votes) + "  |  " + fmt(row.relative, 4) + "  |  " + fmt(row.percentage) + "%  |  " + fmt(row.angle, 4) + "°" +
          (hasRespondents ? "  |  " + fmt(row.respondentPercentage) + "%" : "")
        : metrics(row, prefs, fmt, survey.mode === "multiple" ? t("selectionShare") : "");
      return { row, labels: wrap((index + 1) + ". " + row.label, 16, width - 80),
        details: [extra, !table && hasRespondents && prefs.percents
          ? t("respondentShare") + " " + fmt(row.respondentPercentage) + "%" : ""].filter(Boolean) };
    }) : [];
    const legendHeading = table ? wrap([t("count"), t("relative"), t(survey.mode === "multiple" ? "selection" : "percent"), t("angle"),
      ...(hasRespondents ? [t("respondent")] : [])].join("  |  "), 15, width - 48) : [];
    const drawHeight = table ? 0 : height;
    const fullHeight = start + drawHeight + (exporting
      ? 28 + legendHeading.length * 21 + legendLines.reduce((sum, item) => sum + (item.labels.length + item.details.length) * 20 + 10, 0)
      : 0);
    const image = svg("svg", { width, height: fullHeight, viewBox: "0 0 " + width + " " + fullHeight,
      role: "img", "aria-label": t(prefs.chart) }, container);
    svg("title", {}, image, survey.title);
    svg("desc", {}, image, survey.question);
    svg("rect", { width, height: fullHeight, fill: palette.bg }, image);
    if (exporting) {
      let y = 33;
      for (const line of titleLines) { caption(image, line, 24, y, 25, { "font-weight": "bold" }); y += 30; }
      for (const line of questionLines) { caption(image, line, 24, y, 16); y += 21; }
      caption(image, t(survey.mode === "multiple" ? "selections" : "count") + " · " + fmt(total), 24, y + 6, 15);
    }
    if (!table) {
      const plot = svg("g", { transform: "translate(0 " + start + ")" }, image);
      if (!total) {
        caption(plot, t("empty"), width / 2, height / 2, 23, { "text-anchor": "middle" });
      } else if (radial) {
        const ring = prefs.chart === "doughnut";
        let angle = 0;
        const radius = Math.min(133, height / 2 - 14);
        const wheel = svg("g", { transform: "translate(" + width / 2 + " " + height / 2 + ")" }, plot);
        const lastPositive = rows.findLastIndex(row => row.votes > 0);
        const labelLayer = svg("g", {}, null);
        rows.forEach((row, index) => {
          if (!row.votes) return;
          const end = index === lastPositive ? 360 : angle + row.angle;
          const wedge = svg("path", { d: sector(angle, end, radius, ring ? .53 * radius : 0),
            fill: row.color, stroke: palette.bg, "stroke-width": 1.5 }, wheel);
          svg("title", {}, wedge, row.label + " · " + fmt(row.votes) + " · " + fmt(row.percentage) + "%");
          if (row.angle >= 17) {
            const rad = (angle + end) * Math.PI / 360 - Math.PI / 2;
            caption(labelLayer, String(index + 1), Math.cos(rad) * .77 * radius, Math.sin(rad) * .77 * radius + 5, 16,
              { "text-anchor": "middle", fill: "#0f172a", stroke: "#ffffff", "stroke-width": 4, "paint-order": "stroke" });
          }
          angle = end;
        });
        wheel.append(labelLayer);
      } else {
        const top = 24;
        const tickCount = horizontal && width < 400 ? 3 : 4;
        const step = Math.max(1, Math.ceil(max / tickCount));
        const bound = step * Math.ceil(max / step);
        measure.font = "14px " + font;
        const tickWidth = measure.measureText(fmt(bound)).width;
        const left = horizontal ? 38 : Math.max(40, Math.ceil(tickWidth) + 14);
        const right = width - (horizontal ? Math.max(23, Math.ceil(tickWidth / 2) + 8) : 21);
        const bottom = height - 48;
        const band = horizontal ? 42 : (right - left) / rows.length;
        const grid = value => {
          const scale = value / bound;
          const x = horizontal ? left + scale * (right - left) : left;
          const y = horizontal ? top : bottom - scale * (bottom - top);
          if (prefs.grid || value === 0) svg("line", { x1: x, y1: y,
            x2: horizontal ? x : right, y2: horizontal ? height - 31 : y,
            stroke: palette.line, "stroke-width": value ? .6 : 1.3 }, plot);
          caption(plot, fmt(value), horizontal ? x : left - 8, horizontal ? height - 11 : y + 5,
            14, { "text-anchor": horizontal ? "middle" : "end", fill: palette.muted });
        };
        for (let value = 0; value <= bound; value += step) grid(value);
        rows.forEach((row, index) => {
          const scale = row.votes / bound;
          const position = horizontal ? top + index * band + 3 : left + index * band + band * .17;
          const w = horizontal ? scale * (right - left) : band * .66;
          const h = horizontal ? 25 : scale * (bottom - top);
          const rect = svg("rect", { x: horizontal ? left : position, y: horizontal ? position : bottom - h,
            width: w, height: h, rx: 3, fill: row.color, stroke: palette.ink, "stroke-width": .6 }, plot);
          svg("title", {}, rect, row.label + " · " + fmt(row.votes) + " · " + fmt(row.percentage) + "%");
          caption(plot, String(index + 1), horizontal ? left - 12 : position + w / 2,
            horizontal ? position + 18 : bottom + 24, 16, { "text-anchor": horizontal ? "end" : "middle" });
        });
      }
    }
    if (exporting) {
      let y = start + drawHeight + 16;
      for (const line of legendHeading) { caption(image, line, 24, y, 15); y += 21; }
      for (const { row, labels, details } of legendLines) {
        svg("rect", { x: 24, y: y - 11, width: 12, height: 12, rx: 2,
          fill: row.color, stroke: palette.ink, "stroke-width": 1 }, image);
        for (const line of labels) { caption(image, line, 46, y); y += 20; }
        for (const line of details) { caption(image, line, 46, y, 15, { fill: palette.muted }); y += 20; }
        y += 10;
      }
    }
    return image;
  }

  function metrics(row, prefs, fmt, share = "") {
    const percentage = [share, fmt(row.percentage) + "%"].filter(Boolean).join(" ");
    return [prefs.counts ? fmt(row.votes) : "", prefs.percents ? percentage : ""]
      .filter(Boolean).join(" · ");
  }

  return { draw, metrics };
})();
