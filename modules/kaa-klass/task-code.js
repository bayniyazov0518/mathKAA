// Task codes and links for KAAKlass. There is no server to look a code up on, so the code or
// link carries the task itself. Everything decoded here comes from outside and is untrusted.
(() => {
  "use strict";

  const TYPES = ["lesson", "lab", "game"];
  // No I, L, O or U: they are easy to mix up when read from a board.
  const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  const CODE_LENGTH = 8;
  const HASH_BITS = 22;
  const MAX_DAY = 4095;
  // Messengers cut messages longer than 4096 characters.
  const MAX_LINK_DATA = 3800;
  const MAX_TEST_JSON = 400000;
  const EPOCH = Date.UTC(2026, 0, 1);

  function fnv(text) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193) >>> 0;
    return hash;
  }

  const materialHash = (type, ref) => {
    const hash = fnv(`${type}:${ref}`);
    return ((hash >>> HASH_BITS) ^ hash) & (2 ** HASH_BITS - 1);
  };
  const checkBits = (hash, day) => {
    const value = fnv(`${hash}/${day}`);
    return (value ^ (value >>> 11) ^ (value >>> 23)) & 63;
  };

  const validDay = day => day === null || (Number.isInteger(day) && day >= 1 && day <= MAX_DAY);

  // Days are calendar days: a deadline ends at midnight where the student is.
  const dayOf = date => Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - EPOCH) / 86400000) + 1;
  function dayFromInput(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return null;
    const day = dayOf(new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return validDay(day) ? day : null;
  }
  const dayParts = day => new Date(EPOCH + (day - 1) * 86400000).toISOString().slice(0, 10).split("-");
  const dayToInput = day => dayParts(day).join("-");
  const dayLabel = day => dayParts(day).reverse().join(".");

  function encodeCode({ type, ref, day = null }) {
    if (!TYPES.includes(type) || !validDay(day)) throw new TypeError("invalid-task");
    const hash = materialHash(type, ref);
    let value = hash * 2 ** 18 + (day ?? 0) * 64 + checkBits(hash, day ?? 0);
    let code = "";
    for (let i = 0; i < CODE_LENGTH; i++) {
      code = ALPHABET[value % 32] + code;
      value = Math.floor(value / 32);
    }
    return `${code.slice(0, 4)}-${code.slice(4)}`;
  }

  // Returns the material with this code from the given list, or null.
  function decodeCode(input, materials) {
    const text = String(input).toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
    if (text.length !== CODE_LENGTH) return null;
    let value = 0;
    for (const char of text) {
      const digit = ALPHABET.indexOf(char);
      if (digit < 0) return null;
      value = value * 32 + digit;
    }
    const check = value % 64;
    const day = Math.floor(value / 64) % 4096;
    const hash = Math.floor(value / 2 ** 18);
    if (check !== checkBits(hash, day)) return null;
    const found = materials.filter(item => materialHash(item.type, item.ref) === hash);
    return found.length === 1 ? { type: found[0].type, ref: found[0].ref, day: day || null } : null;
  }

  // Random IDs do not compress, so a shared copy of a test gets short ones.
  function compactTest(test, id) {
    return {
      ...test, id,
      questions: test.questions.map((question, index) => {
        const next = { ...question, id: `q${index + 1}` };
        if (!["single-choice", "multiple-choice"].includes(question.type)) return next;
        const ids = new Map(question.options.map((option, place) => [option, `o${place + 1}`]));
        const rename = map => Object.fromEntries(Object.entries(map).filter(([key]) => ids.has(key))
          .map(([key, value]) => [ids.get(key), value]));
        next.options = question.options.map(option => ids.get(option));
        next.labels = rename(question.labels);
        if (question.optionImages) next.optionImages = rename(question.optionImages);
        next.answer = Array.isArray(question.answer) ? question.answer.map(option => ids.get(option)) : ids.get(question.answer);
        return next;
      })
    };
  }

  async function pipe(bytes, stream, limit) {
    const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
    const chunks = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        reader.cancel().catch(() => {});
        throw new RangeError("too-large");
      }
      chunks.push(value);
    }
    return new Uint8Array(await new Blob(chunks).arrayBuffer());
  }

  async function encodeTest({ test, day = null, attempts = 0 }) {
    const json = new TextEncoder().encode(JSON.stringify({ day, attempts, test }));
    if (json.length > MAX_TEST_JSON) throw new RangeError("too-large");
    const packed = await pipe(json, new CompressionStream("deflate"), MAX_TEST_JSON);
    if (packed.length > MAX_LINK_DATA) throw new RangeError("too-large");
    const data = btoa(String.fromCharCode(...packed)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    if (data.length > MAX_LINK_DATA) throw new RangeError("too-large");
    return data;
  }

  // The caller still has to validate `test` with the assessment model.
  async function decodeTest(data) {
    if (typeof data !== "string" || data.length > MAX_LINK_DATA || !/^[\w-]+$/.test(data)) throw new TypeError("invalid-link");
    const packed = Uint8Array.from(atob(data.replace(/-/g, "+").replace(/_/g, "/")), char => char.charCodeAt(0));
    const value = JSON.parse(new TextDecoder().decode(await pipe(packed, new DecompressionStream("deflate"), MAX_TEST_JSON)));
    if (!value || typeof value !== "object" || !validDay(value.day) ||
        !Number.isInteger(value.attempts) || value.attempts < 0 || value.attempts > 10) throw new TypeError("invalid-link");
    return { day: value.day, attempts: value.attempts, test: value.test };
  }

  window.KAAKlassCode = Object.freeze({
    TYPES, MAX_LINK_DATA, encodeCode, decodeCode, compactTest, encodeTest, decodeTest,
    validDay, dayOf, dayFromInput, dayToInput, dayLabel, materialHash
  });
})();
