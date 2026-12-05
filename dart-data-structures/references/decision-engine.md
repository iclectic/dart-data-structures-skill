# Decision engine

Transparent recommendation rules for Dart collections. Implemented by `scripts/decision.mjs`. **Not** an opaque ML scorer and **not** a source of fabricated benchmarks.

## Workload questionnaire

| Field | Meaning | Example values |
| --- | --- | --- |
| `size` | Approximate element count | `100`, `50000` |
| `readFreq` | How often you iterate/read | `rare`, `occasional`, `frequent` |
| `writeFreq` | Inserts/removes/updates | `rare`, `occasional`, `frequent` |
| `membership` | `contains`-style checks | `rare`, `occasional`, `frequent` |
| `indexedAccess` | Need `list[i]` | `none`, `occasional`, `frequent` |
| `ordering` | Order requirements | `irrelevant`, `insertion`, `sorted` |
| `duplicates` | Allow duplicate values | `allow`, `forbid` |
| `keyLookup` | Access by key | `none`, `occasional`, `frequent` |
| `mutability` | Mutation expectations | `mutable`, `readOnlyView`, `copyOnWritePreferred` |
| `worstCase` | Care about hash degradation / hard bounds | `relaxed`, `important` |

## Rule sketch (explanatory)

Rules are additive preferences with short reasons:

1. **`keyLookup` frequent** → favour `Map` (`LinkedHashMap` if `ordering=insertion`, `HashMap` if `ordering=irrelevant`, `SplayTreeMap` if `ordering=sorted`).
2. **`membership` frequent** and **`duplicates=forbid`** and keys not needed → favour `Set` (linked vs hash vs splay as with maps).
3. **`indexedAccess` frequent** → favour `List`.
4. **`ordering=sorted`** without separate sort passes → favour splay tree map/set.
5. **`duplicates=allow`** → avoid `Set` as primary store; use `List` or multimap patterns.
6. **Queue-like** workloads (if described in free text / future flags) → `ListQueue`.
7. **`worstCase=important`** for pure membership → mention tree sets/maps as bounded logarithmic alternatives; still document hash average cases honestly.
8. **`size` large** + frequent membership on `List` → strongly warn against repeated `List.contains` (**theoretical** \(O(n)\) per call).
9. **`mutability=readOnlyView`** → suggest unmodifiable views with aliasing caveats.
10. Flutter UI-isolate context → attach performance-bridge warning when membership/sorting would run per frame.

Each recommendation prints **why**, citing Dart semantics — never invented millisecond timings.

## Output shape

Ranked shortlist (typically top 3) with:

- candidate type / pattern;
- fit rationale;
- caveats;
- evidence labels (`theoretical` / `documented`);
- suggested follow-up (`whatif.mjs`, benchmark, tests).

## Anti-goals

- No hidden weighted neural score.
- No claiming SDK internals beyond docs.
- No replacing measurement when the user needs real timings.
