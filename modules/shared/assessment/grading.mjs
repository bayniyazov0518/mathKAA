export const schemaVersion = 1;
export const stableId = value => typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(value);
export const amount = (value, min = 0, max = 1e6) => Number.isFinite(value) && value >= min && value <= max;
export const points = value => amount(value, 0.001);
export const positiveWeight = value => amount(value, 0.001, 1000);
export const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
export const text = (value, limit = 200) => typeof value === "string" && value.length <= limit && value.trim().length > 0;
export const displayText = (value, limit) => text(value, limit) ||
  record(value) && ["kaa", "uz", "ru"].every(lang => Object.hasOwn(value, lang) && text(value[lang], limit));
export const versioned = value => record(value) && value.version === schemaVersion && stableId(value.id);

const roundingRules = Object.freeze({ exact: x => x, nearest: Math.round, down: Math.floor, up: Math.ceil });

export function validScale(scale) {
  if (!versioned(scale) || !displayText(scale.title) || !Object.hasOwn(roundingRules, scale.rounding) ||
      !Array.isArray(scale.thresholds) || scale.thresholds.length < 1 || scale.thresholds.length > 100) return false;
  return scale.thresholds.at(-1)?.min === 0 && Array.from(scale.thresholds).every((row, index) =>
    record(row) && amount(row.min, 0, 100) && displayText(row.grade) &&
    (index === 0 || scale.thresholds[index - 1].min > row.min));
}

export function scoreRows(rows) {
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > 200) throw new RangeError("invalid-rows");
  let earned = 0;
  let maximum = 0;
  for (const row of rows) {
    if (!record(row) || !points(row.maximum) || !amount(row.earned, 0, row.maximum) ||
        !positiveWeight(row.weight ?? 1)) throw new RangeError("invalid-score");
    const weight = row.weight ?? 1;
    earned += row.earned * weight;
    maximum += row.maximum * weight;
  }
  return { earned, maximum, missing: maximum - earned, percent: Number(((earned * 100) / maximum).toPrecision(15)) };
}

export function gradeRows(rows, scale) {
  if (!validScale(scale)) throw new TypeError("invalid-scale");
  const score = scoreRows(rows);
  const gradedPercent = roundingRules[scale.rounding](score.percent);
  const { grade } = scale.thresholds.find(row => gradedPercent >= row.min);
  return { ...score, gradedPercent, grade };
}

export function validRubric(rubric) {
  if (!versioned(rubric) || !displayText(rubric.title) || !Array.isArray(rubric.criteria) ||
      rubric.criteria.length < 1 || rubric.criteria.length > 200) return false;
  const ids = new Set();
  for (const row of rubric.criteria) {
    if (!record(row) || !stableId(row.id) || ids.has(row.id) || !displayText(row.title) ||
        !displayText(row.description, 4000) || !points(row.maximum) || !positiveWeight(row.weight ?? 1) ||
        !Array.isArray(row.levels) || row.levels.length < 1 || row.levels.length > 100) return false;
    const levels = new Set();
    for (const level of row.levels) {
      if (!record(level) || !stableId(level.id) || levels.has(level.id) || !displayText(level.title) ||
          !amount(level.points, 0, row.maximum) || !displayText(level.feedback, 4000)) return false;
      levels.add(level.id);
    }
    ids.add(row.id);
  }
  return true;
}

export function evaluateRubric(rubric, selections, scale) {
  if (!validRubric(rubric) || !record(selections)) throw new TypeError("invalid-rubric");
  if (Object.keys(selections).length !== rubric.criteria.length) throw new RangeError("incomplete-rubric");
  const rows = rubric.criteria.map(criterion => {
    const chosen = Object.hasOwn(selections, criterion.id) && selections[criterion.id];
    const level = criterion.levels.find(entry => entry.id === chosen);
    if (!level) throw new RangeError("invalid-rubric-level");
    return {
      criterionId: criterion.id, levelId: level.id, feedback: level.feedback,
      earned: level.points, maximum: criterion.maximum, weight: criterion.weight ?? 1
    };
  });
  return { rows, ...(scale === undefined ? scoreRows(rows) : gradeRows(rows, scale)) };
}
