/// Classic comparison and counting sorts.
///
/// Unless noted, each sort returns a **new** sorted list and leaves the input
/// unchanged. Counting sort accepts non-negative integers only.
///
/// Comparison sorts use an optional [Comparator]; when omitted, elements must
/// implement [Comparable] (e.g. `int`, `String`, `double`).
library;

/// Default comparison for values that implement [Comparable].
Comparator<T> _defaultCompare<T>() =>
    (a, b) => (a as Comparable).compareTo(b);

List<T> _copy<T>(List<T> list) => List<T>.of(list);

/// Bubble sort — O(n²). Stable.
List<T> bubbleSort<T>(List<T> input, {Comparator<T>? compare}) {
  final cmp = compare ?? _defaultCompare<T>();
  final list = _copy(input);
  final n = list.length;
  for (var i = 0; i < n; i++) {
    var swapped = false;
    for (var j = 0; j < n - 1 - i; j++) {
      if (cmp(list[j], list[j + 1]) > 0) {
        final tmp = list[j];
        list[j] = list[j + 1];
        list[j + 1] = tmp;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return list;
}

/// Selection sort — O(n²). Not stable.
List<T> selectionSort<T>(List<T> input, {Comparator<T>? compare}) {
  final cmp = compare ?? _defaultCompare<T>();
  final list = _copy(input);
  final n = list.length;
  for (var i = 0; i < n; i++) {
    var minIdx = i;
    for (var j = i + 1; j < n; j++) {
      if (cmp(list[j], list[minIdx]) < 0) {
        minIdx = j;
      }
    }
    if (minIdx != i) {
      final tmp = list[i];
      list[i] = list[minIdx];
      list[minIdx] = tmp;
    }
  }
  return list;
}

/// Insertion sort — O(n²), O(n) on nearly sorted input. Stable.
List<T> insertionSort<T>(List<T> input, {Comparator<T>? compare}) {
  final cmp = compare ?? _defaultCompare<T>();
  final list = _copy(input);
  for (var i = 1; i < list.length; i++) {
    final key = list[i];
    var j = i - 1;
    while (j >= 0 && cmp(list[j], key) > 0) {
      list[j + 1] = list[j];
      j--;
    }
    list[j + 1] = key;
  }
  return list;
}

/// Merge sort — O(n log n). Stable.
List<T> mergeSort<T>(List<T> input, {Comparator<T>? compare}) {
  if (input.length <= 1) return _copy(input);
  final cmp = compare ?? _defaultCompare<T>();
  return _mergeSortRange(input, 0, input.length, cmp);
}

List<T> _mergeSortRange<T>(
  List<T> src,
  int lo,
  int hi,
  Comparator<T> cmp,
) {
  final len = hi - lo;
  if (len <= 1) return src.sublist(lo, hi);
  final mid = lo + (len >> 1);
  final left = _mergeSortRange(src, lo, mid, cmp);
  final right = _mergeSortRange(src, mid, hi, cmp);
  return _merge(left, right, cmp);
}

List<T> _merge<T>(List<T> a, List<T> b, Comparator<T> cmp) {
  final out = <T>[];
  var i = 0;
  var j = 0;
  while (i < a.length && j < b.length) {
    if (cmp(a[i], b[j]) <= 0) {
      out.add(a[i++]);
    } else {
      out.add(b[j++]);
    }
  }
  while (i < a.length) {
    out.add(a[i++]);
  }
  while (j < b.length) {
    out.add(b[j++]);
  }
  return out;
}

/// Quick sort — average O(n log n), worst O(n²). Not stable.
///
/// Uses Lomuto partition with the last element as pivot.
List<T> quickSort<T>(List<T> input, {Comparator<T>? compare}) {
  final cmp = compare ?? _defaultCompare<T>();
  final list = _copy(input);
  _quickSortInPlace(list, 0, list.length - 1, cmp);
  return list;
}

void _quickSortInPlace<T>(
  List<T> list,
  int lo,
  int hi,
  Comparator<T> cmp,
) {
  if (lo >= hi) return;
  final p = _partition(list, lo, hi, cmp);
  _quickSortInPlace(list, lo, p - 1, cmp);
  _quickSortInPlace(list, p + 1, hi, cmp);
}

int _partition<T>(List<T> list, int lo, int hi, Comparator<T> cmp) {
  final pivot = list[hi];
  var i = lo;
  for (var j = lo; j < hi; j++) {
    if (cmp(list[j], pivot) <= 0) {
      final tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
      i++;
    }
  }
  final tmp = list[i];
  list[i] = list[hi];
  list[hi] = tmp;
  return i;
}

/// Heap sort — O(n log n). Not stable.
List<T> heapSort<T>(List<T> input, {Comparator<T>? compare}) {
  final cmp = compare ?? _defaultCompare<T>();
  final list = _copy(input);
  final n = list.length;
  for (var i = (n >> 1) - 1; i >= 0; i--) {
    _siftDown(list, n, i, cmp);
  }
  for (var end = n - 1; end > 0; end--) {
    final tmp = list[0];
    list[0] = list[end];
    list[end] = tmp;
    _siftDown(list, end, 0, cmp);
  }
  return list;
}

void _siftDown<T>(List<T> list, int size, int root, Comparator<T> cmp) {
  while (true) {
    var largest = root;
    final left = 2 * root + 1;
    final right = 2 * root + 2;
    if (left < size && cmp(list[left], list[largest]) > 0) {
      largest = left;
    }
    if (right < size && cmp(list[right], list[largest]) > 0) {
      largest = right;
    }
    if (largest == root) return;
    final tmp = list[root];
    list[root] = list[largest];
    list[largest] = tmp;
    root = largest;
  }
}

/// Counting sort for **non-negative** integers — O(n + k). Stable.
///
/// Throws [ArgumentError] if any value is negative.
List<int> countingSort(List<int> input) {
  if (input.isEmpty) return <int>[];

  var maxVal = 0;
  for (final v in input) {
    if (v < 0) {
      throw ArgumentError.value(
        v,
        'input',
        'countingSort requires non-negative integers',
      );
    }
    if (v > maxVal) maxVal = v;
  }

  final counts = List<int>.filled(maxVal + 1, 0);
  for (final v in input) {
    counts[v]++;
  }

  final out = List<int>.filled(input.length, 0);
  var idx = 0;
  for (var value = 0; value <= maxVal; value++) {
    for (var c = 0; c < counts[value]; c++) {
      out[idx++] = value;
    }
  }
  return out;
}
