// ============================================================
// Dota2Analyzer — Matches screen (home): filters, aggregates,
// accordion rows with lane/game notes
// ============================================================

function MatchesScreen({ matches, onEdit, onDelete, highlightId, tweaks }) {
  const { useState, useMemo } = React;
  const [filterMyHero, setFilterMyHero] = useState(null);
  const [filterEnemy, setFilterEnemy] = useState(null);
  const [filterResult, setFilterResult] = useState("all");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(highlightId || null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return matches.filter((m) => {
      if (filterMyHero && m.my_hero_id !== filterMyHero) return false;
      if (filterEnemy && m.enemy_offlane_id !== filterEnemy && m.enemy_support_id !== filterEnemy) return false;
      if (filterResult !== "all" && m.game_result !== filterResult) return false;
      if (q) {
        const hay = [
          m.lane_notes, m.lane_improvements, m.game_analysis,
          m.game_improvements, m.game_went_well, m.patch
        ].filter(Boolean).join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [matches, filterMyHero, filterEnemy, filterResult, search]);

  const agg = useMemo(() => {
    const games = filtered.length;
    const wins = filtered.filter((m) => m.game_result === "win").length;
    const nws = filtered.map((m) => m.networth_at_10).filter((v) => v != null && v !== "");
    return {
      games,
      winrate: games ? Math.round((wins / games) * 100) : null,
      avgNW: nws.length ? Math.round(nws.reduce((a, b) => a + b, 0) / nws.length) : null
    };
  }, [filtered]);

  const hasFilters = filterMyHero || filterEnemy || filterResult !== "all" || search.trim();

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
          <span className="agg-value" style={agg.winrate != null ? { color: agg.winrate >= 50 ? "var(--green)" : "var(--red)" } : undefined}>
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
          <Segmented
            size="sm"
            value={filterResult}
            onChange={setFilterResult}
            options={[
              { value: "all", label: "All" },
              { value: "win", label: "Win", tone: "green" },
              { value: "loss", label: "Loss", tone: "red" }
            ]}
          />
        </div>
        <div className="filter-item filter-search">
          <input
            className="search-input"
            type="search"
            placeholder="Search notes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Rows */}
      <div className="match-list">
        {filtered.length === 0 && (
          <div className="empty-state">No matches found. Adjust the filters or add a new analysis.</div>
        )}
        {filtered.map((m) => (
          <MatchRow
            key={m.id}
            match={m}
            expanded={expandedId === m.id}
            highlighted={highlightId === m.id}
            onToggle={() => setExpandedId(expandedId === m.id ? null : m.id)}
            onEdit={() => onEdit(m.id)}
            onDelete={() => onDelete(m.id)}
            tweaks={tweaks}
          />
        ))}
      </div>
    </div>
  );
}

function MatchRow({ match: m, expanded, highlighted, onToggle, onEdit, onDelete, tweaks }) {
  const { useState } = React;
  const [confirming, setConfirming] = useState(false);
  const loss = m.game_result === "loss";
  const dim = loss && tweaks.dimLossPortraits && !expanded;
  const compact = tweaks.density === "compact";
  const pSize = compact ? 30 : 36;

  return (
    <div className={"match-row-wrap" + (expanded ? " expanded" : "") + (highlighted ? " highlighted" : "")}>
      <button type="button" className={"match-row" + (compact ? " compact" : "")} onClick={onToggle}>
        {/* Heroes */}
        <div className="row-heroes">
          <div className="hero-pair">
            <HeroPortrait heroId={m.my_hero_id} size={pSize + 8} dimmed={dim} ring={loss ? "var(--red)" : "var(--green)"} />
            <HeroPortrait heroId={m.my_support_id} size={pSize} dimmed={dim} />
          </div>
          <span className="vs">vs</span>
          <div className="hero-pair">
            <HeroPortrait heroId={m.enemy_offlane_id} size={pSize} dimmed={dim} />
            <HeroPortrait heroId={m.enemy_support_id} size={pSize} dimmed={dim} />
          </div>
        </div>

        {/* Middle meta */}
        <div className="row-meta">
          <span className="meta-date">{fmtDate(m.played_at)}</span>
          {m.patch && <span className="meta-patch">{m.patch}</span>}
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
            <span className="detail-fulldate">{fmtDateFull(m.played_at)}{m.patch ? " · patch " + m.patch : ""}</span>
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

function NoteBlock({ label, text, good = false }) {
  if (!text || text.trim() === "" || text.trim() === "—") return null;
  return (
    <div className={"note-block" + (good ? " note-good" : "")}>
      <div className="note-label">{label}</div>
      <div className="note-text">{text}</div>
    </div>
  );
}

Object.assign(window, { MatchesScreen });
