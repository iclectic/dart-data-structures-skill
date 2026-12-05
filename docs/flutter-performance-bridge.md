# Flutter performance bridge

How Dart collection choices affect Flutter apps — especially work on the **UI isolate**.

## Why this matters

Flutter frames are typically built on the root isolate. Heavy CPU work, large allocations, or \(O(n^2)\) membership checks during `build`, listeners, or scroll handlers cause jank. Choosing `List` versus `Set` versus `Map` is not only an interview topic; it is a UI-smoothness topic.

Evidence for specific millsecond timings must be **benchmark measured** or honestly labelled weaker. Guidance below is primarily **theoretical** / **documented** unless stated otherwise.

## Common product patterns

### Shopping basket

| Need | Prefer | Why (summary) |
| --- | --- | --- |
| Ordered line items, index updates | `List` / growable list | Indexed access and stable positions — **documented** list contracts |
| Fast “is SKU already in basket?” | `Set` of ids or `Map` id→line | Average \(O(1)\) membership — **theoretical** under hash assumptions; **documented** for hash-based sets/maps |
| Quantity by product id | `Map<String, int>` or model map | Keyed updates without scanning |

Anti-pattern: `List.contains` inside rebuilds for large catalogues — auditor may flag as **statically inferred** risk.

### Product catalogues

| Need | Prefer | Notes |
| --- | --- | --- |
| Scrollable ordered results | `List` of models | Preserve API/search order |
| Deduplicate by id while merging pages | `LinkedHashSet` / `LinkedHashMap` | Preserve first-seen order — **documented** for linked hash types |
| Filter chips / selected facets | `Set` | Membership and toggle |

Avoid repeatedly sorting the full catalogue on every keystroke in the UI isolate; debounce and consider memoising filtered views.

### Session / cache keyed data

- LRU-style caches: teaching model in `dds_lab` (`LruCache`) versus production packages — label educational vs production.
- `HashMap` vs `LinkedHashMap`: choose linked when iteration order matters for UI determinism.

### Notifications and graph-ish relations

- Adjacency as `Map<id, List<id>>` or `Set` of edges depending on duplicate and membership needs.
- Prefer clear contracts over micro-optimising before measurement.

## UI isolate guidelines

1. **Keep `build` cheap** — no nested scans of large collections to compute simple flags.
2. **Prefer \(O(1)\) / \(O(\log n)\) membership** when checking “selected?” at frame rates.
3. **Copy deliberately** — `List.of` / `Map.of` / spread create shallow copies; mutating nested objects still aliases (see `references/memory-references.md`).
4. **Unmodifiable views** — useful for defending layers; they are views, not deep freezes.
5. **typed_data** — for dense numeric buffers (e.g. audio, image plane work), not as a general substitute for `List<Model>`.

## Isolates caveats

- Sending large object graphs through `compute` / `Isolate` incurs **copy** costs (except limited transferable cases). Moving a huge `List` off-thread is not free — **documented** isolate message semantics in Dart docs.
- Collections that close over UI objects must not be assumed safe across isolates.
- Hash iteration order and identity can surprise when messages are reconstructed; prefer explicit serialisable models.
- Benchmarks on a background isolate do not automatically predict UI-isolate jank under rebuild pressure — label environment carefully.

## Agent checklist

When recommending a collection for a Flutter feature:

1. State the workload (size, read/write, membership, ordering).
2. Run or cite `scripts/decision.mjs` rules.
3. Mention UI-isolate risk if work sits in `build`/scroll paths.
4. Suggest a verification test and, if Dart is available, a small benchmark — never invent timings.
