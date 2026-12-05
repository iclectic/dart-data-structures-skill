# ADR 0001: Visualisation engine

- **Status:** Accepted
- **Date:** 5 December 2026

## Context

The Dart Data Structures skill needs step-wise visualisation of collections and algorithms for humans and coding agents. Artifacts must work offline, travel with the skill, and stay usable when an agent writes HTML to disk for the user to open in a browser.

## Decision

Ship a **browser-native, self-contained HTML** visualisation approach with a **Node generator** that assembles engine assets + scenario definitions into openable HTML artifacts.

The engine is DSA-specific: arrays, hash buckets, trees, graphs, queues, timelines, and synchronised Dart source highlighting. It does not depend on an external visualiser service or on another skill’s runtime.

## Consequences

### Positive

- Agents can generate a single HTML file the user can open without a backend.
- Gallery publishing (for example GitHub Pages) stays straightforward.
- Diagram semantics match data-structure teaching, not an unrelated product domain.

### Negative / trade-offs

- The browser replay is an educational simulation unless a run is explicitly labelled as measured Dart execution.
- Large scenario sets increase package size; progressive disclosure in `SKILL.md` keeps agent context lean.

### Neutral

- GitHub Pages can publish a gallery when a human authorises Pages; workflows must not claim activation by default.

## Alternatives considered

| Alternative | Why not chosen |
| --- | --- |
| Server-rendered only | Poor offline / agent artifact story |
| Dart-only renderer | Harder for agents that already run Node packaging scripts; browser HTML remains the lowest-friction viewer |
| Depend on remote third-party visualiser sites | Not agent-portable; not Dart-labelled; needs network access |
