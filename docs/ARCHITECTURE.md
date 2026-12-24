# Architecture

Status: nothing here is built. The overall direction, on-device data first, is accepted. [DECISIONS.md](DECISIONS.md) shows the status and reasoning of each choice.

## The main idea

**The phone owns the data. The server does only what a phone cannot do safely or well.**

Logging has to be instant and has to work in a basement gym with no signal, so entries are written to SQLite on the device. A server is needed to hold the LLM key, to serve a food database that is too large to bundle, and later to back up and sync data.

## System overview

```mermaid
flowchart LR
  subgraph Phone["Phone (Expo, TypeScript)"]
    UI[Screens and input bar]
    Grammar[Structured text parser]
    Resolver[Resolver]
    Domain[Validation and commands]
    DB[(SQLite)]
    UI --> Grammar --> Resolver
    Resolver -->|review card| UI
    UI -->|confirmed or manual entry| Domain --> DB
    DB --> UI
  end
  subgraph Server["Server (FastAPI, Python), from M1.4"]
    Interpret[Interpretation endpoint]
    Foods[Food search, M4]
  end
  LLM[LLM provider]
  Cloud[(Supabase Auth and Postgres, M3)]
  UI -->|text| Interpret --> LLM
  Interpret -->|proposed actions| Resolver
  UI --> Foods --> Cloud
  DB <-->|sync, mechanism undecided| Cloud
```

The interpretation endpoint has no connection to user data. It cannot write a workout even if the model misbehaves or the input contains a prompt injection.

## Components

| Component | Responsible for | Not responsible for |
| --- | --- | --- |
| Screens | Display, input, navigation | Business rules, SQL |
| Structured text parser | Turning input such as `bench 135x8x3` into proposed actions, offline | Free-form language |
| Interpretation endpoint | Turning free text into proposed actions, validating their shape | Reading history, resolving references, saving |
| Resolver | Matching exercise names, filling in "same weight", finding gaps | Saving |
| Domain | Validation rules, calculations, commands | Knowing where input came from |
| Database layer | Queries, migrations, transactions | Business rules |

## Planned repository layout

Directories are created when their milestone needs them.

```
apps/mobile/
  src/app/          Expo Router screens
  src/features/     UI and hooks, grouped by feature
  src/domain/       Pure TypeScript: types, validation, resolver, parser
  src/db/           SQLite connection, migrations, queries
services/api/       FastAPI service (M1.4)
evals/              Language-neutral evaluation cases (M1.3)
docs/
```

The mobile app and the API are two separate projects in one repository. No monorepo tooling is needed for that.

### Keeping business logic apart from SQLite

| Layer | Contains | May import |
| --- | --- | --- |
| `domain` | Types and rules, such as what makes a set valid | Nothing from the other layers |
| `db` | SQL, migrations, and conversion between rows and domain types | `domain` |
| `features` | Commands that combine the two, and the UI for them | `domain`, `db` |
| `app` | Screens and navigation | `features` |

A lint rule enforces these imports.

A command such as "log these sets" follows three steps: check the input with a `domain` function, build the records with IDs and the current time, and save them with a `db` function in one transaction.

These are plain functions. There are no repository interfaces, base classes, or dependency injection, because there is only one database. The one shared type is a small description of the database methods we call. Two things implement it: `expo-sqlite` in the app, and Node's SQLite in tests.

### Offline logging and cloud interpretation

These are separate concerns that meet only at the save command ([ADR-012](DECISIONS.md#adr-012-keep-offline-logging-and-cloud-interpretation-separate)).

| Way of logging | Network | If it is unavailable |
| --- | --- | --- |
| By hand | Never needed | Always available |
| Structured text, such as `bench 135x8` | Never needed | Always available |
| Free-form text | Needed | The text is kept, and the other two still work |

The logging feature does not know that interpretation exists. Removing the interpretation module would leave a complete app.

## How text becomes a saved set

```mermaid
sequenceDiagram
  participant U as User
  participant A as App
  participant S as API
  participant L as LLM
  participant D as SQLite
  U->>A: "bench 135 for 8, then same weight for 6"
  A->>A: Structured parser: not fully understood
  A->>S: text, current exercise name, default unit
  S->>L: text and output schema
  L-->>S: structured output
  S->>S: Validate shape, check numbers against text
  S-->>A: proposed actions
  A->>A: Resolve exercise and "same weight"
  A->>U: Review card
  U->>A: Save
  A->>D: One transaction
  A->>U: Undo available
```

Five stages, each testable by itself:

1. **Interpret.** Text becomes proposed actions. The structured parser goes first. If it cannot account for the whole input, the LLM is used.
2. **Validate shape.** Pydantic rejects anything that does not match the schema.
3. **Resolve.** Ordinary code turns references into real values, or marks them as missing.
4. **Review.** The user confirms or corrects.
5. **Commit.** The same command that manual logging uses validates and saves.

## The AI boundary

The model translates language. It does not look things up, calculate, or decide.

It returns references, not answers. For the example above:

```json
{
  "actions": [
    {
      "type": "log_sets",
      "exercise": { "kind": "named", "text": "bench" },
      "sets": [
        { "reps": { "kind": "value", "value": 8 },
          "weight": { "kind": "value", "value": 135, "unit": null } },
        { "reps": { "kind": "value", "value": 6 },
          "weight": { "kind": "same_as_previous" } }
      ]
    }
  ],
  "unparsed": []
}
```

- `"bench"` is matched to an exercise by the resolver, using the catalog, aliases, and the user's own exercises.
- `same_as_previous` is filled in by the resolver from the preceding set or the active session.
- `unit: null` means the user did not say. The resolver applies their default unit.
- `unparsed` returns any text the model could not place, so that nothing is dropped silently.

This has three benefits. The model cannot invent a previous weight. The user's history never leaves the phone. And a failure can be traced to one stage.

There is no separate intent classification step. An action's `type` is the intent, which avoids a second model call.

### Safeguards

- **Grounding check.** Every number the model returns must appear in the text, as digits or words. One that does not is treated as missing.
- **No self-reported confidence.** Models are poorly calibrated about their own certainty. Ambiguity is detected by rules: a missing field, several matching exercises, or a value outside a plausible range.
- **Bounded cost.** Requests have an input length limit, a timeout, and at most one retry. Rate limits per user are required before anyone but the owner has access.

### Replacing the provider

One Python interface takes text and context and returns the validated structure. Each provider gets one small adapter. This is the only abstraction built ahead of need. It is justified because the evaluation has to compare providers anyway. No LLM framework is required.

## Data model

### Workouts (Milestone 1)

```mermaid
erDiagram
  exercise ||--o{ exercise_alias : has
  exercise ||--o{ session_exercise : "used in"
  workout_session ||--o{ session_exercise : contains
  session_exercise ||--o{ set_entry : contains
```

| Table | Main columns |
| --- | --- |
| `exercise` | `name`, `is_custom` |
| `exercise_alias` | `exercise_id`, `alias` (for example "bench", "rdl") |
| `workout_session` | `started_at`, `ended_at`, `local_date` |
| `session_exercise` | `session_id`, `exercise_id`, `position` |
| `set_entry` | `session_exercise_id`, `position`, `reps`, `weight_value`, `weight_unit`, `logged_at`, `batch_id` |

Every table also has `id`, `created_at`, `updated_at`, and `deleted_at`.

- **Weight** is stored exactly as entered, with its unit. 135 lb stays 135 lb instead of becoming 61.23 kg and back. Conversion happens only for comparisons. A null weight means bodyweight with nothing added.
- **`local_date`** records the calendar day the user experienced, so travel does not move a workout to another day.
- **`logged_at`** is when the set was performed or logged. `created_at` is when the row was made. They differ when a workout is entered afterwards.
- **`batch_id`** groups everything saved by one action, so undo can reverse it as a unit.
- **An active session** has no `ended_at`.

#### Rules in the database and rules in code

The database enforces only what must be true forever: links point to real rows, reps are whole and not negative, and a weight and its unit are both present or both absent. Tables use SQLite's `STRICT` mode, so a column rejects values of the wrong type.

Limits that may change, such as the largest plausible weight, live in `domain`. They are easy to adjust there, whereas changing a constraint in SQLite means rebuilding the table.

#### Ready for sync

These rules apply from the first migration.

- **IDs are UUIDs created on the device**, so records made offline on two devices never collide.
- **Built-in exercises have fixed IDs** written into the migration. If each phone generated its own, "Bench Press" would become a duplicate after sync.
- **Timestamps are UTC text** in one format, `2026-12-24T20:38:00.000Z`, which sorts correctly and is easy to read in an export.
- **Every change sets `updated_at`.** This helps to resolve conflicts, but phone clocks can be wrong, so sync must not rely on it alone.
- **Deletes set `deleted_at`.** A removed row could not tell another device that it was deleted.
- **Positions and names are not unique in the database.** Two offline devices may both add a third set. Sorting by position, then creation time, then ID handles that, whereas a unique constraint would make sync fail.
- **There is no user ID yet.** Before accounts there is one local user. M3 decides how local data joins an account.

#### Migrations

Migrations are a numbered list. SQLite's `user_version` records the last one applied. At startup the app runs any newer ones in order, each in a transaction that also updates the version, so a failure leaves the previous version intact.

If a migration fails, or the database is newer than the app, the app shows an error and leaves the data alone. It never resets the database to recover.

`session_exercise` exists because an exercise can appear twice in one session, and its order matters.

Routines are designed in Milestone 2, after the owner has used the app.

### Nutrition (Milestone 4, outline only)

- `food`: a food with nutrients per 100 g, its source, and its source ID.
- `food_portion`: household measures and their gram weights.
- `food_log_entry`: what was eaten, with a **copy** of the nutrition values at the time of logging.
- `saved_meal` and `saved_meal_item`: reusable meals and recipes.

The copy is deliberate duplication. If USDA revises a food next year, last month's totals must not change.

Calculation is plain arithmetic: grams × nutrient per 100 g ÷ 100. Rounding happens only for display, because rounding each item first makes totals drift. A nutrient missing from the source stays unknown and is not treated as zero.

## Nutrition data source

Figures below are from the USDA [API guide](https://fdc.nal.usda.gov/api-guide) and [downloads page](https://fdc.nal.usda.gov/download-datasets), checked on 2026-12-24.

The API allows 1,000 requests per hour per IP address and blocks the key for an hour when that is exceeded. All of Tempo's users would share one server IP, so searching the live API on each keystroke would not scale.

The data can be downloaded and is in the public domain:

| Dataset | Unzipped JSON | Contents |
| --- | --- | --- |
| Foundation Foods | 9 MB | Basic foods with detailed analysis |
| SR Legacy | 205 MB | Broad reference set, final release 2018 |
| FNDDS | 64 MB | Foods as eaten, including mixed dishes |
| Branded | 3 GB | Packaged products, from manufacturers |

The proposal is to import the first three into Postgres and decide on Branded separately (Q-09).

## Accounts and sync (Milestone 3)

- Supabase Auth issues tokens. FastAPI verifies them locally against Supabase's [public signing keys](https://supabase.com/docs/guides/auth/signing-keys), with the accepted algorithms fixed in code.
- Row Level Security is on for every user table. It is a second line of defense if application code forgets a filter.
- The sync mechanism is undecided (Q-10).

Until this milestone, data exists only on the phone. Losing the phone or removing the app loses the data, which is why a basic export comes in M1.2, alongside the first real workouts.

## Privacy and security

| Data | Handling |
| --- | --- |
| Workouts and food | On the device. In Postgres only once the user has an account |
| Text sent for interpretation | Sent only after consent. Not stored or logged by Tempo |
| Sent along with the text | Current exercise name and default unit only |
| Audio | Transcribed, then discarded |
| Provider keys | Server environment variables only |

- Choosing an LLM provider includes checking how long it retains data and whether it trains on it.
- Server logs hold request ID, latency, status, and token counts, not content.
- SQLite relies on the phone's own storage encryption at first. SQLCipher is available if that proves insufficient, but it does not work in Expo Go.

## Testing approach

| Layer | Approach |
| --- | --- |
| Domain | Fast unit tests |
| Database | A real SQLite engine in Node, running the real migrations |
| Screens | React Native Testing Library, for key flows |
| API | Pytest with a fake provider |
| Interpretation quality | The evaluation set, run on demand |

Tests in Node do not use `expo-sqlite` itself, so the write helper also gets a manual check on a device.

## Deliberately left out for now

- A global state library: SQLite plus React state is enough until shown otherwise.
- An ORM: there are five tables, and writing the SQL is worthwhile practice.
- Queues, caches, microservices, GraphQL, and event sourcing.
- Embeddings or vector search: alias matching comes first.
