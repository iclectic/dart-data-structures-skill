/// Fixed-capacity circular buffer (ring buffer).
///
/// When full, [push] overwrites the oldest element unless [overwrite] is
/// `false`, in which case it throws [StateError].
///
/// Invariants:
/// - `0 <= length <= capacity`
/// - Elements occupy a contiguous logical window of size [length] in the ring.
library;

/// Ring buffer of fixed [capacity].
class CircularBuffer<T> {
  /// Creates a buffer that holds at most [capacity] elements.
  ///
  /// Throws [ArgumentError] if [capacity] is not positive.
  CircularBuffer(int capacity, {this.overwrite = true})
      : capacity = capacity,
        _data = List<T?>.filled(capacity <= 0 ? 1 : capacity, null) {
    if (capacity <= 0) {
      throw ArgumentError.value(capacity, 'capacity', 'must be positive');
    }
  }

  /// Maximum number of elements.
  final int capacity;

  /// When `true` (default), a push into a full buffer overwrites the oldest.
  final bool overwrite;

  final List<T?> _data;
  int _head = 0; // index of oldest element
  int _length = 0;

  /// Current number of stored elements.
  int get length => _length;

  /// Whether no elements are stored.
  bool get isEmpty => _length == 0;

  /// Whether the buffer is at capacity.
  bool get isFull => _length == capacity;

  /// Pushes [value] at the newest end.
  void push(T value) {
    if (isFull) {
      if (!overwrite) {
        throw StateError('CircularBuffer is full');
      }
      _data[_head] = value;
      _head = (_head + 1) % capacity;
      return;
    }
    final index = (_head + _length) % capacity;
    _data[index] = value;
    _length++;
  }

  /// Removes and returns the oldest element.
  ///
  /// Throws [StateError] when empty.
  T pop() {
    if (isEmpty) {
      throw StateError('CircularBuffer is empty');
    }
    final value = _data[_head] as T;
    _data[_head] = null;
    _head = (_head + 1) % capacity;
    _length--;
    return value;
  }

  /// Oldest element without removal.
  ///
  /// Throws [StateError] when empty.
  T peek() {
    if (isEmpty) {
      throw StateError('CircularBuffer is empty');
    }
    return _data[_head] as T;
  }

  /// Oldest-to-newest snapshot.
  List<T> toList() {
    final out = <T>[];
    for (var i = 0; i < _length; i++) {
      out.add(_data[(_head + i) % capacity] as T);
    }
    return out;
  }

  /// Clears the buffer.
  void clear() {
    for (var i = 0; i < capacity; i++) {
      _data[i] = null;
    }
    _head = 0;
    _length = 0;
  }
}
