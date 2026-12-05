# Implementation status

Research date and first vertical-slice cut: **5 December 2026** (Europe/London).

Status labels: **completed**, **partial**, **unverified**, **planned**.

## Completed

- Competitive analysis and architecture / ADR documentation (British English).
- Canonical skill package `dart-data-structures/` with standards-compliant `SKILL.md`.
- Progressive references for collections, algorithms, modes, decision engine, auditor, counterexamples, benchmarking, memory/aliasing, sources.
- Node scripts: `check-env`, `decision`, `audit`, `whatif`, `counterexample`, `benchmark`, `package-claude-zip`, `generate`.
- Dart package `tools/dds_lab` with searching, sorting, structures, graph algorithms, techniques, 85 unit tests, harness benchmarks, `bin/verify.dart` (Dart SDK **3.14.2**).
- Visualisation engine (`assets/engine`) with deterministic replay, multi-layout SVG diagrams, depth modes, verification panel, reduced-motion-aware playback.
- Six flagship laboratories under `assets/scenarios/`:
  1. Dart Collection Decision Laboratory
  2. Binary Search and Invariants
  3. The Hashing Laboratory
  4. Algorithm Race
  5. Graph Exploration Laboratory
  6. The Algorithm Bug Detective
- Offline gallery at `docs/gallery/` (self-contained HTML, no CDN).
- CI workflow drafts and Pages workflow draft (activation requires authorisation).
- Eval prompt set under `evals/prompts.json`.

## Partial

- Algorithm What-If Engine — CLI `whatif.mjs` covers contains-style alternatives; deeper project rewrite workflows remain thin.
- Complexity Auditor — heuristic token/line scan; optional `analyzer`-backed AST pass not yet wired.
- Dart Benchmark Laboratory — scripts invoke `benchmark_harness` when Dart is present; rich statistical gallery UI not built.
- Memory and Reference Explorer — documented in references; not yet a dedicated interactive laboratory.
- Flutter Performance Bridge — documentation complete; no dedicated Flutter sample app laboratory.
- Cross-agent evaluations — prompts authored; live Codex/Claude/Grok activation runs are **unverified** in this environment.
- GitHub Pages live hosting — workflow prepared; not activated without authorisation.

## Planned

- Broader algorithm catalogue beyond the six flagship labs (AVL, segment trees, A*, etc.).
- Instrumented Dart → JSON trace export for true VM-sourced events.
- Property-based testing integration beyond the seeded counterexample searcher.
- Presentation-mode polish pass after gallery feedback.
- skills.sh catalogue publication (requires maintainer action).

## Honesty rules

Do not mark a feature completed merely because it appears in the roadmap. Prefer “partial” when only a vertical slice exists. Prefer “unverified” when documentation implies compatibility that has not been exercised on a host.
