/// Singly linked list with head / tail pointers.
///
/// Invariants:
/// - [length] equals the number of nodes reachable from [head].
/// - If empty, both [head] and [tail] are `null`.
/// - If non-empty, [tail]`.next` is `null` and [tail] is reachable from [head].
library;

/// Node in a singly linked list.
class SinglyNode<T> {
  /// Creates a node holding [value].
  SinglyNode(this.value);

  /// Payload.
  T value;

  /// Successor, or `null` at the end of the list.
  SinglyNode<T>? next;
}

/// Singly linked list.
class SinglyLinkedList<T> {
  SinglyNode<T>? _head;
  SinglyNode<T>? _tail;
  int _length = 0;

  /// Head node, or `null` when empty.
  SinglyNode<T>? get head => _head;

  /// Tail node, or `null` when empty.
  SinglyNode<T>? get tail => _tail;

  /// Number of elements.
  int get length => _length;

  /// Whether the list has no elements.
  bool get isEmpty => _length == 0;

  /// Appends [value] at the tail — O(1).
  void append(T value) {
    final node = SinglyNode(value);
    if (_tail == null) {
      _head = _tail = node;
    } else {
      _tail!.next = node;
      _tail = node;
    }
    _length++;
  }

  /// Inserts [value] at the head — O(1).
  void prepend(T value) {
    final node = SinglyNode(value);
    if (_head == null) {
      _head = _tail = node;
    } else {
      node.next = _head;
      _head = node;
    }
    _length++;
  }

  /// Removes and returns the head value, or `null` if empty — O(1).
  T? removeFirst() {
    if (_head == null) return null;
    final value = _head!.value;
    _head = _head!.next;
    if (_head == null) _tail = null;
    _length--;
    return value;
  }

  /// Removes the first occurrence of [value]. Returns whether removed — O(n).
  bool remove(T value) {
    if (_head == null) return false;
    if (_head!.value == value) {
      removeFirst();
      return true;
    }
    var prev = _head!;
    var curr = _head!.next;
    while (curr != null) {
      if (curr.value == value) {
        prev.next = curr.next;
        if (curr == _tail) _tail = prev;
        _length--;
        return true;
      }
      prev = curr;
      curr = curr.next;
    }
    return false;
  }

  /// Whether [value] appears in the list — O(n).
  bool contains(T value) {
    var curr = _head;
    while (curr != null) {
      if (curr.value == value) return true;
      curr = curr.next;
    }
    return false;
  }

  /// Materialises the list as a [List] from head to tail.
  List<T> toList() {
    final out = <T>[];
    var curr = _head;
    while (curr != null) {
      out.add(curr.value);
      curr = curr.next;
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
