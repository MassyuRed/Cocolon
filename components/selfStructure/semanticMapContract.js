const SCHEMA = 'cocolon.analysis.semantic_map.v1';
const NODE_KINDS = ['SELF_POSITION', 'TARGET_MEANING', 'CHOICE_OUTPUT', 'STATE_CONTEXT'];
const RELATION_KINDS = ['SELF_OUTSIDE_GAP', 'CRITERION_EXPRESSION', 'CONTEXT_CONTRAST', 'SHARED_MEANING'];
const SEMANTIC_SCOPE_LABELS = {
  across_records: 'いくつかの場面に共通すること',
  self_report: 'ご自身が気づいたこと',
  in_this_record: 'この場面から見えること',
};
const object = x => !!x && typeof x === 'object' && !Array.isArray(x);
const text = x => typeof x === 'string' && !!x.trim();
const exact = (x, names) => object(x) && Object.keys(x).length === names.length
  && names.every(name => Object.prototype.hasOwnProperty.call(x, name));
const unique = xs => new Set(xs).size === xs.length;
const texts = xs => Array.isArray(xs) && xs.every(text);

function readSemanticMapProjection(content, mapSubscriptionTier = null) {
  const p = object(content?.watashiMap) ? content.watashiMap : content;
  const scoped = ['free', 'plus', 'premium'].includes(mapSubscriptionTier);
  const hasStructureRelations = object(p?.overview)
    && Object.prototype.hasOwnProperty.call(p.overview, 'structure_relations');
  if (!exact(p, ['schema_version', 'wire_kind', 'projection_of', 'artifact_version', 'period_label',
    'overview', 'nodes', 'edges', 'accessibility_linear_order']) || p.schema_version !== SCHEMA
    || p.wire_kind !== 'watashi.map.v3' || p.artifact_version !== 1
    || !/^artifact:[0-9a-f]{32}@1$/.test(p.projection_of) || !text(p.period_label)
    || !(hasStructureRelations && mapSubscriptionTier === 'premium'
      ? exact(p.overview, ['title', 'summary', 'primary_structures', 'structure_relations'])
      : exact(p.overview, ['title', 'summary']) || exact(p.overview, ['title', 'summary', 'primary_structures']))
    || !text(p.overview.title) || !text(p.overview.summary)
    || !Array.isArray(p.nodes) || (!scoped && !p.nodes.length) || p.nodes.length > 24
    || !Array.isArray(p.edges) || p.edges.length > 48) return null;
  if (!p.nodes.every(n => exact(n, ['node_ref', 'node_kind', 'title', 'summary', 'explanation',
    'perspective', 'context', 'unknowns', 'evidence_badge_count']) && /^n[1-9]\d*$/.test(n.node_ref)
    && NODE_KINDS.includes(n.node_kind) && text(n.title) && text(n.summary) && text(n.explanation)
    && ['SELF', 'OBSERVED_INTERACTION'].includes(n.perspective) && texts(n.context) && texts(n.unknowns)
    && Number.isSafeInteger(n.evidence_badge_count) && n.evidence_badge_count >= 1)) return null;
  const refs = p.nodes.map(n => n.node_ref);
  if (!unique(refs) || !texts(p.accessibility_linear_order) || !unique(p.accessibility_linear_order)
    || p.accessibility_linear_order.length !== refs.length
    || !p.accessibility_linear_order.every(ref => refs.includes(ref))) return null;
  if (scoped || 'primary_structures' in p.overview) {
    const structures = p.overview.primary_structures;
    if (!Array.isArray(structures) || (scoped && !structures.length && refs.length) || structures.length > 3 || !structures.every(s =>
      exact(s, ['title', 'description', 'scope', 'node_refs']) && text(s.title) && text(s.description)
      && ['across_records', 'self_report', 'in_this_record'].includes(s.scope)
      && Array.isArray(s.node_refs) && (scoped || s.node_refs.length > 0) && s.node_refs.length <= 4 && unique(s.node_refs)
      && s.node_refs.every(ref => refs.includes(ref))) || !unique(structures.map(s => s.title.trim()))) return null;
  }
  if (!p.edges.every(e => exact(e, ['edge_ref', 'from_ref', 'to_ref', 'relation_kind', 'label', 'explanation'])
    && /^e[1-9]\d*$/.test(e.edge_ref) && refs.includes(e.from_ref) && refs.includes(e.to_ref)
    && e.from_ref !== e.to_ref && RELATION_KINDS.includes(e.relation_kind) && text(e.label) && text(e.explanation))
    || !unique(p.edges.map(e => e.edge_ref))) return null;
  if (hasStructureRelations) {
    const relations = p.overview.structure_relations;
    const structureCount = p.overview.primary_structures.length;
    const knownIndex = index => Number.isInteger(index) && index >= 0 && index < structureCount;
    if (!Array.isArray(relations) || !relations.length || !relations.every(r =>
      exact(r, ['kind', 'first_index', 'second_index', 'description'])
      && ['COEXISTENCE', 'PRIORITY'].includes(r.kind) && text(r.description)
      && knownIndex(r.first_index) && knownIndex(r.second_index) && r.first_index !== r.second_index)) return null;
  }
  if (mapSubscriptionTier === 'free') {
    const figures = p.overview.primary_structures.filter(structure => structure.node_refs.length);
    if (figures.length > 1) return null;
    if (!figures.length && refs.length) return null;
    if (figures.length && (refs.length < 2 || refs.length > 3 || figures[0].node_refs.length !== refs.length
      || !refs.every(ref => p.edges.some(edge => edge.from_ref === ref || edge.to_ref === ref)))) return null;
  }
  return JSON.parse(JSON.stringify(p));
}

function intersects(a, b, margin = 6) {
  return a.x < b.x + b.width + margin && a.x + a.width + margin > b.x
    && a.y < b.y + b.height + margin && a.y + a.height + margin > b.y;
}

function isDirectionalChoiceRelation(edge, from, to) {
  if (edge.relation_kind !== 'CRITERION_EXPRESSION') return false;
  // Older maps also use this kind for observations about the basis of a judgment.
  return from?.perspective === 'SELF' && to?.perspective === 'SELF'
    && ['SELF_POSITION', 'STATE_CONTEXT'].includes(from.node_kind)
    && to.node_kind === 'CHOICE_OUTPUT';
}

function semanticStructureFigureRefs(projection, structure, tier) {
  const { node_refs: nodeRefs } = structure;
  if (!tier) return nodeRefs;
  const linked = new Set(projection.edges.filter(edge => nodeRefs.includes(edge.from_ref) && nodeRefs.includes(edge.to_ref))
    .flatMap(edge => [edge.from_ref, edge.to_ref]));
  const figureRefs = nodeRefs.filter(ref => linked.has(ref));
  if (tier !== 'plus' && tier !== 'premium') return figureRefs;

  // Paid projections can include a verified comparison with an additional
  // choice outside the four primary references. Attach only leaves whose
  // starting choice belongs to this section alone.
  const otherRefs = new Set(projection.overview.primary_structures.filter(section => section !== structure)
    .flatMap(section => section.node_refs));
  const choices = new Set(projection.nodes.filter(node => node.perspective === 'SELF' && node.node_kind === 'CHOICE_OUTPUT')
    .map(node => node.node_ref));
  const continuations = projection.edges.filter(edge => edge.relation_kind === 'CONTEXT_CONTRAST'
    && linked.has(edge.from_ref) && !otherRefs.has(edge.from_ref) && choices.has(edge.from_ref)
    && !nodeRefs.includes(edge.to_ref) && !otherRefs.has(edge.to_ref) && choices.has(edge.to_ref)
    && projection.edges.filter(link => link.from_ref === edge.to_ref || link.to_ref === edge.to_ref).length === 1);
  const leafRefs = new Set(continuations.map(edge => edge.to_ref));
  return [...figureRefs, ...projection.accessibility_linear_order.filter(ref => leafRefs.has(ref))];
}

function arrowPath(points) {
  const [tipX, tipY] = points[points.length - 1];
  for (let i = points.length - 2; i >= 0; i -= 1) {
    const [x, y] = points[i];
    const dx = Math.sign(tipX - x), dy = Math.sign(tipY - y);
    if (!dx && !dy) continue;
    const length = Math.min(8, Math.abs(tipX - x) + Math.abs(tipY - y));
    const baseX = tipX - dx * length, baseY = tipY - dy * length;
    return `M ${baseX + dy * 5} ${baseY - dx * 5} L ${tipX} ${tipY} L ${baseX - dy * 5} ${baseY + dx * 5}`;
  }
  return '';
}

// A static layout keeps the same relationships in the same place after a tap.
function buildSemanticMapLayout(p, availableWidth = 340, textHeights = {},
  { minimumNodeHeight = 112, maximumLabelWidth = 136, compactSingleLabels = false } = {}) {
  // Keep both node touch targets at least 44 points wide when placed side by side.
  const width = Math.max(136, Math.floor(availableWidth));
  const nodeWidth = Math.min(166, (width - 48) / 2);
  const nodeHeight = Math.max(minimumNodeHeight, ...p.nodes.map(node => (textHeights[node.node_ref] || 0) + 26));
  const labelHeight = Math.max(44, ...p.edges.map(edge => (textHeights[edge.edge_ref] || 0) + 10));
  const nodesByRef = new Map(p.nodes.map(node => [node.node_ref, node]));
  const adjacency = new Map(p.nodes.map(n => [n.node_ref, []]));
  p.edges.forEach(e => { adjacency.get(e.from_ref).push(e.to_ref); adjacency.get(e.to_ref).push(e.from_ref); });
  const seen = new Set();
  const layers = [];
  const isolated = [];
  p.accessibility_linear_order.forEach(root => {
    if (seen.has(root)) return;
    if (!adjacency.get(root).length) { isolated.push(root); seen.add(root); return; }
    let frontier = [root]; seen.add(root);
    while (frontier.length) {
      for (let i = 0; i < frontier.length; i += 2) layers.push(frontier.slice(i, i + 2));
      const next = [];
      frontier.forEach(ref => adjacency.get(ref).forEach(neighbor => {
        if (!seen.has(neighbor)) { seen.add(neighbor); next.push(neighbor); }
      }));
      frontier = next;
    }
  });
  for (let i = 0; i < isolated.length; i += 2) layers.push(isolated.slice(i, i + 2));
  let labelsPerGap = 2;
  if (compactSingleLabels) {
    // A chain on paper only needs one slot in each gap.
    const rows = new Map(layers.flatMap((layer, row) => layer.map(ref => [ref, row])));
    const gaps = p.edges.map(edge => {
      const from = rows.get(edge.from_ref), to = rows.get(edge.to_ref);
      return Math.abs(from - to) === 1 ? Math.min(from, to) : -1;
    });
    if (!gaps.includes(-1) && unique(gaps)) labelsPerGap = 1;
  }
  const rowPitch = nodeHeight + labelsPerGap * labelHeight + 28;
  const positions = new Map();
  layers.forEach((layer, row) => layer.forEach((ref, column) => positions.set(ref, {
    x: row === 0 && layer.length === 1 ? (width - nodeWidth) / 2
      : column === 0 ? 12 : width - nodeWidth - 12,
    y: 16 + row * rowPitch, width: nodeWidth, height: nodeHeight, row,
  })));
  const boxes = [...positions.values()];
  const labels = [];
  let height = (layers.length - 1) * rowPitch + nodeHeight + 48;
  const edges = p.edges.map(edge => {
    const from = positions.get(edge.from_ref), to = positions.get(edge.to_ref);
    const candidates = [];
    const minRow = Math.min(from.row, to.row), maxRow = Math.max(from.row, to.row);
    const lower = to.row >= from.row ? to : from;
    const upper = to.row >= from.row ? from : to;
    const targetCenter = lower.x + lower.width / 2;
    const centered = upper.x + upper.width / 2 === width / 2;
    const leftTarget = targetCenter < width / 2;
    const upperRef = upper === from ? edge.from_ref : edge.to_ref;
    // A single item can leave its row on either side. Split branches going
    // left and right so their paths can avoid each other’s labels.
    const split = layers[upper.row].length === 1 && adjacency.get(upperRef).some(ref => {
      const neighbor = positions.get(ref);
      return neighbor.row === lower.row && (neighbor.x + neighbor.width / 2 < width / 2) !== leftTarget;
    });
    const labelWidth = Math.min(maximumLabelWidth, split ? (width - 32) / 2 : width - 32);
    for (let row = minRow; row < Math.max(minRow + 1, maxRow); row += 1) {
      [10, labelHeight + 18].forEach(offset => [targetCenter, width / 2, width * 0.25, width * 0.75].forEach(center => {
        candidates.push({ x: Math.max(8, Math.min(width - labelWidth - 8, center - labelWidth / 2)),
          y: 16 + row * rowPitch + nodeHeight + offset, width: labelWidth, height: labelHeight });
      }));
    }
    const halfGap = (rowPitch - nodeHeight) / 2;
    const middle = maxRow === minRow ? from.y + nodeHeight + halfGap : lower.y - halfGap;
    candidates.sort((a, b) => Math.abs(a.y + labelHeight / 2 - middle) - Math.abs(b.y + labelHeight / 2 - middle));
    let label = candidates.find(c => !boxes.some(b => intersects(c, b)) && !labels.some(b => intersects(c, b)));
    if (!label) {
      label = { x: (width - labelWidth) / 2, y: height, width: labelWidth, height: labelHeight };
      height += labelHeight + 20;
    }
    labels.push(label);
    height = Math.max(height, label.y + label.height + 16);
    const mx = label.x + label.width / 2, my = label.y + label.height / 2;
    const tx = lower.x + lower.width / 2;
    let points;
    if (minRow === maxRow) {
      const sx = from.x + from.width / 2, tx2 = to.x + to.width / 2;
      points = [[sx, from.y + from.height], [sx, my], [mx, my], [tx2, my], [tx2, to.y + to.height]];
    } else {
      const useCenter = centered && !split;
      const left = split ? leftTarget : upper.x < width / 2;
      const track = useCenter ? width / 2 : left ? 6 : width - 6;
      const sx = useCenter ? width / 2 : left ? upper.x : upper.x + upper.width;
      const sy = useCenter ? upper.y + upper.height : upper.y + upper.height / 2;
      points = [[sx, sy], [track, sy], [track, my], [mx, my], [tx, my], [tx, lower.y]];
      if (to === upper) points.reverse();
    }
    const path = `M ${points.map(point => point.join(' ')).join(' L ')}`;
    const directional = isDirectionalChoiceRelation(edge, nodesByRef.get(edge.from_ref), nodesByRef.get(edge.to_ref));
    const ys = points.map(point => point[1]);
    return { ...edge, labelBox: label, path, points, arrowPath: directional ? arrowPath(points) : '',
      pathTop: Math.min(...ys), pathBottom: Math.max(...ys) };
  });
  return { width, height, nodes: p.accessibility_linear_order.map(ref => ({
    ...p.nodes.find(n => n.node_ref === ref), box: positions.get(ref),
  })), edges };
}

module.exports = { SCHEMA, NODE_KINDS, RELATION_KINDS, SEMANTIC_SCOPE_LABELS, readSemanticMapProjection,
  buildSemanticMapLayout, isDirectionalChoiceRelation, semanticStructureFigureRefs };
