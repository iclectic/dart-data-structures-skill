/// Educational hash table with separate chaining.
///
/// This is a teaching model and does **not** claim parity with Dart's [Map]
/// regarding hashing quality, specialised tables, or concurrent behaviour.
///
/// Invariant: every key hashes into exactly one bucket; collisions share a
/// bucket list. Load factor triggers rehashing when exceeding [_maxLoad].
library;

/// Key–value entry.
class HashEntry<K, V> {
  /// Creates an entry.
  HashEntry(this.key, this.value);

  /// Key.
  final K key;

  /// Value (mutable).
  V value;
}

/// Separate-chaining hash table.
class HashTable<K, V> {
  /// Creates a table with an optional initial [capacity] (bucket count).
  HashTable({int capacity = 16})
      : _buckets = List<List<HashEntry<K, V>>>.generate(
          _nextPowerOfTwo(capacity < 4 ? 4 : capacity),
          (_) => <HashEntry<K, V>>[],
        );

  static const double _maxLoad = 0.75;

  List<List<HashEntry<K, V>>> _buckets;
  int _size = 0;

  /// Number of key–value pairs.
  int get length => _size;

  /// Whether empty.
  bool get isEmpty => _size == 0;

  /// Current bucket count (power of two).
  int get capacity => _buckets.length;

  int _index(K key) => key.hashCode & (_buckets.length - 1);

  /// Inserts or updates [key] → [value].
  void put(K key, V value) {
    final bucket = _buckets[_index(key)];
    for (final e in bucket) {
      if (e.key == key) {
        e.value = value;
        return;
      }
    }
    bucket.add(HashEntry(key, value));
    _size++;
    if (_size / _buckets.length > _maxLoad) {
      _rehash();
    }
  }

  /// Returns the value for [key], or `null` if absent.
  ///
  /// Note: cannot distinguish a stored `null` value from absence when `V`
  /// is nullable — use [containsKey] for that.
  V? get(K key) {
    final bucket = _buckets[_index(key)];
    for (final e in bucket) {
      if (e.key == key) return e.value;
    }
    return null;
  }

  /// Whether [key] is present.
  bool containsKey(K key) {
    final bucket = _buckets[_index(key)];
    for (final e in bucket) {
      if (e.key == key) return true;
    }
    return false;
  }

  /// Removes [key]. Returns whether it was present.
  bool remove(K key) {
    final bucket = _buckets[_index(key)];
    for (var i = 0; i < bucket.length; i++) {
      if (bucket[i].key == key) {
        bucket.removeAt(i);
        _size--;
        return true;
      }
    }
    return false;
  }

  void _rehash() {
    final old = _buckets;
    _buckets = List<List<HashEntry<K, V>>>.generate(
      old.length * 2,
      (_) => <HashEntry<K, V>>[],
    );
    _size = 0;
    for (final bucket in old) {
      for (final e in bucket) {
        put(e.key, e.value);
      }
    }
  }

  /// All keys in unspecified order.
  Iterable<K> get keys sync* {
    for (final bucket in _buckets) {
      for (final e in bucket) {
        yield e.key;
      }
    }
  }

  static int _nextPowerOfTwo(int n) {
    var c = 1;
    while (c < n) {
      c <<= 1;
    }
    return c;
  }
}
