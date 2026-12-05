import 'package:dds_lab/dds_lab.dart';
import 'package:test/test.dart';

void main() {
  group('SinglyLinkedList', () {
    test('append prepend remove', () {
      final list = SinglyLinkedList<int>();
      expect(list.isEmpty, isTrue);
      list.append(2);
      list.prepend(1);
      list.append(3);
      expect(list.toList(), [1, 2, 3]);
      expect(list.length, 3);
      expect(list.removeFirst(), 1);
      expect(list.remove(3), isTrue);
      expect(list.toList(), [2]);
      expect(list.contains(2), isTrue);
      expect(list.remove(99), isFalse);
    });

    test('empty removeFirst', () {
      expect(SinglyLinkedList<int>().removeFirst(), isNull);
    });
  });

  group('DoublyLinkedList', () {
    test('bidirectional operations', () {
      final list = DoublyLinkedList<String>();
      list.append('b');
      list.prepend('a');
      list.append('c');
      expect(list.toList(), ['a', 'b', 'c']);
      expect(list.toListReversed(), ['c', 'b', 'a']);
      expect(list.removeLast(), 'c');
      expect(list.removeFirst(), 'a');
      expect(list.remove('b'), isTrue);
      expect(list.isEmpty, isTrue);
    });
  });

  group('Stack', () {
    test('LIFO and empty errors', () {
      final s = Stack<int>();
      s.push(1);
      s.push(2);
      expect(s.peek(), 2);
      expect(s.pop(), 2);
      expect(s.pop(), 1);
      expect(s.isEmpty, isTrue);
      expect(() => s.pop(), throwsStateError);
      expect(() => s.peek(), throwsStateError);
    });
  });

  group('Queue', () {
    test('FIFO and empty errors', () {
      final q = Queue<int>();
      q.enqueue(1);
      q.enqueue(2);
      expect(q.peek(), 1);
      expect(q.dequeue(), 1);
      expect(q.dequeue(), 2);
      expect(() => q.dequeue(), throwsStateError);
    });
  });

  group('CircularBuffer', () {
    test('overwrite when full', () {
      final buf = CircularBuffer<int>(3);
      buf.push(1);
      buf.push(2);
      buf.push(3);
      expect(buf.isFull, isTrue);
      buf.push(4);
      expect(buf.toList(), [2, 3, 4]);
      expect(buf.pop(), 2);
      expect(buf.peek(), 3);
    });

    test('no overwrite throws', () {
      final buf = CircularBuffer<int>(1, overwrite: false);
      buf.push(1);
      expect(() => buf.push(2), throwsStateError);
    });

    test('rejects non-positive capacity', () {
      expect(() => CircularBuffer<int>(0), throwsArgumentError);
    });
  });

  group('BinaryHeap', () {
    test('min-heap property and pops', () {
      final heap = BinaryHeap<int>.from([5, 1, 9, 3, 7]);
      expect(heap.checkInvariant(), isTrue);
      expect(heap.peek(), 1);
      final sorted = <int>[];
      while (!heap.isEmpty) {
        sorted.add(heap.pop());
        expect(heap.checkInvariant(), isTrue);
      }
      expect(sorted, [1, 3, 5, 7, 9]);
    });

    test('max-heap', () {
      final heap = BinaryHeap<int>(maxHeap: true);
      for (final v in [2, 8, 5]) {
        heap.push(v);
      }
      expect(heap.checkInvariant(), isTrue);
      expect(heap.pop(), 8);
      expect(heap.pop(), 5);
      expect(heap.pop(), 2);
    });

    test('empty pop throws', () {
      expect(() => BinaryHeap<int>().pop(), throwsStateError);
    });
  });

  group('BinarySearchTree', () {
    test('insert contains remove and order', () {
      final bst = BinarySearchTree<int>();
      for (final v in [5, 3, 7, 1, 4, 6, 8]) {
        expect(bst.insert(v), isTrue);
      }
      expect(bst.insert(5), isFalse); // duplicate
      expect(bst.size, 7);
      expect(bst.contains(4), isTrue);
      expect(bst.contains(10), isFalse);
      expect(bst.inOrder(), [1, 3, 4, 5, 6, 7, 8]);
      expect(bst.checkInvariant(), isTrue);

      expect(bst.remove(5), isTrue);
      expect(bst.contains(5), isFalse);
      expect(bst.checkInvariant(), isTrue);
      expect(bst.inOrder(), [1, 3, 4, 6, 7, 8]);
    });

    test('empty tree', () {
      final bst = BinarySearchTree<int>();
      expect(bst.isEmpty, isTrue);
      expect(bst.remove(1), isFalse);
      expect(bst.inOrder(), isEmpty);
    });
  });

  group('HashTable', () {
    test('put get remove and rehash', () {
      final table = HashTable<String, int>(capacity: 4);
      table.put('a', 1);
      table.put('b', 2);
      expect(table.get('a'), 1);
      expect(table.containsKey('b'), isTrue);
      table.put('a', 10);
      expect(table.get('a'), 10);
      expect(table.remove('b'), isTrue);
      expect(table.containsKey('b'), isFalse);

      // Force growth.
      for (var i = 0; i < 20; i++) {
        table.put('k$i', i);
      }
      expect(table.length, greaterThan(15));
      expect(table.get('k5'), 5);
    });
  });

  group('DisjointSet', () {
    test('union by rank and connectivity', () {
      final dsu = DisjointSet(6);
      expect(dsu.componentCount(), 6);
      dsu.union(0, 1);
      dsu.union(1, 2);
      dsu.union(3, 4);
      expect(dsu.connected(0, 2), isTrue);
      expect(dsu.connected(0, 3), isFalse);
      expect(dsu.componentCount(), 3); // {0,1,2}, {3,4}, {5}
      dsu.union(2, 3);
      expect(dsu.connected(0, 4), isTrue);
      expect(dsu.componentCount(), 2);
    });

    test('keyed variant', () {
      final dsu = KeyedDisjointSet<String>();
      dsu.union('a', 'b');
      dsu.union('b', 'c');
      expect(dsu.connected('a', 'c'), isTrue);
      expect(dsu.connected('a', 'z'), isFalse);
    });
  });

  group('LruCache', () {
    test('evicts least recently used', () {
      final cache = LruCache<String, int>(2);
      cache.put('a', 1);
      cache.put('b', 2);
      expect(cache.get('a'), 1); // a becomes MRU
      cache.put('c', 3); // evicts b
      expect(cache.containsKey('b'), isFalse);
      expect(cache.get('a'), 1);
      expect(cache.get('c'), 3);
      expect(cache.keysMruOrder().first, 'c');
    });

    test('update moves to MRU', () {
      final cache = LruCache<int, String>(2);
      cache.put(1, 'one');
      cache.put(2, 'two');
      cache.put(1, 'ONE');
      cache.put(3, 'three');
      expect(cache.containsKey(2), isFalse);
      expect(cache.get(1), 'ONE');
    });
  });

  group('Graph structure', () {
    test('directed and undirected edges', () {
      final directed = Graph<String>(directed: true);
      directed.addEdge('A', 'B', 2.5);
      expect(directed.neighbours('A').single.weight, 2.5);
      expect(directed.neighbours('B'), isEmpty);

      final undirected = Graph<int>(directed: false);
      undirected.addEdge(1, 2, 3);
      expect(undirected.neighbours(1).single.to, 2);
      expect(undirected.neighbours(2).single.to, 1);
      expect(undirected.undirectedEdges(), hasLength(1));
    });
  });
}
