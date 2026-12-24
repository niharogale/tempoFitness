# User experience

## Principles

1. **The next likely action is one tap away.** In a workout, that is usually "same again".
2. **Show, then save.** Interpreted input appears as editable entries before it is stored.
3. **Correct in place.** Tap the wrong value and change it. Never make someone retype a sentence.
4. **Undo instead of "Are you sure?"** Confirmation dialogs are only for actions that cannot be undone, such as deleting an account.
5. **Say what is unknown.** A gap is better than a plausible guess.
6. **Manual logging is a first-class path**, not a fallback for when the AI fails.
7. **No chat.** There are no message bubbles, no assistant personality, and no conversation history.

## Navigation

Proposed for the MVP:

```
Today            Daily summary, today's entries, and the input bar
├── Workout      The active session (opens over Today)
└── Add food     Search and recent foods (opens over Today)
History          Past days and sessions, exercise progress
Settings         Units, export, privacy, account
```

The input bar sits at the bottom of Today and Workout, within thumb reach. It is the same component in both places. The current screen supplies context, so `8` during a bench press session means eight reps.

Milestone 1 builds only the workout screen, a simple session list, and the input bar.

## Core flows

### Log a set by hand

1. Open the active workout, or tap **Start workout**.
2. Pick an exercise. Recent ones come first, then search.
3. The next set is already filled in from the previous set, or from the last session if this is the first set.
4. Tap **Log set** to accept it, or adjust the weight or reps first.
5. The set appears in the list, and the next one is prefilled.

Prefilled values must look different from logged ones, so that a suggestion is never mistaken for a record.

### Log by text

1. Type `bench 135 for 8, then same weight for 6`.
2. A review card appears above the input bar:

   ```
   Bench press
     135 lb × 8
     135 lb × 6      same weight
                         [Edit]   [Save 2 sets]
   ```

3. Tap **Save**. An undo option appears briefly.

The card shows resolved values, and marks the ones taken from context so they can be checked quickly.

### When something is unclear

The review card asks about one specific gap, with likely answers as buttons.

| Input | What the card shows |
| --- | --- |
| `bench 135` | 135 lb with an empty reps field, focused |
| `press 95x5` | "Which press?" with the likely exercises |
| `same weight for 8`, with no earlier set | An empty weight field |
| `chicken and rice` (later) | Both foods, with empty quantities |
| Text with no entry in it | "Nothing to log here", with the text kept for editing |

The user's text is never discarded. If several entries are clear and one is not, the clear ones stay ready to save.

### When interpretation is unavailable

If the device is offline or the request times out, the input keeps the text and says so in one line. Structured input such as `bench 135x8` and all manual logging keep working. Tempo does not queue text to interpret later, because the context it depends on may have changed.

### Undo and correct

- Undo reverses the whole last save, so saving three sets and undoing removes three sets.
- Any saved entry can be edited or deleted later from the session or from History.

### Log food (Milestones 4 and 5)

Search shows recent and frequent foods, then saved meals, then the database. Each result shows its source. Quantity accepts grams and the food's own household portions, such as "1 cup".

## Showing where nutrition data comes from

| Label | Meaning |
| --- | --- |
| USDA | From a USDA reference dataset |
| Label data | From USDA's branded dataset, which is supplied by manufacturers |
| Entered by you | Typed in by the user |
| Estimate | Not from a measured source |

A total that includes an estimate says so. The final wording depends on Q-08 in [DECISIONS.md](DECISIONS.md#open-questions).

## Accessibility

- Touch targets are at least 44×44 pt on iOS and 48×48 dp on Android. Controls used mid-set should be larger.
- Text follows the system font size, and layouts hold up at the largest settings.
- Text contrast meets WCAG 2.2 AA in light and dark themes.
- Color is never the only signal.
- Every control has a screen reader label. A logged set reads as one phrase, such as "Set 2, 135 pounds, 6 reps".
- New review cards and undo messages are announced to screen readers.
- Undo stays available after its message disappears, because a short timeout excludes some users.
- Motion respects the system's reduced-motion setting.

## Visual direction

Minimal: one accent color, system fonts, generous spacing, and numbers as the most prominent element. Digits use tabular figures so columns line up. Milestone 1 uses plain system styling. Visual design comes after the flows prove fast.

## Interaction questions to settle by using it

- Is a number pad, a stepper, or both faster for changing weight?
- Should the input bar or the prefilled set be the main element of the workout screen?
- Does a rest timer belong in the MVP? It was not in the brief, but many lifters expect one.
