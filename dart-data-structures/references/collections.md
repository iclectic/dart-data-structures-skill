# Dart collection ecosystem

British English prose; Dart identifiers unchanged. Complexity is labelled per `docs/evidence-model.md`. Distinguish:

1. **Contract** — interface guarantees.
2. **SDK implementation** — typical `dart:core` / `dart:collection` behaviour.
3. **Educational model** — `dds_lab` teaching types (not drop-in SDK replacements).

Baseline SDK discussed in docs: **Dart 3.14.2**. Verify against your local SDK.

## Core interfaces (`dart:core`)

### `List`

| Topic | Notes | Evidence |
| --- | --- | --- |
| Contract | Ordered, indexable, length, optional fixed vs growable | Documented |
| Indexed read/write | \(O(1)\) for efficient random-access lists | Theoretical / documented intent |
| `contains` / `indexOf` | Linear scan \(O(n)\) typical | Theoretical (implementation walk) |
| `insert(0, …)` on growable list | \(O(n)\) element moves typical | Theoretical |
| Iteration order | Index order | Documented |

### `Set`

| Topic | Notes | Evidence |
| --- | --- | --- |
| Contract | Unique elements; membership via `contains` | Documented |
| Default (`LinkedHashSet` in practice for literals) | Insertion-ordered iteration for common set literals | Documented |
| Average `contains` / `add` | Amortised \(O(1)\) for hash-based sets | Theoretical (hash assumptions) |
| Worst case | Degenerate hashing can degrade | Theoretical |

### `Map`

| Topic | Notes | Evidence |
| --- | --- | --- |
| Contract | Key–value association | Documented |
| Default map literal | `LinkedHashMap` semantics (insertion order) | Documented |
| Average lookup | Amortised \(O(1)\) hash maps | Theoretical |
| Key identity | Uses `==` / `hashCode` — mutating fields used in `hashCode` after insert is unsafe | Documented / theoretical risk |

### `Queue` (`dart:collection`)

| Topic | Notes | Evidence |
| --- | --- | --- |
| Contract | Queue ADT (`add`/`removeFirst` etc. per interface) | Documented |
| Common impl | `ListQueue` | Documented |

## Implementations (`dart:collection` and related)

### `ListQueue`

Double-ended queue backed by a list/ring structure. Efficient end operations; not a substitute for indexed `List` random access patterns. **Documented** API; end-ops **theoretical** \(O(1)\) amortised under normal use.

### `HashMap` / `LinkedHashMap`

| Type | Ordering | Notes |
| --- | --- | --- |
| `HashMap` | Unspecified iteration order | Prefer when order irrelevant |
| `LinkedHashMap` | Insertion order | Default for map literals |

Lookup/insert average \(O(1)\) — **theoretical** with hash assumptions; order behaviour — **documented**.

### `HashSet` / `LinkedHashSet`

Analogous to maps: hash-based uniqueness; linked variant preserves insertion order — **documented**.

### `SplayTreeMap` / `SplayTreeSet`

Ordered by compare function; operations typically \(O(\log n)\) amortised for splay trees — **theoretical**; ordering contract — **documented**. Prefer when sorted iteration by key is required without separate sorts.

### `LinkedList` (`dart:collection`)

Doubly linked list of `LinkedListEntry` nodes. Efficient splice given an entry; poor random access — **documented** model. Different from `dds_lab` educational linked lists.

### Unmodifiable views

`UnmodifiableListView`, `UnmodifiableMapView`, etc. Prevent mutation through the view; underlying collection may still change; **not** deep immutability — **documented**.

### `typed_data`

`Uint8List`, `Float64List`, etc. Dense typed numeric storage; excellent for binary/numeric buffers; not general object collections — **documented**.

### `package:collection` — `PriorityQueue`

Heap-backed priority queue from the `collection` package (version pinned in `tools/dds_lab/pubspec.lock`, e.g. **1.19.1** at lock time). Comparator-defined order; extract-min style workloads — consult package docs (**documented**); complexity **theoretical** \(O(\log n)\) typical heap ops.

## Educational models (`dds_lab`)

Teaching structures (stack, queue, singly/doubly linked lists, binary heap, BST, hash table, graph, disjoint set, LRU cache, circular buffer) are **educational models**. They may:

- expose instrumentation hooks for labs;
- simplify collision strategies;
- differ from SDK performance characteristics.

Label teaching vs SDK in answers. Prefer SDK types in production Flutter code unless a deliberate structure is required.

## Quick selection hints (rules, not scores)

See also `decision-engine.md` and `scripts/decision.mjs`.

- Frequent membership, no duplicates needed → `Set` / `LinkedHashSet`
- Key lookup → `Map` / `LinkedHashMap` or `HashMap`
- Stable index + order → `List`
- Sorted key order without manual sort → `SplayTreeMap` / `SplayTreeSet`
- Queue workloads → `Queue`/`ListQueue`
- Priority extract → `PriorityQueue` (`package:collection`)
