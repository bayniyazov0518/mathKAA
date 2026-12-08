(function (root) {
  "use strict";
  function calculate(a, b, operation) {
    if (![a, b].every(n => Number.isInteger(n) && Math.abs(n) <= 20)) {
      throw new RangeError("Operands must be integers from −20 to 20.");
    }
    if (!["add", "subtract"].includes(operation)) throw new RangeError("Unknown operation.");
    const delta = operation === "add" ? b : -b;
    const result = a + delta || 0;
    const positive = Math.max(0, a) + Math.max(0, delta);
    const negative = Math.max(0, -a) + Math.max(0, -delta);
    return {
      a, b, delta, result, positive, negative,
      pairs: Math.min(positive, negative),
      opposite: -a || 0,
      absolute: Math.abs(a),
      distance: Math.abs(a - b),
      comparison: a < b ? "<" : a > b ? ">" : "="
    };
  }
  const model = Object.freeze({ calculate });
  if (typeof module === "object" && module.exports) module.exports = model;
  else root.IntegerLab = model;
})(globalThis);
