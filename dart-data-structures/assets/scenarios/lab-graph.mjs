import { edge, event, file, intro, node, ref, source, verification } from '#model';

const dartSource = `List<String> breadthFirstSearch(
  Map<String, List<String>> graph,
  String start,
) {
  final visited = <String>{};
  final order = <String>[];
  final queue = Queue<String>()..add(start);
  visited.add(start);
  while (queue.isNotEmpty) {
    final node = queue.removeFirst();
    order.add(node);
    for (final next in graph[node] ?? const []) {
      if (visited.add(next)) queue.add(next);
    }
  }
  return order;
}

Map<String, num> dijkstra(
  Map<String, List<(String, num)>> graph,
  String start,
) {
  // Requires non-negative edge weights.
  final dist = {for (final node in graph.keys) node: double.infinity};
  dist[start] = 0;
  // priority queue omitted in excerpt — see dds_lab Graph algorithms
  return dist;
}
`;

const defaultNodes = {
  A: node('A', 'vertex', 'A', 'start'),
  B: node('B', 'vertex', 'B'),
  C: node('C', 'vertex', 'C'),
  D: node('D', 'vertex', 'D'),
  E: node('E', 'vertex', 'E'),
};

const defaultEdges = [
  edge('A', 'B', 'link', '2', { directed: true }),
  edge('A', 'C', 'link', '5', { directed: true }),
  edge('B', 'D', 'link', '1', { directed: true }),
  edge('C', 'D', 'link', '2', { directed: true }),
  edge('B', 'E', 'link', '7', { directed: true }),
  edge('D', 'E', 'link', '1', { directed: true }),
];

const adjacency = {
  A: ['B', 'C'],
  B: ['D', 'E'],
  C: ['D'],
  D: ['E'],
  E: [],
};

export const graphLab = {
  id: 'graph-exploration',
  short: 'Graphs',
  title: 'Graph Exploration Laboratory',
  group: 'Flagship laboratories',
  icon: 'shuffle',
  diagram: 'graph',
  summary: 'Construct traversals, inspect frontiers, distances and predecessor relationships.',
  evidence: 'simulated',
  provenance: 'BFS simulation over a fixed didactic graph. Dijkstra excerpt documents the non-negative weight prerequisite.',
  metricNames: ['visits', 'operations'],
  verification: verification({
    concept: 'BFS traversal and shortest paths in hops',
    assumptions: ['Unweighted BFS for hop distance', 'Dijkstra requires non-negative weights'],
    evidence: 'simulated',
  }),
  sources: [
    source('Queue', 'https://api.dart.dev/dart-collection/Queue-class.html'),
    source('dds_lab graph algorithms', 'https://api.dart.dev/dart-collection/ListQueue-class.html'),
  ],
  files: [file('graphs.dart', dartSource)],
  inputs: [
    { id: 'start', title: 'Start vertex', type: 'text', initial: 'A' },
  ],
  challenge: {
    prompt: 'Why must classical Dijkstra assume non-negative weights?',
    options: [
      'Because queues cannot store negatives',
      'A settled distance may become wrong if a cheaper path appears later via a negative edge',
      'Graphs cannot contain cycles',
      'BFS already covers negative weights',
    ],
    answer: 1,
    feedback: 'Negative edges can invalidate the greedy settled-distance argument. Use Bellman-Ford when negatives are present (still no negative cycles reachable).',
  },
  intro: () => intro(
    'Follow the frontier',
    'Graph algorithms grow a frontier of candidates and record what they have already visited.',
    'Start from a chosen vertex, then watch BFS visit neighbours level by level.',
    'Keep representation (adjacency list vs matrix), directionality and weight assumptions explicit before choosing BFS, Dijkstra or Bellman-Ford.',
  ),
  initial: () => ({
    nodes: { ...defaultNodes },
    edges: defaultEdges,
    facts: { frontier: '—', visited: '—', distance: '—', note: 'ready' },
    layout: { type: 'graph', order: ['A', 'B', 'C', 'D', 'E'] },
  }),
  actions: [
    {
      id: 'bfs',
      title: 'Breadth-first search',
      steps: (values) => {
        const start = String(values.start || 'A').toUpperCase();
        const steps = [];
        const visited = new Set([start]);
        const queue = [start];
        const order = [];
        const dist = { [start]: 0 };
        steps.push(event(
          'allocate',
          `Seed ${start}`,
          `Begin at ${start}.`,
          `Queue=[${start}], visited={${start}}.`,
          'BFS uses a FIFO frontier. First time a node is discovered it receives the minimum hop distance.',
          {
            ref: ref(7),
            patch: { [start]: { status: 'frontier' } },
            edges: defaultEdges,
            counts: { operations: 1 },
            facts: { frontier: start, visited: start, distance: '0', note: 'seed' },
          },
        ));
        while (queue.length) {
          const current = queue.shift();
          order.push(current);
          steps.push(event(
            'visit',
            `Visit ${current}`,
            `Take ${current} from the front of the queue.`,
            `Visit order so far: ${order.join(' → ')}.`,
            'Each vertex is dequeued at most once in this implementation.',
            {
              ref: ref(9),
              patch: Object.fromEntries(Object.keys(defaultNodes).map(id => [id, {
                status: id === current ? 'active'
                  : order.includes(id) ? 'traversed'
                    : visited.has(id) ? 'frontier'
                      : 'unvisited',
              }])),
              edges: defaultEdges.map(e => ({ ...e, active: e.from === current })),
              counts: { visits: 1, operations: 1 },
              facts: {
                frontier: queue.join(',') || '∅',
                visited: [...visited].join(','),
                distance: String(dist[current] ?? '—'),
                note: `dequeue ${current}`,
              },
            },
          ));
          for (const next of adjacency[current] ?? []) {
            if (visited.has(next)) continue;
            visited.add(next);
            queue.push(next);
            dist[next] = dist[current] + 1;
            steps.push(event(
              'mutate',
              `Discover ${next}`,
              `${next} joins the frontier.`,
              `distance[${next}] = ${dist[next]} via ${current}.`,
              'Discovery edge becomes a BFS tree edge; later edges to visited nodes are ignored for distance.',
              {
                ref: ref(12),
                patch: { [next]: { status: 'allocated' }, [current]: { status: 'active' } },
                edges: defaultEdges.map(e => ({
                  ...e,
                  active: e.from === current && e.to === next,
                })),
                counts: { operations: 1 },
                facts: {
                  frontier: queue.join(','),
                  visited: [...visited].join(','),
                  distance: String(dist[next]),
                  note: `via ${current}`,
                },
              },
            ));
          }
        }
        return steps;
      },
    },
  ],
};
