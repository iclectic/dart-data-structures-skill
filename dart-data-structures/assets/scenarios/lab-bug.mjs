import { arrayLayout, cells, event, file, intro, ref, source, verification } from '#model';
import { seededRandom, shuffle } from '#core';

const buggySource = `/// Intentionally incorrect: fails to restart outer passes correctly.
List<int> brokenBubble(List<int> input) {
  final items = List<int>.from(input);
  for (var i = 0; i < items.length - 1; i++) {
    // Bug: only one pass over adjacent pairs with a fixed i window
    if (items[i] > items[i + 1]) {
      final tmp = items[i];
      items[i] = items[i + 1];
      items[i + 1] = tmp;
    }
  }
  return items;
}

List<int> correctBubble(List<int> input) {
  final items = List<int>.from(input);
  var n = items.length;
  while (n > 1) {
    var lastSwap = 0;
    for (var i = 0; i < n - 1; i++) {
      if (items[i] > items[i + 1]) {
        final tmp = items[i];
        items[i] = items[i + 1];
        items[i + 1] = tmp;
        lastSwap = i + 1;
      }
    }
    n = lastSwap;
  }
  return items;
}
`;

function isSorted(items) {
  for (let i = 1; i < items.length; i += 1) if (items[i - 1] > items[i]) return false;
  return true;
}

function brokenBubble(input) {
  const items = [...input];
  for (let i = 0; i < items.length - 1; i += 1) {
    if (items[i] > items[i + 1]) {
      [items[i], items[i + 1]] = [items[i + 1], items[i]];
    }
  }
  return items;
}

function findCounterexample(seed) {
  const random = seededRandom(seed);
  for (let n = 2; n <= 6; n += 1) {
    for (let trial = 0; trial < 40; trial += 1) {
      const base = Array.from({ length: n }, (_, i) => i);
      const input = shuffle(base, random);
      const output = brokenBubble(input);
      if (!isSorted(output)) return { seed, input, output };
    }
  }
  return { seed, input: [1, 0], output: brokenBubble([1, 0]) };
}

export const bugLab = {
  id: 'bug-detective',
  short: 'Bug detective',
  title: 'The Algorithm Bug Detective',
  group: 'Flagship laboratories',
  icon: 'inspect',
  diagram: 'array',
  summary: 'Discover a failing input, replay the broken sort, and compare a corrected implementation.',
  evidence: 'simulated',
  provenance: 'Seeded search for counterexamples against a trusted sortedness property. Passing randomised tests are not a proof of correctness.',
  metricNames: ['swaps', 'operations'],
  verification: verification({
    concept: 'Counterexample generation for an incorrect sort',
    assumptions: ['Correctness property: non-decreasing order', 'Elements are integers'],
    verificationMethod: 'Differential check against sortedness + deterministic replay',
    evidence: 'simulated',
  }),
  sources: [
    source('package:test', 'https://pub.dev/packages/test'),
    source('dds_lab sorting tests', 'https://api.dart.dev/dart-core/List/sort.html'),
  ],
  files: [file('broken_bubble.dart', buggySource)],
  inputs: [
    { id: 'seed', title: 'Random seed', type: 'number', initial: 42, min: 1, max: 99999 },
  ],
  challenge: {
    prompt: 'What does a minimised counterexample give you?',
    options: [
      'A proof that all inputs fail',
      'A small reproducible failing case for a regression test',
      'A guarantee the fix is optimal',
      'A benchmark score',
    ],
    answer: 1,
    feedback: 'Minimised failing inputs make debugging and regression tests practical. They do not by themselves prove total correctness of a fix.',
  },
  intro: () => intro(
    'Find the first broken promise',
    'When an algorithm is wrong, a small failing input is worth more than a long explanation.',
    'We search with a seeded generator, show the broken behaviour, then contrast a corrected bubble sort.',
    'Property-based and differential testing raise confidence; they do not replace proofs for critical algorithms.',
  ),
  initial: (values) => {
    const { input } = findCounterexample(Number(values.seed) || 42);
    const nodes = cells(input);
    return {
      nodes,
      facts: { seed: String(values.seed), input: input.join(','), output: '—', note: 'counterexample ready' },
      layout: arrayLayout(nodes.map(n => n.id), { title: 'Candidate input' }),
    };
  },
  actions: [
    {
      id: 'find',
      title: 'Find counterexample',
      steps: (values) => {
        const found = findCounterexample(Number(values.seed) || 42);
        const ids = found.input.map((_, i) => `c${i}`);
        return [
          event(
            'observation',
            'Counterexample located',
            `Seed ${found.seed} produced [${found.input.join(', ')}].`,
            `Broken output: [${found.output.join(', ')}]. Sortedness invariant fails.`,
            'Record the seed, the minimised input, and a regression test that asserts the corrected behaviour.',
            {
              ref: ref(4),
              patch: Object.fromEntries(ids.map((id, index) => [id, {
                status: found.output[index] < (found.output[index - 1] ?? -Infinity) ? 'invalid' : 'compared',
                label: String(found.input[index]),
              }])),
              layout: arrayLayout(ids, { title: `Seed ${found.seed}` }),
              counts: { operations: 1 },
              facts: {
                seed: String(found.seed),
                input: found.input.join(','),
                output: found.output.join(','),
                note: 'invariant violated',
              },
            },
          ),
        ];
      },
    },
    {
      id: 'replay-broken',
      title: 'Replay broken sort',
      steps: (values) => {
        const { input } = findCounterexample(Number(values.seed) || 42);
        const items = [...input];
        const ids = items.map((_, i) => `c${i}`);
        const steps = [];
        for (let i = 0; i < items.length - 1; i += 1) {
          const shouldSwap = items[i] > items[i + 1];
          if (shouldSwap) [items[i], items[i + 1]] = [items[i + 1], items[i]];
          steps.push(event(
            shouldSwap ? 'mutate' : 'compare',
            shouldSwap ? `Swap ${i}/${i + 1}` : `Skip ${i}/${i + 1}`,
            shouldSwap ? 'The broken routine swaps once in this window.' : 'No swap here.',
            `After this step: [${items.join(', ')}]`,
            'The implementation never restarts passes, so large elements cannot bubble far enough.',
            {
              ref: ref(shouldSwap ? 7 : 5),
              patch: Object.fromEntries(ids.map((id, index) => [id, {
                status: index === i || index === i + 1 ? (shouldSwap ? 'modified' : 'compared') : 'unvisited',
                label: String(items[index]),
              }])),
              counts: { swaps: shouldSwap ? 1 : 0, operations: 1 },
              facts: {
                seed: String(values.seed),
                input: input.join(','),
                output: items.join(','),
                note: 'broken pass',
              },
            },
          ));
        }
        steps.push(event(
          'error',
          'Invariant still false',
          'The list is still not sorted.',
          `Final broken output [${items.join(', ')}] fails non-decreasing order.`,
          `Generate: expect(correctBubble([${input.join(', ')}]), equals([${[...input].sort((a, b) => a - b).join(', ')}]));`,
          {
            ref: ref(10),
            patch: Object.fromEntries(ids.map((id, index) => [id, {
              status: 'failed',
              label: String(items[index]),
            }])),
            counts: { operations: 1 },
            facts: {
              seed: String(values.seed),
              input: input.join(','),
              output: items.join(','),
              note: 'failed',
            },
          },
        ));
        return steps;
      },
    },
    {
      id: 'fixed',
      title: 'Corrected bubble sort',
      steps: (values) => {
        const { input } = findCounterexample(Number(values.seed) || 42);
        const items = [...input];
        const ids = items.map((_, i) => `c${i}`);
        const steps = [];
        let n = items.length;
        while (n > 1) {
          let lastSwap = 0;
          for (let i = 0; i < n - 1; i += 1) {
            if (items[i] > items[i + 1]) {
              [items[i], items[i + 1]] = [items[i + 1], items[i]];
              lastSwap = i + 1;
              steps.push(event(
                'mutate',
                `Swap ${i}/${i + 1}`,
                'Correct bubble sort keeps passing until no swaps remain.',
                `Array: [${items.join(', ')}]`,
                'Tracking lastSwap yields an early exit while preserving correctness.',
                {
                  ref: ref(22),
                  patch: Object.fromEntries(ids.map((id, index) => [id, {
                    status: index === i || index === i + 1 ? 'modified' : 'traversed',
                    label: String(items[index]),
                  }])),
                  counts: { swaps: 1, operations: 1 },
                  facts: {
                    seed: String(values.seed),
                    input: input.join(','),
                    output: items.join(','),
                    note: 'correcting',
                  },
                },
              ));
            }
          }
          n = lastSwap;
        }
        steps.push(event(
          'observation',
          'Sorted',
          'The corrected routine restores the ordering invariant.',
          `Output [${items.join(', ')}] is non-decreasing.`,
          'Keep the regression test from the counterexample in CI.',
          {
            ref: ref(30),
            patch: Object.fromEntries(ids.map((id, index) => [id, {
              status: 'success',
              label: String(items[index]),
            }])),
            counts: { operations: 1 },
            facts: {
              seed: String(values.seed),
              input: input.join(','),
              output: items.join(','),
              note: 'passed',
            },
          },
        ));
        return steps;
      },
    },
  ],
};
