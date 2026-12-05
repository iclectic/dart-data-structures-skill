#!/usr/bin/env node
/**
 * Reports Node and Dart availability/versions for the Dart Data Structures skill.
 * Run from the skill root: node scripts/check-env.mjs
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const skillRoot = path.resolve(__dirname, '..');

function run(cmd, args) {
  const result = spawnSync(cmd, args, {
    encoding: 'utf8',
    env: process.env,
  });
  return {
    ok: result.status === 0,
    status: result.status,
    stdout: (result.stdout || '').trim(),
    stderr: (result.stderr || '').trim(),
    error: result.error,
  };
}

function firstLine(text) {
  return (text || '').split(/\r?\n/).map((l) => l.trim()).find(Boolean) || '';
}

console.log('Dart Data Structures — environment check');
console.log(`skillRoot: ${skillRoot}`);
console.log('');

console.log(`Node.js: available`);
console.log(`  version: ${process.version}`);
console.log(`  execPath: ${process.execPath}`);
console.log('');

const dart = run('dart', ['--version']);
if (dart.ok || dart.stdout || dart.stderr) {
  const versionLine = firstLine(dart.stdout) || firstLine(dart.stderr) || 'unknown';
  console.log('Dart: available');
  console.log(`  version: ${versionLine}`);
} else {
  console.log('Dart: not available on PATH');
  console.log('  Benchmarks and dds_lab tests will degrade gracefully.');
  console.log('  Install a Dart SDK (docs baseline 3.14.2) when measurement is required.');
  if (dart.error) {
    console.log(`  detail: ${dart.error.message}`);
  }
}

console.log('');
console.log('Evidence note: this report is experimentally observed on the current machine.');
process.exit(0);
