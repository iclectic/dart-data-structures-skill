/// Least-recently-used (LRU) cache with O(1) get / put.
///
/// Backed by a doubly linked list (recency order) plus a hash map.
///
/// Invariant: the map and list always contain the same keys; the head is the
/// most recently used entry and the tail is the least recently used.
library;

class _LruNode<K, V> {
  _LruNode(this.key, this.value);

  final K key;
  V value;
  _LruNode<K, V>? prev;
  _LruNode<K, V>? next;
}

/// LRU cache of fixed [capacity].
class LruCache<K, V> {
  /// Creates a cache holding at most [capacity] entries.
  LruCache(this.capacity) {
    if (capacity <= 0) {
      throw ArgumentError.value(capacity, 'capacity', 'must be positive');
    }
  }

  /// Maximum number of entries.
  final int capacity;

  final Map<K, _LruNode<K, V>> _map = {};
  _LruNode<K, V>? _head; // MRU
  _LruNode<K, V>? _tail; // LRU

  /// Current number of entries.
  int get length => _map.length;

  /// Whether empty.
  bool get isEmpty => _map.isEmpty;

  /// Returns the value for [key], marking it most-recently used, or `null`.
  V? get(K key) {
    final node = _map[key];
    if (node == null) return null;
    _moveToHead(node);
    return node.value;
  }

  /// Inserts or updates [key] → [value], evicting the LRU entry if over capacity.
  void put(K key, V value) {
    final existing = _map[key];
    if (existing != null) {
      existing.value = value;
      _moveToHead(existing);
      return;
    }
    final node = _LruNode(key, value);
    _map[key] = node;
    _addToHead(node);
    if (_map.length > capacity) {
      final evicted = _removeTail();
      if (evicted != null) {
        _map.remove(evicted.key);
      }
    }
  }

  /// Whether [key] is present (does not update recency).
  bool containsKey(K key) => _map.containsKey(key);

  /// Removes [key] if present.
  bool remove(K key) {
    final node = _map.remove(key);
    if (node == null) return false;
    _unlink(node);
    return true;
  }

  /// Keys from most- to least-recently used.
  List<K> keysMruOrder() {
    final out = <K>[];
    var curr = _head;
    while (curr != null) {
      out.add(curr.key);
      curr = curr.next;
    }
    return out;
  }

  void _addToHead(_LruNode<K, V> node) {
    node.prev = null;
    node.next = _head;
    if (_head != null) _head!.prev = node;
    _head = node;
    _tail ??= node;
  }

  void _unlink(_LruNode<K, V> node) {
    final prev = node.prev;
    final next = node.next;
    if (prev == null) {
      _head = next;
    } else {
      prev.next = next;
    }
    if (next == null) {
      _tail = prev;
    } else {
      next.prev = prev;
    }
    node.prev = null;
    node.next = null;
  }

  void _moveToHead(_LruNode<K, V> node) {
    _unlink(node);
    _addToHead(node);
  }

  _LruNode<K, V>? _removeTail() {
    final t = _tail;
    if (t == null) return null;
    _unlink(t);
    return t;
  }
}
