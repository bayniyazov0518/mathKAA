import { imageChars, maxTestImageChars, validImageSource } from "./media.mjs";
import { questionTypes, validAnswerKey } from "./answers.mjs";
import {
  displayText, points, positiveWeight, record, schemaVersion, stableId, text, validScale, versioned
} from "./grading.mjs";

const modes = ["practice", "examination", "olympiad", "diagnostic"];
const difficulties = ["introductory", "standard", "advanced"];
const languages = ["kaa", "uz", "ru"];
const optionalText = (value, limit) => value === undefined || displayText(value, limit);
const uniqueIds = values => Array.isArray(values) && values.length > 0 && values.length <= 100 &&
  Array.from(values).every(stableId) && new Set(values).size === values.length;

const validImage = image => record(image) && text(image.alt, 200) && validImageSource(image.src);

export function validQuestion(question) {
  if (!versioned(question) || !questionTypes.includes(question.type) || !displayText(question.prompt, 4000) ||
      !optionalText(question.explanation, 4000) || !points(question.points) ||
      !positiveWeight(question.weight ?? 1) ||
      (question.topic !== undefined && !text(question.topic)) ||
      (question.bloom !== undefined && !stableId(question.bloom)) ||
      (question.difficulty !== undefined && !difficulties.includes(question.difficulty))) return false;
  const needsOptions = ["single-choice", "multiple-choice", "matching", "ordering"].includes(question.type);
  if (needsOptions && (!uniqueIds(question.options) || !record(question.labels) ||
      !question.options.every(id => Object.hasOwn(question.labels, id) && displayText(question.labels[id], 1000)))) {
    return false;
  }
  if (question.type === "matching" && (!uniqueIds(question.matches) || !record(question.matchLabels) ||
      !question.matches.every(id => Object.hasOwn(question.matchLabels, id) &&
        displayText(question.matchLabels[id], 1000)))) return false;
  if (question.image !== undefined && !validImage(question.image)) return false;
  if (question.optionImages !== undefined && (!needsOptions || !record(question.optionImages) ||
      !Object.entries(question.optionImages).every(([id, image]) =>
        question.options.includes(id) && validImage(image)))) return false;
  return imageChars(question) <= maxTestImageChars && validAnswerKey(question);
}

export function validAssessment(assessment) {
  return versioned(assessment) && displayText(assessment.title) &&
    optionalText(assessment.instructions, 4000) &&
    Number.isInteger(assessment.grade) && assessment.grade >= 5 && assessment.grade <= 11 &&
    text(assessment.subject) && text(assessment.topic) && modes.includes(assessment.mode) &&
    typeof assessment.shuffle === "boolean" && (assessment.timeLimitSeconds === null ||
      Number.isInteger(assessment.timeLimitSeconds) &&
      assessment.timeLimitSeconds >= 1 && assessment.timeLimitSeconds <= 86400) &&
    (assessment.gradingScale === undefined || validScale(assessment.gradingScale)) &&
    Array.isArray(assessment.questions) && assessment.questions.length >= 1 && assessment.questions.length <= 200 &&
    Array.from(assessment.questions).every(validQuestion) &&
    assessment.questions.reduce((total, question) => total + imageChars(question), 0) <= maxTestImageChars &&
    new Set(assessment.questions.map(question => question.id)).size === assessment.questions.length;
}

// Pure conversion of bundled content. No storage is read or written.
export function diagnosticQuestions(legacyQuestions) {
  if (!Array.isArray(legacyQuestions)) throw new TypeError("invalid-legacy-bank");
  const bank = legacyQuestions.map(legacy => {
    if (!record(legacy) || !stableId(legacy.id) || !text(legacy.topic) ||
        !stableId(legacy.bloom) || !Number.isInteger(legacy.correctIndex)) {
      throw new TypeError("invalid-legacy-question");
    }
    const count = legacy.i18n?.kaa?.options?.length;
    if (!Number.isInteger(count) || count < 2 || count > 100 ||
        legacy.correctIndex < 0 || legacy.correctIndex >= count ||
        !languages.every(lang => Array.isArray(legacy.i18n?.[lang]?.options) &&
          legacy.i18n[lang].options.length === count)) throw new TypeError("invalid-legacy-options");
    const localized = get => Object.fromEntries(languages.map(lang => [lang, get(legacy.i18n[lang])]));
    const options = Array.from({ length: count }, (_, index) => "option-" + (index + 1));
    const question = {
      version: schemaVersion, id: "legacy-baha-" + legacy.id, type: "single-choice",
      topic: legacy.topic, bloom: legacy.bloom, points: 1,
      prompt: localized(item => item.question), explanation: localized(item => item.explanation),
      options, labels: Object.fromEntries(options.map((id, index) => [id, localized(item => item.options[index])])),
      answer: options[legacy.correctIndex]
    };
    if (!validQuestion(question)) throw new TypeError("invalid-legacy-question");
    return question;
  });
  if (new Set(bank.map(question => question.id)).size !== bank.length) throw new TypeError("duplicate-question-id");
  return bank;
}
