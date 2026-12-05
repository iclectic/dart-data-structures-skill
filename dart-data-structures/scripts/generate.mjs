#!/usr/bin/env node
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { catalog, findScenario } from '#catalog';
import { replay } from '#core';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const safeJSON = value => JSON.stringify(value).replace(/</g, '\\u003c');
const usage = `Usage: node scripts/generate.mjs [--gallery | --scenario ID ...] --out FILE [--depth beginner|developer|advanced]
       node scripts/generate.mjs --list
       node scripts/generate.mjs --validate`;

function validateScenario(scene) {
  if (!scene?.id || !scene.title || !scene.actions?.length) {
    throw new Error(`Scenario ${scene?.id ?? '<unknown>'} is missing required fields.`);
  }
  const frames = replay(scene, scene.actions[0].id);
  if (!frames.length) throw new Error(`Scenario ${scene.id} produced no frames.`);
  return scene;
}

async function main() {
  const { values } = parseArgs({
    options: {
      gallery: { type: 'boolean' },
      scenario: { type: 'string', multiple: true },
      out: { type: 'string' },
      depth: { type: 'string' },
      list: { type: 'boolean' },
      validate: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  if (values.help) {
    console.log(usage);
    return;
  }
  if (values.list) {
    for (const scene of catalog) console.log(`${scene.id}\t${scene.title}`);
    return;
  }
  if (values.validate) {
    for (const scene of catalog) {
      for (const action of scene.actions) replay(scene, action.id);
      console.log(`ok\t${scene.id}\t${scene.actions.length} actions`);
    }
    return;
  }
  if (!values.out) throw new Error('Specify --out FILE. Use --help for options.');
  if (values.depth && !['beginner', 'developer', 'advanced'].includes(values.depth)) {
    throw new Error('Unknown depth');
  }

  const gallery = !!values.gallery || !values.scenario?.length;
  const ids = gallery ? catalog.map(scene => scene.id) : [...new Set(values.scenario)];
  for (const id of ids) {
    const scene = findScenario(id);
    if (!scene) throw new Error(`Unknown scenario "${id}". Use --list.`);
    validateScenario(scene);
  }

  const [template, css, metadata] = await Promise.all([
    read('assets/engine/index.html'),
    read('assets/engine/style.css'),
    read('package.json'),
  ]);
  const imports = Object.fromEntries(await Promise.all(
    Object.entries(JSON.parse(metadata).imports).map(async ([id, path]) =>
      [id, `data:text/javascript;base64,${Buffer.from(await read(path)).toString('base64')}`]),
  ));
  const scripts = `<script type="importmap">${safeJSON({ imports })}</script>
<script type="application/json" id="lab-data">${safeJSON({ gallery, ids, scenarios: [], depth: values.depth })}</script>
<script type="module">import "#app";</script>`;
  const content = template.replace('/* STYLES */', () => css).replace('<!-- MODULES -->', () => scripts);
  const out = resolve(values.out);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, content);
  console.log(out);
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
