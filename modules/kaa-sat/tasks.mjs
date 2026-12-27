// KAASat questions as KAAKlass tasks. `app/questions.json` comes with the KAASat build; here its
// questions are grouped into sets and turned into a KAASınaw test, so tasks and results work as usual.

const DOMAINS = ["algebra", "advanced_math", "problem_solving", "geometry_trig"];
const LEVELS = { easy: "introductory", medium: "standard", hard: "advanced" };
const MODULES = ["module1", "module2_easy", "module2_hard"];
const DIAGNOSTIC = "kaasat_diagnostic";
export const MAX_QUESTIONS = 60;

let bank = null;
export function loadBank() {
  bank ??= (async () => {
    const response = await fetch(new URL("app/questions.json", import.meta.url));
    if (!response.ok) throw new Error(`questions.json: ${response.status}`);
    const { version, questions } = await response.json();
    if (version !== 1) throw new TypeError("unknown-bank-version");
    return questions;
  })().catch(error => {
    bank = null;
    throw error;
  });
  return bank;
}

/** Sets a teacher can start from. `title` is [locale key, values]; the caller has the texts. */
export function questionSets(questions) {
  const set = (ref, title, belongs) => ({ ref, title, ids: questions.filter(belongs).map(question => question.id) });
  const tests = [...new Set(questions.map(question => question.test))].filter(id => /_\d+$/.test(id));
  return [
    set("diagnostic", ["satDiagnostic", {}], question => question.test === DIAGNOSTIC),
    ...DOMAINS.flatMap(domain => Object.keys(LEVELS).map(level => set(`${domain}-${level}`, ["satArea", { area: domain, level }],
      question => question.domain === domain && question.difficulty === level && question.test !== DIAGNOSTIC))),
    ...tests.flatMap(test => MODULES.map(module => set(`${test}-${module}`, ["satModule", { number: /\d+$/.exec(test)[0], module }],
      question => question.test === test && question.module === module)))
  ].filter(item => item.ids.length);
}

/** Every way to write a decimal answer: 0.5, .5, 0,5, 0.50, 1/2, 2/4 and so on. */
export function answerForms(value) {
  const sign = value < 0 ? "-" : "";
  const size = Math.abs(value);
  const decimals = [String(size), `${size}0`].flatMap(text => [text, text.replace(/^0/, "")]);
  const forms = new Set(decimals.flatMap(text => [text, text.replace(".", ",")]));
  for (let below = 2; below < 100; below++) {
    const above = Math.round(size * below);
    if (Math.abs(above / below - size) < 1e-9) forms.add(`${above}/${below}`);
  }
  return [...forms].map(text => sign + text);
}

/** One question in the shape of the KAASınaw model, without its figure. */
export function toQuestion(question) {
  const { id, prompt, choices, answers, explanation, subtopic, difficulty, figure } = question;
  const base = {
    // KAASınaw shows the picture under the question.
    version: 1, id, prompt: figure ? prompt.replace(/ above(?=[ ,])/, " below") : prompt,
    points: 1, topic: subtopic, difficulty: LEVELS[difficulty], explanation
  };
  if (choices.length) {
    const options = choices.map((_, index) => `o${index + 1}`);
    return {
      ...base, type: "single-choice", options, labels: Object.fromEntries(options.map((option, index) => [option, choices[index]])),
      answer: options["ABCDEFGH".indexOf(answers[0])]
    };
  }
  const value = Number(answers.find(text => !text.includes("/")));
  return Number.isInteger(value) ? { ...base, type: "numeric", answer: value } : { ...base, type: "fill-blank", answer: answerForms(value) };
}

// The test model takes no SVG, because it can hold scripts, so a figure becomes a PNG picture.
async function drawFigure({ svg, alt }) {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width: image.width * 2, height: image.height * 2 });
  const paper = canvas.getContext("2d");
  paper.fillStyle = "#fff";
  paper.fillRect(0, 0, canvas.width, canvas.height);
  paper.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { src: canvas.toDataURL("image/png"), alt };
}

/** The test for these question IDs. They can come from a link, so each must be in the bank. */
export async function buildTest({ id, ids, title }) {
  if (!Array.isArray(ids) || !ids.length || ids.length > MAX_QUESTIONS || new Set(ids).size !== ids.length) throw new TypeError("invalid-questions");
  const known = new Map((await loadBank()).map(question => [question.id, question]));
  const questions = await Promise.all(ids.map(async questionId => {
    const question = known.get(questionId);
    if (!question) throw new TypeError("unknown-question");
    return { ...toQuestion(question), ...(question.figure ? { image: await drawFigure(question.figure) } : {}) };
  }));
  return {
    version: 1, id, title, grade: 11, subject: "mathematics", topic: "SAT Math", mode: "examination",
    shuffle: false, timeLimitSeconds: null, questions
  };
}
