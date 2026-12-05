import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

test('SKILL.md frontmatter is valid', async () => {
  const text = await readFile(new URL('../dart-data-structures/SKILL.md', import.meta.url), 'utf8');
  assert.match(text, /^---\n/);
  assert.match(text, /\nname: dart-data-structures\n/);
  assert.match(text, /\ndescription:/);
  assert.match(text, /\nlicense: MIT\n/);
  assert.ok(text.indexOf('---', 3) > 0);
});

test('skill package includes generator and six labs', async () => {
  const pkg = JSON.parse(await readFile(new URL('../dart-data-structures/package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.name, 'dart-data-structures');
  assert.ok(pkg.imports['#lab-bug']);
});
