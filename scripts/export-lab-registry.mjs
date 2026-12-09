#!/usr/bin/env node
/**
 * Deterministically exports the live 15-category / 150-lab KAALab catalog
 * from modules/kaa-lab/catalog-150.js into exports/LAB_REGISTRY.json
 * for Gemini Lab Factory and external tooling.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG_PATH = path.join(ROOT, "modules", "kaa-lab", "catalog-150.js");
const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const OUT_PATH = outIdx >= 0 && args[outIdx + 1]
  ? path.resolve(ROOT, args[outIdx + 1])
  : path.join(ROOT, "exports", "LAB_REGISTRY.json");

const code = fs.readFileSync(CATALOG_PATH, "utf8");
const sandbox = { window: {} };
vm.runInNewContext(code, sandbox, { filename: "catalog-150.js" });

const catalog = sandbox.window.KAALabCatalog150;
if (!catalog || !Array.isArray(catalog.CATEGORIES_15) || !Array.isArray(catalog.LABS_150)) {
  console.error("FAIL: Unable to read KAALabCatalog150 from catalog-150.js");
  process.exit(1);
}

const payload = {
  schema_version: "1.1",
  status: "EXPORTED",
  exported_at: new Date().toISOString().slice(0, 10),
  source: "modules/kaa-lab/catalog-150.js",
  expected_count: 150,
  exported_count: catalog.LABS_150.length,
  categories_count: catalog.CATEGORIES_15.length,
  categories: catalog.CATEGORIES_15.map((c) => ({
    id: c.id,
    order: c.order,
    folder: c.folder,
    kaa: c.kaa,
    uz: c.uz,
    ru: c.ru
  })),
  labs: catalog.LABS_150.map((l) => ({
    id: l.id,
    categoryId: l.categoryId,
    title: l.title,
    description: l.description,
    gradeLevels: l.gradeLevels,
    visualizationType: l.visualizationType,
    icon: l.icon,
    tags: l.tags,
    status: l.status,
    file: l.file,
    version: l.version
  }))
};

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + "\n", "utf8");
console.log(`PASS: Exported ${payload.exported_count} labs (${payload.categories_count} categories) -> ${path.relative(ROOT, OUT_PATH)}`);
