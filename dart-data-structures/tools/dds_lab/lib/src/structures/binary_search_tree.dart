/// Binary search tree (BST) over comparable keys.
///
/// Invariant: for every node `n`, all keys in the left subtree are `< n.key`
/// and all keys in the right subtree are `> n.key`. Duplicate inserts are
/// ignored (set semantics).
library;

Comparator<T> _defaultCompare<T>() =>
    (a, b) => (a as Comparable).compareTo(b);

/// BST node.
class BstNode<T> {
  /// Creates a node for [key].
  BstNode(this.key);

  /// Key stored at this node.
  T key;

  /// Left child.
  BstNode<T>? left;

  /// Right child.
  BstNode<T>? right;
}

/// Binary search tree.
class BinarySearchTree<T> {
  /// Creates an empty BST. Elements must be [Comparable] unless [compare] is set.
  BinarySearchTree({Comparator<T>? compare})
      : _compare = compare ?? _defaultCompare<T>();

  final Comparator<T> _compare;
  BstNode<T>? _root;
  int _size = 0;

  /// Root node, or `null` when empty.
  BstNode<T>? get root => _root;

  /// Number of distinct keys.
  int get size => _size;

  /// Whether empty.
  bool get isEmpty => _size == 0;

  /// Inserts [key] if absent. Returns whether newly inserted.
  bool insert(T key) {
    if (_root == null) {
      _root = BstNode(key);
      _size = 1;
      return true;
    }
    var curr = _root!;
    while (true) {
      final cmp = _compare(key, curr.key);
      if (cmp == 0) return false;
      if (cmp < 0) {
        if (curr.left == null) {
          curr.left = BstNode(key);
          _size++;
          return true;
        }
        curr = curr.left!;
      } else {
        if (curr.right == null) {
          curr.right = BstNode(key);
          _size++;
          return true;
        }
        curr = curr.right!;
      }
    }
  }

  /// Whether [key] is present.
  bool contains(T key) {
    var curr = _root;
    while (curr != null) {
      final cmp = _compare(key, curr.key);
      if (cmp == 0) return true;
      curr = cmp < 0 ? curr.left : curr.right;
    }
    return false;
  }

  /// Removes [key] if present. Returns whether removed.
  bool remove(T key) {
    final result = _remove(_root, key);
    _root = result.node;
    if (result.removed) _size--;
    return result.removed;
  }

  ({BstNode<T>? node, bool removed}) _remove(BstNode<T>? node, T key) {
    if (node == null) return (node: null, removed: false);
    final cmp = _compare(key, node.key);
    if (cmp < 0) {
      final r = _remove(node.left, key);
      node.left = r.node;
      return (node: node, removed: r.removed);
    }
    if (cmp > 0) {
      final r = _remove(node.right, key);
      node.right = r.node;
      return (node: node, removed: r.removed);
    }
    // Found.
    if (node.left == null) return (node: node.right, removed: true);
    if (node.right == null) return (node: node.left, removed: true);
    // Two children: replace with in-order successor.
    var succParent = node;
    var succ = node.right!;
    while (succ.left != null) {
      succParent = succ;
      succ = succ.left!;
    }
    node.key = succ.key;
    if (succParent == node) {
      succParent.right = succ.right;
    } else {
      succParent.left = succ.right;
    }
    return (node: node, removed: true);
  }

  /// In-order traversal (sorted ascending).
  List<T> inOrder() {
    final out = <T>[];
    void walk(BstNode<T>? n) {
      if (n == null) return;
      walk(n.left);
      out.add(n.key);
      walk(n.right);
    }

    walk(_root);
    return out;
  }

  /// Validates the BST ordering invariant.
  bool checkInvariant() {
    bool walk(BstNode<T>? n, T? lo, T? hi) {
      if (n == null) return true;
      if (lo != null && _compare(n.key, lo) <= 0) return false;
      if (hi != null && _compare(n.key, hi) >= 0) return false;
      return walk(n.left, lo, n.key) && walk(n.right, n.key, hi);
    }

    return walk(_root, null, null);
  }
}
