# Dota2Analyzer — web app

Local single-user web app for post-game Dota 2 match analysis, replacing the Дота.xlsx spreadsheet. Built per [docs/website-design-spec.md](../docs/website-design-spec.md) and the Claude Design handoff archived at [docs/design-handoff/](../docs/design-handoff/).

## Run

```bash
cd app
npm install
npm run dev    # http://localhost:3000
```

First run opens **Create account** (accounts are stored in the local SQLite DB with scrypt-hashed passwords); after that, sign in with your credentials. Sessions are httpOnly cookies backed by a sessions table, and every account has its own matches and trainer log — the API scopes all reads and writes to the signed-in user. Each account starts empty; there is no demo data.

## Screens

- `/` — **Matches**: aggregates (games / winrate / avg NW@10), combinable filters (my hero, enemy, result, note search — URL-encoded, so views are shareable), accordion rows with lane/game notes, edit/delete.
- `/new`, `/edit/:id` — **Post-game entry**: 4 hero pickers (recent carries float up), NW@10, lane & game result toggles, lane notes; game post-analysis collapsed behind "+ Add game post-analysis".
- `/trainer` — **LH Trainer**: session log with live share %, color-scaled table, per-hero share-over-time chart.

## Stack & data

- Next.js (App Router) + TypeScript, plain global CSS ported from the design prototype (`src/app/globals.css`). The spec proposed Tailwind; the prototype's hand-written CSS was kept instead for pixel fidelity.
- SQLite via better-sqlite3 at `data/dota.db` (gitignored). Schema in `src/lib/schema.mjs`.
- Hero list bundled at `src/data/heroes.json` (OpenDota dump, also cached at `raw/reference/heroes.json`); portraits load from the Valve CDN.
- `npm run export` dumps the DB to `data/export-YYYY-MM-DD.json` for backup/versioning.

## API

```
GET/POST        /api/matches          list (filter params: my_hero, enemy, result, q) / create
GET/PUT/DELETE  /api/matches/:id
GET/POST        /api/lh-sessions
DELETE          /api/lh-sessions/:id
GET             /api/heroes
POST            /api/auth/register | /api/auth/login | /api/auth/logout
GET             /api/auth/me | /api/auth/status
```

All match and trainer routes require the session cookie and operate only on the signed-in user's rows.

## Deployment

Pushes to `main` deploy automatically via [.github/workflows/deploy.yml](../.github/workflows/deploy.yml): the runner builds the Next.js standalone bundle and rsyncs it to the VPS (excluding `data/`, so the production SQLite DB survives deploys), then restarts the `dota2analyzer` systemd service behind nginx. One-time server setup lives in [server/bootstrap.sh](../server/bootstrap.sh) (run as root). Required repo secrets: `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS`.

> Note: the server currently fronts the app over plain HTTP (no domain yet). Add a domain + HTTPS before treating the hosted instance as more than a toy — passwords cross the network on sign-in.

## Not yet implemented (per spec)

- One-time Excel import (`Дота.xlsx` is not in `raw/` yet; open hero-slang questions — see spec §7).
- OpenDota `match_id`-driven AI analysis (v2 idea; the `opendota_match_id` column exists).
