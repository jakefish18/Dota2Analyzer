import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { sessionUser } from "@/lib/session";
import { parseMatchInput } from "@/lib/validate";
import type { Match } from "@/lib/types";

import { decodeMatch, type MatchRow } from "@/lib/mistakes";

type Ctx = { params: Promise<{ id: string }> };

// Scoped lookup: another user's match id behaves exactly like a missing one.
function findMatch(id: number, userId: number): Match | undefined {
  const row = getDb().prepare("SELECT * FROM matches WHERE id = ? AND user_id = ?").get(id, userId) as MatchRow | undefined;
  return row && decodeMatch(row);
}

export async function GET(req: NextRequest, { params }: Ctx) {
  const user = sessionUser(req);
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const id = Number((await params).id);
  const match = Number.isInteger(id) ? findMatch(id, user.id) : undefined;
  if (!match) return NextResponse.json({ error: "Match not found" }, { status: 404 });
  return NextResponse.json(match);
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const user = sessionUser(req);
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || !findMatch(id, user.id)) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = parseMatchInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const v = parsed.value;
  getDb()
    .prepare(
      `UPDATE matches SET
         played_at = ?, patch = ?, my_hero_id = ?, my_support_id = ?, enemy_offlane_id = ?, enemy_support_id = ?,
         networth_at_10 = ?, lane_result = ?, game_result = ?,
         lane_notes = ?, lane_improvements = ?, game_analysis = ?, game_improvements = ?, game_went_well = ?,
         mistakes = COALESCE(?, mistakes), opendota_match_id = ?
       WHERE id = ? AND user_id = ?`
    )
    .run(
      v.played_at, v.patch, v.my_hero_id, v.my_support_id, v.enemy_offlane_id, v.enemy_support_id,
      v.networth_at_10, v.lane_result, v.game_result,
      v.lane_notes, v.lane_improvements, v.game_analysis, v.game_improvements, v.game_went_well,
      body && typeof body === "object" && "mistakes" in body ? JSON.stringify(v.mistakes) : null,
      v.opendota_match_id, id, user.id
    );
  return NextResponse.json(findMatch(id, user.id));
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const user = sessionUser(req);
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const id = Number((await params).id);
  const info = Number.isInteger(id)
    ? getDb().prepare("DELETE FROM matches WHERE id = ? AND user_id = ?").run(id, user.id)
    : { changes: 0 };
  if (!info.changes) return NextResponse.json({ error: "Match not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
