import 'dart:io';

import 'package:dds_lab/dds_lab.dart';

/// Quick self-check CLI for the `dds_lab` package.
void main(List<String> args) {
  final sdk = Platform.version.split(' ').first;
  stdout.writeln('dds_lab self-check');
  stdout.writeln('Dart SDK: $sdk');

  // Searching
  _expect(linearSearch([1, 3, 5], 3) == 1, 'linearSearch');
  _expect(binarySearch([1, 2, 3, 4, 5], 4) == 3, 'binarySearch');
  _expect(lowerBound([1, 2, 2, 3], 2) == 1, 'lowerBound');
  _expect(upperBound([1, 2, 2, 3], 2) == 3, 'upperBound');
  _expect(searchRotated([4, 5, 6, 7, 0, 1, 2], 0) == 4, 'searchRotated');

  // Sorting
  _expect(_eq(mergeSort([3, 1, 2]), [1, 2, 3]), 'mergeSort');
  _expect(_eq(quickSort([3, 1, 2]), [1, 2, 3]), 'quickSort');
  _expect(_eq(heapSort([3, 1, 2]), [1, 2, 3]), 'heapSort');
  _expect(_eq(countingSort([3, 1, 2, 1]), [1, 1, 2, 3]), 'countingSort');

  // Structures
  final stack = Stack<int>()
    ..push(1)
    ..push(2);
  _expect(stack.pop() == 2, 'Stack.pop');

  final q = Queue<int>()
    ..enqueue(1)
    ..enqueue(2);
  _expect(q.dequeue() == 1, 'Queue.dequeue');

  final heap = BinaryHeap<int>.from([3, 1, 4, 1, 5]);
  _expect(heap.checkInvariant(), 'BinaryHeap invariant');
  _expect(heap.pop() == 1, 'BinaryHeap.pop');

  final bst = BinarySearchTree<int>();
  for (final v in [5, 3, 7, 1]) {
    bst.insert(v);
  }
  _expect(bst.checkInvariant(), 'BST invariant');
  _expect(_eq(bst.inOrder(), [1, 3, 5, 7]), 'BST in-order');

  final dsu = DisjointSet(5)
    ..union(0, 1)
    ..union(1, 2);
  _expect(dsu.connected(0, 2), 'DSU connected');
  _expect(!dsu.connected(0, 3), 'DSU disconnected');

  final g = Graph<String>(directed: true)
    ..addEdge('A', 'B')
    ..addEdge('B', 'C');
  _expect(_eq(bfs(g, 'A'), ['A', 'B', 'C']), 'bfs');

  // Techniques
  _expect(_eq(prefixSums([1, 2, 3]), [0, 1, 3, 6]), 'prefixSums');
  const sorted = [1, 2, 3, 4, 6];
  final pair = twoPointersPairSum(sorted, 7);
  _expect(
    pair != null && sorted[pair.i] + sorted[pair.j] == 7,
    'twoPointersPairSum',
  );

  stdout.writeln('All self-checks passed.');
}

void _expect(bool condition, String label) {
  if (!condition) {
    stderr.writeln('FAIL: $label');
    exit(1);
  }
}

bool _eq<T>(List<T> a, List<T> b) {
  if (a.length != b.length) return false;
  for (var i = 0; i < a.length; i++) {
    if (a[i] != b[i]) return false;
  }
  return true;
}
