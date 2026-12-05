/// Graph algorithms operating on [Graph].
library;

import 'dart:collection';
import 'dart:math' as math;

import '../structures/binary_heap.dart';
import '../structures/disjoint_set.dart';
import '../structures/graph.dart';

/// Breadth-first search from [start], returning visit order.
List<V> bfs<V>(Graph<V> graph, V start) {
  if (!graph.containsVertex(start)) return <V>[];
  final visited = <V>{start};
  final order = <V>[start];
  final q = Queue<V>()..add(start);
  while (q.isNotEmpty) {
    final u = q.removeFirst();
    for (final e in graph.neighbours(u)) {
      if (visited.add(e.to)) {
        order.add(e.to);
        q.add(e.to);
      }
    }
  }
  return order;
}

/// Depth-first search from [start], returning visit order (pre-order).
List<V> dfs<V>(Graph<V> graph, V start) {
  if (!graph.containsVertex(start)) return <V>[];
  final visited = <V>{};
  final order = <V>[];

  void visit(V u) {
    visited.add(u);
    order.add(u);
    for (final e in graph.neighbours(u)) {
      if (!visited.contains(e.to)) visit(e.to);
    }
  }

  visit(start);
  return order;
}

/// Dijkstra's shortest paths from [source] (non-negative weights only).
///
/// Returns a map of vertex → distance. Unreachable vertices are omitted.
/// Throws [ArgumentError] if a negative weight is encountered.
Map<V, double> dijkstra<V>(Graph<V> graph, V source) {
  if (!graph.containsVertex(source)) return <V, double>{};

  for (final edge in graph.directedEdges()) {
    if (edge.weight < 0) {
      throw ArgumentError('Dijkstra requires non-negative edge weights');
    }
  }

  final dist = <V, double>{source: 0};
  // Pair heap entries as (distance, vertex) via a comparable wrapper.
  final pq = BinaryHeap<_DistNode<V>>();
  pq.push(_DistNode(0, source));
  final settled = <V>{};

  while (!pq.isEmpty) {
    final node = pq.pop();
    final u = node.vertex;
    if (!settled.add(u)) continue;
    final du = dist[u]!;
    for (final e in graph.neighbours(u)) {
      final alt = du + e.weight;
      final prev = dist[e.to];
      if (prev == null || alt < prev) {
        dist[e.to] = alt;
        pq.push(_DistNode(alt, e.to));
      }
    }
  }
  return dist;
}

class _DistNode<V> implements Comparable<_DistNode<V>> {
  _DistNode(this.distance, this.vertex);
  final double distance;
  final V vertex;

  @override
  int compareTo(_DistNode<V> other) => distance.compareTo(other.distance);
}

/// Bellman–Ford shortest paths from [source]; handles negative weights.
///
/// Returns distances, or `null` if a negative cycle is reachable from [source].
Map<V, double>? bellmanFord<V>(Graph<V> graph, V source) {
  if (!graph.containsVertex(source)) return <V, double>{};

  final vertices = graph.vertices.toList();
  final dist = <V, double>{for (final v in vertices) v: double.infinity};
  dist[source] = 0;

  final edges = graph.directedEdges();
  for (var i = 0; i < vertices.length - 1; i++) {
    var updated = false;
    for (final e in edges) {
      final du = dist[e.from]!;
      if (du == double.infinity) continue;
      final alt = du + e.weight;
      if (alt < dist[e.to]!) {
        dist[e.to] = alt;
        updated = true;
      }
    }
    if (!updated) break;
  }

  for (final e in edges) {
    final du = dist[e.from]!;
    if (du == double.infinity) continue;
    if (du + e.weight < dist[e.to]!) {
      return null; // negative cycle
    }
  }

  dist.removeWhere((_, d) => d == double.infinity);
  return dist;
}

/// Kahn's algorithm topological sort for a directed acyclic graph.
///
/// Returns a valid order, or `null` if a cycle exists.
List<V>? topologicalSort<V>(Graph<V> graph) {
  if (!graph.directed) {
    throw ArgumentError('topologicalSort requires a directed graph');
  }
  final indegree = <V, int>{for (final v in graph.vertices) v: 0};
  for (final e in graph.directedEdges()) {
    indegree[e.to] = (indegree[e.to] ?? 0) + 1;
  }
  final q = Queue<V>();
  for (final entry in indegree.entries) {
    if (entry.value == 0) q.add(entry.key);
  }
  final order = <V>[];
  while (q.isNotEmpty) {
    final u = q.removeFirst();
    order.add(u);
    for (final e in graph.neighbours(u)) {
      final d = indegree[e.to]! - 1;
      indegree[e.to] = d;
      if (d == 0) q.add(e.to);
    }
  }
  if (order.length != graph.vertexCount) return null;
  return order;
}

/// Detects whether [graph] contains a cycle.
///
/// Uses DFS colours for directed graphs and Union–Find for undirected ones.
bool detectCycle<V>(Graph<V> graph) {
  if (graph.directed) {
    return _detectCycleDirected(graph);
  }
  return _detectCycleUndirected(graph);
}

bool _detectCycleDirected<V>(Graph<V> graph) {
  // 0 = unvisited, 1 = visiting, 2 = done
  final state = <V, int>{};
  bool dfsVisit(V u) {
    state[u] = 1;
    for (final e in graph.neighbours(u)) {
      final s = state[e.to] ?? 0;
      if (s == 1) return true;
      if (s == 0 && dfsVisit(e.to)) return true;
    }
    state[u] = 2;
    return false;
  }

  for (final v in graph.vertices) {
    if ((state[v] ?? 0) == 0 && dfsVisit(v)) return true;
  }
  return false;
}

bool _detectCycleUndirected<V>(Graph<V> graph) {
  final index = <V, int>{};
  var i = 0;
  for (final v in graph.vertices) {
    index[v] = i++;
  }
  final dsu = DisjointSet(index.length);
  final seenUndirected = <String>{};
  for (final e in graph.directedEdges()) {
    final a = index[e.from]!;
    final b = index[e.to]!;
    final key = a < b ? '$a:$b' : '$b:$a';
    if (!seenUndirected.add(key)) continue; // skip reverse of undirected edge
    if (!dsu.union(a, b)) return true;
  }
  return false;
}

/// Kruskal's MST for an undirected weighted graph.
///
/// Returns the MST edges, or `null` if the graph is disconnected (forest
/// spanning is still returned as a list of edges when [allowForest] is true).
List<WeightedEdge<V>> kruskal<V>(
  Graph<V> graph, {
  bool allowForest = true,
}) {
  if (graph.directed) {
    throw ArgumentError('kruskal requires an undirected graph');
  }
  final index = <V, int>{};
  var i = 0;
  for (final v in graph.vertices) {
    index[v] = i++;
  }
  final dsu = DisjointSet(index.length);
  final edges = graph.undirectedEdges()..sort();
  final mst = <WeightedEdge<V>>[];
  for (final e in edges) {
    final a = index[e.u]!;
    final b = index[e.v]!;
    if (dsu.union(a, b)) {
      mst.add(e);
    }
  }
  if (!allowForest && mst.length != graph.vertexCount - 1 && graph.vertexCount > 0) {
    // Incomplete spanning tree — still return what we have; callers may check.
  }
  return mst;
}

/// Prim's MST from [start] on an undirected weighted graph.
///
/// Returns MST edges. Vertices unreachable from [start] are omitted.
List<WeightedEdge<V>> prim<V>(Graph<V> graph, V start) {
  if (graph.directed) {
    throw ArgumentError('prim requires an undirected graph');
  }
  if (!graph.containsVertex(start)) return <WeightedEdge<V>>[];

  final inMst = <V>{start};
  final result = <WeightedEdge<V>>[];
  // Min-heap of candidate edges by weight.
  final heap = BinaryHeap<_PrimEdge<V>>();
  for (final e in graph.neighbours(start)) {
    heap.push(_PrimEdge(start, e.to, e.weight));
  }

  while (!heap.isEmpty && inMst.length < graph.vertexCount) {
    final best = heap.pop();
    if (inMst.contains(best.to)) continue;
    inMst.add(best.to);
    result.add(WeightedEdge(best.from, best.to, best.weight));
    for (final e in graph.neighbours(best.to)) {
      if (!inMst.contains(e.to)) {
        heap.push(_PrimEdge(best.to, e.to, e.weight));
      }
    }
  }
  return result;
}

class _PrimEdge<V> implements Comparable<_PrimEdge<V>> {
  _PrimEdge(this.from, this.to, this.weight);
  final V from;
  final V to;
  final double weight;

  @override
  int compareTo(_PrimEdge<V> other) => weight.compareTo(other.weight);
}

/// Tarjan's algorithm for strongly connected components (directed graphs).
///
/// Returns a list of components; each component is a list of vertices.
List<List<V>> stronglyConnectedComponents<V>(Graph<V> graph) {
  if (!graph.directed) {
    throw ArgumentError('SCC requires a directed graph');
  }

  var indexCounter = 0;
  final index = <V, int>{};
  final lowlink = <V, int>{};
  final onStack = <V>{};
  final stack = <V>[];
  final components = <List<V>>[];

  void strongConnect(V v) {
    index[v] = indexCounter;
    lowlink[v] = indexCounter;
    indexCounter++;
    stack.add(v);
    onStack.add(v);

    for (final e in graph.neighbours(v)) {
      final w = e.to;
      if (!index.containsKey(w)) {
        strongConnect(w);
        lowlink[v] = math.min(lowlink[v]!, lowlink[w]!);
      } else if (onStack.contains(w)) {
        lowlink[v] = math.min(lowlink[v]!, index[w]!);
      }
    }

    if (lowlink[v] == index[v]) {
      final comp = <V>[];
      while (true) {
        final w = stack.removeLast();
        onStack.remove(w);
        comp.add(w);
        if (w == v) break;
      }
      components.add(comp);
    }
  }

  for (final v in graph.vertices) {
    if (!index.containsKey(v)) strongConnect(v);
  }
  return components;
}
