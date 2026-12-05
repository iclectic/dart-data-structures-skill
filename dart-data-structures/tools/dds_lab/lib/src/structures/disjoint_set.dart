/// Disjoint-set (Union–Find) with union by rank and path compression.
///
/// Invariant: after [find], the representative of each touched node is the
/// root of its tree; connected elements share the same root.
library;

/// Disjoint-set over integer elements `0 .. size-1`, or over arbitrary keys
/// via [DisjointSet.keyed].
class DisjointSet {
  /// Creates a universe of [size] singleton sets labelled `0 .. size-1`.
  DisjointSet(int size)
      : _parent = List<int>.generate(size, (i) => i),
        _rank = List<int>.filled(size, 0);

  final List<int> _parent;
  final List<int> _rank;

  /// Number of elements in the universe.
  int get size => _parent.length;

  /// Finds the representative of [x] with path compression.
  int find(int x) {
    _check(x);
    if (_parent[x] != x) {
      _parent[x] = find(_parent[x]);
    }
    return _parent[x];
  }

  /// Unites the sets containing [a] and [b] by rank.
  ///
  /// Returns `true` if they were previously disjoint.
  bool union(int a, int b) {
    var ra = find(a);
    var rb = find(b);
    if (ra == rb) return false;
    if (_rank[ra] < _rank[rb]) {
      final tmp = ra;
      ra = rb;
      rb = tmp;
    }
    _parent[rb] = ra;
    if (_rank[ra] == _rank[rb]) {
      _rank[ra]++;
    }
    return true;
  }

  /// Whether [a] and [b] are in the same set.
  bool connected(int a, int b) => find(a) == find(b);

  /// Number of distinct components (sets).
  int componentCount() {
    final roots = <int>{};
    for (var i = 0; i < _parent.length; i++) {
      roots.add(find(i));
    }
    return roots.length;
  }

  void _check(int x) {
    if (x < 0 || x >= _parent.length) {
      throw RangeError.index(x, _parent, 'element');
    }
  }
}

/// Disjoint-set over arbitrary hashable keys.
class KeyedDisjointSet<T> {
  final Map<T, T> _parent = {};
  final Map<T, int> _rank = {};

  /// Ensures [key] exists as a singleton if not already present.
  void makeSet(T key) {
    if (!_parent.containsKey(key)) {
      _parent[key] = key;
      _rank[key] = 0;
    }
  }

  /// Finds the representative of [key], creating a singleton if needed.
  T find(T key) {
    makeSet(key);
    final p = _parent[key]!;
    if (p != key) {
      _parent[key] = find(p);
    }
    return _parent[key] as T;
  }

  /// Unites sets of [a] and [b]. Returns whether newly united.
  bool union(T a, T b) {
    var ra = find(a);
    var rb = find(b);
    if (ra == rb) return false;
    if (_rank[ra]! < _rank[rb]!) {
      final tmp = ra;
      ra = rb;
      rb = tmp;
    }
    _parent[rb] = ra;
    if (_rank[ra] == _rank[rb]) {
      _rank[ra] = _rank[ra]! + 1;
    }
    return true;
  }

  /// Whether [a] and [b] share a component.
  bool connected(T a, T b) => find(a) == find(b);
}
