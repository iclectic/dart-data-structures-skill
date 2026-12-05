# Sources

Authoritative links and package versions referenced by this skill. Verify live docs for your SDK; baseline discussed in DDS docs: **Dart 3.14.2**.

## Dart / Flutter documentation

- Dart language & libraries: https://dart.dev/guides
- `dart:core` collections overview: https://api.dart.dev/stable/dart-core/dart-core-library.html
- `dart:collection`: https://api.dart.dev/stable/dart-collection/dart-collection-library.html
- `dart:typed_data`: https://api.dart.dev/stable/dart-typed-data/dart-typed-data-library.html
- Isolates: https://dart.dev/language/concurrency
- Flutter performance: https://docs.flutter.dev/perf
- Effective Dart: https://dart.dev/effective-dart

## Packages used by `dds_lab` (lockfile at skill authoring)

From `tools/dds_lab/pubspec.yaml` / `pubspec.lock` at 0.1.0 vertical slice:

| Package | Constraint / locked | Role |
| --- | --- | --- |
| SDK | `^3.5.0` (docs baseline **3.14.2**) | Language / VM |
| `collection` | `^1.19.0` / locked **1.19.1** | `PriorityQueue` and helpers |
| `benchmark_harness` | `^2.3.1` / locked **2.4.0** | Microbenchmarks |
| `test` | `^1.25.8` (dev; resolve via lockfile) | Unit tests |

Pub pages:

- https://pub.dev/packages/collection
- https://pub.dev/packages/benchmark_harness
- https://pub.dev/packages/test

## Related Dart agent skills

- Dart team agent skills: https://github.com/dart-lang/skills

## Licence

This skill is MIT-licensed; see repository `LICENSE`. Preserve third-party notices when vendoring.
