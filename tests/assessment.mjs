import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import { answerFraction, asNumber, validResponse } from "../modules/shared/assessment/answers.mjs";
import { diagnosticQuestions, validAssessment, validQuestion } from "../modules/shared/assessment/model.mjs";
import { evaluateRubric, gradeRows, scoreRows, validScale } from "../modules/shared/assessment/grading.mjs";
import {
  remainingSeconds, resultFor, reviewAnswer, saveAnswer, startAttempt, submitAttempt, validAttempt
} from "../modules/shared/assessment/attempt.mjs";
import {
  assessmentForImport, assessmentStorageKey, assessmentStore, emptyAssessmentData, exportAssessment, exportBackup,
  importAssessment, importBackup
} from "../modules/shared/assessment/storage.mjs";

const choices = { options: ["a", "b", "c"], labels: { a: "A", b: "B", c: "C" } };
const question = (type, answer, other = {}) => ({
  version: 1, id: type, type, prompt: "Prompt", points: 2, answer, ...other
});
const single = question("single-choice", "b", choices);
const open = question("open-response", undefined, { weight: 2 });
const truth = question("true-false", false);
const definition = (questions, extra = {}) => ({
  version: 1, id: "test-1", title: "Assessment", grade: 7, subject: "math", topic: "numbers",
  shuffle: true, mode: "examination", timeLimitSeconds: 20, questions, ...extra
});
const scale = (rounding = "exact") => ({
  version: 1, id: "example", title: "Example", rounding,
  thresholds: [{ min: 90, grade: "A" }, { min: 58, grade: "B" }, { min: 0, grade: "C" }]
});
const attemptAt = (assessment, extra = {}) =>
  startAttempt(assessment, { id: "attempt-1", seed: 123, now: 1000, ...extra });

test("optional authored images survive packages and scoring snapshots without changing weighted results", () => {
  const image = {
    src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lXcAAAAASUVORK5CYII=",
    alt: "Shaded fraction"
  };
  const illustrated = { ...single, prompt: String.raw`Find $\frac{1}{2}$`, image, optionImages: { b: image }, weight: 3 };
  const test = definition([illustrated]);
  assert.deepEqual(importAssessment(exportAssessment(test)), test);
  const attempt = attemptAt(test);
  assert.deepEqual(attempt.assessment.questions[0].optionImages.b, image);
  assert.equal(answerFraction(illustrated, "b"), answerFraction(single, "b"));
  const scored = resultFor(submitAttempt(saveAnswer(attempt, illustrated.id, "b", 1500), 2000));
  assert.equal(scored.items[0].weight, 3);
  assert.equal(scored.earned, scored.maximum);
  for (const src of ["https://example.test/image.png", "data:image/svg+xml;base64,PHN2Zy8+", "data:image/png;base64,PHN2Zy8+"]) {
    assert.equal(validQuestion({ ...illustrated, image: { ...image, src } }), false);
  }
  assert.equal(validQuestion({ ...illustrated, optionImages: { missing: image } }), false);
  assert.equal(validQuestion({ ...illustrated, image: { ...image, alt: "" } }), false);
});

test("converts all six actual diagnostics with stable IDs and preserves each locale's text and answer", () => {
  const context = { window: {} };
  runInNewContext(readFileSync(new URL("../data.js", import.meta.url), "utf8"), context);
  const legacy = context.window.APP_DATA.questions;
  const original = JSON.stringify(legacy);
  const bank = diagnosticQuestions(legacy);
  assert.equal(bank.length, 6);
  for (const [index, source] of Array.from(legacy).entries()) {
    const item = bank[index];
    assert.equal(item.id, "legacy-baha-" + source.id);
    assert.equal(item.topic, source.topic);
    assert.equal(item.bloom, source.bloom);
    assert.equal(answerFraction(item, item.options[source.correctIndex]), 1);
    for (const lang of ["kaa", "uz", "ru"]) {
      assert.equal(item.prompt[lang], source.i18n[lang].question);
      assert.equal(item.explanation[lang], source.i18n[lang].explanation);
      for (const [choice, id] of item.options.entries()) assert.equal(item.labels[id][lang], source.i18n[lang].options[choice]);
    }
  }
  assert.equal(JSON.stringify(legacy), original);
  assert.throws(() => diagnosticQuestions([legacy[0], legacy[0]]), /duplicate/);
});

test("choice, true-false and multi-choice partial credit obey the validated answer key", () => {
  assert.equal(answerFraction(single, "b"), 1);
  assert.equal(answerFraction(single, "a"), 0);
  assert.equal(answerFraction(truth, false), 1);
  assert.equal(validResponse(truth, "false"), false);
  const multi = question("multiple-choice", ["a", "b"], { ...choices, partialCredit: true });
  assert.equal(validQuestion(multi), true);
  assert.equal(validResponse(multi, ["a", "a"]), false);
  assert.equal(answerFraction(multi, ["a", "b"]), 1);
  assert.equal(answerFraction(multi, ["a"]), 0.5);
  assert.equal(answerFraction(multi, ["a", "c"]), 0);
  assert.equal(answerFraction({ ...multi, partialCredit: false }, ["a"]), 0);
  assert.equal(validQuestion({ ...multi, answer: ["a", "a"] }), false);
});

test("numeric and coordinate answers enforce finite values and inclusive absolute tolerance", () => {
  const numeric = question("numeric", 1, { tolerance: 0.1 });
  assert.equal(answerFraction(numeric, "1,1"), 1);
  assert.equal(answerFraction(numeric, "0.9"), 1);
  assert.equal(answerFraction(numeric, "1.10001"), 0);
  assert.equal(answerFraction(numeric, "1 + 0"), 0);
  for (const input of ["", "NaN", "1e999", "Infinity", null, true, "0x10", "1;2", "x.constructor"]) {
    assert(Number.isNaN(asNumber(input)), String(input));
  }
  assert.equal(asNumber("-2,5e-1"), -0.25);
  assert.equal(validQuestion({ ...numeric, tolerance: -1 }), false);
  const point = question("coordinate", [0, -1]);
  assert.equal(validQuestion(point), true);
  assert.equal(answerFraction(point, ["0", "-1"]), 1);
  assert.equal(answerFraction(point, ["-1", "0"]), 0);
});

test("fractions compare as exact rationals and text normalization preserves meaningful spelling", () => {
  const fraction = question("fraction", "-2/3");
  assert.equal(answerFraction(fraction, " 4 / -6 "), 1);
  assert.equal(answerFraction(fraction, "0/0"), 0);
  assert.equal(answerFraction(fraction, "2/3"), 0);
  const large = question("fraction", "9007199254740993/9007199254740992");
  assert.equal(answerFraction(large, "1"), 0);
  assert.equal(validQuestion(question("fraction", "0/0")), false);
  const fill = question("fill-blank", ["Órnek"], { explanation: "Example" });
  assert.equal(answerFraction(fill, " O\u0301rnek "), 1);
  assert.equal(answerFraction(fill, "Ornek"), 0);
});

test("ordering and matching score correct positions and accept explicit blank positions", () => {
  const order = question("ordering", ["b", "a", "c"], { ...choices, partialCredit: true });
  assert.equal(answerFraction(order, ["b", "a", "c"]), 1);
  assert.equal(answerFraction(order, [null, "a", null]), 1 / 3);
  const matching = question("matching", ["x", "y", "z"], {
    ...choices, matches: ["x", "y", "z"], matchLabels: { x: "1", y: "2", z: "3" }, partialCredit: true
  });
  assert.equal(validQuestion(matching), true);
  assert.equal(validResponse(matching, [null, "y", "z"]), true);
  assert.equal(validResponse(matching, ["y", "y", null]), false);
  assert.equal(answerFraction(matching, [null, "y", "z"]), 2 / 3);
});

test("attempts snapshot definitions, shuffle reproducibly, and prevent answer writes at the deadline", () => {
  const assessment = definition([single, open, truth]);
  const first = attemptAt(assessment);
  assert.deepEqual(first.order, attemptAt(assessment).order);
  assert.deepEqual([...first.order].sort(), assessment.questions.map(entry => entry.id).sort());
  assert.equal(validAttempt({ ...first, order: [...first.order].reverse() }), false);
  assert.equal(validAttempt(startAttempt(assessment, { id: "unseeded", now: 500 })), true);
  assert.throws(() => attemptAt(assessment, { seed: -1 }), /invalid-seed/);
  assessment.questions.push(question("fill-blank", ["new"]));
  assert.equal(first.assessment.questions.length, 3);
  assert.equal(remainingSeconds(first, 1001), 20);
  assert.equal(remainingSeconds(first, 21000), 0);
  assert.throws(() => saveAnswer(first, single.id, "b", 21000), /attempt-closed/);
  const latest = saveAnswer(first, single.id, "b", 20999);
  assert.equal(latest.responses[single.id], "b");
  assert.equal(first.responses[single.id], undefined);
  assert.throws(() => saveAnswer(latest, single.id, "a", 20998), /invalid-time/);
  const submitted = submitAttempt(latest, 24000);
  assert.equal(submitted.submittedAt, 24000);
  assert.throws(() => submitAttempt(submitted, 25000), /already-submitted/);
});

test("results keep open work pending and apply teacher scoring with the captured weights and scale", () => {
  const draft = attemptAt(definition([single, open], { gradingScale: scale() }));
  assert.throws(() => resultFor(draft), /not-submitted/);
  const auto = saveAnswer(draft, single.id, "b", 1200);
  const answered = saveAnswer(auto, open.id, "Show my steps.", 1400);
  const submitted = submitAttempt(answered, 1500);
  const pending = resultFor(submitted);
  assert.equal(pending.status, "pending-review");
  assert.equal(pending.percent, null);
  assert.equal(pending.finalGrade, null);
  assert.equal(pending.maximum, 6);
  assert.equal(pending.earned, 2);
  assert.throws(() => reviewAnswer(submitted, open.id, 2.01, "", 1600), /invalid-attempt/);
  assert.throws(() => reviewAnswer(submitted, single.id, 1, "Wrong type", 1600), /invalid-attempt/);
  const reviewed = reviewAnswer(submitted, open.id, 1, "Check the second line.", 1600);
  const result = resultFor(reviewed);
  assert.equal(result.status, "final");
  assert.equal(result.earned, 4);
  assert.equal(result.finalGrade, "B");
  assert.equal(result.items.find(item => item.questionId === open.id).feedback, "Check the second line.");
  assert.equal(resultFor(submitAttempt(auto, 1800)).status, "final");
});

test("quick grading handles zero, full marks, weighted totals, thresholds, rounding and invalid data", () => {
  assert.equal(gradeRows([{ earned: 29, maximum: 50 }], scale()).grade, "B");
  assert.equal(gradeRows([{ earned: 179, maximum: 200 }], scale("nearest")).grade, "A");
  assert.equal(gradeRows([{ earned: 179, maximum: 200 }], scale("down")).grade, "B");
  assert.equal(gradeRows([{ earned: 179, maximum: 200 }], scale("up")).grade, "A");
  assert.equal(gradeRows([{ earned: 0, maximum: 10 }], scale()).grade, "C");
  assert.equal(gradeRows([{ earned: 10, maximum: 10 }], scale()).percent, 100);
  assert.deepEqual(scoreRows([{ earned: 1, maximum: 2, weight: 3 }, { earned: 2, maximum: 4 }]),
    { earned: 5, maximum: 10, percent: 50, missing: 5 });
  assert.equal(validScale({ ...scale(), thresholds: [{ min: 0, grade: "C" }, { min: 90, grade: "A" }] }), false);
  for (const row of [{ earned: 0, maximum: 0 }, { earned: -1, maximum: 2 },
    { earned: 3, maximum: 2 }, { earned: 1, maximum: 2, weight: 0 }, { earned: NaN, maximum: 2 }]) {
    assert.throws(() => scoreRows([row]), /invalid-score/);
  }
});

test("rubric scoring reuses the weighted grading policy and retains descriptors", () => {
  const row = { title: "Reasoning", description: "Explain the solution", maximum: 2,
    levels: [{ id: "full", title: "Complete", points: 2, feedback: "Clear reasoning" },
      { id: "partial", title: "Partial", points: 1, feedback: "Justify the second step" }] };
  const rubric = { version: 1, id: "steps", title: "Worked solution", criteria: [
    { ...row, id: "reasoning", weight: 3 }, { ...row, id: "answer" }
  ] };
  const evaluated = evaluateRubric(rubric, { reasoning: "partial", answer: "full" }, scale());
  assert.equal(evaluated.earned, 5);
  assert.equal(evaluated.maximum, 8);
  assert.equal(evaluated.rows[0].feedback, "Justify the second step");
  assert.throws(() => evaluateRubric(rubric, { reasoning: "full" }), /incomplete/);
  assert.throws(() => evaluateRubric(rubric, { reasoning: "unknown", answer: "full" }), /invalid-rubric-level/);
});

test("assessment packages and backup round-trip and reject corrupt, incompatible and duplicate records", () => {
  const assessment = definition([single, truth], { shuffle: false });
  assert.deepEqual(importAssessment(exportAssessment(assessment)), assessment);
  assert.equal(validAssessment({ ...assessment, grade: 12 }), false);
  assert.equal(validQuestion(question("geometry", "square")), false);
  assert.equal(validQuestion(question("expression", "x+1")), false);
  assert.throws(() => exportAssessment({ ...assessment, questions: [single, single] }), /invalid-data/);
  assert.throws(() => importAssessment('{"kind":"mathkaa-assessment","version":2}'), /invalid-package/);
  assert.throws(() => importAssessment("{"), SyntaxError);
  const attempt = saveAnswer(attemptAt(assessment), single.id, "b", 1500);
  const data = { ...emptyAssessmentData(), assessments: [assessment], attempts: [attempt], questions: [single] };
  const restored = importBackup(exportBackup(data));
  assert.deepEqual(restored, data);
  assert.equal(remainingSeconds(restored.attempts[0], 5000), 16);
  assert.throws(() => exportBackup({ ...data, attempts: [{ ...attempt, responses: { wrong: true } }] }), /invalid-data/);
  assert.throws(() => exportBackup({ ...data, questions: [single, single] }), /invalid-data/);
});

test("adapter protects legacy keys and reports denial, quota, corruption and stale revisions", () => {
  const legacy = '[{"score":"1/2","pct":50,"date":"12:00"}]';
  const values = new Map([["vm_diag_history", legacy], ["vm_practice_games_v1", "[]"]]);
  let failQuota = false;
  const store = assessmentStore(() => ({
    getItem: key => values.get(key) ?? null,
    setItem(key, value) {
      if (failQuota) throw new DOMException("Full", "QuotaExceededError");
      values.set(key, value);
    }
  }));
  const previous = store.read();
  assert.equal(previous.status, "empty");
  assert.equal(store.save(previous.data, previous.revision).status, "ok");
  assert.equal(store.save(previous.data, previous.revision).status, "conflict");
  const latest = store.read();
  assert.equal(latest.status, "ok");
  failQuota = true;
  assert.equal(store.save(latest.data, latest.revision).status, "quota-exceeded");
  assert.equal(values.get(assessmentStorageKey), latest.revision);
  failQuota = false;
  values.set(assessmentStorageKey, "overlapping broken data");
  assert.deepEqual(store.read(), { status: "invalid-data", raw: "overlapping broken data" });
  assert.equal(store.save(latest.data, latest.revision).status, "conflict");
  assert.equal(values.get("vm_diag_history"), legacy);
  assert.equal(values.get("vm_practice_games_v1"), "[]");
  const denied = assessmentStore(() => { throw new DOMException("Denied", "SecurityError"); });
  assert.equal(denied.read().status, "unavailable");
  assert.equal(denied.save(latest.data, null).status, "unavailable");
});

test("assessment import is idempotent by definition and keeps distinct revisions without replacing a collision", () => {
  const original = definition([single]);
  const orderedDifferently = Object.fromEntries(Object.entries(original).reverse());
  const unexpectedId = () => assert.fail("No new ID was needed");
  assert.equal(assessmentForImport([original], { ...orderedDifferently, id: "external-copy" }, unexpectedId), null);
  assert.equal(assessmentForImport([], original, unexpectedId), original);
  const revised = { ...original, title: "Second version" };
  const copy = assessmentForImport([original], revised, () => "revision-copy");
  assert.equal(copy.id, "revision-copy");
  assert.equal(assessmentForImport([original, copy], revised, unexpectedId), null);
  assert.equal(original.title, "Assessment");
});
