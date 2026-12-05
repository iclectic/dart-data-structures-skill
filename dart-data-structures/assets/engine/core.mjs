/** Deterministic replay and playback for DSA laboratory scenarios. */

export const kindLabels = {
  cell: 'Cell',
  node: 'Node',
  bucket: 'Bucket',
  vertex: 'Vertex',
  heap: 'Heap slot',
  frame: 'Stack frame',
  matrix: 'Matrix cell',
  pointer: 'Pointer',
  metric: 'Metric',
  source: 'Source',
};

export const statuses = {
  active: ['◆', 'Active'],
  compared: ['⇄', 'Compared'],
  modified: ['↗', 'Modified'],
  traversed: ['→', 'Traversed'],
  unvisited: ['○', 'Unvisited'],
  removed: ['×', 'Removed'],
  allocated: ['+', 'Allocated'],
  invalid: ['!', 'Invalid'],
  success: ['✓', 'Success'],
  failed: ['✗', 'Failed'],
  frontier: ['◇', 'Frontier'],
  pivot: ['▣', 'Pivot'],
};

export const eventKinds = {
  setup: 'Setup',
  input: 'Input',
  compare: 'Compare',
  mutate: 'Mutate',
  allocate: 'Allocate',
  visit: 'Visit',
  recurse: 'Recurse',
  return: 'Return',
  invariant: 'Invariant',
  measure: 'Measure',
  error: 'Error',
  observation: 'Observation',
  decision: 'Decision',
};

export const evidenceLabels = {
  theoretical: 'Theoretical',
  documented: 'Documented language or library contract',
  simulated: 'Educational simulation of Dart behaviour',
  'statically-inferred': 'Statically inferred from source',
  'experimentally-observed': 'Experimentally observed',
  'benchmark-measured': 'Benchmark measured',
};

export function actionSteps(scenario, actionId, values = {}) {
  const action = scenario.actions.find(item => item.id === actionId);
  if (!action) throw new Error(`Unknown action "${actionId}" in ${scenario.id}`);
  return typeof action.steps === 'function' ? action.steps(values) : action.steps;
}

export function replay(scenario, actionId, values = {}) {
  const inputs = Object.fromEntries((scenario.inputs ?? []).map(input => [input.id, input.initial]));
  const parameters = { ...inputs, ...values };
  const initial = typeof scenario.initial === 'function' ? scenario.initial(parameters) : scenario.initial;
  const initialNodes = Array.isArray(initial.nodes)
    ? initial.nodes
    : Object.values(initial.nodes ?? {});
  let nodes = Object.fromEntries(initialNodes.map(node => [node.id, { ...node }]));
  let facts = { ...initial.facts };
  let metrics = {};
  let layout = initial.layout ? structuredClone(initial.layout) : null;
  const intro = typeof scenario.intro === 'function' ? scenario.intro(parameters) : scenario.intro;
  return [intro, ...actionSteps(scenario, actionId, parameters)].map(event => {
    nodes = Object.fromEntries(Object.entries(nodes).map(([id, node]) => [id, {
      ...node,
      status: ['active', 'compared', 'modified', 'allocated', 'success', 'failed', 'frontier', 'pivot']
        .includes(node.status) ? undefined : node.status,
    }]));
    for (const node of event.add ?? []) nodes[node.id] = { ...node };
    for (const [id, patch] of Object.entries(event.patch ?? {})) {
      if (!Object.hasOwn(nodes, id)) throw new Error(`Unknown node "${id}" in ${event.title}`);
      nodes[id] = { ...nodes[id], ...patch };
    }
    for (const id of event.remove ?? []) delete nodes[id];
    facts = { ...facts, ...event.facts };
    metrics = Object.fromEntries([
      ...Object.entries(metrics),
      ...Object.entries(event.counts ?? {}).map(([name, delta]) =>
        [name, (Object.hasOwn(metrics, name) ? metrics[name] : 0) + delta]),
    ]);
    if (event.layout) layout = structuredClone(event.layout);
    return {
      nodes,
      facts,
      metrics,
      edges: event.edges ?? layout?.edges ?? initial.edges ?? [],
      layout: layout ?? initial.layout ?? { type: scenario.diagram ?? 'array' },
      event,
    };
  });
}

export function makePlayer(frames) {
  let index = 0;
  return {
    frames,
    get index() { return index; },
    get current() { return frames[index]; },
    seek(value) {
      if (Number.isFinite(value)) index = Math.max(0, Math.min(frames.length - 1, Math.trunc(value)));
    },
    step(delta) { this.seek(index + delta); },
    reset() { this.seek(0); },
  };
}

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

export function shuffle(values, random = Math.random) {
  const items = [...values];
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
