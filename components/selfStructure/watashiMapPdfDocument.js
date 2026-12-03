import { buildAnalysisPdfDocument, escapePdfText, renderAnalysisPdfPageHeader } from '../../features/analysis/analysisPdfDocument';
import { PREMIUM_UI_ENABLED } from '../../lib/subscriptionUiAvailability';
import { buildSemanticMapLayout, isDirectionalChoiceRelation, readSemanticMapProjection,
  SEMANTIC_SCOPE_LABELS, semanticStructureFigureRefs } from './semanticMapContract';
import { isLegacySemanticDowngrade } from './cumulativeMapContract';
import { buildWatashiMapV2ViewModel } from './watashiMapV2Contract';

const GRAPH_WIDTH = 482;
const PRINT_NODE_MIN_HEIGHT = 64;
const PRINT_LABEL_WIDTH = 166;
const PAGE_MARGIN_MM = 13;
// A4 CSS pixels less a buffer for line wrapping in the native print engine.
const PAGE_CONTENT_HEIGHT = Math.floor((297 - 2 * PAGE_MARGIN_MM) * 96 / 25.4) - 16;
const MAX_GRAPH_HEIGHT = PAGE_CONTENT_HEIGHT - 96;
const COPY_COLUMNS = 38;
const COPY_LINE_HEIGHT = 28;
const PAGE_NAVIGATION_HEIGHT = 28;
const WATASHI_MAP_STYLES = `
  @page { size: A4; margin: ${PAGE_MARGIN_MM}mm; }
  @media print {
    body { padding: 0; }
    .pdf-header { padding-bottom: 10px; margin-bottom: 16px;
      break-after: avoid; page-break-after: avoid; }
  }
  .map-page + .map-page { page-break-before: always; break-before: page; }
  .map-copy, .map-node, .map-edge, .map-pair span, .map-legacy-node { white-space: pre-wrap; }
  .map-copy { margin-bottom: 8px; }
  .map-scope { margin-bottom: 6px; color: #5e4866; font-size: 13px;
    break-after: avoid; page-break-after: avoid; }
  .map-page-navigation { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center;
    margin-bottom: 8px; color: #5e4866; font-size: 13px; line-height: 20px;
    break-inside: avoid; page-break-inside: avoid; break-after: avoid; page-break-after: avoid; }
  .map-page-navigation a { color: #5e4866; text-decoration: underline; }
  .map-page-previous { grid-area: 1 / 1; justify-self: start; }
  .map-page-position { grid-area: 1 / 2; }
  .map-page-next { grid-area: 1 / 3; justify-self: end; }
  .map-graph { position: relative; margin: 6px auto 8px; }
  .map-lines, .map-node, .map-edge { position: absolute; }
  .map-lines { top: 0; left: 0; }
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
  .map-connector strong { margin-left: 4px; color: #624570; font-size: 16px; }
  .map-relation { padding: 12px 14px; margin: 8px 0; background: #f5f0f7; border-radius: 9px; }
  .map-continuation-copy { white-space: pre-wrap; overflow-wrap: break-word; padding: 0 12px; margin: 0 0 12px; }
`;

function linesNeeded(text, charsPerLine) {
  return text.split(/\r\n?|\n/).reduce((total, line) =>
    total + Math.max(1, Math.ceil(Array.from(line).length / charsPerLine)), 0);
}

function takePageText(text, maxLines) {
  const sentences = text.match(/[^。！？\r\n]+[。！？]*[」』】]?|[。！？]+|\r\n|[\r\n]/gu) || [];
  let fitting = '';
  for (const sentence of sentences) {
    if (linesNeeded(fitting + sentence, COPY_COLUMNS) > maxLines) break;
    fitting += sentence;
  }
  // A single unpunctuated passage may itself exceed a full page.
  return fitting || Array.from(text).slice(0, maxLines * COPY_COLUMNS).join('');
}

function paginateSection({ title, scope = '', description = '', blocks = [] }, documentHeaderHeight, navigationHeight = 0) {
  const pages = [];
  let content = [], remaining;
  const pageTitle = () => pages.length
    ? `${title || '記録から見えるわたし'}（続き）` : title;
  const startPage = () => {
    const heading = pageTitle();
    const headingHeight = heading ? 31 * linesNeeded(heading, 28) + 8 : 0;
    const scopeHeight = scope ? 23 * linesNeeded(scope, 46) + 6 : 0;
    remaining = PAGE_CONTENT_HEIGHT - headingHeight - scopeHeight - navigationHeight
      - (pages.length ? 0 : documentHeaderHeight);
  };
  const finishPage = () => {
    if (!content.length) return;
    pages.push({ heading: pageTitle(), contentHtml: content.join('') });
    content = [];
    startPage();
  };
  const append = ({ html, height, parts }) => {
    // A large figure must not make a short reading sit alone above most of a blank page.
    if (height > remaining && parts && remaining >= PAGE_CONTENT_HEIGHT * 0.45) {
      parts.forEach(append);
      return;
    }
    if (height > remaining) finishPage();
    if (height > remaining && parts) {
      parts.forEach(append);
      return;
    }
    content.push(html);
    remaining -= height;
  };
  startPage();
  let text = description;
  while (text) {
    const maxLines = Math.max(1, Math.floor((remaining - 8) / COPY_LINE_HEIGHT));
    const chunk = takePageText(text, maxLines);
    append({ html: `<p class="map-copy">${escapePdfText(chunk)}</p>`,
      height: COPY_LINE_HEIGHT * linesNeeded(chunk, COPY_COLUMNS) + 8 });
    text = text.slice(chunk.length);
    if (text) finishPage();
  }
  blocks.forEach(append);
  finishPage();
  return pages;
}

function composeSection(section, sectionNumber, documentHeaderHeight) {
  let pages = paginateSection(section, documentHeaderHeight);
  if (pages.length > 1) {
    // Reserve space only when the structure actually continues onto another page.
    pages = paginateSection(section, documentHeaderHeight, PAGE_NAVIGATION_HEIGHT);
  }
  const pageId = number => `map-section-${sectionNumber}-page-${number}`;
  return pages.map(({ heading, contentHtml }, index) => {
    const number = index + 1;
    const labels = `${heading ? `<h2>${escapePdfText(heading)}</h2>` : ''}
      ${section.scope ? `<p class="map-scope">${escapePdfText(section.scope)}</p>` : ''}`;
    const header = !index && documentHeaderHeight ? labels : renderAnalysisPdfPageHeader(labels);
    if (pages.length === 1) return `<section class="map-page">${header}${contentHtml}</section>`;

    const previous = number > 1
      ? `<a class="map-page-previous" href="#${pageId(number - 1)}">前のページ（${number - 1}）</a>` : '';
    const next = number < pages.length
      ? `<a class="map-page-next" href="#${pageId(number + 1)}">次のページ（${number + 1}）</a>` : '';
    const navigation = `<nav class="map-page-navigation" aria-label="この構造のページ">${previous}
      <span class="map-page-position">この構造の ${number} / ${pages.length} ページ</span>${next}</nav>`;
    return `<section class="map-page" id="${pageId(number)}">${header}${navigation}${contentHtml}</section>`;
  }).join('');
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
    const height = 18 + Math.max(18 + COPY_LINE_HEIGHT * linesNeeded(from.title, 13),
      18 + COPY_LINE_HEIGHT * linesNeeded(to.title, 13), 21 * linesNeeded(edge.label + arrow, 14));
    return { height, html: `<div class="map-pair pdf-block"><span>${escapePdfText(from.title)}</span>
      <div class="map-connector">${escapePdfText(edge.label)}<strong>${arrow}</strong></div>
      <span>${escapePdfText(to.title)}</span></div>` };
  });
  const isolated = nodes.filter(node => !linked.has(node.node_ref))
    .map(node => ({ height: 40 + COPY_LINE_HEIGHT * linesNeeded(node.title, COPY_COLUMNS),
      html: `<p class="map-relation pdf-block">${escapePdfText(node.title)}</p>` }));
  return [...pairs, ...isolated];
}

function savedContinuationBlocks(projection, structure, continuations) {
  return continuations.flatMap(branch => {
    const refs = structure.node_refs;
    const from = projection.nodes.find(node => node.node_ref === branch.from_ref);
    if (!from || !refs.includes(branch.from_ref) || refs.includes(branch.to_ref)
        || branch.axis_node_refs.length !== refs.length || !refs.every(ref => branch.axis_node_refs.includes(ref))) {
      return [];
    }
    const to = { node_ref: branch.to_ref, title: branch.title };
    const [pair] = relationPairs([from, to], [{
      from_ref: branch.from_ref, to_ref: branch.to_ref, relation_kind: 'CONTEXT_CONTRAST', label: branch.label,
    }]);
    return [{
      height: pair.height + 20 + COPY_LINE_HEIGHT * linesNeeded(branch.description, COPY_COLUMNS - 2),
      html: `<div class="pdf-block">${pair.html}
        <p class="map-continuation-copy">${escapePdfText(branch.description)}</p></div>`,
    }];
  });
}

function outsideFigureBlocks(projection, figures) {
  const remainingRefs = new Set(projection.accessibility_linear_order.filter(ref =>
    !figures.some(refs => refs.includes(ref))));
  const remainingEdges = projection.edges.filter(edge => !figures.some(refs =>
    refs.includes(edge.from_ref) && refs.includes(edge.to_ref)));
  for (const edge of remainingEdges) {
    remainingRefs.add(edge.from_ref);
    remainingRefs.add(edge.to_ref);
  }
  const nodesByRef = new Map(projection.nodes.map(node => [node.node_ref, node]));
  const nodes = projection.accessibility_linear_order.filter(ref => remainingRefs.has(ref))
    .map(ref => nodesByRef.get(ref));
  return relationPairs(nodes, remainingEdges);
}

function renderLegacyRelations(edges) {
  return edges.map(edge => {
    const connector = `<div aria-hidden="true">${edge.ordered ? '↓' : '│'}</div>`;
    const nodes = edge.labels.map(label => `<div class="map-legacy-node">${escapePdfText(label)}</div>`);
    const height = 20 + COPY_LINE_HEIGHT * linesNeeded(edge.visible_label, COPY_COLUMNS)
      + edge.labels.reduce((total, label) => total + 18 + COPY_LINE_HEIGHT * linesNeeded(label, 35), 0)
      + COPY_LINE_HEIGHT * (edge.labels.length - 1);
    return { height, html: `<figure class="map-relation pdf-block"><figcaption>${escapePdfText(edge.visible_label)}</figcaption>
      <div class="map-legacy-connection">${nodes.join(connector)}</div></figure>` };
  });
}

function renderMapLayout(layout) {
  const paths = layout.edges.map(edge => `<path d="${edge.path} ${edge.arrowPath}"
    fill="none" stroke="#74637b" stroke-width="2"${
      ['SELF_OUTSIDE_GAP', 'CONTEXT_CONTRAST'].includes(edge.relation_kind) ? ' stroke-dasharray="5 5"' : ''}/>`).join('');
  const boxes = layout.nodes.map(node => `<div class="map-node${
    node.perspective === 'OBSERVED_INTERACTION' ? ' map-node-outside' : ''}" style="${boxCss(node.box)}">${escapePdfText(node.title)}</div>`).join('');
  const labels = layout.edges.map(edge => `<div class="map-edge" style="${boxCss(edge.labelBox)}">${escapePdfText(edge.label)}</div>`).join('');
  return `<figure class="map-graph pdf-block" style="width:${layout.width}px;height:${layout.height}px">
    <svg class="map-lines" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${layout.width} ${layout.height}"
      width="${layout.width}" height="${layout.height}" aria-hidden="true">${paths}</svg>${boxes}${labels}
  </figure>`;
}

function connectedFigureRefs(order, edges) {
  const neighbors = new Map(order.map(ref => [ref, []]));
  for (const edge of edges) {
    neighbors.get(edge.from_ref).push(edge.to_ref);
    neighbors.get(edge.to_ref).push(edge.from_ref);
  }
  const unseen = new Set(order);
  const groups = [];
  const isolated = new Set();
  for (const ref of order) {
    if (!unseen.delete(ref)) continue;
    if (!neighbors.get(ref).length) {
      isolated.add(ref);
      continue;
    }
    const group = [ref];
    for (const member of group) {
      for (const neighbor of neighbors.get(member)) {
        if (unseen.delete(neighbor)) group.push(neighbor);
      }
    }
    groups.push(new Set(group));
  }
  return { groups, isolated };
}

function canPrintFigure(layout) {
  if (layout.height > MAX_GRAPH_HEIGHT) return false;
  // Lines are drawn behind the labels. A line through another label can
  // make two distinct relations read as one, so print their pairs instead.
  return !layout.edges.some(edge => layout.edges.some(other => {
    if (other === edge) return false;
    const { x, y, width, height } = other.labelBox;
    return edge.points.some(([endX, endY], index) => {
      if (index === 0) return false;
      const [startX, startY] = edge.points[index - 1];
      return Math.max(startX, endX) > x && Math.min(startX, endX) < x + width &&
        Math.max(startY, endY) > y && Math.min(startY, endY) < y + height;
    });
  }));
}

function mapFigureBlocks(projection, refs) {
  if (!refs.length) return [];
  const order = projection.accessibility_linear_order.filter(ref => refs.includes(ref));
  const nodes = projection.nodes.filter(node => refs.includes(node.node_ref));
  const edges = projection.edges.filter(edge => refs.includes(edge.from_ref) && refs.includes(edge.to_ref));
  const textHeights = Object.fromEntries([
    ...nodes.map(node => [node.node_ref, 23 * linesNeeded(node.title, 8)]),
    ...edges.map(edge => [edge.edge_ref, 18 * linesNeeded(edge.label, 10)]),
  ]);
  const layoutFor = (figureNodes, figureEdges, figureOrder) =>
    buildSemanticMapLayout({ nodes: figureNodes, edges: figureEdges, accessibility_linear_order: figureOrder },
      GRAPH_WIDTH, textHeights, {
        minimumNodeHeight: PRINT_NODE_MIN_HEIGHT, maximumLabelWidth: PRINT_LABEL_WIDTH, compactSingleLabels: true,
      });
  const whole = layoutFor(nodes, edges, order);
  const graphBlock = (layout, figureNodes, figureEdges) => ({ height: layout.height + 14, html: renderMapLayout(layout),
    parts: relationPairs(figureNodes, figureEdges) });
  if (canPrintFigure(whole)) return [graphBlock(whole, nodes, edges)];

  const { groups, isolated } = connectedFigureRefs(order, edges);
  if (groups.length === 1 && !isolated.size) return relationPairs(nodes, edges);
  const diagrams = groups.flatMap(group => {
    const figureNodes = nodes.filter(node => group.has(node.node_ref));
    const figureEdges = edges.filter(edge => group.has(edge.from_ref));
    const layout = layoutFor(figureNodes, figureEdges, order.filter(ref => group.has(ref)));
    return canPrintFigure(layout) ? [graphBlock(layout, figureNodes, figureEdges)]
      : relationPairs(figureNodes, figureEdges);
  });
  return [...diagrams, ...relationPairs(nodes.filter(node => isolated.has(node.node_ref)), [])];
}

export function hasWatashiMapPdfContent(row) {
  const wireKind = row?.content_json?.watashiMap?.wire_kind;
  return wireKind === 'watashi.map.v3' || (wireKind === 'watashi.map.v2'
    && !row.map_plan_scoped && !isLegacySemanticDowngrade(row));
}

export function buildWatashiMapPdfDocument(row, subtitle, continuations = []) {
  if (row?.map_subscription_tier === 'free') return null;
  const tier = row?.map_plan_scoped ? row.map_subscription_tier : null;
  const projection = readSemanticMapProjection(row?.content_json, tier);
  let sections;
  if (!projection) {
    const legacy = !tier ? buildWatashiMapV2ViewModel(row?.content_json) : null;
    if (!legacy || isLegacySemanticDowngrade(row)) return null;
    sections = [{ title: '記録から見えるわたし', description: legacy.text, scope: legacy.periodLabel,
      blocks: renderLegacyRelations(legacy.edges) }];
  } else {
    const structures = projection.overview.primary_structures || [];
    const figures = structures.map(structure => semanticStructureFigureRefs(projection, structure, tier));
    sections = structures.map((structure, index) => ({
      title: structure.title, description: structure.description, scope: SEMANTIC_SCOPE_LABELS[structure.scope],
      blocks: [
        ...mapFigureBlocks(projection, figures[index]),
        ...(tier === 'plus' || tier === 'premium' ? savedContinuationBlocks(projection, structure, continuations) : []),
      ],
    }));
    if (!sections.length) {
      sections.push({ title: tier ? '' : projection.overview.title, description: projection.overview.summary,
        blocks: tier ? [] : mapFigureBlocks(projection, projection.accessibility_linear_order) });
    }
    if (PREMIUM_UI_ENABLED && projection.overview.structure_relations?.length) {
      const blocks = projection.overview.structure_relations.map(({ kind, first_index, second_index, description }) => {
        const first = structures[first_index].title, second = structures[second_index].title;
        const height = 68 + COPY_LINE_HEIGHT * (linesNeeded(description, COPY_COLUMNS - 2)
          + Math.max(linesNeeded(first, 12), linesNeeded(second, 12)));
        return { height, html: `<div class="map-relation pdf-block">
          <p class="map-copy">${escapePdfText(description)}</p>
          <div class="map-pair"><span>${escapePdfText(first)}</span>
            <div class="map-connector">${kind === 'PRIORITY' ? '優先' : '両立'}</div>
            <span>${escapePdfText(second)}</span></div></div>` };
      });
      sections.push({ title: '選び方のつながり', blocks });
    }
    if (structures.length) {
      const blocks = outsideFigureBlocks(projection, figures);
      if (blocks.length) sections.push({ title: 'ほかの項目・関係', blocks });
    }
  }
  const headerHeight = 98 + (subtitle ? 6 + 26 * linesNeeded(subtitle, 42) : 0);
  return buildAnalysisPdfDocument({ title: 'わたしマップ', subtitle, contentStyles: WATASHI_MAP_STYLES,
    contentHtml: sections.map((section, i) => composeSection(section, i + 1, i === 0 ? headerHeight : 0)).join('') });
}
