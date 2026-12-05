/// Common algorithmic technique helpers for teaching demos.
library;

/// Builds a prefix-sum array where `result[i]` equals the sum of
/// `values[0] + ... + values[i - 1]`, and `result[0] == 0`.
///
/// Length of the result is `values.length + 1`. Range sum of
/// `values[lo..hi)` is `result[hi] - result[lo]`.
List<int> prefixSums(List<int> values) {
  final result = List<int>.filled(values.length + 1, 0);
  for (var i = 0; i < values.length; i++) {
    result[i + 1] = result[i] + values[i];
  }
  return result;
}

/// Two-pointer demonstration: returns a pair of indices `(i, j)` with
/// `i < j` such that `sorted[i] + sorted[j] == target`, or `null` if none.
///
/// Requires [sorted] to be sorted in non-decreasing order.
({int i, int j})? twoPointersPairSum(List<int> sorted, int target) {
  var lo = 0;
  var hi = sorted.length - 1;
  while (lo < hi) {
    final sum = sorted[lo] + sorted[hi];
    if (sum == target) return (i: lo, j: hi);
    if (sum < target) {
      lo++;
    } else {
      hi--;
    }
  }
  return null;
}
