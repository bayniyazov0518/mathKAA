import { answerFraction, validResponse } from "./answers.mjs";
import {
  amount, gradeRows, record, schemaVersion, scoreRows, stableId, text, versioned
} from "./grading.mjs";
import { validAssessment } from "./model.mjs";

const time = value => Number.isSafeInteger(value) && value >= 0;
const seedValue = value => Number.isInteger(value) && value >= 0 && value <= 0xffffffff;
const copy = value => JSON.parse(JSON.stringify(value));

function ordered(ids, seed) {
  const list = [...ids];
  let state = seed;
  for (let index = list.length - 1; index > 0; index--) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    const other = Math.floor(state / 0x100000000 * (index + 1));
    [list[index], list[other]] = [list[other], list[index]];
  }
  return list;
}

export function validAttempt(attempt) {
  if (!versioned(attempt) || !validAssessment(attempt.assessment) || !seedValue(attempt.seed) ||
      !time(attempt.startedAt) || !time(attempt.updatedAt) || attempt.updatedAt < attempt.startedAt ||
      !(attempt.submittedAt === null || time(attempt.submittedAt) &&
        attempt.submittedAt >= attempt.startedAt && attempt.submittedAt <= attempt.updatedAt) ||
      !record(attempt.responses) || !record(attempt.reviews) || !Array.isArray(attempt.order)) return false;
  const { assessment, startedAt, seed, order, reviews, responses } = attempt;
  if (assessment.timeLimitSeconds !== null && !time(startedAt + assessment.timeLimitSeconds * 1000)) return false;
  const ids = assessment.questions.map(question => question.id);
  const expected = assessment.shuffle ? ordered(ids, seed) : ids;
  if (order.length !== expected.length || !expected.every((id, index) => order[index] === id)) return false;
  const questions = new Map(assessment.questions.map(question => [question.id, question]));
  for (const [id, response] of Object.entries(responses)) {
    if (!questions.has(id) || response === null || !validResponse(questions.get(id), response)) return false;
  }
  return Object.entries(reviews).every(([id, review]) => {
    const question = questions.get(id);
    return attempt.submittedAt !== null && question?.type === "open-response" && Object.hasOwn(responses, id) &&
      answerFraction(question, responses[id]) === null && record(review) && amount(review.earned, 0, question.points) &&
      (review.feedback === "" || text(review.feedback, 4000));
  });
}

function requireAttempt(attempt) {
  if (!validAttempt(attempt)) throw new TypeError("invalid-attempt");
}

export function startAttempt(assessment, { id, now, seed } = {}) {
  if (!validAssessment(assessment) || !stableId(id) || !time(now)) throw new TypeError("invalid-attempt-start");
  const randomSeed = seed === undefined ? (assessment.shuffle ? globalThis.crypto.getRandomValues(new Uint32Array(1))[0] : 0) : seed;
  if (!seedValue(randomSeed)) throw new TypeError("invalid-seed");
  const ids = assessment.questions.map(question => question.id);
  const attempt = {
    version: schemaVersion, id, assessment: copy(assessment), seed: randomSeed,
    order: assessment.shuffle ? ordered(ids, randomSeed) : ids,
    startedAt: now, updatedAt: now, submittedAt: null, responses: {}, reviews: {}
  };
  requireAttempt(attempt);
  return attempt;
}

export function remainingSeconds(attempt, now) {
  requireAttempt(attempt);
  if (!time(now)) throw new TypeError("invalid-time");
  const limit = attempt.assessment.timeLimitSeconds;
  if (limit === null) return null;
  const end = attempt.startedAt + limit * 1000;
  return Math.max(0, Math.ceil((end - Math.max(now, attempt.updatedAt)) / 1000));
}

function requireTime(attempt, now) {
  if (!time(now) || now < attempt.updatedAt) throw new RangeError("invalid-time");
}

export function saveAnswer(attempt, questionId, response, now) {
  requireAttempt(attempt);
  requireTime(attempt, now);
  if (attempt.submittedAt !== null || remainingSeconds(attempt, now) === 0) throw new RangeError("attempt-closed");
  const question = attempt.assessment.questions.find(item => item.id === questionId);
  if (!question || !validResponse(question, response)) throw new TypeError("invalid-response");
  const responses = { ...attempt.responses, [questionId]: copy(response) };
  if (response === null) delete responses[questionId];
  return { ...attempt, responses, updatedAt: now };
}

export function submitAttempt(attempt, now) {
  requireAttempt(attempt);
  requireTime(attempt, now);
  if (attempt.submittedAt !== null) throw new RangeError("already-submitted");
  return { ...attempt, updatedAt: now, submittedAt: now };
}

export function reviewAnswer(attempt, questionId, earned, feedback, now) {
  requireAttempt(attempt);
  requireTime(attempt, now);
  const reviewed = {
    ...attempt, updatedAt: now, reviews: { ...attempt.reviews, [questionId]: { earned, feedback } }
  };
  requireAttempt(reviewed);
  return reviewed;
}

export function resultFor(attempt) {
  requireAttempt(attempt);
  if (attempt.submittedAt === null) throw new RangeError("not-submitted");
  const items = attempt.assessment.questions.map(question => {
    const { id, points, weight = 1 } = question;
    const answer = Object.hasOwn(attempt.responses, id) ? attempt.responses[id] : null;
    const credit = answerFraction(question, answer);
    const review = Object.hasOwn(attempt.reviews, id) ? attempt.reviews[id] : null;
    return {
      questionId: id, ...(question.bloom === undefined ? {} : { bloom: question.bloom }),
      weight, maximum: points, earned: review?.earned ?? (credit === null ? null : credit * points),
      feedback: review?.feedback ?? "", needsReview: credit === null && !review
    };
  });
  const needsReview = items.some(item => item.needsReview);
  const rows = items.map(item => ({ ...item, earned: item.earned ?? 0 }));
  const score = scoreRows(rows);
  const scale = attempt.assessment.gradingScale;
  return {
    version: schemaVersion, id: attempt.id, assessmentId: attempt.assessment.id, submittedAt: attempt.submittedAt,
    status: needsReview ? "pending-review" : "final", items,
    maximum: score.maximum, earned: score.earned,
    finalGrade: !needsReview && scale !== undefined ? gradeRows(rows, scale).grade : null,
    percent: needsReview ? null : score.percent
  };
}
