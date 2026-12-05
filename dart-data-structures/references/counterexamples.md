# Counterexamples

Guidance for finding compact failing inputs against buggy algorithms — especially sorts — via `scripts/counterexample.mjs`.

## Goals

1. Search with a **seeded RNG** for reproducibility.
2. **Minimise** failing inputs (shrinking).
3. Emit a Dart **regression test** sketch.
4. Label the process as **experimentally observed** search, not a formal proof of correctness when no bug is found.

## Property-based mindset

Define properties the implementation must satisfy, for example sorting:

- output is sorted non-decreasing;
- output is a permutation of the input (multiset equality);
- stability (if claimed): relative order of equal keys preserved.

Differential testing: compare candidate vs a trusted oracle (`List.of(input)..sort()` for integers).

## Workflow

1. Name a strategy (`brokenBubble`, `badPartition`, inline description) or paste pseudocode keywords the script understands.
2. Run `node scripts/counterexample.mjs --strategy <name> --seed <n>`.
3. Record seed + minimised input in the bug report.
4. Add a `test` package assertion in `dds_lab` or the user’s project.

## Minimisation

Prefer lexicographic shrinking: shorter lists first, then simpler values. Keep seeds so agents can regenerate.

## Limits

- Script coverage is intentionally small in 0.1.0 (sort-focused).
- Absence of a counterexample is **not** a correctness proof.
- Flaky floating-point or concurrency bugs need specialised harnesses.

## Agent checklist

- State the property tested.
- Print seed and counterexample verbatim.
- Suggest an oracle.
- Avoid claiming exhaustive verification.
