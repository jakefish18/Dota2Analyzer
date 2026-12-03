export type LaneResult = "won" | "even" | "lost";
export type GameResult = "win" | "loss";

export interface Hero {
  id: number;
  name: string;
  slug: string;
}

export interface ImportedMatch {
  startTime: number;
  duration: number;
  radiantWin: boolean;
  players: { hero: number; slot: number }[];
}

export interface Mistake {
  time: string;
  name: string;
  note: string;
}

export interface Match {
  mistakes: Mistake[];
  id: number;
  played_at: string; // YYYY-MM-DD
  patch: string | null; // kept in schema for OpenDota hooks; not shown in the UI
  my_hero_id: number;
  my_support_id: number | null;
  enemy_offlane_id: number | null;
  enemy_support_id: number | null;
  networth_at_10: number | null;
  lane_result: LaneResult | null;
  game_result: GameResult;
  lane_notes: string;
  lane_improvements: string;
  game_analysis: string;
  game_improvements: string;
  game_went_well: string;
  opendota_match_id: number | null;
  created_at?: string;
}

export type MatchInput = Omit<Match, "id" | "created_at">;

export interface LhSession {
  id: number;
  done_at: string; // YYYY-MM-DD
  hero_id: number;
  last_hits: number;
  total: number;
  notes: string;
}

export type LhSessionInput = Omit<LhSession, "id">;
