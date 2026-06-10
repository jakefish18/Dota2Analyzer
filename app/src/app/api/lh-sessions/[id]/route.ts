import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { sessionUser } from "@/lib/session";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const user = sessionUser(req);
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const id = Number((await params).id);
  const info = Number.isInteger(id)
    ? getDb().prepare("DELETE FROM lh_sessions WHERE id = ? AND user_id = ?").run(id, user.id)
    : { changes: 0 };
  if (!info.changes) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
