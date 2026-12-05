import 'package:benchmark_harness/benchmark_harness.dart';

/// Compares [List.contains] against [Set.contains] for membership checks.
///
/// Run with: `dart run benchmarks/contains_benchmark.dart`
void main() {
  ListContainsBenchmark(1000).report();
  SetContainsBenchmark(1000).report();
  ListContainsBenchmark(10000).report();
  SetContainsBenchmark(10000).report();
}

class ListContainsBenchmark extends BenchmarkBase {
  ListContainsBenchmark(this.n) : super('List.contains n=$n');

  final int n;
  late List<int> data;
  late int needle;

  @override
  void setup() {
    data = List<int>.generate(n, (i) => i);
    needle = n - 1;
  }

  @override
  void run() {
    // ignore: unused_local_variable
    final found = data.contains(needle);
  }
}

class SetContainsBenchmark extends BenchmarkBase {
  SetContainsBenchmark(this.n) : super('Set.contains n=$n');

  final int n;
  late Set<int> data;
  late int needle;

  @override
  void setup() {
    data = Set<int>.from(List<int>.generate(n, (i) => i));
    needle = n - 1;
  }

  @override
  void run() {
    // ignore: unused_local_variable
    final found = data.contains(needle);
  }
}
