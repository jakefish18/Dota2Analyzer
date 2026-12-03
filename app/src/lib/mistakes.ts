import type { Mistake, Match } from "./types";

export function timeSeconds(value: string) {
  const [minutes, seconds] = value.split(":").map(Number);
  return minutes * 60 + seconds;
}

export function mistakeRanking(matches: Match[]) {
  const counts = new Map<string, { name: string; events: number; games: number }>();
  for (const match of matches) {
    const seen = new Set<string>();
    for (const mistake of match.mistakes) {
      const key = mistake.name.toLowerCase();
      const entry = counts.get(key) ?? { name: mistake.name, events: 0, games: 0 };
      entry.events++;
      if (!seen.has(key)) entry.games++;
      seen.add(key);
      counts.set(key, entry);
    }
  }
  return [...counts.values()].sort((a, b) => b.events - a.events || b.games - a.games || a.name.localeCompare(b.name));
}

export type MatchRow = Omit<Match, "mistakes"> & { mistakes: string };
export function decodeMatch(row: MatchRow): Match {
  return { ...row, mistakes: JSON.parse(row.mistakes) as Mistake[] };
}
