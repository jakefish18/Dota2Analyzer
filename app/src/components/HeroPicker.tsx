"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { HEROES, heroById } from "@/lib/heroes";
import type { Hero } from "@/lib/types";
import { HeroPortrait } from "./HeroPortrait";

// Searchable dropdown with portraits. recentIds float to the top.
export function HeroPicker({
  value,
  onChange,
  placeholder = "Search hero…",
  recentIds = [],
  allowClear = true,
}: {
  value: number | null;
  onChange: (id: number | null) => void;
  placeholder?: string;
  recentIds?: number[];
  allowClear?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hi, setHi] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hero = value ? heroById(value) : null;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = HEROES.slice();
    if (q) {
      const filtered = list.filter((h) => h.name.toLowerCase().includes(q));
      filtered.sort((a, b) => {
        const ai = a.name.toLowerCase().indexOf(q);
        const bi = b.name.toLowerCase().indexOf(q);
        return ai - bi || a.name.localeCompare(b.name);
      });
      return filtered;
    }
    const rank = (h: Hero) => {
      const ri = recentIds.indexOf(h.id);
      return ri === -1 ? 999 : ri;
    };
    list.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
    return list;
  }, [query, recentIds]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    setHi(0);
  }, [query, open]);

  useEffect(() => {
    if (!listRef.current) return;
    const el = listRef.current.children[hi] as HTMLElement | undefined;
    if (el) {
      const { offsetTop, offsetHeight } = el;
      const { scrollTop, clientHeight } = listRef.current;
      if (offsetTop < scrollTop) listRef.current.scrollTop = offsetTop;
      else if (offsetTop + offsetHeight > scrollTop + clientHeight)
        listRef.current.scrollTop = offsetTop + offsetHeight - clientHeight;
    }
  }, [hi]);

  const pick = (h: Hero | null) => {
    onChange(h ? h.id : null);
    setOpen(false);
    setQuery("");
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHi((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHi((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[hi]) pick(results[hi]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="hero-picker" ref={rootRef}>
      {open ? (
        <div className="hero-picker-search">
          <input
            autoFocus
            value={query}
            placeholder={placeholder}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKey}
          />
        </div>
      ) : (
        <button
          type="button"
          className={"hero-picker-trigger" + (hero ? " has-value" : "")}
          onClick={() => setOpen(true)}
        >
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
