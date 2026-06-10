import { randomBytes } from "crypto";
import type { NextRequest } from "next/server";
import { getDb } from "./db";

export const SESSION_COOKIE = "d2a_session";
// A year — this is a local personal tool; re-login friction buys nothing.
export const SESSION_MAX_AGE = 60 * 60 * 24 * 365;

export interface SessionUser {
  id: number;
  username: string;
}

export function createSession(userId: number): string {
  const token = randomBytes(32).toString("hex");
  getDb().prepare("INSERT INTO auth_sessions (token, user_id) VALUES (?, ?)").run(token, userId);
  return token;
}

export function deleteSession(token: string): void {
  getDb().prepare("DELETE FROM auth_sessions WHERE token = ?").run(token);
}

// The signed-in user for this request, or null. Data routes 401 on null.
export function sessionUser(req: NextRequest): SessionUser | null {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = getDb()
    .prepare("SELECT u.id, u.username FROM auth_sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?")
    .get(token) as SessionUser | undefined;
  return row ?? null;
}
