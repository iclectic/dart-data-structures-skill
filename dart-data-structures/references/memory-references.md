# Memory and references

Dart values are references to objects (except for typed data / primitives at the language model level). Agents should teach aliasing explicitly — inspiration from tools like Python Tutor’s pedagogy, without claiming identical visualisation.

## Aliasing

```dart
final a = <int>[1, 2, 3];
final b = a;
b.add(4); // a sees 4 — same list object
```

Assignment copies the **reference**, not the list contents.

## Shallow vs deep copy

| Operation | Behaviour |
| --- | --- |
| `List.of(a)`, `[...a]`, `a.toList()` | New list; **shallow** element references |
| `Map.of(m)`, `{...m}` | New map; values still aliased |
| Deep copy | Manual / specialised clone of nested structures |

Mutating a nested model inside a “copied” list still affects other aliases to that model.

## Unmodifiable views

`UnmodifiableListView(source)` rejects mutation through the view; `source` may still mutate. Not a deep freeze — **documented**.

## `hashCode` / `==` mutation risks

Objects used as `Set`/`Map` keys must have stable `hashCode`/`==` while in the collection. Mutating fields that participate in equality after insertion leads to lost entries — **documented** contract risk / **theoretical** failure mode.

```dart
// Anti-pattern sketch: mutable key fields after insert
```

Prefer immutable key types (or record/value types) for map keys.

## Flutter-specific notes

- `setState` with mutated lists in place can confuse `==` optimisations in some widgets; sometimes replacing the list reference is clearer.
- Passing large graphs across isolates copies (with limited transferable exceptions) — see Flutter performance bridge.

## Visualisation

Memory labs should mark alias arrows as **simulated** teaching aids unless backed by a real inspector dump.
