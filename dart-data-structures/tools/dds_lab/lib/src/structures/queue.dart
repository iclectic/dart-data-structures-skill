/// FIFO queue backed by [ListQueue].
///
/// Invariant: enqueue appends at the rear; dequeue removes from the front.
library;

import 'dart:collection' show ListQueue;

/// Simple FIFO queue.
class Queue<T> {
  final ListQueue<T> _q = ListQueue<T>();

  /// Number of elements.
  int get length => _q.length;

  /// Whether the queue is empty.
  bool get isEmpty => _q.isEmpty;

  /// Enqueues [value] at the rear — amortised O(1).
  void enqueue(T value) => _q.addLast(value);

  /// Dequeues and returns the front value.
  ///
  /// Throws [StateError] when empty.
  T dequeue() {
    if (_q.isEmpty) {
      throw StateError('Cannot dequeue from an empty queue');
    }
    return _q.removeFirst();
  }

  /// Returns the front value without removing it.
  ///
  /// Throws [StateError] when empty.
  T peek() {
    if (_q.isEmpty) {
      throw StateError('Cannot peek an empty queue');
    }
    return _q.first;
  }

  /// Removes all elements.
  void clear() => _q.clear();

  /// Front-to-back snapshot.
  List<T> toList() => _q.toList(growable: false);
}
