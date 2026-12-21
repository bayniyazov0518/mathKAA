#!/usr/bin/env node
/**
 * Deterministic workspace and batch-import validator for MathKAA.
 * Usage:
 *   node scripts/validate-workspace.mjs
 *   node scripts/validate-workspace.mjs --batch imports/batch-001
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const batchIdx = args.indexOf("--batch");
const batchArg = batchIdx >= 0 ? args[batchIdx + 1] : null;

let fails = 0;
function check(label, cond, detail = "") {
  const status = cond ? "PASS" : "FAIL";
  if (!cond) fails += 1;
  console.log(`${status}\t${label}${detail ? "\t" + detail : ""}`);
}

function loadVmContext() {
  const ctx = { window: {} };
  for (const rel of [
    "core/module-registry.js",
    "modules/kaa-lab/catalog-150.js",
    "modules/kaa-qural/tool-registry.js",
    "translations.js"
  ]) {
    const abs = path.join(ROOT, rel);
    vm.runInNewContext(fs.readFileSync(abs, "utf8"), ctx, { filename: rel });
  }
  return ctx;
}

function flattenKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj || {})) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, p));
    } else {
      keys.push(p);
    }
  }
  return keys.sort();
}

const ctx = loadVmContext();
const indexHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

// 1. ModuleRegistry checks
const mods = ctx.window.ModuleRegistry ? ctx.window.ModuleRegistry.getAll() : [];
const activeMods = mods.filter((m) => m.status === "active");
const missingSections = activeMods
  .filter((m) => m.componentReference && !indexHtml.includes(`id="${m.componentReference}"`))
  .map((m) => `${m.id}:${m.componentReference}`);
check("modules_registry", mods.length === 17 && activeMods.length === 11 && missingSections.length === 0,
  `total=${mods.length}, active=${activeMods.length}, missingSections=${missingSections.length}`);

// 2. KAALab 15x10=150 catalog checks
const cat150 = ctx.window.KAALabCatalog150;
const cats = cat150?.CATEGORIES_15 || [];
const labs = cat150?.LABS_150 || [];
const labIds = new Set(labs.map((l) => l.id));
const perCat = cats.every((c) => labs.filter((l) => l.categoryId === c.id).length === 10);
const labs3Lang = labs.every((l) => l.title?.kaa && l.title?.uz && l.title?.ru && l.description?.kaa && l.description?.uz && l.description?.ru);
const activeLabFilesOk = labs
  .filter((l) => l.status === "active" && l.file)
  .every((l) => fs.existsSync(path.join(ROOT, l.file)) && fs.statSync(path.join(ROOT, l.file)).size > 200);
check("kaalab_catalog_150",
  cats.length === 15 && labs.length === 150 && labIds.size === 150 && perCat && labs3Lang && activeLabFilesOk,
  `cats=${cats.length}, labs=${labs.length}, unique=${labIds.size}, active=${labs.filter((l) => l.status === "active").length}`
);

// 3. KAAQural retained-tool registry checks
const tools = ctx.KAA_TOOLS || ctx.window.KAA_TOOLS || [];
const toolIds = new Set(tools.map((t) => t.id));
const activeTools = tools.filter((t) => t.status === "active");
const missingTools = activeTools
  .filter((t) => !t.file || !fs.existsSync(path.join(ROOT, "modules", "kaa-qural", t.file)))
  .map((t) => t.id);
const retiredToolNumbers = new Set([26, 27, 28, 34, 35, 36, 37, 40]);
const expectedToolNumbers = Array.from({ length: 48 }, (_, index) => index + 1).filter(number => !retiredToolNumbers.has(number));
const categories = new Set(tools.map(tool => tool.category));
const stableToolIds = expectedToolNumbers.every(number =>
  tools.some(tool => tool.number === number && tool.id === "QR-" + String(number).padStart(3, "0"))
);
check("kaaqural_catalog",
  tools.length === expectedToolNumbers.length && toolIds.size === tools.length && categories.size === 6 &&
  stableToolIds && activeTools.length === expectedToolNumbers.length && missingTools.length === 0,
  "total=" + tools.length + ", active=" + activeTools.length + ", categories=" + categories.size + ", missingFiles=" + missingTools.length
);

// 4. Locale parity checks (translations.js vs locales/{kaa,uz,ru}.json)
const tr = ctx.window.TRANSLATIONS || {};
const kaaKeys = flattenKeys(tr.kaa);
const uzKeys = flattenKeys(tr.uz);
const ruKeys = flattenKeys(tr.ru);
const keyParity = JSON.stringify(kaaKeys) === JSON.stringify(uzKeys) && JSON.stringify(kaaKeys) === JSON.stringify(ruKeys);
const jsonParity = ["kaa", "uz", "ru"].every((lg) => {
  const filePath = path.join(ROOT, "locales", `${lg}.json`);
  if (!fs.existsSync(filePath)) return false;
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
  return JSON.stringify(parsed) === JSON.stringify(tr[lg]);
});
check("locales_parity", keyParity && jsonParity, `keys=${kaaKeys.length}, keyParity=${keyParity}, jsonParity=${jsonParity}`);

// 5. Required AI workspace files check
const reqFiles = [
  "AGENTS.md",
  "docs/ai/PROJECT_STATE.md",
  "docs/ai/REFERENCE_AUDIT.md",
  "docs/ai/LAB_IMPORT_WORKFLOW.md",
  "docs/ai/HANDOFF.md",
  "prompts/BOOTSTRAP.md",
  "prompts/EXPORT_FACTORY.md",
  "prompts/BATCH_IMPORT.md"
];
const missingDocs = reqFiles.filter((f) => !fs.existsSync(path.join(ROOT, f)));
check("ai_workspace_files", missingDocs.length === 0, `checked=${reqFiles.length}, missing=${missingDocs.length}`);

// 6. Optional --batch pre-flight check
if (batchArg) {
  const batchDir = path.resolve(ROOT, batchArg);
  const exists = fs.existsSync(batchDir) && fs.statSync(batchDir).isDirectory();
  const files = exists ? fs.readdirSync(batchDir).filter((f) => f.endsWith(".html")) : [];
  const batchIssues = [];
  for (const f of files) {
    const full = path.join(batchDir, f);
    const html = fs.readFileSync(full, "utf8");
    const idMatch = f.match(/^(LAB-\d{3})/i);
    const id = idMatch ? idMatch[1].toUpperCase() : null;
    if (!id || !labIds.has(id)) batchIssues.push(`${f}: unknown LAB ID`);
    if (html.length < 300 || !/<!doctype\s+html/i.test(html)) batchIssues.push(`${f}: incomplete HTML`);
    if (/https?:\/\/(cdn\.|unpkg\.|fonts\.|cdnjs\.)/i.test(html)) batchIssues.push(`${f}: external CDN link`);
    if (/\beval\s*\(/.test(html)) batchIssues.push(`${f}: eval() disallowed`);
    if (!/kaa/i.test(html) || !/uz/i.test(html) || !/ru/i.test(html)) batchIssues.push(`${f}: missing kaa/uz/ru`);
    if (!/setLang|KAALabShared/i.test(html)) batchIssues.push(`${f}: missing setLang/KAALabShared hook`);
  }
  check("batch_preflight", exists && files.length > 0 && batchIssues.length === 0,
    `dir=${batchArg}, files=${files.length}, issues=${JSON.stringify(batchIssues)}`);
}

if (fails > 0) process.exit(1);
