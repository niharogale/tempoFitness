# Working in this repository

Instructions for coding agents and human contributors.

## Before you start

1. Read [docs/PROGRESS.md](docs/PROGRESS.md) for the current state and next task.
2. Read the matching milestone in [docs/ROADMAP.md](docs/ROADMAP.md). Its acceptance criteria define "done".
3. Check [docs/DECISIONS.md](docs/DECISIONS.md) for decisions and open questions that affect the task.

If the task depends on an open question, ask. Do not pick an answer silently.

## Working with the project owner

The owner wants to understand the architecture and grow as an engineer while shipping.

- Before writing code, explain the approach, the main alternative, and why this one wins. Wait for approval at the start of each milestone step.
- Keep changes small enough to review in one sitting. Split anything larger.
- Afterwards, walk through the important parts: what changed, how data flows through it, and what could break.
- Name the engineering concept involved when there is one worth learning.
- Push back on unnecessary complexity, including complexity the owner proposes.

## Rules that must hold

These protect users' data and trust. Changing one requires a new entry in `docs/DECISIONS.md`.

1. **An LLM never writes to a database.** It returns proposed actions. Deterministic code resolves, validates, and saves them.
2. **LLM output is untrusted input.** Validate its shape on the server and its meaning on the device before showing it as ready to save.
3. **An LLM never supplies nutrition values.** It extracts food names and quantities. Calories and macros come from a food source and arithmetic.
4. **Nothing is guessed silently.** A missing or ambiguous value is shown as missing or ambiguous.
5. **Every write path runs the same validation**, whether the entry was typed, tapped, or spoken.
6. **Every nutrition value carries its source.** Estimates are labelled wherever they appear.
7. **No secrets in the repo or the app bundle.** Anything shipped in the mobile app can be extracted, so provider keys live only on the server.
8. **User content stays out of logs.** Do not log raw input text, food entries, or workout entries. Do not keep audio after transcription.
9. **Manual logging works offline.** Logging code never imports interpretation code or waits for a network request.
10. **User data tables follow the sync rules** in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#ready-for-sync).

## Code conventions

- TypeScript runs in strict mode. Avoid `any`; use `unknown` and narrow it at boundaries.
- Python code is fully type-annotated, with Pydantic models at every boundary.
- `src/domain/` is pure: no React, no SQLite, no network, no reading the clock. Pass the current time in.
- `src/db/` holds SQL and row conversion, not business rules. Use plain functions, not repository classes or interfaces.
- SQL always uses bound parameters. Never build queries from strings.
- Migrations are append-only. Never edit one that has run on a real device.
- Add an abstraction when a second real use exists, not in anticipation of one. The LLM provider boundary is the deliberate exception.
- Justify each new dependency in the change description: what it replaces and what it costs.
- Comments explain why, not what.

### SQLite transactions

`withExclusiveTransactionAsync()` in `expo-sqlite` opens a new connection, so `PRAGMA foreign_keys = ON` does not apply inside it and cannot be turned on there. `withTransactionAsync()` keeps foreign keys, but other queries that run while it is open can end up inside the transaction. Send all writes through the one helper in `src/db/`, which must queue writes and keep foreign keys on.

## Testing

- Domain logic: unit tests, including edge cases and invalid input.
- Database code: tests against a real SQLite engine, not mocks.
- Screens: test behavior a user can see. Do not snapshot whole screens.
- Interpretation: covered by the evaluation set in [docs/EVALUATION.md](docs/EVALUATION.md). Ordinary tests use a fake provider and never call a paid API.
- Every bug fix comes with a test that fails without it.

## Commands

Run these in `apps/mobile`. List only commands that have been run successfully.

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies |
| `npx expo start` | Start the dev server |
| `npm run check` | Run everything CI runs. Do this before finishing a task |
| `npm run typecheck` | Check types |
| `npm run lint` | Check code problems and layer imports |
| `npm run format` | Format the code |
| `npm test` | Run tests. Add a path to run only some, such as `npm test -- src/domain` |
| `npx expo-doctor` | Check that dependencies match the Expo SDK |
| `npx expo install <package>` | Add a package at the version that fits the SDK. Use this instead of `npm install <package>` for Expo and React Native packages |

Do not run `npm audit fix --force`. It can replace Expo with an incompatible version.

Two settings in `package.json` are deliberate:

- **The `react-dom` override** keeps an indirect dependency on the same version as React. Without it, npm picks a newer `react-dom` and installs fail.
- **ESLint stays on version 9** until the plugins in `eslint-config-expo` support version 10.

Tests sit next to the code they cover, as `name.test.ts`. Screen tests go in `src/__tests__/`, because Expo Router treats files in `src/app/` as screens.

## Finishing a task

- [ ] Acceptance criteria are met, and you have seen them work rather than assumed it
- [ ] Tests, lint, and type checks pass
- [ ] `docs/PROGRESS.md` is updated
- [ ] New decisions are recorded in `docs/DECISIONS.md`
- [ ] Documents that the change made wrong are corrected

Report failures and skipped checks plainly. Do not commit or push unless asked.

## Where information lives

Each fact has one home. Link to it instead of copying it.

| Information | Home |
| --- | --- |
| What we are building and why | `docs/PRODUCT.md` |
| How it should feel and behave | `docs/UX.md` |
| How it is built | `docs/ARCHITECTURE.md` |
| Order of work and acceptance criteria | `docs/ROADMAP.md` |
| Current state | `docs/PROGRESS.md` |
| Decisions and open questions | `docs/DECISIONS.md` |
| Quality measures and targets | `docs/EVALUATION.md` |
