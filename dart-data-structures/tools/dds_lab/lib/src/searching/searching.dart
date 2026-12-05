/// Classic searching helpers.
///
/// Binary-search variants require a **non-decreasing** (sorted ascending) list
/// under the supplied (or default) [Comparator].
library;

/// Default comparison for values that implement [Comparable].
Comparator<T> _defaultCompare<T>() =>
    (a, b) => (a as Comparable).compareTo(b);

/// Returns the first index of [target] in [list], or `-1` if absent.
///
/// Runs in O(n) time. Works on unsorted lists.
int linearSearch<T>(List<T> list, T target) {
  for (var i = 0; i < list.length; i++) {
    if (list[i] == target) return i;
  }
  return -1;
}

/// Binary search over a sorted ascending [list].
///
/// Returns the index of [target], or `-1` if not found.
/// When duplicates exist, any matching index may be returned.
int binarySearch<T>(
  List<T> list,
  T target, {
  Comparator<T>? compare,
}) {
  final cmp = compare ?? _defaultCompare<T>();
  var lo = 0;
  var hi = list.length - 1;
  while (lo <= hi) {
    final mid = lo + ((hi - lo) >> 1);
    final c = cmp(list[mid], target);
    if (c == 0) return mid;
    if (c < 0) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return -1;
}

/// First index where `list[i] >= target`, or [list.length] if every element
/// is strictly less than [target].
int lowerBound<T>(
  List<T> list,
  T target, {
  Comparator<T>? compare,
}) {
  final cmp = compare ?? _defaultCompare<T>();
  var lo = 0;
  var hi = list.length;
  while (lo < hi) {
    final mid = lo + ((hi - lo) >> 1);
    if (cmp(list[mid], target) < 0) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

/// First index where `list[i] > target`, or [list.length] if every element
/// is less than or equal to [target].
int upperBound<T>(
  List<T> list,
  T target, {
  Comparator<T>? compare,
}) {
  final cmp = compare ?? _defaultCompare<T>();
  var lo = 0;
  var hi = list.length;
  while (lo < hi) {
    final mid = lo + ((hi - lo) >> 1);
    if (cmp(list[mid], target) <= 0) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

/// Searches a rotated sorted ascending array.
///
/// Example: `[4, 5, 6, 7, 0, 1, 2]` is a rotation of `[0, 1, 2, 4, 5, 6, 7]`.
/// Returns the index of [target], or `-1` if absent.
int searchRotated<T>(
  List<T> list,
  T target, {
  Comparator<T>? compare,
}) {
  if (list.isEmpty) return -1;
  final cmp = compare ?? _defaultCompare<T>();

  var lo = 0;
  var hi = list.length - 1;
  while (lo <= hi) {
    final mid = lo + ((hi - lo) >> 1);
    final midVal = list[mid];
    if (cmp(midVal, target) == 0) return mid;

    // Left half is sorted.
    if (cmp(list[lo], midVal) <= 0) {
      if (cmp(list[lo], target) <= 0 && cmp(target, midVal) < 0) {
        hi = mid - 1;
      } else {
        lo = mid + 1;
      }
    } else {
      // Right half is sorted.
      if (cmp(midVal, target) < 0 && cmp(target, list[hi]) <= 0) {
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
  }
  return -1;
}
