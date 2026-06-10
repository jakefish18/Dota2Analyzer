import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { parseMatchInput } from "@/lib/validate";
import type { Match } from "@/lib/types";

const NOTE_FIELDS = ["lane_notes", "lane_improvements", "game_analysis", "game_improvements", "game_went_well"] as const;

// GET /api/matches?my_hero=&enemy=&result=&q=  (all filters optional, combined)
export function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const where: string[] = [];
  const args: (string | number)[] = [];

  const myHero = Number(p.get("my_hero"));
  if (Number.isInteger(myHero) && myHero > 0) {
    where.push("my_hero_id = ?");
    args.push(myHero);
  }
  const enemy = Number(p.get("enemy"));
  if (Number.isInteger(enemy) && enemy > 0) {
    where.push("(enemy_offlane_id = ? OR enemy_support_id = ?)");
    args.push(enemy, enemy);
  }
  const result = p.get("result");
  if (result === "win" || result === "loss") {
    where.push("game_result = ?");
    args.push(result);
  }
  const q = (p.get("q") || "").trim().toLowerCase();
  if (q) {
    where.push(`(${NOTE_FIELDS.map((f) => `lower(${f}) LIKE ?`).join(" OR ")})`);
    const like = `%${q}%`;
    NOTE_FIELDS.forEach(() => args.push(like));
  }

  const sql = `SELECT * FROM matches ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY played_at DESC, id DESC`;
  const matches = getDb().prepare(sql).all(...args) as Match[];
  return NextResponse.json(matches);
}

// POST /api/matches
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = parseMatchInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const v = parsed.value;
  const db = getDb();
  const info = db
    .prepare(
      `INSERT INTO matches (
         played_at, patch, my_hero_id, my_support_id, enemy_offlane_id, enemy_support_id,
         networth_at_10, lane_result, game_result,
         lane_notes, lane_improvements, game_analysis, game_improvements, game_went_well,
         opendota_match_id
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      v.played_at, v.patch, v.my_hero_id, v.my_support_id, v.enemy_offlane_id, v.enemy_support_id,
      v.networth_at_10, v.lane_result, v.game_result,
      v.lane_notes, v.lane_improvements, v.game_analysis, v.game_improvements, v.game_went_well,
      v.opendota_match_id
    );
  const created = db.prepare("SELECT * FROM matches WHERE id = ?").get(info.lastInsertRowid) as Match;
  return NextResponse.json(created, { status: 201 });
}
