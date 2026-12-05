# Algorithms

Educational algorithms in `dds_lab` and standard techniques agents should reason about. Complexities are **theoretical** unless noted. Always state assumptions.

## Searching

| Algorithm | Assumptions | Time (typical) | Notes |
| --- | --- | --- | --- |
| Linear search | None on order | \(O(n)\) | Matches `List` scan behaviour |
| Binary search | Random-access + **sorted** ascending (or consistent order) | \(O(\log n)\) | Wrong on unsorted input — verify with tests |
| Hash membership | Good hash distribution | Average \(O(1)\) | Use `Set`/`Map`; worst case theoretical degradation |

**Pitfall:** Calling binary search on an unsorted `List` is a logic bug, not a performance tweak.

## Sorting

| Algorithm | Typical / worst | Stable? | Assumptions / notes |
| --- | --- | --- | --- |
| Insertion sort | \(O(n^2)\) / \(O(n^2)\) | Yes (usual impl) | Good teaching model; tiny \(n\) |
| Selection sort | \(O(n^2)\) | No (usual) | Simple; few swaps variant |
| Merge sort | \(O(n \log n)\) | Yes (usual) | Extra memory typical |
| Quick sort | \(O(n \log n)\) avg / \(O(n^2)\) worst | Usually no | Pivot strategy matters |
| Heap sort | \(O(n \log n)\) | No (usual) | In-place teaching heaps |
| SDK `List.sort` | Implementation-defined modern sort | Check docs | Prefer SDK in production — **documented** API; internals may change |

**Agent rule:** Prefer `list.sort` / `mergeSort` from SDK or `package:collection` helpers in app code; use `dds_lab` sorts for visualisation and teaching.

## Graphs

Representations (educational): adjacency list via `Map`/`List`, edge lists.

| Algorithm | Purpose | Typical complexity | Assumptions |
| --- | --- | --- | --- |
| BFS | Shortest path in unweighted graph | \(O(V+E)\) | Queue; visited set |
| DFS | Reachability / topology prep | \(O(V+E)\) | Stack/recursion; visited set |
| Dijkstra | Non-negative weighted shortest path | Depends on PQ | Non-negative weights |
| Bellman–Ford | Allows negative edges (no neg cycle) | \(O(VE)\) | Detects negative cycles in standard form |
| Kruskal / Prim | MST | Depends on DSU / PQ | Undirected weighted |

Use `Set` for visited membership on large graphs — **theoretical** improvement vs `List.contains`.

## Techniques

| Technique | Use when | Notes |
| --- | --- | --- |
| Two pointers | Sorted arrays, pair sums, windows | Clarify sorted assumption |
| Sliding window | Contiguous subarray constraints | Maintain window invariants |
| Prefix sums | Range sum queries | Preprocess \(O(n)\), query \(O(1)\) |
| Binary search on answer | Monotonic predicate | Prove monotonicity |
| Recursion + memo / DP | Overlapping subproblems | Watch stack depth on UI isolate |
| Union–Find (DSU) | Connectivity / Kruskal | Path compression + union by rank teaching model in `dds_lab` |

## Complexity communication

For each recommendation, agents should state:

1. Algorithm name and implementation source (SDK vs `dds_lab`).
2. Assumptions (sorted, hash quality, weight signs).
3. Evidence label (usually **theoretical** for asymptotics; **benchmark measured** only after runs).
4. Failure mode (e.g. quicksort worst case, binary search on unsorted data).
