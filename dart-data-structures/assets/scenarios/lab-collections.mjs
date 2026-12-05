import { arrayLayout, cells, event, file, intro, node, ref, source, verification } from '#model';

const dartSource = `import 'dart:collection';

/// Membership and ordered lookup patterns for product catalogues.
bool listContains(List<String> items, String id) {
  for (final item in items) {
    if (item == id) return true; // linear scan
  }
  return false;
}

bool setContains(Set<String> items, String id) {
  return items.contains(id); // average O(1) hash lookup
}

String? mapLookup(Map<String, String> byId, String id) {
  return byId[id]; // key lookup, preserves LinkedHashMap insertion order when iterating
}
`;

function parseValues(raw) {
  return String(raw)
    .split(',')
    .map(part => part.trim())
    .filter(Boolean)
    .slice(0, 12);
}

function buildMembershipSteps(values, needle, structure) {
  const ids = values.map((_, i) => `c${i}`);
  const steps = [];
  let comparisons = 0;
  if (structure === 'list') {
    for (let i = 0; i < values.length; i += 1) {
      comparisons += 1;
      const found = values[i] === needle;
      steps.push(event(
        'compare',
        `Compare index ${i}`,
        `Look at ${values[i]}. Is it ${needle}?`,
        `List membership walks indices in order. Comparison #${comparisons} checks items[${i}] == '${needle}'.`,
        `Growable List.contains is documented as iteration until a match. Expected comparisons in the worst case: n.`,
        {
          ref: ref(6),
          patch: Object.fromEntries(ids.map((id, index) => [id, {
            status: index === i ? (found ? 'success' : 'compared') : (index < i ? 'traversed' : 'unvisited'),
          }])),
          counts: { comparisons: 1, operations: 1 },
          facts: { structure: 'List', found: String(found), index: found ? String(i) : '—', complexity: 'O(n)' },
        },
      ));
      if (found) break;
    }
  } else if (structure === 'set') {
    const index = values.indexOf(needle);
    comparisons = 1;
    steps.push(event(
      'compare',
      'Hash membership probe',
      `Ask the set whether it already holds ${needle}.`,
      `HashSet/LinkedHashSet membership uses equality and hashCode. This laboratory shows a single conceptual probe, not the SDK's bucket layout.`,
      `Average-case membership is amortised O(1); pathological hash distributions and custom equality can degrade behaviour.`,
      {
        ref: ref(12),
        patch: Object.fromEntries(ids.map((id, i) => [id, {
          status: i === index ? 'success' : 'unvisited',
        }])),
        counts: { comparisons: 1, operations: 1 },
        facts: { structure: 'Set', found: String(index >= 0), index: index >= 0 ? String(index) : '—', complexity: 'Amortised O(1) avg' },
      },
    ));
  } else {
    const index = values.indexOf(needle);
    steps.push(event(
      'compare',
      'Map key lookup',
      `Look up the key ${needle} directly.`,
      `Map[key] performs a hash-based key lookup. LinkedHashMap also remembers insertion order for iteration.`,
      `Prefer LinkedHashMap when you need key lookup and stable insertion-order iteration over entries.`,
      {
        ref: ref(16),
        patch: Object.fromEntries(ids.map((id, i) => [id, {
          status: i === index ? 'success' : 'unvisited',
        }])),
        layout: arrayLayout(ids, {
          title: 'LinkedHashMap iteration order (keys)',
          pointers: index >= 0 ? [{ target: `c${index}`, label: 'hit' }] : [],
        }),
        counts: { comparisons: 1, operations: 1 },
        facts: { structure: 'LinkedHashMap', found: String(index >= 0), index: index >= 0 ? String(index) : '—', complexity: 'Amortised O(1) avg' },
      },
    ));
  }
  return steps;
}

export const collectionsLab = {
  id: 'collections-decision',
  short: 'Collections',
  title: 'Dart Collection Decision Laboratory',
  group: 'Flagship laboratories',
  icon: 'layers',
  diagram: 'array',
  summary: 'Compare List, Set and LinkedHashMap under membership and ordering workloads.',
  evidence: 'simulated',
  provenance: 'Educational simulation aligned with dart:core collection contracts. Not a substitute for benchmark_harness measurements.',
  metricNames: ['comparisons', 'operations'],
  verification: verification({
    concept: 'Collection selection for membership and ordering',
    assumptions: ['Equality uses default Object.==', 'Hash-based structures assumed well distributed'],
    limitations: ['Does not measure wall-clock time', 'Hash probe is conceptual'],
    evidence: 'simulated',
  }),
  sources: [
    source('dart:core List', 'https://api.dart.dev/dart-core/List-class.html'),
    source('dart:core Set', 'https://api.dart.dev/dart-core/Set-class.html'),
    source('dart:core Map', 'https://api.dart.dev/dart-core/Map-class.html'),
    source('package:collection', 'https://pub.dev/packages/collection'),
  ],
  files: [file('catalogue.dart', dartSource)],
  inputs: [
    { id: 'values', title: 'Items (comma-separated)', type: 'text', initial: 'sku-1,sku-2,sku-3,sku-4,sku-5' },
    { id: 'needle', title: 'Search id', type: 'text', initial: 'sku-4' },
  ],
  challenge: {
    prompt: 'For frequent membership tests on 50,000 product ids displayed in insertion order, which structure is usually preferable?',
    options: ['List', 'LinkedHashSet or LinkedHashMap', 'Queue', 'SplayTreeSet always'],
    answer: 1,
    feedback: 'LinkedHashSet/LinkedHashMap keep average-case membership fast while preserving insertion order. Validate with benchmarks for your payload.',
  },
  intro: (values) => intro(
    'Choose the collection for the workload',
    'Different Dart collections excel at different jobs. We will search for one product id using List, Set and Map patterns.',
    `Workload sample: [${parseValues(values.values).join(', ')}]. Needle: ${values.needle}.`,
    'Decision criteria: membership frequency, indexed access, ordering, duplicates, key lookup, and worst-case needs. Prefer idiomatic dart:core collections before custom structures.',
  ),
  initial: (values) => {
    const items = parseValues(values.values);
    const nodes = cells(items);
    return {
      nodes,
      facts: { structure: '—', found: '—', index: '—', complexity: '—' },
      layout: arrayLayout(nodes.map(n => n.id), { title: 'Catalogue snapshot' }),
    };
  },
  actions: [
    {
      id: 'list-scan',
      title: 'List.contains walk',
      steps: (values) => buildMembershipSteps(parseValues(values.values), String(values.needle), 'list'),
    },
    {
      id: 'set-lookup',
      title: 'Set.contains probe',
      steps: (values) => buildMembershipSteps(parseValues(values.values), String(values.needle), 'set'),
    },
    {
      id: 'map-lookup',
      title: 'Map key lookup',
      steps: (values) => buildMembershipSteps(parseValues(values.values), String(values.needle), 'map'),
    },
    {
      id: 'decision',
      title: 'Decision summary',
      steps: (values) => {
        const items = parseValues(values.values);
        const ids = items.map((_, i) => `c${i}`);
        return [
          event(
            'decision',
            'Ranked shortlist',
            'If you mostly ask “is this id present?” and still care about insertion order, prefer a linked hash-based collection.',
            'Shortlist: (1) LinkedHashMap when values are associated with keys; (2) LinkedHashSet for unique ids; (3) List when you need random indexing and scans are rare.',
            'Revisit the recommendation when n is tiny, when you need sorted order (SplayTree*), or when worst-case guarantees dominate average-case hash behaviour. Confirm with dds_lab benchmarks before shipping performance-sensitive paths.',
            {
              ref: ref(16),
              patch: Object.fromEntries(ids.map(id => [id, { status: 'active' }])),
              facts: {
                structure: 'LinkedHashMap / LinkedHashSet',
                found: 'recommendation',
                index: 'n/a',
                complexity: 'Workload-dependent',
              },
              counts: { operations: 1 },
            },
          ),
        ];
      },
    },
  ],
};
