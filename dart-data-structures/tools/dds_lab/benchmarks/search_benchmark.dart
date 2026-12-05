import 'package:benchmark_harness/benchmark_harness.dart';
import 'package:dds_lab/dds_lab.dart';

/// Compares [linearSearch] against [binarySearch] on a sorted list.
///
/// Run with: `dart run benchmarks/search_benchmark.dart`
void main() {
  LinearSearchBenchmark(1000).report();
  BinarySearchBenchmark(1000).report();
  LinearSearchBenchmark(10000).report();
  BinarySearchBenchmark(10000).report();
}

class LinearSearchBenchmark extends BenchmarkBase {
  LinearSearchBenchmark(this.n) : super('linearSearch n=$n');

  final int n;
  late List<int> data;
  late int needle;

  @override
  void setup() {
    data = List<int>.generate(n, (i) => i);
    needle = n ~/ 2;
  }

  @override
  void run() {
    // ignore: unused_local_variable
    final idx = linearSearch(data, needle);
  }
}

class BinarySearchBenchmark extends BenchmarkBase {
  BinarySearchBenchmark(this.n) : super('binarySearch n=$n');

  final int n;
  late List<int> data;
  late int needle;

  @override
  void setup() {
    data = List<int>.generate(n, (i) => i);
    needle = n ~/ 2;
  }

  @override
  void run() {
    // ignore: unused_local_variable
    final idx = binarySearch(data, needle);
  }
}
