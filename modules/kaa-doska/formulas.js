(function () {
  "use strict";

  const fields = {
    fraction: ["numerator", "denominator"], power: ["base", "exponent"],
    root: ["radicand"], equation: ["leftSide", "rightSide"],
    integral: ["lowerLimit", "upperLimit", "integrand", "variable"],
    matrix: ["cell11", "cell12", "cell21", "cell22"]
  };

  function layout(ctx, formula, size) {
    const text = (str, scale = 1) => {
      const font = `${size * scale}px "Cambria Math", "STIX Two Text", serif`;
      ctx.save();
      ctx.font = font;
      const width = ctx.measureText(str).width;
      ctx.restore();
      return { width, height: size * scale * 1.3, draw(x, y) {
        ctx.font = font;
        ctx.textBaseline = "top";
        ctx.fillText(str, x, y);
      } };
    };
    const line = (x, y, endX, endY) => {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(endX, endY); ctx.stroke();
    };
    const box = (width, height, draw) => ({ width, height, draw });
    const gap = size * 0.18;
    const [a, b, c, d] = formula.values.map(value => value || "□");
    const A = text(a), B = text(b || "");
    switch (formula.kind) {
      case "fraction": {
        const width = Math.max(A.width, B.width) + 2 * gap;
        return box(width, A.height + B.height + 2 * gap, (x, y) => {
          A.draw(x + (width - A.width) / 2, y);
          line(x, y + A.height + gap, x + width, y + A.height + gap);
          B.draw(x + (width - B.width) / 2, y + A.height + gap * 2);
        });
      }
      case "power": {
        const exp = text(b, 0.66);
        return box(A.width + exp.width, A.height + exp.height / 2, (x, y) => {
          A.draw(x, y + exp.height / 2); exp.draw(x + A.width, y);
        });
      }
      case "root": {
        const root = text("√");
        return box(root.width + A.width + gap, A.height + gap, (x, y) => {
          root.draw(x, y + gap); A.draw(x + root.width, y + gap);
          line(x + root.width - gap / 2, y + gap, x + root.width + A.width + gap, y + gap);
        });
      }
      case "equation": return text(a + " = " + b);
      case "integral": {
        const sign = text("∫", 1.55), low = text(a, 0.55), high = text(b, 0.55);
        const body = text(c + " d" + d);
        const lead = sign.width + Math.max(low.width, high.width) + gap;
        return box(lead + body.width, sign.height + gap, (x, y) => {
          sign.draw(x, y); high.draw(x + sign.width, y);
          low.draw(x + sign.width, y + sign.height - low.height);
          body.draw(x + lead, y + size * 0.35);
        });
      }
      case "matrix": {
        const C = text(c), D = text(d);
        const w1 = Math.max(A.width, C.width), w2 = Math.max(B.width, D.width);
        const height = A.height * 2 + gap, width = w1 + w2 + 6 * gap;
        return box(width, height, (x, y) => {
          A.draw(x + 2 * gap, y); C.draw(x + 2 * gap, y + A.height + gap);
          B.draw(x + w1 + 4 * gap, y); D.draw(x + w1 + 4 * gap, y + A.height + gap);
          for (const edge of [x, x + width]) {
            const inside = edge === x ? gap : -gap;
            line(edge, y, edge, y + height);
            line(edge, y, edge + inside, y);
            line(edge, y + height, edge + inside, y + height);
          }
        });
      }
    }
  }

  function valid(formula) {
    return Boolean(formula && Object.hasOwn(fields, formula.kind) && Array.isArray(formula.values)
      && formula.values.length === fields[formula.kind].length
      && formula.values.every(value => typeof value === "string" && value.length <= 80));
  }

  window.KAADoskaFormulas = { fields, layout, valid };
})();
