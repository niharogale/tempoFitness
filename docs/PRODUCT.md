# Product

## Vision

The fastest, most intuitive way to log lifting and nutrition. You say or type what happened, check what the app understood, and move on.

## Audience

Recreational lifters, college students, and young professionals who already track workouts, food, or both, or who stopped because tracking was tedious.

Typical moments of use:

- **Between sets.** One hand, tired, a short rest period, often poor signal.
- **At a meal.** Several foods at once, amounts known only roughly.
- **At the end of the day.** Filling in what was missed.

These descriptions come from the product brief, not from user research. See [Assumptions to test](#assumptions-to-test).

## User problems

| Problem | What Tempo does about it |
| --- | --- |
| Logging a set takes too many taps | Prefills from the last set or session; repeating a set takes one tap |
| The same data is entered again and again | Remembers recent exercises, foods, and meals; supports routines |
| Search results are long and confusing | Puts your own history first, then the database |
| Mistakes are tedious to fix | Editing in place and undo |
| It is unclear where numbers come from | Shows the source of every nutrition value and labels estimates |
| Data is locked in | Export in an open format |

## MVP requirements

Each requirement has an ID so that milestones and tests can refer to it.

### Workout logging

- **W1** Log sets of an exercise with reps and weight, in pounds or kilograms.
- **W2** Group sets into a workout session.
- **W3** Edit, delete, and undo any entry.
- **W4** See what you did last time for an exercise while logging it.
- **W5** Pick from a built-in exercise list or create your own exercise.
- **W6** Save and reuse routines.
- **W7** Log fully without a network connection.

### Nutrition logging

- **N1** Log a food with a quantity and see its calories, protein, carbohydrate, and fat.
- **N2** Search a food database, with your recent and frequent foods first.
- **N3** Create your own food, for example from a label.
- **N4** Save meals and recipes and log them again.
- **N5** See where each value came from: database, entered by you, or estimate.

### Conversational logging

- **C1** One text input accepts workouts and food.
- **C2** One message can contain several entries.
- **C3** Contextual phrases such as "same weight" work during a session.
- **C4** Ambiguous input leads to a specific question or a visible gap, never a silent guess.
- **C5** You review entries before they are saved, and can undo them afterwards.
- **C6** Voice uses the same path once text logging meets its quality targets.

### Dashboard

- **D1** Today's nutrition totals and workout at a glance.
- **D2** A chronological history of everything logged.
- **D3** Simple progress summaries per exercise and for nutrition over time.

### Data control

- **P1** Export all of your data.
- **P2** Delete your account and its data from inside the app, once accounts exist.
- **P3** Understand and agree to it before any text is sent to a third-party AI provider. Manual logging works without agreeing.

P2 and P3 are also App Store requirements: see guidelines 5.1.1(v) and 5.1.2(i) in the [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/).

## Non-goals for the MVP

- A chat assistant, coaching, or generated workout and meal plans
- Medical, dietary, or weight-loss advice, or recommended calorie targets
- Social features, leaderboards, and streaks
- Photo-based food recognition
- Wearables, Apple Health, and Health Connect
- Web, tablet, and watch apps
- Cardio tracking with GPS, pace, or heart rate

Barcode scanning is undecided (Q-09 in [DECISIONS.md](DECISIONS.md#open-questions)). Timed exercises such as planks are not in Milestone 1 and can be reconsidered afterwards.

## Ideas for after the MVP

These are not commitments, and no MVP work should be done for them. They depend on the cloud data from Milestone 3.

- **A web app** for reviewing history and progress on a laptop.
- **Asking questions about your own data**, such as "Why has my bench stalled?", in that web app. This is separate from logging, which stays free of chat. It would send personal history to an AI provider, so it needs its own consent. Figures in answers must come from queries, not from the model.

## Responsible design

Calorie tracking can reinforce disordered eating, and part of the audience is college-aged. The app reports numbers in neutral language. It does not use shame, warning colors for eating "too much", or praise for eating less.

## How we will know it works

The main measure is logging friction: time and taps per entry. Definitions and targets are in [EVALUATION.md](EVALUATION.md).

The most useful early signal is simpler: does the owner use Tempo for every workout, by choice, instead of the tool they used before? Milestone 1.2 is the first point where this can be answered.

## Assumptions to test

| Assumption | How to test it cheaply |
| --- | --- |
| Friction is why people stop logging, not lack of motivation | Talk to five lifters who quit a tracking app |
| Typing or speaking a set beats tapping a prefilled one | Compare times in Milestone 1; for single sets, tapping may well win |
| People want workouts and food in one app | Ask in the same conversations; watch what testers use |
| People are willing to speak aloud in a gym | Ask and observe before building voice |

The second one matters most. If tapping wins for single sets, natural language is most valuable for entering several sets at once, logging meals, and catching up later. That would change what the main screen emphasizes.
