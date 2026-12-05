#!/usr/bin/env node
/**
 * Compare collection alternatives (e.g. List.contains vs Set.contains).
 * Prints Dart snippets, semantic differences, and suggested tests.
 */
function printHelp() {
  console.log(`Usage:
  node scripts/whatif.mjs [--op contains|index|dedupe|queue|orderedMap] [--size <n>]

Default --op contains. British English explanations; no fabricated timings.`);
}

function parseArgs(argv) {
  const opts = { op: 'contains', size: 10000 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`Missing value after ${a}`);
      return v;
    };
    if (a === '--help' || a === '-h') {
      printHelp();
      process.exit(0);
    } else if (a === '--op') opts.op = next();
    else if (a === '--size') opts.size = Number(next());
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

function section(title) {
  console.log(`\n## ${title}`);
}

function containsWhatIf(size) {
  section('List.contains versus Set.contains');
  console.log(`Assumed size n≈${size} (illustrative).`);
  console.log('Evidence: theoretical complexity + documented collection contracts.\n');

  console.log('Option A — List membership:');
  console.log(`\`\`\`dart
final items = <int>[/* n elements */];
final found = items.contains(needle); // typically O(n) scan
\`\`\``);

  console.log('Option B — Set membership:');
  console.log(`\`\`\`dart
final items = <int>{/* n elements */}; // LinkedHashSet for literals
final found = items.contains(needle); // average O(1) hash lookup
\`\`\``);

  section('Semantic differences');
  console.log('- Set forbids duplicates; List allows them (documented).');
  console.log('- List preserves index positions; Set does not offer list[i].');
  console.log('- LinkedHashSet iteration is insertion-ordered; HashSet order is unspecified (documented).');
  console.log('- Building a Set from a List costs O(n) once; amortise against many contains checks (theoretical).');

  section('When List is still appropriate');
  console.log('- You need indices, stable positions, or duplicates.');
  console.log('- Membership is rare and n is tiny (still verify if on a Flutter frame path).');

  section('Suggested tests');
  console.log(`\`\`\`dart
import 'package:test/test.dart';

void main() {
  test('Set membership agrees with List for unique values', () {
    final list = <int>[1, 2, 3];
    final set = list.toSet();
    for (final v in [1, 3, 99]) {
      expect(set.contains(v), list.contains(v));
    }
  });

  test('Set collapses duplicates', () {
    expect(<int>[1, 1, 2].toSet().length, 2);
  });
}
\`\`\``);

  console.log('\nMeasurement: run tools/dds_lab/benchmarks/contains_benchmark.dart via scripts/benchmark.mjs when Dart is available — do not invent timings.');
}

function indexWhatIf() {
  section('Indexed access: List versus Map');
  console.log('Use List when the key is a dense index; use Map when keys are sparse/ids.');
  console.log(`\`\`\`dart
final byIndex = <String>['a', 'b']; // byIndex[0]
final byId = <String, String>{'sku-1': 'Tea'}; // byId['sku-1']
\`\`\``);
  section('Semantic differences');
  console.log('- List keys are 0..length-1; Map keys are arbitrary (documented).');
  console.log('- Removing from the middle of a List renumbers subsequent indices.');
}

function dedupeWhatIf() {
  section('Deduplicating while preserving order');
  console.log(`\`\`\`dart
final orderedUnique = <String>{...items}; // LinkedHashSet literal spread
// or
final seen = <String>{};
final result = <String>[
  for (final x in items)
    if (seen.add(x)) x,
];
\`\`\``);
  console.log('Semantic note: first-seen wins with LinkedHashSet (documented insertion order).');
}

function queueWhatIf() {
  section('List as queue versus ListQueue');
  console.log(`\`\`\`dart
// Costly front-insert pattern:
list.insert(0, value); // theoretical O(n)

// Prefer:
final q = ListQueue<int>();
q.addLast(value);
final first = q.removeFirst();
\`\`\``);
  console.log('Evidence: documented Queue/ListQueue APIs; move costs theoretical.');
}

function orderedMapWhatIf() {
  section('HashMap versus LinkedHashMap versus SplayTreeMap');
  console.log('- HashMap: unordered iteration when order is irrelevant.');
  console.log('- LinkedHashMap: insertion order (map literals).');
  console.log('- SplayTreeMap: sorted by key compare; theoretical O(log n) ops.');
  console.log('All map contracts documented in dart:collection / dart:core.');
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    printHelp();
    process.exit(2);
  }

  console.log('What-if comparison — Dart collections');
  switch (opts.op) {
    case 'contains':
      containsWhatIf(opts.size);
      break;
    case 'index':
      indexWhatIf();
      break;
    case 'dedupe':
      dedupeWhatIf();
      break;
    case 'queue':
      queueWhatIf();
      break;
    case 'orderedMap':
      orderedMapWhatIf();
      break;
    default:
      console.error(`Unknown --op ${opts.op}`);
      printHelp();
      process.exit(2);
  }
}

main();
