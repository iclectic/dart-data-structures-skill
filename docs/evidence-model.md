# Evidence model

Agents and generated visualisations must label **how** a claim is known. Mixing textbook asymptotics with measured timings without labels misleads learners and reviewers.

## Classifications

### Theoretical

Asymptotic complexity derived from standard algorithm analysis under stated assumptions (e.g. comparison model, average-case hash uniformity).

**Example:** Merge sort is \(O(n \log n)\) comparisons in the standard model — **theoretical**.

### Documented

Stated in Dart API docs, Flutter docs, or package documentation (`collection`, etc.).

**Example:** `LinkedHashMap` iteration order is insertion order — **documented** (SDK contract).

### Simulated

Behaviour produced by the educational visualisation engine or a teaching model in `dds_lab` that may omit real VM details (JIT, GC pauses, hash seed specifics).

**Example:** A lab animation showing hash-bucket insertion steps — **simulated**.

### Statically inferred

Findings from token/AST heuristics, lints, or analyser rules without executing the program.

**Example:** `audit.mjs` flags nested `List.contains` in a loop — **statically inferred** (often **possible**, not definite proof of hot-path cost).

### Experimentally observed

Seen during an ad-hoc run (print timings, observatory glance) without a harness or recorded environment.

**Example:** “Felt slow in debug on my laptop” — **experimentally observed**; weak evidence.

### Benchmark measured

Produced by `benchmark_harness` (or equivalent) with **environment metadata** recorded (SDK version, OS, CPU summary, warm-up policy). See `references/benchmarking.md`.

**Example:** Output of `scripts/benchmark.mjs` after a successful Dart run — **benchmark measured**.

## Verification panel fields

When a lab HTML page or agent report shows a verification / evidence panel, include:

| Field | Purpose |
| --- | --- |
| `claim` | Short statement being supported |
| `classification` | One of the six labels above |
| `assumptions` | Preconditions (sorted input, hash quality, single-isolate, …) |
| `source` | Doc URL, scenario id, script name, or benchmark id |
| `environment` | For measured/observed: SDK, OS, hardware notes |
| `confidence` | `high` / `medium` / `low` with one-line rationale |
| `counterevidence` | Known cases where the claim fails (optional but encouraged) |

## Agent rules

1. Never present **simulated** or **theoretical** numbers as **benchmark measured**.
2. Prefer **documented** over folklore for SDK behaviour.
3. Mark auditor output as **statically inferred**; upgrade only after measurement.
4. If Dart is unavailable, say so and keep recommendations at theoretical/documented level.
5. Do not fabricate panel fields or timings.
