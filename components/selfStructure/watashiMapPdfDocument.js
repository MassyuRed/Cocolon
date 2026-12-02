import { buildAnalysisPdfDocument, escapePdfText } from '../../features/analysis/analysisPdfDocument';
import { PREMIUM_UI_ENABLED } from '../../lib/subscriptionUiAvailability';
import { buildSemanticMapLayout, isDirectionalChoiceRelation, readSemanticMapProjection,
  SEMANTIC_SCOPE_LABELS, semanticStructureFigureRefs } from './semanticMapContract';
import { isLegacySemanticDowngrade } from './cumulativeMapContract';
import { buildWatashiMapV2ViewModel } from './watashiMapV2Contract';

const GRAPH_WIDTH = 482;
const MAX_GRAPH_HEIGHT = 612;
const WATASHI_MAP_STYLES = `
  .map-structure { margin: 0 0 24px; }
  .map-structure + .map-structure { border-top: 1px solid #ddd4df; padding-top: 18px; }
  .map-copy, .map-node, .map-edge, .map-pair span, .map-legacy-node { white-space: pre-wrap; }
  .map-scope { margin-bottom: 10px; color: #5e4866; font-size: 13px; }
  .map-graph { position: relative; margin: 8px auto 10px; }
  .map-canvas, .map-lines, .map-node, .map-edge { position: absolute; }
  .map-canvas, .map-lines { top: 0; left: 0; }
  /* Bound the tracks so unbroken text can wrap with break-word in older WebKit. */
  .map-node, .map-edge, .map-pair { overflow-wrap: break-word; }
  .map-node, .map-edge { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; text-align: center; }
  .map-node { padding: 10px; border: 1.4px solid #b3a2bb; border-radius: 14px; background: #f5f0f7;
    color: #302039; font-size: 16px; font-weight: 600; line-height: 23px; }
  .map-node-outside { background: #eef4f5; border-color: #98acb0; }
  .map-edge { padding: 4px 8px; border: 1px solid #d6cadb; border-radius: 9px; background: #fff;
    color: #483650; font-size: 13px; line-height: 18px; }
  .map-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 0.95fr) minmax(0, 1fr);
    align-items: center; text-align: center; gap: 8px; margin: 10px 0; }
  .map-pair span:first-child, .map-pair span:last-child, .map-legacy-node { padding: 8px; border: 1px solid #c0b2c5;
    border-radius: 9px; background: #f5f0f7; font-weight: 600; }
  .map-legacy-connection { text-align: center; margin-top: 8px; }
  .map-connector { font-size: 13px; line-height: 1.5; }
  .map-connector strong { display: block; color: #624570; font-size: 20px; }
  .map-relation { padding: 12px 14px; margin: 8px 0; background: #f5f0f7; border-radius: 9px; }
`;

function linesNeeded(text, charsPerLine) {
  return text.split(/\r?\n/).reduce((total, line) =>
    total + Math.max(1, Math.ceil(Array.from(line).length / charsPerLine)), 0);
}

function boxCss({ x, y, width, height }) {
  return `left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
}

function relationPairs(nodes, edges) {
  const byRef = new Map(nodes.map(node => [node.node_ref, node]));
  const linked = new Set(edges.flatMap(edge => [edge.from_ref, edge.to_ref]));
  const pairs = edges.map(edge => {
    const from = byRef.get(edge.from_ref);
    const to = byRef.get(edge.to_ref);
    const arrow = isDirectionalChoiceRelation(edge, from, to) ? '→' : '―';
    return `<div class="map-pair pdf-block"><span>${escapePdfText(from.title)}</span>
      <div class="map-connector">${escapePdfText(edge.label)}<strong>${arrow}</strong></div>
      <span>${escapePdfText(to.title)}</span></div>`;
  }).join('');
  const isolated = nodes.filter(node => !linked.has(node.node_ref))
    .map(node => `<p class="map-relation pdf-block">${escapePdfText(node.title)}</p>`).join('');
  return pairs + isolated;
}

function renderLegacyRelations(edges) {
  return edges.map(edge => {
    const connector = `<div aria-hidden="true">${edge.ordered ? '↓' : '│'}</div>`;
    const nodes = edge.labels.map(label => `<div class="map-legacy-node">${escapePdfText(label)}</div>`);
    return `<figure class="map-relation pdf-block"><figcaption>${escapePdfText(edge.visible_label)}</figcaption>
      <div class="map-legacy-connection">${nodes.join(connector)}</div></figure>`;
  }).join('');
}

function renderMapFigure(projection, refs) {
  if (!refs.length) return '';
  const nodes = projection.nodes.filter(node => refs.includes(node.node_ref));
  const edges = projection.edges.filter(edge => refs.includes(edge.from_ref) && refs.includes(edge.to_ref));
  const textHeights = Object.fromEntries([
    ...nodes.map(node => [node.node_ref, 23 * linesNeeded(node.title, 8)]),
    ...edges.map(edge => [edge.edge_ref, 18 * linesNeeded(edge.label, 8)]),
  ]);
  const layout = buildSemanticMapLayout({ nodes, edges, accessibility_linear_order:
    projection.accessibility_linear_order.filter(ref => refs.includes(ref)) }, GRAPH_WIDTH, textHeights);
  // A dense graph remains legible as individual connections if sizing it to one page would shrink the labels too far.
  const scale = Math.min(1, MAX_GRAPH_HEIGHT / layout.height);
  if (scale < 0.75) return relationPairs(nodes, edges);
  const paths = layout.edges.map(edge => `<path d="${edge.path} ${edge.arrowPath}"
    fill="none" stroke="#74637b" stroke-width="2"${
      ['SELF_OUTSIDE_GAP', 'CONTEXT_CONTRAST'].includes(edge.relation_kind) ? ' stroke-dasharray="5 5"' : ''}/>`).join('');
  const boxes = layout.nodes.map(node => `<div class="map-node${
    node.perspective === 'OBSERVED_INTERACTION' ? ' map-node-outside' : ''}" style="${boxCss(node.box)}">${escapePdfText(node.title)}</div>`).join('');
  const labels = layout.edges.map(edge => `<div class="map-edge" style="${boxCss(edge.labelBox)}">${escapePdfText(edge.label)}</div>`).join('');
  return `<figure class="map-graph pdf-block" style="width:${layout.width * scale}px;height:${layout.height * scale}px">
    <div class="map-canvas" style="width:${layout.width}px;height:${layout.height}px;transform:scale(${scale});transform-origin:top left">
      <svg class="map-lines" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${layout.width} ${layout.height}"
        width="${layout.width}" height="${layout.height}" aria-hidden="true">${paths}</svg>${boxes}${labels}
    </div></figure>`;
}

export function hasWatashiMapPdfContent(row) {
  const wireKind = row?.content_json?.watashiMap?.wire_kind;
  return wireKind === 'watashi.map.v3' || (wireKind === 'watashi.map.v2'
    && !row.map_plan_scoped && !isLegacySemanticDowngrade(row));
}

export function buildWatashiMapPdfDocument(row, subtitle) {
  if (row?.map_subscription_tier === 'free') return null;
  const tier = row?.map_plan_scoped ? row.map_subscription_tier : null;
  const projection = readSemanticMapProjection(row?.content_json, tier);
  if (!projection) {
    const legacy = !tier ? buildWatashiMapV2ViewModel(row?.content_json) : null;
    if (!legacy || isLegacySemanticDowngrade(row)) return null;
    return buildAnalysisPdfDocument({ title: 'わたしマップ', subtitle, contentStyles: WATASHI_MAP_STYLES,
      contentHtml: `<h2>記録から見えるわたし</h2><p class="map-copy">${escapePdfText(legacy.text)}</p>
        <p class="map-scope">${escapePdfText(legacy.periodLabel)}</p>${renderLegacyRelations(legacy.edges)}` });
  }
  const structures = projection.overview.primary_structures || [];
  const sections = structures.map(structure => {
    const refs = semanticStructureFigureRefs(projection, structure.node_refs, tier);
    return `<section class="map-structure">
      <h2>${escapePdfText(structure.title)}</h2>
      <p class="map-copy">${escapePdfText(structure.description)}</p>
      <p class="map-scope">${SEMANTIC_SCOPE_LABELS[structure.scope]}</p>
      ${renderMapFigure(projection, refs)}
    </section>`;
  }).join('');
  const overview = `${tier ? '' : `<h2>${escapePdfText(projection.overview.title)}</h2>`}
    <p class="map-copy">${escapePdfText(projection.overview.summary)}</p>
    ${tier || structures.length ? '' : renderMapFigure(projection, projection.accessibility_linear_order)}`;
  const structureRelations = PREMIUM_UI_ENABLED && projection.overview.structure_relations?.length
    ? `<section class="map-structure"><h2>選び方のつながり</h2>${projection.overview.structure_relations
      .map(({ kind, first_index, second_index, description }) => `<div class="map-relation pdf-block">
        <p class="map-copy">${escapePdfText(description)}</p>
        <div class="map-pair"><span>${escapePdfText(structures[first_index].title)}</span>
          <div class="map-connector">${kind === 'PRIORITY' ? '優先' : '両立'}</div>
          <span>${escapePdfText(structures[second_index].title)}</span></div></div>`).join('')}</section>`
    : '';
  return buildAnalysisPdfDocument({ title: 'わたしマップ', subtitle, contentStyles: WATASHI_MAP_STYLES,
    contentHtml: (sections || overview) + structureRelations });
}
