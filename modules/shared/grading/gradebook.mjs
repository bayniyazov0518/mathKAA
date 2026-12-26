import { amount, displayText, evaluateRubric, gradeRows, points, record, stableId, text, validRubric, validScale, versioned } from "../assessment/grading.mjs";
import { resultFor, reviewAnswer } from "../assessment/attempt.mjs";
import { decodeRecordPackage, encodeRecordPackage, localRecordStore } from "../assessment/storage.mjs";

// The KAABaha section is closed. Its key and file format stay, so saved journals still open.
export const bahaKey = "mathkaa.kaabaha.v1";
export const sampleScaleId = "baha-sample";
export const fiveScaleId = "baha-five";
export const builtInScales = [fiveScaleId, sampleScaleId];
const kind = "mathkaa-kaabaha";
const note = value => typeof value === "string" && value.length <= 4000;
const timestamp = value => Number.isSafeInteger(value) && value >= 0 && value <= 8640000000000000;
const rubricTemplate = value => validRubric(value) && note(value.description);
const taskRow = row => record(row) && stableId(row.id) && text(row.title) &&
  points(row.maximum) && amount(row.earned, 0, row.maximum) && note(row.feedback);

// Whose mark it is. The names are kept as they were, so the journal can still be read after a class
// or a student is removed. Marks saved before this have neither.
const person = value => record(value) && stableId(value.id) && text(value.name);
const owned = entry => (entry.group === undefined || person(entry.group)) &&
  (entry.student === undefined || person(entry.student) && entry.group !== undefined);

function collection(items, check, max = 1000) {
  return Array.isArray(items) && items.length <= max && Array.from(items).every(check) &&
    new Set(items.map(item => item.id)).size === items.length;
}

// How Uzbek schools turn 100 points into a mark: regulation No. 2117, clause 187
// (https://lex.uz/docs/1650580, read 2026-12-26). It gives whole points and says nothing of
// rounding, so "nearest" is our choice.
export function fiveScale(title) {
  return { version: 1, id: fiveScaleId, title, rounding: "nearest", thresholds: [
    { min: 86, grade: "5" }, { min: 66, grade: "4" }, { min: 30, grade: "3" }, { min: 0, grade: "2" }
  ] };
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
  if (!versioned(entry) || !timestamp(entry.savedAt) || !displayText(entry.title) || !validScale(entry.scale) || !owned(entry)) return false;
  if (entry.method === "rubric") {
    if (!rubricTemplate(entry.rubric) || !record(entry.selections)) return false;
  } else if (["quick", "written", "attempt", "class"].includes(entry.method)) {
    if (!collection(entry.rows, taskRow, 200) || !entry.rows.length) return false;
    if (entry.method === "quick" && entry.rows.length !== 1) return false;
    // One piece of work done by a class: a row for each student, with one maximum.
    if (entry.method === "class" && (!entry.group || entry.student ||
        entry.rows.some(row => row.maximum !== entry.rows[0].maximum))) return false;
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
  return record(data) && data.version === 1 && collection(data.scales, scale => validScale(scale) && !builtInScales.includes(scale.id)) &&
    collection(data.rubrics, rubricTemplate) && collection(data.history, validEntry) && record(data.preferences) &&
    (data.preferences.defaultScaleId === null || data.preferences.defaultScaleId === sampleScaleId ||
      data.scales.some(scale => scale.id === data.preferences.defaultScaleId));
}

export const exportGradebook = data => encodeRecordPackage(data, kind, validGradebook);
export const importGradebook = raw => decodeRecordPackage(raw, kind, validGradebook);
export const gradebookStore = getter => localRecordStore(getter, bahaKey, {
  empty: emptyGradebook, load: importGradebook, serialize: exportGradebook
});

const dayOf = time => new Date(time).toDateString();

// The journal page of one class: a line for each student, a column for each piece of work.
// Marks given one by one on the same day for work with the same title share a column.
export function classSheet(history, groupId, roster = []) {
  const people = new Map(roster.map(item => [item.id, item.name]));
  const columns = new Map();
  for (const entry of history.filter(item => item.group?.id === groupId).sort((a, b) => a.savedAt - b.savedAt)) {
    const marks = entry.method === "class" ? entry.rows.map(row => [{ id: row.id, name: row.title }, gradeRows([row], entry.scale)])
      : entry.student ? [[entry.student, scoreEntry(entry)]] : [];
    const key = entry.method === "class" ? entry.id : JSON.stringify([dayOf(entry.savedAt), entry.title]);
    if (!marks.length) continue;
    if (!columns.has(key)) columns.set(key, { title: entry.title, savedAt: entry.savedAt, cells: new Map() });
    for (const [student, { percent, grade }] of marks) {
      if (!people.has(student.id)) people.set(student.id, student.name);
      columns.get(key).cells.set(student.id, { entryId: entry.id, percent, grade });
    }
  }
  const mean = values => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  const list = [...columns.values()].map(column => ({ ...column, average: mean([...column.cells.values()].map(cell => cell.percent)) }));
  return {
    columns: list,
    rows: Array.from(people, ([id, name]) => {
      const cells = list.map(column => column.cells.get(id) ?? null);
      return { id, name, cells, average: mean(cells.filter(Boolean).map(cell => cell.percent)) };
    })
  };
}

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
