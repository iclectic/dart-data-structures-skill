# Architecture

## Goals

The Dart Data Structures skill (`dart-data-structures/`) helps coding agents and humans:

1. Choose appropriate Dart collections for a workload.
2. Implement and reason about classic algorithms in Dart.
3. Visualise structure and algorithm steps in self-contained HTML.
4. Verify claims with tests, counterexamples, and measured benchmarks where available.

Philosophy: **Understand it. Visualise it. Benchmark it. Verify it.**

## High-level layout

```
dart-data-structures/
  SKILL.md                 # agent entrypoint (progressive disclosure)
  agents/openai.yaml       # Codex-oriented metadata
  references/              # deep material loaded on demand
  scripts/                 # Node ESM agent tools
  assets/
    engine/                # browser visualisation engine (parent-owned)
    scenarios/             # DSA scenario definitions (parent-owned)
    styles/                # shared styling
  templates/               # HTML / scenario templates
  tools/dds_lab/           # Dart educational package + benchmarks + tests
docs/                      # project architecture and process docs
evals/                     # evaluation prompts
```

Agents should resolve paths **relative to the skill directory** (`dart-data-structures/`) unless a script documents otherwise.

## Architecture decisions

### Progressive disclosure

`SKILL.md` stays short: modes, labs, script commands, and pointers. Detailed complexity tables, auditor rules, and scenario schemas live under `references/`. Agents load only what the current task needs.

### Evidence-labelled claims

Every complexity or performance claim should carry an evidence classification (see `docs/evidence-model.md`):

| Classification | Meaning (short) |
| --- | --- |
| Theoretical | Textbook / asymptotic under stated assumptions |
| Documented | Stated in Dart/Flutter docs or package docs |
| Simulated | Educational model / scenario engine behaviour |
| Statically inferred | Heuristic or analyser finding without runtime |
| Experimentally observed | Observed in a controlled run without formal harness |
| Benchmark measured | Recorded via harness with environment metadata |

UI and docs should surface these labels so agents never present simulation as measurement.

### Dual runtime: Dart laboratory + Node tooling

- **Dart (`tools/dds_lab`)** — educational implementations, unit tests, `benchmark_harness` runners. Targets SDK **3.14.2** in this release’s documentation baseline (package `environment.sdk` may allow a compatible range).
- **Node ESM scripts** — environment checks, decision engine, auditor heuristics, counterexample search, packaging. Scripts degrade gracefully when Dart is missing.

### Browser-native visualisation

Visualisations are generated as **self-contained HTML** suitable for local preview and gallery publishing. A Node generator (parent-owned `scripts/generate.mjs` when present) packages scenarios + engine assets. See `docs/adr/0001-visualisation-engine.md`.

### Separation of contracts, SDK, and teaching models

References distinguish:

1. **Language/API contracts** (`List`, `Set`, `Map`, queue interfaces).
2. **SDK / package implementations** (`ListQueue`, `LinkedHashMap`, `collection.PriorityQueue`, …).
3. **Educational models** in `dds_lab` (e.g. teaching BST, hash table) that may simplify or annotate behaviour for learning.

Agents must not treat teaching models as drop-in replacements for production SDK types without stating the difference.

## Relation to flutter-state-visualiser-skill (FSV)

DDS is **inspired by** [flutter-state-visualiser-skill](https://github.com/iclectic/flutter-state-visualiser-skill) (MIT) and remains an **independent codebase**.

| Aspect | Reuse evaluation |
| --- | --- |
| Event-replay thinking | **Adapted** — DSA steps/actions instead of Flutter state events |
| Self-contained HTML packaging | **Adapted** — gallery / lab HTML artifacts |
| Progressive disclosure / agent modes | **Adapted** — DSA-specific mode set |
| Visual domain model | **New** — collection/algorithm diagrams, not widget trees |
| Implementation | **Independent** — do not copy FSV engine code into DDS assets |

Do not overwrite `assets/engine` or `assets/scenarios` when documenting; those are owned by the visualisation vertical slice.

## Control flow (typical agent session)

1. Read `SKILL.md` → select a mode.
2. Optionally run `scripts/check-env.mjs`.
3. Load the relevant `references/*.md`.
4. Use `decision.mjs` / `audit.mjs` / `whatif.mjs` / `counterexample.mjs` as needed.
5. If Dart is available, run `dds_lab` tests or `benchmark.mjs`.
6. If the generator exists, produce HTML for the requested lab/scenario.
7. Cite evidence labels in the final answer.

## Non-goals

- Replacing Visualgo / Algorithm Visualizer / Python Tutor for general pedagogy.
- Shipping fabricated benchmark numbers or screenshots.
- Silent merging of PRs or publishing packages without human authorisation (see `docs/maintenance.md`).
