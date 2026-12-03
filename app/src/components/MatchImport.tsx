import { useState } from "react";
import { Field } from "./Field";
import { heroById } from "@/lib/heroes";
import type { GameResult, ImportedMatch } from "@/lib/types";

export function MatchImport({ id, onId, onPlayer }: {
  id: string;
  onId: (value: string) => void;
  onPlayer: (hero: number, result: GameResult, date: string) => void;
}) {
  const [match, setMatch] = useState<ImportedMatch | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [slot, setSlot] = useState("");
  async function load() {
    setBusy(true);
    setError("");
    setMatch(null);
    setSlot("");
    try {
      const res = await fetch("/api/opendota/" + encodeURIComponent(id));
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMatch(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить матч");
    } finally { setBusy(false); }
  }
  return <section className="panel">
    <div className="review-controls">
      <Field label="Match ID"><input className="input" value={id} disabled={busy} inputMode="numeric"
        pattern="[1-9][0-9]{0,15}" placeholder="ID из клиента Dota 2"
        onChange={e => { onId(e.target.value.trim()); setMatch(null); setError(""); }} /></Field>
      <button type="button" className="btn btn-ghost" disabled={busy || !/^[1-9][0-9]{0,15}$/.test(id)}
        onClick={load}>{busy ? "Загрузка…" : "Загрузить из OpenDota"}</button>
    </div>
    {error && <p role="alert" className="form-error">{error}</p>}
    {match && <Field label="За кого ты играл?" hint={Math.floor(match.duration / 60) + " мин"}>
      <select className="input" value={slot} onChange={e => {
        const player = match.players.find(p => String(p.slot) === e.target.value);
        if (!player) return;
        setSlot(e.target.value);
        const date = new Date(match.startTime * 1000);
        const iso = [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
        onPlayer(player.hero, (player.slot < 128) === match.radiantWin ? "win" : "loss", iso);
      }}>
        <option value="" disabled>Выбери героя для заполнения матча</option>
        {match.players.map(p => <option key={p.slot} value={p.slot} disabled={!heroById(p.hero)}>
          {p.slot < 128 ? "Radiant" : "Dire"} · {heroById(p.hero)?.name ?? "Hero #" + p.hero}
        </option>)}
      </select>
    </Field>}
  </section>;
}
