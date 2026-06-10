import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { parseMatchInput } from "@/lib/validate";
import type { Match } from "@/lib/types";

type Ctx = { params: Promise<{ id: string }> };

function findMatch(id: number): Match | undefined {
  return getDb().prepare("SELECT * FROM matches WHERE id = ?").get(id) as Match | undefined;
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  const id = Number((await params).id);
  const match = Number.isInteger(id) ? findMatch(id) : undefined;
  if (!match) return NextResponse.json({ error: "Match not found" }, { status: 404 });
  return NextResponse.json(match);
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || !findMatch(id)) {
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
         opendota_match_id = ?
       WHERE id = ?`
    )
    .run(
      v.played_at, v.patch, v.my_hero_id, v.my_support_id, v.enemy_offlane_id, v.enemy_support_id,
      v.networth_at_10, v.lane_result, v.game_result,
      v.lane_notes, v.lane_improvements, v.game_analysis, v.game_improvements, v.game_went_well,
      v.opendota_match_id, id
    );
  return NextResponse.json(findMatch(id));
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const id = Number((await params).id);
  const info = Number.isInteger(id) ? getDb().prepare("DELETE FROM matches WHERE id = ?").run(id) : { changes: 0 };
  if (!info.changes) return NextResponse.json({ error: "Match not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
