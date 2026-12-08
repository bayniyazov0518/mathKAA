(function (root) {
  "use strict";
  function requireInteger(value, min = -20) {
    if (!Number.isInteger(value) || value < min || value > 20) throw new RangeError("Integer out of range");
  }
  function compare(a,b) { return a < b ? "<" : a > b ? ">" : "="; }
  function classify(n) {
    requireInteger(n);
    return n === 0 ? "neutral" : n < 0 ? "negative" : "positive";
  }
  function absolute(a,b) {
    requireInteger(a); requireInteger(b);
    return {distance:Math.abs(a), opposite:-a || 0, sign:compare(Math.abs(a),Math.abs(b))};
  }
  function comparison(a,b,domain) {
    if (!["integers","natural"].includes(domain)) throw new RangeError("Unknown domain");
    const min = domain === "natural" ? 1 : -20;
    requireInteger(a,min); requireInteger(b,min);
    return compare(a,b);
  }
  function move(items,from,to) {
    if (![from,to].every(i=>Number.isInteger(i) && i>=0 && i<items.length)) throw new RangeError("Invalid position");
    const next = [...items];
    next.splice(to,0,next.splice(from,1)[0]);
    return next;
  }
  function sorted(items,descending=false) {
    return items.every((n,i)=>i===0 || (descending ? items[i-1]>=n : items[i-1]<=n));
  }
  const api = Object.freeze({classify,absolute,comparison,move,sorted});
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ArithmeticModels = api;
})(globalThis);