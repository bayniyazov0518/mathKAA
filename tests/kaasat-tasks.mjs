import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { answerFraction } from "../modules/shared/assessment/answers.mjs";
import { validQuestion } from "../modules/shared/assessment/model.mjs";
import { MAX_QUESTIONS, answerForms, questionSets, toQuestion } from "../modules/kaa-sat/tasks.mjs";

const read = file => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const { version, questions } = JSON.parse(read("modules/kaa-sat/app/questions.json"));

test("every KAASat question fits the KAASınaw model and accepts only its own answer", () => {
  assert.equal(version, 1);
  for (const source of questions) {
    const question = toQuestion(source);
    assert.ok(validQuestion(question), source.id);
    if (question.type === "single-choice") {
      assert.equal(source.answers.length, 1, source.id);
      const right = question.options.filter(option => answerFraction(question, option) === 1);
      assert.deepEqual(right.map(option => question.labels[option]), [source.choices["ABCD".indexOf(source.answers[0])]], source.id);
    } else {
      for (const answer of source.answers) if (question.type === "fill-blank" || !answer.includes("/")) assert.equal(answerFraction(question, answer), 1, `${source.id}: ${answer}`);
      const [plain] = source.answers;
      assert.equal(answerFraction(question, `${plain}1`), 0, source.id);
      assert.equal(answerFraction(question, plain.startsWith("-") ? plain.slice(1) : `-${plain}`), 0, source.id);
    }
  }
});

test("a decimal answer can be typed in every usual way", () => {
  for (const text of ["0.5", ".5", "0,5", ",5", "0.50", "1/2", "2/4", "49/98"]) assert.ok(answerForms(0.5).includes(text), text);
  assert.ok(answerForms(-2.5).includes("-5/2") && answerForms(0.28).includes("7/25"));
  for (const text of ["5", "0.05", "1/3", "2/1"]) assert.ok(!answerForms(0.5).includes(text), text);
});

test("sets hold every question of the bank and have texts in three languages", () => {
  const sets = questionSets(questions);
  assert.equal(new Set(sets.map(set => set.ref)).size, sets.length);
  assert.ok(sets.every(set => set.ids.length > 0 && set.ids.length <= MAX_QUESTIONS));
  assert.deepEqual([...new Set(sets.flatMap(set => set.ids))].sort(), questions.map(question => question.id).sort());
  for (const lang of ["kaa", "uz", "ru"]) {
    const { klass } = JSON.parse(read(`locales/${lang}.json`));
    for (const { title: [key, vars] } of sets) {
      assert.ok(klass[key], key);
      for (const [name, value] of Object.entries(vars)) if (name !== "number") assert.ok(klass[`sat_${value}`], value);
    }
  }
});

test("a dollar sign inside a formula does not end it", () => {
  const seen = [];
  const window = { katex: { renderToString: tex => (seen.push(tex), "") } };
  new Function("window", read("math.js"))(window);
  window.MathEngine.renderMathInText(String.raw`costs $\$4$ plus $x$, then $$y$$`);
  assert.deepEqual(seen, [String.raw`\$4`, "x", "y"]);
});
