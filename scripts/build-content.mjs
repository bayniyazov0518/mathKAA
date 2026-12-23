#!/usr/bin/env node
/**
 * Checks the editable content and writes it into the scripts the platform loads.
 * The platform must also open from disk (file://), where a page cannot fetch JSON.
 *
 *   locales/{kaa,uz,ru}.json -> translations.js
 *   content/puzzles.json     -> modules/kaa-oray/challenge-bank.js
 *   content/diagnostics.json -> modules/kaa-baha/diagnostics-bank.js and the questions in data.js
 *   content/labs.json        -> modules/kaa-lab/catalog-150.js
 *   content/tools.json       -> modules/kaa-qural/tool-registry.js
 *
 * With --check nothing is written; a script that does not match its content is an error.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const languages = ["kaa", "uz", "ru"];
const problems = [];
const read = file => readFileSync(join(root, file), "utf8").replaceAll("\r\n", "\n");
const expect = (ok, message) => { if (!ok) problems.push(message); };

function json(file) {
  try {
    return JSON.parse(read(file));
  } catch (error) {
    console.error(`FAIL: ${file}: ${error.message}`);
    process.exit(1);
  }
}

const filled = value => typeof value === "string" && value.trim() !== "";
const translated = value => languages.every(lang => filled(value?.[lang]));
function uniqueIds(file, items) {
  const seen = new Set();
  for (const { id } of items) {
    expect(filled(id), `${file}: an item has no id`);
    expect(!seen.has(id), `${file}: ${id} is used twice`);
    seen.add(id);
  }
  return seen;
}

function checkLocales(locales) {
  const shape = value => {
    if (Array.isArray(value)) return value.map(shape);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.keys(value).sort().map(key => [key, shape(value[key])]));
    }
    return typeof value;
  };
  const missing = (a, b, path) => {
    if (typeof a !== "object" || typeof b !== "object") return a === b ? [] : [path];
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(key =>
      key in a && key in b ? missing(a[key], b[key], `${path}.${key}`) : [`${path}.${key}`]);
  };
  for (const lang of ["uz", "ru"]) {
    for (const path of missing(shape(locales.kaa), shape(locales[lang]), lang)) {
      problems.push(`locales: ${path} does not match kaa.json`);
    }
  }
}

function checkPuzzles({ categories, puzzles }) {
  const file = "content/puzzles.json";
  const ids = uniqueIds(file, categories);
  uniqueIds(file, puzzles);
  for (const item of categories) expect(translated(item.label), `${file}: category ${item.id} needs a label in 3 languages`);
  for (const item of puzzles) {
    const at = `${file}: ${item.id}`;
    expect(ids.has(item.category), `${at} has an unknown category`);
    expect(["5-7", "8-9", "10-11"].includes(item.gradeBand), `${at} has an unknown gradeBand`);
    for (const lang of languages) {
      for (const key of ["title", "prompt", "explanation"]) {
        expect(filled(item.text?.[lang]?.[key]), `${at} has no ${lang} ${key}`);
      }
    }
    const options = Array.isArray(item.options) ? item.options : [];
    expect(options.length > 1 && options.every(option => filled(option) || translated(option)), `${at} has an empty option`);
    expect(new Set(options.map(option => JSON.stringify(option))).size === options.length, `${at} has two equal options`);
    expect(Number.isInteger(item.answerIndex) && item.answerIndex >= 0 && item.answerIndex < options.length,
      `${at} has an answerIndex outside its options`);
    expect(filled(item.visual?.type), `${at} has no visual type`);
  }
}

function checkDiagnostics({ topics, testBank }) {
  const file = "content/diagnostics.json";
  uniqueIds(file, topics);
  uniqueIds(file, topics.flatMap(topic => topic.questions));
  uniqueIds(file, testBank);
  const pairs = value => value === undefined || (Array.isArray(value) && value.length > 0
    && value.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(Number.isFinite)));
  const validGraph = graph => Boolean(graph) && Boolean(graph.lines || graph.points) && pairs(graph.lines) && pairs(graph.points);
  for (const topic of topics) {
    const skills = uniqueIds(file, topic.skills);
    expect(Number.isInteger(topic.grade) && topic.grade >= 5 && topic.grade <= 11, `${file}: ${topic.id} has a wrong grade`);
    expect(translated(topic.title) && topic.skills.every(skill => translated(skill.title)), `${file}: ${topic.id} needs its title and skills in 3 languages`);
    for (const skill of skills) expect(topic.questions.some(item => item.skill === skill), `${file}: ${topic.id} has no question for ${skill}`);
    for (const item of topic.questions) {
      const at = `${file}: ${item.id}`;
      expect(skills.has(item.skill), `${at} has an unknown skill`);
      expect(translated(item.prompt) && translated(item.explanation), `${at} needs a prompt and an explanation in 3 languages`);
      expect(item.options.length === 4 && item.options.every(option => translated(option.text)), `${at} needs 4 options in 3 languages`);
      expect(new Set(item.options.map(option => option.text.kaa)).size === item.options.length, `${at} has two equal options`);
      expect(Boolean(item.options[item.correctIndex]), `${at} has a correctIndex outside its options`);
      item.options.forEach((option, i) => {
        expect(i === item.correctIndex ? !option.cause : translated(option.cause), `${at} option ${i + 1}: every wrong option, and no other, needs a cause in 3 languages`);
        expect(option.graph === undefined || validGraph(option.graph), `${at} option ${i + 1} has a wrong graph`);
      });
      expect(validGraph(item.graph), `${at} needs a graph`);
      expect((item.graph?.points ?? []).every(([x, y]) => item.graph.lines?.some(([k, b]) => Math.abs(k * x + b - y) < 1e-6)),
        `${at} has a point outside its lines`);
    }
  }
}

function checkLabs({ categories, labs }) {
  const file = "content/labs.json";
  const ids = uniqueIds(file, categories);
  uniqueIds(file, labs);
  for (const item of categories) expect(translated(item), `${file}: category ${item.id} needs a name in 3 languages`);
  for (const item of labs) {
    const at = `${file}: ${item.id}`;
    expect(ids.has(item.categoryId), `${at} has an unknown categoryId`);
    expect(translated(item.title) && translated(item.description), `${at} needs a title and description in 3 languages`);
    expect(Array.isArray(item.gradeLevels) && item.gradeLevels.length > 0
      && item.gradeLevels.every(grade => Number.isInteger(grade) && grade >= 5 && grade <= 11), `${at} has wrong gradeLevels`);
    expect(["active", "coming-soon"].includes(item.status), `${at} has an unknown status`);
    if (item.status === "active") expect(filled(item.file) && existsSync(join(root, item.file)), `${at} is active but its file is missing`);
  }
}

function checkTools({ tools, legacyTools }) {
  const file = "content/tools.json";
  uniqueIds(file, tools);
  for (const [id, item] of Object.entries(legacyTools)) expect(item.id === id, `${file}: legacy tool ${id} has another id`);
  for (const item of [...tools, ...Object.values(legacyTools)]) {
    const at = `${file}: ${item.id}`;
    expect(filled(item.name) && translated(item.title), `${at} needs a name and a title in 3 languages`);
    if (item.status === "active") {
      expect(filled(item.file) && existsSync(join(root, "modules/kaa-qural", item.file)), `${at} is active but its file is missing`);
    }
  }
}

// One item on each line keeps later changes easy to review.
const list = (items, indent) => `[\n${items.map(item => `${indent}  ${JSON.stringify(item)}`).join(",\n")}\n${indent}]`;

function region(file, source, body) {
  const start = `  // <generated from ${source}: run node scripts/build-content.mjs>\n`;
  const end = "  // </generated>\n";
  const text = read(file);
  const from = text.indexOf(start), to = text.indexOf(end);
  if (from < 0 || to < from) {
    console.error(`FAIL: ${file} has lost its generated markers`);
    process.exit(1);
  }
  return text.slice(0, from + start.length) + body + text.slice(to);
}

const locales = Object.fromEntries(languages.map(lang => [lang, json(`locales/${lang}.json`)]));
const puzzles = json("content/puzzles.json");
const diagnostics = json("content/diagnostics.json");
const labs = json("content/labs.json");
const tools = json("content/tools.json");
checkLocales(locales);
checkPuzzles(puzzles);
checkDiagnostics(diagnostics);
checkLabs(labs);
checkTools(tools);
if (problems.length) {
  console.error(`FAIL: ${problems.length} content problem(s)\n- ${problems.join("\n- ")}`);
  process.exit(1);
}

const header = source => `// Generated from ${source}. Edit that and run: node scripts/build-content.mjs\n`;
const outputs = {
  "translations.js": `${header("locales/{kaa,uz,ru}.json")}window.TRANSLATIONS = ${JSON.stringify(locales, null, 2)};\n`,
  "modules/kaa-oray/challenge-bank.js": region("modules/kaa-oray/challenge-bank.js", "content/puzzles.json",
    `  const CATEGORIES = ${list(puzzles.categories, "  ")};\n\n  const CHALLENGES = ${list(puzzles.puzzles, "  ")};\n`),
  "modules/kaa-baha/diagnostics-bank.js": `${header("content/diagnostics.json")}window.KAA_DIAGNOSTICS = ${JSON.stringify(diagnostics.topics, null, 2)};\n`,
  "data.js": region("data.js", "content/diagnostics.json", `  questions: ${list(diagnostics.testBank, "  ")},\n`),
  "modules/kaa-lab/catalog-150.js": region("modules/kaa-lab/catalog-150.js", "content/labs.json",
    `  const CATEGORIES_15 = ${list(labs.categories, "  ")};\n\n  const LABS = ${list(labs.labs, "  ")};\n`),
  "modules/kaa-qural/tool-registry.js": `${header("content/tools.json")}window.KAA_TOOLS = ${list(tools.tools, "")};\n\n`
    + "// Historical URLs and bare catalog deep links retain their original tool metadata.\n"
    + `window.KAAQuralLegacyTools = {\n${Object.entries(tools.legacyTools).map(([id, item]) =>
      `  ${JSON.stringify(id)}: ${JSON.stringify(item)}`).join(",\n")}\n};\n`
};

const stale = Object.keys(outputs).filter(file => read(file) !== outputs[file]);
if (process.argv.includes("--check")) {
  if (stale.length) {
    console.error(`FAIL: ${stale.join(", ")} does not match its content. Edit the JSON files, then run: node scripts/build-content.mjs`);
    process.exit(1);
  }
} else {
  for (const file of stale) writeFileSync(join(root, file), outputs[file]);
}
console.log(`PASS: ${puzzles.puzzles.length} puzzles, ${diagnostics.topics.length} diagnostic topic(s), ${labs.labs.length} labs, ${tools.tools.length} tools and 3 languages`
  + (stale.length ? `; wrote ${stale.join(", ")}` : "; scripts match"));
