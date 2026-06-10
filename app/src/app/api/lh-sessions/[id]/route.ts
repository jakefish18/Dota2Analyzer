import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const id = Number((await params).id);
  const info = Number.isInteger(id)
    ? getDb().prepare("DELETE FROM lh_sessions WHERE id = ?").run(id)
    : { changes: 0 };
  if (!info.changes) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
