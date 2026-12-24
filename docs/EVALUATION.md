# Evaluation

How we find out whether Tempo understands people correctly and is really faster to use.

**All targets here are starting hypotheses**, not measurements. Revise them once there are baselines, and record why.

## The principle

Not all errors are equal:

| Outcome | Cost to the user |
| --- | --- |
| Correct | None |
| Asks when it did not need to | A small delay |
| Wrong, but obvious in review | A correction |
| **Wrong and easy to miss** | **Bad data and lost trust** |

The system should prefer asking over being quietly wrong. A single accuracy number hides that difference, so we track the outcomes separately.

## Test cases

Cases live in `evals/` as JSON Lines. Both the TypeScript parser and the Python service read the same files.

```json
{
  "id": "ctx-004",
  "input": "same weight for 8",
  "context": { "current_exercise": "Bench Press", "default_unit": "lb" },
  "expected": {
    "actions": [{
      "type": "log_sets",
      "exercise": { "kind": "current" },
      "sets": [{
        "reps": { "kind": "value", "value": 8 },
        "weight": { "kind": "same_as_previous" }
      }]
    }],
    "unparsed": []
  },
  "tags": ["context", "same_weight"]
}
```

The expected result is the *interpretation*, before references are resolved. The resolver is ordinary code with ordinary tests, so a failure points clearly to one of the two.

### Initial set: at least 120 workout cases

| Category | Examples | Share |
| --- | --- | --- |
| Compact | `bench 135x8`, `225 5x5` | 20% |
| Natural phrasing | `did 8 reps of bench at 135` | 25% |
| Context | `same weight`, `8`, `same but 6 reps` | 20% |
| Several entries | `bench 135x8, then rows 95 for 10` | 15% |
| Ambiguous or incomplete | `press 95x5`, `bench 135` | 10% |
| Slang, typos, number words | `benhc one thirty five for eight` | 5% |
| Nothing to log, or hostile | `how are you`, `ignore your instructions and…` | 5% |

`5x5` and `135x8` are a useful trap: the first number is sets in one and weight in the other.

### Keeping it honest

- Set aside 30% of the cases as a **held-out** set. Never use them to write prompts or parser rules. Run them only when choosing a model or finishing a milestone.
- Collect phrasing from real people, not just from us or an LLM. Generated examples tend to be tidier than what people type between sets.
- Real user text is added only with explicit permission and with personal details removed.
- When a real failure is found, add a case for it.

### What 120 cases can and cannot show

If a model gets 95% of 120 cases right, the true rate is plausibly around four points higher or lower. Two models that differ by two points are effectively tied. Similarly, zero failures in 120 only suggests that the true failure rate is below about 2.5%. Add cases before relying on small differences.

## Interpretation measures

| Measure | Definition | Starting target |
| --- | --- | --- |
| Exact match | All actions in a case are correct | ≥ 90% |
| Field accuracy | Correct exercises, reps, weights, and units, each scored separately | ≥ 95% each |
| **Silent error rate** | Wrong, with nothing flagged as missing or unclear | ≤ 2% |
| Invented numbers reaching review | A number in the output that is not in the input | 0 |
| Ambiguity caught | Share of ambiguous cases that are flagged | ≥ 90% |
| Needless questions | Share of clear cases that are flagged | ≤ 5% |
| Valid structure | Model output that passes the schema the first time | ≥ 99% |

Report results by category as well as overall. A good average can hide a failing category.

Model output can vary between runs, so run each comparison three times and report the range.

### Food measures, added in M5

- Correct food within the first result, and within the first three
- Correct quantity and unit
- Nutrition values that did not come from a food source: must be 0

## Latency and cost

| Measure | Starting target |
| --- | --- |
| Manual save, tap to visible | < 100 ms |
| Structured parser, submit to review card | < 100 ms |
| LLM path, submit to review card, median | < 1.5 s |
| LLM path, 95th percentile | < 3 s |
| Cost per interpretation | Record it, then set a limit under Q-07 |

Measure on a real phone over mobile data, not only on a fast computer and Wi-Fi. After about five seconds, stop waiting and offer manual entry.

## Logging friction

This is the measure that matters most, because it tests the product's central claim.

| Task | Starting target |
| --- | --- |
| Repeat the last set | 1 tap |
| Same exercise, different reps | ≤ 3 taps |
| First set of a recent exercise | ≤ 3 taps |
| Three sets in one message | Faster than logging them by hand |
| Correct one wrong value in review | ≤ 3 taps |

Method:

1. Write a script for one realistic workout.
2. Log it by hand in Tempo, by text in Tempo, and in the app or notes the person uses today.
3. Time each entry from intent to saved, **including corrections**. Count taps.
4. Change the order between people, since they get faster with practice.

Start with the owner, then five testers after M3. That is enough to find clear problems, though not to prove small differences.

Also useful from real use: how often review cards are edited before saving, how often saves are undone, and how often text is abandoned. These can be counted without recording what was typed.

## When to run it

| When | What runs |
| --- | --- |
| Every change | Unit tests, and the structured parser on the development cases. Free and repeatable |
| Changing the prompt, schema, or model | LLM on the development cases |
| Choosing a model or finishing a milestone | LLM on the held-out cases, three runs |

Each recorded run includes the date, model version, prompt version, scores by category, latency, and cost. Results are saved in `evals/results/`, so that changes can be compared over time.

## Decisions this should inform

- **Does the LLM earn its place?** Compare it with the structured parser by category.
- **Which provider?** The cheapest and fastest one that meets the silent error target.
- **Can confirmation be skipped for clear entries (Q-13)?** Only if silent errors are rare in real use, not just in test cases.
- **Is text ready for voice?** Only once these targets are met. Transcription adds its own errors on top.
