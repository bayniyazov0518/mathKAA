// Keep portable HTML packages usable when distributed as a single file.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = readFileSync(join(root, "core/storage.js"), "utf8").trim();
const marker = /<script data-mathkaa-storage>[\s\S]*?<\/script>/;
const block = "<script data-mathkaa-storage>\n" + source + "\n</script>";
let count = 0;
for (const dir of ["labs", "modules/kaa-sinaw/games", "modules/kaa-qural"]) {
  for (const name of readdirSync(join(root, dir), { recursive: true })) {
    if (!name.endsWith(".html")) continue;
    const path = join(root, dir, name);
    const html = readFileSync(path, "utf8");
    if (!marker.test(html)) continue;
    count++;
    if (html.match(marker)[0].replaceAll("\r\n", "\n") === block.replaceAll("\r\n", "\n")) continue;
    if (process.argv.includes("--check")) throw Error("Stale storage adapter in " + path);
    writeFileSync(path, html.replace(marker, () => block));
  }
}
console.log("Verified storage adapter in " + count + " standalone HTML files");
