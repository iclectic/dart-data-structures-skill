#!/usr/bin/env node
/**
 * Transparent Dart collection decision engine.
 * Accepts JSON on stdin / --json, or individual flags.
 * British English explanations; no fabricated benchmarks.
 */
import fs from 'node:fs';

const FREQ = new Set(['rare', 'occasional', 'frequent']);
const ORDERING = new Set(['irrelevant', 'insertion', 'sorted']);
const DUPLICATES = new Set(['allow', 'forbid']);
const INDEXED = new Set(['none', 'occasional', 'frequent']);
const KEY = new Set(['none', 'occasional', 'frequent']);
const MUTABILITY = new Set(['mutable', 'readOnlyView', 'copyOnWritePreferred']);
const WORST = new Set(['relaxed', 'important']);

const DEFAULTS = {
  size: 1000,
  readFreq: 'frequent',
  writeFreq: 'occasional',
  membership: 'occasional',
  indexedAccess: 'occasional',
  ordering: 'insertion',
  duplicates: 'allow',
  keyLookup: 'none',
  mutability: 'mutable',
  worstCase: 'relaxed',
};

function printHelp() {
  console.log(`Usage:
  node scripts/decision.mjs [flags]
  node scripts/decision.mjs --json '{"size":50000,"membership":"frequent"}'
  echo '{"size":100}' | node scripts/decision.mjs --stdin

Flags:
  --size <n>
  --readFreq rare|occasional|frequent
  --writeFreq rare|occasional|frequent
  --membership rare|occasional|frequent
  --indexedAccess none|occasional|frequent
  --ordering irrelevant|insertion|sorted
  --duplicates allow|forbid
  --keyLookup none|occasional|frequent
  --mutability mutable|readOnlyView|copyOnWritePreferred
  --worstCase relaxed|important
  --json <json>
  --stdin
  --help`);
}

function parseArgs(argv) {
  const out = { ...DEFAULTS };
  let jsonText = null;
  let useStdin = false;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`Missing value after ${a}`);
      return v;
    };
    switch (a) {
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
        break;
      case '--stdin':
        useStdin = true;
        break;
      case '--json':
        jsonText = next();
        break;
      case '--size':
        out.size = Number(next());
        break;
      case '--readFreq':
        out.readFreq = next();
        break;
      case '--writeFreq':
        out.writeFreq = next();
        break;
      case '--membership':
        out.membership = next();
        break;
      case '--indexedAccess':
        out.indexedAccess = next();
        break;
      case '--ordering':
        out.ordering = next();
        break;
      case '--duplicates':
        out.duplicates = next();
        break;
      case '--keyLookup':
        out.keyLookup = next();
        break;
      case '--mutability':
        out.mutability = next();
        break;
      case '--worstCase':
        out.worstCase = next();
        break;
      default:
        throw new Error(`Unknown argument: ${a}`);
    }
  }

  return { out, jsonText, useStdin };
}

function validate(w) {
  if (!Number.isFinite(w.size) || w.size < 0) {
    throw new Error(`Invalid size: ${w.size}`);
  }
  const checks = [
    ['readFreq', FREQ],
    ['writeFreq', FREQ],
    ['membership', FREQ],
    ['indexedAccess', INDEXED],
    ['ordering', ORDERING],
    ['duplicates', DUPLICATES],
    ['keyLookup', KEY],
    ['mutability', MUTABILITY],
    ['worstCase', WORST],
  ];
  for (const [k, set] of checks) {
    if (!set.has(w[k])) throw new Error(`Invalid ${k}: ${w[k]}`);
  }
}

function scoreCandidate(name, points, reasons, caveats = []) {
  return { name, points, reasons, caveats };
}

function decide(w) {
  const candidates = [];

  // List
  {
    const reasons = [];
    let points = 1;
    reasons.push('List preserves positional order and supports indexed access (documented contract).');
    if (w.indexedAccess === 'frequent') {
      points += 5;
      reasons.push('Frequent indexed access favours List (theoretical O(1) index on efficient lists).');
    } else if (w.indexedAccess === 'occasional') {
      points += 2;
    }
    if (w.duplicates === 'allow') {
      points += 3;
      reasons.push('Duplicates are allowed — Set would discard them.');
    }
    if (w.membership === 'frequent' && w.size >= 1000) {
      points -= 4;
      reasons.push('Frequent membership on a large List implies repeated linear scans (theoretical O(n) per contains).');
    }
    if (w.ordering === 'sorted') {
      points -= 1;
      reasons.push('Sorted order on List usually requires explicit sort or insertion discipline.');
    }
    candidates.push(
      scoreCandidate('List (growable)', points, reasons, [
        'Avoid insert(0, …) in hot loops (theoretical O(n) moves).',
      ]),
    );
  }

  // LinkedHashSet / HashSet
  {
    const reasons = [];
    let points = 0;
    if (w.duplicates === 'forbid') {
      points += 3;
      reasons.push('Unique elements match Set semantics (documented).');
    } else {
      points -= 2;
      reasons.push('Duplicates requested — Set is a poor primary store.');
    }
    if (w.membership === 'frequent') {
      points += 5;
      reasons.push('Frequent membership checks favour hash-based Set (theoretical average O(1) contains).');
    } else if (w.membership === 'occasional') {
      points += 2;
    }
    if (w.keyLookup !== 'none') {
      points -= 2;
      reasons.push('Key lookup suggests Map rather than Set alone.');
    }
    if (w.indexedAccess === 'frequent') {
      points -= 3;
      reasons.push('Sets are not index-addressable like List.');
    }
    const name =
      w.ordering === 'irrelevant'
        ? 'HashSet'
        : w.ordering === 'sorted'
          ? 'SplayTreeSet'
          : 'LinkedHashSet';
    if (w.ordering === 'insertion') {
      points += 2;
      reasons.push('LinkedHashSet preserves insertion order (documented).');
    }
    if (w.ordering === 'sorted') {
      points += 3;
      reasons.push('SplayTreeSet keeps elements ordered by compare (documented ordering; theoretical O(log n) ops).');
    }
    if (w.worstCase === 'important' && name !== 'SplayTreeSet') {
      reasons.push('worstCase=important: hash sets can theoretically degrade; consider SplayTreeSet for bounded logarithmic behaviour.');
    }
    candidates.push(
      scoreCandidate(name, points, reasons, [
        'Average-case hash costs assume reasonable hashCode distribution (theoretical).',
      ]),
    );
  }

  // Maps
  {
    const reasons = [];
    let points = 0;
    if (w.keyLookup === 'frequent') {
      points += 6;
      reasons.push('Frequent key lookup matches Map (documented key–value contract; theoretical average O(1) for hash maps).');
    } else if (w.keyLookup === 'occasional') {
      points += 3;
      reasons.push('Occasional key lookup still leans toward Map.');
    } else {
      points -= 1;
      reasons.push('No key lookup — Map may be unnecessary indirection.');
    }
    if (w.membership === 'frequent' && w.keyLookup === 'none') {
      // membership without keys already scored on Set
    }
    let name = 'LinkedHashMap';
    if (w.ordering === 'irrelevant') {
      name = 'HashMap';
      reasons.push('Ordering irrelevant — HashMap avoids link overhead when order does not matter (documented unspecified iteration order).');
      points += 1;
    } else if (w.ordering === 'sorted') {
      name = 'SplayTreeMap';
      points += 3;
      reasons.push('Sorted key order — SplayTreeMap (documented ordered map; theoretical O(log n) ops).');
    } else {
      points += 2;
      reasons.push('LinkedHashMap preserves insertion order; map literals use this semantics (documented).');
    }
    if (w.worstCase === 'important' && name !== 'SplayTreeMap') {
      reasons.push('worstCase=important: prefer SplayTreeMap when hard logarithmic bounds matter more than average hash speed.');
      if (w.keyLookup !== 'none') {
        // bump tree map as separate candidate below by adjusting
        points -= 1;
      }
    }
    candidates.push(
      scoreCandidate(name, points, reasons, [
        'Do not mutate fields that participate in key hashCode/== while the entry is in the map (documented risk).',
      ]),
    );
  }

  // ListQueue
  {
    const reasons = [
      'ListQueue implements Queue with efficient end operations (documented dart:collection type).',
    ];
    let points = 0;
    if (w.indexedAccess === 'frequent') {
      points -= 2;
      reasons.push('Queue structures are a poor fit for heavy random indexing.');
    }
    if (w.membership === 'frequent') {
      points -= 2;
      reasons.push('Queue membership is not the primary contract — prefer Set for contains-heavy workloads.');
    }
    // Mild default presence so shortlist can mention it when other scores are low
    if (w.writeFreq === 'frequent' && w.indexedAccess === 'none' && w.keyLookup === 'none') {
      points += 2;
      reasons.push('Frequent writes without indexing can fit queue-style workloads.');
    }
    candidates.push(
      scoreCandidate('ListQueue (Queue)', points, reasons, [
        'Confirm FIFO/LIFO needs before replacing List.',
      ]),
    );
  }

  // PriorityQueue
  {
    candidates.push(
      scoreCandidate('PriorityQueue (package:collection)', 0, [
        'Use when you need comparator-based extract-min/max workloads (documented in package:collection).',
        'Not selected from these flags alone unless priority extraction is the dominant need.',
      ], [
        'Complexity of heap operations is theoretical O(log n) typical; measure if critical.',
      ]),
    );
  }

  // Large + membership warning candidate adjustment already in List

  candidates.sort((a, b) => b.points - a.points);
  return candidates;
}

function printReport(w, ranked) {
  console.log('Dart collection decision — transparent rules');
  console.log('Evidence: recommendations use documented Dart semantics and theoretical complexity.');
  console.log('No benchmark timings are fabricated.\n');
  console.log('Workload:');
  for (const [k, v] of Object.entries(w)) {
    console.log(`  ${k}: ${v}`);
  }
  console.log('\nRanked shortlist:');
  ranked.slice(0, 4).forEach((c, i) => {
    console.log(`\n${i + 1}. ${c.name}  (rule score ${c.points})`);
    for (const r of c.reasons) console.log(`   - ${r}`);
    for (const cav of c.caveats) console.log(`   caveat: ${cav}`);
  });
  if (w.size >= 10000 && w.membership === 'frequent' && w.keyLookup === 'none') {
    console.log('\nFlutter / UI isolate note:');
    console.log('   Large collections with frequent membership on the UI isolate often favour Set/Map over List.contains (theoretical).');
    console.log('   See docs/flutter-performance-bridge.md in the repository.');
  }
  if (w.mutability === 'readOnlyView') {
    console.log('\nMutability note:');
    console.log('   Prefer UnmodifiableListView / UnmodifiableMapView — these are views, not deep freezes (documented).');
  }
  console.log('\nNext steps: scripts/whatif.mjs for semantic diffs; scripts/benchmark.mjs only when Dart is available.');
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

const { out, jsonText, useStdin } = (() => {
  try {
    return parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    printHelp();
    process.exit(2);
  }
})();

let workload = { ...out };

async function main() {
  try {
    if (useStdin) {
      const text = await readStdin();
      Object.assign(workload, JSON.parse(text));
    } else if (jsonText) {
      Object.assign(workload, JSON.parse(jsonText));
    }
    validate(workload);
    const ranked = decide(workload);
    printReport(workload, ranked);
  } catch (e) {
    console.error(e.message || e);
    process.exit(1);
  }
}

main();
