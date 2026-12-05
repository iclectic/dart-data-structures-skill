import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const skill = new URL('../dart-data-structures/', import.meta.url);

test('generate.mjs --validate passes', () => {
  const result = spawnSync(process.execPath, ['scripts/generate.mjs', '--validate'], {
    cwd: skill,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /collections-decision/);
});

test('generate.mjs writes a self-contained gallery', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dds-gallery-'));
  const out = join(dir, 'index.html');
  try {
    const result = spawnSync(process.execPath, ['scripts/generate.mjs', '--gallery', '--out', out], {
      cwd: skill,
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    const html = await readFile(out, 'utf8');
    assert.match(html, /Dart Data Structures/);
    assert.match(html, /importmap/);
    assert.match(html, /lab-data/);
    assert.match(html, /data:text\/javascript;base64/);
    assert.doesNotMatch(html, /cdn\.|unpkg|jsdelivr/i);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
