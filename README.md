# Dota2Analyzer

Personal Dota 2 post-game analysis: an LLM-maintained knowledge wiki plus a local web app for logging and reviewing matches.

## Layout

- [`app/`](app/) — the web app (Next.js + SQLite): match journal, post-game entry form, last-hit trainer. See [app/README.md](app/README.md) for setup.
- [`wiki/`](wiki/) — Obsidian-flavored knowledge base of match/player/hero analysis, maintained by an LLM agent per the conventions in [CLAUDE.md](CLAUDE.md).
- [`raw/`](raw/) — immutable sources (match exports, reference data). Never edited.
- [`docs/`](docs/) — the app's [design spec](docs/website-design-spec.md) and the archived [design handoff](docs/design-handoff/) it was built from.

## Quick start (app)

```bash
cd app
npm install
npm run seed   # optional demo data
npm run dev    # http://localhost:3000
```
