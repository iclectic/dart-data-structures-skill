# Dart Data Structures Skill

Agent-facing skill and laboratory for **selecting, implementing, analysing, visualising, testing, and benchmarking** Dart collections and algorithms — with transparent computational-complexity reasoning and Flutter UI-isolate awareness.

Philosophy: **Understand it. Visualise it. Benchmark it. Verify it.**

Canonical skill folder: [`dart-data-structures/`](dart-data-structures/).

## Differentiators

- **Dart-first** coverage of `List` / `Set` / `Map`, `dart:collection`, `typed_data`, and `package:collection` (including `PriorityQueue`), distinguishing API contracts, SDK implementations, and educational models.
- **Evidence labels** — theoretical, documented, simulated, statically inferred, experimentally observed, benchmark measured — so agents do not present animations as measurements.
- **Operable scripts** — decision engine, auditor, what-if comparisons, counterexample search, benchmarks, Claude zip packaging.
- **Flutter performance bridge** — how collection choices affect work on the UI isolate (baskets, catalogues, caches).
- **Independent visualisation stack** — browser-native self-contained HTML; conceptually informed by [flutter-state-visualiser-skill](https://github.com/iclectic/flutter-state-visualiser-skill) (MIT) without forcing that engine.

This project does **not** claim to be the world’s first Dart DSA skill, nor a replacement for Visualgo, Algorithm Visualizer, or Python Tutor.

## Install

### Codex

Point Codex skills configuration at `dart-data-structures/` (see `agents/openai.yaml`). Host wiring varies by product version — see [docs/compatibility.md](docs/compatibility.md).

### Claude Code

Install or symlink the `dart-data-structures/` folder into your Claude Code skills directory (path depends on product version).

### Claude ZIP upload

```bash
cd dart-data-structures
node scripts/package-claude-zip.mjs
```

Upload the generated zip via Claude’s skill upload UI when available.

### Grok Build (Agents Window / Terminal)

Load the workspace skill folder in the Agents Window, or run scripts from a terminal:

```bash
cd dart-data-structures
node scripts/check-env.mjs
node scripts/decision.mjs --size 50000 --membership frequent --ordering insertion --keyLookup frequent
```

### skills.sh / manual

Clone this repository and point your agent host at `dart-data-structures/`. A public skills.sh catalogue listing is **not claimed** as of the research date in [docs/competitive-analysis.md](docs/competitive-analysis.md).

## Example prompts

- “Recommend a Dart collection for 50k product ids with frequent membership checks and insertion order.”
- “Audit this Flutter catalogue screen for `List.contains` inside build.”
- “Find a counterexample for a buggy bubble sort and give me a regression test.”
- “Compare `List.contains` vs `Set.contains` and suggest tests — do not invent benchmark numbers.”
- “Explain binary search assumptions before I call it on this list.”

## Laboratories

Offline gallery (no backend, no CDN):

```bash
cd dart-data-structures
node scripts/generate.mjs --gallery --out ../docs/gallery/index.html
```

Open [`docs/gallery/index.html`](docs/gallery/index.html) or the pre-built files under [`docs/gallery/labs/`](docs/gallery/labs/).

| Laboratory | Id |
| --- | --- |
| Dart Collection Decision Laboratory | `collections-decision` |
| Binary Search and Invariants | `binary-search` |
| The Hashing Laboratory | `hashing` |
| Algorithm Race | `algorithm-race` |
| Graph Exploration Laboratory | `graph-exploration` |
| The Algorithm Bug Detective | `bug-detective` |

See [docs/implementation-status.md](docs/implementation-status.md) for completed versus planned work.

## Evidence philosophy

Every complexity or performance claim should carry an evidence classification. Benchmarks must include environment metadata. **Never fabricate** timings, stars, or screenshots.

## Documentation

| Doc | Topic |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | System design |
| [docs/evidence-model.md](docs/evidence-model.md) | Evidence classifications |
| [docs/competitive-analysis.md](docs/competitive-analysis.md) | Landscape (5 December 2026) |
| [docs/compatibility.md](docs/compatibility.md) | Host install paths |
| [docs/flutter-performance-bridge.md](docs/flutter-performance-bridge.md) | UI isolate implications |
| [docs/maintenance.md](docs/maintenance.md) | Upkeep and agent restrictions |
| [docs/implementation-status.md](docs/implementation-status.md) | Honest completed / partial / planned |
| [docs/adr/0001-visualisation-engine.md](docs/adr/0001-visualisation-engine.md) | HTML engine decision |

Skill references live under [`dart-data-structures/references/`](dart-data-structures/references/).

## Screenshots

Real captures from the interactive gallery:

![Gallery landing](docs/media/gallery-landing.png)

![Binary search laboratory](docs/media/binary-search.png)

![Graph BFS laboratory](docs/media/graph-bfs.png)

![Hashing laboratory](docs/media/hashing.png)

## Licence

MIT — see [LICENSE](LICENSE). Copyright 2026 Dart Data Structures Skill contributors.

## Attribution

Visualisation packaging and event-replay **ideas** were evaluated with reference to [flutter-state-visualiser-skill](https://github.com/iclectic/flutter-state-visualiser-skill) (MIT, author iclectic). The DSA diagram model and codebase in this repository are independent.
