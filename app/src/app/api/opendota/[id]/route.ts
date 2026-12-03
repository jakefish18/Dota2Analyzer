import { NextRequest, NextResponse } from "next/server";
import { sessionUser } from "@/lib/session";
import type { ImportedMatch } from "@/lib/types";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sessionUser(req)) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { id } = await params;
  if (!/^[1-9][0-9]*$/.test(id) || !Number.isSafeInteger(Number(id)))
    return NextResponse.json({ error: "Введите числовой Match ID" }, { status: 400 });

  try {
    const response = await fetch("https://api.opendota.com/api/matches/" + id, {
      signal: AbortSignal.timeout(15000), cache: "no-store",
    });
    if (!response.ok) {
      const error = response.status === 429 ? "Достигнут лимит OpenDota. Попробуйте позже." :
        response.status === 404 ? "OpenDota не нашла этот матч." : "OpenDota не смогла вернуть матч.";
      return NextResponse.json({ error }, { status: [404, 429].includes(response.status) ? response.status : 502 });
    }
    const data = await response.json();
    if (Number(data.match_id) !== Number(id) || !Number.isInteger(data.start_time) ||
        !Number.isInteger(data.duration) || typeof data.radiant_win !== "boolean" || !Array.isArray(data.players))
      throw new Error("Incomplete match");
    const players: ImportedMatch["players"] = [];
    for (const p of data.players) {
      if (p && Number.isInteger(p.player_slot) && Number.isInteger(p.hero_id) && p.hero_id > 0)
        players.push({ hero: p.hero_id, slot: p.player_slot });
    }
    if (!players.length) throw new Error("No players");
    return NextResponse.json({ startTime: data.start_time, radiantWin: data.radiant_win, duration: data.duration, players } satisfies ImportedMatch);
  } catch {
    return NextResponse.json({ error: "Данные матча недоступны. Повторите загрузку или заполните матч вручную." }, { status: 502 });
  }
}
