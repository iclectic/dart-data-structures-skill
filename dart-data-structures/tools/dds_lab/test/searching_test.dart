import 'package:dds_lab/dds_lab.dart';
import 'package:test/test.dart';

void main() {
  group('linearSearch', () {
    test('empty list', () {
      expect(linearSearch(<int>[], 1), -1);
    });

    test('single element hit and miss', () {
      expect(linearSearch([7], 7), 0);
      expect(linearSearch([7], 8), -1);
    });

    test('finds first occurrence among duplicates', () {
      expect(linearSearch([1, 2, 2, 3], 2), 1);
    });

    test('negatives', () {
      expect(linearSearch([-3, -1, 0, 2], -1), 1);
    });
  });

  group('binarySearch', () {
    test('empty', () {
      expect(binarySearch(<int>[], 1), -1);
    });

    test('single', () {
      expect(binarySearch([4], 4), 0);
      expect(binarySearch([4], 5), -1);
    });

    test('typical sorted list', () {
      final list = [1, 3, 5, 7, 9];
      expect(binarySearch(list, 1), 0);
      expect(binarySearch(list, 9), 4);
      expect(binarySearch(list, 5), 2);
      expect(binarySearch(list, 4), -1);
    });

    test('negatives', () {
      expect(binarySearch([-5, -2, 0, 3], -2), 1);
    });
  });

  group('lowerBound / upperBound', () {
    test('empty', () {
      expect(lowerBound(<int>[], 1), 0);
      expect(upperBound(<int>[], 1), 0);
    });

    test('duplicates', () {
      final list = [1, 2, 2, 2, 5];
      expect(lowerBound(list, 2), 1);
      expect(upperBound(list, 2), 4);
      expect(lowerBound(list, 3), 4);
      expect(upperBound(list, 5), 5);
      expect(lowerBound(list, 0), 0);
    });
  });

  group('searchRotated', () {
    test('empty and single', () {
      expect(searchRotated(<int>[], 1), -1);
      expect(searchRotated([3], 3), 0);
      expect(searchRotated([3], 1), -1);
    });

    test('rotated array', () {
      final list = [4, 5, 6, 7, 0, 1, 2];
      expect(searchRotated(list, 0), 4);
      expect(searchRotated(list, 4), 0);
      expect(searchRotated(list, 2), 6);
      expect(searchRotated(list, 3), -1);
    });

    test('not rotated (fully sorted)', () {
      expect(searchRotated([1, 2, 3, 4, 5], 3), 2);
    });
  });
}
