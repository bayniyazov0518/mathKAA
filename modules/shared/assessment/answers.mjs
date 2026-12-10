const decimal = /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:e[+-]?\d+)?$/i;

export function asNumber(value) {
  if (typeof value === "string") {
    const text = value.trim();
    if (text.length > 64 || !decimal.test(text)) return NaN;
    value = Number(text.replace(",", "."));
  }
  return typeof value === "number" && Number.isFinite(value) ? value : NaN;
}

function fraction(value) {
  if (typeof value !== "string" || value.length > 132) return null;
  const match = value.trim().match(/^([+-]?\d{1,60})(?:\s*\/\s*([+-]?\d{1,60}))?$/);
  if (!match) return null;
  const numerator = BigInt(match[1]);
  const denominator = BigInt(match[2] ?? "1");
  return denominator === 0n ? null : [numerator, denominator];
}

const id = value => typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(value);
const uniqueIds = values => Array.isArray(values) && values.length >= 1 &&
  values.length <= 100 && Array.from(values).every(id) && new Set(values).size === values.length;
const answerText = value => typeof value === "string" && value.trim().length > 0 && value.length <= 4000;
const normalized = value => value.trim().normalize("NFC");
const coordinate = value => Array.isArray(value) && value.length === 2 && Array.from(value).every(Number.isFinite);
const matches = (value, expected, tolerance) => {
  const input = asNumber(value);
  return Number.isFinite(input) && input >= expected - tolerance && input <= expected + tolerance;
};

export const questionTypes = Object.freeze([
  "single-choice", "multiple-choice", "true-false", "numeric", "fraction",
  "fill-blank", "matching", "ordering", "coordinate", "open-response"
]);

export function validAnswerKey(question) {
  const { type, answer, options, matches: pairs, tolerance = 0, partialCredit } = question;
  if (!Number.isFinite(tolerance) || tolerance < 0 || tolerance > 1e6) return false;
  if (partialCredit !== undefined && typeof partialCredit !== "boolean") return false;
  switch (type) {
    case "single-choice":
      return options?.length >= 2 && options.includes(answer);
    case "multiple-choice":
      return options?.length >= 2 && uniqueIds(answer) && answer.every(item => options.includes(item));
    case "true-false":
      return typeof answer === "boolean";
    case "numeric":
      return Number.isFinite(answer);
    case "fraction":
      return fraction(answer) !== null;
    case "fill-blank":
      return Array.isArray(answer) && answer.length > 0 && answer.length <= 100 && Array.from(answer).every(answerText);
    case "ordering":
      return options?.length >= 2 && uniqueIds(answer) && answer.length === options.length &&
        answer.every(item => options.includes(item));
    case "matching":
      return options?.length >= 2 && uniqueIds(pairs) && pairs.length === options.length &&
        Array.isArray(answer) && answer.length === options.length &&
        uniqueIds(answer) && answer.every(item => pairs.includes(item));
    case "coordinate":
      return coordinate(answer);
    case "open-response":
      return answer === undefined;
    default:
      return false;
  }
}

// Answers can be saved before they are complete. The scoring policy handles blanks.
export function validResponse(question, response) {
  if (response === null) return true;
  if (question.type === "true-false") return typeof response === "boolean";
  if (["multiple-choice", "matching", "ordering"].includes(question.type)) {
    const options = question.type === "matching" ? question.matches : question.options;
    if (!Array.isArray(response) || response.length > options.length) return false;
    const items = Array.from(response).filter(item => item !== null || question.type === "multiple-choice");
    return new Set(items).size === items.length && items.every(item => options.includes(item));
  }
  if (question.type === "coordinate") {
    return Array.isArray(response) && response.length === 2 && Array.from(response).every(item =>
      typeof item === "string" && item.length <= 64 || Number.isFinite(item));
  }
  if (question.type === "numeric" && Number.isFinite(response)) return true;
  if (question.type === "single-choice") return question.options.includes(response);
  return typeof response === "string" && response.length <= 4000;
}

export function answerFraction(question, response) {
  if (response == null || response === "") return 0;
  const { type, answer, partialCredit, tolerance = 0 } = question;
  switch (type) {
    case "single-choice":
    case "true-false":
      return Number(response === answer);
    case "multiple-choice": {
      const correct = response.filter(item => answer.includes(item)).length;
      const incorrect = response.length - correct;
      if (partialCredit) return Math.max(0, correct - incorrect) / answer.length;
      return Number(correct === answer.length && incorrect === 0);
    }
    case "numeric":
      return Number(matches(response, answer, tolerance));
    case "fraction": {
      const given = fraction(response);
      const expected = fraction(answer);
      return Number(given !== null && given[0] * expected[1] === given[1] * expected[0]);
    }
    case "fill-blank":
      return Number(answer.some(item => normalized(item) === normalized(response)));
    case "matching":
    case "ordering": {
      const correct = answer.filter((item, index) => item === response[index]).length;
      return partialCredit ? correct / answer.length : Number(correct === answer.length);
    }
    case "coordinate":
      return Number(answer.every((item, index) => matches(response[index], item, tolerance)));
    case "open-response":
      return response.trim() ? null : 0;
    default:
      throw new RangeError("unsupported-question-type");
  }
}
