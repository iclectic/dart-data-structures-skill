import 'package:dds_lab/dds_lab.dart';
import 'package:test/test.dart';

void main() {
  group('prefixSums', () {
    test('empty', () {
      expect(prefixSums(<int>[]), [0]);
    });

    test('range sums', () {
      final p = prefixSums([2, 3, 5, 7]);
      expect(p, [0, 2, 5, 10, 17]);
      // sum of values[1..3) = 3 + 5 = 8
      expect(p[3] - p[1], 8);
    });

    test('negatives', () {
      expect(prefixSums([-1, 2, -3]), [0, -1, 1, -2]);
    });
  });

  group('twoPointersPairSum', () {
    test('finds pair', () {
      final sorted = [1, 2, 3, 4, 6, 8, 11];
      final pair = twoPointersPairSum(sorted, 10);
      expect(pair, isNotNull);
      expect(sorted[pair!.i] + sorted[pair.j], 10);
      expect(pair.i, lessThan(pair.j));
    });

    test('no pair', () {
      expect(twoPointersPairSum([1, 2, 3], 100), isNull);
    });

    test('empty and single', () {
      expect(twoPointersPairSum(<int>[], 0), isNull);
      expect(twoPointersPairSum([5], 5), isNull);
    });
  });
}
