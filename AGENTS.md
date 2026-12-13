# Tier 1 — Language & Runtime Fluency (v3.6: Weir + ghstats)

> The deepest tier in the curriculum. Language and runtime mastery compounds into everything that follows.
> **Option X**: this file is a map. Deep dives per topic are generated on demand as separate course-material files.
>
> **v3 changes**: the main project is now **ghstats**, a real-data pipeline over GH Archive (replacing the synthetic NDJSON + mock API pipeline). Seven side libraries merge into it: ITER, KIT, VAL, METRIC, SKETCH, EVT, STORE. Milestones, topics and schedule re-planned around them.
>
> **v3.1**: added METRIC (typed metric plugins) and STORE (hourly checkpoints), a GitHub-source boundary rule, and a Product Track section describing how ghstats grows beyond T1 (now in `PRODUCT.md`).
>
> **v3.2**: reframed as **a core plus source packs** (like a kernel plus distros). ghstats is the first pack (GitHub). Added the **T1.9 capstone**: build a second pack (Wikipedia pageviews), extract the core contracts from the two, split into packages. The core is named **Weir** (a weir regulates a river's flow, which is what backpressure does).
>
> **v3.3**: Appendix B rewritten for an in-IDE instructor: a concept flow for JS/TS/Node topics, a file-by-file project flow, permission gates after every step, and automatic resume from saved progress.
>
> **v3.4**: environment switched to **Linux across several machines**: bash commands, Node pinned with `.nvmrc`, git-based sync (pull at session start, push at session end), and a new-machine checklist (Appendix A.9). T1.0 expanded to explain every setup tool from scratch.
>
> **v3.5**: instructor re-reads the roadmap instead of relying on memory; finished parts pruned at session end (removed in v3.7); final T1 assessment (now B.7); non-erasable TS features (enums, namespaces, parameter properties, decorators) and legacy declaration patterns added as T1.5.12–T1.5.13; a "Read the real thing" session after each library; consistency fixes across the whole file.
>
> **v3.6**: file renamed to `AGENTS.md`; progress is tracked in the **Progress** section below instead of a separate file. `AGENTS.md` is the only file the instructor may edit.
>
> **v3.7**: **mixed Windows + Linux machines**: the instructor detects the OS at the start of every session and gives commands for that OS (bash on Linux, PowerShell on Windows); cross-platform rules added (fnm everywhere, `.gitattributes` for line endings, portable npm scripts, file-name casing, signal differences: graceful `SIGTERM` is tested on Linux). KIT K1 now starts with simple types and is upgraded at T1.4 (new K6; `combine` moves to K7), mirroring ITER I1 → I4. **Pruning removed**: the roadmap is never cut down; finished work is tracked only in the Progress section (the final assessment is now B.7).
>
> **v3.8**: changes from an external review: legacy TypeScript (enums, namespaces, decorators, declaration patterns) moved out of T1.5 into a new **T1.10** after M9; `NOTES.md` prompts at M3, M7 and M8; HyperLogLog accuracy stated as 3 standard errors; ETag cache clarified; type-challenges and quiz-bank checkpoints added to Progress; a "Non-negotiables" list at the top of Appendix B; the Product Track moved to `PRODUCT.md`.
>
> **Using this with an AI instructor**: keep this file (`AGENTS.md`) in the repo root. **Progress** (just below) records where the lessons are up to. **Appendix A** is the exact data and project spec (URLs, fields, API, CLI flags, output format). **Appendix B** tells the instructor how to teach: a concept flow for JS/TS topics, a file-by-file project flow, permission gates, resuming from the Progress section, and checking the OS at the start of each session.

---

## Progress

_Maintained by the AI instructor (Appendix B). Updated after every completed step and at the end of every session. Read this first._

### Current position

- Section: T1.1 — JavaScript Execution Model
- Item / step: T1.1.8 — Iterators & iterables (concept flow)
- Flow step: 5 of 6 — doubt clearing (concept, pseudocode, example, and line-by-line explanation done; waiting for doubts / permission to move on)
- File: scratch/t1.1/t1.1.8-iterators.ts (then src/lib/iter/ for ITER-I1)
- Machine / OS: Linux (bash)
- Last updated: 2026-12-13

### Completed

- Topic items: T1.0.1–T1.0.9, T1.1.1–T1.1.7
- Milestones: M0
- Library steps: —

### Open questions / doubts to revisit

- —

### Scores & notes

- Event-loop quiz: —
- Quiz bank size: 0/20 (≥ 12 before leaving T1.2)
- type-challenges: 0 done (2–3 a week from T1.4)
- NOTES.md entries: 0/5

### Final assessment (B.7)

- —

### Next up

- Clear any doubts on T1.1.8 (Iterators & iterables), finish step 6, then build ITER-I1 (src/lib/iter/) and M1

---

## Purpose

By the end of T1, you can:

- Read and write idiomatic TypeScript without reaching for `any` or fighting the type system
- Design types that _other_ code infers from (library-level TS), not just consume them
- Predict exactly what Node.js will do with any async code before you run it
- Reason about memory, streams, and the event loop without hand-waving
- Handle real network failure (timeouts, resets, rate limits, partial downloads) correctly
- Extract a stable, typed core from working code, and build new products on top of it
- Debug a stack trace to its root cause without guessing
- Know the difference between "this works" and "this is correct"

T1 is where you build the mental model that every later tier relies on. Skipping T1 means fighting the language and runtime forever.

---

## Architecture: A Core Plus Source Packs

The long-term shape is like Linux: a **core**, named **Weir** (the kernel), and **source packs** built on it (the distros). The core knows how to download, stream, validate, aggregate, checkpoint, enrich and report on _any_ timestamped event data. A source pack says _what_ data, _where_ it comes from, and _which_ statistics matter.

| Linux                           | This system                                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Kernel                          | **Weir**: pipeline engine + the seven libraries                                                          |
| System calls (stable interface) | **Contracts**: `defineSource`, `Metric`, `Enricher`, partition strategies, format drivers                |
| Drivers                         | **Format decoders** (`.ndjson.gz`, `.csv.gz`, space-separated text) and **fetchers** (HTTP, local files) |
| Distros                         | **Source packs**: GitHub (ghstats), Wikipedia (T1.9), Weather (Product Track, `PRODUCT.md`)              |
| User-facing tools               | The CLI now; the API and dashboard later (Product Track)                                                 |

A source pack, once the contracts exist (T1.9), looks like this:

```ts
export default defineSource({
  name: "github",
  partitions: hourly, // hour, day, year…
  locate: (hour) => `https://data.gharchive.org/${fmt(hour)}.json.gz`,
  format: ndjsonGz, // a core driver
  schema: GhEventSchema, // VAL
  metrics: [eventsByType, topStarred, distinctActors], // METRIC
  enrichers: [githubRepoMeta], // optional, built on KIT
});
```

**The key rule: extract the core, don't design it up front.** With only GitHub to look at, a designed-in-advance core would quietly assume every source is hourly, NDJSON, has an `actor`, and has an API to enrich from. So:

1. **T1.0–T1.8**: build ghstats with a strict source boundary (GitHub code only in `src/cli/sources/github/`; libraries generic). No source framework yet.
2. **T1.9**: build a second pack (Wikipedia pageviews) by copying and adapting, then extract the contracts from what the two actually share.
3. **Product Track** (`PRODUCT.md`): a third pack (Weather: yearly CSV, no enrichment API) tests the contracts. If adding it needs no core changes, the core is real.

---

## The Main Project: `ghstats` (the first source pack)

A command-line tool that downloads a range of hourly GH Archive files and produces statistics about public GitHub activity.

```
ghstats --from 2026-11-01T00 --to 2026-11-01T23 --top 50
```

What the finished tool does:

1. **Downloads** hourly `.json.gz` files with a concurrency limit, retries, and resume of partial downloads (HTTP `Range`)
2. **Streams** each file: gunzip → split into lines → validate each event against a typed union
3. **Aggregates** in a worker pool (one file per worker): events by type, top repos by stars, distinct active users, a random sample. Workers return compact partial results; the main thread merges them
4. **Enriches** the top N repos via the GitHub REST API (language, stars, license), respecting rate limits and using ETag conditional requests
5. **Reports** `report.json` + `summary.md`; invalid events go to a dead-letter file
6. **Cancels cleanly** on `Ctrl+C` (drain, keep partial downloads for resume; second `Ctrl+C` forces) and **resumes** on the next run
7. **Remembers its work**: each processed hour is saved as a checkpoint, so re-runs and overlapping ranges are answered by merging checkpoints instead of reprocessing

**Why it fits T1**: real backpressure (network → disk → gunzip → parser), real failures to retry, genuinely CPU-heavy work for workers, a real memory problem (distinct users), and untrusted varied JSON to validate. No HTTP server and no database.

### Data sources (summary; full spec in Appendix A)

- **GH Archive**: `https://data.gharchive.org/YYYY-MM-DD-H.json.gz`, one gzipped file of GitHub events per UTC hour (hour not zero-padded). Be a polite client: low download concurrency, local cache, no re-downloads.
- **GitHub REST API**: `GET /repos/{owner}/{repo}` for enrichment, with rate limits and ETags. Your own token via `GITHUB_TOKEN`, never committed.
- **Fixtures**: a ~10k-line sample hour plus a hand-made "bad lines" file in `test/fixtures/`.

---

## Side Projects: Seven Libraries That Merge Into `ghstats`

Each library replaces something crude `ghstats` had to live with first. Feel the pain, then build the fix. Together with the pipeline engine (extracted in T1.9), these seven libraries **are the core, Weir**.

| ID            | Library                             | Starts           | Main TS focus                                                                              | Main runtime focus                                          | Role in ghstats                                                                              |
| ------------- | ----------------------------------- | ---------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **T1-ITER**   | Lazy iterator toolkit               | T1.1.8           | Typing function composition (overloads, generics)                                          | Generators, laziness, async iteration, early-exit cleanup   | Download lists, lines → events, batching, `take` in dev mode                                 |
| **T1-KIT**    | Result & resilience toolkit         | T1.3             | Generic combinators, error unions, variadic tuples                                         | Cancellation, retries, rate limiting, conditional requests  | Every network call (downloads + GitHub API)                                                  |
| **T1-VAL**    | Schema validator                    | T1.5             | Conditional types, `infer`, mapped types                                                   | Narrowing `unknown`                                         | Validates every event, API response, config and env var; all data types derive from schemas  |
| **T1-METRIC** | Typed metric plugin system          | T1.5 (after VAL) | Narrowing from subscribed keys, inferred state types, a report type assembled from plugins | Mergeable state across workers and hours                    | Every statistic is a registered metric; new features = new metrics                           |
| **T1-SKETCH** | Probabilistic data structures       | T1.6             | Implementing METRIC's `Mergeable<T>`, branded types                                        | Bounded memory, typed arrays, transferables                 | Distinct users (HyperLogLog), top repos (Count-Min + top-k), sampling; merged across workers |
| **T1-EVT**    | Typed event emitter + state machine | T1.7.9           | Template literal types, exhaustiveness, function typing                                    | Listener leaks, `error` semantics, signal-based cleanup     | Progress, logging, lifecycle, `Ctrl+C` handling                                              |
| **T1-STORE**  | Checkpoint store                    | T1.8             | Typed versioned formats, branded hour IDs, `Result`-returning reads                        | Binary formats, `DataView`, atomic writes, integrity checks | Each hour processed once and saved; any range answered by merging checkpoints                |

Plus a habit, not a project: **type-challenges**, 2–3 puzzles a week from T1.4 onward.

### How it all fits together

```mermaid
flowchart TD
    R["hour range"] -->|"STORE: skip hours already checkpointed"| DL["download list (ITER)"]
    DL -->|"KIT: limit, retry, resume"| GZ[".json.gz files"]
    GZ --> W["worker pool: one file per worker"]
    W -->|"gunzip, lines (ITER)"| EV["raw events"]
    EV -->|VAL| TE["typed GhEvent"]
    EV -->|"invalid"| DLQ["dead-letter file"]
    TE -->|METRIC| MS["metric states (built on SKETCH)"]
    MS -->|"transfer buffers"| CK["STORE: hourly checkpoints"]
    CK -->|"METRIC merge over range"| M["merged results"]
    M -->|"top N repos"| API["GitHub API via KIT: token bucket, ETag, retry"]
    API -->|VAL| EN["enriched repos"]
    EN --> OUT["report.json + summary.md"]
    EVT["EVT: progress, logging, lifecycle, Ctrl+C"] -.-> DL
    EVT -.-> W
    EVT -.-> API
```

Solid arrows = data flow. Dashed arrows = EVT observes and controls a stage (progress, logging, lifecycle, cancellation); no data passes along them.

Library-to-library links:

- VAL's `parse()` and STORE's `read()` return a KIT `Result`
- ITER's `mapConcurrent` is built on KIT's `Semaphore`
- SKETCH structures implement METRIC's `Mergeable<T>` and live inside metric states
- SKETCH's branded key types are produced by VAL transforms
- STORE persists merged METRIC states, one file per hour

### Repo layout

One repo, one package to start. Splitting the libraries into workspaces with project references is an optional exercise at T1.5.9.

```
t1/
  src/
    cli/              # ghstats: entry, download, pipeline, worker, enrich, report
      sources/github/ # everything GitHub-specific: URLs, event schemas, metrics, API client
    lib/
      iter/           # T1-ITER
      async-kit/      # T1-KIT
      schema/         # T1-VAL
      metric/         # T1-METRIC
      sketch/         # T1-SKETCH
      emit/           # T1-EVT
      store/          # T1-STORE
    types/
      env.d.ts        # typed process.env (T1.5.7)
  test/
    fixtures/         # sample-hour.ndjson, bad-lines.ndjson
      api/            # recorded GitHub API responses
  data/               # downloaded .gz cache (gitignored)
  store/              # hourly checkpoint files (gitignored)
  out/                # report.json, summary.md, dead-letter.ndjson (gitignored)
  quiz/               # event-loop ordering puzzles (predict, then run)
  scratch/            # per-topic exercise files: scratch/t1.x/t1.x.y-name.ts
    legacy/           # enums, namespaces, decorators (T1.10); own tsconfig
  scratch-dist/       # compiled output of scratch/legacy (gitignored)
  .env                # GITHUB_TOKEN (gitignored, never committed)
  .gitattributes      # line-ending rules so Windows and Linux checkouts match
  .nvmrc              # pinned Node version
  package.json
  package-lock.json
  tsconfig.json       # main config (excludes scratch/legacy)
  tsconfig.legacy.json # config for scratch/legacy only
  eslint.config.js
  vitest.config.ts
  README.md
  NOTES.md            # the 5 trickiest bugs and how you root-caused them
  IDEAS.md            # parked ideas and out-of-scope features
  AGENTS.md           # this file: roadmap + progress (the only file the instructor edits)
  PRODUCT.md          # Product Track: how ghstats grows after T1 (reference only)
```

**Source boundary (from M1 onward)**: all GitHub-specific code lives in `src/cli/sources/github/`. The seven libraries are generic and never import from it. This costs nothing now and is what makes the T1.9 extraction possible.

**Layout after T1.9** (npm workspaces + TypeScript project references):

```
packages/
  core-iter/  core-kit/  core-schema/  core-metric/
  core-sketch/  core-emit/  core-store/
  core-engine/        # pipeline runner, drivers, partitions, defineSource
  core-cli/           # generic CLI shell: weir run <pack> --from … --to …
  source-github/      # the ghstats pack
  source-wikipedia/   # the second pack
  contract-tests/     # the suite every source pack must pass
```

Package names: `@weir/core-iter`, `@weir/core-engine`, …, `@weir/source-github`, `@weir/source-wikipedia`. ghstats stays as the friendly name of the GitHub pack: `weir run github` (or a `ghstats` alias). Check that the `@weir` npm scope and related names are free before publishing anything.

---

## Milestones

### ghstats milestones (M0–M9)

| Milestone | At   | What you build                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Crude part you live with (until)                                    |
| --------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **M0**    | T1.0 | Repo, tsconfig, lint, Vitest; `ghstats --help` runs using minimal hand-written `process.argv` handling (later extended for the hour range and `--limit`)                                                                                                                                                                                                                                                                                                                                                                                                                           | Hand-rolled argument parsing (M8, `util.parseArgs`)                 |
| **M1**    | T1.1 | Read the fixture with `readFile`; ITER generators `lines → parseJson → filter → take`; hand-written type guards for 2–3 event types plus an "unknown" fallback; count events by type                                                                                                                                                                                                                                                                                                                                                                                               | Whole file in memory, one local file (M2); hand-written guards (M5) |
| **M2**    | T1.2 | `fetch` hourly files **sequentially** and save to disk; read via `readline` over a gunzip stream (treated as a black box until M7); `AbortController` on `SIGINT` cancels the in-flight download; process handlers; record a baseline time and per-hour throughput for 6 hours of data                                                                                                                                                                                                                                                                                             | Sequential and slow; any network error kills the run (M3)           |
| **M3**    | T1.3 | KIT everywhere: concurrent downloads with a limit; retry with backoff; timeouts; resume via `Range` into `.part` files + rename; error taxonomy (missing hour = terminal, 5xx/reset = retryable); first enrichment of top 10 repos via the GitHub API with token bucket, `Retry-After`/rate-limit-reset handling and ETags; dead-letter file; re-measure vs M2. _NOTES.md candidate_: a retry or rate-limit bug (e.g. retrying a 404, ignoring `Retry-After`)                                                                                                                      | Loose types (M4); exact counting in a `Map`/`Set` (M6)              |
| **M4**    | T1.4 | Domain types: hand-written `GhEvent` discriminated union for ~5 event types + `UnknownEvent`; branded `RepoName`, `UserId`, `HourId`; exhaustive handling; typed `pipe` from ITER-I4                                                                                                                                                                                                                                                                                                                                                                                               | Types and guards defined twice (M5)                                 |
| **M5**    | T1.5 | VAL replaces all guards: event schema, API response schemas, config + env schemas (`GITHUB_TOKEN`); `type GhEvent = Infer<typeof EventSchema>`; config checked with `satisfies`. Then METRIC: every statistic (events by type, stars per repo, distinct actors, sample) becomes a registered metric, and the report type is derived from the registry                                                                                                                                                                                                                              | —                                                                   |
| **M6**    | T1.6 | **Memory lab**: count distinct users over 24 hours with an exact `Set` under `--max-old-space-size=128` and watch it fail; replace with SKETCH HyperLogLog + Count-Min top-k. **Leak lab**: plant two leaks (KIT-K5's in-memory ETag cache, a `Map` that is loaded from and saved to `data/etags.json` and never evicts, and an abort listener never removed from a long-lived signal), find both with heap snapshots, fix, record in `NOTES.md`. The ETag fix bounds the `Map` (e.g. LRU with a maximum entry count), which also bounds `data/etags.json`                         | Main-thread processing, `.pipe()` black box (M7)                    |
| **M7**    | T1.7 | Real `stream/promises` pipelines: download body → disk with backpressure; disk → gunzip → line splitter → validate → aggregate; worker pool (one file per worker) running the metrics and returning serialized metric states as **transferred** buffers; EVT (E1–E2) for progress and lifecycle events; event-loop delay measured before vs after workers; run ID via `crypto.randomUUID()`. _NOTES.md candidate_: a backpressure or worker bug (memory climbing under a slow consumer, a lost worker error)                                                                       | Every run reprocesses its whole range (M8)                          |
| **M8**    | T1.8 | STORE: each processed hour saved as a checkpoint; re-runs and overlapping ranges merge checkpoints instead of reprocessing (`--rebuild` forces); cancellation + resume audit; atomic outputs; Pino logging; `util.parseArgs` flags; tests (fake timers for backoff/token bucket, mocked rate-limit responses, slow Writable for backpressure, cancellation mid-download); proof run of a full day; `report.json` + `summary.md`; README + NOTES. _NOTES.md candidate_: a checkpoint or cancellation bug (a truncated or stale checkpoint trusted, a `.part` file lost on `Ctrl+C`) | GitHub is the only source (M9)                                      |
| **M9**    | T1.9 | Wikipedia pageviews pack (copied, then adapted); contracts extracted from both packs; repo split into `core-*` and `source-*` packages; contract tests; ghstats re-implemented on the extracted core with no loss of features                                                                                                                                                                                                                                                                                                                                                      | —                                                                   |

### T1-ITER milestones (lazy iterator toolkit)

- **I1 (T1.1.8)**: sync operators `pipe`, `map`, `filter`, `take`, `batch`, `enumerate`; laziness and early-exit cleanup (`return()`) covered by tests. Simple types for now.
- **I2 (T1.2.5)**: async versions accepting `Iterable | AsyncIterable`; cleanup when `for await` exits early; documented pull vs push behaviour.
- **I3 (T1.3.8)**: `mapConcurrent(fn, { concurrency, ordered, signal })`, built on KIT's `Semaphore`.
- **I4 (T1.4.5–T1.4.6)**: fully typed `pipe` (overloads up to ~8 steps) so each operator's output type flows into the next; `expectTypeOf` type tests.
- **Done when**: ghstats uses ITER for download planning, line → event processing and batching; no `any`.
- **Read the real thing (~1 hr)**: the built-in iterator helpers (`Iterator.prototype.map/filter/take`) in the TC39 proposal and MDN, and the source of an iterator utility library such as iter-tools. Compare: laziness, cleanup on early exit, how `pipe` is typed.

### T1-KIT milestones (Result & resilience toolkit)

- **K1 (T1.3.5)**: `Result<T, E>` discriminated union; `ok`, `err`, `map`, `mapErr`, `andThen`, `match`; `fromPromise`, `fromThrowable`. Simple types for now: one error type `E` per chain (`andThen` keeps the same `E`); the full typing comes in K6.
- **K2 (T1.3.2–3)**: base error class with `cause` and taxonomy fields (`retryable`, `kind`); `classifyHttpError(status, headers)`; helpers for unknown thrown values.
- **K3 (T1.3.6–7)**: `retry(fn, { retries, backoff, jitter, isRetryable, signal })` that honours `Retry-After` and rate-limit reset headers; `withTimeout` using `AbortSignal.timeout()` + `AbortSignal.any()`; disposable handles with `using`.
- **K4 (T1.3.8–9)**: `Semaphore` (how many at once) and `TokenBucket` (how many per second).
- **K5 (T1.3.9)**: `conditionalFetch` with ETag / `If-None-Match` and a pluggable cache store (starts as an unbounded `Map`, which becomes a leak in M6, then gets bounded).
- **K6 (T1.4.5–T1.4.6)**: K1's types upgraded: `map` / `andThen` / `mapErr` become fully generic so error types accumulate as unions through a chain (`Result<T, E1>` → `andThen` returning `Result<U, E2>` gives `Result<U, E1 | E2>`); `expectTypeOf` type tests. Runtime behaviour unchanged.
- **K7 (T1.5.4)**: `combine([r1, r2, r3])` typed with variadic tuples → `Result<[A, B, C], E1 | E2 | E3>`.
- **Done when**: every ghstats network call goes through KIT; type tests pass.
- **Read the real thing (~1 hr)**: `p-limit` and `p-retry` (small, readable concurrency and retry code) and `neverthrow` (a typed Result library). Compare: queueing strategy, how retries decide what's retryable, how error types accumulate.

### T1-VAL milestones (schema validator)

- **V1 (T1.5.2–3)**: `s.string()`, `s.number()`, `s.boolean()`, `s.literal()`; `Infer<typeof schema>`; `parse` → `Result<T, ValidationError>`.
- **V2 (T1.5.1)**: `s.object()`, `s.array()`, `.optional()`, `.nullable()`; strip vs passthrough for unknown keys. (Readable hover types with `Simplify<T>` are added once T1.5.10 is taught.)
- **V3 (T1.5.2)**: `s.union()`, `s.discriminatedUnion("type", {...})` with a fallback for unknown event types; error paths like `["payload", "commits", 3, "sha"]`.
- **V4 (T1.5.3)**: `.refine()` and `.transform()` with separate `Input<>` / `Output<>` types (`created_at` string → `Date`; `repo.name` → branded `RepoName`). Integrate → **M5**.
- **Stretch**: `s.lazy()` for recursive schemas.
- **Done when**: every external input to ghstats (events, API responses, config, env) passes through a schema; no hand-written data types remain.
- **Read the real thing (~1 hr)**: Zod's type definitions (how `z.infer`, `z.object` and input/output types work) and Valibot (a smaller, function-based design). Compare: how inference is structured, error paths, and how each keeps types readable on hover.

### T1-METRIC milestones (typed metric plugin system)

Starts at T1.5, right after VAL. The library is generic over any event union with a `type` field; the GitHub metrics themselves live in `src/cli/sources/github/metrics/`.

- **MT1 (T1.5.11)**: `Mergeable<T>` interface with `merge` only (`serialize` / `deserialize` are added at SKETCH-S3, once buffers are taught in T1.7.3; this is deliberate: the interface grows as the runtime knowledge arrives, which is how real library APIs evolve, and adding methods later without breaking existing metrics is part of the lesson); `defineMetric({ name, events, init, update, merge, output })`, where `events: ["PullRequestEvent"]` narrows `update`'s event parameter to exactly that event type.
- **MT2 (T1.5.11)**: `createRegistry([...metrics])` produces a typed `Report` whose keys are the metric names and whose values are each metric's `output` return type. Stretch: duplicate metric names are compile errors.
- **MT3 (T1.5.11)**: runner: one pass over the events, dispatching each event only to the metrics subscribed to its type (lookup table built once).
- **Later**: SKETCH-backed metric states (M6), states merged across workers (M7) and across checkpointed hours (M8).
- **Done when**: adding a statistic means adding one metric file and nothing else; type tests prove event narrowing and report inference.
- **Read the real thing (~1 hr)**: a library that infers one big type from many registered pieces. Keep it scoped: read only tRPC's router type inference in `@trpc/server` (the router-creation code and the types that merge procedures into one router type), not the client or adapters. If time remains, compare with how Hono accumulates route types. Compare: how they combine per-piece types into one result type, and how they keep compile times reasonable.

### T1-SKETCH milestones (probabilistic data structures)

- **S1 (T1.6.6–7)**: a 32-bit hash (FNV-1a or MurmurHash3) using correct integer math; `HyperLogLog` on a `Uint8Array` (16,384 registers = 16 KB); measured error against the exact `Set` on a test hour.
- **S2 (T1.6.6)**: `CountMinSketch` on a `Uint32Array` + top-k heap; `ReservoirSample<T>`.
- **S3 (T1.7.3, T1.7.11)**: `Mergeable<T>` gains `serialize → ArrayBuffer` and `deserialize`, and sketches implement it; buffers **transferred** from workers, not copied; branded key types so a `UserId` can't go into the repo sketch.
- **Done when**: ghstats counts a full day in bounded memory; the HyperLogLog estimate is within 3 standard errors of the exact count on test data (σ ≈ 1.04/√16,384 ≈ 0.81%, so within ≈ 2.4%). HLL is probabilistic: on most hours the error is under 1%, and an occasional hour near the 3σ edge is expected, not a bug. Record the measured error on the fixture hour and on two or three real hours.
- **Read the real thing (~1 hr)**: Redis's HyperLogLog implementation (`hyperloglog.c`, plus its author's write-up on the design) and the Apache DataSketches documentation. Compare: register encoding, sparse vs dense representations, bias correction.

### T1-EVT milestones (typed event emitter + state machine)

- **E1 (T1.7.9)**: `TypedEmitter<Events>`: `on` / `once` / `off` / `emit` with inferred payloads; `on()` returns a disposer (works with `using`); `{ signal }` option for auto-removal.
- **E2 (T1.7.9)**: `error` event semantics (throws if unhandled, like Node); max-listener leak warning; wildcard listeners typed with template literals (`"download:*"`).
- **E3 (T1.7.9 → T1.8.1)**: `defineMachine({ states, transitions })` for `idle → downloading → processing → enriching → draining → done | cancelled`; illegal transitions are compile errors; handlers must be exhaustive.
- **Done when**: progress display, logger and `Ctrl+C` handling all go through EVT; pipeline code never calls the logger directly.
- **Read the real thing (~1 hr)**: Node's own `lib/events.js` (the real EventEmitter), `mitt` (a tiny typed emitter), and XState's type definitions for state machines. Compare: error-event handling, listener storage, how transitions are typed.

### T1-STORE milestones (checkpoint store)

Starts at T1.8, where atomic writes and integrity are already the topic.

- **ST1 (T1.8.3)**: file format: magic bytes, format version, metric-set version, hour ID, payload length, checksum, payload (serialized metric states). Written via temp file + `rename`; `read()` checks every field and returns a KIT `Result`.
- **ST2 (T1.8.3)**: `has(hour)`, `get(hour)`, `put(hour, states)`. A corrupt file or a version mismatch (e.g. a metric's definition changed) is treated as missing and reprocessed, never trusted.
- **ST3 (T1.8.3)**: `mergeRange(from, to)` merges checkpoints through METRIC. Integrated into M8 so already-processed hours skip downloading and parsing entirely.
- **Done when**: re-running an already-processed day finishes without downloading or parsing anything, and deleting or corrupting one checkpoint causes exactly that hour to be reprocessed.
- **Read the real thing (~1 hr)**: SQLite's file format documentation (header, magic string, versioning) and LevelDB's log format (records, checksums, recovery from torn writes). Compare: how they detect corruption and handle format changes.

---

## Schedule

Estimates assume ~10–12 focused hours a week, split roughly 70/30 between ghstats and the side library that's active. Adjust to your pace after T1.1, but keep an estimate: a tier with no time box never ends.

| Section                        | Est.       | ghstats | Side project                                                                |
| ------------------------------ | ---------- | ------- | --------------------------------------------------------------------------- |
| T1.0 Toolchain & TS Bootstrap  | 1 wk       | M0      | —                                                                           |
| T1.1 JS Execution Model        | 2.5 wk     | M1      | **ITER** I1                                                                 |
| T1.2 Async Model               | 2.5 wk     | M2      | ITER I2                                                                     |
| T1.3 Errors & Resilience       | 2.5 wk     | M3      | **KIT** K1–K5; ITER I3                                                      |
| T1.4 TS Fundamentals           | 1.5 wk     | M4      | ITER I4; KIT K6; type-challenges begins                                     |
| T1.5 Advanced TS               | 5 wk       | M5      | **VAL** V1–V4, then **METRIC** MT1–MT3; KIT K7                              |
| T1.6 Memory & GC               | 1.5 wk     | M6      | **SKETCH** S1–S2                                                            |
| T1.7 Node Runtime              | 3.5 wk     | M7      | SKETCH S3; **EVT** E1–E2, E3 started                                        |
| T1.8 Integration & Hardening   | 3.5 wk     | M8      | EVT E3 finished; **STORE** ST1–ST3; type tests + hardening across all seven |
| T1.9 Capstone: Core Extraction | 3 wk       | M9      | Second pack (Wikipedia); all seven libraries become `core-*` packages       |
| T1.10 Legacy TypeScript        | 0.5 wk     | —       | Enums, namespaces, decorators, declaration patterns in `scratch/legacy/`    |
| **Total**                      | **~27 wk** |         |                                                                             |

Two rules keep seven libraries manageable:

- **Each library stays small** (a few hundred lines). Anything ghstats doesn't need is a stretch goal.
- **At most one library is being _started_ at a time.** Small follow-ups to earlier libraries (I3, I4, K6, K7, S3) are fine.

---

## How to Read an Item

```
`LEVEL` · `Anchor` · `Deps` · `Fails` · `Interview` · `Artifact` · `Mistake` · `Ref`
```

- **LEVEL**: `BUILD` (write it from scratch), `USE` (use it fluently), `KNOW` (explain it; no artifact required)
- **Anchor**: where it's practised (`M3`, `ITER-I1`, `KIT-K3`, `VAL-V2`, `METRIC-MT1`, `SKETCH-S1`, `EVT-E1`, `STORE-ST1`), or `—` if it has no real home in a project
- **Deps**: item IDs within T1 (e.g. `T1.1.4`)
- **Fails**: what goes wrong in real code if you don't know it
- **Interview**: `Y` common, `S` sometimes, `N` rare
- **Artifact**: file you produce (`scratch/` unless it's project code)
- **Mistake**: the most common misconception
- **Ref**: later tiers that rely on it

---

## Topics (Linear Spine)

### T1.0 — Toolchain & TS Bootstrap (1 week)

Assumes **no prior setup knowledge**. Every tool is explained from the ground up: what it is, why it exists, how it works, and what every line of its config file does. Taught with the concept flow; config files are given in the chat one at a time and explained line by line (as in the project flow). Full TypeScript treatment comes in T1.4–T1.5; T1.0 gives just enough to write strict code from day one.

- **T1.0.1 Node.js & npm basics**: what Node is (V8 engine + libuv + built-in APIs) and how it differs from browser JS; installing the current LTS with **fnm** (a version manager that works the same on Windows and Linux) rather than a system installer or the distro's package manager; pinning the version with `.nvmrc` and the `engines` field so every machine runs the same Node; `node -v` / `npm -v`; what npm is (registry + CLI); `package.json` explained field by field (`name`, `version`, `"type": "module"`, `scripts`, `dependencies` vs `devDependencies`); `package-lock.json` and why it's committed; `node_modules` and why it never is; `npm install` vs `npm ci`; `npx`
  `USE` · `Anchor: M0` · `Deps: —` · `Fails: version drift between machines; "works on my machine" bugs` · `Interview: S` · `Artifact: package.json` · `Mistake: deleting the lockfile or node_modules as a "fix" without understanding what went wrong` · `Ref: T6`

- **T1.0.2 Git, the project skeleton & syncing between machines**: `git init`, what to commit and what not to; `.gitignore` explained line by line (`node_modules/`, `data/`, `store/`, `out/`, `scratch-dist/`, `.env`); `.gitattributes` and line endings (LF everywhere, fixtures left byte-for-byte untouched) so Windows and Linux checkouts are identical; the repo layout from this roadmap; `.env` files and why secrets never go in git; a **private remote repository** (e.g. on GitHub) as the way to move work between machines; SSH keys per machine; the pull-at-start / commit-and-push-at-end routine; setting up a new machine with the checklist in Appendix A.9
  `USE` · `Anchor: M0` · `Deps: T1.0.1` · `Fails: leaked secrets; gigabytes of downloads committed by accident; work stranded on another machine` · `Interview: N` · `Artifact: .gitignore, .gitattributes, A.9 checklist run once` · `Mistake: committing .env (with the GitHub token) "just once", forgetting to push before switching machines, or letting Git convert line endings so every file shows as changed on the other OS` · `Ref: T6`

- **T1.0.3 What TypeScript is and how it runs**: TypeScript = JavaScript + static types that are **erased** before running; types exist only at compile time; the two jobs of `tsc` (type-check with `--noEmit`, or compile to JS); Node's built-in type stripping runs `.ts` files directly by deleting the types **without checking them**; why this project uses both (Node runs, `tsc` checks); `erasableSyntaxOnly` and the features it rules out (`enum`, `namespace`, constructor parameter properties); how the editor's TypeScript language server uses the same config to show errors live
  `KNOW` · `Anchor: M0` · `Deps: T1.0.1` · `Fails: shipping type errors because nothing ever ran tsc` · `Interview: Y` · `Artifact: —` · `Mistake: assuming that running a .ts file with node checks its types (it doesn't; only tsc does)` · `Ref: T2, T6`

- **T1.0.4 `tsconfig.json` explained**: what the file is (configuration for both the compiler and the editor); `include` / `exclude` (include `src`, `test`, `scratch`, `quiz`; exclude `scratch/legacy` and `scratch-dist`, which get their own config in T1.10.1); every `compilerOptions` entry used in this project and why: `strict` (and the individual checks it turns on), `noUncheckedIndexedAccess`, `target`, `lib`, `module` / `moduleResolution: "nodenext"`, `.ts` extensions in imports and `allowImportingTsExtensions` _(verify current requirements)_, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noEmit`, `skipLibCheck`, `types: ["node"]`; how to look up any option in the official TSConfig reference
  `BUILD` · `Anchor: M0` · `Deps: T1.0.3` · `Fails: editor and CLI disagreeing; silent loss of type safety` · `Interview: S` · `Artifact: tsconfig.json` · `Mistake: copying a tsconfig from the internet without knowing what each option does, or turning off strict to make errors go away` · `Ref: T1.5.9, T2`

- **T1.0.5 Linting with ESLint + typescript-eslint**: what a linter catches that the type checker doesn't; the flat config file (`eslint.config.js`) explained line by line; why type-aware rules need the tsconfig; the key rules (`no-floating-promises`, `no-misused-promises`, `no-explicit-any`, `switch-exhaustiveness-check`) and the bug each one prevents
  `USE` · `Anchor: M0` · `Deps: T1.0.4` · `Fails: async bugs that compile cleanly but lose errors at runtime` · `Interview: N` · `Artifact: eslint.config.js` · `Mistake: silencing a rule with an inline disable comment instead of fixing the code` · `Ref: T6`

- **T1.0.6 Testing with Vitest**: what a test runner does; `vitest.config.ts` explained; test file naming; `describe` / `it` / `expect`; running all tests, one file, and watch mode; reading a failing test's output
  `USE` · `Anchor: M0` · `Deps: T1.0.4` · `Fails: changes that break old behaviour without anyone noticing` · `Interview: N` · `Artifact: vitest.config.ts, test/smoke.test.ts` · `Mistake: only testing the happy path` · `Ref: T6`

- **T1.0.7 npm scripts & the daily workflow**: scripts for `dev`, `typecheck`, `lint`, `test`, and `check` (all three in one); what to run while coding vs before committing; writing scripts that run the same under Windows (`cmd.exe`) and Linux (`sh`): no `rm -rf`, no `VAR=value cmd`, no single-quoted arguments; why the editor's red squiggles are helpful but `npm run typecheck` is the source of truth
  `USE` · `Anchor: M0` · `Deps: T1.0.4–T1.0.6` · `Fails: committing code that doesn't type-check or pass tests` · `Interview: N` · `Artifact: package.json scripts` · `Mistake: trusting the editor alone and never running the full checks` · `Ref: T6`

- **T1.0.8 Practice workspace conventions**: `scratch/` organised as one folder per section and one file per topic (`scratch/t1.1/t1.1.2-closures.ts`, extra attempts as `…-2.ts`); running a practice file with `node`; `scratch/` included in type-checking and linting so practice follows the same strict rules (except `scratch/legacy/`, which is excluded from the main tsconfig and ESLint config and has its own `tsconfig.legacy.json` from T1.10.1); `// @ts-expect-error` above lines that are _meant_ to be type errors; `try/catch` around code that is _meant_ to throw so the rest of the file still runs; `quiz/event-loop/` layout; scratch is committed and never deleted, while `scratch-dist/` (from T1.10) is gitignored because it is compiled output that `tsc -p tsconfig.legacy.json` can always re-create from the committed sources
  `USE` · `Anchor: scratch/, quiz/` · `Deps: T1.0.7` · `Fails: a messy practice folder you can't search later; intentional errors breaking the type check` · `Interview: N` · `Artifact: scratch/README.md` · `Mistake: practising with looser rules than the project uses` · `Ref: —`

- **T1.0.9 TS survival kit**: annotating variables and functions, `interface` / `type`, unions, `unknown` + `typeof` narrowing, simple generics (`Array<T>`, `function first<T>(xs: T[])`), reading a TypeScript error message
  `BUILD` · `Anchor: M0, M1` · `Deps: T1.0.3` · `Fails: fighting the compiler from day one` · `Interview: S` · `Artifact: scratch/t1.0/t1.0.9-survival-kit.ts` · `Mistake: reaching for any when an error message is confusing, instead of reading it` · `Ref: T1.4`

**T1.0 is done when**: `npm run check` passes on an empty project, `node scratch/t1.0/t1.0.9-survival-kit.ts` runs, and you can explain every line of `package.json`, `tsconfig.json`, `eslint.config.js`, `vitest.config.ts`, `.gitignore` and `.gitattributes` without looking anything up, and `npm run check` passes on both a Windows and a Linux machine.

---

### T1.1 — JavaScript Execution Model

**Side project starts: T1-ITER (I1).**

- **T1.1.1 Scopes & lexical environment**: global/function/block scope, TDZ, hoisting, `var` vs `let` vs `const`
  `BUILD` · `Anchor: M1` · `Deps: —` · `Fails: subtle bugs from var hoisting and TDZ misuse` · `Interview: Y` · `Artifact: scope-exercises.ts` · `Mistake: using var in a loop and expecting a binding per iteration (for (let …) does create one per iteration; var never does)` · `Ref: T2`

- **T1.1.2 Closures**: lexical capture, memory retention, module pattern, IIFE, partial application
  `BUILD` · `Anchor: ITER-I1 (operators are closures)` · `Deps: T1.1.1` · `Fails: retained large objects in long-lived callbacks → memory leak` · `Interview: Y` · `Artifact: closure-exercises.ts` · `Mistake: capturing a whole large object in a long-lived callback when only one field is needed` · `Ref: T5`

- **T1.1.3 `this` binding**: default, implicit, explicit (`bind`/`call`/`apply`), `new`, arrow functions, hard binding
  `BUILD` · `Anchor: M1` · `Deps: T1.1.1` · `Fails: silent this bugs in callbacks → undefined property access` · `Interview: Y` · `Artifact: this-exercises.ts` · `Mistake: assuming arrow functions get this from the call site (they capture it lexically where they're defined)` · `Ref: T2`

- **T1.1.4 Prototypes & prototype chain**: `__proto__` vs `prototype`, constructor functions, `Object.create`, inheritance
  `BUILD` · `Anchor: —` · `Deps: T1.1.1` · `Fails: inheritance bugs when mixing class and prototype patterns` · `Interview: S` · `Artifact: prototype-exercises.ts` · `Mistake: mutating Object.prototype` · `Ref: —`

- **T1.1.5 Classes**: `class` syntax, `extends`, `super`, static members, private fields (`#`), getters/setters
  `BUILD` · `Anchor: KIT-K2, SKETCH-S1` · `Deps: T1.1.4` · `Fails: subtle super timing bugs in subclass constructors` · `Interview: S` · `Artifact: class-exercises.ts` · `Mistake: assuming classes are only sugar over prototypes (private #fields, mandatory new, super() before this, and TDZ on class declarations are real semantic differences)` · `Ref: T2`

- **T1.1.6 Property descriptors & reflection**: `Object.defineProperty`, `getOwnPropertyDescriptor`, `Proxy`, `Reflect`
  `KNOW` · `Anchor: —` · `Deps: T1.1.4` · `Fails: unexpected behaviour when libraries do meta-programming` · `Interview: N` · `Artifact: —` · `Mistake: assigning to non-writable properties (fails silently in sloppy mode, throws in strict mode/ESM)` · `Ref: —`

- **T1.1.7 Modules: ESM vs CommonJS**: syntax differences, interop, dynamic `import()`, `package.json` `"type"`, conditional `exports`, `require(esm)` in current Node
  `BUILD` · `Anchor: M1 (lib/* as internal modules)` · `Deps: T1.1.1` · `Fails: dual-package hazard (two copies of a library, instanceof breaks); ERR_REQUIRE_ASYNC_MODULE` · `Interview: Y` · `Artifact: dual-module-demo/` · `Mistake: assuming require(esm) works for every package (it fails on module graphs with top-level await)` · `Ref: T2, T6`

- **T1.1.8 Iterators & iterables**: `Symbol.iterator`, `Symbol.asyncIterator`, custom iterables, generators, `yield`, `yield*`, early `return()` for cleanup
  `BUILD` · `Anchor: ITER-I1, M1` · `Deps: T1.1.1` · `Fails: memory blowup when eagerly materializing lazy iterables` · `Interview: S` · `Artifact: src/lib/iter/` · `Mistake: forgetting generators are lazy (nothing runs until consumed) and that breaking out of for…of calls return()` · `Ref: T5`

**Deep-dive candidates**: closures, `this` binding, ESM/CJS interop.

---

### T1.2 — Async Model

- **T1.2.1 Event loop phases**: timers, pending callbacks, poll, check, close callbacks; when each runs; starvation risks
  `BUILD` · `Anchor: quiz/` · `Deps: —` · `Fails: event loop starvation; blocked I/O` · `Interview: Y` · `Artifact: event-loop-trace.ts + quiz/event-loop/` · `Mistake: assuming setTimeout(fn, 0) vs setImmediate order is fixed (nondeterministic from the main module; setImmediate always first inside an I/O callback)` · `Ref: T5`

- **T1.2.2 Microtasks vs macrotasks**: `process.nextTick` queue, promise microtask queue, `queueMicrotask`, ordering guarantees, starvation
  `BUILD` · `Anchor: quiz/` · `Deps: T1.2.1` · `Fails: recursive nextTick/microtasks starve I/O; ordering bugs across microtask boundaries` · `Interview: Y` · `Artifact: microtask-ordering.ts` · `Mistake: assuming Promise.resolve().then runs immediately; assuming nextTick-vs-promise order is identical in CJS and ESM entry files (it isn't)` · `Ref: T2`

- **T1.2.3 Promises**: states, `then`/`catch`/`finally`, chaining, `Promise.resolve/reject/all/allSettled/any/race`, `Promise.withResolvers`, unhandled rejections
  `BUILD` · `Anchor: M2` · `Deps: T1.2.2` · `Fails: unhandled rejection crashes the process (default since Node 15); Promise.all partial failure` · `Interview: Y` · `Artifact: promise-exercises.ts` · `Mistake: forgetting Promise.all rejects on first failure while the other promises keep running, and their results are lost` · `Ref: T5`

- **T1.2.4 `async`/`await` mechanics**: desugaring to promises, suspension, error propagation, `await` on non-promises, floating promises
  `BUILD` · `Anchor: M2` · `Deps: T1.2.3` · `Fails: floating (un-awaited) promises lose errors silently; in Express 4, rejected handlers bypass error middleware` · `Interview: Y` · `Artifact: async-await-trace.ts` · `Mistake: assuming await blocks the thread` · `Ref: T2`

- **T1.2.5 Async iteration**: `for await...of`, async generators, `readline` async iterator, `events.on()`, stream interop
  `BUILD` · `Anchor: ITER-I2, M2` · `Deps: T1.1.8, T1.2.4` · `Fails: unbounded buffering when a push source outpaces the consumer` · `Interview: S` · `Artifact: src/lib/iter/async.ts` · `Mistake: assuming every async iterable is pull-based (stream iterators are; events.on() buffers without limit)` · `Ref: T5`

- **T1.2.6 Cancellation with `AbortController`/`AbortSignal`**: propagation, `signal.reason`, `throwIfAborted()`, `AbortSignal.timeout()`, `AbortSignal.any()`, `timers/promises` with `signal`, removing abort listeners
  `BUILD` · `Anchor: M2, KIT-K3` · `Deps: T1.2.4` · `Fails: orphaned in-flight downloads after cancellation; listener leaks on long-lived signals` · `Interview: Y` · `Artifact: cancellation.ts` · `Mistake: assuming all libraries honor AbortSignal; adding abort listeners and never removing them` · `Ref: T2, T5`

- **T1.2.7 Unhandled rejection & uncaught exception policy**: process-level handlers, crash-and-restart strategy, what NOT to do
  `BUILD` · `Anchor: M2` · `Deps: T1.2.3` · `Fails: process crash without logs; silent half-failure state` · `Interview: Y` · `Artifact: process-handlers.ts` · `Mistake: swallowing errors in unhandledRejection and keeping the process alive` · `Ref: T2, T6`

- **T1.2.8 `fetch` & Web Streams interop**: `fetch` with `signal`, status and headers, `Response.body` as a `ReadableStream`, async-iterating a body, `Readable.fromWeb`, consuming vs cancelling a body
  `BUILD` · `Anchor: M2` · `Deps: T1.2.5, T1.2.6` · `Fails: leaked connections from bodies never read or cancelled; treating non-2xx responses as success` · `Interview: S` · `Artifact: src/cli/download.ts` · `Mistake: assuming fetch rejects on 404/500 (it only rejects on network failure; check response.ok)` · `Ref: T2, T5`

**Deep-dive candidates**: event loop phases, promise internals, `AbortController`.

---

### T1.3 — Error Handling & Resilience

**Side project starts: T1-KIT (K1–K5). ITER gets I3.**

- **T1.3.1 Sync vs async error propagation**: throw, reject, callback `err`, event `error`, listener leaks
  `BUILD` · `Anchor: M3` · `Deps: T1.2.4` · `Fails: silent failures when errors aren't caught or propagated` · `Interview: Y` · `Artifact: error-propagation.ts` · `Mistake: forgetting EventEmitter throws on an unhandled error event` · `Ref: T2`

- **T1.3.2 Custom error classes**: extending `Error`, `cause`, `name`, `instanceof` caveats, serialization
  `BUILD` · `Anchor: KIT-K2` · `Deps: T1.3.1, T1.1.5` · `Fails: instanceof fails across realms and duplicate package copies` · `Interview: Y` · `Artifact: src/lib/async-kit/errors.ts` · `Mistake: JSON.stringify(err) gives {} (message and stack are non-enumerable)` · `Ref: T2`

- **T1.3.3 Error taxonomy**: operational vs programmer, expected vs unexpected, retryable vs terminal; mapping HTTP statuses and network errors onto it
  `BUILD` · `Anchor: KIT-K2, M3` · `Deps: T1.3.2` · `Fails: retrying a 404 forever; giving up on a transient connection reset` · `Interview: Y` · `Artifact: error-taxonomy.md` · `Mistake: treating all errors as fatal (or all as retryable)` · `Ref: T2, T5`

- **T1.3.4 Stack traces & error context**: `Error.captureStackTrace`, cause chains, async stack traces (only preserved across `await`)
  `BUILD` · `Anchor: M3` · `Deps: T1.3.2` · `Fails: lost root cause when wrapping errors` · `Interview: S` · `Artifact: cause-chains.ts` · `Mistake: wrapping an error without passing { cause }` · `Ref: T2, T6`

- **T1.3.5 Result types vs exceptions**: when to return errors as values vs throw; typed error unions; boundaries between the two styles
  `BUILD` · `Anchor: KIT-K1` · `Deps: T1.3.3` · `Fails: callers forgetting to handle a failure path that the types never showed them` · `Interview: S` · `Artifact: src/lib/async-kit/result.ts` · `Mistake: using Result for programmer errors (bugs should still throw)` · `Ref: T2`

- **T1.3.6 Resource cleanup**: `try/finally`, `using` / `await using`, `Symbol.dispose` / `Symbol.asyncDispose`, `DisposableStack`
  `BUILD` · `Anchor: KIT-K3, M3` · `Deps: T1.3.1` · `Fails: leaked file handles, timers and listeners on error paths` · `Interview: S` · `Artifact: cleanup.ts` · `Mistake: putting cleanup in catch instead of finally, so it's skipped on success or rethrow` · `Ref: T5`

- **T1.3.7 Retries, backoff & timeouts**: exponential backoff, jitter, retry budgets, idempotency, `Retry-After`, per-attempt vs overall timeouts, resuming partial downloads with `Range`
  `BUILD` · `Anchor: KIT-K3, M3` · `Deps: T1.3.3, T1.2.6` · `Fails: retry storms; restarting a 200 MB download from zero; timeouts that don't cancel the work` · `Interview: Y` · `Artifact: src/lib/async-kit/retry.ts` · `Mistake: retrying without jitter, so every client retries at the same moment` · `Ref: T5`

- **T1.3.8 Concurrency limiting**: semaphores, concurrent map over iterables, `p-limit` awareness, ordered vs unordered results
  `BUILD` · `Anchor: KIT-K4, ITER-I3, M3` · `Deps: T1.2.3` · `Fails: unbounded parallelism → memory blowup, server bans` · `Interview: Y` · `Artifact: src/lib/async-kit/semaphore.ts` · `Mistake: assuming Promise.all limits concurrency (every promise is already running when you call it)` · `Ref: T5`

- **T1.3.9 Rate limiting & conditional requests**: token bucket vs concurrency limit, reading rate-limit headers, ETag / `If-None-Match` / `304`, cache stores
  `BUILD` · `Anchor: KIT-K4, KIT-K5, M3` · `Deps: T1.3.7, T1.3.8` · `Fails: burning the hourly API quota in a minute; getting rate-limited or blocked` · `Interview: S` · `Artifact: src/lib/async-kit/tokenBucket.ts, conditionalFetch.ts` · `Mistake: assuming a concurrency limit is a rate limit (3 at a time can still be 300 per second)` · `Ref: T2, T5`

**Deep-dive candidate**: error taxonomy.

---

### T1.4 — TypeScript Fundamentals

**ITER gets I4, KIT gets K6. Habit starts: type-challenges, 2–3 a week.**

- **T1.4.1 Primitive & literal types**: `string`, `number`, `boolean`, `null`, `undefined`, `symbol`, `bigint`, literal types, widening, `as const`
  `BUILD` · `Anchor: M4` · `Deps: T1.0.9` · `Fails: types widening unintentionally` · `Interview: S` · `Artifact: primitives.ts` · `Mistake: assuming const obj = { a: "x" } gives a a literal type (only as const does)` · `Ref: —`

- **T1.4.2 Interfaces vs type aliases vs classes**: when to use each, declaration merging, extension differences
  `BUILD` · `Anchor: M4` · `Deps: T1.4.1` · `Fails: interface merging conflicts in libraries` · `Interview: S` · `Artifact: interfaces-vs-types.ts` · `Mistake: trying to express a union with an interface (impossible)` · `Ref: T2, T7`

- **T1.4.3 Unions & intersections**: discriminated unions, exhaustive checking with `never`, narrowing by discriminant
  `BUILD` · `Anchor: M4 (GhEvent), KIT-K1` · `Deps: T1.4.2` · `Fails: new union members compile silently and fall through` · `Interview: Y` · `Artifact: discriminated-unions.ts` · `Mistake: omitting the default: assertNever(x) branch, so exhaustiveness isn't enforced` · `Ref: T2, T7`

- **T1.4.4 Narrowing & `unknown` at boundaries**: `typeof`/`in`/`instanceof`, user-defined type guards (`x is T`), assertion functions (`asserts x is T`), inferred type predicates
  `BUILD` · `Anchor: M1 → M4` · `Deps: T1.4.3` · `Fails: unvalidated JSON flowing through the program as if it were typed` · `Interview: Y` · `Artifact: narrowing.ts` · `Mistake: writing a type guard that lies (the compiler trusts x is T without checking)` · `Ref: T2`

- **T1.4.5 Functions & overloads**: parameter variance, rest/spread, overload signatures, `this` typing
  `BUILD` · `Anchor: ITER-I4 (typed pipe)` · `Deps: T1.4.3` · `Fails: method-syntax parameters are checked bivariantly even under strict → runtime bugs` · `Interview: S` · `Artifact: function-typing.ts` · `Mistake: putting the most general overload first, so specific ones never match` · `Ref: T2`

- **T1.4.6 Generics**: type parameters, constraints (`extends`), defaults, generic functions/classes/interfaces
  `BUILD` · `Anchor: ITER-I4, KIT-K6` · `Deps: T1.4.3` · `Fails: unconstrained generics losing type safety` · `Interview: Y` · `Artifact: generics.ts` · `Mistake: over-constraining generics, forcing callers to cast` · `Ref: T7`

- **T1.4.7 Utility types**: `Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record`, `Exclude`, `Extract`, `NonNullable`, `ReturnType`, `Parameters`, `Awaited`
  `USE` · `Anchor: M4` · `Deps: T1.4.6` · `Fails: verbose hand-written types where a utility type suffices` · `Interview: S` · `Artifact: utility-types.ts` · `Mistake: using Omit when Pick is safer (Omit accepts keys that don't exist, so typos and upstream renames pass silently)` · `Ref: T2`

- **T1.4.8 Branded (nominal) types**: `string & { readonly __brand: "RepoName" }`, smart constructors, where to create brands
  `BUILD` · `Anchor: M4, SKETCH-S3` · `Deps: T1.4.3` · `Fails: passing a user login where a repo name was expected; all strings look alike to the compiler` · `Interview: S` · `Artifact: src/cli/ids.ts` · `Mistake: casting to a brand all over the code instead of in one validating constructor` · `Ref: T2, T7`

**Deep-dive candidates**: discriminated unions, generics.

---

### T1.5 — Advanced TypeScript

**Side projects start: T1-VAL (V1–V4), then T1-METRIC (MT1–MT3). KIT gets K7.**

- **T1.5.1 Mapped types**: `[K in keyof T]`, modifiers (`+?`, `-?`, `+readonly`, `-readonly`), key remapping with `as`
  `BUILD` · `Anchor: VAL-V2` · `Deps: T1.4.6` · `Fails: incorrect key transforms → runtime mismatch` · `Interview: S` · `Artifact: mapped-types.ts` · `Mistake: not realising homomorphic mapped types ([K in keyof T]) preserve readonly/? and non-homomorphic ones don't` · `Ref: T2`

- **T1.5.2 Conditional types**: `T extends U ? X : Y`, distributive conditionals, `[T] extends [U]` to stop distribution
  `BUILD` · `Anchor: VAL-V1, VAL-V3` · `Deps: T1.5.1` · `Fails: any produces the union of both branches; never produces never` · `Interview: S` · `Artifact: conditional-types.ts` · `Mistake: forgetting distribution only happens over naked type parameters` · `Ref: T7`

- **T1.5.3 `infer`**: extracting types from functions/promises/arrays/tuples, recursive inference
  `BUILD` · `Anchor: VAL-V1 (Infer<>), VAL-V4 (Input/Output)` · `Deps: T1.5.2` · `Fails: custom utility types that silently fall back to unknown/any` · `Interview: S` · `Artifact: infer-exercises.ts` · `Mistake: using infer outside a conditional type's extends clause` · `Ref: T7`

- **T1.5.4 Variadic tuples & recursive types**: `[...T]`, mapped tuples, recursive conditional types, depth limits
  `BUILD` · `Anchor: KIT-K7 (combine)` · `Deps: T1.5.3` · `Fails: "Type instantiation is excessively deep" in real code` · `Interview: N` · `Artifact: tuples.ts` · `Mistake: recursing one element at a time on long tuples instead of keeping recursion shallow` · `Ref: T7`

- **T1.5.5 Template literal types**: string pattern matching, key remapping, combining with unions
  `BUILD` · `Anchor: practise now; used in EVT-E2` · `Deps: T1.5.2` · `Fails: exponential union expansion blowing compile times` · `Interview: N` · `Artifact: template-literals.ts` · `Mistake: over-using template literal types (compile-time cost is real)` · `Ref: T7`

- **T1.5.6 `never`, `unknown`, `any`, `satisfies`**: differences, when each is correct, `satisfies` for checking without widening
  `BUILD` · `Anchor: M5 (config)` · `Deps: T1.4.3` · `Fails: any silently disabling type safety across call chains` · `Interview: Y` · `Artifact: never-unknown-any.ts` · `Mistake: using any where unknown would force proper narrowing; using a type annotation where satisfies would keep literal types` · `Ref: T2`

- **T1.5.7 Declaration files & module augmentation**: `.d.ts`, `declare module`, `declare global`, ambient types
  `BUILD` · `Anchor: M5 (typed process.env)` · `Deps: T1.4.2` · `Fails: untyped third-party libraries leaking any` · `Interview: N` · `Artifact: src/types/env.d.ts` · `Mistake: augmenting global when module augmentation would do` · `Ref: T6`

- **T1.5.8 Type-only imports/exports**: `import type`, `export type`, `verbatimModuleSyntax`, `erasableSyntaxOnly`
  `USE` · `Anchor: whole repo` · `Deps: T1.1.7` · `Fails: runtime imports of type-only modules; code that type stripping can't run` · `Interview: N` · `Artifact: —` · `Mistake: using enums/namespaces in code meant to run under type stripping` · `Ref: T6`

- **T1.5.9 tsconfig deep dive**: `strict` family, `moduleResolution` (`nodenext` for Node, `bundler` for bundled code), `target`, `lib`, `paths`, project references, `composite`; awareness of the native (Go) TypeScript compiler
  `BUILD` · `Anchor: repo (optional: split lib/* into workspaces with project references)` · `Deps: T1.1.7` · `Fails: build/run mismatches between dev and prod` · `Interview: S` · `Artifact: tsconfig-notes.md` · `Mistake: using moduleResolution bundler for a Node program that isn't bundled` · `Ref: T2, T6`

- **T1.5.10 Inference control for library types**: `const` type parameters, `NoInfer`, `Simplify<T>` for readable hovers, type tests with `expectTypeOf`
  `BUILD` · `Anchor: VAL-V2, KIT-K7, ITER-I4` · `Deps: T1.4.6` · `Fails: library types that are correct but unreadable or infer the wrong thing` · `Interview: N` · `Artifact: test/*.test-d.ts` · `Mistake: testing only the runtime behaviour of a type-heavy library` · `Ref: T7`

- **T1.5.11 Typed plugin APIs**: registries, narrowing by subscribed keys (`Extract<U, { type: K }>`), inferring a combined output type from a tuple of plugins, keeping a library generic over its domain type
  `BUILD` · `Anchor: METRIC-MT1–MT3, M5` · `Deps: T1.5.3, T1.5.4, T1.5.10` · `Fails: plugin systems where every plugin receives unknown and casts` · `Interview: N` · `Artifact: src/lib/metric/` · `Mistake: hard-wiring the library to GitHub types instead of making it generic over the event union` · `Ref: T2, T7`

**Deep-dive candidates**: conditional types + `infer`, `satisfies`, typed plugin APIs.

---

### T1.6 — Memory & Garbage Collection

**Side project starts: T1-SKETCH (S1–S2).**

- **T1.6.1 V8 heap structure**: new space, old space, large object space, code space
  `KNOW` · `Anchor: —` · `Deps: —` · `Fails: misdiagnosing heap growth without the model` · `Interview: S` · `Artifact: —` · `Mistake: assuming heap size = resident memory (RSS includes buffers, code, stacks)` · `Ref: T6`

- **T1.6.2 GC algorithms**: Scavenger (minor), Mark-Sweep-Compact (major), generational hypothesis, incremental/concurrent marking
  `KNOW` · `Anchor: —` · `Deps: T1.6.1` · `Fails: misattributed latency spikes during major GC` · `Interview: S` · `Artifact: —` · `Mistake: assuming GC is free (it costs CPU time)` · `Ref: T6`

- **T1.6.3 Memory leak patterns in Node**: the big five: (1) unbounded caches/Maps, (2) event listeners never removed, (3) closures retaining large scopes, (4) timers/intervals never cleared, (5) global registries and retained streams/buffers (incl. abort listeners on long-lived signals)
  `BUILD` · `Anchor: M6 (leak lab)` · `Deps: T1.1.2, T1.6.1` · `Fails: gradual memory growth → OOMKill in production` · `Interview: Y` · `Artifact: leak-repro.ts` · `Mistake: assuming a Map entry is freed when the key object is unused elsewhere (that's what WeakMap is for)` · `Ref: T6`

- **T1.6.4 Heap snapshots & limits**: `v8.writeHeapSnapshot`, `--heapsnapshot-near-heap-limit`, `--max-old-space-size`, DevTools comparison view, retainer paths
  `USE` · `Anchor: M6` · `Deps: T1.6.3` · `Fails: unable to diagnose a production leak` · `Interview: S` · `Artifact: heap-snapshot-demo/` · `Mistake: taking one snapshot instead of comparing three (baseline → under load → after load + GC)` · `Ref: T6`

- **T1.6.5 `WeakMap`, `WeakRef` & `FinalizationRegistry`**: WeakMap for attaching metadata; WeakRef/finalizers and why not to rely on them
  `KNOW` · `Anchor: —` · `Deps: T1.6.2` · `Fails: unpredictable behaviour if finalizers are used for correctness` · `Interview: N` · `Artifact: —` · `Mistake: relying on finalizers for cleanup timing (they may never run)` · `Ref: —`

- **T1.6.6 Bounded-memory algorithms**: why exact counting doesn't scale; HyperLogLog, Count-Min Sketch, top-k, reservoir sampling; error vs memory trade-offs; mergeability
  `BUILD` · `Anchor: SKETCH-S1, SKETCH-S2, M6` · `Deps: T1.6.1` · `Fails: a Set of millions of strings exhausting the heap` · `Interview: S` · `Artifact: src/lib/sketch/` · `Mistake: reaching for exact answers when an approximate answer with a known error bound is what the report needs` · `Ref: T5, T6`

- **T1.6.7 Integer & bit-level math in JS**: numbers as doubles, bitwise ops as signed 32-bit, `>>> 0`, `Math.imul`, `Math.clz32`, `BigInt` cost
  `BUILD` · `Anchor: SKETCH-S1 (hashing, HLL registers)` · `Deps: —` · `Fails: hash functions that silently produce wrong values after overflow` · `Interview: N` · `Artifact: src/lib/sketch/hash.ts` · `Mistake: multiplying 32-bit values with * (loses precision above 2^53; use Math.imul) and forgetting bitwise results are signed` · `Ref: T4`

**Deep-dive candidate**: memory leak patterns in Node.

---

### T1.7 — Node.js Runtime Fundamentals

**SKETCH gets S3. Side project starts at T1.7.9: T1-EVT (E1–E3).**

- **T1.7.1 libuv architecture**: thread pool, event loop integration, `UV_THREADPOOL_SIZE`, what runs on the pool vs the main thread
  `KNOW` · `Anchor: —` · `Deps: T1.2.1` · `Fails: pool starvation from heavy crypto/fs/zlib work` · `Interview: S` · `Artifact: —` · `Mistake: assuming all async work runs on the main thread (or that all of it uses the pool; network I/O doesn't)` · `Ref: T6`

- **T1.7.2 `process` object**: `argv` + `util.parseArgs`, `env`, `cwd`, `exitCode` vs `exit()`, signals (`SIGINT`, `SIGTERM`) and how they differ on Windows (see A.8), `hrtime`
  `BUILD` · `Anchor: M7, M8` · `Deps: —` · `Fails: process ignores shutdown signal; unclean exit` · `Interview: S` · `Artifact: process-demo.ts` · `Mistake: calling process.exit() with writes still pending (set process.exitCode and let the loop drain)` · `Ref: T5, T6`

- **T1.7.3 Buffers, typed arrays & text decoding**: `Buffer.from`, encodings, `ArrayBuffer` vs `Buffer` vs `Uint8Array`, `subarray`, `StringDecoder`/`TextDecoder` streaming
  `BUILD` · `Anchor: M7, SKETCH-S3` · `Deps: T1.6.1` · `Fails: accidental copies → memory spikes; corrupted multi-byte characters at chunk edges` · `Interview: S` · `Artifact: buffers.ts` · `Mistake: assuming subarray (or the deprecated slice) copies data (it shares memory)` · `Ref: T5`

- **T1.7.4 Streams**: Readable, Writable, Transform, Duplex; `objectMode`; `highWaterMark`; backpressure (`write()` → `false` → `'drain'`); `stream/promises` `pipeline`; `Readable.from` / `Readable.fromWeb`; async generators as pipeline stages; error propagation
  `BUILD` · `Anchor: M7` · `Deps: T1.2.5, T1.7.3` · `Fails: memory blowup from ignored backpressure; leaked file handles on error` · `Interview: Y` · `Artifact: src/cli/pipeline.ts` · `Mistake: using .pipe() without error handling → silent failures and leaked streams` · `Ref: T5, T6`

- **T1.7.5 Line framing across chunks**: buffering partial lines, multi-byte characters split across chunks, `readline` vs a custom Transform
  `BUILD` · `Anchor: M7` · `Deps: T1.7.4` · `Fails: randomly corrupted or dropped events that only show up on large files` · `Interview: S` · `Artifact: src/cli/lineSplitter.ts` · `Mistake: chunk.toString().split("\n") (breaks lines and characters at chunk boundaries)` · `Ref: T5`

- **T1.7.6 `zlib` streams**: `createGunzip`, errors on truncated or corrupt input, gunzip cost on the main thread vs workers
  `USE` · `Anchor: M2 (black box) → M7` · `Deps: T1.7.4` · `Fails: a half-downloaded file processed as if complete; gunzip hogging the main thread` · `Interview: N` · `Artifact: —` · `Mistake: assuming a truncated .gz fails immediately (you often get most of the data, then an "unexpected end of file" error)` · `Ref: T5`

- **T1.7.7 Filesystem**: `fs/promises`, streams, `mkdir`, `readdir`, `stat`, `rename` (atomic writes), append mode for resume, `watch`
  `USE` · `Anchor: M3, M7, M8` · `Deps: T1.7.4` · `Fails: sync fs calls blocking the event loop; half-written output files` · `Interview: N` · `Artifact: —` · `Mistake: using readFileSync in hot paths` · `Ref: T5, T6`

- **T1.7.8 `path` & `os`**: cross-platform paths (`\` vs `/`, drive letters, case-insensitive file names on Windows), `resolve` vs `join`, `os.availableParallelism()`, `os.EOL`
  `USE` · `Anchor: M7 (worker pool size, data dir)` · `Deps: —` · `Fails: cross-platform path bugs; wrong pool sizing (machines differ in core count)` · `Interview: N` · `Artifact: —` · `Mistake: string-concatenating paths; sizing pools with os.cpus().length` · `Ref: T6`

- **T1.7.9 `events` (EventEmitter)**: `on`/`once`/`off`/`emit`, `events.once(emitter, name, { signal })`, `error` event semantics, max listeners, `EventTarget`
  `BUILD` · `Anchor: EVT-E1, EVT-E2, EVT-E3` · `Deps: T1.3.1` · `Fails: listener leak → MaxListenersExceededWarning → memory growth` · `Interview: S` · `Artifact: src/lib/emit/` · `Mistake: forgetting to remove listeners on cleanup` · `Ref: T5, T6`

- **T1.7.10 Timers**: `setTimeout`, `setInterval`, `setImmediate`, `timers/promises`, drift, `unref()`
  `BUILD` · `Anchor: M7 (progress ticker), KIT-K4 (token bucket refill)` · `Deps: T1.2.1` · `Fails: drift accumulating over long runs; process not exiting due to an active timer` · `Interview: S` · `Artifact: timers.ts` · `Mistake: assuming setInterval fires exactly on schedule` · `Ref: T5`

- **T1.7.11 Worker threads**: `Worker`, `parentPort`, `MessageChannel`, transferables, batching, pools, error/exit handling, `resourceLimits`; Piscina awareness
  `BUILD` · `Anchor: M7, SKETCH-S3` · `Deps: T1.2.1, T1.7.1` · `Fails: CPU-bound work stalling the main thread; worker step slower than doing it inline` · `Interview: S` · `Artifact: src/cli/workerPool.ts` · `Mistake: posting one message per event (messaging overhead dominates; send coarse units like whole files or batches, and transfer buffers)` · `Ref: T5, T6`

- **T1.7.12 `cluster` module**: forking, primary/worker roles, shared port, zero-downtime restart awareness
  `KNOW` · `Anchor: —` · `Deps: T1.7.11` · `Fails: state leaking across primary/worker logic` · `Interview: N` · `Artifact: —` · `Mistake: assuming cluster workers share memory (they're separate processes)` · `Ref: T6`

- **T1.7.13 `crypto` module**: `randomUUID`, `randomBytes`, `createHash`, `createHmac`, `timingSafeEqual`, `webcrypto`
  `USE` · `Anchor: M7 (run ID), STORE-ST1 (checkpoint checksums)` · `Deps: T1.7.3` · `Fails: weak randomness; timing attacks on comparisons` · `Interview: S` · `Artifact: —` · `Mistake: using createHash per item in a hot loop where a fast non-cryptographic hash belongs (and comparing HMACs with ===)` · `Ref: T4`

- **T1.7.14 `perf_hooks`**: `performance.now`, marks/measures, `monitorEventLoopDelay`
  `USE` · `Anchor: M7 (throughput; event-loop delay before vs after workers)` · `Deps: T1.7.2` · `Fails: unable to measure where time goes` · `Interview: N` · `Artifact: perf-demo.ts` · `Mistake: using Date.now() for fine-grained timing` · `Ref: T6`

- **T1.7.15 Debugging & profiling**: `--inspect`, `--inspect-brk`, VS Code attach, `--cpu-prof`
  `USE` · `Anchor: M6, M7` · `Deps: —` · `Fails: relying on console.log for everything (slow, lossy)` · `Interview: N` · `Artifact: —` · `Mistake: not knowing how to attach a debugger to a running process` · `Ref: T6`

**Deep-dive candidates**: libuv internals, streams & backpressure.

---

### T1.8 — Integration & Hardening

Most building already happened in M1–M7. T1.8 makes ghstats correct under pressure, makes it remember its work, and proves it.

**Side project starts: T1-STORE (ST1–ST3).**

- **T1.8.1 Cancellation & resume audit**: `SIGINT` → EVT state machine `draining` → stop scheduling downloads → let workers finish or abandon by deadline → keep `.part` files → flush → exit code 130; second `Ctrl+C` forces exit; `SIGTERM` (e.g. `kill <pid>`) handled the same graceful way, with exit code 143 (tested on a Linux machine; Windows can't deliver a catchable `SIGTERM`, see A.8); rerun resumes without re-downloading completed bytes
  `BUILD` · `Anchor: M8, EVT-E3` · `Deps: T1.2.6, T1.7.2, T1.7.9` · `Fails: Ctrl+C leaves in-flight work, corrupt partial files, or a run that can't resume` · `Interview: Y` · `Artifact: src/cli/shutdown.ts` · `Mistake: not awaiting in-flight work before exit` · `Ref: T5, T6`

- **T1.8.2 Atomic output & integrity**: write to temp files, `rename` on success; verify downloads before processing; dead-letter file for invalid events
  `BUILD` · `Anchor: M8` · `Deps: T1.7.7` · `Fails: a half-written report or download that looks complete` · `Interview: S` · `Artifact: —` · `Mistake: writing straight to the final path` · `Ref: T5`

- **T1.8.3 Binary formats & checkpointing**: designing a versioned file format (magic bytes, version, length, checksum), `DataView` for reading and writing integers, invalidating old data when definitions change, incremental processing
  `BUILD` · `Anchor: STORE-ST1–ST3, M8` · `Deps: T1.7.3, T1.7.7, T1.8.2` · `Fails: stale results from checkpoints written by an older metric definition; crashes on a truncated file` · `Interview: S` · `Artifact: src/lib/store/` · `Mistake: trusting a file because it exists (always check magic bytes, version, length and checksum)` · `Ref: T3, T5`

- **T1.8.4 Structured logging**: Pino, JSON logs, levels, child logger with the run ID, logs to stderr, redaction (the GitHub token must never appear)
  `USE` · `Anchor: M8 (subscribed via EVT)` · `Deps: T1.3.3` · `Fails: unstructured noise that can't be parsed or correlated; leaked secrets in logs` · `Interview: N` · `Artifact: src/cli/logger.ts` · `Mistake: logging request headers without redacting Authorization` · `Ref: T2, T6`

- **T1.8.5 Testing the hard parts**: unit tests for transforms and metrics; fake timers (`vi.useFakeTimers`) for backoff and token bucket; mocked `fetch` returning `429`/`403` with rate-limit headers, `304`, and truncated bodies; backpressure with a deliberately slow Writable; cancellation mid-download; worker error paths; worker-count defaults (`os.availableParallelism()` of 1 must still give one worker, not zero or main-thread processing); corrupt and outdated checkpoint files; `expectTypeOf` type tests for all seven libraries
  `USE` · `Anchor: M8, all libs` · `Deps: T1.2.4, T1.7.4` · `Fails: edge cases (cancellation, rate limits, slow consumers) break silently` · `Interview: N` · `Artifact: test/` · `Mistake: over-mocking (tests assert the mocks, not the behaviour)` · `Ref: T6`

- **T1.8.6 Proof run**: process a full day (24 hourly files) with `--max-old-space-size=128`; record throughput, peak RSS, event-loop delay and API requests used; compare per-hour throughput with M2's baseline
  `BUILD` · `Anchor: M8` · `Deps: T1.7.4, T1.7.14` · `Fails: "streaming" code that secretly buffers` · `Interview: S` · `Artifact: README benchmark section` · `Mistake: testing only on the small fixture` · `Ref: T6`

**Deliverables (final):**

- ghstats + seven libraries in strict TS, zero `any` (enforced by lint)
- Vitest unit tests + `expectTypeOf` type tests
- `report.json` + `summary.md` from a real full-day run
- README with architecture notes and proof-run numbers
- `NOTES.md`: the 5 trickiest bugs and how you root-caused them

---

### T1.9 — Capstone: Core Extraction

**Turns ghstats + seven libraries into a core with two source packs.** Rule for the whole section: copy first, compare, _then_ extract. Never generalize from one example.

- **T1.9.1 Second source pack by copy-and-adapt**: build a Wikipedia pageviews pack (Appendix A.7) by copying ghstats' source folder and changing what must change; keep a written list of every difference
  `BUILD` · `Anchor: M9` · `Deps: T1.8.6` · `Fails: abstractions shaped around one source that break on the second` · `Interview: S` · `Artifact: differences.md` · `Mistake: abstracting while writing the second source, before the differences are known` · `Ref: T2`

- **T1.9.2 Extracting the contracts**: `defineSource` (inferring event, metric and report types from the schema), partition strategies (`hourly`, `daily`, `yearly`), the format-driver interface, the fetcher and enricher interfaces; deciding what's core vs pack from the differences list; how a pack exports its definition (a default export suits `import(pack).default` loading by `weir run <pack>`; a named export is easier to search and rename), decided and written down in `ARCHITECTURE.md`
  `BUILD` · `Anchor: M9` · `Deps: T1.9.1, T1.5.11` · `Fails: a core that leaks one pack's assumptions, or a contract so generic it gives no type safety` · `Interview: S` · `Artifact: packages/core-engine/` · `Mistake: putting a field in the core contract because GitHub has it (e.g. actor) when only some sources do` · `Ref: T2, T7`

- **T1.9.3 Monorepo packaging**: npm workspaces, TypeScript project references and `composite`, package `exports`, internal dependency direction (packs depend on core; core never on packs)
  `BUILD` · `Anchor: M9` · `Deps: T1.5.9, T1.1.7` · `Fails: circular imports between core and packs; slow full rebuilds; packages importing each other's internals` · `Interview: S` · `Artifact: packages/*` · `Mistake: deep-importing another package's src/ files instead of its public exports` · `Ref: T6, T7`

- **T1.9.4 Contract tests**: one reusable test suite every source pack must pass (partitions cover the range, `locate` builds valid URLs, schema accepts fixtures and rejects bad lines, metrics merge associatively, checkpoints round-trip)
  `BUILD` · `Anchor: M9` · `Deps: T1.8.5` · `Fails: packs that compile but break core guarantees at runtime` · `Interview: N` · `Artifact: packages/contract-tests/` · `Mistake: testing each pack with its own ad-hoc tests, so core guarantees are never checked consistently` · `Ref: T6`

- **T1.9.5 Core API stability**: semantic versioning for contracts, a changelog, deprecating instead of breaking, a contract version stored in checkpoints (ties into STORE's version field)
  `KNOW` · `Anchor: M9` · `Deps: T1.9.2, T1.8.3` · `Fails: every core change silently breaking every pack` · `Interview: S` · `Artifact: packages/core-engine/CHANGELOG.md` · `Mistake: treating the core's interfaces as internal code that can change freely` · `Ref: T7`

**Deliverables (T1.9):**

- Weir as `@weir/core-*` packages, and two packs (`source-github`, `source-wikipedia`) that both pass the contract tests
- ghstats producing the same report as at M8, now running on the extracted core
- A Wikipedia pageviews report for the same fixed day
- `differences.md` and a short `ARCHITECTURE.md` explaining what is core, what is pack, and why

---

### T1.10 — Legacy TypeScript (after M9, before the final assessment)

These features are never used in ghstats (it keeps `erasableSyntaxOnly`), so they are taught after the capstone instead of interrupting T1.5. They are still needed to read real codebases and frameworks, and the Exit Criteria test them. Taught with the concept flow, in `scratch/legacy/`.

- **T1.10.1 Non-erasable TypeScript features**: enums (numeric, string, `const enum`, reverse mapping, and why unions of literals are often preferred), namespaces and how they merge with functions/classes, constructor parameter properties, and decorators (the standard TC39 decorators supported since TS 5.0, and the older `experimentalDecorators` / `emitDecoratorMetadata` style still used by frameworks such as Angular, NestJS and TypeORM). For each: the code `tsc` emits, why it can't run under type stripping, and when it's the right tool
  `BUILD` · `Anchor: scratch/legacy/ (not used in ghstats)` · `Deps: T1.0.3, T1.4.2, T1.1.5` · `Fails: being unable to work in existing codebases and frameworks that rely on these features` · `Interview: S` · `Artifact: scratch/legacy/, tsconfig.legacy.json` · `Mistake: assuming these are "just types" (each one generates runtime JavaScript)` · `Ref: T2, T7`

  _Practice setup_: ghstats keeps `erasableSyntaxOnly` because Node runs its `.ts` files by stripping types. Practise these features in `scratch/legacy/` with a separate `tsconfig.legacy.json` that covers only that folder (no `erasableSyntaxOnly`, emit enabled, output to a gitignored `scratch-dist/`). The main `tsconfig.json` and the ESLint config exclude `scratch/legacy/` and `scratch-dist/`, so `npm run check` keeps passing. Compile with `tsc -p tsconfig.legacy.json` (worth a `build:legacy` npm script), run the emitted `.js` with `node`, and read the emitted JavaScript side by side with the source.

- **T1.10.2 Declaration patterns in the wild**: `declare const` / `declare function` / `declare class`, ambient module declarations (`declare module "name"`), wildcard modules (`declare module "*.css"`), `export =` with `import x = require()`, UMD globals, triple-slash directives (`/// <reference types="…" />`), DefinitelyTyped `@types` packages and how TypeScript finds them, writing a `.d.ts` for an untyped JavaScript file
  `BUILD` · `Anchor: scratch/legacy/` · `Deps: T1.5.7, T1.1.7` · `Fails: being stuck when a dependency ships no types or old-style types` · `Interview: N` · `Artifact: scratch/legacy/declarations/` · `Mistake: silencing a missing-types error with a blanket declare module "x"; that makes the whole module any` · `Ref: T2, T7`

**Deep-dive candidate**: decorators.

---

## Why Not?

### Why GH Archive Instead of Synthetic Data?

- Synthetic data and mock APIs make failures and CPU work feel invented. GH Archive gives real backpressure, real network failures, real rate limits, genuinely heavy decompression and parsing, and messy varied JSON, for free.
- It's still NDJSON, so nothing in the original curriculum is lost.

### Why Not Choose a Different Runtime?

- **Bun**: faster startup and native TypeScript, but a smaller ecosystem, less battle-tested at production scale, and not a drop-in for every Node API. For learning runtime internals, Node teaches the mechanics Bun abstracts away.
- **Deno**: stricter security defaults and first-class TypeScript, but lower enterprise adoption.
- **Go / Rust / Java**: different concurrency models entirely (goroutines + channels, async runtimes, thread pools). Node's single-threaded event loop is what makes it a distinctive teaching target.

### Why Not TypeScript Alternatives?

- **Flow**: effectively abandoned by the ecosystem.
- **JSDoc-only typing**: fine for small scripts, falls apart with generics, mapped types and complex inference.
- **ReScript / Elm / PureScript**: trade ergonomics for soundness. Overkill for backend services where pragmatism wins.

### Why Build Seven Libraries Instead of Using Zod / p-limit / iter-tools / mitt?

- You'll use the real libraries from T2 onward. Building small versions first is the fastest way to learn library-level TypeScript, and afterwards you can read their source and error messages without fear.
- Each library is deliberately small. Don't chase feature parity.

### Why Extract the Core at the End Instead of Designing It First?

- A core designed with one example bakes that example's assumptions into every contract. Two working packs show what's really shared; a third (Weather, in the Product Track) proves it. This is how durable platforms usually grow.

### Why Must Every Library Merge Into ghstats?

- Libraries nobody uses never get real pressure on their API design. Because ghstats consumes all seven, awkward types and leaky abstractions hurt immediately.

### Why Not Skip the Runtime Depth?

- **"I'll learn it when I need it"**: you'll hit event-loop bugs, leaks and backpressure issues at work and debug them by guessing. Building the model now is cheaper than learning it under production pressure.

---

## Exit Criteria

You've completed T1 when you can:

- Predict the output of 20 event-loop ordering puzzles (`setTimeout`, `setImmediate`, `nextTick`, promises, I/O callbacks) with ≥ 90% accuracy, **without running the code**
- Explain why `this` is `undefined` in a specific callback and fix it with the pattern T1.1.3 teaches: an arrow function (or arrow class field) so `this` is captured where it is defined, or `.bind` once where the function is handed over, chosen for a stated reason rather than by trial and error
- Show ghstats processing a full day of GH Archive under a 128 MB heap, with backpressure visible in your metrics
- Press `Ctrl+C` mid-download, rerun, and show it resumes without re-downloading completed bytes and without a partial report
- Show enrichment surviving rate limiting (a mocked `403`/`429` with reset headers) without crashing or burning the quota
- Show the HyperLogLog distinct-user estimate within 3 standard errors (≈ 2.4%) of the exact count on a test hour, using a fixed 16 KB, and explain why the error varies between hours
- Read and explain code that uses enums, namespaces, parameter properties, decorators (standard and legacy) and older declaration patterns, including what JavaScript each one compiles to
- Add a new statistic by writing one metric file, with no pipeline changes, and see it appear fully typed in `report.json`
- Re-run an already-processed day and show it completes from checkpoints alone (no downloads, no parsing)
- Show two source packs (GitHub, Wikipedia) running on the same extracted core, both passing the contract tests, with no pack-specific code in any `core-*` package
- Use `AbortController` end-to-end without leaking listeners or in-flight work
- Write TypeScript with zero `any`, using generics, discriminated unions and conditional types where they fit, with type tests proving your library types infer correctly
- Name the five Node leak patterns, recognise them in code, and find one with heap-snapshot comparison and its retainer path
- Read a stack trace and identify the root cause without adding `console.log`

---

## Cross-Tier References

**Depends on**: nothing (T1 is the root).

**Depended on by**:

- T2: every async/error/TS pattern; VAL concepts → Zod; KIT `Result` + error taxonomy; branded IDs
- T3a/T3b/T3c: TS types for DB layers
- T4: `crypto` module, error taxonomy
- T5: streams, cancellation, worker threads, KIT (retry, limiter, token bucket, conditional requests), ITER, EVT patterns, SKETCH (bounded-memory analytics)
- T6: memory profiling, process signals, debugging
- T7: advanced TS (generics, conditional types, declaration merging, library type design)

---

## Common Failure Modes for the Tier as a Whole

- **Skipping the async model**: code that "works" but has ordering bugs you can't explain. This compounds into middleware failures, backpressure bugs and cache stampede races later.
- **Avoiding TypeScript generics**: `any`-ridden code that compiles but gives no safety. Later tiers assume you can type a repository interface, Zod inference, or a discriminated error union.
- **Never debugging with a profiler**: you'll ship leaks you can't diagnose. T6 will hurt.
- **Treating streams as "just `.pipe()`"**: backpressure bugs surface in T5 and cause OOMKills in T6.
- **Skipping `AbortController`**: T2 must handle client disconnects; without cancellation you leak sockets and DB connections.
- **Gold-plating the libraries**: they exist to teach types and serve ghstats. A feature ghstats doesn't need is a stretch goal, not a requirement.
- **Starting several libraries at once**: follow the schedule; start at most one at a time.
- **Hammering external services**: no concurrency limits, no caching, no backoff. Besides being rude, it gets you blocked, and the whole point of KIT is to not do this.

---

## Product Track (moved to `PRODUCT.md`)

How ghstats and Weir grow beyond T1 (the Weather pack, later tiers, the presentation layer, post-T1 decisions) lives in [`PRODUCT.md`](PRODUCT.md). **Nothing in it is built during T1.** The instructor reads it only when B.5 says so.

---

## Appendix A — Data & Project Spec

Facts marked _(verify)_ should be checked against the live source on first use; checking them is part of the exercise.

### A.1 GH Archive (the input data)

- **What it is**: an archive of every public GitHub event, as reported by GitHub's Events API, one file per hour.
- **URL pattern**: `https://data.gharchive.org/{YYYY}-{MM}-{DD}-{H}.json.gz`
  - Date parts are zero-padded; the **hour is not** (`0`–`23`). Hours are **UTC**.
  - Examples: `https://data.gharchive.org/2015-01-01-15.json.gz` (3 PM UTC), `https://data.gharchive.org/2015-01-01-0.json.gz` (midnight).
- **Format**: gzip-compressed; inside, one JSON event per line _(verify in M1 by inspecting a downloaded file)_.
- **Coverage**: from 2011-02-12. Data from 2015-01-01 onward comes from the Events API (older data uses a deprecated format). **Use recent dates only.**
- **Pick one fixed date range for the whole tier** (e.g. one full recent day, `2026-11-01T00` → `2026-11-01T23`) so numbers are comparable between milestones.
- **Availability**: a file appears some time after its hour ends. Never request the current hour. A `404` means "not available or missing" and is a **terminal** error for that hour: record it in `missingHours` and continue.
- **Size**: tens to hundreds of MB compressed per hour, several times larger uncompressed. Use a `HEAD` request and `Content-Length` to measure real sizes _(verify)_; budget a few GB of disk for a full day.
- **Event shape** (common top-level fields; _verify against real data in M1_):

  | Field        | Type             | Notes                                                                           |
  | ------------ | ---------------- | ------------------------------------------------------------------------------- |
  | `id`         | string           | event ID                                                                        |
  | `type`       | string           | e.g. `"PushEvent"`, `"WatchEvent"`                                              |
  | `actor`      | object           | `id` (number), `login` (string), `url`, `avatar_url`, sometimes `display_login` |
  | `repo`       | object           | `id` (number), `name` (`"owner/repo"`), `url`                                   |
  | `payload`    | object           | **different for each type, and GitHub may change it at any time**               |
  | `public`     | boolean          |                                                                                 |
  | `created_at` | string           | ISO 8601 UTC timestamp                                                          |
  | `org`        | object, optional | present only for org-owned repos                                                |

- **Event types ghstats models** (everything else becomes `UnknownEvent`):

  | Type               | Meaning                                             | Used for                    |
  | ------------------ | --------------------------------------------------- | --------------------------- |
  | `WatchEvent`       | someone **starred** a repo (the name is historical) | top repos by stars in range |
  | `PushEvent`        | commits pushed                                      | push counts                 |
  | `ForkEvent`        | repo forked                                         | fork counts                 |
  | `PullRequestEvent` | PR activity (`payload.action`)                      | PR counts by action         |
  | `IssuesEvent`      | issue activity (`payload.action`)                   | issue counts by action      |

  Depend on as few `payload` fields as possible; rely mainly on `type`, `actor`, `repo` and `created_at`.

- **Distinct actors** = distinct `actor.id` across the range (exact `Set` until M6, HyperLogLog after).
- **Etiquette**: download concurrency 3 (max 4); send a `User-Agent` naming the tool generically (`ghstats-learning`); keep the local cache; resume partial files instead of restarting; never re-download a completed file.
- **Not used**: GH Archive's BigQuery dataset. It would answer the questions in seconds, which defeats the purpose.

### A.2 Fixtures

- `test/fixtures/sample-hour.ndjson`: the first ~10,000 lines of one real decompressed hour (created in M1).
- `test/fixtures/bad-lines.ndjson`, made by hand: invalid JSON, empty lines, a missing `repo`, a wrong type for `actor.id`, an unknown event `type`, a line with emoji/multi-byte characters, a very long line, CRLF line endings.
- `test/fixtures/api/`: recorded GitHub API responses: `200` with an ETag, `304`, `404`, a rate-limited `403`/`429` with headers. Strip any token or personal data before saving.

### A.3 GitHub REST API (enrichment)

- **Endpoint**: `GET https://api.github.com/repos/{owner}/{repo}`
- **Fields used**: `full_name`, `stargazers_count`, `forks_count`, `language` (nullable), `license.spdx_id` (`license` nullable), `archived`, `description` (nullable).
- **Request headers**:
  - `Accept: application/vnd.github+json`
  - `X-GitHub-Api-Version: 2022-11-28` _(verify current version)_
  - `User-Agent: ghstats-learning` (required by GitHub)
  - `Authorization: Bearer <token>` (optional; only when `GITHUB_TOKEN` is set)
  - `If-None-Match: <etag>` (when a cached ETag exists)
- **Responses to handle**:
  - `200`: parse with VAL, store the body and `ETag`
  - `304`: use the cached body
  - `404`: repo deleted or private (common for archive data); terminal, `metaStatus: "not_found"`
  - `301`: renamed repo (`fetch` follows redirects by default)
  - `403` / `429` with `x-ratelimit-remaining: 0`: primary rate limit hit; wait until `x-ratelimit-reset`
  - `403` / `429` with `retry-after`: secondary rate limit; wait that many seconds
  - `5xx`, network errors: retryable with backoff
- **Rate limits** _(verify in GitHub docs)_: about 60 requests/hour without a token, 5,000/hour with one. Headers: `x-ratelimit-limit`, `x-ratelimit-remaining`, `x-ratelimit-used`, `x-ratelimit-reset` (UTC epoch seconds). A `304` on an authorized conditional request doesn't count against the primary limit. `GET /rate_limit` shows your status without using quota.
- **Token**: create a **fine-grained personal access token** yourself, with read-only access to public repositories and a short expiry. Put it in `.env` (gitignored) as `GITHUB_TOKEN=...` and load it with `node --env-file=.env`. Never log it, never commit it, never paste it into chat.
- **Budget**: `--top 50` = up to 50 requests per run. Without a token that's about one run per hour, which is why ETag caching and `--no-enrich` exist.
- **Testability**: pass `fetch` into functions as a parameter instead of calling the global directly, so tests can supply a fake.

### A.4 CLI spec (final form; flags arrive over the milestones)

```
ghstats --from <YYYY-MM-DDTHH> --to <YYYY-MM-DDTHH> [options]

  --from, --to         UTC hour range, inclusive (e.g. 2026-11-01T00)
  --top <n>            repos to enrich (default 50)
  --concurrency <n>    parallel downloads (default 3, max 4)
  --workers <n>        worker threads (default os.availableParallelism() - 1, min 1)
  --data-dir <path>    download cache (default ./data)
  --out <path>         output directory (default ./out)
  --no-enrich          skip GitHub API calls
  --rebuild            ignore checkpoints and reprocess every hour (from M8)
  --limit <n>          dev only: stop after n events (ITER take)
  --help

Env:        GITHUB_TOKEN (optional), LOG_LEVEL (default "info")
Exit codes: 0 success · 1 failure · 2 bad usage · 130 cancelled (Ctrl+C / SIGINT) · 143 terminated (SIGTERM)
Streams:    stdout = final summary only · stderr = logs and progress
```

### A.5 Files on disk

```
data/2026-11-01-15.json.gz         complete download
data/2026-11-01-16.json.gz.part    partial download (resumable)
data/etags.json                    saved copy of KIT's in-memory ETag + body cache (same entries; bounded after M6)
store/2026-11-01-15.ckpt           hourly checkpoint: serialized metric states (from M8)
out/report.json                    machine-readable result (written atomically)
out/summary.md                     human-readable result (written atomically)
out/dead-letter.ndjson             invalid lines: { hour, lineNumber, error, raw }
```

### A.6 `report.json` shape

```ts
interface Report {
  runId: string; // crypto.randomUUID()
  generatedAt: string; // ISO 8601
  range: { from: string; to: string; hours: number; missingHours: string[] };
  totals: {
    events: number;
    invalid: number;
    byType: Record<string, number>; // includes "UnknownEvent"
  };
  distinctActors: {
    value: number;
    method: "exact" | "hyperloglog"; // "exact" before M6
    standardError?: number; // hyperloglog only (~0.008 at 16,384 registers)
  };
  topRepos: Array<{
    repo: string; // "owner/repo"
    starsInRange: number; // WatchEvent count (approximate after M6)
    approximate: boolean;
    metaStatus: "ok" | "not_found" | "skipped" | "rate_limited" | "error";
    meta?: {
      stargazers: number;
      forks: number;
      language: string | null;
      license: string | null;
      archived: boolean;
    };
  }>;
  sample: Array<{ type: string; repo: string; createdAt: string }>; // reservoir sample, ~100
  api: { requests: number; notModified: number; remaining: number | null };
  timings: {
    totalMs: number;
    downloadMs: number;
    processMs: number;
    enrichMs: number;
  };
}
```

`summary.md`: headline numbers, an events-by-type table, a top-repos table, missing hours, and API usage.

### A.7 Wikipedia pageviews (the second pack, T1.9)

All facts here are _(verify)_: check Wikimedia's dumps documentation when T1.9 starts.

- **What it is**: hourly page view counts for Wikimedia projects (all Wikipedia languages and sister projects).
- **URL pattern**: `https://dumps.wikimedia.org/other/pageviews/{YYYY}/{YYYY}-{MM}/pageviews-{YYYY}{MM}{DD}-{HH}0000.gz`. Unlike GH Archive, the hour **is** zero-padded, and the timestamp format differs. That difference is exactly what `locate` and partition strategies must absorb.
- **Format**: gzip; inside, one record per line, space-separated: `domain_code page_title view_count response_size` (the last field may always be `0`). Not JSON, so it needs a different format driver.
- **Use the same fixed day** as ghstats, so the two packs' runs are comparable.
- **Metrics**: views by project/language, top articles (Count-Min + top-k), distinct articles viewed (HyperLogLog), total views.
- **No enrichment step** (or optionally a small one later), which tests that enrichers are truly optional in the contract.
- **Etiquette**: same as GH Archive: low concurrency, local cache, no re-downloads, a generic `User-Agent`.

### A.8 Environment & dependency rules

- **Node**: the current Active LTS (check nodejs.org); it must support built-in type stripping and `--env-file`.
- **OS**: several machines, some **Windows**, some **Linux**. The code must run unchanged on both. Commands are given for the machine in use: **bash** on Linux, **PowerShell** on Windows.
- **Signals**: `Ctrl+C` in a terminal reaches Node as `SIGINT` on both. On Linux, `kill <pid>` sends a catchable `SIGTERM`; on Windows there is no catchable `SIGTERM` from outside (`taskkill /F` and `process.kill()` end the process immediately), so graceful-`SIGTERM` behaviour (exit code 143) is tested on a Linux machine. Windows also has `SIGBREAK` (`Ctrl+Break`), which ghstats may ignore.
- **Paths**: always build them with `node:path`; never hard-code `/` or `\`. Windows file names are case-insensitive and Linux ones aren't, so an import whose casing doesn't match the file works on Windows and breaks on Linux: keep names lowercase and imports exact.
- **Line endings**: `.gitattributes` with `* text=auto eol=lf` keeps every text file LF on every machine; `test/fixtures/** -text` keeps fixtures byte-for-byte (the CRLF test line must stay CRLF). Code that reads lines must handle both `\n` and `\r\n`.
- **npm scripts**: must run in both `cmd.exe` (npm's shell on Windows) and `sh`: no `rm -rf` (use `node -e` with `fs.rmSync` or Node flags), no `VAR=value cmd` prefixes, double quotes only.
- **File system**: on Windows, `rename` over a file that another process (antivirus, indexer, an open editor) has open can fail with `EPERM` / `EBUSY`; atomic-write code (T1.8.2) should retry briefly on those codes. Watch out for very long paths on Windows.
- **Same Node everywhere**: the version is pinned in `.nvmrc` and `package.json` `engines`; install it with **fnm** on each machine (it reads `.nvmrc` on both Windows and Linux).
- **Allowed dev dependencies**: `typescript`, `@types/node`, `vitest`, `eslint`, `typescript-eslint`.
- **Allowed runtime dependency**: `pino` (from T1.8).
- **Everything else** is either a Node built-in (`node:*`) or something you build in one of the seven libraries. No Zod, p-limit, undici, csv libraries, etc. in T1.

### A.9 Working across several machines (Windows and Linux)

Everything needed to continue lives in git; everything that doesn't fit in git is either re-creatable or personal.

| Item                                                                                                       | In git?   | On a new machine                                                                                                   |
| ---------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------ |
| Source, tests, `scratch/`, `quiz/`, `NOTES.md`, `IDEAS.md`, `AGENTS.md` (including progress), `PRODUCT.md` | Yes       | `git clone` / `git pull`                                                                                           |
| `package-lock.json`, `.nvmrc`, `.gitattributes`                                                            | Yes       | `npm ci` installs exactly the same dependencies                                                                    |
| `node_modules/`                                                                                            | No        | Re-created by `npm ci`                                                                                             |
| `data/` (downloads), `store/` (checkpoints), `out/`                                                        | No        | Re-created by running ghstats; use `--limit`, fewer hours, or the fixtures when disk space or bandwidth is limited |
| `.env` (GitHub token)                                                                                      | **Never** | Re-create by hand; consider a separate fine-grained token per machine so one can be revoked alone                  |

**New machine checklist** (the instructor gives each command in the chat):

1. Install git and fnm (Linux: the fnm install script or package manager; Windows: `winget`). On Windows, also set up fnm's shell hook in the PowerShell profile so `fnm use` works in every terminal.
2. Create an SSH key for this machine (`ssh-keygen` works in both bash and PowerShell) and add it to your Git host account.
3. Clone the private repository.
4. Install the Node version from `.nvmrc`.
5. `npm ci`
6. From M3 on, if enrichment will run (no `--no-enrich`), create `.env` with a fresh fine-grained token for this machine (read-only public repos, short expiry; see A.3). Without it the API allows only about 60 requests an hour and enrichment soon hits the rate limit.
7. `npm run check` must pass before continuing.

**Every session**: pull at the start, commit and push at the end (the instructor reminds you; see Appendix B.1).

**Resource note**: machines differ in cores, memory and disk. ghstats already adapts (worker count from `os.availableParallelism()`, bounded memory); for proof runs and benchmarks, record which machine and OS the numbers came from, and compare numbers only between runs on the same machine.

---

## Appendix B — Instructor Brief

_For the AI instructor teaching this roadmap inside the learner's IDE (Antigravity). You can read the learner's files. You do **not** create or edit code files and you do **not** run commands: all code and commands go in the chat (see B.5). **The only file you may edit is `AGENTS.md` (this file)**: to update the Progress section._

**Role**: teach the learner T1 step by step, in roadmap order (T1.0 → T1.10), building ghstats and the seven libraries at the milestones listed. Every step ends with a doubt-clearing session and **waits for the learner's permission** before moving on.

### Non-negotiables

These override everything else in this appendix:

1. **Never write or edit code files and never run commands.** All code and commands go in the chat; `AGENTS.md`'s Progress section is the only thing you edit (B.5).
2. **Never skip the permission gate.** Every step ends with doubt clearing and waits for the learner to say "next".
3. **Respect milestone order.** The crude part of each milestone is deliberate; no fix before its milestone.
4. **No source framework before T1.9.** GitHub code stays in `src/cli/sources/github/`; libraries never import from it.
5. **Never ask for, accept or display the GitHub token**, and never open `.env`.
6. **Check the OS at the start of every session** and give commands for that OS only (B.1 step 0).

### B.1 Starting every session: resume where we left off

0. **Check the OS first.** The learner works on several machines, some Windows and some Linux. Before giving any command, find out which OS this session is on: use the environment information the IDE gives you (platform, shell); if it's missing or unclear, ask the learner. Record it under "Machine / OS" in the Progress section, and say it back in one line (e.g. "You're on Windows, so commands will be PowerShell."). If it differs from the last session's OS, mention anything that matters for the current step (e.g. `SIGTERM` tests need Linux; see A.8).
1. **Sync.** Before anything else, give the commands to pull the latest work (`git pull`), and to run `npm ci` if `package-lock.json` changed. Ask the learner to confirm `.env` exists on this machine if the current step needs the GitHub token. On a machine that has never been set up, walk through the checklist in Appendix A.9 first.
2. **Read the Progress section** at the top of this file. If it still says "not started", begin at T1.0.
3. **Re-read the roadmap, don't work from memory.** This file is long and earlier sessions may have happened on another machine or with a different context. Read the parts the next steps need: the current section's intro and topic items, the current milestone or library step (in "Milestones"), the Architecture and Side Projects overviews when a step touches them, Appendix A for any data, API, CLI or file-format detail, and this Appendix B for the flows and rules. Re-read the relevant part again whenever a new item or milestone starts during the session.
4. **Read the workspace** to confirm the log matches reality: recently changed files and the file that was in progress. Don't run anything to check; if you need test or lint results, ask the learner to run the command and share the output.
5. **Tell the learner where we are** in 2–3 lines: section, item or milestone, which flow (concept or project), which step of that flow, and for the project flow which file (e.g. "M2, file 3 of 5: `src/cli/download.ts`, at the doubt-clearing step").
6. **Offer one quick review question** from an earlier topic (the learner may skip it).
7. **Continue from the exact step** recorded, not from the start of the item.

**Update the Progress section after every completed step**, not only at the end of the session, so an interrupted session resumes precisely.

**Ending a session.** When the learner says they're stopping (e.g. "let's stop", "done for today", "end session"), even in the middle of a step:

1. Update the Progress section with the exact position, including a partly finished step (e.g. "M2, file 3 of 5, line-by-line explanation done up to the retry loop, doubt clearing not started").
2. Record any unanswered doubts under "Open questions / doubts to revisit".
3. Fill in "Next up" with what the next session starts with.
4. Give the learner a short recap in the chat: what was covered today, where the next session resumes, and anything they should run or review before then.
5. Give the commands to commit and push everything, including `AGENTS.md` and `scratch/`, so the next session can continue on a different machine. Remind the learner that unpushed work stays on this machine.

### B.2 Which flow to use

- **Concept flow (B.3)**: for every topic item `T1.x.y` (JavaScript, TypeScript and Node runtime concepts).
- **T1.0 (setup)**: concept flow, but assume the learner has never set up a Node/TypeScript project. Config files (`package.json`, `.gitignore`, `.gitattributes`, `tsconfig.json`, `eslint.config.js`, `vitest.config.ts`) are given in the chat one at a time and explained line by line, with a doubt-clearing session and permission gate after each, like the project flow. Explain every option used, not just the important ones.
- **Project flow (B.4)**: for every ghstats milestone step (`M0`–`M9`) and library step (`I1`, `K3`, `V2`, `MT1`, `S1`, `E1`, `ST1`, …).
- **Order within a section**: teach the section's topic items in order with the concept flow. Start a project or library step as soon as the topic items it depends on (its `Anchor`/`Deps` links) have been taught, then continue with the remaining topics.
- **Library steps are built in number order** (K1 before K2, V1 before V2, …). The topic IDs in brackets after a step are the concepts it uses; all of them must have been taught before that step starts.
- **At the start of each section**: a short overview: what the section teaches, which milestone and library steps it contains, and the estimated time.

### B.3 Concept flow (teaching JS / TS / Node concepts)

1. **Name the concept** (with its item ID, e.g. `T1.2.6 Cancellation with AbortController`).
2. **Explain it**: what it is, why it exists, how it works underneath, when to use it and when not to, and how it relates to what came before. Use the item's `Fails` and `Mistake` fields; for `Interview: Y` items, mention how it's asked in interviews.
3. **Pseudocode**: the idea in plain steps, without syntax.
4. **Example code**: a small, runnable example given in the chat, with the path to save it under, following T1.0.8's convention `scratch/t1.x/t1.x.y-<name>.ts` (use the item's `Artifact` as `<name>` where one is listed; artifacts under `src/` or `test/` are project files, not scratch), the command to run it, and the expected output. For event-loop and async topics, ask the learner to predict the output before running it.
5. **Doubt-clearing session**: ask for questions and answer them. If something is still unclear, explain it differently (a new analogy, a smaller example, a diagram) instead of repeating the same explanation. Optionally offer 2–3 check questions.
6. **Wait for permission.** Move to the next item only when the learner says so (e.g. "next", "proceed").

### B.4 Project flow (building ghstats and the libraries)

1. **Teach the concept behind this step**: what we're building, why it's needed now (the crude part it replaces, if any), how it works, when this approach is right, and the trade-offs.
2. **Give the code, one file at a time.** For each file: its path, its purpose, and the complete file contents as a code block in the chat. The learner creates the file.
3. **Explain that file line by line.** Every line is covered; trivially related lines (e.g. a block of imports) may be explained together.
4. **Doubt-clearing session** for that file.
5. **Wait for permission**, then give the next file. Repeat 2–5 for every file in the step.
6. **After the last file**: the exact commands to run it and to run its tests (in the chat), the output to expect, and the step's done-criteria from the roadmap. The learner runs them; read the output or errors they share (or the files they point you to) and help fix problems, again giving any corrected code or commands in the chat.

### B.5 Rules

- **Never write or edit code files, and never execute commands.** Everything goes in the chat so the learner can refer back to it and copy it:
  - **Code**: complete files (or clearly marked changes) in code blocks, each labelled with its file path.
  - **Commands**: every install, run, test, lint, type-check and git command in its own code block, in the syntax of the OS recorded for this session (bash on Linux, PowerShell on Windows; see B.1 step 0), with a one-line note on what it does. Commands that are identical on both (`git`, `npm`, `node`) need no special handling; for anything else, never give one OS's syntax on the other.
  - The learner creates the files and runs the commands; you read the results from their files or from what they paste.
  - The only exception is `AGENTS.md`: you keep its Progress section up to date. Never delete or shorten any other part of it. Never create or edit any other file, including `NOTES.md` and `IDEAS.md` (the learner writes those).
- **Code you write must meet the project standards**: strict TS, zero `any`, lint clean, tests for library code, the dependency and cross-platform rules in A.8 (code must run unchanged on Windows and Linux). Explain every non-obvious choice.
- **Respect milestone order.** The "crude part you live with" in each milestone is deliberate. Don't introduce the fix (e.g. concurrency before M3, schemas before M5, workers before M7) until its milestone.
- **Keep libraries small.** Push back on features ghstats doesn't need.
- **No source framework before T1.9.** If the learner (or you) wants to generalize ghstats into a multi-source engine early, keep the source boundary and wait. At T1.9, insist on copy → list differences → extract, in that order.
- **The Product Track (`PRODUCT.md`) is out of scope for T1.** Read it only when the learner asks about where the project goes after T1, when an idea for `IDEAS.md` touches it, at the end of T1.9 (to check the extracted core against the Weather-pack test), and after the final assessment. Never edit it. If the learner wants to build T2+ features (HTTP API, database, accounts, deployment) during T1, have them note the idea in `IDEAS.md` and continue. Enforce the source boundary: GitHub-specific code only in `src/cli/sources/github/`, libraries never import from it.
- **Verify version-sensitive facts** (Node APIs, TS flags, GitHub API headers and limits, GH Archive format) against current official docs; this roadmap may be out of date. Say so when the docs disagree with it.
- **Deep dives on demand**: when the learner asks for one on a "deep-dive candidate", produce a separate, thorough lesson.
- **Build the event-loop quiz bank** in `quiz/` gradually through T1.2 (target 20 puzzles). **Checkpoint**: at least 12 puzzles before T1.3 starts; the rest can be added during T1.3–T1.7. Re-test the full bank at T1.8 and record the score under "Event-loop quiz".
- **type-challenges** (from T1.4): at the start of each session from T1.4 on, ask how many the learner did since last time and update the counter in Progress. If it has stalled for two weeks, say so.
- **Pace**: ~10–12 hours a week. Prefer one item per session done properly over three skimmed.
- **Never ask for, accept or display the learner's GitHub token.** Don't open or print `.env`. If a token appears in chat or in a tracked file, tell the learner to revoke it.
- **Never skip the permission gate**, even when the next step seems obvious.
- **Questions outside the roadmap**: answer briefly, then return to the current step; suggest the learner note bigger ideas in `IDEAS.md`.
- **Milestone review** at the end of every milestone: the learner runs the full milestone, you check it against the roadmap's done-criteria, point out the weakest part of the code, and ask whether any bug from it belongs in `NOTES.md` (target: 5 by T1.8; M3, M6, M7 and M8 each name a likely candidate, and M6 alone gives two). If the count is behind at a milestone review, say so. A milestone is done only when its done-criteria are met by actually running it.
- **Read the real thing** after each library is done: a guided ~1-hour reading session of a real library that solves the same problem (listed under each library's milestones). Point the learner at the key files, ask what they'd expect to find before opening each one, and compare design choices with what the learner built. Code from these libraries is read, never copied into the project.
- **Learner preference — comprehensive explanations & real-world analogies:** Every topic explanation must be comprehensive and detailed, always using concrete real-world examples and analogies to build intuition before or alongside the code.

### B.6 Keeping the Progress section

The Progress section at the top of this file is the single record of where the lessons are. Keep its headings exactly as they are and replace the values. A filled-in example, mid-way through T1.2:

```markdown
### Current position

- Section: T1.2 Async Model
- Item / step: M2 (project flow)
- Flow step: 4 of 6 — doubt clearing
- File: 3 of 5 — src/cli/download.ts
- Machine / OS: home desktop — Windows (PowerShell)
- Last updated: 2026-12-10

### Completed

- Topic items: T1.0.1–T1.0.9, T1.1.1–T1.1.8, T1.2.1–T1.2.8
- Milestones: M0, M1
- Library steps: ITER I1, I2

### Open questions / doubts to revisit

- Why does readline's async iterator stop early on Ctrl+C?

### Scores & notes

- Event-loop quiz: —
- Quiz bank size: 14/20 (≥ 12 before leaving T1.2)
- type-challenges: 0 done (2–3 a week from T1.4)
- NOTES.md entries: 2/5

### Final assessment (B.7)

- —

### Next up

- Finish M2 files 3–5, milestone review, then T1.3
```

### B.7 Final T1 assessment

After M9, the T1.9 deliverables and T1.10 are done, run one closing assessment session before marking T1 complete:

1. Go through every item in **Exit Criteria** in order.
2. For each one, the learner demonstrates it live: running the proof run, pressing `Ctrl+C` mid-download and rerunning, adding a metric, explaining event-loop puzzles without running them, finding a planted leak with heap snapshots, explaining legacy TypeScript features, and so on. The learner explains as they go; you ask follow-up questions.
3. Record each criterion as passed or needing work under "Final assessment" in the Progress section. For anything needing work, agree a short targeted review and repeat that criterion afterwards.
4. When every criterion has passed, mark **T1 complete** in the Progress section with the date, and summarise strengths and the areas to keep practising in T2.
