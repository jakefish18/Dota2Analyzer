// ============================================================
// Dota2Analyzer — app shell: nav, state, routing, tweaks
// ============================================================

const { useState: useStateApp, useEffect: useEffectApp, useMemo: useMemoApp } = React;

const LS_KEY = "d2a-proto-state-v1";

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "density": "comfortable",
  "dimLossPortraits": true,
  "gold": "#c9a45c",
  "chipStyle": "soft"
}/*EDITMODE-END*/;

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s.matches) && Array.isArray(s.sessions)) return s;
    }
  } catch (e) { /* ignore */ }
  return { matches: SEED_MATCHES, sessions: SEED_LH_SESSIONS };
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [state, setState] = useStateApp(loadState);
  const [route, setRoute] = useStateApp({ page: "matches", editId: null, highlightId: null });

  useEffectApp(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }, [state]);

  const { matches, sessions } = state;

  const sortedMatches = useMemoApp(
    () => matches.slice().sort((a, b) => b.played_at.localeCompare(a.played_at) || b.id - a.id),
    [matches]
  );
  const sortedSessions = useMemoApp(
    () => sessions.slice().sort((a, b) => b.done_at.localeCompare(a.done_at) || b.id - a.id),
    [sessions]
  );

  const recentMyHeroIds = useMemoApp(() => {
    const seen = [];
    sortedMatches.forEach((m) => { if (m.my_hero_id && !seen.includes(m.my_hero_id)) seen.push(m.my_hero_id); });
    return seen.slice(0, 6);
  }, [sortedMatches]);

  const lastPatch = sortedMatches.length ? sortedMatches[0].patch : "";

  // ---- actions ----
  const saveMatch = (form) => {
    if (route.editId != null) {
      setState((s) => ({ ...s, matches: s.matches.map((m) => (m.id === route.editId ? { ...m, ...form, id: m.id } : m)) }));
      setRoute({ page: "matches", editId: null, highlightId: route.editId });
    } else {
      const id = Math.max(0, ...matches.map((m) => m.id)) + 1;
      setState((s) => ({ ...s, matches: [...s.matches, { ...form, id }] }));
      setRoute({ page: "matches", editId: null, highlightId: id });
    }
  };
  const deleteMatch = (id) => {
    setState((s) => ({ ...s, matches: s.matches.filter((m) => m.id !== id) }));
  };
  const addSession = (form) => {
    const id = Math.max(0, ...sessions.map((s) => s.id)) + 1;
    setState((s) => ({ ...s, sessions: [...s.sessions, { ...form, id }] }));
  };
  const deleteSession = (id) => {
    setState((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== id) }));
  };

  const editMatch = route.editId != null ? matches.find((m) => m.id === route.editId) : null;

  const nav = (page) => setRoute({ page, editId: null, highlightId: null });

  return (
    <div className="app" style={{ "--gold": t.gold }} data-chip-style={t.chipStyle}>
      {/* Top bar */}
      <header className="topbar">
        <div className="topbar-inner">
          <button type="button" className="brand" onClick={() => nav("matches")}>
            <span className="brand-mark"></span>
            <span className="brand-name">Dota2Analyzer</span>
          </button>
          <nav className="nav">
            <button type="button" className={"nav-link" + (route.page === "matches" ? " active" : "")} onClick={() => nav("matches")}>Matches</button>
            <button type="button" className={"nav-link" + (route.page === "trainer" ? " active" : "")} onClick={() => nav("trainer")}>LH Trainer</button>
          </nav>
          <button type="button" className="btn btn-primary btn-new" onClick={() => nav("new")}>+ New analysis</button>
        </div>
      </header>

      <main className="main">
        {route.page === "matches" && (
          <MatchesScreen
            key={route.highlightId || "list"}
            matches={sortedMatches}
            highlightId={route.highlightId}
            onEdit={(id) => setRoute({ page: "new", editId: id, highlightId: null })}
            onDelete={deleteMatch}
            tweaks={t}
          />
        )}
        {route.page === "new" && (
          <EntryScreen
            editMatch={editMatch}
            lastPatch={lastPatch}
            recentMyHeroIds={recentMyHeroIds}
            onSave={saveMatch}
            onCancel={() => nav("matches")}
          />
        )}
        {route.page === "trainer" && (
          <TrainerScreen sessions={sortedSessions} onAdd={addSession} onDelete={deleteSession} />
        )}
      </main>

      <TweaksPanel>
        <TweakSection label="List" />
        <TweakRadio label="Density" value={t.density} options={["comfortable", "compact"]} onChange={(v) => setTweak("density", v)} />
        <TweakToggle label="Dim portraits on loss" value={t.dimLossPortraits} onChange={(v) => setTweak("dimLossPortraits", v)} />
        <TweakSection label="Theme" />
        <TweakColor label="Gold accent" value={t.gold} options={["#c9a45c", "#d9b13e", "#b58a3a", "#a8a29a"]} onChange={(v) => setTweak("gold", v)} />
        <TweakRadio label="Chips" value={t.chipStyle} options={["soft", "filled"]} onChange={(v) => setTweak("chipStyle", v)} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
