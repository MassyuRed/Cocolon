import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { buildSemanticMapLayout, readSemanticMapProjection, SEMANTIC_SCOPE_LABELS, semanticStructureFigureRefs } from './semanticMapContract';
import { MODAL_ORIENTATIONS } from '../../ui/uiTokens';

function spokenSentence(text) {
  const value = text.trim();
  return !value || /[。！？!?]$/.test(value) ? value : value + '。';
}

function hasDistinctSummary(node) {
  return spokenSentence(node.title) !== spokenSentence(node.summary);
}

function nodeLabel(node) {
  return spokenSentence(node.title) + (hasDistinctSummary(node) ? spokenSentence(node.summary) : '') + '詳しい説明を開く';
}

function SemanticMapDiagram({ projection, nodeRefs, colors, styles, choose }) {
  const [width, setWidth] = useState(340);
  const [textHeights, setTextHeights] = useState({});
  const measureText = (ref, event) => {
    const height = Math.ceil(event.nativeEvent.layout.height);
    if (Number.isFinite(height) && height > 0) {
      setTextHeights(previous => previous[ref] === height ? previous : { ...previous, [ref]: height });
    }
  };
  const layout = useMemo(() => {
    const portion = nodeRefs ? {
      nodes: projection.nodes.filter(node => nodeRefs.includes(node.node_ref)),
      edges: projection.edges.filter(edge => nodeRefs.includes(edge.from_ref) && nodeRefs.includes(edge.to_ref)),
      accessibility_linear_order: projection.accessibility_linear_order.filter(ref => nodeRefs.includes(ref)),
    } : projection;
    return buildSemanticMapLayout(portion, width, textHeights);
  }, [projection, nodeRefs, width, textHeights]);
  const nodeName = ref => projection.nodes.find(node => node.node_ref === ref)?.title || '';
  const accent = colors?.TITLE_GOLD || '#800020';
  // Android allocates a bitmap per SVG. Split tall drawings while keeping
  // the text and touch targets in the same coordinate system.
  const bandHeight = 512;
  const canvas = <View style={{ width: layout.width, height: layout.height }}>
        {Array.from({ length: Math.ceil(layout.height / bandHeight) }, (_, index) => {
          const top = index * bandHeight, height = Math.min(bandHeight, layout.height - top);
          return <Svg key={top} width={layout.width} height={height} viewBox={`0 ${top} ${layout.width} ${height}`}
            style={{ position: 'absolute', top, left: 0 }} pointerEvents="none"
            accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {layout.edges.filter(edge => edge.pathTop <= top + height + 2 && edge.pathBottom >= top - 2)
              .map(edge => <Path key={edge.edge_ref} d={edge.path} fill="none"
                stroke={accent} strokeWidth={1.7} opacity={0.5}
                strokeDasharray={edge.relation_kind === 'SELF_OUTSIDE_GAP' || edge.relation_kind === 'CONTEXT_CONTRAST' ? '5 5' : undefined} />)}
          </Svg>;
        })}
        {layout.nodes.map(node => <TouchableOpacity key={node.node_ref} testID={`semantic-node-${node.node_ref}`}
          accessibilityRole="button" accessibilityLabel={nodeLabel(node)}
          onPress={() => choose('node', node.node_ref)} style={[styles.node, {
            left: node.box.x, top: node.box.y, width: node.box.width, height: node.box.height },
            node.perspective === 'OBSERVED_INTERACTION' ? styles.outsideNode : null]}>
          <View style={styles.nodeCopy} onLayout={event => measureText(node.node_ref, event)}>
            <Text style={styles.nodeTitle}>{node.title}</Text>
            <Text style={styles.openHint}>詳しく見る</Text>
          </View>
        </TouchableOpacity>)}
        {layout.edges.map(edge => <TouchableOpacity key={edge.edge_ref} testID={`semantic-edge-${edge.edge_ref}`}
          accessibilityRole="button" accessibilityLabel={`${nodeName(edge.from_ref)}と${nodeName(edge.to_ref)}：${spokenSentence(edge.label)}関係の説明を開く`}
          onPress={() => choose('edge', edge.edge_ref)} style={[styles.relation, {
            left: edge.labelBox.x, top: edge.labelBox.y, width: edge.labelBox.width, height: edge.labelBox.height }]}>
          <Text style={styles.relationText} onLayout={event => measureText(edge.edge_ref, event)}>{edge.label}</Text>
        </TouchableOpacity>)}
      </View>;
  return <View testID="semantic-map-graph" style={styles.canvasShell} onLayout={event => {
    const next = Math.floor(event.nativeEvent.layout.width);
    if (Number.isFinite(next) && next > 0) setWidth(next);
  }}>
    {width < layout.width ? <ScrollView horizontal>{canvas}</ScrollView> : canvas}
  </View>;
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
  const choiceLabel = (node, index) => {
    const reason = node.context[1];
    const action = node.summary.includes(reason) ? spokenSentence(node.title) + '詳しい説明を開く' : nodeLabel(node);
    return `場面${index + 1}。${pair.label}。${spokenSentence(reason)}取った行動。${action}`;
  };
  return <View testID="semantic-choice-flow" style={styles.structureDiagram}>
    <TouchableOpacity accessibilityRole="button" testID={`semantic-edge-${pair.edge.edge_ref}`}
      accessibilityLabel={`${pair.nodes[0].title}と${pair.nodes[1].title}：${spokenSentence(pair.edge.label)}関係の説明を開く`}
      onPress={() => choose('edge', pair.edge.edge_ref)} style={styles.structureNode}>
      <Text style={styles.structureNodeTitle}>{pair.edge.label}</Text>
    </TouchableOpacity>
    <View style={styles.stem} />
    <View style={styles.fork} />
    <View style={styles.paths}>{pair.nodes.map((node, i) =>
      <TouchableOpacity key={node.node_ref} accessibilityRole="button" style={styles.path}
        testID={`semantic-node-${node.node_ref}`} onPress={() => choose('node', node.node_ref)}
        accessibilityLabel={choiceLabel(node, i)}>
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
  return <View testID="semantic-structure-relations" style={styles.structure}>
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

export default function SemanticWatashiMap({ contentJson, mapSubscriptionTier = null, colors, isDark = false, onExploreIf, onCorrectMap }) {
  const projection = useMemo(() => readSemanticMapProjection(contentJson, mapSubscriptionTier), [contentJson, mapSubscriptionTier]);
  const [expandedStructure, setExpandedStructure] = useState(null);
  const [selection, setSelection] = useState(null);
  const [linear, setLinear] = useState(false);
  const pendingAction = useRef(null);
  const currentProjection = useRef(projection?.projection_of);
  const ifCallback = useRef(onExploreIf), correctionCallback = useRef(onCorrectMap);
  const mounted = useRef(true);
  currentProjection.current = projection?.projection_of;
  ifCallback.current = onExploreIf;
  correctionCallback.current = onCorrectMap;
  const styles = useMemo(() => makeStyles(colors, isDark), [colors, isDark]);
  useEffect(() => { pendingAction.current = null; setSelection(null); setExpandedStructure(null); setLinear(false); }, [projection?.projection_of, mapSubscriptionTier]);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; pendingAction.current = null; };
  }, []);
  if (!projection) return null;
  const structures = projection.overview.primary_structures;
  const chosen = selection?.projectionOf === projection.projection_of
    ? (selection.kind === 'overview' ? projection.overview
      : selection.kind === 'node' ? projection.nodes.find(n => n.node_ref === selection.ref)
      : projection.edges.find(e => e.edge_ref === selection.ref)) : null;
  const choose = (kind, ref) => {
    pendingAction.current = null;
    setSelection({ projectionOf: projection.projection_of, kind, ref });
  };
  const nodeName = ref => projection.nodes.find(n => n.node_ref === ref)?.title || '';
  const dismissDetail = () => { pendingAction.current = null; setSelection(null); };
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
    {structures?.map((structure, index) => {
      const expanded = expandedStructure?.projectionOf === projection.projection_of && expandedStructure.index === index;
      const refs = semanticStructureFigureRefs(projection, structure, mapSubscriptionTier);
      const pair = expanded && mapSubscriptionTier === 'premium' && choicePair(projection, refs);
      return <View key={index} style={styles.structure}>
        <Text style={styles.eyebrow}>{SEMANTIC_SCOPE_LABELS[structure.scope]}</Text>
        <Text accessibilityRole="header" style={styles.sectionTitle}>{structure.title}</Text>
        <Text style={styles.body}>{structure.description}</Text>
        {refs.length > 0 ? <TouchableOpacity testID={`semantic-structure-toggle-${index}`} accessibilityRole="button"
          accessibilityLabel={`${structure.title}の図を${expanded ? '閉じる' : '見る'}`}
          accessibilityState={{ expanded }} style={styles.secondaryAction}
          onPress={() => setExpandedStructure(expanded ? null : { projectionOf: projection.projection_of, index })}>
          <Text style={styles.actionLabel}>{expanded ? '図を閉じる' : '関係する部分を図で見る'}</Text>
        </TouchableOpacity> : null}
        {pair ? <ChoiceFlow pair={pair} styles={styles} choose={choose} />
          : expanded && refs.length > 0 ? <SemanticMapDiagram projection={projection} nodeRefs={refs}
            styles={styles} colors={colors} choose={choose} /> : null}
      </View>;
    })}
    {mapSubscriptionTier === 'premium' ? <StructureRelations structures={structures}
      relations={projection.overview.structure_relations} styles={styles} /> : null}
    {mapSubscriptionTier ? <>
      {!structures.length ? <Text style={styles.body}>{projection.overview.summary}</Text> : null}
      {onCorrectMap ? <TouchableOpacity testID="semantic-overview-correction" accessibilityRole="button"
        style={styles.secondaryAction} onPress={() => onCorrectMap('overview', 'overview')}>
        <Text style={styles.actionLabel}>この読み取りを訂正する</Text>
      </TouchableOpacity> : null}
    </> : <View style={styles.intro}>
      <Text style={styles.eyebrow}>記録をつないで見えること</Text>
      <Text style={styles.title} accessibilityRole="header">{projection.overview.title}</Text>
      <Text style={styles.overview} numberOfLines={3}>{projection.overview.summary}</Text>
      <TouchableOpacity testID="semantic-overview-open" accessibilityRole="button"
        style={styles.secondaryAction} onPress={() => choose('overview', 'overview')}>
        <Text style={styles.actionLabel}>全体の読みを開く</Text>
      </TouchableOpacity>
    </View>}
    {!structures ? <Text style={styles.hint}>気になるところや線のことばをタップすると、詳しく読めます。</Text> : null}
    {!structures ? <SemanticMapDiagram projection={projection} colors={colors} styles={styles} choose={choose} /> : null}
    {projection.nodes.length > 0 ? <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: linear }}
      style={styles.secondaryAction} onPress={() => setLinear(!linear)}>
      <Text style={styles.actionLabel}>{linear ? '一覧を閉じる' : '項目を一覧で読む'}</Text>
    </TouchableOpacity> : null}
    {linear ? <View style={styles.linear}>
      {projection.accessibility_linear_order.map(ref => {
        const node = projection.nodes.find(n => n.node_ref === ref);
        return <TouchableOpacity key={ref} accessibilityRole="button" style={styles.linearItem} onPress={() => choose('node', ref)}>
          <Text style={styles.sectionTitle}>{node.title}</Text>
          {hasDistinctSummary(node) ? <Text style={styles.body}>{node.summary}</Text> : null}
        </TouchableOpacity>;
      })}
      {projection.edges.map(edge => <TouchableOpacity key={edge.edge_ref} accessibilityRole="button"
        style={styles.linearItem} onPress={() => choose('edge', edge.edge_ref)}>
        <Text style={styles.sectionTitle}>{edge.label}</Text>
        <Text style={styles.body}>{nodeName(edge.from_ref)} ／ {nodeName(edge.to_ref)}</Text>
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
            {selection?.kind === 'edge' && chosen ? <Text style={styles.context}>{nodeName(chosen.from_ref)} ／ {nodeName(chosen.to_ref)}</Text> : null}
            {selection?.kind === 'node' && chosen && hasDistinctSummary(chosen)
              ? <Text style={styles.summary}>{chosen.summary}</Text> : null}
            <Text style={styles.body}>{selection?.kind === 'overview' ? chosen?.summary : chosen?.explanation}</Text>
            {selection?.kind === 'overview' ? <View style={styles.relatedNodes}>
              <Text style={styles.sectionTitle}>地図の項目</Text>
              {projection.accessibility_linear_order.map(ref => <TouchableOpacity key={ref}
                testID={`semantic-overview-node-${ref}`} accessibilityRole="button" style={styles.detailAction}
                onPress={() => choose('node', ref)}><Text style={styles.detailActionText}>{nodeName(ref)}</Text></TouchableOpacity>)}
            </View> : null}
            {selection?.kind === 'node' && chosen?.unknowns.length ? <View style={styles.unknown}>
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

function makeStyles(colors, dark) {
  const ink = colors?.TEXT_ON_LIGHT || (dark ? '#F9F5EC' : '#17212B');
  const muted = colors?.TEXT_SUBTLE || (dark ? '#D2C7C2' : '#756C66');
  const paper = colors?.PANEL_BG || (dark ? '#20232A' : '#FFFFFF');
  const accent = colors?.TITLE_GOLD || '#800020';
  const tonal = colors?.SURFACE_TONAL || (dark ? '#39232C' : '#EFE1DD');
  const border = colors?.CARD_BORDER || '#D7D2C9';
  return StyleSheet.create({
    root: { gap: 14 }, intro: { gap: 12, paddingTop: 8 },
    eyebrow: { color: muted, fontSize: 13, lineHeight: 21 },
    title: { color: ink, fontSize: 23, lineHeight: 34, fontWeight: '600' },
    overview: { color: ink, fontSize: 16, lineHeight: 28 },
    hint: { color: muted, fontSize: 13, lineHeight: 22 },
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
    linear: { gap: 8 }, linearItem: { minHeight: 44, paddingVertical: 12, borderBottomWidth: 1, borderColor: border, gap: 5 },
    sectionTitle: { color: ink, fontSize: 17, lineHeight: 27, fontWeight: '600' },
    structure: { gap: 7, paddingVertical: 12, borderTopWidth: 1, borderColor: border },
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
    body: { color: ink, fontSize: 16, lineHeight: 28 }, summary: { color: ink, fontSize: 17, lineHeight: 29, fontWeight: '500' },
    context: { color: muted, fontSize: 13, lineHeight: 23 },
    overlay: { flex: 1, backgroundColor: 'rgba(20,12,15,0.48)', justifyContent: 'center', padding: 20 },
    dialog: { backgroundColor: paper, borderRadius: 26, maxHeight: '92%', padding: 20, flexShrink: 1 },
    dialogHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingBottom: 12 },
    close: { minWidth: 48, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
    closeText: { color: accent, fontSize: 14, fontWeight: '600' },
    detailBody: { gap: 18, paddingBottom: 8 },
    relatedNodes: { gap: 10 },
    unknown: { backgroundColor: tonal, padding: 16, borderRadius: 18, gap: 10 },
    detailAction: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: tonal, borderRadius: 24, justifyContent: 'center' },
    detailActionText: { color: accent, fontSize: 15, lineHeight: 24, fontWeight: '600', textAlign: 'center' },
  });
}
