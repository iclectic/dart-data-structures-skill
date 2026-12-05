#!/usr/bin/env node
/**
 * Runs dds_lab benchmarks when Dart is available; otherwise explains degradation.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const skillRoot = path.resolve(__dirname, '..');
const labRoot = path.join(skillRoot, 'tools', 'dds_lab');
const benchmarksDir = path.join(labRoot, 'benchmarks');

function run(cmd, args, cwd) {
  return spawnSync(cmd, args, {
    encoding: 'utf8',
    cwd,
    env: process.env,
  });
}

function dartVersion() {
  const r = run('dart', ['--version']);
  if (r.error && r.error.code === 'ENOENT') return null;
  const text = `${r.stdout || ''}${r.stderr || ''}`.trim();
  return text.split(/\r?\n/).find(Boolean) || 'Dart (version string unavailable)';
}

function listBenchmarks() {
  if (!fs.existsSync(benchmarksDir)) return [];
  return fs
    .readdirSync(benchmarksDir)
    .filter((f) => f.endsWith('.dart'))
    .map((f) => path.join(benchmarksDir, f));
}

function printEnv(dartVer) {
  console.log('Environment metadata');
  console.log(`  timestampUTC: ${new Date().toISOString()}`);
  console.log(`  platform: ${process.platform}`);
  console.log(`  arch: ${process.arch}`);
  console.log(`  osRelease: ${os.release()}`);
  console.log(`  cpus: ${os.cpus()?.[0]?.model || 'unknown'} × ${os.cpus()?.length || '?'}`);
  console.log(`  node: ${process.version}`);
  console.log(`  dart: ${dartVer}`);
  console.log(`  labRoot: ${labRoot}`);
  console.log('  evidenceClass: benchmark measured (when runs succeed)');
  console.log('');
}

function main() {
  console.log('dds_lab benchmark runner\n');
  const dartVer = dartVersion();
  if (!dartVer) {
    console.log('Dart SDK not available on PATH — graceful degradation.');
    console.log('Theoretical/documented guidance remains available via references/.');
    console.log('To measure later:');
    console.log('  1. Install Dart (docs baseline 3.14.2)');
    console.log(`  2. cd ${labRoot} && dart pub get`);
    console.log('  3. Re-run: node scripts/benchmark.mjs');
    console.log('Never fabricate benchmark numbers.');
    process.exit(0);
  }

  printEnv(dartVer);

  if (!fs.existsSync(labRoot)) {
    console.error(`Missing lab package at ${labRoot}`);
    process.exit(1);
  }

  console.log('Ensuring packages (dart pub get)…');
  const pub = run('dart', ['pub', 'get'], labRoot);
  if (pub.status !== 0) {
    console.error(pub.stdout || '');
    console.error(pub.stderr || '');
    console.error('dart pub get failed.');
    process.exit(pub.status || 1);
  }

  const benches = listBenchmarks();
  if (benches.length === 0) {
    console.log('No benchmark entrypoints found under tools/dds_lab/benchmarks/.');
    process.exit(0);
  }

  for (const bench of benches) {
    const rel = path.relative(labRoot, bench);
    console.log(`\n=== dart run ${rel} ===`);
    const r = run('dart', ['run', rel], labRoot);
    if (r.stdout) process.stdout.write(r.stdout);
    if (r.stderr) process.stderr.write(r.stderr);
    if (r.status !== 0) {
      console.error(`Benchmark exited with status ${r.status}`);
      process.exit(r.status || 1);
    }
  }

  console.log('\nDone. Cite these figures as benchmark measured with the metadata above.');
}

main();
