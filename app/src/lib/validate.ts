import { timeSeconds } from "./mistakes";
import type { Mistake } from "./types";
import { heroById } from "./heroes";
import type { LhSessionInput, MatchInput } from "./types";

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function asRecord(body: unknown): Record<string, unknown> | null {
  return typeof body === "object" && body !== null ? (body as Record<string, unknown>) : null;
}

function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}

function optionalHero(v: unknown, label: string): Result<number | null> {
  if (v == null || v === "") return { ok: true, value: null };
  const id = Number(v);
  if (!Number.isInteger(id) || !heroById(id)) return { ok: false, error: `${label}: unknown hero` };
  return { ok: true, value: id };
}

export function parseMatchInput(body: unknown): Result<MatchInput> {
  const b = asRecord(body);
  if (!b) return { ok: false, error: "Body must be a JSON object" };

  const played_at = str(b.played_at);
  if (!ISO_DATE.test(played_at)) return { ok: false, error: "played_at must be YYYY-MM-DD" };

  const myHero = Number(b.my_hero_id);
  if (!Number.isInteger(myHero) || !heroById(myHero)) return { ok: false, error: "my_hero_id is required and must be a known hero" };

  const slots = {
    my_support_id: optionalHero(b.my_support_id, "my_support_id"),
    enemy_offlane_id: optionalHero(b.enemy_offlane_id, "enemy_offlane_id"),
    enemy_support_id: optionalHero(b.enemy_support_id, "enemy_support_id"),
  };
  for (const r of Object.values(slots)) if (!r.ok) return r;

  let networth: number | null = null;
  if (b.networth_at_10 != null && b.networth_at_10 !== "") {
    networth = Number(b.networth_at_10);
    if (!Number.isInteger(networth) || networth < 0) return { ok: false, error: "networth_at_10 must be a non-negative integer" };
  }

  const lane_result = b.lane_result == null || b.lane_result === "" ? null : b.lane_result;
  if (lane_result !== null && lane_result !== "won" && lane_result !== "even" && lane_result !== "lost")
    return { ok: false, error: "lane_result must be won | even | lost" };

  const game_result = b.game_result;
  if (game_result !== "win" && game_result !== "loss") return { ok: false, error: "game_result must be win | loss" };

  const mistakes: Mistake[] = [];
  if (b.mistakes !== undefined) {
    if (!Array.isArray(b.mistakes)) return { ok: false, error: "Некорректный таймлайн" };
    for (const item of b.mistakes) {
      const row = asRecord(item);
      const time = str(row?.time).trim();
      const name = str(row?.name).trim().replace(/\s+/g, " ");
      const note = str(row?.note).trim();
      if (!/^\d{1,3}:[0-5]\d$/.test(time) || !name || name.length > 100 || note.length > 2000)
        return { ok: false, error: "Укажите таймкод ММ:СС и название каждой ошибки" };
      mistakes.push({ time, name, note });
    }
    mistakes.sort((a, b) => timeSeconds(a.time) - timeSeconds(b.time));
  }

  let opendota: number | null = null;
  if (b.opendota_match_id != null && b.opendota_match_id !== "") {
    opendota = Number(b.opendota_match_id);
    if (!Number.isSafeInteger(opendota) || opendota <= 0) return { ok: false, error: "opendota_match_id must be a positive integer" };
  }

  return {
    ok: true,
    value: {
      played_at,
      patch: str(b.patch) || null,
      my_hero_id: myHero,
      my_support_id: (slots.my_support_id as { ok: true; value: number | null }).value,
      enemy_offlane_id: (slots.enemy_offlane_id as { ok: true; value: number | null }).value,
      enemy_support_id: (slots.enemy_support_id as { ok: true; value: number | null }).value,
      networth_at_10: networth,
      lane_result,
      game_result,
      lane_notes: str(b.lane_notes),
      lane_improvements: str(b.lane_improvements),
      game_analysis: str(b.game_analysis),
      game_improvements: str(b.game_improvements),
      game_went_well: str(b.game_went_well),
      mistakes,
      opendota_match_id: opendota,
    },
  };
}

export function parseLhSessionInput(body: unknown): Result<LhSessionInput> {
  const b = asRecord(body);
  if (!b) return { ok: false, error: "Body must be a JSON object" };

  const done_at = str(b.done_at);
  if (!ISO_DATE.test(done_at)) return { ok: false, error: "done_at must be YYYY-MM-DD" };

  const hero_id = Number(b.hero_id);
  if (!Number.isInteger(hero_id) || !heroById(hero_id)) return { ok: false, error: "hero_id is required and must be a known hero" };

  const last_hits = Number(b.last_hits);
  const total = Number(b.total);
  if (!Number.isInteger(last_hits) || last_hits < 0) return { ok: false, error: "last_hits must be a non-negative integer" };
  if (!Number.isInteger(total) || total < 1) return { ok: false, error: "total must be a positive integer" };
  if (last_hits > total) return { ok: false, error: "last_hits cannot exceed total" };

  return { ok: true, value: { done_at, hero_id, last_hits, total, notes: str(b.notes) } };
}
