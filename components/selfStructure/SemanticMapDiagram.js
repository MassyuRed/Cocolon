import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { buildSemanticMapLayout, isDirectionalChoiceRelation } from './semanticMapContract';

export const MAP_LINE_BAND_HEIGHT = 512;

export function relationEndpoints(edge, nodes, separator) {
  const from = nodes.find(node => node.node_ref === edge.from_ref);
  const to = nodes.find(node => node.node_ref === edge.to_ref);
  if (isDirectionalChoiceRelation(edge, from, to)) return `${from.title}から${to.title}へのつながり`;
  return `${from.title}${separator}${to.title}`;
}

function DiagramLines({ layout, accent, top = 0, height = layout.height, scale = 1, style = StyleSheet.absoluteFill }) {
  // Include strokes and arrowheads that cross a boundary between bands.
  const margin = 10;
  const from = top / scale, to = (top + height) / scale;
  return <Svg width={layout.width * scale} height={height} viewBox={`0 ${from} ${layout.width} ${height / scale}`}
    preserveAspectRatio="none" style={style} pointerEvents="none"
    accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    {layout.edges.filter(edge => edge.pathTop <= to + margin && edge.pathBottom >= from - margin)
      .map(edge => <Path key={edge.edge_ref} d={edge.arrowPath ? `${edge.path} ${edge.arrowPath}` : edge.path} fill="none"
        stroke={accent} strokeWidth={1.7} opacity={edge.arrowPath ? 0.9 : 0.5}
        strokeDasharray={edge.relation_kind === 'SELF_OUTSIDE_GAP' || edge.relation_kind === 'CONTEXT_CONTRAST' ? '5 5' : undefined} />)}
  </Svg>;
}

function VisibleDiagramLines({ layout, accent, scale, band, viewportHeight }) {
  // On Android each SVG allocates a bitmap at its measured size. Bound both
  // the size and the number of mounted bands, even for a very tall saved map.
  const height = layout.height * scale;
  const visibleBand = Math.min(band, Math.floor(Math.max(0, height - viewportHeight) / MAP_LINE_BAND_HEIGHT));
  const first = Math.max(0, visibleBand - 1);
  const end = Math.min(Math.ceil(height / MAP_LINE_BAND_HEIGHT),
    visibleBand + Math.ceil(viewportHeight / MAP_LINE_BAND_HEIGHT) + 2);
  return Array.from({ length: Math.max(0, end - first) }, (_, index) => {
    const current = first + index;
    const top = current * MAP_LINE_BAND_HEIGHT;
    return <DiagramLines key={current} layout={layout} accent={accent} scale={scale}
      top={top} height={Math.min(MAP_LINE_BAND_HEIGHT, height - top)}
      style={{ position: 'absolute', top, left: 0 }} />;
  });
}

export default function SemanticMapDiagram({ projection, nodeRefs, colors, styles, choose, compact = false,
  onLayoutSize, viewportWidth = null, viewportHeight = null, scrollBand = 0, scale = 1 }) {
  const [measuredWidth, setMeasuredWidth] = useState(null);
  const availableWidth = viewportWidth ?? measuredWidth;
  const width = availableWidth ?? 340;
  const [textHeights, setTextHeights] = useState({});
  const layout = useMemo(() => buildSemanticMapLayout({
    nodes: projection.nodes.filter(node => nodeRefs.includes(node.node_ref)),
    edges: projection.edges.filter(edge => nodeRefs.includes(edge.from_ref) && nodeRefs.includes(edge.to_ref)),
    accessibility_linear_order: projection.accessibility_linear_order.filter(ref => nodeRefs.includes(ref)),
  }, width, textHeights), [projection, nodeRefs, width, textHeights]);
  useEffect(() => {
    if (availableWidth !== null) onLayoutSize?.({ width: layout.width, height: layout.height, availableWidth });
  }, [layout.width, layout.height, availableWidth, onLayoutSize]);
  const measureText = (ref, event) => {
    const height = Math.ceil(event.nativeEvent.layout.height);
    if (Number.isFinite(height) && height > 0) {
      setTextHeights(previous => previous[ref] === height ? previous : { ...previous, [ref]: height });
    }
  };
  const accent = colors?.TITLE_GOLD || '#800020';
  const Target = choose ? TouchableOpacity : View;
  const targetProps = (kind, ref, label) => choose
    ? { accessibilityRole: 'button', accessibilityLabel: label, onPress: () => choose(kind, ref) }
    : { accessible: true, accessibilityLabel: label };
  const canvas = <View style={{ width: layout.width, height: layout.height }}>
        {viewportWidth === null ? <DiagramLines layout={layout} accent={accent} /> : null}
        {layout.nodes.map(node => <Target key={node.node_ref} testID={`semantic-node-${node.node_ref}`}
          {...targetProps('node', node.node_ref, compact ? `${node.title}${choose ? '。読み取りを訂正する' : ''}`
            : `${node.title}。詳しい説明を開く`)} style={[styles.node, {
            left: node.box.x, top: node.box.y, width: node.box.width, height: node.box.height },
            node.perspective === 'OBSERVED_INTERACTION' ? styles.outsideNode : null]}>
          <View style={styles.nodeCopy} onLayout={event => measureText(node.node_ref, event)}>
            <Text style={styles.nodeTitle}>{node.title}</Text>
            {!compact ? <Text style={styles.openHint}>詳しく見る</Text> : null}
          </View>
        </Target>)}
        {layout.edges.map(edge => <Target key={edge.edge_ref} testID={`semantic-edge-${edge.edge_ref}`}
          {...targetProps('edge', edge.edge_ref, `${relationEndpoints(edge, projection.nodes, 'と')}：${edge.label}${compact
            ? (choose ? '。読み取りを訂正する' : '') : '。関係の説明を開く'}`)} style={[styles.relation, {
            left: edge.labelBox.x, top: edge.labelBox.y, width: edge.labelBox.width, height: edge.labelBox.height }]}>
          <Text style={styles.relationText} onLayout={event => measureText(edge.edge_ref, event)}>{edge.label}</Text>
        </Target>)}
      </View>;
  if (viewportWidth !== null) {
    const scaledWidth = layout.width * scale;
    const scaledHeight = layout.height * scale;
    return <View testID="semantic-map-graph" style={[styles.canvasShell, { width: scaledWidth, height: scaledHeight, maxWidth: scaledWidth }]}>
      <VisibleDiagramLines layout={layout} accent={accent} scale={scale}
        band={scrollBand} viewportHeight={viewportHeight} />
      <View style={{ position: 'absolute', left: (scaledWidth - layout.width) / 2,
        top: (scaledHeight - layout.height) / 2, width: layout.width, height: layout.height, transform: [{ scale }] }}>
        {canvas}
      </View>
    </View>;
  }
  return <View testID="semantic-map-graph" style={styles.canvasShell} onLayout={event => {
      const next = Math.floor(event.nativeEvent.layout.width);
      if (Number.isFinite(next) && next > 0) setMeasuredWidth(next);
    }}>
      {width < layout.width ? <ScrollView horizontal>{canvas}</ScrollView> : canvas}
    </View>;
}
