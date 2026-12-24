// A test given with a server code: the student's copy has no answers, the server grades.
import { answerFraction, validResponse } from "../modules/shared/assessment/answers.mjs";
import { scoreRows } from "../modules/shared/assessment/grading.mjs";
import { validAssessment } from "../modules/shared/assessment/model.mjs";

const TYPES = ["single-choice", "multiple-choice", "true-false", "numeric", "fraction", "fill-blank", "coordinate", "open-response"];

// The shared model needs some answer in every question, so the sealed copy gets one that says nothing.
const PLACEHOLDER = {
  "single-choice": question => question.options[0], "multiple-choice": question => [question.options[0]],
  "true-false": () => true, numeric: () => 0, fraction: () => "0", "fill-blank": () => ["-"], coordinate: () => [0, 0]
};

export const usableTest = test => validAssessment(test) && ["practice", "examination"].includes(test.mode) &&
  test.questions.every(question => TYPES.includes(question.type));

export function sealTest(test, id) {
  return {
    version: test.version, id, title: test.title, ...(test.instructions === undefined ? {} : { instructions: test.instructions }),
    grade: test.grade, subject: test.subject, topic: test.topic, mode: "examination", shuffle: test.shuffle,
    timeLimitSeconds: test.timeLimitSeconds,
    questions: test.questions.map(question => {
      const sealed = { version: question.version, id: question.id, type: question.type, prompt: question.prompt, points: question.points };
      for (const key of ["image", "options", "labels", "optionImages"]) if (question[key] !== undefined) sealed[key] = question[key];
      if (PLACEHOLDER[question.type]) sealed.answer = PLACEHOLDER[question.type](question);
      return sealed;
    })
  };
}

// Pictures are large and not needed for grading.
export const answerKey = test => test.questions.map(({ image, optionImages, explanation, ...question }) => question);

// Returns null when a response does not fit its question.
export function grade(questions, responses) {
  if (responses === null || typeof responses !== "object" || Array.isArray(responses)) return null;
  const known = new Map(questions.map(question => [question.id, question]));
  if (!Object.entries(responses).every(([id, response]) => known.has(id) && validResponse(known.get(id), response))) return null;
  const items = questions.map(question => answerFraction(question, Object.hasOwn(responses, question.id) ? responses[question.id] : null));
  const percent = items.includes(null) ? null : scoreRows(questions.map((question, index) => ({
    earned: items[index] * question.points, maximum: question.points, weight: question.weight ?? 1
  }))).percent;
  return { items, score: percent };
}
