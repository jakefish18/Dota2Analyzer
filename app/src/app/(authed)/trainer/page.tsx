"use client";

import { useEffect, useMemo, useState } from "react";
import { Field } from "@/components/Field";
import { HeroPicker } from "@/components/HeroPicker";
import { HeroPortrait } from "@/components/HeroPortrait";
import { heroById } from "@/lib/heroes";
import { fmtDate, shareColor, todayISO } from "@/lib/format";
import type { LhSession, LhSessionInput } from "@/lib/types";

// Sessions are kept sorted the same way the API returns them: done_at DESC, id DESC.
const bySessionOrder = (a: LhSession, b: LhSession) =>
  b.done_at.localeCompare(a.done_at) || b.id - a.id;

export default function TrainerPage() {
  const [sessions, setSessions] = useState<LhSession[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/lh-sessions")
      .then((res) => {
        if (!res.ok) throw new Error("load failed");
        return res.json() as Promise<LhSession[]>;
      })
      .then((list) => {
        if (cancelled) return;
        setSessions(list);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load sessions.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const addSession = async (input: LhSessionInput): Promise<boolean> => {
    try {
      const res = await fetch("/api/lh-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error("save failed");
      const created = (await res.json()) as LhSession;
      setSessions((prev) => [...(prev ?? []), created].sort(bySessionOrder));
      setError(null);
      return true;
    } catch {
      setError("Could not save the session.");
      return false;
    }
  };

  const deleteSession = async (id: number) => {
    try {
      const res = await fetch(`/api/lh-sessions/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("delete failed");
      setSessions((prev) => (prev ? prev.filter((s) => s.id !== id) : prev));
      setError(null);
    } catch {
      setError("Could not delete the session.");
    }
  };

  return <TrainerScreen sessions={sessions} error={error} onAdd={addSession} onDelete={deleteSession} />;
}

function TrainerScreen({
  sessions,
  error,
  onAdd,
  onDelete,
}: {
  sessions: LhSession[] | null;
  error: string | null;
  onAdd: (input: LhSessionInput) => Promise<boolean>;
  onDelete: (id: number) => void;
}) {
  const [heroId, setHeroId] = useState<number | null>(null);
  const [lastHits, setLastHits] = useState("");
  const [total, setTotal] = useState("");
  const [date, setDate] = useState(todayISO());
  const [notes, setNotes] = useState("");
  const [tried, setTried] = useState(false);

  const share =
    lastHits !== "" && total !== "" && Number(total) > 0
      ? Number(lastHits) / Number(total)
      : null;

  const valid =
    heroId != null &&
    lastHits !== "" &&
    total !== "" &&
    Number(lastHits) >= 0 &&
    Number(total) >= 1 &&
    Number(lastHits) <= Number(total);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!valid || heroId == null) {
      setTried(true);
      return;
    }
    void onAdd({
      done_at: date,
      hero_id: heroId,
      last_hits: Number(lastHits),
      total: Number(total),
      notes: notes.trim(),
    }).then((ok) => {
      if (ok) {
        setLastHits("");
        setTotal("");
        setNotes("");
        setTried(false);
      }
    });
  };

  return (
    <div className="screen" data-screen-label="Trainer">
      <div className="trainer-grid">
        {/* Entry form */}
        <form className="panel trainer-form" onSubmit={submit}>
          <div className="panel-title">Log a session</div>
          <Field label="Hero" className={tried && !heroId ? "field-error" : ""}>
            <HeroPicker value={heroId} onChange={setHeroId} placeholder="Search hero…" allowClear={false} />
          </Field>
          <div className="trainer-nums">
            <Field label="Добито" className={tried && lastHits === "" ? "field-error" : ""}>
              <input
                className="input input-num"
                type="number"
                min="0"
                placeholder="72"
                value={lastHits}
                onChange={(e) => setLastHits(e.target.value)}
              />
            </Field>
            <Field label="Всего" className={tried && total === "" ? "field-error" : ""}>
              <input
                className="input input-num"
                type="number"
                min="1"
                placeholder="105"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
              />
            </Field>
            <div className="share-preview">
              <span className="field-label">Share</span>
              <span className="share-value" style={share != null ? { color: shareColor(share) } : undefined}>
                {share != null ? Math.round(share * 100) + "%" : "—"}
              </span>
            </div>
          </div>
          <Field label="Date">
            <input className="input input-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Notes" hint="optional">
            <input
              className="input"
              type="text"
              placeholder="Без квеллинга, фокус на денаях…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
          {tried && !valid && (
            <span className="form-error">Pick a hero and enter valid numbers (добито ≤ всего).</span>
          )}
          <button type="submit" className="btn btn-primary">Add session</button>
        </form>

        {/* Chart */}
        <div className="panel trainer-chart-panel">
          <div className="panel-title">Share over time</div>
          {sessions !== null && <ShareChart sessions={sessions} />}
        </div>
      </div>

      {/* Table */}
      <div className="panel trainer-table-panel">
        <div className="panel-title">Sessions</div>
        {error && <div className="empty-state">{error}</div>}
        {sessions !== null && (
          <table className="lh-table">
            <thead>
              <tr>
                <th>Date</th><th>Hero</th>
                <th className="num">Добито</th><th className="num">Всего</th><th className="num">Share</th>
                <th>Notes</th><th></th>
              </tr>
            </thead>
            <tbody>
              {sessions.length === 0 && (
                <tr><td colSpan={7} className="empty-state">No sessions yet.</td></tr>
              )}
              {sessions.map((s) => {
                const sh = s.last_hits / s.total;
                const hero = heroById(s.hero_id);
                return (
                  <tr key={s.id}>
                    <td className="lh-date">{fmtDate(s.done_at)}</td>
                    <td>
                      <span className="lh-hero">
                        <HeroPortrait heroId={s.hero_id} size={22} />
                        <span>{hero ? hero.name : "—"}</span>
                      </span>
                    </td>
                    <td className="num">{s.last_hits}</td>
                    <td className="num">{s.total}</td>
                    <td className="num">
                      <span className="lh-share" style={{ color: shareColor(sh) }}>{Math.round(sh * 100)}%</span>
                    </td>
                    <td className="lh-notes">{s.notes || ""}</td>
                    <td className="lh-del">
                      <button type="button" className="btn-x" title="Delete session" onClick={() => onDelete(s.id)}>✕</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ---- SVG line chart: share over time, one line per hero ----------
const CHART_COLORS = ["#c9a45c", "#5b8dd9", "#5da336", "#b46ad4", "#c23c2a", "#4db6ac"];

type HoverPoint = { heroId: number; i: number; x: number; y: number; label: string };

function ShareChart({ sessions }: { sessions: LhSession[] }) {
  const [hover, setHover] = useState<HoverPoint | null>(null);

  const data = useMemo(() => {
    const sorted = sessions.slice().sort((a, b) => a.done_at.localeCompare(b.done_at));
    const byHero = new Map<number, LhSession[]>();
    sorted.forEach((s) => {
      const arr = byHero.get(s.hero_id);
      if (arr) arr.push(s);
      else byHero.set(s.hero_id, [s]);
    });
    const dates = sorted.map((s) => s.done_at);
    return { byHero, minDate: dates[0], maxDate: dates[dates.length - 1] };
  }, [sessions]);

  if (sessions.length < 2) {
    return <div className="empty-state">Log a couple of sessions to see the trend.</div>;
  }

  const W = 560, H = 240, PAD_L = 44, PAD_R = 16, PAD_T = 14, PAD_B = 28;
  const dayMs = 86400000;
  const t0 = new Date(data.minDate).getTime();
  const t1 = Math.max(new Date(data.maxDate).getTime(), t0 + dayMs);
  const xOf = (iso: string) => PAD_L + ((new Date(iso).getTime() - t0) / (t1 - t0)) * (W - PAD_L - PAD_R);
  const MIN_Y = 0.35, MAX_Y = 0.9;
  const yOf = (share: number) => {
    const c = Math.max(MIN_Y, Math.min(MAX_Y, share));
    return PAD_T + (1 - (c - MIN_Y) / (MAX_Y - MIN_Y)) * (H - PAD_T - PAD_B);
  };

  const gridLines = [0.4, 0.5, 0.6, 0.7, 0.8];
  const heroIds = [...data.byHero.keys()];

  return (
    <div className="share-chart">
      <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" onMouseLeave={() => setHover(null)}>
        {gridLines.map((g) => (
          <g key={g}>
            <line x1={PAD_L} x2={W - PAD_R} y1={yOf(g)} y2={yOf(g)} className="chart-grid" />
            <text x={PAD_L - 8} y={yOf(g) + 3.5} className="chart-tick" textAnchor="end">{Math.round(g * 100)}%</text>
          </g>
        ))}
        {/* 50% reference */}
        <line x1={PAD_L} x2={W - PAD_R} y1={yOf(0.5)} y2={yOf(0.5)} className="chart-grid chart-grid-mid" />

        {heroIds.map((hid, hi) => {
          const pts = data.byHero.get(hid) ?? [];
          const color = CHART_COLORS[hi % CHART_COLORS.length];
          const path = pts
            .map((s, i) => `${i === 0 ? "M" : "L"}${xOf(s.done_at).toFixed(1)},${yOf(s.last_hits / s.total).toFixed(1)}`)
            .join(" ");
          return (
            <g key={hid}>
              <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              {pts.map((s, i) => {
                const x = xOf(s.done_at), y = yOf(s.last_hits / s.total);
                const sh = s.last_hits / s.total;
                const hero = heroById(hid);
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={hover && hover.heroId === hid && hover.i === i ? 5 : 3.5}
                    fill="var(--bg)"
                    stroke={color}
                    strokeWidth="2"
                    onMouseEnter={() =>
                      setHover({
                        heroId: hid,
                        i,
                        x,
                        y,
                        label: `${hero ? hero.name : "—"} · ${fmtDate(s.done_at)} · ${Math.round(sh * 100)}% (${s.last_hits}/${s.total})`,
                      })
                    }
                  />
                );
              })}
            </g>
          );
        })}

        {/* x labels: first + last date */}
        <text x={PAD_L} y={H - 8} className="chart-tick">{fmtDate(data.minDate)}</text>
        <text x={W - PAD_R} y={H - 8} className="chart-tick" textAnchor="end">{fmtDate(data.maxDate)}</text>
      </svg>
      <div className="chart-hover-label">{hover ? hover.label : "\u00A0"}</div>
      <div className="chart-legend">
        {heroIds.map((hid, hi) => {
          const hero = heroById(hid);
          return (
            <span key={hid} className="legend-item">
              <span className="legend-dot" style={{ background: CHART_COLORS[hi % CHART_COLORS.length] }}></span>
              {hero ? hero.name : "—"}
            </span>
          );
        })}
      </div>
    </div>
  );
}
