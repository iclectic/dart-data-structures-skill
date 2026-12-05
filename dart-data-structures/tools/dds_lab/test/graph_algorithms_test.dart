import 'package:dds_lab/dds_lab.dart';
import 'package:test/test.dart';

void main() {
  group('bfs / dfs', () {
    late Graph<String> g;

    setUp(() {
      g = Graph<String>(directed: true)
        ..addEdge('A', 'B')
        ..addEdge('A', 'C')
        ..addEdge('B', 'D')
        ..addEdge('C', 'D');
    });

    test('bfs order', () {
      expect(bfs(g, 'A'), ['A', 'B', 'C', 'D']);
    });

    test('dfs order', () {
      expect(dfs(g, 'A'), ['A', 'B', 'D', 'C']);
    });

    test('missing start', () {
      expect(bfs(g, 'Z'), isEmpty);
      expect(dfs(g, 'Z'), isEmpty);
    });
  });

  group('dijkstra', () {
    test('shortest paths', () {
      final g = Graph<String>(directed: true)
        ..addEdge('S', 'A', 1)
        ..addEdge('S', 'B', 4)
        ..addEdge('A', 'B', 2)
        ..addEdge('A', 'C', 5)
        ..addEdge('B', 'C', 1);
      final dist = dijkstra(g, 'S');
      expect(dist['S'], 0);
      expect(dist['A'], 1);
      expect(dist['B'], 3);
      expect(dist['C'], 4);
    });

    test('rejects negative weights', () {
      final g = Graph<int>(directed: true)..addEdge(0, 1, -1);
      expect(() => dijkstra(g, 0), throwsArgumentError);
    });
  });

  group('bellmanFord', () {
    test('handles negative edges', () {
      final g = Graph<String>(directed: true)
        ..addEdge('S', 'A', 1)
        ..addEdge('A', 'B', -2)
        ..addEdge('S', 'B', 4);
      final dist = bellmanFord(g, 'S')!;
      expect(dist['B'], -1);
    });

    test('detects negative cycle', () {
      final g = Graph<int>(directed: true)
        ..addEdge(0, 1, 1)
        ..addEdge(1, 2, -3)
        ..addEdge(2, 1, 1);
      expect(bellmanFord(g, 0), isNull);
    });
  });

  group('topologicalSort', () {
    test('dag order', () {
      final g = Graph<String>(directed: true)
        ..addEdge('A', 'C')
        ..addEdge('B', 'C')
        ..addEdge('C', 'D');
      final order = topologicalSort(g)!;
      expect(order.indexOf('A'), lessThan(order.indexOf('C')));
      expect(order.indexOf('B'), lessThan(order.indexOf('C')));
      expect(order.indexOf('C'), lessThan(order.indexOf('D')));
    });

    test('cycle returns null', () {
      final g = Graph<int>(directed: true)
        ..addEdge(0, 1)
        ..addEdge(1, 0);
      expect(topologicalSort(g), isNull);
    });
  });

  group('detectCycle', () {
    test('directed cycle', () {
      final cyclic = Graph<int>(directed: true)
        ..addEdge(0, 1)
        ..addEdge(1, 2)
        ..addEdge(2, 0);
      expect(detectCycle(cyclic), isTrue);

      final acyclic = Graph<int>(directed: true)
        ..addEdge(0, 1)
        ..addEdge(1, 2);
      expect(detectCycle(acyclic), isFalse);
    });

    test('undirected cycle', () {
      final cyclic = Graph<int>(directed: false)
        ..addEdge(0, 1)
        ..addEdge(1, 2)
        ..addEdge(2, 0);
      expect(detectCycle(cyclic), isTrue);

      final tree = Graph<int>(directed: false)
        ..addEdge(0, 1)
        ..addEdge(1, 2);
      expect(detectCycle(tree), isFalse);
    });
  });

  group('kruskal / prim', () {
    late Graph<String> g;

    setUp(() {
      g = Graph<String>(directed: false)
        ..addEdge('A', 'B', 1)
        ..addEdge('B', 'C', 2)
        ..addEdge('A', 'C', 4)
        ..addEdge('C', 'D', 3);
    });

    test('kruskal MST weight', () {
      final mst = kruskal(g);
      expect(mst, hasLength(3));
      final weight = mst.fold<double>(0, (s, e) => s + e.weight);
      expect(weight, 6); // A-B(1) + B-C(2) + C-D(3)
    });

    test('prim MST weight', () {
      final mst = prim(g, 'A');
      expect(mst, hasLength(3));
      final weight = mst.fold<double>(0, (s, e) => s + e.weight);
      expect(weight, 6);
    });
  });

  group('stronglyConnectedComponents', () {
    test('Tarjan SCCs', () {
      // Classic example: two SCCs {A,B,C} and {D,E} plus F alone-ish.
      final g = Graph<String>(directed: true)
        ..addEdge('A', 'B')
        ..addEdge('B', 'C')
        ..addEdge('C', 'A')
        ..addEdge('B', 'D')
        ..addEdge('D', 'E')
        ..addEdge('E', 'D')
        ..addEdge('E', 'F');

      final sccs = stronglyConnectedComponents(g);
      expect(sccs, hasLength(3));

      Set<String> findComponentContaining(String v) {
        return sccs.firstWhere((c) => c.contains(v)).toSet();
      }

      expect(findComponentContaining('A'), {'A', 'B', 'C'});
      expect(findComponentContaining('D'), {'D', 'E'});
      expect(findComponentContaining('F'), {'F'});
    });
  });
}
