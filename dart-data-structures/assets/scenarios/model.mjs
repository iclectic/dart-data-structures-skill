export const node = (id, kind, label, detail = '', options = {}) => ({
  id, kind, label, detail, ...options,
});

export const edge = (from, to, kind = 'tree', label = '', options = {}) => ({
  from, to, kind, label, ...options,
});

export const event = (kind, title, beginner, developer, advanced, options = {}) => ({
  kind,
  title,
  text: { beginner, developer, advanced, internals: advanced },
  ...options,
});

export const ref = (line, file = 0, end = line) => ({ file, line, end });

export const file = (name, content) => ({ name, content: content.replace(/^\n/, '').replace(/\n$/, '') });

export const source = (title, url) => ({ title, url });

export function intro(title, beginner, developer, advanced) {
  return event('setup', title, beginner, developer, advanced);
}

export function cells(values, prefix = 'c') {
  return values.map((value, index) => node(`${prefix}${index}`, 'cell', String(value), `Index ${index}`));
}

export function arrayLayout(order, options = {}) {
  return { type: 'array', order, ...options };
}

export function verification(fields) {
  return {
    concept: fields.concept,
    sdk: fields.sdk ?? 'Dart SDK 3.14.2 (verification package target)',
    assumptions: fields.assumptions ?? [],
    executionMode: fields.executionMode ?? 'Browser simulation of Dart algorithm',
    verificationMethod: fields.verificationMethod ?? 'Deterministic event replay + unit tests in dds_lab',
    evidence: fields.evidence ?? 'simulated',
    limitations: fields.limitations ?? [],
    lastVerified: fields.lastVerified ?? '5 December 2026',
  };
}
