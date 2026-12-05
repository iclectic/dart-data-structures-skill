/// Doubly linked list with head / tail pointers.
///
/// Invariants:
/// - [length] matches the node count from [head] via `.next`.
/// - For every node `n` with a next, `n.next!.prev == n`.
/// - Empty ⇒ both [head] and [tail] are `null`.
library;

/// Node in a doubly linked list.
class DoublyNode<T> {
  /// Creates a node holding [value].
  DoublyNode(this.value);

  /// Payload.
  T value;

  /// Predecessor, or `null` at the head.
  DoublyNode<T>? prev;

  /// Successor, or `null` at the tail.
  DoublyNode<T>? next;
}

/// Doubly linked list.
class DoublyLinkedList<T> {
  DoublyNode<T>? _head;
  DoublyNode<T>? _tail;
  int _length = 0;

  /// Head node, or `null` when empty.
  DoublyNode<T>? get head => _head;

  /// Tail node, or `null` when empty.
  DoublyNode<T>? get tail => _tail;

  /// Number of elements.
  int get length => _length;

  /// Whether the list has no elements.
  bool get isEmpty => _length == 0;

  /// Appends [value] at the tail — O(1).
  void append(T value) {
    final node = DoublyNode(value);
    if (_tail == null) {
      _head = _tail = node;
    } else {
      node.prev = _tail;
      _tail!.next = node;
      _tail = node;
    }
    _length++;
  }

  /// Inserts [value] at the head — O(1).
  void prepend(T value) {
    final node = DoublyNode(value);
    if (_head == null) {
      _head = _tail = node;
    } else {
      node.next = _head;
      _head!.prev = node;
      _head = node;
    }
    _length++;
  }

  /// Removes and returns the head value, or `null` if empty — O(1).
  T? removeFirst() {
    if (_head == null) return null;
    final value = _head!.value;
    _head = _head!.next;
    if (_head == null) {
      _tail = null;
    } else {
      _head!.prev = null;
    }
    _length--;
    return value;
  }

  /// Removes and returns the tail value, or `null` if empty — O(1).
  T? removeLast() {
    if (_tail == null) return null;
    final value = _tail!.value;
    _tail = _tail!.prev;
    if (_tail == null) {
      _head = null;
    } else {
      _tail!.next = null;
    }
    _length--;
    return value;
  }

  /// Removes the first occurrence of [value]. Returns whether removed — O(n).
  bool remove(T value) {
    var curr = _head;
    while (curr != null) {
      if (curr.value == value) {
        _unlink(curr);
        return true;
      }
      curr = curr.next;
    }
    return false;
  }

  void _unlink(DoublyNode<T> node) {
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
    _length--;
  }

  /// Whether [value] appears — O(n).
  bool contains(T value) {
    var curr = _head;
    while (curr != null) {
      if (curr.value == value) return true;
      curr = curr.next;
    }
    return false;
  }

  /// Forward traversal as a [List].
  List<T> toList() {
    final out = <T>[];
    var curr = _head;
    while (curr != null) {
      out.add(curr.value);
      curr = curr.next;
    }
    return out;
  }

  /// Reverse traversal as a [List] (tail → head).
  List<T> toListReversed() {
    final out = <T>[];
    var curr = _tail;
    while (curr != null) {
      out.add(curr.value);
      curr = curr.prev;
    }
    return out;
  }

  /// Clears all nodes.
  void clear() {
    _head = null;
    _tail = null;
    _length = 0;
  }
}
