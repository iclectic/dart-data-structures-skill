# Implementation status

**As of:** first release vertical slice (`0.1.0` documentation / tooling cut, 5 December 2026)

Honest status for agents and reviewers. Items marked **planned** are not claimed as shipped.

## Completed (or substantially present)

| Area | Status notes |
| --- | --- |
| `tools/dds_lab` Dart package | Educational structures, searching, sorting, graphs, techniques; unit tests and sample benchmarks present |
| Evidence / architecture docs | Documented in `docs/` |
| Competitive analysis | Documented (research date 5 December 2026) |
| Agent references | Collections, algorithms, modes, auditor, etc. under `references/` |
| Agent scripts | `check-env`, `decision`, `counterexample`, `audit`, `whatif`, `benchmark`, `package-claude-zip` |
| `SKILL.md` + `agents/openai.yaml` | Present for progressive disclosure |
| Root project docs | README, CONTRIBUTING, CHANGELOG, LICENSE, evals prompts, CI workflows (as files) |

## Partial

| Area | Status notes |
| --- | --- |
| Six labs | Lab **content** and scenario assets are a vertical-slice target; engine/scenarios directories exist and are filled by the visualisation workstream — treat individual labs as **partial** until scenarios are checked in |
| Decision engine | Transparent rule CLI shipped; not a machine-learning scorer; coverage of edge workloads still expanding |
| Counterexample search | Seeded search for selected buggy sort strategies; not a full property-based framework |
| Complexity auditor | Token/heuristic scan; **statically inferred** findings; no full Dart analyser integration required |
| Benchmarks | Harness entry points exist; published number tables are **not** fabricated — run locally/CI to obtain results |
| Gallery | Pages workflow file may exist; **publishing not claimed activated** |
| Host compatibility | Install paths documented; many host integrations **unverified** (see `docs/compatibility.md`) |

## Planned

| Area | Intent |
| --- | --- |
| Full scenario pack for all six labs | Beginner / developer / advanced depths with evidence panels |
| `scripts/generate.mjs` HTML generator | Parent/visualisation workstream |
| Richer auditor (analyser API) | Optional upgrade path when Dart analyser is available |
| Expanded differential testing | More algorithms beyond sort counterexamples |
| Screenshot library | Real captures only; placeholders until then |
| Marketplace listing verification | skills.sh / host catalogues when authorised |

## Six labs (target set)

1. Collection choice / membership (`List` vs `Set` vs `Map`)
2. Ordering and linked hash structures
3. Queue / stack / buffer behaviour
4. Searching (linear vs binary assumptions)
5. Sorting strategies and stability pitfalls
6. Graph traversal basics

Exact scenario filenames live under `assets/scenarios/` when the visualisation workstream lands them.

## How agents should speak about status

- Say “documented” or “script available” rather than “production-proven” for host integrations.
- Do not imply Visualgo-level gallery completeness.
- Cite this file when uncertain whether a feature is shipped.
