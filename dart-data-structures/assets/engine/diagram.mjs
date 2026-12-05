/** SVG diagram layouts for arrays, lists, trees, graphs, hash tables and heaps. */

export function escapeHTML(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const esc = escapeHTML;

function statusClass(status) {
  return status ? ` is-${status}` : '';
}

function labelOf(node) {
  return esc(node.label ?? node.id);
}

function detailOf(node) {
  return node.detail ? `<title>${esc(node.detail)}</title>` : '';
}

function renderArray(nodes, layout) {
  const order = layout.order ?? Object.keys(nodes).filter(id => nodes[id].kind === 'cell');
  const cellW = 56;
  const cellH = 48;
  const gap = 8;
  const startX = 36;
  const y = 70;
  const width = Math.max(320, startX + order.length * (cellW + gap) + 40);
  const parts = [];
  if (layout.title) {
    parts.push(`<text class="diagram-title" x="${startX}" y="28">${esc(layout.title)}</text>`);
  }
  order.forEach((id, index) => {
    const node = nodes[id];
    if (!node) return;
    const x = startX + index * (cellW + gap);
    parts.push(`
      <g class="cell${statusClass(node.status)}" data-id="${esc(id)}" role="button" tabindex="0" aria-label="${labelOf(node)}">
        ${detailOf(node)}
        <rect class="node-outline" x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="8"/>
        <text class="cell-value" x="${x + cellW / 2}" y="${y + 28}" text-anchor="middle">${labelOf(node)}</text>
        <text class="cell-index" x="${x + cellW / 2}" y="${y + cellH + 18}" text-anchor="middle">${index}</text>
      </g>`);
  });
  if (layout.pointers) {
    for (const pointer of layout.pointers) {
      const index = order.indexOf(pointer.target);
      if (index < 0) continue;
      const x = startX + index * (cellW + gap) + cellW / 2;
      parts.push(`
        <g class="pointer">
          <text x="${x}" y="${y - 14}" text-anchor="middle">${esc(pointer.label)}</text>
          <path d="M${x} ${y - 8} L${x} ${y - 2}" marker-end="url(#arrow)"/>
        </g>`);
    }
  }
  return { svg: parts.join(''), width, height: 160 };
}

function renderLinked(nodes, layout, edges) {
  const order = layout.order ?? Object.keys(nodes).filter(id => nodes[id].kind === 'node');
  const nodeW = 72;
  const nodeH = 44;
  const gap = 48;
  const startX = 40;
  const y = 70;
  const width = Math.max(360, startX + order.length * (nodeW + gap) + 80);
  const parts = [];
  order.forEach((id, index) => {
    const node = nodes[id];
    if (!node) return;
    const x = startX + index * (nodeW + gap);
    parts.push(`
      <g class="node${statusClass(node.status)}" data-id="${esc(id)}" role="button" tabindex="0" aria-label="${labelOf(node)}">
        ${detailOf(node)}
        <rect class="node-outline" x="${x}" y="${y}" width="${nodeW}" height="${nodeH}" rx="10"/>
        <text class="cell-value" x="${x + nodeW / 2}" y="${y + 27}" text-anchor="middle">${labelOf(node)}</text>
      </g>`);
    if (index < order.length - 1) {
      const x2 = x + nodeW;
      parts.push(`<path class="edge" d="M${x2} ${y + nodeH / 2} L${x2 + gap - 8} ${y + nodeH / 2}" marker-end="url(#arrow)"/>`);
    }
  });
  if (order.length) {
    const lastX = startX + (order.length - 1) * (nodeW + gap) + nodeW;
    parts.push(`<text class="muted" x="${lastX + 18}" y="${y + 27}">null</text>`);
  }
  for (const edge of edges ?? []) {
    if (edge.kind === 'ref' && edge.label) {
      parts.push(`<text class="edge-label" x="40" y="36">${esc(edge.label)}</text>`);
    }
  }
  return { svg: parts.join(''), width, height: 150 };
}

function layoutTree(rootId, nodes, edges) {
  const children = new Map();
  for (const edge of edges ?? []) {
    if (edge.kind !== 'tree') continue;
    if (!children.has(edge.from)) children.set(edge.from, []);
    children.get(edge.from).push(edge.to);
  }
  const positions = new Map();
  let nextX = 0;
  function walk(id, depth) {
    const kids = (children.get(id) ?? []).filter(child => nodes[child]);
    if (!kids.length) {
      positions.set(id, { x: nextX++, y: depth });
      return;
    }
    kids.forEach(child => walk(child, depth + 1));
    const xs = kids.map(child => positions.get(child).x);
    positions.set(id, { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: depth });
  }
  if (rootId && nodes[rootId]) walk(rootId, 0);
  else Object.keys(nodes).filter(id => nodes[id].kind === 'node' || nodes[id].kind === 'vertex')
    .forEach(id => { if (!positions.has(id)) positions.set(id, { x: nextX++, y: 0 }); });
  return positions;
}

function renderTree(nodes, layout, edges) {
  const positions = layoutTree(layout.root, nodes, edges);
  const scaleX = 90;
  const scaleY = 78;
  const pad = 48;
  let maxX = 0;
  let maxY = 0;
  for (const pos of positions.values()) {
    maxX = Math.max(maxX, pos.x);
    maxY = Math.max(maxY, pos.y);
  }
  const width = Math.max(360, pad * 2 + (maxX + 1) * scaleX);
  const height = Math.max(220, pad * 2 + (maxY + 1) * scaleY);
  const parts = [];
  for (const edge of edges ?? []) {
    if (edge.kind !== 'tree') continue;
    const a = positions.get(edge.from);
    const b = positions.get(edge.to);
    if (!a || !b) continue;
    const x1 = pad + a.x * scaleX;
    const y1 = pad + a.y * scaleY;
    const x2 = pad + b.x * scaleX;
    const y2 = pad + b.y * scaleY;
    parts.push(`<path class="edge" d="M${x1} ${y1 + 18} L${x2} ${y2 - 18}"/>`);
  }
  for (const [id, pos] of positions) {
    const node = nodes[id];
    if (!node) continue;
    const x = pad + pos.x * scaleX;
    const y = pad + pos.y * scaleY;
    parts.push(`
      <g class="vertex${statusClass(node.status)}" data-id="${esc(id)}" role="button" tabindex="0" aria-label="${labelOf(node)}">
        ${detailOf(node)}
        <circle class="node-outline" cx="${x}" cy="${y}" r="20"/>
        <text class="cell-value" x="${x}" y="${y + 5}" text-anchor="middle">${labelOf(node)}</text>
      </g>`);
  }
  return { svg: parts.join(''), width, height };
}

function renderGraph(nodes, layout, edges) {
  const ids = layout.order ?? Object.keys(nodes).filter(id => nodes[id].kind === 'vertex');
  const n = Math.max(ids.length, 1);
  const radius = Math.max(90, 28 * n);
  const cx = radius + 50;
  const cy = radius + 40;
  const width = cx * 2;
  const height = cy * 2 + 20;
  const positions = new Map();
  ids.forEach((id, index) => {
    const angle = (Math.PI * 2 * index) / n - Math.PI / 2;
    positions.set(id, { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) });
  });
  const parts = [];
  for (const edge of edges ?? []) {
    const a = positions.get(edge.from);
    const b = positions.get(edge.to);
    if (!a || !b) continue;
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    parts.push(`<path class="edge${edge.active ? ' is-active' : ''}" d="M${a.x} ${a.y} L${b.x} ${b.y}" marker-end="${edge.directed === false ? '' : 'url(#arrow)'}"/>`);
    if (edge.label != null && edge.label !== '') {
      parts.push(`<text class="edge-label" x="${midX}" y="${midY - 6}" text-anchor="middle">${esc(edge.label)}</text>`);
    }
  }
  for (const id of ids) {
    const node = nodes[id];
    const pos = positions.get(id);
    if (!node || !pos) continue;
    parts.push(`
      <g class="vertex${statusClass(node.status)}" data-id="${esc(id)}" role="button" tabindex="0" aria-label="${labelOf(node)}">
        ${detailOf(node)}
        <circle class="node-outline" cx="${pos.x}" cy="${pos.y}" r="22"/>
        <text class="cell-value" x="${pos.x}" y="${pos.y + 5}" text-anchor="middle">${labelOf(node)}</text>
      </g>`);
  }
  return { svg: parts.join(''), width, height };
}

function renderHash(nodes, layout) {
  const buckets = layout.buckets ?? [];
  const bucketW = buckets.length > 5 ? 96 : 112;
  const gap = buckets.length > 5 ? 12 : 16;
  const rowH = 36;
  const width = Math.max(420, 48 + buckets.length * (bucketW + gap) + 32);
  let maxItems = 1;
  for (const bucket of buckets) maxItems = Math.max(maxItems, bucket.items?.length ?? 0);
  const height = 110 + maxItems * rowH;
  const parts = [`<text class="diagram-title" x="36" y="28">${esc(layout.title ?? 'Hash table (conceptual)')}</text>`];
  buckets.forEach((bucket, index) => {
    const x = 36 + index * (bucketW + gap);
    parts.push(`<text class="cell-index" x="${x + bucketW / 2}" y="52" text-anchor="middle">${esc(bucket.label ?? `bucket ${index}`)}</text>`);
    parts.push(`<rect class="bucket-frame" x="${x}" y="62" width="${bucketW}" height="${Math.max(44, (bucket.items?.length || 1) * rowH)}" rx="10"/>`);
    (bucket.items ?? []).forEach((itemId, row) => {
      const node = nodes[itemId];
      if (!node) return;
      const y = 70 + row * rowH;
      parts.push(`
        <g class="cell${statusClass(node.status)}" data-id="${esc(itemId)}" role="button" tabindex="0" aria-label="${labelOf(node)}">
          ${detailOf(node)}
          <rect class="node-outline" x="${x + 6}" y="${y}" width="${bucketW - 12}" height="28" rx="6"/>
          <text class="cell-value" x="${x + bucketW / 2}" y="${y + 19}" text-anchor="middle">${labelOf(node)}</text>
        </g>`);
    });
  });
  return { svg: parts.join(''), width, height };
}

function renderHeap(nodes, layout, edges) {
  return renderTree(nodes, { ...layout, root: layout.root ?? layout.order?.[0] }, edges.length
    ? edges
    : (layout.order ?? []).flatMap((id, index) => {
      const left = 2 * index + 1;
      const right = 2 * index + 2;
      const links = [];
      if (layout.order?.[left]) links.push({ from: id, to: layout.order[left], kind: 'tree' });
      if (layout.order?.[right]) links.push({ from: id, to: layout.order[right], kind: 'tree' });
      return links;
    }));
}

function renderCompare(nodes, layout) {
  const panels = layout.panels ?? [];
  let offsetY = 0;
  let width = 360;
  const parts = [];
  for (const panel of panels) {
    const subset = Object.fromEntries((panel.order ?? []).map(id => [id, nodes[id]]).filter(([, n]) => n));
    const drawn = renderArray(subset, { ...panel, title: panel.title });
    parts.push(`<g transform="translate(0 ${offsetY})">${drawn.svg}</g>`);
    offsetY += drawn.height + 12;
    width = Math.max(width, drawn.width);
  }
  return { svg: parts.join(''), width, height: offsetY || 160 };
}

function renderMatrix(nodes, layout) {
  const rows = layout.rows ?? [];
  const cols = layout.cols ?? [];
  const cell = 42;
  const pad = 48;
  const width = pad + cols.length * cell + 40;
  const height = pad + rows.length * cell + 40;
  const parts = [];
  cols.forEach((col, j) => {
    parts.push(`<text class="cell-index" x="${pad + j * cell + cell / 2}" y="${pad - 14}" text-anchor="middle">${esc(col)}</text>`);
  });
  rows.forEach((row, i) => {
    parts.push(`<text class="cell-index" x="${pad - 14}" y="${pad + i * cell + cell / 2 + 4}" text-anchor="end">${esc(row)}</text>`);
    cols.forEach((col, j) => {
      const id = layout.cellId?.(i, j) ?? `m-${i}-${j}`;
      const node = nodes[id];
      if (!node) return;
      const x = pad + j * cell;
      const y = pad + i * cell;
      parts.push(`
        <g class="matrix${statusClass(node.status)}" data-id="${esc(id)}" role="button" tabindex="0" aria-label="${labelOf(node)}">
          <rect class="node-outline" x="${x}" y="${y}" width="${cell - 4}" height="${cell - 4}" rx="6"/>
          <text class="cell-value" x="${x + (cell - 4) / 2}" y="${y + 24}" text-anchor="middle">${labelOf(node)}</text>
        </g>`);
    });
  });
  return { svg: parts.join(''), width, height };
}

export function diagram(frame) {
  const { nodes, edges, layout } = frame;
  const type = layout?.type ?? 'array';
  const drawn = {
    array: () => renderArray(nodes, layout ?? {}),
    linked: () => renderLinked(nodes, layout ?? {}, edges),
    tree: () => renderTree(nodes, layout ?? {}, edges),
    graph: () => renderGraph(nodes, layout ?? {}, edges),
    hash: () => renderHash(nodes, layout ?? {}),
    heap: () => renderHeap(nodes, layout ?? {}, edges),
    compare: () => renderCompare(nodes, layout ?? {}),
    matrix: () => renderMatrix(nodes, layout ?? {}),
  }[type]?.() ?? renderArray(nodes, layout ?? {});

  return `
    <svg class="diagram" viewBox="0 0 ${drawn.width} ${drawn.height}" width="${drawn.width}" height="${drawn.height}" role="img" aria-label="Algorithm diagram">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="currentColor"/>
        </marker>
      </defs>
      ${drawn.svg}
    </svg>`;
}
