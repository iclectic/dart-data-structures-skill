import { arrayLayout, cells, event, file, intro, ref, source, verification } from '#model';

const dartSource = `int linearSearch(List<int> items, int target) {
  for (var i = 0; i < items.length; i++) {
    if (items[i] == target) return i;
  }
  return -1;
}

List<int> insertionSort(List<int> input) {
  final items = List<int>.from(input);
  for (var i = 1; i < items.length; i++) {
    final key = items[i];
    var j = i - 1;
    while (j >= 0 && items[j] > key) {
      items[j + 1] = items[j];
      j--;
    }
    items[j + 1] = key;
  }
  return items;
}

List<int> mergeSort(List<int> items) {
  if (items.length <= 1) return List<int>.from(items);
  final mid = items.length >> 1;
  final left = mergeSort(items.sublist(0, mid));
  final right = mergeSort(items.sublist(mid));
  return merge(left, right);
}
`;

function parseList(raw) {
  return String(raw)
    .split(',')
    .map(part => Number(part.trim()))
    .filter(n => Number.isFinite(n))
    .slice(0, 10);
}

function insertionSteps(items) {
  const arr = [...items];
  const ids = arr.map((_, i) => `c${i}`);
  const steps = [];
  for (let i = 1; i < arr.length; i += 1) {
    const key = arr[i];
    let j = i - 1;
    steps.push(event(
      'mutate',
      `Key = ${key}`,
      `Take ${key} and insert it into the sorted prefix.`,
      `Sorted prefix is indices [0, ${i}). Key sits at index ${i}.`,
      'Insertion sort is stable and adaptive on nearly sorted inputs, but Θ(n²) comparisons/swaps in the worst case.',
      {
        ref: ref(11),
        patch: Object.fromEntries(ids.map((id, index) => [id, {
          status: index === i ? 'active' : (index < i ? 'traversed' : 'unvisited'),
          label: String(arr[index]),
        }])),
        counts: { operations: 1 },
        facts: { algorithm: 'insertionSort', i: String(i), comparisons: String(steps.length), note: 'pick key' },
      },
    ));
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      steps.push(event(
        'compare',
        `Shift ${arr[j + 1]}`,
        `${arr[j + 1]} is greater than ${key}, so it moves right.`,
        `Shift index ${j} → ${j + 1}.`,
        'Each shift is an adjacent write; counting shifts approximates movement cost.',
        {
          ref: ref(14),
          patch: Object.fromEntries(ids.map((id, index) => [id, {
            status: index === j || index === j + 1 ? 'modified' : (index < i ? 'traversed' : 'unvisited'),
            label: String(arr[index]),
          }])),
          counts: { comparisons: 1, operations: 1 },
          facts: { algorithm: 'insertionSort', i: String(i), comparisons: String(steps.length), note: `shift @${j}` },
        },
      ));
      j -= 1;
    }
    arr[j + 1] = key;
    steps.push(event(
      'mutate',
      `Place ${key}`,
      `Put ${key} into index ${j + 1}.`,
      `Prefix [0, ${i}] is now sorted.`,
      'After the outer loop finishes, the entire array is sorted.',
      {
        ref: ref(17),
        patch: Object.fromEntries(ids.map((id, index) => [id, {
          status: index === j + 1 ? 'success' : (index <= i ? 'traversed' : 'unvisited'),
          label: String(arr[index]),
        }])),
        counts: { operations: 1 },
        facts: { algorithm: 'insertionSort', i: String(i), comparisons: String(steps.length), note: 'placed' },
      },
    ));
  }
  return steps;
}

function linearSearchSteps(items, target) {
  const ids = items.map((_, i) => `c${i}`);
  const steps = [];
  for (let i = 0; i < items.length; i += 1) {
    const found = items[i] === target;
    steps.push(event(
      'compare',
      `Check index ${i}`,
      `Is ${items[i]} equal to ${target}?`,
      `linearSearch comparison #${i + 1}.`,
      'Linear search needs Θ(n) comparisons in the worst case and works on unsorted data.',
      {
        ref: ref(3),
        patch: Object.fromEntries(ids.map((id, index) => [id, {
          status: index === i ? (found ? 'success' : 'compared') : (index < i ? 'traversed' : 'unvisited'),
        }])),
        counts: { comparisons: 1, operations: 1 },
        facts: { algorithm: 'linearSearch', i: String(i), comparisons: String(i + 1), note: found ? 'found' : 'continue' },
      },
    ));
    if (found) break;
  }
  return steps;
}

export const raceLab = {
  id: 'algorithm-race',
  short: 'Algorithm race',
  title: 'Algorithm Race',
  group: 'Flagship laboratories',
  icon: 'pulse',
  diagram: 'array',
  summary: 'Compare searching and sorting with synchronised operation counts.',
  evidence: 'simulated',
  provenance: 'Operation counts are simulated from algorithm steps. Wall-clock timing requires dart-data-structures/scripts/benchmark.mjs.',
  metricNames: ['comparisons', 'operations'],
  verification: verification({
    concept: 'Operation-count comparison of search and sort',
    assumptions: ['Counts reflect the educational implementations shown'],
    limitations: ['Not wall-clock benchmarks', 'mergeSort shown in source; race focuses on insertion vs linear search demos'],
    evidence: 'simulated',
  }),
  sources: [
    source('benchmark_harness', 'https://pub.dev/packages/benchmark_harness'),
    source('List.sort documentation', 'https://api.dart.dev/dart-core/List/sort.html'),
  ],
  files: [file('race.dart', dartSource)],
  inputs: [
    { id: 'values', title: 'Values', type: 'text', initial: '7,3,9,1,5,8' },
    { id: 'target', title: 'Search target', type: 'number', initial: 5, min: -99, max: 999 },
  ],
  challenge: {
    prompt: 'Which claim is safe without measurements?',
    options: [
      'insertionSort is always faster than mergeSort on the device',
      'insertionSort performs Θ(n²) work in the worst case',
      'List.sort is guaranteed stable in every Dart version',
      'Linear search always beats binary search',
    ],
    answer: 1,
    feedback: 'Asymptotic worst-case claims follow from the algorithm. Device timings need controlled benchmarks.',
  },
  intro: () => intro(
    'Count before you clock',
    'An algorithm race can compare operation counts even before you measure wall-clock time.',
    'This laboratory counts comparisons and writes for educational implementations. Use the Dart benchmark script for real timings.',
    'Never present simulated counters as benchmark-measured results. List.sort stability is contract-dependent — verify against current docs.',
  ),
  initial: (values) => {
    const items = parseList(values.values);
    const nodes = cells(items);
    return {
      nodes,
      facts: { algorithm: '—', i: '—', comparisons: '0', note: 'ready' },
      layout: arrayLayout(nodes.map(n => n.id), { title: 'Shared input' }),
    };
  },
  actions: [
    {
      id: 'linear',
      title: 'Linear search',
      steps: (values) => linearSearchSteps(parseList(values.values), Number(values.target)),
    },
    {
      id: 'insertion',
      title: 'Insertion sort',
      steps: (values) => insertionSteps(parseList(values.values)),
    },
  ],
};
