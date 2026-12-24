# Progress

Last updated: 2026-12-24

## Current state

**M1.1 Foundation, step 3 of 6 awaiting its first CI run.** The Expo app exists in `apps/mobile` with one placeholder screen, and it opens on the owner's iPhone in Expo Go using `npx expo start --tunnel`. Type checks, linting with layer rules, formatting, and one screen test pass locally and on a clean copy.

## Completed

- Inspected the repository. It was empty apart from empty `.claude/` and `.cursor/` directories.
- Wrote `README.md`, `AGENTS.md`, and the documents in `docs/`.
- Checked current facts that affect decisions: Expo SDK 58, `expo-sqlite` behavior, USDA limits and dataset sizes, Supabase signing keys, and App Store rules on AI and accounts.
- Recorded the owner's approval of on-device storage first ([ADR-001](DECISIONS.md#adr-001-store-data-on-the-device-first)) and of keeping cloud interpretation separate ([ADR-012](DECISIONS.md#adr-012-keep-offline-logging-and-cloud-interpretation-separate)).
- Checked the proposed table constraints and migration rollback in a temporary in-memory SQLite database, using Node. They have not been checked on a phone.

## Next task

**Finish M1.1, step 3:** confirm that CI passes on GitHub. Then step 4: the database connection, write helper, and migration runner. All steps and acceptance criteria are in [ROADMAP.md](ROADMAP.md#m11-foundation).

## Blockers

None. The repository is on [GitHub](https://github.com/niharogale/tempoFitness).

## Environment

Checked on 2026-12-24, on WSL2.

| Tool | Status | Needed for |
| --- | --- | --- |
| Node.js 22.23.2, npm 10.9.8 | Ready | M1.1 |
| Python 3.12.3, uv 0.8.20 | Ready | M1.4 |
| Docker | Not enabled for this WSL distribution | M3, for local Supabase |
| Supabase CLI | Not installed | M3 |
| GitHub CLI | Not installed | Optional |

## Known risks

- **`npm audit` reports known issues in development tools.** Three moderate ones come from `minimatch` inside Expo's build tooling, and the suggested fix would downgrade Expo to SDK 52. The rest, including four high ones from `parse5`, come from the test and lint tools. We wait for upstream updates.
- **Data exists only on the phone until M3.** Removing the app removes the data. A basic export arrives in M1.2, but the app cannot restore from it.
- **iOS voice testing will need more setup.** Installing a development build on a physical iPhone from WSL2 means using a cloud build service and a paid Apple Developer account. This affects M7, not M1.
