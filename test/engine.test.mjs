import assert from 'node:assert/strict';
import test from 'node:test';
import { catalog } from '../dart-data-structures/assets/scenarios/index.mjs';
import { makePlayer, replay } from '../dart-data-structures/assets/engine/core.mjs';
import { diagram } from '../dart-data-structures/assets/engine/diagram.mjs';

test('catalog includes six flagship laboratories', () => {
  assert.equal(catalog.length, 6);
  assert.deepEqual(catalog.map(item => item.id).sort(), [
    'algorithm-race',
    'binary-search',
    'bug-detective',
    'collections-decision',
    'graph-exploration',
    'hashing',
  ].sort());
});

test('every action replays to at least one frame', () => {
  for (const scene of catalog) {
    for (const action of scene.actions) {
      const frames = replay(scene, action.id);
      assert.ok(frames.length >= 1, `${scene.id}/${action.id}`);
      assert.ok(frames[0].event.title);
      assert.ok(frames[0].layout?.type);
    }
  }
});

test('binary search finds a mid element', () => {
  const scene = catalog.find(item => item.id === 'binary-search');
  const frames = replay(scene, 'search', { values: '2,4,6,8,10', target: 6 });
  const last = frames.at(-1);
  assert.equal(last.facts.found, 'true');
  assert.match(diagram(last), /svg/);
});

test('bug detective finds an unsorted counterexample', () => {
  const scene = catalog.find(item => item.id === 'bug-detective');
  const frames = replay(scene, 'find', { seed: 42 });
  assert.match(frames.at(-1).facts.note, /violated|invariant/i);
});

test('player seek is clamped', () => {
  const scene = catalog[0];
  const player = makePlayer(replay(scene, scene.actions[0].id));
  player.seek(-10);
  assert.equal(player.index, 0);
  player.seek(9999);
  assert.equal(player.index, player.frames.length - 1);
});
