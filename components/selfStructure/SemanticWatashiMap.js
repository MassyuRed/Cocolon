import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { readSemanticMapProjection, SEMANTIC_SCOPE_LABELS, semanticStructureFigureRefs } from './semanticMapContract';
import SemanticMapBranches from './SemanticMapBranches';
import SemanticMapDiagram, { relationEndpoints } from './SemanticMapDiagram';
import SemanticMapFullScreen from './SemanticMapFullScreen';
import SemanticMapContinuation from './SemanticMapContinuation';
import { MODAL_ORIENTATIONS } from '../../ui/uiTokens';

function isScopedDetailText(value, title) {
  const text = value?.trim();
  if (!text) return false;
  const datedRecord = /^(?:(?:\d{4}年)?\d{1,2}月\d{1,2}日(?: \d{1,2}:\d{2})?の記録(?:[：:]|$)|記録\d+[（(])/;
  const recordField = /^(?:考えたこと・感じたこと|出来事・行動)(?:[：:]|$)/;
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  return (lines.length === 1 || !lines.includes(title?.trim()))
    && lines.every(line => !datedRecord.test(line) && !recordField.test(line) && !/^[-*•・]\s/.test(line));
}

function choicePair(projection, refs) {
  if (refs.length !== 2) return null;
  const nodes = refs.map(ref => projection.nodes.find(node => node.node_ref === ref));
  const label = nodes[0]?.context?.[0];
  if (!['役割の捉え方', '行動の目的', '選んだ理由'].includes(label)
    || !nodes.every(node => node?.perspective === 'SELF' && node.node_kind === 'CHOICE_OUTPUT'
      && node.context.length === 2 && node.context[0] === label && node.explanation.includes(node.context[1]))) return null;
  const edges = projection.edges.filter(edge => refs.includes(edge.from_ref) && refs.includes(edge.to_ref));
  return edges.length === 1 ? { nodes, edge: edges[0], label } : null;
}

function ChoiceFlow({ pair, styles, choose }) {
  return <View testID="semantic-choice-flow" style={styles.structureDiagram}>
    <TouchableOpacity accessibilityRole="button" testID={`semantic-edge-${pair.edge.edge_ref}`}
      onPress={() => choose('edge', pair.edge.edge_ref)} style={styles.structureNode}>
      <Text style={styles.structureNodeTitle}>{pair.edge.label}</Text>
    </TouchableOpacity>
    <View style={styles.stem} />
    <View style={styles.fork} />
    <View style={styles.paths}>{pair.nodes.map((node, i) =>
      <TouchableOpacity key={node.node_ref} accessibilityRole="button" style={styles.path}
        testID={`semantic-node-${node.node_ref}`} onPress={() => choose('node', node.node_ref)}
        accessibilityLabel={`場面${i + 1}。${pair.label}。${node.context[1]}。取った行動。${node.title}`}>
        <View style={styles.stem} />
        <View style={styles.structureNode}>
          <Text style={styles.eyebrow}>{pair.label}</Text>
          <Text style={styles.body}>{node.context[1]}</Text>
        </View>
        <Text style={styles.structureNodeTitle}>↓</Text>
        <View style={styles.structureNode}>
          <Text style={styles.eyebrow}>取った行動</Text>
          <Text style={styles.structureNodeTitle}>{node.title}</Text>
        </View>
      </TouchableOpacity>)}</View>
  </View>;
}

function StructureRelations({ structures, relations, styles }) {
  if (!relations?.length) return null;
  return <View testID="semantic-structure-relations" style={[styles.structure, styles.structureDivider]}>
    <Text accessibilityRole="header" style={styles.sectionTitle}>選び方のつながり</Text>
    {relations.map(({ kind, first_index, second_index, description }, index) => {
      const first = structures[first_index].title;
      const second = structures[second_index].title;
      const priority = kind === 'PRIORITY';
      const label = priority ? '優先' : '両立';
      return <View key={`${kind}:${first_index}:${second_index}:${index}`} style={styles.structureRelation}>
        <Text style={styles.body}>{description}</Text>
        <View style={styles.structureDiagram} accessible accessibilityLabel={priority
          ? `${first}を${second}より優先した関係` : `${first}と${second}が両立した関係`}>
          <View style={styles.structureNode}>
            {priority ? <Text style={styles.eyebrow}>優先したこと</Text> : null}
            <Text style={styles.structureNodeTitle}>{first}</Text>
          </View>
          <View style={styles.structureLink}><Text style={styles.actionLabel}>{label}</Text></View>
          <View style={styles.structureNode}><Text style={styles.structureNodeTitle}>{second}</Text></View>
        </View>
      </View>;
    })}
  </View>;
}

const INLINE_NODE_LIMIT = 4;
const INLINE_RELATION_LIMIT = 4;

export default function SemanticWatashiMap({ contentJson, mapSubscriptionTier = null, colors, isDark = false, sectionFrame,
  onExploreIf, onCorrectMap, continuation }) {
  const projection = useMemo(() => readSemanticMapProjection(contentJson, mapSubscriptionTier), [contentJson, mapSubscriptionTier]);
  const { width, height, fontScale } = useWindowDimensions();
  const [diagramDisclosure, setDiagramDisclosure] = useState(null);
  const [largeFigures, setLargeFigures] = useState(null);
  const [fullScreenScope, setFullScreenScope] = useState(null);
  const [selection, setSelection] = useState(null);
  const [linear, setLinear] = useState(false);
  const pendingAction = useRef(null);
  const currentProjection = useRef(projection?.projection_of);
  const ifCallback = useRef(onExploreIf), correctionCallback = useRef(onCorrectMap);
  const mounted = useRef(true);
  currentProjection.current = projection?.projection_of;
  ifCallback.current = onExploreIf;
  correctionCallback.current = onCorrectMap;
  const styles = useMemo(() => makeStyles(colors, isDark, sectionFrame), [colors, isDark, sectionFrame]);
  useEffect(() => {
    pendingAction.current = null;
    setSelection(null);
    setDiagramDisclosure(null);
    setFullScreenScope(null);
    setLinear(false);
  }, [projection?.projection_of, mapSubscriptionTier]);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; pendingAction.current = null; };
  }, []);
  if (!projection) return null;
  const compact = mapSubscriptionTier === 'free';
  const inlineDiagrams = mapSubscriptionTier === 'plus';
  const structures = projection.overview.primary_structures || [];
  const hasStructures = structures.length > 0;
  if (mapSubscriptionTier && !hasStructures) {
    return <View testID="watashi-map-v3" style={styles.root}>
      <Text style={styles.body}>{projection.overview.summary}</Text>
    </View>;
  }
  const diagramScope = `${projection.projection_of}:${mapSubscriptionTier ?? ''}`;
  const layoutScope = `${diagramScope}:${width}:${height}:${fontScale}`;
  const measuredLarge = largeFigures?.scope === layoutScope ? largeFigures.indices : [];
  const diagramOverrides = diagramDisclosure?.scope === diagramScope ? diagramDisclosure.overrides : null;
  const figures = structures.map(structure => semanticStructureFigureRefs(projection, structure, mapSubscriptionTier));
  const large = figures.map((refs, index) => !compact && (measuredLarge.includes(index)
    || refs.length > INLINE_NODE_LIMIT
    || projection.edges.filter(edge => refs.includes(edge.from_ref) && refs.includes(edge.to_ref)).length > INLINE_RELATION_LIMIT));
  const recordLayout = (index, { width: diagramWidth, height: diagramHeight, availableWidth }) => {
    if (diagramWidth <= availableWidth && diagramHeight <= height) return;
    setLargeFigures(previous => {
      const indices = previous?.scope === layoutScope ? previous.indices : [];
      return indices.includes(index) ? previous : { scope: layoutScope, indices: [...indices, index] };
    });
  };
  const listedNodeRefs = projection.accessibility_linear_order.filter(ref =>
    !figures.some(refs => refs.includes(ref)));
  const listedEdges = projection.edges.filter(edge => !figures.some(refs =>
    refs.includes(edge.from_ref) && refs.includes(edge.to_ref)));
  const hasFullGraph = !compact && (projection.nodes.length > INLINE_NODE_LIMIT
    || projection.edges.length > INLINE_RELATION_LIMIT || large.some(Boolean) || listedNodeRefs.length > 0 || listedEdges.length > 0);
  const fullScreenVisible = !compact && fullScreenScope === diagramScope;
  const hasListedItems = !mapSubscriptionTier && (listedNodeRefs.length > 0 || listedEdges.length > 0);
  const listLabel = hasStructures ? 'ほかの項目・関係を読む' : '項目を一覧で読む';
  const chosen = selection?.scope === diagramScope
    ? (selection.kind === 'overview' ? projection.overview
      : selection.kind === 'node' ? projection.nodes.find(n => n.node_ref === selection.ref)
      : projection.edges.find(e => e.edge_ref === selection.ref)) : null;
  const selectedStructure = chosen && mapSubscriptionTier
    && structures.find(structure => structure.title === selection.structureTitle);
  let detail = chosen?.explanation;
  if (selection?.kind === 'overview') detail = chosen?.summary;
  else if (selectedStructure) {
    // Older saved nodes and edges can carry copied record sections in this field.
    if (!isScopedDetailText(detail, chosen?.title) || detail === chosen?.title || detail === chosen?.label) {
      detail = selectedStructure.description;
    }
  }
  const detailSummary = selection?.kind === 'node' && chosen
    && (!mapSubscriptionTier || (detail === chosen.explanation && isScopedDetailText(chosen.summary)))
    && chosen.summary.trim() !== chosen.title.trim() && !detail?.includes(chosen.summary.trim())
    ? chosen.summary : null;
  const choose = (kind, ref, structureTitle = null) => {
    pendingAction.current = null;
    setSelection({ scope: diagramScope, kind, ref, structureTitle });
  };
  const nodeName = ref => projection.nodes.find(n => n.node_ref === ref)?.title || '';
  const dismissDetail = () => { pendingAction.current = null; setSelection(null); };
  const toggleStructure = (title, expanded) => {
    dismissDetail();
    setDiagramDisclosure(previous => ({ scope: diagramScope, overrides: {
      ...(mapSubscriptionTier && previous?.scope === diagramScope ? previous.overrides : {}),
      [title]: !expanded,
    } }));
  };
  const detailDismissed = () => {
    const pending = pendingAction.current;
    pendingAction.current = null;
    if (mounted.current && pending && pending.projectionOf === currentProjection.current) {
      if (pending.action === 'if') ifCallback.current?.(pending.targetRef);
      else if (pending.action === 'correction') correctionCallback.current?.(pending.kind, pending.targetRef);
    }
  };
  const openParentAction = (action, kind, ref) => {
    pendingAction.current = Platform?.OS === 'ios'
      ? { projectionOf: projection.projection_of, action, kind, targetRef: ref } : null;
    setSelection(null);
    if (Platform?.OS !== 'ios') {
      if (action === 'if') ifCallback.current?.(ref);
      else correctionCallback.current?.(kind, ref);
    }
  };
  return <View testID="watashi-map-v3" style={styles.root}>
    {structures.map((structure, index) => {
      const expanded = diagramOverrides && Object.prototype.hasOwnProperty.call(diagramOverrides, structure.title)
        ? diagramOverrides[structure.title] : Boolean(mapSubscriptionTier);
      const figure = figures[index];
      const branchView = large[index];
      const diagramAction = branchView
        ? (expanded ? '項目ごとの関係を閉じる' : '項目ごとの関係を見る')
        : (expanded ? '図を閉じる' : '関係する部分を図で見る');
      const chooseInSection = (kind, ref) => {
        const relation = kind === 'edge' ? projection.edges.find(edge => edge.edge_ref === ref) : null;
        const detailRefs = relation ? [relation.from_ref, relation.to_ref] : [ref];
        const sectionIndex = detailRefs.every(item => figure.includes(item)) ? index
          : figures.findIndex(refs => detailRefs.every(item => refs.includes(item)));
        choose(kind, ref, structures[sectionIndex]?.title ?? structure.title);
      };
      let figureView = null;
      if ((inlineDiagrams || expanded) && figure.length) {
        const pair = mapSubscriptionTier === 'premium' && !branchView && choicePair(projection, figure);
        figureView = pair ? <ChoiceFlow pair={pair} styles={styles} choose={chooseInSection} /> : branchView
          ? <SemanticMapBranches key={diagramScope} projection={projection} nodeRefs={figure}
            styles={styles} choose={chooseInSection} />
          : <SemanticMapDiagram key={layoutScope} projection={projection} nodeRefs={figure}
            styles={styles} colors={colors} compact={compact} choose={compact ? onCorrectMap : chooseInSection}
            onLayoutSize={compact ? undefined : size => recordLayout(index, size)} />;
      }
      return <View key={structure.title} style={[styles.structure, index > 0 && styles.structureDivider]}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>{structure.title}</Text>
        <Text style={styles.body}>{structure.description}</Text>
        {!compact ? <Text style={styles.eyebrow}>{SEMANTIC_SCOPE_LABELS[structure.scope]}</Text> : null}
        {!inlineDiagrams && figure.length ? <TouchableOpacity testID={`semantic-structure-toggle-${index}`} accessibilityRole="button"
          accessibilityLabel={`${diagramAction}。${structure.title}`}
          accessibilityState={{ expanded }} style={styles.structureButton}
          onPress={() => toggleStructure(structure.title, expanded)}>
          <Text style={styles.actionLabel}>{diagramAction}</Text>
        </TouchableOpacity> : null}
        {figureView}
      </View>;
    })}
    {hasFullGraph ? <TouchableOpacity testID="semantic-full-map-open" accessibilityRole="button"
      style={styles.secondaryAction} onPress={() => { dismissDetail(); setFullScreenScope(diagramScope); }}>
      <Text style={styles.actionLabel}>全体の図を開く</Text>
    </TouchableOpacity> : null}
    {fullScreenVisible ? <SemanticMapFullScreen visible projection={projection} colors={colors} isDark={isDark}
      diagramStyles={styles} onClose={() => setFullScreenScope(null)} /> : null}
    {continuation && (mapSubscriptionTier === 'plus' || mapSubscriptionTier === 'premium')
      ? <SemanticMapContinuation key={continuation.key} projection={projection} styles={styles}
          readPage={continuation.readPage} onAccessDenied={continuation.onAccessDenied} /> : null}
    {mapSubscriptionTier === 'premium' ? <StructureRelations structures={structures} relations={projection.overview.structure_relations} styles={styles} /> : null}
    {mapSubscriptionTier && onCorrectMap ? <TouchableOpacity testID="semantic-overview-correction" accessibilityRole="button"
      style={styles.secondaryAction} onPress={() => onCorrectMap('overview', 'overview')}>
      <Text style={styles.actionLabel}>読み取りを訂正する</Text>
    </TouchableOpacity> : null}
    {!mapSubscriptionTier ? <View style={hasStructures ? null : styles.intro}>
      {!hasStructures ? <>
        <Text style={styles.eyebrow}>記録をつないで見えること</Text>
        <Text style={styles.title} accessibilityRole="header">{projection.overview.title}</Text>
        <Text style={styles.overview} numberOfLines={3}>{projection.overview.summary}</Text>
      </> : null}
      <TouchableOpacity testID="semantic-overview-open" accessibilityRole="button"
        style={styles.secondaryAction} onPress={() => choose('overview', 'overview')}>
        <Text style={styles.actionLabel}>全体の読みを開く</Text>
      </TouchableOpacity>
    </View> : null}
    {hasListedItems ? <TouchableOpacity testID="semantic-items-toggle" accessibilityRole="button" accessibilityState={{ expanded: linear }}
      style={styles.secondaryAction} onPress={() => setLinear(!linear)}>
      <Text style={styles.actionLabel}>{linear ? '一覧を閉じる' : listLabel}</Text>
    </TouchableOpacity> : null}
    {hasListedItems && linear ? <View style={styles.linear}>
      {listedNodeRefs.map(ref => {
        const node = projection.nodes.find(n => n.node_ref === ref);
        return <TouchableOpacity key={ref} testID={`semantic-node-${ref}`} accessibilityRole="button"
          style={styles.linearItem} onPress={() => choose('node', ref)}>
          <Text style={styles.sectionTitle}>{node.title}</Text><Text style={styles.body}>{node.summary}</Text>
        </TouchableOpacity>;
      })}
      {listedEdges.map(edge => <TouchableOpacity key={edge.edge_ref} testID={`semantic-edge-${edge.edge_ref}`} accessibilityRole="button"
        style={styles.linearItem} onPress={() => choose('edge', edge.edge_ref)}>
        <Text style={styles.sectionTitle}>{edge.label}</Text>
        <Text style={styles.body}>{relationEndpoints(edge, projection.nodes, ' ／ ')}</Text>
      </TouchableOpacity>)}
    </View> : null}
    <Modal visible={!!chosen} transparent animationType="fade" onRequestClose={dismissDetail} onDismiss={detailDismissed}
      supportedOrientations={MODAL_ORIENTATIONS}>
      <SafeAreaProvider><SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.overlay}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.dialogHeader}>
            <Text style={[styles.sectionTitle, { flex: 1 }]} accessibilityRole="header">{selection?.kind === 'edge' ? chosen?.label : chosen?.title}</Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="詳しい説明を閉じる"
              onPress={dismissDetail} style={styles.close}><Text style={styles.closeText}>閉じる</Text></TouchableOpacity>
          </View>
          <ScrollView key={`${projection.projection_of}:${selection?.kind}:${selection?.ref}`} contentContainerStyle={styles.detailBody}>
            {selection?.kind === 'edge' && chosen ? <Text style={styles.context}>{relationEndpoints(chosen, projection.nodes, ' ／ ')}</Text> : null}
            {detailSummary ? <Text style={styles.summary}>{detailSummary}</Text> : null}
            <Text style={styles.body}>{detail}</Text>
            {selection?.kind === 'overview' && !hasStructures ? <View style={styles.relatedNodes}>
              <Text style={styles.sectionTitle}>地図の項目</Text>
              {projection.accessibility_linear_order.map(ref => <TouchableOpacity key={ref}
                testID={`semantic-overview-node-${ref}`} accessibilityRole="button" style={styles.detailAction}
                onPress={() => choose('node', ref)}><Text style={styles.detailActionText}>{nodeName(ref)}</Text></TouchableOpacity>)}
            </View> : null}
            {!mapSubscriptionTier && selection?.kind === 'node' && chosen?.unknowns.length ? <View style={styles.unknown}>
              <Text style={styles.sectionTitle}>この記録では決められないこと</Text>
              {chosen.unknowns.map((item, index) => <Text key={index} style={styles.body}>{item}</Text>)}
            </View> : null}
            {chosen && ['node', 'edge'].includes(selection?.kind) && onExploreIf ? <TouchableOpacity
              testID="semantic-if-open" accessibilityRole="button" style={styles.detailAction}
              onPress={() => openParentAction('if', selection.kind, selection.ref)}>
              <Text style={styles.detailActionText}>この分岐を考える</Text>
            </TouchableOpacity> : null}
            {chosen && onCorrectMap ? <TouchableOpacity testID="semantic-correction-open" accessibilityRole="button"
              style={styles.detailAction} onPress={() => openParentAction('correction', selection.kind, selection.ref)}>
              <Text style={styles.detailActionText}>この読み取りを訂正する</Text>
            </TouchableOpacity> : null}
          </ScrollView>
        </View>
      </SafeAreaView></SafeAreaProvider>
    </Modal>
  </View>;
}

function makeStyles(colors, dark, sectionFrame) {
  const ink = colors?.TEXT_ON_LIGHT || (dark ? '#F9F5EC' : '#17212B');
  const muted = colors?.TEXT_SUBTLE || (dark ? '#D2C7C2' : '#756C66');
  const paper = colors?.PANEL_BG || (dark ? '#20232A' : '#FFFFFF');
  const accent = colors?.TITLE_GOLD || '#800020';
  const tonal = colors?.SURFACE_TONAL || (dark ? '#39232C' : '#EFE1DD');
  const border = sectionFrame?.borderColor ?? colors?.CARD_BORDER ?? '#D7D2C9';
  return StyleSheet.create({
    root: { gap: 14 }, intro: { gap: 12, paddingTop: 8 },
    eyebrow: { color: muted, fontSize: 13, lineHeight: 21 },
    title: { color: ink, fontSize: 23, lineHeight: 34, fontWeight: '600' },
    overview: { color: ink, fontSize: 16, lineHeight: 28 },
    canvasShell: { width: '100%', maxWidth: 440, alignSelf: 'center',
      backgroundColor: tonal, borderRadius: 28, overflow: 'hidden' },
    node: { position: 'absolute', borderWidth: 1.5, borderColor: accent, borderRadius: 20,
      backgroundColor: paper, paddingHorizontal: 12, paddingVertical: 10, justifyContent: 'center' },
    nodeCopy: { gap: 3 },
    outsideNode: { borderStyle: 'dashed' },
    nodeTitle: { color: ink, fontSize: 14, lineHeight: 19, fontWeight: '600', textAlign: 'center' },
    openHint: { color: muted, fontSize: 10, lineHeight: 14, textAlign: 'center' },
    relation: { position: 'absolute', minHeight: 44, borderWidth: 1, borderColor: border,
      borderRadius: 18, backgroundColor: paper, paddingHorizontal: 9, paddingVertical: 4, justifyContent: 'center' },
    relationText: { color: accent, fontSize: 12, lineHeight: 17, textAlign: 'center', fontWeight: '600' },
    secondaryAction: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', paddingHorizontal: 4 },
    actionLabel: { color: accent, fontSize: 14, lineHeight: 23, fontWeight: '600' },
    branch: { borderLeftWidth: 1, borderColor: border, paddingLeft: 12, marginLeft: 5 },
    linear: { gap: 8 }, linearItem: { minHeight: 44, paddingVertical: 12, borderBottomWidth: 1, borderColor: border, gap: 5 },
    sectionTitle: { color: ink, fontSize: 17, lineHeight: 27, fontWeight: '600' },
    structure: { gap: 7, paddingVertical: 12 },
    structureDivider: { borderTopWidth: 1, borderColor: border },
    structureRelation: { gap: 8, paddingVertical: 6 },
    fork: { width: '52%', alignSelf: 'center', borderBottomWidth: 1, borderColor: accent },
    paths: { flexDirection: 'row', justifyContent: 'space-between' },
    path: { width: '48%' },
    stem: { height: 14, alignSelf: 'center', borderLeftWidth: 1, borderColor: accent },
    structureDiagram: { maxWidth: 440, width: '100%', alignSelf: 'center', padding: 12,
      backgroundColor: tonal, borderRadius: 20 },
    structureNode: { alignItems: 'center', padding: 10, backgroundColor: paper,
      borderRadius: 12, borderWidth: 1, borderColor: border },
    structureNodeTitle: { color: ink, fontSize: 15, lineHeight: 23, fontWeight: '600', textAlign: 'center' },
    structureLink: { minHeight: 34, marginLeft: '50%', borderLeftWidth: 1, borderColor: accent,
      paddingLeft: 9, justifyContent: 'center' },
    structureButton: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' },
    body: { color: ink, fontSize: 16, lineHeight: 28 }, summary: { color: ink, fontSize: 17, lineHeight: 29, fontWeight: '500' },
    context: { color: muted, fontSize: 13, lineHeight: 23 },
    overlay: { flex: 1, backgroundColor: 'rgba(20,12,15,0.48)', justifyContent: 'center', padding: 20 },
    dialog: { backgroundColor: paper, borderRadius: 26, maxHeight: '92%', padding: 20, flexShrink: 1 },
    dialogHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingBottom: 12 },
    close: { minWidth: 48, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
    closeText: { color: accent, fontSize: 14, fontWeight: '600' },
    detailBody: { gap: 18, paddingBottom: 8 },
    continuationPager: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
    relatedNodes: { gap: 10 },
    unknown: { backgroundColor: tonal, padding: 16, borderRadius: 18, gap: 10 },
    detailAction: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: tonal, borderRadius: 24, justifyContent: 'center' },
    detailActionText: { color: accent, fontSize: 15, lineHeight: 24, fontWeight: '600', textAlign: 'center' },
  });
}
