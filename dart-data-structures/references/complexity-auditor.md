# Complexity auditor

`scripts/audit.mjs` scans Dart sources with **lightweight token / line heuristics** (not a full semantic analyser unless later upgraded). All findings are **statically inferred**. Severity labels:

- **definite** — pattern match is clear on the surface syntax (still not proof of runtime hotness).
- **possible** — heuristic may false-positive (macros, generated code, tests, uncommon formatting).

## Patterns examined

| Pattern | Why it matters | Typical advice |
| --- | --- | --- |
| Nested loops over collections | \(O(n^2)\) risk | Reconsider algorithm; pre-index with `Set`/`Map` |
| `List.contains` / `indexOf` inside loops | \(O(n)\) × outer loop | Prefer `Set`/`Map` membership |
| Repeated `.sort(` in hot paths | \(O(n \log n)\) each time | Sort once; keep ordered structure |
| `.toList()` inside loops | Extra allocations | Hoist or avoid unnecessary materialisation |
| `insert(0, …)` on `List` | \(O(n)\) per insert | Prefer queue/`add` at end + reverse, or suitable structure |
| String concatenation in loops with `+` | Allocation churn | Prefer `StringBuffer` |
| Linear search where binary search intended | Missed log factor | Ensure sorted + correct API |
| Visiting graph edges without a visited `Set` | Combinatorial blow-ups | Use `Set` for visited |

## Output format

```text
path/file.dart:LINE:LEVEL: summary
  recommendation: …
  evidence: statically inferred (definite|possible)
```

## Limits

- No claim of data-flow soundness.
- Generated files and `*.g.dart` may need exclusion.
- UI jank requires frame tracing / benchmarks — auditor only suggests suspects.
- Prefer upgrading confidence via `benchmark.mjs` or DevTools when available.

## Agent behaviour

1. Run auditor on the user’s path.
2. Triage definite before possible.
3. Propose minimal patches with semantic caveats (`whatif.mjs`).
4. Never present findings as **benchmark measured**.
