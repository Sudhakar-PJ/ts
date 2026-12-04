# Product Track — ghstats Beyond T1

> **Reference file, not instructions.** This file describes direction only. The course, its rules and the learner's progress live in [`AGENTS.md`](AGENTS.md): an AI instructor must start there, follow Appendix B, and read this file only when `AGENTS.md` (B.5) says to. The instructor never edits this file.

> Direction, not a plan. Each later tier gets its own detailed roadmap; this file only describes how ghstats grows through them. **Nothing here is built during T1.**

The idea: each later tier's main project becomes the next layer of the platform instead of a throwaway. Because of T1.9, every layer below works for **any** source pack, not just GitHub: the API serves any pack's metrics, the database stores any pack's checkpoints, alerts fire on any pack's events.

**First Product Track step: the Weather pack** (yearly gzipped CSV, no enrichment API). It's the test of the core: if adding it needs no changes to any `core-*` package, the contracts are right. If it does, fix the core before building T2 on it. The tier focus below is inferred from T1's cross-references; adjust it when those tier documents are written.

| Tier | ghstats becomes | Builds on from T1 | New skills it forces |
|---|---|---|---|
| **T1** | The engine: a CLI that ingests, validates, aggregates, checkpoints and enriches | — | Language and runtime fluency |
| **T2** | An HTTP API over the checkpoint store: `GET /trending?lang=rust&window=7d` | STORE range merges, METRIC (each endpoint is metrics over a range), VAL ideas → Zod for requests, KIT `Result` → error responses | HTTP, routing, middleware, client disconnects via `AbortSignal` |
| **T3** (T3a/T3b/T3c) | A real database for time series and repo metadata, replacing files | STORE's format and versioning thinking, METRIC outputs as tables, branded IDs | Schema design, migrations, time-series queries, indexing |
| **T4** | User accounts, API keys, watchlists ("track these 20 repos") | `crypto` (T1.7.13), error taxonomy, token-handling discipline | Authentication, authorization, key hashing and rotation |
| **T5** | Scheduled hourly ingestion, job queues, alerts ("repo X is spiking"), caching | KIT (retry, limits, rate limiting), EVT (alerts are events), SKETCH, workers, cancellation | Queues, schedulers, cache stampedes, backpressure at service scale |
| **T6** | Deployed, monitored, with dashboards, running 24/7 | `perf_hooks` metrics, Pino logs, heap-snapshot skills, signal handling | Containers, observability, production profiling, graceful deploys |
| **T7** | A typed SDK/client so others can build on your API | METRIC and VAL type design, type tests | Publishing packages, declaration files, generating types from an API |

### Presentation layer (graphs, dashboards, UI)

**Principle: packs describe *what* to show; Weir decides *how* to show it.** Like Linux, UI lives in user space: renderers sit on top of a stable data interface and never reach into ingest or storage.

```
APPS            CLI · Markdown/HTML report · web dashboard     ← renderers (Weir)
VIEWS           "eventsByType as a stacked time series"         ← declared by packs
QUERY           merged range · time series · derived metrics    ← Weir
METRICS+STORE   per-hour metric states in checkpoints           ← Weir runtime, pack metrics
INGEST          download · stream · validate · workers          ← Weir
```

**Ownership**

| Piece | Owner | Example |
|---|---|---|
| Schemas, metrics, enrichers | Pack | GitHub `topStarred`, Wikipedia `topArticles` |
| Derived metrics | Pack | growth rate, "spiking" score, week-over-week change |
| Views and dashboard layout | Pack | "Overview: total events, events-by-type chart, top repos table" |
| Metric runtime, store, queries | Weir | `merge(range)`, `series(metric, range, step)` |
| View types and renderers | Weir | `stat`, `bar`, `timeseries`, `table` → terminal, Markdown, HTML, dashboard |
| Apps | Weir (later tiers) | one dashboard that renders any pack |

Renderers are built once; every pack gets graphs without writing chart code.

**What a pack declares**

```ts
// in @weir/source-github
export const views = defineViews(githubMetrics, {
  overview: [
    stat("totals.events", { label: "Events" }),
    timeseries("eventsByType", { step: "hour", stacked: true }),
    bar("eventsByType", { x: "type", y: "count" }),
    table("topStarred", { columns: ["repo", "starsInRange", "meta.language"] }),
  ],
});
```

- **Views are data, not UI code.** The same view renders as a terminal table, a Markdown table, a chart in an HTML file, or an interactive dashboard widget.
- **Views are type-checked.** Field paths like `"meta.language"` are checked against each metric's output type (template literal path types and registry-wide inference, a good T7 exercise; watch compile-time cost).
- **Escape hatch.** A pack may ship a custom component for something the standard view types can't express (e.g. a map for Weather). Declarative views stay the default.
- **Don't bind the view contract to a charting library.** Weir's view types are its own small vocabulary; each renderer maps them to whatever library it uses, so libraries can be swapped without touching packs.

**Time series come from STORE.** Checkpoints already hold per-hour metric states:

- **Merged query**: combine every hour in a range into one result (tables, headline numbers)
- **Series query**: read hours individually or roll them up by day/week (line and area charts)
- **Derived metrics** run over series (e.g. "stars today ≥ 5× the 7-day average"), which is also the foundation for T5 alerts

**Sequence**

| Stage | Presentation work |
|---|---|
| T1 | `report.json`, `summary.md`, terminal progress. **No UI work in T1.** |
| After T1, alongside the Weather pack | `series()` queries, derived metrics, `defineViews`, renderers for terminal + Markdown, and a **static HTML report** (one self-contained file with charts, no server) |
| T2 | The API serves results, series and view definitions as JSON (e.g. `GET /packs/github/views/overview`) |
| Later | A web dashboard that reads view definitions from the API and renders any pack; watchlists (T4) and alerts (T5) plug into the same views |

**Open decision: frontend skills.** The tiers referenced from T1 cover backend, data, security and operations, but no frontend. An interactive dashboard needs browser skills (a UI framework, charting, client state) that T1–T7 don't teach. Options:

- **Backend-first**: the static HTML report plus the JSON API carry the product until a frontend is truly needed
- **Add a frontend tier** ("T-UI") whose anchored project is the Weir dashboard, built in the same milestone-driven way as the other tiers

Decide after T2, once the API exists and you know what the dashboard must show.

### Decisions to make after T1, not before

- **Niche.** A generic "GitHub stats" tool competes with existing analytics sites and GitHub's own Trending page. Candidate angles: early-trend detection for one ecosystem, maintainer insights (new contributors, activity health), an automated weekly report or newsletter, bot/spam detection. Choose once you have real reports from real data.
- **Data terms.** Before any commercial use, read GitHub's Terms of Service and API terms (especially redistribution and personal data such as usernames) and GH Archive's licensing. Publishing aggregated statistics is generally safer than republishing per-user activity.
- **Costs.** Checkpoint storage, download bandwidth, API quota per user, hosting.
- **Frontend.** Backend-first or a dedicated frontend tier (see Presentation layer); decide after T2.

### Source packs beyond T1

After T1.9, Weir is source-agnostic; GitHub and Wikipedia are just the first two packs. Candidates for later packs *(verify availability and terms)*:

- **Weather** (yearly gzipped CSV): the first post-T1 pack and the test of the core
- **Package-registry download statistics**: a good fit for developer-focused products
- **A live social-network firehose**: a stream that never ends, which pushes the core from batch to real-time (a natural T5 project)

Each new pack should need zero changes to `core-*`. When one does, treat it as a core design bug and fix the contract rather than special-casing the pack.
