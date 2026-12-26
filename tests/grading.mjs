import assert from "node:assert/strict";
import { test } from "node:test";
import { resultFor, saveAnswer, startAttempt, submitAttempt } from "../modules/shared/assessment/attempt.mjs";
import { assessmentStorageKey } from "../modules/shared/assessment/storage.mjs";
import {
  applyReviews, bahaKey, classSheet, emptyGradebook, exampleScale, exportGradebook, fiveScale, gradeAttempt, gradebookStore,
  importGradebook, mergeGradebooks, quarterSheet, rubricIsValid, scoreEntry, termAt, validEntry, validGradebook
} from "../modules/shared/grading/gradebook.mjs";

const scale = { ...exampleScale("Class scale"), id: "class-scale" };
const quick = (earned, maximum, gradingScale = scale) => ({
  version: 1, id: "quick", title: "Daily grade", savedAt: 1000, method: "quick", scale: gradingScale,
  rows: [{ id: "work", title: "Work", maximum, earned, feedback: "" }]
});

test("quick grading rejects invalid input and preserves decimal points and threshold boundaries", () => {
  for (const [earned, maximum] of [[0,0],[-1,2],[2.01,2],[NaN,10],[4,Infinity],["2",10]]) {
    assert.equal(validEntry(quick(earned, maximum)), false);
  }
  assert.equal(validEntry(quick(0, 10)), true);
  const boundary = scoreEntry(quick(4.5, 5));
  assert.equal(boundary.earned, 4.5);
  assert.equal(boundary.missing, 0.5);
  assert.equal(boundary.percent, 90);
  assert.equal(boundary.grade, "A");
  assert.equal(scoreEntry(quick(4.499, 5)).grade, "B");
  assert.equal(scoreEntry(quick(3, 5)).grade, "C");
  assert.equal(scoreEntry(quick(0, 10)).grade, "D");
});

test("grading scales enforce descending thresholds, reject overlap, and apply the selected rounding", () => {
  const duplicate = { ...scale, thresholds: [{ min: 50, grade: "A" }, { min: 50, grade: "B" }, { min: 0, grade: "C" }] };
  const noZero = { ...scale, thresholds: [{ min: 1, grade: "A" }] };
  assert.equal(validEntry(quick(1, 5, duplicate)), false);
  assert.equal(validEntry(quick(1, 5, noZero)), false);
  assert.equal(scoreEntry(quick(89.5, 100)).grade, "B");
  assert.equal(scoreEntry(quick(89.5, 100, { ...scale, rounding: "nearest" })).grade, "A");
  assert.equal(scoreEntry(quick(89.5, 100, { ...scale, rounding: "down" })).grade, "B");
  assert.equal(scoreEntry(quick(89.01, 100, { ...scale, rounding: "up" })).grade, "A");
});

const rubric = { version: 1, id: "rubric", title: "Worked solution", description: "Evaluate reasoning and conclusion",
  criteria: [{
    id: "reasoning", title: "Reasoning", description: "Show steps", maximum: 4, weight: 2,
    levels: [{ id: "partial", title: "Partial", points: 2, feedback: "Explain step two" },
      { id: "complete", title: "Complete", points: 4, feedback: "Clear reasoning" }]
  }, {
    id: "answer", title: "Answer", description: "State the result", maximum: 2,
    levels: [{ id: "correct", title: "Correct", points: 2, feedback: "Right result" }]
  }]
};

test("a rubric scores selected levels consistently with weights, partial credit and descriptors", () => {
  const entry = { ...quick(1, 2), method: "rubric", rubric, selections: { reasoning: "partial", answer: "correct" } };
  assert.equal(validEntry(entry), true);
  assert.equal(validEntry({ ...entry, selections: { reasoning: "partial" } }), false);
  assert.equal(rubricIsValid({ ...rubric, criteria: [{ ...rubric.criteria[0], weight: 0 }] }), false);
  const tooMuch = { ...rubric.criteria[0], levels: [{ ...rubric.criteria[0].levels[0], points: 4.001 }] };
  assert.equal(rubricIsValid({ ...rubric, criteria: [tooMuch] }), false);
  const result = scoreEntry(entry);
  assert.equal(result.earned, 6);
  assert.equal(result.maximum, 10);
  assert.equal(result.grade, "C");
  assert.equal(result.rows[0].feedback, "Explain step two");
});

test("written work preserves entered points and feedback through JSON, including decimal scores", () => {
  const entry = { ...quick(1, 2), id: "written", title: "Written assessment", method: "written", rows: [
    { id: "task-a", title: "Proof", earned: 1.5, maximum: 2.5, feedback: "Show an extra step." },
    { id: "task-b", title: "Answer", earned: 3, maximum: 3.5, feedback: "" }
  ] };
  const original = { ...emptyGradebook(), scales: [scale], rubrics: [rubric], history: [entry],
    preferences: { defaultScaleId: scale.id } };
  assert.equal(validGradebook(original), true);
  const restored = importGradebook(exportGradebook(original));
  assert.deepEqual(restored, original);
  const result = scoreEntry(restored.history[0]);
  assert.equal(result.earned, 4.5);
  assert.equal(result.maximum, 6);
  assert.equal(result.grade, "B");
  assert.equal(validGradebook({ ...original, preferences: { defaultScaleId: "missing" } }), false);
  assert.throws(() => importGradebook('{"kind":"mathkaa-assessment-backup","version":1}'), /invalid-package/);
});

test("backup restore adds new IDs and preserves local records and local preferences", () => {
  const original = { ...emptyGradebook(), scales: [scale], preferences: { defaultScaleId: scale.id } };
  const imported = { ...emptyGradebook(), scales: [{ ...scale, title: "Do not replace" }],
    history: [quick(4, 5)], preferences: { defaultScaleId: scale.id } };
  assert.deepEqual(mergeGradebooks(emptyGradebook(), imported), imported);
  const merged = mergeGradebooks(original, imported);
  assert.deepEqual(merged.scales, [scale]);
  assert.deepEqual(merged.history, imported.history);
  assert.deepEqual(merged.preferences, original.preferences);
  assert.throws(() => exportGradebook({ ...original, scales: [scale, scale] }), /invalid-data/);
});

test("KAASınaw automated score stays intact while review progresses from pending to final", () => {
  const assessment = { version: 1, id: "test", title: "Integration", grade: 7, mode: "practice",
    subject: "Math", topic: "Numbers", shuffle: false, timeLimitSeconds: null, questions: [
      { version: 1, id: "auto", type: "numeric", prompt: "1 + 2", points: 2, answer: 3 },
      { version: 1, id: "a", type: "open-response", prompt: "Reason", points: 4, weight: 2 },
      { version: 1, id: "b", type: "open-response", prompt: "Explain", points: 2 }
    ] };
  let attempt = startAttempt(assessment, { id: "try", now: 1000, seed: 2 });
  attempt = saveAnswer(attempt, "auto", "3", 1001);
  attempt = saveAnswer(attempt, "a", "My solution", 1002);
  attempt = saveAnswer(attempt, "b", "My explanation", 1003);
  attempt = submitAttempt(attempt, 1004);
  const pending = resultFor(attempt);
  assert.equal(pending.status, "pending-review");
  assert.equal(pending.percent, null);
  assert.throws(() => gradeAttempt(attempt, scale), /pending-review/);
  assert.throws(() => applyReviews(attempt,[{ questionId: "auto", earned: 0, feedback: "" }], 1005), /invalid-attempt/);
  const partial = applyReviews(attempt,[{ questionId: "a", earned: 3, feedback: "Mostly correct" }], 1005);
  assert.equal(resultFor(partial).status, "pending-review");
  assert.throws(() => applyReviews(partial,[{ questionId: "b", earned: 3, feedback: "" }], 1006), /invalid-attempt/);
  const final = applyReviews(partial,[{ questionId: "b", earned: 1, feedback: "Add detail" }], 1006);
  assert.equal(resultFor(final).status, "final");
  const graded = gradeAttempt(final, scale);
  assert.equal(graded.earned, 9);
  assert.equal(graded.maximum, 12);
  assert.equal(graded.grade, "B");
  assert.equal(graded.rows[0].earned, 2);
  assert.equal(graded.rows[1].feedback, "Mostly correct");
  assert.deepEqual(attempt.reviews, {});
});

test("gradebook adapter isolates legacy and Stage C keys and rejects quota, denial, corrupt data and stale saves", () => {
  const old = new Map([["vm_diag_history", "[{}]"], [assessmentStorageKey, "assessment-fixture"]]);
  let fail = "";
  const store = gradebookStore(() => {
    if (fail === "denied") throw new DOMException("Denied","SecurityError");
    return { getItem: key => old.get(key) ?? null, setItem(key, value) {
      if (fail === "quota") throw new DOMException("Quota","QuotaExceededError");
      old.set(key,value);
    } };
  });
  assert.equal(store.read().status,"empty");
  const saved = store.save(emptyGradebook(), null);
  assert.equal(saved.status,"ok");
  assert.equal(store.save(emptyGradebook(), null).status,"conflict");
  fail = "quota";
  assert.equal(store.save(emptyGradebook(), saved.revision).status,"quota-exceeded");
  assert.equal(old.get(bahaKey), saved.revision);
  fail = "denied";
  assert.equal(store.read().status,"unavailable");
  fail = "";
  old.set(bahaKey, "invalid");
  assert.deepEqual(store.read(), { status:"invalid-data", raw:"invalid" });
  assert.equal(store.save(emptyGradebook(), saved.revision).status,"conflict");
  assert.equal(old.get("vm_diag_history"), "[{}]");
  assert.equal(old.get(assessmentStorageKey), "assessment-fixture");
});

test("repeat gradebook imports skip identical attempt revisions and preserve distinct later grades and local history", () => {
  const entry = { ...quick(4, 5), method: "attempt", attemptId: "attempt-1", attemptRevision: 100 };
  const current = { ...emptyGradebook(), history: [entry] };
  const duplicate = { ...entry, id: "other-device", rows: [{ ...entry.rows[0], earned: 5 }] };
  const repeated = { ...emptyGradebook(), history: [duplicate] };
  assert.equal(mergeGradebooks(current, repeated), current);
  assert.equal(mergeGradebooks(current, current), current);
  const later = { ...entry, id: "later-review", attemptRevision: 101 };
  const firstRestore = mergeGradebooks(emptyGradebook(), {
    ...emptyGradebook(), history: [entry, duplicate, later]
  });
  assert.deepEqual(firstRestore.history, [entry, later]);
  assert.deepEqual(mergeGradebooks(current, { ...repeated, history: [duplicate, later] }).history, [entry, later]);
});

const group = { id: "class-7a", name: "7-A" };
const row = (id, title, earned, maximum = 20) => ({ id, title, maximum, earned, feedback: "" });
const work = { version: 1, id: "work-1", title: "Linear functions", savedAt: 1000, method: "class", scale, group,
  rows: [row("s1", "Aybek", 18), row("s2", "Dina", 10)] };

test("a mark names a class and a student, class work needs one maximum, and old marks stay valid", () => {
  assert.equal(validEntry(work), true);
  assert.equal(validEntry({ ...work, group: undefined }), false);
  assert.equal(validEntry({ ...work, student: { id: "s1", name: "Aybek" } }), false);
  assert.equal(validEntry({ ...work, rows: [row("s1", "Aybek", 18), row("s2", "Dina", 10, 30)] }), false);
  assert.equal(validEntry({ ...work, rows: [row("s1", "Aybek", 21)] }), false);
  assert.equal(validEntry(quick(4, 5)), true);
  assert.equal(validEntry({ ...quick(4, 5), group, student: { id: "s1", name: "Aybek" } }), true);
  assert.equal(validEntry({ ...quick(4, 5), student: { id: "s1", name: "Aybek" } }), false);
  assert.equal(validEntry({ ...quick(4, 5), group: { id: "<b>", name: "x" }, student: { id: "s1", name: "Aybek" } }), false);
  const data = { ...emptyGradebook(), history: [work] };
  assert.deepEqual(importGradebook(exportGradebook(data)), data);
});

test("the class page averages each student and each work, skips missing work and keeps students who left", () => {
  const single = (id, student, earned) => ({ ...quick(earned, 5), id, savedAt: 2000, group, student });
  const history = [work, quick(1, 5), single("m1", { id: "s1", name: "Old name" }, 4), single("m2", { id: "s3", name: "Left" }, 2),
    { ...work, id: "other", group: { id: "class-8b", name: "8-B" } }];
  const page = classSheet(history, group.id, [{ id: "s2", name: "Dina" }, { id: "s1", name: "Aybek" }, { id: "s4", name: "New" }]);
  assert.deepEqual(page.columns.map(item => [item.title, item.average]), [["Linear functions", 70], ["Daily grade", 60]]);
  // Aybek: 18/20 = 90% and 4/5 = 80%, so 85%.
  assert.deepEqual(page.rows.map(item => [item.name, item.average]), [["Dina", 50], ["Aybek", 85], ["New", null], ["Left", 40]]);
  assert.deepEqual(page.rows[1].cells.map(cell => cell.grade), ["A", "B"]);
  assert.equal(page.rows[0].cells[1], null);
});

test("the five-mark scale follows clause 187 of the school regulation at every boundary", () => {
  const five = fiveScale("5");
  const marks = [[100, "5"], [86, "5"], [85.5, "5"], [85.4, "4"], [85, "4"], [66, "4"], [65, "3"], [30, "3"], [29, "2"], [0, "2"]];
  for (const [points, mark] of marks) assert.equal(scoreEntry(quick(points, 100, five)).grade, mark, String(points));
  // A built-in scale cannot be saved over; the sample can be the default.
  assert.equal(validGradebook({ ...emptyGradebook(), scales: [five] }), false);
  assert.equal(validGradebook({ ...emptyGradebook(), preferences: { defaultScaleId: "baha-sample" } }), true);
});

test("a quarter mark is 10 formative + 50 BSB + 40 CHSB points and needs all of them", () => {
  const at = (month, day = 10, year = 2026) => new Date(year, month - 1, day).getTime();
  const five = fiveScale("5");
  const done = (id, part, maximum, scores, more = {}) => ({ ...work, id, savedAt: at(11), quarter: { term: 2, part },
    rows: Object.entries(scores).map(([student, earned]) => row(student, student, earned, maximum)), ...more });
  const history = [
    done("f1", "formative", 10, { s1: 8, s2: 10, s3: 6 }), done("f2", "formative", 5, { s1: 5, s2: 5 }),
    done("b1", "bsb", 20, { s1: 16, s2: 20, s3: 10 }), done("b2", "bsb", 30, { s1: 24, s2: 30 }),
    done("c1", "chsb", 40, { s1: 33, s2: 40, s3: 20 }),
    // None of these count: no part, another quarter, another class, another school year.
    done("x1", "bsb", 20, { s1: 0 }, { quarter: undefined }), done("x2", "bsb", 20, { s1: 0 }, { quarter: { term: 1, part: "bsb" } }),
    done("x3", "bsb", 20, { s1: 0 }, { group: { id: "class-8b", name: "8-B" } }), done("x4", "bsb", 20, { s1: 0 }, { savedAt: at(11, 10, 2025) })
  ];
  assert.equal(history.filter(entry => entry.quarter).every(validEntry), true);
  const { year, rows } = quarterSheet(history, group.id, 2, [{ id: "s1", name: "Aybek" }, { id: "s4", name: "New" }], five);
  const [aybek, fresh, best, third] = rows;
  assert.equal(year, 2026);
  // Aybek: (80% + 100%) / 2 of 10 = 9; (16 + 24) / 50 of 50 = 40; 33 / 40 of 40 = 33.
  assert.deepEqual([aybek.name, aybek.parts.formative.points, aybek.parts.bsb.points, aybek.parts.chsb.points, aybek.total, aybek.grade], ["Aybek", 9, 40, 33, 82, "4"]);
  assert.deepEqual([best.total, best.grade], [100, "5"]);
  assert.deepEqual([third.total, third.grade, third.missing, third.parts.bsb.count, third.parts.bsb.needed], [null, null, ["bsb"], 1, 2]);
  assert.deepEqual(fresh.missing, ["formative", "bsb", "chsb"]);
  // January to July belongs to the school year that began in September.
  const spring = quarterSheet([...history, done("s", "chsb", 40, { s1: 40 }, { savedAt: at(2, 1, 2027), quarter: { term: 3, part: "chsb" } })], group.id, 2, [], five);
  assert.equal(spring.rows.find(item => item.id === "s1").total, 82);
  // 7.5 + 50 + 28 = 85.5, which the scale rounds to 86.
  const edge = quarterSheet([done("f", "formative", 4, { s1: 3 }), done("b", "bsb", 3, { s1: 3 }), done("c", "chsb", 10, { s1: 7 })], group.id, 2, [], five).rows[0];
  assert.deepEqual([edge.total, edge.grade], [85.5, "5"]);
  assert.deepEqual([9, 10, 11, 12, 1, 3, 4, 5].map(month => termAt(at(month))), [1, 1, 2, 2, 3, 3, 4, 4]);
});

test("only a class mark can count towards a quarter, and only with a known part", () => {
  const quarter = { term: 2, part: "bsb" };
  assert.equal(validEntry({ ...work, quarter }), true);
  for (const wrong of [null, {}, { term: 5, part: "bsb" }, { term: "2", part: "bsb" }, { term: 2, part: "constructor" }, { term: 2 }]) {
    assert.equal(validEntry({ ...work, quarter: wrong }), false);
  }
  assert.equal(validEntry({ ...quick(4, 5), quarter }), false);
  const data = { ...emptyGradebook(), history: [{ ...work, quarter }] };
  assert.deepEqual(importGradebook(exportGradebook(data)), data);
});
