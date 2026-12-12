/* QR-030 survey validation, mathematics and interchange. */
(function (root) {
  "use strict";

  const limit = 1000000;
  const colors = ["#2563eb", "#0d9488", "#b45309", "#9333ea", "#be123c", "#0369a1",
    "#4d7c0f", "#a21caf", "#c2410c", "#4338ca", "#475569", "#047857"];
  const charts = ["vertical", "horizontal", "pie", "doughnut", "table"];
  let nextId = 0;
  const id = () => root.crypto?.randomUUID?.() || Date.now().toString(36) + "-" + ++nextId;
  const count = value => Number.isInteger(value) && value >= 0 && value <= limit;
  const key = value => typeof value === "string" && /^[a-z0-9-]{1,72}$/i.test(value);
  const hex = value => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
  const text = (value, length, allowEmpty = false) => typeof value === "string" &&
    value.length <= length && (allowEmpty || Boolean(value.trim())) &&
    !/[\x00-\x1f\x7f\uD800-\uDFFF]/u.test(value) && !/[\uFFFE\uFFFF]/u.test(value);
  const option = (label, index, votes = 0) => ({ id: id(), label, color: colors[index], votes });

  function survey(title, question, labels, votes = []) {
    return { id: id(), title, question, mode: "single", respondents: null,
      options: labels.map((label, index) => option(label, index, votes[index] ?? 0)), snapshots: [] };
  }

  function validate(value, snapshot = false) {
    if (!value || !key(value.id) || !text(value.title, 100) || !text(value.question, 180) ||
        !["single", "multiple"].includes(value.mode) || !Array.isArray(value.options) ||
        value.options.length < 2 || value.options.length > 12) return null;
    const ids = new Set();
    const options = [];
    for (const item of value.options) {
      if (!item || !key(item.id) || ids.has(item.id) || !text(item.label, 100) ||
          !hex(item.color) || !count(item.votes)) return null;
      ids.add(item.id);
      options.push({ id: item.id, label: item.label, color: item.color, votes: item.votes });
    }
    const max = Math.max(...options.map(item => item.votes));
    const respondents = value.respondents;
    if (respondents !== null && (value.mode !== "multiple" || !count(respondents) ||
        respondents < max || respondents === 0)) return null;
    const cleared = { id: value.id, title: value.title, question: value.question,
      mode: value.mode, respondents, options };
    if (snapshot) return cleared;
    if (!Array.isArray(value.snapshots) || value.snapshots.length > 24) return null;
    const snapshots = value.snapshots.map(item => validate(item, true));
    if (snapshots.includes(null) || new Set(snapshots.map(item => item.id)).size !== snapshots.length) return null;
    return { ...cleared, snapshots };
  }

  function stats(value) {
    const total = value.options.reduce((sum, item) => sum + item.votes, 0);
    const max = Math.max(...value.options.map(item => item.votes));
    const min = Math.min(...value.options.map(item => item.votes));
    const modes = max ? value.options.filter(item => item.votes === max).map(item => item.label) : [];
    const rows = value.options.map(item => {
      const relative = total ? item.votes / total : 0;
      return { ...item, relative, percentage: 100 * relative, angle: 360 * relative,
        respondentPercentage: value.mode === "multiple" && value.respondents
          ? 100 * item.votes / value.respondents : null };
    });
    return { total, max, min, modes, rows };
  }

  function compare(current, previous) {
    const { rows: a, total: currentTotal } = stats(current);
    const { rows: b, total: previousTotal } = stats(previous);
    const before = new Map(b.map(row => [row.id, row]));
    const after = new Map(a.map(row => [row.id, row]));
    const aligned = new Set([...after.keys(), ...before.keys()]);
    return Array.from(aligned, key => {
      const now = after.get(key);
      const then = before.get(key);
      const both = now && then;
      return { now, then, absolute: both ? now.votes - then.votes : null,
        points: both && current.mode === previous.mode && currentTotal && previousTotal
          ? now.percentage - then.percentage : null,
        respondentPoints: both && now.respondentPercentage !== null && then.respondentPercentage !== null
          ? now.respondentPercentage - then.respondentPercentage : null };
    });
  }

  function sector(start, end, radius, innerRadius = 0) {
    if (end <= start) return "";
    const point = (angle, r) => {
      const rad = angle * Math.PI / 180 - Math.PI / 2;
      return [r * Math.cos(rad), r * Math.sin(rad)].map(x => Number(x.toFixed(8))).join(" ");
    };
    const arc = (r, a, b, sweep) => {
      const large = Math.abs(b - a) > 180 ? 1 : 0;
      if (Math.abs(b - a) >= 359.9999999) {
        const mid = (a + b) / 2;
        return "A " + r + " " + r + " 0 0 " + sweep + " " + point(mid, r) +
          " A " + r + " " + r + " 0 0 " + sweep + " " + point(b, r);
      }
      return "A " + r + " " + r + " 0 " + large + " " + sweep + " " + point(b, r);
    };
    return "M " + point(start, radius) + " " + arc(radius, start, end, 1) +
      (innerRadius ? " L " + point(end, innerRadius) + " " + arc(innerRadius, end, start, 0) : " L 0 0") + " Z";
  }

  function parse(source) {
    try {
      const data = JSON.parse(source);
      return data?.format === "MathKAA.QR-030" && data.version === 1 ? validate(data.survey) : null;
    } catch {
      return null;
    }
  }

  function csv(rows) {
    return "\uFEFF" + rows.map(row => row.map(value => {
      let cell = String(value ?? "");
      if (typeof value === "string" && (/^[\s\uFEFF]*[=+\-@＝＋－＠]/u.test(cell) || /^[\t\r\n]/u.test(cell))) {
        cell = "'" + cell;
      }
      return '"' + cell.replaceAll('"', '""') + '"';
    }).join(",")).join("\r\n") + "\r\n";
  }

  root.KAAPikirMath = { limit, colors, charts, id, count, text, option, survey,
    validate, stats, compare, sector, parse, csv };
})(globalThis);
