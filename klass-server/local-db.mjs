// The part of Cloudflare's D1 interface that worker.mjs uses, on top of SQLite built into Node.
// The same worker file therefore runs here and on Cloudflare.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export function openDatabase(file) {
  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(readFileSync(new URL("schema.sql", import.meta.url), "utf8"));
  const statement = (sql, values = []) => ({
    bind: (...next) => statement(sql, next),
    execute() {
      const prepared = db.prepare(sql);
      if (/^\s*SELECT\b|\bRETURNING\b/i.test(sql)) return { results: prepared.all(...values), meta: { changes: 0 } };
      return { results: [], meta: { changes: Number(prepared.run(...values).changes) } };
    },
    async all() { return this.execute(); },
    async run() { return this.execute(); },
    async first() { return this.execute().results[0] ?? null; }
  });
  return {
    prepare: sql => statement(sql),
    // One transaction, as on D1: either every statement works or none does.
    async batch(statements) {
      db.exec("BEGIN");
      try {
        const results = statements.map(item => item.execute());
        db.exec("COMMIT");
        return results;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    close: () => db.close()
  };
}
