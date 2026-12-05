import { arrayLayout, cells, event, file, intro, ref, source, verification } from '#model';

const dartSource = `int binarySearch(List<int> items, int target) {
  var low = 0;
  var high = items.length; // half-open interval [low, high)
  while (low < high) {
    final mid = low + ((high - low) >> 1);
    final value = items[mid];
    if (value == target) return mid;
    if (value < target) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return -1; // not found; invariants: all < target are left of low
}
`;

function parseList(raw) {
  return String(raw)
    .split(',')
    .map(part => Number(part.trim()))
    .filter(n => Number.isFinite(n))
    .slice(0, 16);
}

function searchSteps(items, target) {
  const ids = items.map((_, i) => `c${i}`);
  const steps = [];
  let low = 0;
  let high = items.length;
  let comparisons = 0;
  while (low < high) {
    const mid = low + ((high - low) >> 1);
    const value = items[mid];
    comparisons += 1;
    const patch = Object.fromEntries(ids.map((id, index) => {
      let status = 'unvisited';
      if (index < low || index >= high) status = 'removed';
      if (index === mid) status = value === target ? 'success' : 'compared';
      else if (index >= low && index < high) status = 'frontier';
      return [id, { status }];
    }));
    steps.push(event(
      'compare',
      `Probe mid=${mid}`,
      `Look at the middle value ${value}.`,
      `Interval is [${low}, ${high}). mid=${mid}, items[mid]=${value}, target=${target}.`,
      `Maintain the half-open invariant: every index < low is known < target; every index >= high is known >= target (or discarded). Mid calculation avoids overflow-style bugs via low + ((high-low) >> 1).`,
      {
        ref: ref(value === target ? 6 : value < target ? 8 : 10),
        patch,
        layout: arrayLayout(ids, {
          title: `Binary search · target ${target}`,
          pointers: [
            { target: `c${Math.min(low, items.length - 1)}`, label: 'low' },
            { target: `c${mid}`, label: 'mid' },
            ...(high > 0 ? [{ target: `c${Math.min(high - 1, items.length - 1)}`, label: 'high-1' }] : []),
          ],
        }),
        counts: { comparisons: 1, operations: 1 },
        facts: { low: String(low), high: String(high), mid: String(mid), found: String(value === target) },
      },
    ));
    if (value === target) return steps;
    if (value < target) low = mid + 1;
    else high = mid;
  }
  steps.push(event(
    'error',
    'Not found',
    `${target} is not in the list.`,
    `Search ended with low == high == ${low}. Return -1.`,
    'Termination: the searchable interval shrinks each iteration. Empty interval means absence under the sorted precondition.',
    {
      ref: ref(13),
      patch: Object.fromEntries(ids.map(id => [id, { status: 'failed' }])),
      counts: { operations: 1 },
      facts: { low: String(low), high: String(high), mid: '—', found: 'false' },
    },
  ));
  return steps;
}

export const binarySearchLab = {
  id: 'binary-search',
  short: 'Binary search',
  title: 'Binary Search and Invariants',
  group: 'Flagship laboratories',
  icon: 'split',
  diagram: 'array',
  summary: 'Visualise search boundaries, comparisons, termination and off-by-one risks.',
  evidence: 'simulated',
  provenance: 'Simulation of a half-open binary search matching dds_lab searching tests.',
  metricNames: ['comparisons', 'operations'],
  verification: verification({
    concept: 'Binary search on a sorted List',
    assumptions: ['Input is sorted ascending', 'Elements are comparable ints'],
    verificationMethod: 'Replay + dds_lab binarySearch tests',
    evidence: 'simulated',
  }),
  sources: [
    source('package:collection binarySearch', 'https://pub.dev/documentation/collection/latest/collection/binarySearch.html'),
    source('dds_lab searching', 'https://api.dart.dev/dart-core/List-class.html'),
  ],
  files: [file('binary_search.dart', dartSource)],
  inputs: [
    { id: 'values', title: 'Sorted values', type: 'text', initial: '2,4,6,8,10,12,14,16' },
    { id: 'target', title: 'Target', type: 'number', initial: 10, min: -99, max: 999 },
  ],
  challenge: {
    prompt: 'If low=3 and high=4 in a half-open interval, how many elements remain?',
    options: ['0', '1', '2', '3'],
    answer: 1,
    feedback: 'Half-open [3,4) contains exactly index 3.',
  },
  intro: (values) => intro(
    'Keep the interval honest',
    'Binary search repeatedly halves a sorted list until it finds the target or runs out of places to look.',
    `Searching for ${values.target} in [${parseList(values.values).join(', ')}] using a half-open interval.`,
    'Correctness rests on a maintained invariant, not on “middle feels right”. Off-by-one errors usually corrupt high/low updates.',
  ),
  initial: (values) => {
    const items = parseList(values.values);
    const nodes = cells(items);
    return {
      nodes,
      facts: { low: '0', high: String(items.length), mid: '—', found: '—' },
      layout: arrayLayout(nodes.map(n => n.id), { title: 'Sorted list' }),
    };
  },
  actions: [
    {
      id: 'search',
      title: 'Run binary search',
      steps: (values) => searchSteps(parseList(values.values), Number(values.target)),
    },
    {
      id: 'off-by-one',
      title: 'Broken high = mid-1 demo',
      steps: (values) => {
        const items = parseList(values.values);
        const target = Number(values.target);
        const ids = items.map((_, i) => `c${i}`);
        // Demonstrate a classic bug on a small case when target equals an edge element
        return [
          event(
            'invariant',
            'Broken update',
            'A common bug sets high = mid - 1 even with half-open intervals.',
            'That can skip the element at mid-1 incorrectly depending on the invariant you claimed.',
            'Always pair interval conventions with matching updates. Prefer tests that hit first, last and missing boundaries.',
            {
              ref: ref(10),
              patch: Object.fromEntries(ids.map((id, index) => [id, { status: index === 0 ? 'invalid' : 'unvisited' }])),
              facts: { low: '0', high: 'broken', mid: '0', found: 'risk' },
              counts: { operations: 1 },
              layout: arrayLayout(ids, { title: `Target ${target} · invariant warning` }),
            },
          ),
        ];
      },
    },
  ],
};
