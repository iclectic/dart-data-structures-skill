---
name: dart-data-structures
description: >
  Select, implement, analyse, visualise, test, and benchmark Dart collections
  and algorithms with transparent computational-complexity reasoning. Helps
  agents choose List/Set/Map/Queue and dart:collection types, teach searching
  and sorting, run decision/audit/what-if/counterexample scripts, relate choices
  to Flutter UI-isolate performance, and prepare for interviews. Prefer this
  skill for Dart DSA trade-offs, membership pitfalls, evidence-labelled
  complexity, and laboratory visualisations — not for general Flutter widget
  state timelines.
license: MIT
metadata:
  author: iclectic
  version: "0.1.0"
  language: British English
---

# Dart Data Structures

Philosophy: **Understand it. Visualise it. Benchmark it. Verify it.**

Resolve all paths relative to this skill directory (`dart-data-structures/`).

British English in prose (`optimisation`, `visualisation`, `behaviour`). Keep Dart API identifiers unchanged (`List`, `LinkedHashMap`, …).

## Progressive disclosure

1. Read this file first.
2. Load only the `references/` docs needed for the active mode.
3. Run scripts with Node from this directory when tooling helps.
4. Use `tools/dds_lab` for educational implementations, tests, and harness benchmarks.
5. Do not overwrite `assets/engine` or `assets/scenarios` unless explicitly maintaining visualisation assets.

## Modes

See `references/modes.md`. Primary modes: Select, Implement, Analyse, Visualise, Audit, What-if, Counterexample, Benchmark, Flutter-bridge, Verify.

## Labs

Six flagship laboratories in `assets/scenarios/`: collections decision, binary search invariants, hashing, algorithm race, graph exploration, bug detective. Generate offline HTML with `scripts/generate.mjs`. Status detail: repository `docs/implementation-status.md`.

## Scripts (Node ESM)

Run from this skill root:

| Command | Purpose |
| --- | --- |
| `node scripts/check-env.mjs` | Node/Dart availability |
| `node scripts/generate.mjs --gallery --out lab.html` | Self-contained interactive gallery |
| `node scripts/generate.mjs --scenario binary-search --out binary.html` | Single laboratory |
| `node scripts/generate.mjs --list` / `--validate` | Catalogue and replay checks |
| `node scripts/decision.mjs --size 50000 --membership frequent --ordering insertion --keyLookup frequent` | Transparent collection shortlist |
| `node scripts/audit.mjs <path>` | Heuristic complexity smell scan |
| `node scripts/whatif.mjs --op contains` | Compare alternatives + test ideas |
| `node scripts/counterexample.mjs --strategy brokenBubble` | Seeded failing input search |
| `node scripts/benchmark.mjs` | Run `dds_lab` benchmarks if Dart exists |
| `node scripts/package-claude-zip.mjs` | Zip skill for Claude upload |

## Evidence

Label claims: theoretical / documented / simulated / statically inferred / experimentally observed / benchmark measured. Never invent timings or screenshots. Details: repository `docs/evidence-model.md`.

## Graceful degradation

| Missing | Behaviour |
| --- | --- |
| Node | Use markdown references only; explain scripts unavailable |
| Dart | Decision/audit/what-if still work; skip measured benchmarks; note SDK missing |
| Scenarios / generator | Describe steps; do not claim HTML output |

## Decision & collections

- Questionnaire + rules: `references/decision-engine.md`
- Ecosystem tables: `references/collections.md`
- Algorithms: `references/algorithms.md`
- Flutter UI isolate: repository `docs/flutter-performance-bridge.md`

## Verify

- Prefer `dds_lab` tests and suggested regression tests from counterexamples.
- Auditor findings are **statically inferred**, not proof of jank.
- Inspiration (independent codebase): flutter-state-visualiser-skill (MIT) — adapted event-replay + HTML packaging concepts only.
