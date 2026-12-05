import { event, file, intro, node, ref, source, verification } from '#model';

const dartSource = `/// Educational separate-chaining table. Not the Dart SDK HashMap.
class HashTable<K, V> {
  HashTable({this.bucketCount = 8});
  final int bucketCount;
  late final buckets = List.generate(bucketCount, (_) => <MapEntry<K, V>>[]);

  int _index(K key) => key.hashCode.abs() % bucketCount;

  void put(K key, V value) {
    final bucket = buckets[_index(key)];
    for (var i = 0; i < bucket.length; i++) {
      if (bucket[i].key == key) {
        bucket[i] = MapEntry(key, value);
        return;
      }
    }
    bucket.add(MapEntry(key, value));
  }
}

class MutableKey {
  MutableKey(this.field);
  int field;
  @override
  int get hashCode => field;
  @override
  bool operator ==(Object other) => other is MutableKey && other.field == field;
}
`;

function simpleHash(key, mod) {
  let h = 0;
  for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % mod;
}

function buildTable(entries, bucketCount = 6) {
  const buckets = Array.from({ length: bucketCount }, (_, i) => ({ label: `b${i}`, items: [] }));
  const nodes = {};
  entries.forEach(([key, value], index) => {
    const id = `e${index}`;
    const bucket = simpleHash(key, bucketCount);
    nodes[id] = node(id, 'cell', `${key}:${value}`, `hash → bucket ${bucket}`);
    buckets[bucket].items.push(id);
  });
  return { nodes, buckets, bucketCount };
}

export const hashingLab = {
  id: 'hashing',
  short: 'Hashing',
  title: 'The Hashing Laboratory',
  group: 'Flagship laboratories',
  icon: 'radio',
  diagram: 'hash',
  summary: 'Explore conceptual buckets, collisions, equality and mutable key hazards.',
  evidence: 'simulated',
  provenance: 'Conceptual separate-chaining model for teaching. Explicitly not identical to Dart VM HashMap internals.',
  metricNames: ['collisions', 'operations'],
  verification: verification({
    concept: 'Hash tables, equality and hashCode contracts',
    assumptions: ['Teaching hash uses a simple string hash', 'SDK memory layout is not claimed'],
    limitations: ['Bucket count and hash function are educational'],
    evidence: 'simulated',
  }),
  sources: [
    source('Effective Dart: hashCode', 'https://dart.dev/effective-dart/design#do-follow-existing-equality-conventions'),
    source('Map class', 'https://api.dart.dev/dart-core/Map-class.html'),
  ],
  files: [file('hash_table.dart', dartSource)],
  inputs: [
    { id: 'keys', title: 'Keys', type: 'text', initial: 'ada,alan,grace,linus,guido,ken' },
    { id: 'buckets', title: 'Bucket count', type: 'number', initial: 6, min: 3, max: 10 },
  ],
  challenge: {
    prompt: 'What goes wrong if you mutate a field used by hashCode while the object sits in a HashSet?',
    options: [
      'Nothing; sets track object identity only',
      'The object can become unfindable / corrupt the table',
      'Dart freezes keys automatically',
      'hashCode is ignored after insertion',
    ],
    answer: 1,
    feedback: 'Hash-based collections locate entries using the current hashCode. Mutating it after insertion can make lookups miss.',
  },
  intro: () => intro(
    'Buckets are a teaching model',
    'Hash tables spread keys across buckets. Collisions share a bucket and need equality checks.',
    'This laboratory uses a conceptual separate-chaining table. Treat Dart HashMap internals as an opaque, optimised implementation.',
    'Contracts that matter in production: key equality consistency, stable hashCode while stored, and load-factor driven growth.',
  ),
  initial: (values) => {
    const keys = String(values.keys).split(',').map(s => s.trim()).filter(Boolean);
    const bucketCount = Number(values.buckets) || 6;
    const { nodes, buckets } = buildTable(keys.map(k => [k, 'ok']), bucketCount);
    return {
      nodes,
      facts: { buckets: String(bucketCount), collisions: '0', note: 'ready' },
      layout: { type: 'hash', title: 'Conceptual hash table', buckets },
    };
  },
  actions: [
    {
      id: 'insert-all',
      title: 'Insert keys',
      steps: (values) => {
        const keys = String(values.keys).split(',').map(s => s.trim()).filter(Boolean);
        const bucketCount = Number(values.buckets) || 6;
        const steps = [];
        const placed = [];
        for (const key of keys) {
          placed.push([key, 'ok']);
          const { nodes, buckets } = buildTable(placed, bucketCount);
          const index = placed.length - 1;
          const bucket = simpleHash(key, bucketCount);
          const collision = buckets[bucket].items.length > 1;
          steps.push(event(
            'allocate',
            `Insert ${key}`,
            `Place ${key} into bucket ${bucket}.`,
            `${collision ? 'Collision: ' : ''}bucket ${bucket} now holds [${buckets[bucket].items.map(id => nodes[id].label).join(', ')}].`,
            'Separate chaining stores colliding entries in one bucket list. Lookup compares keys that share the hash residue.',
            {
              ref: ref(12),
              add: Object.values(nodes).filter(n => n.id === `e${index}`),
              patch: Object.fromEntries(Object.keys(nodes).map(id => [id, {
                status: id === `e${index}` ? 'allocated' : (buckets[bucket].items.includes(id) ? 'compared' : undefined),
              }])),
              layout: { type: 'hash', title: 'Conceptual hash table', buckets },
              counts: { operations: 1, collisions: collision ? 1 : 0 },
              facts: {
                buckets: String(bucketCount),
                collisions: String(buckets.reduce((n, b) => n + Math.max(0, b.items.length - 1), 0)),
                note: `hash(${key}) % ${bucketCount} = ${bucket}`,
              },
            },
          ));
        }
        return steps;
      },
    },
    {
      id: 'mutable-key',
      title: 'Mutable key hazard',
      steps: () => [
        event(
          'error',
          'Mutate hashCode field after insert',
          'The key is still the same object, but its hash changed.',
          'A later contains/lookup may search the wrong bucket and miss the entry.',
          'Never mutate fields that participate in hashCode/== while an instance is resident in a hash-based collection.',
          {
            ref: ref(24),
            add: [node('bad', 'cell', 'key:3→9', 'hashCode mutated', { status: 'invalid' })],
            layout: {
              type: 'hash',
              title: 'After mutating a stored key',
              buckets: [
                { label: 'old bucket', items: [] },
                { label: 'new hash', items: ['bad'] },
              ],
            },
            counts: { operations: 1 },
            facts: { buckets: 'n/a', collisions: 'n/a', note: 'lookup may fail' },
          },
        ),
      ],
    },
  ],
};
