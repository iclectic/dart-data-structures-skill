#!/usr/bin/env node
/**
 * Heuristic complexity auditor for Dart sources.
 * Findings are statically inferred (definite | possible).
 */
import fs from 'node:fs';
import path from 'node:path';

function printHelp() {
  console.log(`Usage:
  node scripts/audit.mjs <file-or-directory>

Scans for inefficient patterns with token/line heuristics (not a full analyser).
British English recommendations; evidence labelled statically inferred.`);
}

function listDartFiles(target) {
  const st = fs.statSync(target);
  if (st.isFile()) {
    if (!target.endsWith('.dart')) throw new Error('Not a .dart file');
    return [path.resolve(target)];
  }
  const out = [];
  const stack = [path.resolve(target)];
  while (stack.length) {
    const dir = stack.pop();
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === '.dart_tool' || ent.name === 'build' || ent.name === 'node_modules') continue;
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) stack.push(p);
      else if (ent.isFile() && ent.name.endsWith('.dart')) out.push(p);
    }
  }
  return out;
}

function stripCommentsRough(line, state) {
  // Very small state machine for // and /* */ — heuristic only
  let out = '';
  for (let i = 0; i < line.length; i++) {
    if (state.block) {
      if (line[i] === '*' && line[i + 1] === '/') {
        state.block = false;
        i++;
      }
      continue;
    }
    if (line[i] === '/' && line[i + 1] === '/') break;
    if (line[i] === '/' && line[i + 1] === '*') {
      state.block = true;
      i++;
      continue;
    }
    out += line[i];
  }
  return out;
}

function auditFile(file) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  const findings = [];
  const state = { block: false };
  let loopDepth = 0;

  const loopInc = /^\s*(for|while)\b/;
  const loopDecInteresting = false;
  void loopDecInteresting;

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const raw = lines[i];
    const line = stripCommentsRough(raw, state);
    const open = (line.match(/\{/g) || []).length;
    const close = (line.match(/\}/g) || []).length;

    const enteringLoop = loopInc.test(line);
    if (enteringLoop) loopDepth += 1;

    const inLoop = loopDepth > 0;

    const push = (level, summary, recommendation) => {
      findings.push({ file, line: lineNo, level, summary, recommendation });
    };

    if (inLoop && /\.contains\s*\(/.test(line) && !/Set\s*<|\{/.test(line)) {
      // Heuristic: .contains( often List/Iterable linear
      push(
        /List\.|toList\(|<[\w?]+>\[/.test(line) || loopDepth > 0 ? 'definite' : 'possible',
        'contains() called in a loop — may be O(n) per call on List/Iterable',
        'Prefer Set/Map membership for hot membership checks (theoretical average O(1) for hash-based sets).',
      );
    }

    if (inLoop && /\.indexOf\s*\(/.test(line)) {
      push(
        'possible',
        'indexOf() inside a loop — linear scans may compound',
        'Precompute a Map from value to index if appropriate.',
      );
    }

    if (loopDepth >= 2 && enteringLoop) {
      push(
        'possible',
        'Nested loop construct detected',
        'Check whether the combined work is O(n²) over collection sizes; consider indexing with Set/Map.',
      );
    }

    if (inLoop && /\.sort\s*\(/.test(line)) {
      push(
        'definite',
        'sort() inside a loop',
        'Hoist sorting when data is unchanged; repeated sort is typically O(n log n) each time (theoretical).',
      );
    }

    if (inLoop && /\.toList\s*\(/.test(line)) {
      push(
        'possible',
        'toList() inside a loop — extra allocations',
        'Hoist materialisation or iterate without copying when safe.',
      );
    }

    if (/\.insert\s*\(\s*0\s*,/.test(line)) {
      push(
        'definite',
        'insert(0, …) on a list shifts elements (theoretical O(n))',
        'Prefer add at end (+ reverse), ListQueue, or another structure suited to front inserts.',
      );
    }

    if (inLoop && /\w+\s*\+=\s*['"]/.test(line) || (inLoop && /\w+\s*=\s*\w+\s*\+\s*['"]/.test(line))) {
      push(
        'possible',
        'String concatenation in a loop',
        'Prefer StringBuffer for repeated concatenation.',
      );
    }

    // Adjust loop depth after processing line braces roughly
    if (!enteringLoop) {
      // no-op
    }
    // Decrease loopDepth by closed braces but never below 0 — crude
    // Better approach: track depth of braces that started with loop — keep simple heuristic:
    if (close > open && loopDepth > 0) {
      loopDepth = Math.max(0, loopDepth - (close - open));
    }
    // If a loop line had braces on same line for empty body
    if (enteringLoop && open === 0 && /;\s*$/.test(line)) {
      loopDepth = Math.max(0, loopDepth - 1);
    }
  }

  return findings;
}

function main() {
  const target = process.argv[2];
  if (!target || target === '--help' || target === '-h') {
    printHelp();
    process.exit(target ? 0 : 2);
  }
  if (!fs.existsSync(target)) {
    console.error(`Path not found: ${target}`);
    process.exit(1);
  }

  const files = listDartFiles(target);
  if (files.length === 0) {
    console.log('No Dart files found.');
    process.exit(0);
  }

  console.log('Complexity auditor (heuristic)');
  console.log('evidence: statically inferred — not benchmark measured\n');

  let total = 0;
  for (const file of files) {
    const findings = auditFile(file);
    for (const f of findings) {
      total += 1;
      console.log(`${f.file}:${f.line}:${f.level}: ${f.summary}`);
      console.log(`  recommendation: ${f.recommendation}`);
      console.log('  evidence: statically inferred');
    }
  }

  if (total === 0) {
    console.log('No heuristic findings. Absence of findings is not proof of efficiency.');
  } else {
    console.log(`\n${total} finding(s). Triage definite before possible; measure hot paths when Dart is available.`);
  }
}

main();
