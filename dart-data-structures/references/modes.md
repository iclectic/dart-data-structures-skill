# Operational modes

Ten modes for agents. Pick one primary mode per turn; load only the references you need.

| # | Mode | When to use | Primary references / tools |
| --- | --- | --- | --- |
| 1 | **Select** | Choose a collection for a workload | `decision-engine.md`, `collections.md`, `scripts/decision.mjs` |
| 2 | **Implement** | Write Dart structure/algorithm code | `algorithms.md`, `dds_lab` APIs, SDK docs in `sources.md` |
| 3 | **Analyse** | Complexity, assumptions, failure modes | `collections.md`, `algorithms.md`, `evidence-model` (docs) |
| 4 | **Visualise** | Step through a lab/scenario | `scenario-format.md`, assets scenarios, generator if present |
| 5 | **Audit** | Find risky patterns in a codebase | `complexity-auditor.md`, `scripts/audit.mjs` |
| 6 | **What-if** | Compare alternatives (`List` vs `Set`, …) | `scripts/whatif.mjs`, `collections.md` |
| 7 | **Counterexample** | Break a faulty algorithm | `counterexamples.md`, `scripts/counterexample.mjs` |
| 8 | **Benchmark** | Measure with harness + environment | `benchmarking.md`, `scripts/benchmark.mjs` |
| 9 | **Flutter-bridge** | UI isolate / product pattern advice | `docs/flutter-performance-bridge.md`, `memory-references.md` |
| 10 | **Verify** | Tests, evidence panels, regression | `counterexamples.md`, `dds_lab` tests, evidence model |

## Mode switching

- Start with **Select** or **Analyse** for design questions.
- Move to **Implement** only after assumptions are stated.
- Use **Audit** before claiming a hotspot; upgrade with **Benchmark** when Dart is available.
- **Visualise** supports teaching and interview prep; do not treat animations as measurement (**simulated**).

## Graceful degradation

If Node is missing: modes 1–4, 9–10 still work from markdown + Dart (if present).  
If Dart is missing: skip measured benchmarks; keep theoretical/documented guidance.  
If scenarios/generator missing: describe steps; do not invent HTML output.
