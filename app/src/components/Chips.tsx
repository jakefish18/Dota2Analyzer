"use client";

import { fmtNum } from "@/lib/format";
import type { GameResult, LaneResult } from "@/lib/types";

export function ResultChip({ result }: { result: GameResult }) {
  const win = result === "win";
  return <span className={"chip chip-result " + (win ? "chip-win" : "chip-loss")}>{win ? "WIN" : "LOSS"}</span>;
}

export function LaneChip({ lane }: { lane: LaneResult | null }) {
  if (!lane) return <span className="chip chip-lane chip-lane-none">lane —</span>;
  const cls = lane === "won" ? "chip-lane-won" : lane === "lost" ? "chip-lane-lost" : "chip-lane-even";
  return <span className={"chip chip-lane " + cls}>lane {lane}</span>;
}

export function NWBadge({ value }: { value: number | null | undefined }) {
  if (value == null) return null;
  return (
    <span className="nw-badge" title="Net worth at 10:00">
      <span className="nw-coin"></span>
      {fmtNum(value)}
    </span>
  );
}
