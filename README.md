# Tempo

A mobile app for logging lifts and food as fast as you can say or type them.

"Tempo" is a working name.

**Status:** early development. The app is a single placeholder screen. See [docs/PROGRESS.md](docs/PROGRESS.md) for the current state.

## The problem

Logging a set or a meal in most fitness apps takes too many taps, searches, and screens. Tempo aims to make logging quick enough that it never interrupts a workout or a meal.

You type (later, speak) something like `bench 135 for 8, then same weight for 6`. Tempo turns it into structured entries, shows you what it understood, and saves it when you confirm. Manual logging is equally well supported and works without a network connection.

## Goals

- Make the common case, repeating or slightly changing a previous set, close to effortless.
- Never invent data. Values come from you or from a named source, and estimates are labelled.
- Make every entry easy to correct, undo, and export.
- Keep the AI out of sight. There is no chat screen.

## Planned stack

| Part | Choice | Introduced |
| --- | --- | --- |
| Mobile app | React Native, Expo SDK 58, TypeScript | Milestone 1.1 |
| On-device storage | SQLite (`expo-sqlite`) | Milestone 1.1 |
| Interpretation service | Python, FastAPI, an LLM with structured outputs | Milestone 1.4 |
| Accounts and cloud data | Supabase Auth and Postgres | Milestone 3 |
| Nutrition data | USDA FoodData Central | Milestone 4 |
| Voice | Speech-to-text, provider undecided | Milestone 7 |

The reasoning is in [docs/DECISIONS.md](docs/DECISIONS.md). It also shows which choices are accepted and which are still proposed.

## Setup

You need:

- Node.js 22.13 or newer (the minimum for Expo SDK 58)
- A phone with Expo Go, or an Android emulator

To run the app:

```bash
cd apps/mobile
npm install
npx expo start
```

Then scan the QR code with the phone's camera. The phone and computer must be on the same Wi-Fi network.

Needed later:

- Python 3.12 and [uv](https://docs.astral.sh/uv/) (Milestone 1.4)
- Docker, for running Supabase locally (Milestone 3)

**Working from WSL2:** the iOS simulator is not available, because it requires macOS. A phone can reach the dev server directly only if WSL uses mirrored networking and the Windows firewall allows it. Otherwise, use a tunnel, which needs a free Expo account:

1. Run `npx expo login` once on the computer.
2. Sign in to Expo Go on the phone with the same account.
3. Run `npx expo start --tunnel`.

## Documentation

| Document | What it covers |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Rules for anyone, human or agent, changing this repo |
| [docs/PRODUCT.md](docs/PRODUCT.md) | Audience, problems, requirements, scope, non-goals |
| [docs/UX.md](docs/UX.md) | Navigation, logging flows, accessibility |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Components, data flow, data model, AI boundary |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Milestones and acceptance criteria |
| [docs/PROGRESS.md](docs/PROGRESS.md) | Current state, next task, blockers |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Decision log and open questions |
| [docs/EVALUATION.md](docs/EVALUATION.md) | How parsing quality, latency, and friction are measured |

## Data attribution

Nutrition data will come from U.S. Department of Agriculture, Agricultural Research Service, FoodData Central (fdc.nal.usda.gov). It is published under CC0 1.0. USDA asks that apps name it as the source.
