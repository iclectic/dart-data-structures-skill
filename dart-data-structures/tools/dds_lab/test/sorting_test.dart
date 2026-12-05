import 'package:dds_lab/dds_lab.dart';
import 'package:test/test.dart';

typedef IntSort = List<int> Function(List<int>);

void main() {
  final sorts = <String, IntSort>{
    'bubbleSort': bubbleSort,
    'selectionSort': selectionSort,
    'insertionSort': insertionSort,
    'mergeSort': mergeSort,
    'quickSort': quickSort,
    'heapSort': heapSort,
  };

  for (final entry in sorts.entries) {
    group(entry.key, () {
      final sort = entry.value;

      test('empty and single', () {
        expect(sort(<int>[]), isEmpty);
        expect(sort([42]), [42]);
      });

      test('already sorted', () {
        expect(sort([1, 2, 3, 4]), [1, 2, 3, 4]);
      });

      test('reverse sorted', () {
        expect(sort([4, 3, 2, 1]), [1, 2, 3, 4]);
      });

      test('duplicates and negatives', () {
        expect(sort([3, -1, 2, -1, 0, 2]), [-1, -1, 0, 2, 2, 3]);
      });

      test('does not mutate input', () {
        final input = [3, 1, 2];
        final copy = List<int>.of(input);
        sort(input);
        expect(input, copy);
      });
    });
  }

  group('countingSort', () {
    test('empty and single', () {
      expect(countingSort(<int>[]), isEmpty);
      expect(countingSort([0]), [0]);
    });

    test('duplicates', () {
      expect(countingSort([3, 1, 2, 1, 0, 3]), [0, 1, 1, 2, 3, 3]);
    });

    test('rejects negatives', () {
      expect(() => countingSort([1, -1, 2]), throwsArgumentError);
    });
  });
}
