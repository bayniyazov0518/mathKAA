(function () {
  "use strict";

  const escape = value => String(value).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);

  // Implements the Canvas operations used by the board painter.
  function documentFor(width, height) {
    const defs = [];
    const measure = document.createElement("canvas").getContext("2d");
    const keys = ["matrix", "strokeStyle", "fillStyle", "lineWidth", "lineCap", "lineJoin",
      "globalAlpha", "globalCompositeOperation", "font", "textBaseline", "dash"];

    function context(mask = false) {
      let path = [];
      let hasPoint = false;
      const states = [];
      const ctx = {
        vector: true, elements: [], matrix: new DOMMatrix(), dash: [],
        strokeStyle: "#000", fillStyle: "#000", lineWidth: 1, lineCap: "butt", lineJoin: "miter",
        globalAlpha: 1, globalCompositeOperation: "source-over", font: "10px sans-serif",
        textBaseline: "alphabetic",
        save() { states.push(Object.fromEntries(keys.map(key => [key, this[key]]))); },
        restore() { Object.assign(this, states.pop()); },
        setTransform(...values) { this.matrix = new DOMMatrix(values); },
        translate(x, y) { this.matrix = this.matrix.translate(x, y); },
        scale(x, y) { this.matrix = this.matrix.scale(x, y); },
        rotate(radians) { this.matrix = this.matrix.rotate(radians * 180 / Math.PI); },
        setLineDash(dash) { this.dash = dash; },
        beginPath() { path = []; hasPoint = false; },
        moveTo(x, y) { path.push("M" + x + " " + y); hasPoint = true; },
        lineTo(x, y) {
          if (hasPoint) path.push("L" + x + " " + y);
          else this.moveTo(x, y);
        },
        closePath() { path.push("Z"); },
        quadraticCurveTo(x, y, endX, endY) { path.push("Q" + [x, y, endX, endY].join(" ")); },
        arc(x, y, r, start, end, ccw) { this.ellipse(x, y, r, r, 0, start, end, ccw); },
        ellipse(x, y, rx, ry, rotation, start, end, ccw) {
          const turn = Math.PI * 2;
          let sweep = Math.abs(end - start) >= turn ? (ccw ? -turn : turn) : (end - start) % turn;
          if (ccw && sweep > 0) sweep -= turn;
          if (!ccw && sweep < 0) sweep += turn;
          const point = t => {
            const a = rx * Math.cos(t), b = ry * Math.sin(t);
            return [x + a * Math.cos(rotation) - b * Math.sin(rotation), y + a * Math.sin(rotation) + b * Math.cos(rotation)];
          };
          this.lineTo(...point(start));
          if (!rx || !ry) {
            this.lineTo(...point(start + sweep));
            return;
          }
          const parts = Math.max(1, Math.ceil(Math.abs(sweep) / Math.PI));
          for (let i = 1; i <= parts; i++) {
            path.push("A" + [rx, ry, rotation * 180 / Math.PI, 0, ccw ? 0 : 1,
              ...point(start + sweep * i / parts)].join(" "));
          }
        },
        append(mark) {
          const { a, b, c, d, e, f } = this.matrix;
          this.elements.push(`<g transform="matrix(${[a,b,c,d,e,f].join(" ")})" opacity="${this.globalAlpha}">${mark}</g>`);
        },
        color(value) { return escape(mask ? "#000" : value); },
        strokeAttributes() {
          return `fill="none" stroke="${this.color(this.strokeStyle)}" stroke-width="${this.lineWidth}" stroke-linecap="${this.lineCap}" stroke-linejoin="${this.lineJoin}"`
            + (this.dash.length ? ` stroke-dasharray="${this.dash.join(" ")}"` : "");
        },
        stroke() { if (hasPoint) this.append(`<path d="${path.join(" ")}" ${this.strokeAttributes()}/>`); },
        fill() { if (hasPoint) this.append(`<path d="${path.join(" ")}" fill="${this.color(this.fillStyle)}"/>`); },
        rect(x, y, w, h, attributes) {
          if (w < 0) { x += w; w = -w; }
          if (h < 0) { y += h; h = -h; }
          this.append(`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attributes}/>`);
        },
        fillRect(x, y, w, h) { this.rect(x, y, w, h, `fill="${this.color(this.fillStyle)}"`); },
        strokeRect(x, y, w, h) { this.rect(x, y, w, h, this.strokeAttributes()); },
        fillText(text, x, y) {
          this.append(`<text x="${x}" y="${y}" dominant-baseline="${this.textBaseline === "top" ? "text-before-edge" : "alphabetic"}" fill="${this.color(this.fillStyle)}" style="font:${escape(this.font)}">${escape(text)}</text>`);
        },
        measureText(text) { measure.font = this.font; return measure.measureText(text); },
        drawImage(image, x, y, w, h) {
          if (!/^data:image\/(?:png|jpeg|webp|gif);base64,[\da-z+/=]+$/i.test(image.src)) {
            throw new Error("Non-embedded raster");
          }
          this.append(`<image href="${escape(image.src)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`);
        }
      };
      return ctx;
    }

    function erase(ink, mask) {
      if (!ink.elements.length || !mask.elements.length) return;
      const id = "erase-" + defs.length;
      defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="white"/>${mask.elements.join("")}</mask>`);
      ink.elements = [`<g mask="url(#${id})">${ink.elements.join("")}</g>`];
    }

    return { context, erase, serialize: (...layers) =>
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${defs.join("")}</defs>${layers.map(layer => layer.elements.join("")).join("")}</svg>` };
  }

  window.KAADoskaVector = { documentFor };
})();
