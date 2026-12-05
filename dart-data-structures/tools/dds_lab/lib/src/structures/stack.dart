/// LIFO stack backed by a growable [List].
///
/// Invariant: the top of the stack is always the last element of the backing
/// store; [length] equals the backing list length.
library;

/// Simple stack.
class Stack<T> {
  final List<T> _items = <T>[];

  /// Number of elements.
  int get length => _items.length;

  /// Whether the stack is empty.
  bool get isEmpty => _items.isEmpty;

  /// Pushes [value] onto the top.
  void push(T value) => _items.add(value);

  /// Removes and returns the top value.
  ///
  /// Throws [StateError] when empty.
  T pop() {
    if (_items.isEmpty) {
      throw StateError('Cannot pop from an empty stack');
    }
    return _items.removeLast();
  }

  /// Returns the top value without removing it.
  ///
  /// Throws [StateError] when empty.
  T peek() {
    if (_items.isEmpty) {
      throw StateError('Cannot peek an empty stack');
    }
    return _items.last;
  }

  /// Removes all elements.
  void clear() => _items.clear();

  /// Bottom-to-top snapshot.
  List<T> toList() => List<T>.of(_items);
}
