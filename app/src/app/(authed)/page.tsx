"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LaneChip, NWBadge, ResultChip } from "@/components/Chips";
import { HeroPicker } from "@/components/HeroPicker";
import { HeroPortrait } from "@/components/HeroPortrait";
import { Segmented } from "@/components/Segmented";
import { mistakeRanking } from "@/lib/mistakes";
import { fmtDate, fmtDateFull, fmtNum } from "@/lib/format";
import type { GameResult, Match } from "@/lib/types";

type ResultFilter = "all" | GameResult;

function parseHeroParam(raw: string | null): number | null {
  const v = Number(raw);
  return Number.isInteger(v) && v > 0 ? v : null;
}

function NoteBlock({ label, text, good = false }: { label: string; text: string; good?: boolean }) {
  if (!text || text.trim() === "" || text.trim() === "—") return null;
  return (
    <div className={"note-block" + (good ? " note-good" : "")}>
      <div className="note-label">{label}</div>
      <div className="note-text">{text}</div>
    </div>
  );
}

function MatchRow({
  match: m,
  expanded,
  highlighted,
  onToggle,
  onEdit,
  onDelete,
}: {
  match: Match;
  expanded: boolean;
  highlighted: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className={"match-row-wrap" + (expanded ? " expanded" : "") + (highlighted ? " highlighted" : "")}>
      <button type="button" className="match-row" onClick={onToggle}>
        {/* Heroes */}
        <div className="row-heroes">
          <div className="hero-pair">
            <HeroPortrait heroId={m.my_hero_id} size={44} />
            <HeroPortrait heroId={m.my_support_id} size={36} />
          </div>
          <span className="vs">vs</span>
          <div className="hero-pair">
            <HeroPortrait heroId={m.enemy_offlane_id} size={36} />
            <HeroPortrait heroId={m.enemy_support_id} size={36} />
          </div>
        </div>

        {/* Middle meta */}
        <div className="row-meta">
          <span className="meta-date">{fmtDate(m.played_at)}</span>
          <NWBadge value={m.networth_at_10} />
          <LaneChip lane={m.lane_result} />
        </div>

        {/* Result */}
        <div className="row-result">
          <ResultChip result={m.game_result} />
          <span className={"row-caret" + (expanded ? " open" : "")}>▾</span>
        </div>
      </button>

      {expanded && (
        <div className="match-detail">
          {m.opendota_match_id && <a href={"https://www.opendota.com/matches/" + m.opendota_match_id} target="_blank" rel="noreferrer">Match #{m.opendota_match_id} ↗</a>}
          {m.mistakes.length > 0 && <section>
            <div className="detail-col-title">Таймлайн ошибок</div>
            <ol className="mistake-timeline">{m.mistakes.map((item, index) => <li key={index}>
              <time>{item.time}</time><div><strong>{item.name}</strong>{item.note && <div>{item.note}</div>}</div>
            </li>)}</ol>
          </section>}
          <div className="detail-cols">
            <div className="detail-col">
              <div className="detail-col-title">Lane</div>
              <NoteBlock label="Примечания" text={m.lane_notes} />
              <NoteBlock label="Что можно было улучшить" text={m.lane_improvements} />
            </div>
            <div className="detail-col">
              <div className="detail-col-title">Game</div>
              <NoteBlock label="Постанализ по игре" text={m.game_analysis} />
              <NoteBlock label="Что можно было улучшить" text={m.game_improvements} />
              <NoteBlock label="Что получилось хорошо" text={m.game_went_well} good />
            </div>
          </div>
          <div className="detail-actions">
            <span className="detail-fulldate">{fmtDateFull(m.played_at)}</span>
            <div className="detail-btns">
              <button type="button" className="btn btn-ghost" onClick={onEdit}>Edit</button>
              {confirming ? (
                <span className="confirm-group">
                  <span className="confirm-label">Delete?</span>
                  <button type="button" className="btn btn-danger" onClick={onDelete}>Yes</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)}>No</button>
                </span>
              ) : (
                <button type="button" className="btn btn-ghost btn-ghost-danger" onClick={() => setConfirming(true)}>Delete</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MatchesScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const highlightId = parseHeroParam(searchParams.get("highlight"));

  const [matches, setMatches] = useState<Match[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  const [filterMyHero, setFilterMyHero] = useState<number | null>(() => parseHeroParam(searchParams.get("my_hero")));
  const [filterEnemy, setFilterEnemy] = useState<number | null>(() => parseHeroParam(searchParams.get("enemy")));
  const [filterResult, setFilterResult] = useState<ResultFilter>(() => {
    const v = searchParams.get("result");
    return v === "win" || v === "loss" ? v : "all";
  });
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [expandedId, setExpandedId] = useState<number | null>(highlightId);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/matches")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load matches");
        return res.json() as Promise<Match[]>;
      })
      .then((data) => {
        if (!cancelled) setMatches(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep filters in the URL (shareable views). Omit params at their defaults.
  const skipFirstSync = useRef(true);
  useEffect(() => {
    if (skipFirstSync.current) {
      skipFirstSync.current = false;
      return;
    }
    const qs = new URLSearchParams();
    if (filterMyHero != null) qs.set("my_hero", String(filterMyHero));
    if (filterEnemy != null) qs.set("enemy", String(filterEnemy));
    if (filterResult !== "all") qs.set("result", filterResult);
    if (search) qs.set("q", search);
    if (highlightId != null) qs.set("highlight", String(highlightId));
    const str = qs.toString();
    router.replace(str ? `/?${str}` : "/", { scroll: false });
  }, [filterMyHero, filterEnemy, filterResult, search, highlightId, router]);

  const filtered = useMemo(() => {
    if (!matches) return [];
    const q = search.trim().toLowerCase();
    return matches.filter((m) => {
      if (filterMyHero != null && m.my_hero_id !== filterMyHero) return false;
      if (filterEnemy != null && m.enemy_offlane_id !== filterEnemy && m.enemy_support_id !== filterEnemy) return false;
      if (filterResult !== "all" && m.game_result !== filterResult) return false;
      if (q) {
        const hay = [
          m.lane_notes, m.lane_improvements, m.game_analysis,
          m.game_improvements, m.game_went_well, m.opendota_match_id,
          ...m.mistakes.flatMap(item => [item.name, item.note]),
        ].filter(Boolean).join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [matches, filterMyHero, filterEnemy, filterResult, search]);

  const agg = useMemo(() => {
    const games = filtered.length;
    const wins = filtered.filter((m) => m.game_result === "win").length;
    const nws = filtered.map((m) => m.networth_at_10).filter((v): v is number => v != null);
    return {
      games,
      winrate: games ? Math.round((wins / games) * 100) : null,
      avgNW: nws.length ? Math.round(nws.reduce((a, b) => a + b, 0) / nws.length) : null,
    };
  }, [filtered]);

  const ranking = useMemo(() => mistakeRanking(filtered), [filtered]);

  const hasFilters = filterMyHero != null || filterEnemy != null || filterResult !== "all" || search.trim() !== "";

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/matches/${id}`, { method: "DELETE" });
      if (!res.ok) return;
      setMatches((prev) => (prev ? prev.filter((m) => m.id !== id) : prev));
    } catch {
      // Network failure: keep the row; the user can retry.
    }
  };

  return (
    <div className="screen" data-screen-label="Matches">
      {/* Aggregates */}
      <div className="agg-bar">
        <div className="agg-stat">
          <span className="agg-value">{agg.games}</span>
          <span className="agg-label">{hasFilters ? "games (filtered)" : "games"}</span>
        </div>
        <div className="agg-divider"></div>
        <div className="agg-stat">
          <span
            className="agg-value"
            style={agg.winrate != null ? { color: agg.winrate >= 50 ? "var(--green)" : "var(--red)" } : undefined}
          >
            {agg.winrate != null ? agg.winrate + "%" : "—"}
          </span>
          <span className="agg-label">winrate</span>
        </div>
        <div className="agg-divider"></div>
        <div className="agg-stat">
          <span className="agg-value agg-gold">{agg.avgNW != null ? fmtNum(agg.avgNW) : "—"}</span>
          <span className="agg-label">avg NW@10</span>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="filter-item filter-hero">
          <span className="filter-label">My hero</span>
          <HeroPicker value={filterMyHero} onChange={setFilterMyHero} placeholder="Any" />
        </div>
        <div className="filter-item filter-hero">
          <span className="filter-label">Enemy</span>
          <HeroPicker value={filterEnemy} onChange={setFilterEnemy} placeholder="Any" />
        </div>
        <div className="filter-item">
          <span className="filter-label">Result</span>
          <Segmented<ResultFilter>
            size="sm"
            value={filterResult}
            onChange={setFilterResult}
            options={[
              { value: "all", label: "All" },
              { value: "win", label: "Win", tone: "green" },
              { value: "loss", label: "Loss", tone: "red" },
            ]}
          />
        </div>
        <div className="filter-item filter-search">
          <input
            className="search-input"
            type="search"
            placeholder="Заметка, ошибка или Match ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {ranking.length > 0 && <section className="panel mistake-ranking">
        <div className="panel-title">Частые ошибки{hasFilters && " · по фильтрам"}</div>
        <table><thead><tr><th>Ошибка</th><th>Эпизоды</th><th>Матчи</th></tr></thead>
          <tbody>{ranking.map(item => <tr key={item.name}>
            <td>{item.name}</td><td>{item.events}</td><td>{item.games}</td>
          </tr>)}</tbody>
        </table>
      </section>}

      {/* Rows */}
      <div className="match-list">
        {loadError && (
          <div className="empty-state">Failed to load matches. Check that the server is running and refresh the page.</div>
        )}
        {!loadError && matches != null && filtered.length === 0 && (
          <div className="empty-state">No matches found. Adjust the filters or add a new analysis.</div>
        )}
        {filtered.map((m) => (
          <MatchRow
            key={m.id}
            match={m}
            expanded={expandedId === m.id}
            highlighted={highlightId === m.id}
            onToggle={() => setExpandedId(expandedId === m.id ? null : m.id)}
            onEdit={() => router.push(`/edit/${m.id}`)}
            onDelete={() => handleDelete(m.id)}
          />
        ))}
      </div>
    </div>
  );
}

export default function MatchesPage() {
  return (
    <Suspense fallback={null}>
      <MatchesScreen />
    </Suspense>
  );
}
