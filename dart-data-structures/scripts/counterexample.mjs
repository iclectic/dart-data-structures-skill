#!/usr/bin/env node
/**
 * Seeded search for failing inputs against known buggy sort strategies.
 * Minimises counterexamples and prints a Dart regression test sketch.
 */
function printHelp() {
  console.log(`Usage:
  node scripts/counterexample.mjs --strategy <name> [--seed <n>] [--maxLen <n>] [--trials <n>]

Strategies:
  brokenBubble       Bubble sort that forgets the last swap region
  badPartition       Quick-style partition that drops equals incorrectly
  unstableClaim      "Stable" sort that swaps equal keys (property: stability)
  identity           Returns input unchanged (fails sortedness)
  reverseOnly        Always reverses (fails unless specially ordered)
  <inline words>     Heuristic: if description contains "skip equals" / "no swap" etc.

British English output. Absence of a bug is not a proof of correctness.`);
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function rand() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function parseArgs(argv) {
  const opts = { strategy: 'brokenBubble', seed: 42, maxLen: 8, trials: 500 };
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
    } else if (a === '--strategy') opts.strategy = next();
    else if (a === '--seed') opts.seed = Number(next());
    else if (a === '--maxLen') opts.maxLen = Number(next());
    else if (a === '--trials') opts.trials = Number(next());
    else throw new Error(`Unknown argument: ${a}`);
  }
  if (!Number.isFinite(opts.seed)) throw new Error('Invalid seed');
  return opts;
}

function sortedCopy(arr) {
  return [...arr].sort((a, b) => a - b);
}

function sameMultiset(a, b) {
  if (a.length !== b.length) return false;
  const as = sortedCopy(a);
  const bs = sortedCopy(b);
  return as.every((v, i) => v === bs[i]);
}

function isSorted(arr) {
  for (let i = 1; i < arr.length; i++) if (arr[i] < arr[i - 1]) return false;
  return true;
}

/** Buggy bubble: only runs outer loop length-2 times (drops last pass). */
function brokenBubble(input) {
  const a = [...input];
  for (let i = 0; i < a.length - 2; i++) {
    for (let j = 0; j < a.length - 1 - i; j++) {
      if (a[j] > a[j + 1]) {
        const t = a[j];
        a[j] = a[j + 1];
        a[j + 1] = t;
      }
    }
  }
  return a;
}

/** Drops values equal to pivot from one side incorrectly. */
function badPartition(input) {
  if (input.length <= 1) return [...input];
  const pivot = input[0];
  const left = input.filter((x) => x < pivot);
  const right = input.filter((x) => x > pivot);
  // Bug: equals to pivot are dropped
  return [...badPartition(left), pivot, ...badPartition(right)];
}

/** Swaps equal adjacent keys — fails stability with tagged pairs. */
function unstableClaim(input) {
  // Interpret even-length parallel arrays encoded as value = key*10 + tag(0..9)
  const a = [...input];
  a.sort((x, y) => {
    const kx = Math.floor(x / 10);
    const ky = Math.floor(y / 10);
    if (kx !== ky) return kx - ky;
    return 1; // bug: deliberately disorder equal keys
  });
  return a;
}

function identitySort(input) {
  return [...input];
}

function reverseOnly(input) {
  return [...input].reverse();
}

function resolveStrategy(name) {
  const key = name.trim();
  const lower = key.toLowerCase();
  if (lower === 'brokenbubble' || lower.includes('bubble')) return { name: 'brokenBubble', fn: brokenBubble, property: 'sorted_permutation' };
  if (lower === 'badpartition' || lower.includes('partition') || lower.includes('skip equals') || lower.includes('drop equal')) {
    return { name: 'badPartition', fn: badPartition, property: 'sorted_permutation' };
  }
  if (lower === 'unstableclaim' || lower.includes('stable')) return { name: 'unstableClaim', fn: unstableClaim, property: 'stability' };
  if (lower === 'identity' || lower.includes('no swap') || lower.includes('unchanged')) {
    return { name: 'identity', fn: identitySort, property: 'sorted_permutation' };
  }
  if (lower === 'reverseonly' || lower.includes('reverse')) return { name: 'reverseOnly', fn: reverseOnly, property: 'sorted_permutation' };
  // Default educational buggy sort
  return { name: 'brokenBubble', fn: brokenBubble, property: 'sorted_permutation' };
}

function randomArray(rand, maxLen) {
  const len = 1 + Math.floor(rand() * maxLen);
  const arr = [];
  for (let i = 0; i < len; i++) arr.push(Math.floor(rand() * 7) - 1); // values -1..5
  return arr;
}

function stabilityInput(rand, maxLen) {
  // keys 0..2 with tags 0..9 encoded as key*10+tag
  const len = 2 + Math.floor(rand() * Math.max(1, maxLen - 1));
  const arr = [];
  for (let i = 0; i < len; i++) {
    const key = Math.floor(rand() * 3);
    const tag = i % 10;
    arr.push(key * 10 + tag);
  }
  return arr;
}

function checkProperty(property, input, output) {
  if (property === 'sorted_permutation') {
    if (!sameMultiset(input, output)) {
      return { ok: false, why: 'output is not a permutation of the input (multiset mismatch)' };
    }
    if (!isSorted(output)) {
      return { ok: false, why: 'output is not sorted non-decreasing' };
    }
    return { ok: true };
  }
  if (property === 'stability') {
    // Group by key; tags within a key should be non-decreasing if stable from original order
    const byKey = new Map();
    for (const v of input) {
      const k = Math.floor(v / 10);
      if (!byKey.has(k)) byKey.set(k, []);
      byKey.get(k).push(v);
    }
    let i = 0;
    while (i < output.length) {
      const k = Math.floor(output[i] / 10);
      const expected = byKey.get(k) || [];
      const slice = output.slice(i, i + expected.length);
      if (slice.length !== expected.length || !expected.every((v, idx) => v === slice[idx])) {
        return { ok: false, why: 'equal keys do not preserve original relative order (stability)' };
      }
      i += expected.length;
    }
    if (!isSorted(output.map((v) => Math.floor(v / 10)))) {
      return { ok: false, why: 'keys are not sorted' };
    }
    return { ok: true };
  }
  return { ok: false, why: 'unknown property' };
}

function shrink(input, fn, property, rand) {
  let best = [...input];
  let improved = true;
  let guard = 0;
  const maxSteps = 200;
  while (improved && guard++ < maxSteps) {
    improved = false;
    // try removals
    for (let i = 0; i < best.length; i++) {
      const cand = best.slice(0, i).concat(best.slice(i + 1));
      if (cand.length === 0) continue;
      const out = fn(cand);
      const res = checkProperty(property, cand, out);
      if (!res.ok) {
        best = cand;
        improved = true;
        break;
      }
    }
    if (improved) continue;
    // try simplifying values toward zero (bounded)
    for (let i = 0; i < best.length; i++) {
      if (best[i] === 0) continue;
      const cand = [...best];
      const step = cand[i] > 0 ? -1 : 1;
      cand[i] = cand[i] + step;
      const out = fn(cand);
      const res = checkProperty(property, cand, out);
      if (!res.ok) {
        best = cand;
        improved = true;
        break;
      }
    }
  }
  void rand;
  return best;
}

function dartTest(strategyName, seed, input, why) {
  const literal = `[${input.join(', ')}]`;
  return `
import 'package:test/test.dart';

void main() {
  test('regression: ${strategyName} seed=${seed}', () {
    final input = <int>${literal};
    // Replace buggySort with the implementation under test.
    final output = buggySort(input);
    expect(output, orderedEquals(<int>${literal}..sort()));
    // Failure observed: ${why}
  });
}
`.trim();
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

  const strategy = resolveStrategy(opts.strategy);
  const rand = mulberry32(opts.seed >>> 0);

  console.log('Counterexample search (seeded)');
  console.log(`strategy: ${strategy.name}`);
  console.log(`property: ${strategy.property}`);
  console.log(`seed: ${opts.seed}`);
  console.log(`trials: ${opts.trials}, maxLen: ${opts.maxLen}`);
  console.log('evidence: experimentally observed search — not a formal proof.\n');

  let found = null;
  for (let t = 0; t < opts.trials; t++) {
    const input =
      strategy.property === 'stability' ? stabilityInput(rand, opts.maxLen) : randomArray(rand, opts.maxLen);
    const output = strategy.fn(input);
    const res = checkProperty(strategy.property, input, output);
    if (!res.ok) {
      const mini = shrink(input, strategy.fn, strategy.property, rand);
      const out2 = strategy.fn(mini);
      const res2 = checkProperty(strategy.property, mini, out2);
      found = { input: mini, output: out2, why: res2.why || res.why };
      break;
    }
  }

  if (!found) {
    console.log('No counterexample found in the trial budget.');
    console.log('This does not prove correctness. Increase --trials / --maxLen or refine the property.');
    process.exit(0);
  }

  console.log('Counterexample found (minimised):');
  console.log(`  input:  [${found.input.join(', ')}]`);
  console.log(`  output: [${found.output.join(', ')}]`);
  console.log(`  why: ${found.why}`);
  console.log('\nSuggested Dart regression test:\n');
  console.log(dartTest(strategy.name, opts.seed, found.input, found.why));
}

main();
