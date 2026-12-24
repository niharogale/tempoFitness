# Roadmap

Milestones are ordered by dependency. Each one ends with something usable. Requirement IDs refer to [PRODUCT.md](PRODUCT.md), question IDs to [DECISIONS.md](DECISIONS.md#open-questions).

Only Milestone 1 is planned in detail. Later ones will be refined when they are next, using what was learned.

```mermaid
flowchart LR
  M0[M0 Plan] --> M1[M1 Text to workout]
  M1 --> M2[M2 Workout depth]
  M2 --> M3[M3 Accounts and sync]
  M3 --> M4[M4 Nutrition by hand]
  M4 --> M5[M5 Nutrition by text]
  M5 --> M6[M6 Dashboard]
  M5 --> M7[M7 Voice]
  M6 --> M8[M8 Release]
  M7 --> M8
```

## M0: Plan

- [x] Project documents written
- [x] Owner has approved the architecture and the M1.1 plan
- [x] Q-01 and Q-03 answered
- [x] Q-02 answered: on-device storage first is approved

## M1: Text-to-workout slice

The goal is to type a set in plain language and have it saved correctly, on top of manual logging that is good enough to use alone.

### M1.1 Foundation

Build the project skeleton and prove the full path from screen to SQLite with the smallest useful feature: listing exercises and adding a custom one.

In scope: git, the Expo app, linting, type checking, tests, CI, the SQLite connection, the migration runner, the five workout tables, five starter exercises, and one screen.

Out of scope: workout logging, search, styling, the server, and any AI.

Steps, each reviewed before the next:

1. Initialize git and commit the documents.
2. Create the Expo app and open it on the owner's iPhone.
3. Add strict TypeScript, linting with the layer rules, tests, and CI.
4. Add the database connection, write helper, and migration runner, with tests.
5. Add the first migration and starter exercises, with tests.
6. Add the exercise screen.

Done when:

*On the phone*

- The app shows the starter exercises, read from SQLite.
- A custom exercise added in airplane mode is still there after the app is force-closed and reopened.
- An empty exercise name is rejected with a clear message.

*Migrations*

- A new database reaches the latest version, and running migrations again changes nothing.
- A migration that fails partway leaves the previous version and data intact.
- A database newer than the app is refused, not modified.

*Data model*

- Tests prove that the database rejects a set without a parent, and a weight without a unit.
- Every new row has a UUID and UTC timestamps, and starter exercises have the same IDs on every install.
- Two writes started at the same time do not end up in one transaction.
- Foreign keys are confirmed to be enforced on the phone, not only in Node.

*Structure*

- Lint fails if `domain` imports React, `db`, or `expo-sqlite`.
- Lint, type checks, and tests pass locally and in CI.

Concepts: schema migrations, transactions, constraints, dependency direction.

### M1.2 Manual logging and export

Requirements W1, W2, W3, W5, W7, and a basic version of P1.

The export is one JSON file with every row of every table and the schema version, shared through the iOS share sheet. Restoring from it inside the app is not included.

Done when:

- A full workout can be logged in airplane mode.
- All data can be exported in airplane mode, and a test rebuilds an identical database from the file.
- Repeating the previous set takes one tap.
- A custom exercise can be created while logging.
- Any set can be edited or deleted, and the last save can be undone.
- Invalid values, such as negative reps, are rejected with a clear message.
- Closing the app mid-workout loses nothing.
- **The owner has logged three real workouts with it**, and the problems found are written down.

Concepts: separating domain logic from UI, commands, derived state.

### M1.3 Structured text and review

Requirements C3, C4, and C5, for workouts.

Add the input bar, a small deterministic parser, the resolver, the review card, and the first evaluation cases. No AI is involved.

This stage builds everything around the model before adding the model. It also gives the LLM a baseline to beat.

Done when:

- `bench 135x8`, `135x8x3`, and `8` (during an exercise) produce correct review cards.
- "Same weight" resolves correctly, and shows a gap when there is no earlier set.
- An ambiguous exercise name offers choices.
- Text the parser does not fully understand is never partly saved.
- Saving from text and saving by hand run the same command.
- At least 120 evaluation cases exist, and the parser's scores are recorded.

Concepts: parsing, union types, designing for ambiguity, test-set design.

### M1.4 Natural-language interpretation

Requirements C2 to C5, for workouts. Requires Q-07.

Add the FastAPI service, the LLM adapter, and its evaluation.

Done when:

- The LLM is compared with the M1.3 parser on the same cases, with results recorded.
- The targets in [EVALUATION.md](EVALUATION.md) are met, or the gap is documented and discussed.
- Malformed model output, timeouts, and lost connections each leave the text intact and manual logging usable.
- With no server configured, the app starts and all manual and structured logging works.
- Lint fails if logging code imports interpretation code.
- No API key is present in the app bundle.
- Logs contain no user text.
- The endpoint is reachable only by the owner.

Concepts: structured outputs, treating models as untrusted input, evaluation, API contracts.

## M2: Workout depth

Previous performance (W4), routines (W6), session history, exercise progress, and export extended to the new data (P1).

Done when:

- The last session's sets are visible while logging an exercise.
- A routine can be created from a past workout and started.
- The export includes routines and passes the same rebuild test as in M1.2.
- Progress shows recorded values. Anything calculated, such as an estimated one-rep max, is labelled as an estimate.

Concepts: SQL joins and indexes, query plans.

## M3: Accounts, backup, and sync

Sign-in, cloud storage, sync, account deletion (P2), AI consent (P3), and rate limits. This is required before anyone else uses the app. Requires Q-10 and Q-12.

Done when:

- The app still works without an account, except for features that need one.
- Workouts logged before signing in are uploaded once, without duplicates, even if the upload is interrupted.
- Data restores fully onto a second device.
- Phones on an older app version cannot corrupt data when the schema changes.
- Changes made offline on two devices merge by a documented rule, with tests.
- Automated tests show that one user cannot read or change another's data.
- Deleting an account removes its data.
- No text is sent for interpretation before consent.

Concepts: authentication versus authorization, Row Level Security, conflict resolution, idempotency.

**After M3: invite five to ten testers.**

## M4: Nutrition by hand

Requirements N1 to N5. Requires Q-08, Q-09, and Q-11.

Done when:

- Foods can be searched, logged by weight or household portion, and edited.
- Totals match values worked out by hand for a set of test meals.
- Changing a food does not alter past entries.
- Every value shows its source, and unknown nutrients are shown as unknown.
- Recent and frequent foods, and saved meals, work offline.

Concepts: importing data, full-text search, data provenance, snapshots.

## M5: Nutrition by text

Extends the M1 pipeline to food, and to messages that mix food and workouts (C1, C2, C4).

Done when:

- `two eggs and a cup of rice` produces two entries with values from the database.
- Vague amounts such as "a bowl" lead to a question.
- No nutrition value originates from the model, and a test enforces it.
- Food evaluation cases meet their targets, and workout scores have not dropped.

Concepts: entity matching, search ranking, regression testing for AI features.

## M6: Dashboard

Requirements D1 to D3. It comes this late because it only displays data that earlier milestones create. A plain Today screen exists from M4.

Done when:

- Today shows nutrition totals and workouts, and works offline.
- Days follow the user's local date across time zones and daylight saving changes.
- History stays smooth with two years of generated data.

## M7: Voice

Requirement C6. Speech becomes text, then follows the existing path. Starts only when text interpretation meets its targets. Requires a development build, because Expo Go cannot load additional native modules.

Done when:

- On-device and cloud transcription are compared using real gym recordings made with consent.
- The transcript can be seen and edited.
- Audio is discarded after transcription.
- Speaking is measurably faster than typing for at least one common task.

## M8: Release

Accessibility review, privacy policy, crash reporting without personal content, cost limits, store listings, and a beta.

Done when:

- The accessibility points in [UX.md](UX.md#accessibility) are checked with VoiceOver and TalkBack.
- Privacy disclosures match what the app actually does.
- Restoring a database backup has been rehearsed.
- Store review requirements are met.
