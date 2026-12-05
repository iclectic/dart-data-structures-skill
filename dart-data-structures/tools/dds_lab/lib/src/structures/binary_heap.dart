/// Binary heap (priority queue) supporting min-heap or max-heap order.
///
/// Invariant (min-heap): for every index `i`,
/// `heap[i] <= heap[2i+1]` and `heap[i] <= heap[2i+2]` (when children exist).
/// Max-heap uses the opposite comparison.
library;

Comparator<T> _defaultCompare<T>() =>
    (a, b) => (a as Comparable).compareTo(b);

/// Binary heap over comparable elements (or a custom [Comparator]).
class BinaryHeap<T> {
  /// Creates an empty heap. Pass [maxHeap] `true` for a max-heap.
  BinaryHeap({Comparator<T>? compare, bool maxHeap = false})
      : _maxHeap = maxHeap,
        _userCompare = compare ?? _defaultCompare<T>();

  /// Builds a heap from [items] in O(n).
  factory BinaryHeap.from(
    Iterable<T> items, {
    Comparator<T>? compare,
    bool maxHeap = false,
  }) {
    final heap = BinaryHeap<T>(compare: compare, maxHeap: maxHeap);
    heap._data.addAll(items);
    for (var i = (heap._data.length >> 1) - 1; i >= 0; i--) {
      heap._siftDown(i);
    }
    return heap;
  }

  final bool _maxHeap;
  final Comparator<T> _userCompare;
  final List<T> _data = <T>[];

  /// Number of elements.
  int get length => _data.length;

  /// Whether empty.
  bool get isEmpty => _data.isEmpty;

  /// Whether this is a max-heap.
  bool get isMaxHeap => _maxHeap;

  int _cmp(T a, T b) {
    final c = _userCompare(a, b);
    return _maxHeap ? -c : c;
  }

  /// Inserts [value] — O(log n).
  void push(T value) {
    _data.add(value);
    _siftUp(_data.length - 1);
  }

  /// Removes and returns the root (min or max) — O(log n).
  ///
  /// Throws [StateError] when empty.
  T pop() {
    if (_data.isEmpty) {
      throw StateError('Cannot pop from an empty heap');
    }
    final root = _data.first;
    final last = _data.removeLast();
    if (_data.isNotEmpty) {
      _data[0] = last;
      _siftDown(0);
    }
    return root;
  }

  /// Peeks at the root without removal.
  ///
  /// Throws [StateError] when empty.
  T peek() {
    if (_data.isEmpty) {
      throw StateError('Cannot peek an empty heap');
    }
    return _data.first;
  }

  void _siftUp(int index) {
    var i = index;
    while (i > 0) {
      final parent = (i - 1) >> 1;
      if (_cmp(_data[i], _data[parent]) >= 0) break;
      final tmp = _data[i];
      _data[i] = _data[parent];
      _data[parent] = tmp;
      i = parent;
    }
  }

  void _siftDown(int index) {
    var i = index;
    final n = _data.length;
    while (true) {
      final left = 2 * i + 1;
      final right = 2 * i + 2;
      var best = i;
      if (left < n && _cmp(_data[left], _data[best]) < 0) best = left;
      if (right < n && _cmp(_data[right], _data[best]) < 0) best = right;
      if (best == i) return;
      final tmp = _data[i];
      _data[i] = _data[best];
      _data[best] = tmp;
      i = best;
    }
  }

  /// Snapshot of the underlying array (heap order, not sorted).
  List<T> toList() => List<T>.of(_data);

  /// Validates the heap property. Useful in tests.
  bool checkInvariant() {
    for (var i = 0; i < _data.length; i++) {
      final left = 2 * i + 1;
      final right = 2 * i + 2;
      if (left < _data.length && _cmp(_data[i], _data[left]) > 0) return false;
      if (right < _data.length && _cmp(_data[i], _data[right]) > 0) {
        return false;
      }
    }
    return true;
  }
}
