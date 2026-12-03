import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { SCHEMA } from "./schema.mjs";

// Tables created before per-user scoping lack the user_id column; SQLite's
// CREATE TABLE IF NOT EXISTS won't add it, so patch them in place. Rows that
// predate accounts keep a NULL user_id and are simply invisible to everyone.
function migrate(db: Database.Database): void {
  const hasColumn = (table: string, column: string): boolean =>
    (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).some((c) => c.name === column);
  if (!hasColumn("matches", "mistakes")) {
    db.exec("ALTER TABLE matches ADD COLUMN mistakes TEXT NOT NULL DEFAULT '[]'");
  }
  for (const table of ["matches", "lh_sessions"]) {
    if (!hasColumn(table, "user_id")) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN user_id INTEGER REFERENCES users(id)`);
    }
  }
}

// Memoize on globalThis so Next.js dev-mode module reloads reuse one handle.
const g = globalThis as typeof globalThis & { __d2aDb?: Database.Database };

export function getDb(): Database.Database {
  if (g.__d2aDb) return g.__d2aDb;
  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const db = new Database(path.join(dataDir, "dota.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA);
  migrate(db);
  g.__d2aDb = db;
  return db;
}
