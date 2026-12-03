"use client";

import { useEffect, useState } from "react";
import { MatchImport } from "./MatchImport";
import { MistakeEditor } from "./MistakeEditor";
import { mistakeRanking } from "@/lib/mistakes";
import { Field } from "@/components/Field";
import { HeroPicker } from "@/components/HeroPicker";
import { Segmented } from "@/components/Segmented";
import { fmtDateFull, todayISO } from "@/lib/format";
import type { GameResult, LaneResult, Match, MatchInput } from "@/lib/types";

// Local form state: NW is kept as a string ("" allowed), game_result may be
// null until the user picks one. Converted to MatchInput on submit.
interface FormState {
  played_at: string;
  my_hero_id: number | null;
  my_support_id: number | null;
  enemy_offlane_id: number | null;
  enemy_support_id: number | null;
  networth_at_10: string;
  lane_result: LaneResult | null;
  game_result: GameResult | null;
  lane_notes: string;
  lane_improvements: string;
  game_analysis: string;
  game_improvements: string;
  game_went_well: string;
}

const EMPTY_MATCH: FormState = {
  played_at: "",
  my_hero_id: null,
  my_support_id: null,
  enemy_offlane_id: null,
  enemy_support_id: null,
  networth_at_10: "",
  lane_result: null,
  game_result: null,
  lane_notes: "",
  lane_improvements: "",
  game_analysis: "",
  game_improvements: "",
  game_went_well: "",
};

// The player's last 6 distinct carries, newest first — floats them to the top
// of the My hero picker on both the new and edit screens.
export function useEntryHistory() {
  const [ids, setIds] = useState<number[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  useEffect(() => {
    let alive = true;
    fetch("/api/matches")
      .then((res) => (res.ok ? (res.json() as Promise<Match[]>) : Promise.resolve<Match[]>([])))
      .then((matches) => {
        if (!alive) return;
        const next: number[] = [];
        for (const m of matches) {
          if (!next.includes(m.my_hero_id)) next.push(m.my_hero_id);
          if (next.length >= 6) break;
        }
        setIds(next);
        setSuggestions(mistakeRanking(matches).map(item => item.name));
      })
      .catch(() => {
        // Recent heroes are a convenience only — the form works without them.
      });
    return () => {
      alive = false;
    };
  }, []);
  return { recentMyHeroIds: ids, suggestions };
}

export function EntryForm({
  editMatch = null,
  recentMyHeroIds = [],
  suggestions = [],
  onSave,
  onCancel,
  saveError = null,
}: {
  editMatch?: Match | null;
  recentMyHeroIds?: number[];
  suggestions?: string[];
  onSave: (input: MatchInput) => void | Promise<void>;
  onCancel: () => void;
  saveError?: string | null;
}) {
  const isEdit = !!editMatch;
  const [form, setForm] = useState<FormState>(() =>
    editMatch
      ? {
          played_at: editMatch.played_at,
          my_hero_id: editMatch.my_hero_id,
          my_support_id: editMatch.my_support_id,
          enemy_offlane_id: editMatch.enemy_offlane_id,
          enemy_support_id: editMatch.enemy_support_id,
          networth_at_10: editMatch.networth_at_10 == null ? "" : String(editMatch.networth_at_10),
          lane_result: editMatch.lane_result,
          game_result: editMatch.game_result,
          lane_notes: editMatch.lane_notes,
          lane_improvements: editMatch.lane_improvements,
          game_analysis: editMatch.game_analysis,
          game_improvements: editMatch.game_improvements,
          game_went_well: editMatch.game_went_well,
        }
      : { ...EMPTY_MATCH, played_at: todayISO() }
  );
  const [matchId, setMatchId] = useState(String(editMatch?.opendota_match_id ?? ""));
  const [mistakes, setMistakes] = useState(editMatch?.mistakes ?? []);
  const [showGame, setShowGame] = useState<boolean>(
    editMatch
      ? !!(editMatch.game_analysis || editMatch.game_improvements || editMatch.game_went_well)
      : false
  );
  const [tried, setTried] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const valid = !!(form.my_hero_id && form.game_result && form.played_at);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.my_hero_id || !form.game_result || !form.played_at) {
      setTried(true);
      return;
    }
    void onSave({
      played_at: form.played_at,
      patch: editMatch ? editMatch.patch : null,
      my_hero_id: form.my_hero_id,
      my_support_id: form.my_support_id,
      enemy_offlane_id: form.enemy_offlane_id,
      enemy_support_id: form.enemy_support_id,
      networth_at_10: form.networth_at_10 === "" ? null : Number(form.networth_at_10),
      lane_result: form.lane_result,
      game_result: form.game_result,
      lane_notes: form.lane_notes,
      lane_improvements: form.lane_improvements,
      game_analysis: form.game_analysis,
      game_improvements: form.game_improvements,
      game_went_well: form.game_went_well,
      mistakes,
      opendota_match_id: matchId ? Number(matchId) : null,
    });
  };

  return (
    <div className="screen screen-narrow" data-screen-label={isEdit ? "Edit match" : "New entry"}>
      <form className="entry-form" onSubmit={submit}>
        <div className="entry-head">
          <h2>{isEdit ? "Edit match" : "Post-game entry"}</h2>
          {isEdit && <p className="entry-sub">{"Editing analysis from " + fmtDateFull(form.played_at)}</p>}
        </div>

        <MatchImport id={matchId} onId={setMatchId} onPlayer={(hero, result, date) =>
          setForm(f => ({ ...f, my_hero_id: hero, game_result: result, played_at: date }))} />

        {/* Hero row */}
        <div className="panel">
          <div className="hero-slots">
            <Field label="My hero" hint="required" className={tried && !form.my_hero_id ? "field-error" : ""}>
              <HeroPicker
                value={form.my_hero_id}
                onChange={(v) => set("my_hero_id", v)}
                recentIds={recentMyHeroIds}
                placeholder="Search hero…"
                allowClear={false}
              />
            </Field>
            <Field label="My support">
              <HeroPicker value={form.my_support_id} onChange={(v) => set("my_support_id", v)} placeholder="Search hero…" />
            </Field>
            <div className="hero-slots-vs">vs</div>
            <Field label="Enemy offlane">
              <HeroPicker value={form.enemy_offlane_id} onChange={(v) => set("enemy_offlane_id", v)} placeholder="Search hero…" />
            </Field>
            <Field label="Enemy support">
              <HeroPicker value={form.enemy_support_id} onChange={(v) => set("enemy_support_id", v)} placeholder="Search hero…" />
            </Field>
          </div>
        </div>

        {/* Quick facts */}
        <div className="panel">
          <div className="quick-facts">
            <Field label="NW @ 10:00">
              <input
                className="input input-num"
                type="number"
                min={0}
                step={50}
                placeholder="4200"
                value={form.networth_at_10}
                onChange={(e) => set("networth_at_10", e.target.value)}
              />
            </Field>
            <Field label="Lane result">
              <Segmented<LaneResult>
                value={form.lane_result}
                onChange={(v) => set("lane_result", v === form.lane_result ? null : v)}
                options={[
                  { value: "won", label: "Won", tone: "green" },
                  { value: "even", label: "Even" },
                  { value: "lost", label: "Lost", tone: "red" },
                ]}
              />
            </Field>
            <Field label="Game result" hint="required" className={tried && !form.game_result ? "field-error" : ""}>
              <Segmented<GameResult>
                value={form.game_result}
                onChange={(v) => set("game_result", v)}
                options={[
                  { value: "win", label: "Win", tone: "green" },
                  { value: "loss", label: "Loss", tone: "red" },
                ]}
              />
            </Field>
            <Field label="Date" className={tried && !form.played_at ? "field-error" : ""}>
              <input
                className="input input-date"
                type="date"
                value={form.played_at || ""}
                onChange={(e) => set("played_at", e.target.value)}
              />
            </Field>
          </div>
        </div>

        <MistakeEditor rows={mistakes} onChange={setMistakes} suggestions={suggestions} />

        {/* Notes */}
        <div className="entry-notes">
          <div className="panel">
            <div className="panel-title">Lane</div>
            <Field label="Примечания">
              <textarea
                className="input ta"
                rows={4}
                placeholder="Как прошёл лайн, ключевые моменты…"
                value={form.lane_notes}
                onChange={(e) => set("lane_notes", e.target.value)}
              ></textarea>
            </Field>
            <Field label="Что можно было улучшить">
              <textarea
                className="input ta"
                rows={3}
                placeholder="Конкретные ошибки на лайне…"
                value={form.lane_improvements}
                onChange={(e) => set("lane_improvements", e.target.value)}
              ></textarea>
            </Field>
          </div>

          <div className="panel">
            <div className="panel-title">Game</div>
            {!showGame ? (
              <button type="button" className="btn btn-expand" onClick={() => setShowGame(true)}>
                + Add game post-analysis
              </button>
            ) : (
              <>
                <Field label="Постанализ по игре">
                  <textarea
                    className="input ta"
                    rows={4}
                    placeholder="Что определило исход игры…"
                    value={form.game_analysis}
                    onChange={(e) => set("game_analysis", e.target.value)}
                  ></textarea>
                </Field>
                <Field label="Что можно было улучшить">
                  <textarea
                    className="input ta"
                    rows={3}
                    value={form.game_improvements}
                    onChange={(e) => set("game_improvements", e.target.value)}
                  ></textarea>
                </Field>
                <Field label="Что получилось хорошо">
                  <textarea
                    className="input ta"
                    rows={3}
                    value={form.game_went_well}
                    onChange={(e) => set("game_went_well", e.target.value)}
                  ></textarea>
                </Field>
              </>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="entry-actions">
          {tried && !valid ? (
            <span className="form-error">
              {!form.my_hero_id || !form.game_result
                ? "Pick your hero and the game result."
                : "Set the match date."}
            </span>
          ) : saveError ? (
            <span className="form-error">{saveError}</span>
          ) : null}
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {isEdit ? "Save changes" : "Save match"}
          </button>
        </div>
      </form>
    </div>
  );
}
