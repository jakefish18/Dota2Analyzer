// ============================================================
// Dota2Analyzer — New entry / Edit screen (post-game form)
// Optimized for <2 min entry: heroes row, quick facts, lane
// notes; game post-analysis collapsed by default.
// ============================================================

const EMPTY_MATCH = {
  played_at: null, patch: "",
  my_hero_id: null, my_support_id: null, enemy_offlane_id: null, enemy_support_id: null,
  networth_at_10: "", lane_result: null, game_result: null,
  lane_notes: "", lane_improvements: "",
  game_analysis: "", game_improvements: "", game_went_well: ""
};

function EntryScreen({ editMatch, lastPatch, recentMyHeroIds, onSave, onCancel }) {
  const { useState } = React;
  const isEdit = !!editMatch;
  const [form, setForm] = useState(() =>
    isEdit
      ? { ...editMatch }
      : { ...EMPTY_MATCH, played_at: todayISO(), patch: lastPatch || "" }
  );
  const hasGameNotes = !!(form.game_analysis || form.game_improvements || form.game_went_well);
  const [showGame, setShowGame] = useState(isEdit ? hasGameNotes : false);
  const [tried, setTried] = useState(false);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const valid = form.my_hero_id && form.game_result;

  const submit = (e) => {
    e.preventDefault();
    if (!valid) { setTried(true); return; }
    onSave({
      ...form,
      networth_at_10: form.networth_at_10 === "" ? null : Number(form.networth_at_10)
    });
  };

  return (
    <div className="screen screen-narrow" data-screen-label={isEdit ? "Edit match" : "New entry"}>
      <form className="entry-form" onSubmit={submit}>
        <div className="entry-head">
          <h2>{isEdit ? "Edit match" : "Post-game entry"}</h2>
          <p className="entry-sub">{isEdit ? "Editing analysis from " + fmtDateFull(form.played_at) : "Two minutes, while the lane is still fresh."}</p>
        </div>

        {/* Hero row */}
        <div className="panel">
          <div className="hero-slots">
            <Field label="My hero" hint="required" className={tried && !form.my_hero_id ? "field-error" : ""}>
              <HeroPicker value={form.my_hero_id} onChange={(v) => set("my_hero_id", v)} recentIds={recentMyHeroIds} placeholder="Search hero…" allowClear={false} />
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
                type="number" min="0" step="50" placeholder="4200"
                value={form.networth_at_10}
                onChange={(e) => set("networth_at_10", e.target.value)}
              />
            </Field>
            <Field label="Lane result">
              <Segmented
                value={form.lane_result}
                onChange={(v) => set("lane_result", v === form.lane_result ? null : v)}
                options={[
                  { value: "won", label: "Won", tone: "green" },
                  { value: "even", label: "Even" },
                  { value: "lost", label: "Lost", tone: "red" }
                ]}
              />
            </Field>
            <Field label="Game result" hint="required" className={tried && !form.game_result ? "field-error" : ""}>
              <Segmented
                value={form.game_result}
                onChange={(v) => set("game_result", v)}
                options={[
                  { value: "win", label: "Win", tone: "green" },
                  { value: "loss", label: "Loss", tone: "red" }
                ]}
              />
            </Field>
            <Field label="Date">
              <input className="input" type="date" value={form.played_at || ""} onChange={(e) => set("played_at", e.target.value)} />
            </Field>
            <Field label="Patch">
              <input className="input input-patch" type="text" placeholder="7.39" value={form.patch || ""} onChange={(e) => set("patch", e.target.value)} />
            </Field>
          </div>
        </div>

        {/* Notes */}
        <div className="entry-notes">
          <div className="panel">
            <div className="panel-title">Lane</div>
            <Field label="Примечания">
              <textarea className="input ta" rows="4" placeholder="Как прошёл лайн, ключевые моменты…" value={form.lane_notes} onChange={(e) => set("lane_notes", e.target.value)}></textarea>
            </Field>
            <Field label="Что можно было улучшить">
              <textarea className="input ta" rows="3" placeholder="Конкретные ошибки на лайне…" value={form.lane_improvements} onChange={(e) => set("lane_improvements", e.target.value)}></textarea>
            </Field>
          </div>

          <div className="panel">
            <div className="panel-title">Game</div>
            {!showGame ? (
              <button type="button" className="btn btn-expand" onClick={() => setShowGame(true)}>
                + Add game post-analysis
              </button>
            ) : (
              <React.Fragment>
                <Field label="Постанализ по игре">
                  <textarea className="input ta" rows="4" placeholder="Что определило исход игры…" value={form.game_analysis} onChange={(e) => set("game_analysis", e.target.value)}></textarea>
                </Field>
                <Field label="Что можно было улучшить">
                  <textarea className="input ta" rows="3" value={form.game_improvements} onChange={(e) => set("game_improvements", e.target.value)}></textarea>
                </Field>
                <Field label="Что получилось хорошо">
                  <textarea className="input ta" rows="3" value={form.game_went_well} onChange={(e) => set("game_went_well", e.target.value)}></textarea>
                </Field>
              </React.Fragment>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="entry-actions">
          {tried && !valid && <span className="form-error">Pick your hero and the game result.</span>}
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn btn-primary">{isEdit ? "Save changes" : "Save match"}</button>
        </div>
      </form>
    </div>
  );
}

Object.assign(window, { EntryScreen, EMPTY_MATCH });
