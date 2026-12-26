import { amount, displayText, evaluateRubric, gradeRows, points, record, stableId, text, validRubric, validScale, versioned } from "../assessment/grading.mjs";
import { resultFor, reviewAnswer } from "../assessment/attempt.mjs";
import { decodeRecordPackage, encodeRecordPackage, localRecordStore } from "../assessment/storage.mjs";

// The KAABaha section is closed. Its key and file format stay, so saved journals still open.
export const bahaKey = "mathkaa.kaabaha.v1";
export const sampleScaleId = "baha-sample";
const kind = "mathkaa-kaabaha";
const note = value => typeof value === "string" && value.length <= 4000;
const timestamp = value => Number.isSafeInteger(value) && value >= 0 && value <= 8640000000000000;
const rubricTemplate = value => validRubric(value) && note(value.description);
const taskRow = row => record(row) && stableId(row.id) && text(row.title) &&
  points(row.maximum) && amount(row.earned, 0, row.maximum) && note(row.feedback);

function collection(items, check, max = 1000) {
  return Array.isArray(items) && items.length <= max && Array.from(items).every(check) &&
    new Set(items.map(item => item.id)).size === items.length;
}

export function exampleScale(title) {
  return { version: 1, id: sampleScaleId, title, rounding: "exact", thresholds: [
    { min: 90, grade: "A" }, { min: 75, grade: "B" }, { min: 60, grade: "C" }, { min: 0, grade: "D" }
  ] };
}

export function emptyGradebook() {
  return { version: 1, scales: [], rubrics: [], history: [], preferences: { defaultScaleId: null } };
}

export function scoreEntry(entry) {
  if (entry.method === "rubric") return evaluateRubric(entry.rubric, entry.selections, entry.scale);
  return gradeRows(entry.rows, entry.scale);
}

export function validEntry(entry) {
  if (!versioned(entry) || !timestamp(entry.savedAt) || !displayText(entry.title) || !validScale(entry.scale)) return false;
  if (entry.method === "rubric") {
    if (!rubricTemplate(entry.rubric) || !record(entry.selections)) return false;
  } else if (["quick", "written", "attempt"].includes(entry.method)) {
    if (!collection(entry.rows, taskRow, 200) || !entry.rows.length) return false;
    if (entry.method === "quick" && entry.rows.length !== 1) return false;
    if (entry.method === "attempt" && (!stableId(entry.attemptId) || !timestamp(entry.attemptRevision))) return false;
  } else return false;
  try {
    scoreEntry(entry);
    return true;
  } catch {
    return false;
  }
}

export function validGradebook(data) {
  return record(data) && data.version === 1 && collection(data.scales, scale => validScale(scale) && scale.id !== sampleScaleId) &&
    collection(data.rubrics, rubricTemplate) && collection(data.history, validEntry) && record(data.preferences) &&
    (data.preferences.defaultScaleId === null ||
      data.scales.some(scale => scale.id === data.preferences.defaultScaleId));
}

export const exportGradebook = data => encodeRecordPackage(data, kind, validGradebook);
export const importGradebook = raw => decodeRecordPackage(raw, kind, validGradebook);
export const gradebookStore = getter => localRecordStore(getter, bahaKey, {
  empty: emptyGradebook, load: importGradebook, serialize: exportGradebook
});

export const attemptGradeIdentity = entry =>
  entry.method === "attempt" ? entry.attemptId + ":" + entry.attemptRevision : null;

export function mergeGradebooks(current, imported) {
  if (!validGradebook(current) || !validGradebook(imported)) throw new TypeError("invalid-gradebook");
  const merge = (local, incoming, identity = () => null) => {
    const knownIds = new Set(local.map(row => row.id));
    const knownIdentities = new Set(local.map(identity).filter(Boolean));
    const additions = incoming.filter(row => {
      const key = identity(row);
      if (knownIds.has(row.id) || key && knownIdentities.has(key)) return false;
      if (key) knownIdentities.add(key);
      return true;
    });
    return additions.length ? [...local, ...additions] : local;
  };
  const combined = {
    ...current, scales: merge(current.scales, imported.scales),
    rubrics: merge(current.rubrics, imported.rubrics), history: merge(current.history, imported.history, attemptGradeIdentity)
  };
  // A clean restore can recover the imported preference. An existing workspace keeps its selection.
  if (!current.scales.length && !current.rubrics.length && !current.history.length) {
    combined.preferences = { ...imported.preferences };
  }
  if (!validGradebook(combined)) throw new RangeError("gradebook-limit");
  return combined.scales === current.scales && combined.rubrics === current.rubrics &&
    combined.history === current.history && combined.preferences.defaultScaleId === current.preferences.defaultScaleId
    ? current : combined;
}

export function rubricIsValid(rubric) {
  return rubricTemplate(rubric);
}

export function applyReviews(attempt, changes, now) {
  if (!Array.isArray(changes) || !changes.length) throw new RangeError("no-reviews");
  const seen = new Set();
  let reviewed = attempt;
  for (const change of changes) {
    if (seen.has(change.questionId)) throw new RangeError("duplicate-review");
    seen.add(change.questionId);
    reviewed = reviewAnswer(reviewed, change.questionId, change.earned, change.feedback, now);
  }
  return reviewed;
}

export function gradeAttempt(attempt, scale) {
  const outcome = resultFor(attempt);
  if (outcome.status !== "final") throw new RangeError("pending-review");
  const rows = outcome.items.map(item => ({
    id: item.questionId, title: item.questionId, maximum: item.maximum, earned: item.earned,
    feedback: item.feedback, weight: item.weight
  }));
  return { rows, ...gradeRows(rows, scale) };
}
