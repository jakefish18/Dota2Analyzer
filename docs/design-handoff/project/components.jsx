// ============================================================
// Dota2Analyzer — shared UI components
// ============================================================

const { useState, useEffect, useRef, useMemo } = React;

// ---- date helpers -------------------------------------------------
const MONTHS_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function fmtDate(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS_EN[m - 1]} ${d}`;
}
function fmtDateFull(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS_EN[m - 1]} ${d}, ${y}`;
}
function todayISO() {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}
const fmtNum = (n) => (n == null || n === "" ? "—" : Number(n).toLocaleString("en-US"));

// ---- HeroPortrait -------------------------------------------------
// Valve portraits are 256x144 (16:9). size = height in px.
function HeroPortrait({ heroId, size = 36, dimmed = false, ring = null, title = null }) {
  const hero = heroById(heroId);
  const w = Math.round(size * (16 / 9));
  if (!hero) {
    return (
      <div
        className="hero-portrait hero-portrait-empty"
        style={{ width: w, height: size }}
        title="No hero"
      >
        <span>—</span>
      </div>
    );
  }
  return (
    <div
      className={"hero-portrait" + (dimmed ? " dimmed" : "")}
      style={{ width: w, height: size, boxShadow: ring ? `0 0 0 1.5px ${ring}` : undefined }}
      title={title || hero.name}
    >
      <img src={heroImg(heroId)} alt={hero.name} loading="lazy" draggable="false" />
    </div>
  );
}

// ---- Chips --------------------------------------------------------
function ResultChip({ result, style: styleOverride }) {
  const win = result === "win";
  return (
    <span className={"chip chip-result " + (win ? "chip-win" : "chip-loss")} style={styleOverride}>
      {win ? "WIN" : "LOSS"}
    </span>
  );
}

function LaneChip({ lane }) {
  if (!lane) return <span className="chip chip-lane chip-lane-none">lane —</span>;
  const cls = lane === "won" ? "chip-lane-won" : lane === "lost" ? "chip-lane-lost" : "chip-lane-even";
  return <span className={"chip chip-lane " + cls}>lane {lane}</span>;
}

function NWBadge({ value }) {
  if (value == null || value === "") return null;
  return (
    <span className="nw-badge" title="Net worth at 10:00">
      <span className="nw-coin"></span>
      {fmtNum(value)}
      <span className="nw-at">@10</span>
    </span>
  );
}

// ---- Segmented control -------------------------------------------
function Segmented({ options, value, onChange, size = "md" }) {
  return (
    <div className={"segmented segmented-" + size} role="radiogroup">
      {options.map((opt) => {
        const v = typeof opt === "string" ? opt : opt.value;
        const label = typeof opt === "string" ? opt : opt.label;
        const tone = typeof opt === "object" ? opt.tone : null;
        const active = value === v;
        return (
          <button
            key={v}
            type="button"
            className={
              "segmented-btn" + (active ? " active" : "") + (active && tone ? " tone-" + tone : "")
            }
            onClick={() => onChange(v)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

// ---- HeroPicker ---------------------------------------------------
// Searchable dropdown with portraits. recentIds float to the top.
function HeroPicker({ value, onChange, placeholder = "Search hero…", recentIds = [], allowClear = true, autoFocus = false }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hi, setHi] = useState(0);
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const hero = value ? heroById(value) : null;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = HEROES.slice();
    if (q) {
      list = list.filter((h) => h.name.toLowerCase().includes(q));
      list.sort((a, b) => {
        const ai = a.name.toLowerCase().indexOf(q);
        const bi = b.name.toLowerCase().indexOf(q);
        return ai - bi || a.name.localeCompare(b.name);
      });
    } else {
      const rank = (h) => {
        const ri = recentIds.indexOf(h.id);
        return ri === -1 ? 999 : ri;
      };
      list.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
    }
    return list;
  }, [query, recentIds]);

  useEffect(() => {
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => { setHi(0); }, [query, open]);

  useEffect(() => {
    if (!listRef.current) return;
    const el = listRef.current.children[hi];
    if (el) {
      const { offsetTop, offsetHeight } = el;
      const { scrollTop, clientHeight } = listRef.current;
      if (offsetTop < scrollTop) listRef.current.scrollTop = offsetTop;
      else if (offsetTop + offsetHeight > scrollTop + clientHeight)
        listRef.current.scrollTop = offsetTop + offsetHeight - clientHeight;
    }
  }, [hi]);

  const pick = (h) => {
    onChange(h ? h.id : null);
    setOpen(false);
    setQuery("");
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setHi((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (results[hi]) pick(results[hi]); }
    else if (e.key === "Escape") { setOpen(false); }
  };

  return (
    <div className="hero-picker" ref={rootRef}>
      {open ? (
        <div className="hero-picker-search">
          <input
            ref={inputRef}
            autoFocus
            value={query}
            placeholder={placeholder}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKey}
          />
        </div>
      ) : (
        <button type="button" className={"hero-picker-trigger" + (hero ? " has-value" : "")} onClick={() => setOpen(true)}>
          {hero ? (
            <span className="hero-picker-value">
              <HeroPortrait heroId={hero.id} size={24} />
              <span className="hero-picker-name">{hero.name}</span>
            </span>
          ) : (
            <span className="hero-picker-placeholder">{placeholder}</span>
          )}
          <span className="hero-picker-caret">▾</span>
        </button>
      )}
      {open && (
        <div className="hero-picker-pop">
          <div className="hero-picker-list" ref={listRef}>
            {results.length === 0 && <div className="hero-picker-none">No heroes found</div>}
            {results.map((h, i) => (
              <button
                key={h.id}
                type="button"
                className={"hero-picker-item" + (i === hi ? " hl" : "") + (h.id === value ? " selected" : "")}
                onMouseEnter={() => setHi(i)}
                onClick={() => pick(h)}
              >
                <HeroPortrait heroId={h.id} size={22} />
                <span>{h.name}</span>
                {!query && recentIds.includes(h.id) && <span className="hero-picker-recent">recent</span>}
              </button>
            ))}
          </div>
          {allowClear && value && (
            <button type="button" className="hero-picker-clear" onClick={() => pick(null)}>
              Clear selection
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ---- Misc form bits ----------------------------------------------
function Field({ label, hint, children, className = "" }) {
  return (
    <label className={"field " + className}>
      <span className="field-label">
        {label}
        {hint && <span className="field-hint">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

// share -> color on red→gold→green scale (LH trainer)
function shareColor(share) {
  // share in 0..1; red < .45, gold ~ .5, green > .55
  const clamped = Math.max(0.35, Math.min(0.65, share));
  const t = (clamped - 0.35) / 0.3; // 0..1
  const hue = 25 + t * 115; // 25 (red) → 140 (green)
  return `oklch(0.72 0.14 ${hue.toFixed(0)})`;
}

Object.assign(window, {
  fmtDate, fmtDateFull, todayISO, fmtNum,
  HeroPortrait, ResultChip, LaneChip, NWBadge,
  Segmented, HeroPicker, Field, shareColor
});
