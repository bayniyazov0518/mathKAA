/**
 * MathKAA KAAOray — the record of the Circle Board
 * With a server, the card shows who drew the best circle, and whoever beats it
 * is asked for a name. No account is needed. The server measures the drawn
 * points itself, so the page only suggests a record. Without a server, or
 * without the internet, the card shows the visitor's own best, as before.
 */
(function (root) {
  "use strict";

  const MAX_POINTS = 2000; // as on the server
  const PATH = "records/circle";
  const isRecord = (value) =>
    value === null ||
    (typeof value === "object" && /^[0-9a-f]{24}$/.test(value.id) && typeof value.name === "string" &&
      value.name.length <= 20 && Number.isFinite(value.score));

  function createCircleRecord({ dom, t, server, board }) {
    let translate = t;
    let record; // undefined: not known, null: nobody has one yet
    let candidate = null; // the best circle that may still become the record
    let errorKey = "";
    let busy = false;

    const text = (key) => translate(`home.circle.${key}`);
    const percent = (score) => `${String(score).replace(".", ",")}%`;

    function render() {
      const known = record !== undefined;
      dom.own.hidden = known;
      dom.record.hidden = !known;
      dom.recordValue.textContent = record ? percent(record.score) : "–";
      dom.recordName.textContent = record ? record.name : "";
      dom.recordName.title = record ? record.name : "";
      const label = text("deleteRecord");
      dom.deleteBtn.hidden = !(record && server.user()?.admin);
      dom.deleteBtn.title = label;
      dom.deleteBtn.setAttribute("aria-label", label);
      if (candidate) dom.formTitle.textContent = `${text("newRecord")} ${percent(candidate.score)}`;
      dom.error.textContent = errorKey && text(errorKey);
      dom.saveBtn.disabled = busy;
      board.setPrecise(known);
    }

    async function load() {
      try {
        const answer = await server.request("GET", PATH);
        if (!isRecord(answer.record)) throw new Error("unexpected answer");
        record = answer.record;
      } catch {
        record = undefined;
      }
      render();
    }

    function closeForm() {
      dom.form.hidden = true;
      candidate = null;
      errorKey = "";
      render();
    }

    // Somebody else may have set a new record since the page was opened.
    async function offer() {
      await load();
      if (!candidate || !dom.form.hidden) return;
      if (record === undefined || (record && candidate.score <= record.score)) {
        candidate = null;
        return;
      }
      if (board.isDrawing()) return; // asked again when this line is finished
      dom.form.hidden = false;
      render();
      dom.name.focus({ preventScroll: true });
    }

    dom.form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (busy || !candidate) return;
      busy = true;
      errorKey = "";
      render();
      try {
        const answer = await server.request("POST", PATH, { name: dom.name.value, points: candidate.points });
        record = answer.record;
        closeForm();
      } catch (error) {
        errorKey = { badProfileName: "badName", notRecord: "notRecord", tooMany: "tooMany" }[error.key] ?? "notSaved";
        if (errorKey === "notRecord") await load();
      } finally {
        busy = false;
        render();
        // A disabled button loses the focus, and Escape would no longer reach the form.
        if (!dom.form.hidden) dom.name.focus({ preventScroll: true });
      }
    });
    dom.closeBtn.addEventListener("click", closeForm);
    dom.form.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation(); // closes the question only, not fullscreen
      closeForm();
    });

    dom.deleteBtn.addEventListener("click", async () => {
      if (!record || !window.confirm(`${text("deleteRecord")}: ${record.name}, ${percent(record.score)}?`)) return;
      try {
        await server.request("DELETE", `${PATH}/${record.id}`);
      } catch (error) {
        window.alert(text("notSaved"));
      }
      await load();
    });
    server.onChange(render);

    return {
      setContext(ctx) {
        translate = ctx.t;
        render();
        void load();
      },
      drawn(points, score) {
        if (points.length <= MAX_POINTS && (!candidate || score > candidate.score)) candidate = { points, score };
      },
      finished() {
        if (candidate) void offer();
      }
    };
  }

  root.KAAOrayCircleRecord = { createCircleRecord };
})(window);
