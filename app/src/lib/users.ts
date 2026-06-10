import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { getDb } from "./db";

// scrypt with a per-user random salt; stored as scrypt:<salt-hex>:<hash-hex>.
// Node's built-in scrypt keeps the app dependency-free.
const KEYLEN = 64;

function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEYLEN);
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split(":");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  // A corrupted hash must fail closed — a zero-length buffer would make
  // timingSafeEqual(empty, empty) vacuously true.
  if (expected.length !== KEYLEN) return false;
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), KEYLEN);
  return timingSafeEqual(actual, expected);
}

export function hasUsers(): boolean {
  const row = getDb().prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
  return row.n > 0;
}

export type RegisterResult =
  | { ok: true; id: number; username: string }
  | { ok: false; status: number; error: string };

export function registerUser(usernameRaw: unknown, passwordRaw: unknown): RegisterResult {
  const username = typeof usernameRaw === "string" ? usernameRaw.trim() : "";
  const password = typeof passwordRaw === "string" ? passwordRaw : "";
  if (!username || username.length > 32) {
    return { ok: false, status: 400, error: "Username must be 1–32 characters." };
  }
  if (password.length < 4) {
    return { ok: false, status: 400, error: "Password must be at least 4 characters." };
  }
  if (password.length > 200) {
    return { ok: false, status: 400, error: "Password must be at most 200 characters." };
  }
  let id: number;
  try {
    const info = getDb()
      .prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)")
      .run(username, hashPassword(password));
    id = Number(info.lastInsertRowid);
  } catch (e) {
    if ((e as { code?: string }).code === "SQLITE_CONSTRAINT_UNIQUE") {
      return { ok: false, status: 409, error: "That username is already taken." };
    }
    throw e;
  }
  return { ok: true, id, username };
}

export function verifyUser(usernameRaw: unknown, passwordRaw: unknown): { id: number; username: string } | null {
  const username = typeof usernameRaw === "string" ? usernameRaw.trim() : "";
  const password = typeof passwordRaw === "string" ? passwordRaw : "";
  if (!username || !password) return null;
  const row = getDb()
    .prepare("SELECT id, username, password_hash FROM users WHERE username = ?")
    .get(username) as { id: number; username: string; password_hash: string } | undefined;
  if (!row || !verifyPassword(password, row.password_hash)) return null;
  return { id: row.id, username: row.username }; // canonical casing as registered
}
