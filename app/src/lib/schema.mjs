// Single source of truth for the SQLite schema — imported by the Next.js app
// (src/lib/db.ts) and the plain-node scripts (scripts/*.mjs).
// Existing databases are brought up to date by the migrations in db.ts.
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS auth_sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS matches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  played_at TEXT NOT NULL,
  patch TEXT,
  my_hero_id INTEGER NOT NULL,
  my_support_id INTEGER,
  enemy_offlane_id INTEGER,
  enemy_support_id INTEGER,
  networth_at_10 INTEGER,
  lane_result TEXT CHECK (lane_result IN ('won', 'even', 'lost')),
  game_result TEXT NOT NULL CHECK (game_result IN ('win', 'loss')),
  lane_notes TEXT NOT NULL DEFAULT '',
  lane_improvements TEXT NOT NULL DEFAULT '',
  game_analysis TEXT NOT NULL DEFAULT '',
  game_improvements TEXT NOT NULL DEFAULT '',
  game_went_well TEXT NOT NULL DEFAULT '',
  opendota_match_id INTEGER,
  mistakes TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS lh_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  done_at TEXT NOT NULL,
  hero_id INTEGER NOT NULL,
  last_hits INTEGER NOT NULL,
  total INTEGER NOT NULL,
  notes TEXT NOT NULL DEFAULT ''
);
`;
