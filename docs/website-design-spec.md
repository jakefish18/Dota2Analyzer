# Dota2Analyzer Web App — Design Specification (v1)

**Status:** draft for review · **Date:** 2026-06-10 · **Author:** Claude + Tiana

## 1. Purpose

A local web app replacing the Дота.xlsx spreadsheet for post-game match analysis. Core jobs:

1. **Post-game entry** — quickly record a match analysis right after a game (lane matchup focus).
2. **Review** — browse past analyses compactly and readably, far better than Excel rows.
3. **Last-hit trainer log** — track LH trainer sessions and progress.

**Non-goals for v1:** AI-driven mistake analysis (planned v2 idea — schema keeps an optional OpenDota `match_id` to enable it later), multi-user accounts, hosting/deployment, pre-game lookup tooling (browsing + filters cover it informally).

## 2. Tech stack & architecture

| Layer | Choice | Rationale |
|---|---|---|
| Framework | **Next.js 14+ (App Router)** | Single process (`npm run dev`), API routes + UI in one project |
| Database | **SQLite via better-sqlite3** | Zero-config local file `data/dota.db`, synchronous, easy backups |
| Styling | **Tailwind CSS** | Fast iteration on the dark theme |
| Hero data | Static `heroes.json` (OpenDota dump) bundled in repo | No runtime API dependency |
| Hero icons | Valve CDN: `https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/<name>.png` | Official portraits, no scraping |

Single-user, runs at `http://localhost:3000`. DB file is gitignored; an `npm run export` script dumps the DB to JSON for backup/versioning.

## 3. Data model

```sql
-- Static reference, seeded from heroes.json
heroes(id INTEGER PK, name TEXT, localized_name TEXT, icon_slug TEXT)

matches(
  id INTEGER PK AUTOINCREMENT,
  played_at DATE NOT NULL,            -- defaults to today in the form
  patch TEXT,                          -- e.g. '7.39', optional
  my_hero_id INT NOT NULL REFERENCES heroes,
  my_support_id INT REFERENCES heroes,
  enemy_offlane_id INT REFERENCES heroes,
  enemy_support_id INT REFERENCES heroes,
  networth_at_10 INTEGER,              -- e.g. 4200
  lane_result TEXT CHECK(IN 'won','even','lost'),  -- NEW vs Excel: explicit lane outcome
  game_result TEXT NOT NULL CHECK(IN 'win','loss'),
  lane_notes TEXT,                     -- "Примечания"
  lane_improvements TEXT,              -- "Что можно было улучшить (лайн)"
  game_analysis TEXT,                  -- "Постанализ по игре"
  game_improvements TEXT,              -- "Что можно было улучшить (игра)"
  game_went_well TEXT,                 -- "Что получилось хорошо (игра)"
  opendota_match_id INTEGER,           -- optional, future AI analysis hook
  created_at DATETIME DEFAULT now
)

lh_sessions(
  id INTEGER PK AUTOINCREMENT,
  done_at DATE NOT NULL,
  hero_id INT NOT NULL REFERENCES heroes,
  last_hits INT NOT NULL,              -- "Добито"
  total INT NOT NULL,                  -- "Всего"
  -- share computed: last_hits / total
  notes TEXT
)
```

All four hero slots use the same searchable hero picker; only `my_hero` is required (e.g. solo-lane games or unknown enemy sup).

## 4. Pages & UX

### 4.1 `/` — Matches (review)

The home screen. Reverse-chronological list of **match rows**, each compact (~72px):

- Left: 4 hero portraits grouped as `[my carry + my sup] vs [enemy off + enemy sup]`, my hero slightly larger.
- Middle: date · patch · NW@10 badge · lane result chip (green/gray/red).
- Right: game result chip — **WIN** (green) / **LOSS** (red).
- Click row → expands inline (accordion) showing all note fields in two columns: *Lane* (notes, improvements) and *Game* (analysis, improvements, went well). No separate detail page in v1.

Top bar filters: hero picker (my hero), hero picker (any enemy), result toggle (all/win/loss), free-text search over notes. Filters combine; URL-encoded so views are shareable/bookmarkable.

Header shows quick aggregates for current filter: games, winrate, avg NW@10.

### 4.2 `/new` — Post-game entry

One screen, optimized for <2 minutes of typing after a game:

1. Row of 4 hero pickers (searchable dropdown with portraits; remembers your recent carries first).
2. NW@10 (number), lane result (3-way toggle), game result (2-way toggle), date (default today), patch (default = last used).
3. Five textareas in the same order as the Excel columns. Lane fields on the left, game fields on the right; game fields collapsed by default behind "Add game post-analysis" (you fill them only sometimes).
4. Save → redirect to `/` with the new row highlighted.

Edit and delete available from an expanded row (`/edit/:id` reuses the same form).

### 4.3 `/trainer` — Last-hit trainer

- Entry form: hero, last hits, total, date. Share auto-computed.
- Table of sessions, newest first, share shown as % with color scale (red <45% → green >55%).
- Line chart of share over time, one line per hero (recharts).

## 5. Visual design

Dark Dota-flavored dashboard:

- Background `#0e1015`, panels `#171a21`, borders `#2a2e39`.
- Accent red `#c23c2a` (Dire/loss), accent green `#5da336` (Radiant/win), gold `#c9a45c` for NW and highlights.
- Font: Inter; numbers tabular.
- Hero portraits are the main visual anchor — full-color rectangles (59×33 native ratio), grayscale-dimmed on loss rows.
- Result chips and lane-result chips are the only saturated UI elements; everything else stays muted so notes are easy to read.

## 6. API routes (Next.js route handlers)

```
GET/POST        /api/matches        list (with filter query params) / create
GET/PUT/DELETE  /api/matches/:id
GET/POST        /api/lh-sessions
DELETE          /api/lh-sessions/:id
GET             /api/heroes         static list for pickers
```

## 7. One-time Excel import

`npm run import -- path/to/Дота.xlsx` seeds the DB (idempotent; skips if matches table non-empty). Maps the 14 matches + 4 LH sessions. Slang → canonical hero mapping:

| Slang | Hero | | Slang | Hero |
|---|---|---|---|---|
| ПЛ | Phantom Lancer | | Лега | Legion Commander |
| Войд | Faceless Void | | Огр | Ogre Magi |
| Дровка | Drow Ranger | | Дум | Doom |
| Джагер | Juggernaut | | Пугна | Pugna |
| Фантомка | Phantom Assassin | | Акс | Axe |
| ВД | Witch Doctor | | Венга | Vengeful Spirit |
| Абаддон | Abaddon | | Худвинк | Hoodwink |
| Клок | Clockwerk | | ДК | Dragon Knight |
| Лион | Lion | | Врка | Vengeful Spirit (?) |
| Зомби / Андаинг | Undying | | Марс | Mars |
| Дизраптор | Disruptor | | Шаман | Shadow Shaman |
| Некр | Necrophos | | Снайпер | Sniper |
| Грим | Grimstroke | | Бейн | Bane |
| Лич | Lich | | Пудж | Pudge |
| Джакиро | Jakiro | | Урса | Ursa |
| Квопа | Queen of Pain | | ДП | Death Prophet |
| Ринг | Ringmaster | | Магнус | Magnus |
| | | | Течис | Techies |
| | | | **ДБ** | **? — needs Tiana** |

> ⚠️ Open mappings: **ДБ** (rows 5, 10 — enemy offlaner; context: "дб и пудж постоянно без маны", "прокаст дб") and confirm **Врка** = Vengeful Spirit. Imported `played_at` will be unknown — importer assigns a placeholder date (file's last-modified) and marks `patch` empty; editable afterward.

Original Excel is archived as `raw/Дота.xlsx` (immutable, per repo convention).

## 8. Milestones

1. **M1 — skeleton:** Next.js + SQLite + schema + heroes seed; matches list (read-only) with mock data.
2. **M2 — CRUD:** new/edit/delete match forms; filters; aggregates.
3. **M3 — trainer:** LH sessions CRUD + chart.
4. **M4 — import & polish:** Excel importer, dark-theme pass, export script.

## 9. Open questions

1. What does **ДБ** stand for in your notes?
2. Should `lane_result` (won/even/lost) be inferred for the 14 imported matches from your notes, or left empty?
3. App location in repo: proposed `app/` at repo root — OK?
