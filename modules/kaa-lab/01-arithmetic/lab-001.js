(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.NaturalNumbersLab = api;
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";
  function decompose(value) {
    if (!Number.isInteger(value) || value < 1 || value > 999) throw new RangeError("Enter a whole number from 1 to 999.");
    return { hundreds: Math.floor(value / 100), tens: Math.floor(value % 100 / 10), units: value % 10 };
  }
  function compose(parts) {
    const values = [parts.hundreds, parts.tens, parts.units];
    if (values.some(value => !Number.isInteger(value) || value < 0 || value > 9)) throw new RangeError("Each place must be from 0 to 9.");
    const value = parts.hundreds * 100 + parts.tens * 10 + parts.units;
    if (value < 1 || value > 999) throw new RangeError("The number must be from 1 to 999.");
    return value;
  }
  function regroup(parts, place, direction) {
    const next = { ...parts };
    if (direction === "regroup") {
      if (place === "units" && next.units >= 10) { next.units -= 10; next.tens++; if (next.tens===10) return regroup(next,"tens",direction); }
      else if (place === "tens" && next.tens >= 10) { next.tens -= 10; next.hundreds++; }
      else throw new RangeError("Ten matching blocks are required to regroup.");
    } else if (direction === "unbundle") {
      if (place === "tens" && next.tens > 0) { next.tens--; next.units += 10; }
      else if (place === "hundreds" && next.hundreds > 0) { next.hundreds--; next.tens += 10; }
      else throw new RangeError("There is no block available to unbundle.");
    } else throw new RangeError("Unknown regrouping action.");
    return next;
  }
  return Object.freeze({ decompose, compose, regroup });
});
