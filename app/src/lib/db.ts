import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { SCHEMA } from "./schema.mjs";

// Memoize on globalThis so Next.js dev-mode module reloads reuse one handle.
const g = globalThis as typeof globalThis & { __d2aDb?: Database.Database };

export function getDb(): Database.Database {
  if (g.__d2aDb) return g.__d2aDb;
  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const db = new Database(path.join(dataDir, "dota.db"));
  db.pragma("journal_mode = WAL");
  db.exec(SCHEMA);
  g.__d2aDb = db;
  return db;
}
