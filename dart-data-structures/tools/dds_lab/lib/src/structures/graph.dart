/// Adjacency-list graph supporting directed / undirected and weighted edges.
///
/// Vertices are hashable keys of type [V]. Parallel edges to the same neighbour
/// replace the previous weight for that neighbour (simple graph).
library;

/// Directed edge with optional weight (default `1.0`).
class Edge<V> {
  /// Creates an edge to [to] with [weight].
  const Edge(this.to, [this.weight = 1.0]);

  /// Destination vertex.
  final V to;

  /// Edge weight (may be negative for algorithms that allow it).
  final double weight;

  @override
  String toString() => 'Edge($to, w=$weight)';
}

/// Weighted undirected edge record used by MST algorithms.
class WeightedEdge<V> implements Comparable<WeightedEdge<V>> {
  /// Creates an undirected edge between [u] and [v].
  const WeightedEdge(this.u, this.v, this.weight);

  /// One endpoint.
  final V u;

  /// Other endpoint.
  final V v;

  /// Weight.
  final double weight;

  @override
  int compareTo(WeightedEdge<V> other) => weight.compareTo(other.weight);

  @override
  String toString() => 'WeightedEdge($u — $v, w=$weight)';
}

/// Adjacency-list graph.
class Graph<V> {
  /// Creates a graph. Set [directed] to `false` for undirected edges.
  Graph({this.directed = true});

  /// Whether edges are one-way.
  final bool directed;

  final Map<V, List<Edge<V>>> _adj = {};

  /// All vertices currently in the graph.
  Iterable<V> get vertices => _adj.keys;

  /// Number of vertices.
  int get vertexCount => _adj.length;

  /// Ensures [v] exists as an isolated vertex.
  void addVertex(V v) {
    _adj.putIfAbsent(v, () => <Edge<V>>[]);
  }

  /// Adds an edge from [from] to [to] with [weight].
  ///
  /// For undirected graphs, the reverse edge is also recorded.
  void addEdge(V from, V to, [double weight = 1.0]) {
    addVertex(from);
    addVertex(to);
    _replaceOrAdd(from, to, weight);
    if (!directed) {
      _replaceOrAdd(to, from, weight);
    }
  }

  void _replaceOrAdd(V from, V to, double weight) {
    final list = _adj[from]!;
    for (var i = 0; i < list.length; i++) {
      if (list[i].to == to) {
        list[i] = Edge(to, weight);
        return;
      }
    }
    list.add(Edge(to, weight));
  }

  /// Neighbours of [v] (empty if absent).
  List<Edge<V>> neighbours(V v) =>
      List<Edge<V>>.unmodifiable(_adj[v] ?? const []);

  /// Whether [v] is present.
  bool containsVertex(V v) => _adj.containsKey(v);

  /// Snapshot of all unique undirected edges (for MST); each undirected edge
  /// appears once regardless of direction recorded in the adjacency list.
  List<WeightedEdge<V>> undirectedEdges() {
    final seen = <_UndirectedPair<V>>{};
    final out = <WeightedEdge<V>>[];
    for (final u in _adj.keys) {
      for (final e in _adj[u]!) {
        if (seen.add(_UndirectedPair(u, e.to))) {
          out.add(WeightedEdge(u, e.to, e.weight));
        }
      }
    }
    return out;
  }

  /// All directed edges as `(from, to, weight)` triples.
  List<({V from, V to, double weight})> directedEdges() {
    final out = <({V from, V to, double weight})>[];
    for (final u in _adj.keys) {
      for (final e in _adj[u]!) {
        out.add((from: u, to: e.to, weight: e.weight));
      }
    }
    return out;
  }
}

/// Equality pair that ignores endpoint order.
class _UndirectedPair<V> {
  _UndirectedPair(this.a, this.b);

  final V a;
  final V b;

  @override
  bool operator ==(Object other) =>
      other is _UndirectedPair<V> &&
      ((a == other.a && b == other.b) || (a == other.b && b == other.a));

  @override
  int get hashCode => a.hashCode ^ b.hashCode;
}
