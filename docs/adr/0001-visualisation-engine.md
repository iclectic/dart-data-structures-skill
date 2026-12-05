# ADR 0001: Visualisation engine

- **Status:** Accepted
- **Date:** 5 December 2026

## Context

The Dart Data Structures skill needs step-wise visualisation of collections and algorithms for humans and coding agents. A related project, [flutter-state-visualiser-skill](https://github.com/iclectic/flutter-state-visualiser-skill) (MIT), demonstrates agent-friendly **event-replay** ideas and **self-contained HTML** packaging for Flutter state timelines.

DDS could either:

1. Force-reuse the FSV engine as a hard dependency, or
2. Build an independent DSA-oriented engine that only adapts proven packaging concepts.

## Decision

Ship a **browser-native, self-contained HTML** visualisation approach with a **Node generator** that assembles engine assets + scenario definitions into openable HTML artifacts.

Do **not** force the FSV engine into DDS. Evaluate FSV for conceptual reuse only:

- **Adapted:** event-replay / step timelines; HTML packaging for offline preview and galleries.
- **New:** DSA diagram model (arrays, hash buckets, trees, graphs, queues) and an independent codebase under `assets/engine`.
- **Independent:** no verbatim engine fork presented as original DDS work; attribute inspiration in README and docs.

## Consequences

### Positive

- Labs run in any modern browser without a Flutter runtime.
- Agents can open a single HTML file as an artifact.
- DSA visual vocabulary is not constrained by widget-tree timelines.
- Licensing remains clear (MIT inspiration with independent implementation).

### Negative / trade-offs

- No automatic feature parity with FSV’s Flutter-specific visualisations.
- Generator (`scripts/generate.mjs`) and engine assets must be maintained in this repo’s visualisation workstream.
- Hosts without Node cannot regenerate HTML (prebuilt artifacts can still be committed later).

### Neutral

- GitHub Pages can publish a gallery when a human authorises Pages; workflows must not claim activation by default.

## Alternatives considered

| Alternative | Why not chosen |
| --- | --- |
| Embed FSV engine directly | Wrong domain model; coupling and fork risk |
| Server-rendered only | Poor offline / agent artifact story |
| Dart-only renderer | Harder for agents that already run Node packaging scripts; browser HTML remains the lowest-friction viewer |
| Depend on Visualgo / remote sites | Not agent-portable; not Dart-labelled; network and attribution constraints |
