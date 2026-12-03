// Dump the DB to JSON for backup/versioning:  npm run export
// Writes data/export-YYYY-MM-DD.json
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dbPath = path.join(appDir, "data", "dota.db");
if (!fs.existsSync(dbPath)) {
  console.error("No database at data/dota.db — nothing to export.");
  process.exit(1);
}

const db = new Database(dbPath, { readonly: true });
const dump = {
  exported_at: new Date().toISOString(),
  matches: db.prepare("SELECT * FROM matches ORDER BY id").all().map(row => ({ ...row, mistakes: JSON.parse(row.mistakes ?? "[]") })),
  lh_sessions: db.prepare("SELECT * FROM lh_sessions ORDER BY id").all(),
};
db.close();

const stamp = dump.exported_at.slice(0, 10);
const outPath = path.join(appDir, "data", `export-${stamp}.json`);
fs.writeFileSync(outPath, JSON.stringify(dump, null, 2));
console.log(`Exported ${dump.matches.length} matches and ${dump.lh_sessions.length} LH sessions to ${outPath}`);
