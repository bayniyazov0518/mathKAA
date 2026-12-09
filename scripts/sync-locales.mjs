#!/usr/bin/env node
/**
 * Deterministically regenerates locales/{kaa,uz,ru}.json from translations.js
 * without needing a browser runtime.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TRANS_PATH = path.join(ROOT, "translations.js");

const src = fs.readFileSync(TRANS_PATH, "utf8");
const sandbox = { window: {} };
vm.runInNewContext(src, sandbox, { filename: "translations.js" });

const translations = sandbox.window.TRANSLATIONS;
if (!translations) {
  console.error("FAIL: window.TRANSLATIONS not found in translations.js");
  process.exit(1);
}

for (const lang of ["kaa", "uz", "ru"]) {
  if (!translations[lang]) {
    console.error(`FAIL: Missing language "${lang}" in translations.js`);
    process.exit(1);
  }
  const dest = path.join(ROOT, "locales", `${lang}.json`);
  fs.writeFileSync(dest, JSON.stringify(translations[lang], null, 2) + "\n", "utf8");
}

console.log("PASS: Synced locales/kaa.json, locales/uz.json, locales/ru.json from translations.js");
