import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { sessionUser } from "@/lib/session";
import { parseLhSessionInput } from "@/lib/validate";
import type { LhSession } from "@/lib/types";

export function GET(req: NextRequest) {
  const user = sessionUser(req);
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const sessions = getDb()
    .prepare("SELECT * FROM lh_sessions WHERE user_id = ? ORDER BY done_at DESC, id DESC")
    .all(user.id) as LhSession[];
  return NextResponse.json(sessions);
}

export async function POST(req: NextRequest) {
  const user = sessionUser(req);
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = parseLhSessionInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const v = parsed.value;
  const db = getDb();
  const info = db
    .prepare("INSERT INTO lh_sessions (user_id, done_at, hero_id, last_hits, total, notes) VALUES (?, ?, ?, ?, ?, ?)")
    .run(user.id, v.done_at, v.hero_id, v.last_hits, v.total, v.notes);
  const created = db.prepare("SELECT * FROM lh_sessions WHERE id = ?").get(info.lastInsertRowid) as LhSession;
  return NextResponse.json(created, { status: 201 });
}
