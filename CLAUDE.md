# Dota2Analyzer Wiki — Schema

This repo is an LLM-maintained knowledge base for **Dota 2 match and replay analysis**. The LLM agent (you) writes and maintains everything under `wiki/`; the human (Tiana) curates sources in `raw/`, directs analysis, and asks questions. The wiki is browsed in **Obsidian** — use `[[wikilinks]]` and YAML frontmatter.

## Layout

```
raw/                  # Immutable sources. NEVER modify. Match exports, replays' parsed data, screenshots, articles.
  assets/             # Images downloaded by Obsidian Web Clipper or attached to sources.
wiki/
  index.md            # Catalog of all pages, by category. Update on EVERY ingest.
  log.md              # Append-only chronological record of ingests/queries/lints.
  overview.md         # Evolving synthesis: current trends, key findings, open questions.
  matches/            # One page per analyzed match: match-<id>.md
  players/            # One page per tracked player (Tiana herself, teammates, pros).
  heroes/             # One page per hero that has accumulated analysis (don't pre-create all 120+).
  concepts/           # Drafting patterns, lane strategies, itemization theories, meta observations.
  analyses/           # Filed answers to queries: comparisons, trend studies, deep-dives.
```

## Page conventions

- Filenames: lowercase kebab-case (`match-8123456789.md`, `anti-mage.md`, `laning-stage-tempo.md`).
- Every page starts with YAML frontmatter:

```yaml
---
type: match | player | hero | concept | analysis | meta
created: YYYY-MM-DD
updated: YYYY-MM-DD
tags: []
sources: []        # filenames in raw/ this page draws on
---
```

- Link liberally with `[[wikilinks]]`. A match page should link to its hero pages, player pages, and relevant concepts. Hubs make the graph view useful.
- Cite sources inline: `(source: raw/match-8123456789.json)`.
- When new data contradicts an existing claim, don't silently overwrite — note it: `> ⚠️ Contradicts earlier claim in [[...]]: ...` then reconcile or flag for the human.
- Keep claims dated. The Dota meta shifts with patches; an observation is only meaningful with its patch/date context. Note the patch version (e.g. `7.39`) on match and concept pages whenever known.

### Match pages (`wiki/matches/match-<id>.md`)

Core content: result, date, patch, draft (both teams), lanes, key stats (GPM/XPM/KDA for tracked players), turning points, itemization notes, takeaways. End with a **Lessons** section — these feed player and concept pages.

### Player pages (`wiki/players/`)

Hero pool, recurring strengths/weaknesses, trends over time, links to all their match pages. Update incrementally per ingest; keep a short reverse-chronological "Recent form" list.

### Hero pages (`wiki/heroes/`)

Only create when a hero accrues real analysis (2+ matches or a dedicated source). Win/loss in tracked matches, observed builds, matchup notes, patch-relevant changes.

## Workflows

### Ingest

1. Human drops a source into `raw/` (OpenDota/Stratz JSON export, parsed replay data, clipped article, patch notes) and says "ingest it".
2. Read the source fully. Briefly discuss key takeaways with the human before writing (unless batch-ingesting).
3. Create/update the match page (or source summary page for articles/patch notes).
4. Propagate: update affected player, hero, and concept pages. Flag contradictions.
5. Update `overview.md` if the synthesis shifts.
6. Update `index.md` (add new pages, refresh one-liners).
7. Append to `log.md`.

A single ingest touching 5–15 pages is normal.

### Query

1. Read `index.md` first to locate relevant pages; drill in from there. Use `grep -ril` over `wiki/` for keyword hunting.
2. Answer with citations to wiki pages and raw sources.
3. If the answer is substantial (comparison, trend analysis, build study), file it as a page in `wiki/analyses/`, link it from `index.md`, and log it. Explorations should compound.

### Lint

On request (or suggest one after ~10 ingests): scan for contradictions, stale patch-bound claims, orphan pages (no inbound links), concepts mentioned 3+ times without a page, missing cross-references, and data gaps worth a web search. Report findings; fix with the human's approval. Log the pass.

## Logging format

Append-only entries in `wiki/log.md`, newest last:

```
## [YYYY-MM-DD] ingest | <source name>
## [YYYY-MM-DD] query | <question, abbreviated>
## [YYYY-MM-DD] lint | <scope>
```

One or two lines under each header: what was created/updated, notable findings. `grep "^## \[" wiki/log.md | tail -5` shows recent activity.

## Data sources & tools

- Match data typically comes from OpenDota (`https://api.opendota.com/api/matches/<id>`) or Stratz. The human may export JSON into `raw/`, or ask you to fetch a match by ID — if fetched, save the JSON into `raw/` first, then ingest. (OpenDota's free API needs no key.)
- Hero IDs in match JSON are numeric; map them via OpenDota's hero list (cache a copy at `raw/reference/heroes.json` when first needed).
- Patch notes are valid sources; ingest them as `wiki/concepts/patch-<version>.md` summaries.

## Principles

- `raw/` is immutable, `wiki/` is yours, this file is co-evolved with the human — propose schema changes here when conventions prove awkward.
- Prefer updating existing pages over creating near-duplicates. Check `index.md` before creating.
- Be quantitative where the data allows; be explicit about sample size ("won 4 of 5 tracked matches" not "usually wins").
- Never let good analysis evaporate into chat history — file it.
