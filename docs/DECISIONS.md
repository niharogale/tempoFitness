# Decisions

A log of architectural decisions and the questions still open.

**Status values:** *Proposed* (waiting for the owner), *Accepted*, *Superseded*. Accepted entries are not rewritten. A change of direction gets a new entry that links to the old one.

| ID | Decision | Status | Decide by |
| --- | --- | --- | --- |
| [001](#adr-001-store-data-on-the-device-first) | Store data on the device first | **Accepted** 2026-12-24 | |
| [002](#adr-002-use-a-python-server-only-where-one-is-needed) | Use a Python server only where one is needed | Proposed | M1.4 |
| [003](#adr-003-the-model-proposes-and-code-decides) | The model proposes and code decides | Proposed | M1.3 |
| [004](#adr-004-build-a-structured-parser-before-the-llm) | Build a structured parser before the LLM | Proposed | M1.3 |
| [005](#adr-005-expo-sdk-58-starting-in-expo-go) | Expo SDK 58, starting in Expo Go | **Accepted** 2026-12-24 | |
| [006](#adr-006-plain-sql-without-an-orm) | Plain SQL without an ORM | **Accepted** 2026-12-24 | |
| [007](#adr-007-store-weight-as-entered) | Store weight as entered | **Accepted** 2026-12-24 | |
| [008](#adr-008-device-generated-ids-and-soft-deletes) | Device-generated IDs and soft deletes | **Accepted** 2026-12-24 | |
| [009](#adr-009-copy-nutrition-values-into-each-log-entry) | Copy nutrition values into each log entry | Proposed | M4 |
| [010](#adr-010-import-usda-data-instead-of-calling-the-api) | Import USDA data instead of calling the API | Proposed | M4 |
| [011](#adr-011-supabase-for-accounts-and-cloud-data) | Supabase for accounts and cloud data | Proposed | M3 |
| [012](#adr-012-keep-offline-logging-and-cloud-interpretation-separate) | Keep offline logging and cloud interpretation separate | **Accepted** 2026-12-24 | |

---

## ADR-001: Store data on the device first

**Status.** Accepted by the owner on 2026-12-24. This departs from the original brief, which planned SQLite for later.

**Context.** The brief lists SQLite for *eventual* offline support, which implies that a server database comes first. But logging happens in gyms, where signal is often poor, and speed is the main product promise.

**Decision.**

1. SQLite on the phone is the source of truth from Milestone 1. Manual logging never depends on a network connection.
2. A basic export of all data arrives in M1.2, when real workouts are first logged.
3. Cloud backup and sync arrive in Milestone 3.
4. The local data model is compatible with sync from the first migration: globally unique IDs, UTC timestamps, recorded deletions, and versioned migrations. The rules are in [ARCHITECTURE.md](ARCHITECTURE.md#ready-for-sync).
5. Business logic is kept apart from SQLite using plain functions and one-way imports, not a repository framework.

**Why.** Every tap is a local write, so logging is instant and works offline. The first milestone needs no server, accounts, or hosting. Adding offline support to a server-first app later would mean rewriting how every screen reads and writes data. Leading workout apps also log locally and sync to a cloud account; Tempo reaches the same design in a different order.

**Not built yet.** Upload queues, per-row sync status, revision numbers, and device IDs. Their shape depends on the sync mechanism (Q-10), and a migration can add them. The rules in point 4 are different: they are cheap now and painful to add once real data exists.

**Costs.** Sync is hard, and this decision commits us to it. Until M3, data lives on one device, protected only by exports the user makes. Business logic lives in TypeScript rather than Python.

**Alternatives.**
- *Server first, offline later:* simpler to reason about and has one copy of the data, but it needs accounts immediately and makes each set depend on the network.
- *Server first with a local cache:* reads work offline, but offline writes bring back most of the difficulty of sync.

## ADR-002: Use a Python server only where one is needed

**Context.** With data on the phone, much of the server's usual work disappears. It is fair to ask whether Python is still justified.

**Decision.** Keep FastAPI, for interpretation (M1.4) and food search (M4). Do not build workout endpoints that only pass data through.

**Why.** The LLM key must stay on a server. Python suits evaluation and food data processing, and the owner proposed it.

**Costs.** Two languages, two toolchains, and a contract that must stay aligned. From M1.4, the Pydantic models are the source of truth, and TypeScript types are generated from the API's OpenAPI schema.

**Alternatives.**
- *Supabase Edge Functions in TypeScript:* one language and no server to host. This is the strongest alternative, and the better choice if shipping with the fewest moving parts mattered more than using Python.
- *Calling the LLM from the app:* ruled out, because the key could be extracted.

## ADR-003: The model proposes and code decides

**Decision.** The LLM returns proposed actions that contain references such as `same_as_previous`. Deterministic code resolves, validates, and saves them after the user confirms.

**Why.** The model cannot invent a past weight, user history stays on the phone, and each failure can be traced to a single stage.

**Costs.** The resolver is real code to write and test. New kinds of phrases may need a schema change.

**Alternatives.**
- *Give the model history and accept final values:* less code, but errors look plausible and more private data is sent.
- *Let the model call tools that write data:* ruled out by the engineering principles.

## ADR-004: Build a structured parser before the LLM

**Decision.** M1.3 adds a small hand-written parser for compact input such as `bench 135x8x3`. The LLM comes in M1.4 and handles what the parser cannot.

**Why.** The review, undo, and correction experience can be built and tested without network calls or cost. The parser is a baseline that shows how much the LLM really adds. It also works offline.

**Costs.** Two interpreters to maintain. The parser must stay small: when input goes beyond compact notation, the answer is the LLM, not more rules. If data shows it adds little, remove it.

**Alternative.** *LLM only:* less code, but free text would never work offline and there would be nothing to compare against.

## ADR-005: Expo SDK 58, starting in Expo Go

**Decision.** Use Expo SDK 58 (React Native 0.88) with Expo Router. Develop in Expo Go until a feature needs a native module that it lacks.

**Why.** It is the current stable release. Expo Go supports it and includes `expo-sqlite`, so no native build is needed at first. That matters on WSL2, where the iOS simulator cannot run.

**Costs.** Expo Go supports only the latest SDK, so an SDK 59 release may force an upgrade or a move to development builds. Voice will need a development build in any case.

**Alternatives.** *Flutter* or *native Swift and Kotlin:* both are capable, but they give up TypeScript or double the work.

## ADR-006: Plain SQL without an ORM

**Decision.** Write SQL by hand in `src/db/`, with numbered migrations tracked by SQLite's `user_version`.

**Why.** Five tables do not justify another layer, and SQL is worth learning directly.

**Costs.** Row types are maintained by hand, and mistakes appear in tests rather than at compile time.

**Alternative.** *Drizzle:* typed queries and generated migrations, with good Expo support. Reconsider it if keeping types aligned becomes a repeated source of bugs.

## ADR-007: Store weight as entered

**Decision.** Store the number and unit the user entered. Convert only to compare or display.

**Why.** Converting 135 lb to kilograms and back can show 134.99. People notice when their own numbers change.

**Costs.** Queries across units must convert first.

**Alternative.** *Store everything in kilograms:* simpler queries, but it creates rounding problems users can see.

## ADR-008: Device-generated IDs and soft deletes

**Decision.** Records get UUIDs on the device. Deleting sets `deleted_at` rather than removing the row.

**Why.** Offline devices can create records without coordinating. Soft deletes make undo simple now, and let a deletion reach other devices later.

**Costs.** Every query must exclude deleted rows, so that filter lives in one place. Account deletion must still remove rows permanently.

**Alternative.** *Auto-increment IDs and real deletes:* simpler today, but it would require migrating all user data before sync.

## ADR-009: Copy nutrition values into each log entry

**Decision.** A food log entry stores the nutrition values and source used at the time.

**Why.** History must not change when a food's data is revised.

**Costs.** Duplicated data. Correcting a wrong food does not fix past entries unless the user asks for that.

**Alternative.** *Calculate from the current food record:* no duplication, but past days would change without warning.

## ADR-010: Import USDA data instead of calling the API

**Decision.** Load Foundation Foods, SR Legacy, and FNDDS into Postgres and search them there.

**Why.** The API is limited to 1,000 requests per hour per IP address, which all users would share. Importing also gives control over search ranking. The data is public domain.

**Costs.** An import script to maintain, and data that must be refreshed.

**Alternatives.**
- *Call the API and cache results:* quick to start and reasonable for a prototype, but limited in scale and ranking.
- *A commercial food API:* better coverage of brands and restaurants, at the price of fees and restrictions on storing data.

## ADR-011: Supabase for accounts and cloud data

**Decision.** Use Supabase Auth and Postgres from Milestone 3.

**Why.** It provides sign-in, standard Postgres, and Row Level Security without running them ourselves. The data can be moved to any Postgres host.

**Costs.** Authentication is the part that would be hard to replace. Security policies need their own tests.

**Alternatives.** *Firebase:* has offline sync built in, but its document model suits this relational data poorly. *Self-managed Postgres and auth:* more control and much more responsibility.

## ADR-012: Keep offline logging and cloud interpretation separate

**Status.** Accepted by the owner on 2026-12-24.

**Context.** Manual logging must work offline. AI interpretation may need a connection. If the two are mixed, a slow or failed request can block the feature that must always work.

**Decision.** Interpretation is an optional way to *prepare* an entry. It has its own module and its own failure states. It meets manual logging at one point only: the command that saves an entry. Logging code never imports interpretation code.

**Why.** The app stays fully useful with no network, no consent to AI, or no server at all. Each side can be tested and changed alone.

**Costs.** Input behaves slightly differently online and offline, and the interface has to make that clear.

**Alternative.** *Send all text through the server:* one consistent path, but even `bench 135x8` would need a connection.

---

## Open questions

Each has a recommendation, but the owner decides.

| ID | Question | Recommendation | Needed before |
| --- | --- | --- | --- |
| Q-04 | What is the default unit? | Follow the phone's region, changeable in settings | M1.2 |
| Q-05 | Where does the exercise list come from? | About 60 hand-picked exercises with aliases, plus custom ones. This avoids licensing questions | M1.2 |
| Q-06 | When does a workout end? | The first set starts it and the user ends it. After four idle hours, ask before adding to it | M1.2 |
| Q-07 | Which LLM provider, and what monthly budget? | Compare two or three small, fast models on our own cases. Set a hard spending limit | M1.4 |
| Q-08 | What does "verified" nutrition mean? | Avoid the word in the app and name the source. USDA's branded data comes from manufacturers, not USDA analysis | M4 |
| Q-09 | Are packaged foods and barcodes in the MVP? | Decide from tester feedback after M3. Packaged food is common, but the dataset is about 3 GB | M4 |
| Q-10 | How will sync work: built by us, or a sync service? | Research when M3 is next. With one user on one or two devices, "last write wins" may be enough. The choice must leave room for a web app that reads the same cloud data | M3 |
| Q-11 | Can users set nutrition targets? | Yes, entered by the user. The app does not recommend any | M4 |
| Q-12 | Which countries and minimum age at launch, and what privacy rules follow? | Start with one country and adults only. Get qualified legal advice before a public release | M3 |
| Q-13 | Must every interpreted entry be confirmed before saving? | Yes in M1. Revisit with data: saving clear entries immediately, with undo, would be faster | After M1.4 |
| Q-14 | How will the app make money, given that LLM use costs money per request? | Measure the cost per active user first | M8 |

### Answered

| ID | Question | Answer | Date |
| --- | --- | --- | --- |
| Q-01 | Which phone will be used for development? | A physical iPhone, starting with Expo Go | 2026-12-24 |
| Q-02 | Is on-device storage first approved? | Yes, with export in M1.2 and sync in M3. See ADR-001 | 2026-12-24 |
| Q-03 | Which kinds of sets does M1 support? | Reps with weight, or bodyweight. Timed, assisted, and cardio sets are left out | 2026-12-24 |
| Q-15 | Where will the repository be hosted? | GitHub. The owner creates the repository | 2026-12-24 |
