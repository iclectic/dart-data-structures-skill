# Benchmarking

Honest measurement only. **Never fabricate results.**

## Tooling

- `package:benchmark_harness` in `tools/dds_lab` (lockfile version recorded in `sources.md`).
- Entry scripts under `tools/dds_lab/benchmarks/`.
- Agent wrapper: `scripts/benchmark.mjs` (runs Dart when available).

## Practice

1. **Warm-up** — `benchmark_harness` runs warm-up iterations; do not compare against a single cold `Stopwatch` print without labelling it **experimentally observed**.
2. **JIT** — Dart VM optimises hot code; first runs differ from steady state. Prefer harness reports.
3. **Environment metadata** — always record:
   - Dart SDK version
   - OS / arch
   - CPU model if available
   - command invoked
   - timestamp (UTC)
4. **Debug vs release** — note mode; Flutter debug frames are not VM microbenchmark substitutes.
5. **Compare like with like** — same \(n\), same element type, same machine.

## Classification

Harness output → **benchmark measured**.  
Ad-hoc prints → **experimentally observed**.  
Asymptotics → **theoretical**.

## When Dart is missing

`benchmark.mjs` must explain graceful degradation: how to install Dart, which files to run later, and that the skill can still advise using **theoretical** / **documented** reasoning meanwhile.

## Publishing numbers

Do not paste benchmark tables into README or skills marketplace blurbs unless they come from a recorded run with metadata. Prefer “run `node scripts/benchmark.mjs`” over stale figures.
