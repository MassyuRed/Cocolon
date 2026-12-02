import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { MODAL_ORIENTATIONS } from '../../ui/uiTokens';
import SemanticMapDiagram, { MAP_LINE_BAND_HEIGHT, relationEndpoints } from './SemanticMapDiagram';

const MAX_SCALE = 2;
const ZOOM_STEP = 1.4;

function Action({ children, label = children, disabled = false, onPress, testID, styles }) {
  return <TouchableOpacity testID={testID} accessibilityRole="button" accessibilityLabel={label}
    accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={[styles.action, disabled && styles.inactiveAction]}>
    <Text style={styles.actionLabel}>{children}</Text>
  </TouchableOpacity>;
}

function MapReadout({ projection, styles }) {
  const nodes = new Map(projection.nodes.map(node => [node.node_ref, node]));
  return <ScrollView testID="semantic-map-fullscreen-list" contentContainerStyle={styles.readout}>
    <Text accessibilityRole="header" style={styles.sectionTitle}>項目</Text>
    {projection.accessibility_linear_order.map(ref => <Text key={ref}
      testID={`semantic-map-fullscreen-list-node-${ref}`} style={[styles.listItem, styles.relationLabel]}>{nodes.get(ref).title}</Text>)}
    {projection.edges.length ? <Text accessibilityRole="header" style={styles.sectionTitle}>関係</Text> : null}
    {projection.edges.map(edge => <View key={edge.edge_ref} testID={`semantic-map-fullscreen-list-edge-${edge.edge_ref}`}
      style={styles.listItem}>
      <Text style={styles.relationEndpoints}>{relationEndpoints(edge, projection.nodes, ' ／ ')}</Text>
      <Text style={styles.relationLabel}>{edge.label}</Text>
    </View>)}
  </ScrollView>;
}

function MapContent({ projection, colors, diagramStyles, styles, onClose }) {
  const [linear, setLinear] = useState(false);
  const [viewport, setViewport] = useState(null);
  const [dimensions, setDimensions] = useState(null);
  const [zoom, setZoom] = useState(null);
  const [scrollBand, setScrollBand] = useState(0);
  const [diagramOffsets, setDiagramOffsets] = useState(null);
  const horizontalScroll = useRef(null);
  const verticalScroll = useRef(null);
  const offsets = useRef({ x: 0, y: 0 });
  const pendingFocus = useRef(null);

  const readDimensions = useCallback(({ width, height }) => {
    setDimensions(previous => previous?.width === width && previous?.height === height ? previous : { width, height });
  }, []);
  const measureViewport = ({ nativeEvent: { layout } }) => {
    const width = Math.floor(layout.width), height = Math.floor(layout.height);
    if (width > 0 && height > 0) {
      setViewport(previous => previous?.width === width && previous?.height === height ? previous : { width, height });
    }
  };

  const ready = !!viewport && !!dimensions;
  const fit = ready ? Math.min(1, viewport.width / dimensions.width, viewport.height / dimensions.height) : 1;
  const scale = zoom === null ? fit : Math.max(fit, zoom);
  const scrollWidth = viewport && Math.max(viewport.width, (dimensions?.width ?? viewport.width) * scale);

  const updateZoom = next => {
    if (!ready) return;
    const { width, height } = viewport;
    const canvasWidth = dimensions.width * scale;
    const canvasHeight = dimensions.height * scale;
    const left = Math.max(0, (width - canvasWidth) / 2);
    const top = Math.max(0, (height - canvasHeight) / 2);
    pendingFocus.current = next === null ? { reset: true } : {
      x: (offsets.current.x + width / 2 - left) / scale,
      y: (offsets.current.y + height / 2 - top) / scale,
    };
    setZoom(next);
  };

  useEffect(() => {
    const focus = pendingFocus.current;
    if (!focus || !ready || linear) return;
    pendingFocus.current = null;
    const maxX = Math.max(0, dimensions.width * scale - viewport.width);
    const maxY = Math.max(0, dimensions.height * scale - viewport.height);
    const x = focus.reset ? 0 : Math.max(0, Math.min(maxX, focus.x * scale - viewport.width / 2));
    const y = focus.reset ? 0 : Math.max(0, Math.min(maxY, focus.y * scale - viewport.height / 2));
    offsets.current = { x, y };
    setScrollBand(Math.floor(y / MAP_LINE_BAND_HEIGHT));
    horizontalScroll.current?.scrollTo({ x, animated: false });
    verticalScroll.current?.scrollTo({ y, animated: false });
  }, [dimensions, linear, ready, scale, viewport, zoom]);

  const toggleReadout = () => {
    if (!linear) {
      setDiagramOffsets({ horizontal: { x: Math.max(0, offsets.current.x), y: 0 }, vertical: { x: 0, y: offsets.current.y } });
      pendingFocus.current = null;
    }
    setLinear(!linear);
  };

  const zoomIn = () => updateZoom(Math.min(MAX_SCALE, Math.max(1, scale * ZOOM_STEP)));
  const zoomOut = () => {
    const next = scale / ZOOM_STEP;
    updateZoom(next <= fit ? null : next);
  };

  return <View style={styles.root} accessibilityViewIsModal onAccessibilityEscape={onClose}>
    <View style={styles.header}>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>わたしマップの全体図</Text>
        <Text style={styles.period}>{projection.period_label}</Text>
      </View>
      <Action testID="semantic-map-fullscreen-close" label="全体図を閉じる" onPress={onClose} styles={styles}>閉じる</Action>
    </View>
    <View style={styles.toolbar}>
      {!linear ? <>
        <Action testID="semantic-map-fullscreen-zoom-out" label="縮小" onPress={zoomOut}
          disabled={!ready || scale <= fit} styles={styles}>−</Action>
        <Action testID="semantic-map-fullscreen-zoom-in" label="拡大" onPress={zoomIn}
          disabled={!ready || scale >= MAX_SCALE} styles={styles}>＋</Action>
        <Action testID="semantic-map-fullscreen-fit" onPress={() => updateZoom(null)}
          disabled={!ready || zoom === null} styles={styles}>全体表示</Action>
      </> : null}
      <Action testID="semantic-map-fullscreen-toggle-list" onPress={toggleReadout} styles={styles}>
        {linear ? '図に戻る' : '一覧で読む'}
      </Action>
    </View>
    {linear ? <MapReadout projection={projection} styles={styles} />
      : <View testID="semantic-map-fullscreen-viewport" onLayout={measureViewport} style={styles.viewport}>
        {viewport ? <ScrollView testID="semantic-map-fullscreen-horizontal" ref={horizontalScroll} horizontal
          nestedScrollEnabled scrollEventThrottle={16} style={styles.viewport}
          contentOffset={diagramOffsets?.horizontal}
          onScroll={event => { offsets.current.x = event.nativeEvent.contentOffset.x; }}>
          <ScrollView testID="semantic-map-fullscreen-vertical" ref={verticalScroll} nestedScrollEnabled
            scrollEventThrottle={16} style={{ width: scrollWidth, height: viewport.height }}
            contentOffset={diagramOffsets?.vertical}
            contentContainerStyle={{ minHeight: viewport.height, justifyContent: 'center' }}
            onScroll={event => {
              const y = Math.max(0, event.nativeEvent.contentOffset.y);
              offsets.current.y = y;
              setScrollBand(Math.floor(y / MAP_LINE_BAND_HEIGHT));
            }}>
            <SemanticMapDiagram projection={projection} nodeRefs={projection.accessibility_linear_order}
              styles={diagramStyles} colors={colors} compact viewportWidth={viewport.width}
              viewportHeight={viewport.height} scrollBand={scrollBand} scale={scale} onLayoutSize={readDimensions} />
          </ScrollView>
        </ScrollView> : null}
      </View>}
  </View>;
}

export default function SemanticMapFullScreen({ visible, projection, colors, isDark, diagramStyles, onClose }) {
  const styles = useMemo(() => makeStyles(colors, isDark), [colors, isDark]);
  if (!visible || !projection?.nodes?.length) return null;
  return <Modal visible animationType="fade" presentationStyle="fullScreen" onRequestClose={onClose}
    supportedOrientations={MODAL_ORIENTATIONS}>
    <SafeAreaProvider>
      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.root}>
        <MapContent key={projection.projection_of} projection={projection} colors={colors}
          diagramStyles={diagramStyles} styles={styles} onClose={onClose} />
      </SafeAreaView>
    </SafeAreaProvider>
  </Modal>;
}

function makeStyles(colors, dark) {
  const ink = colors?.TEXT_ON_LIGHT || (dark ? '#F9F5EC' : '#17212B');
  const muted = colors?.TEXT_SUBTLE || (dark ? '#D2C7C2' : '#756C66');
  const paper = colors?.PANEL_BG || (dark ? '#20232A' : '#FFFFFF');
  const accent = colors?.TITLE_GOLD || (dark ? '#F9BDC8' : '#800020');
  const tonal = colors?.SURFACE_TONAL || (dark ? '#39232C' : '#EFE1DD');
  const border = colors?.CARD_BORDER || (dark ? '#56464B' : '#D7D2C9');
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: paper },
    header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12 },
    heading: { flex: 1 },
    title: { color: ink, fontSize: 19, lineHeight: 28, fontWeight: '600' },
    period: { color: muted, fontSize: 13, lineHeight: 20 },
    toolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6,
      paddingHorizontal: 12, paddingBottom: 8 },
    action: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center',
      paddingHorizontal: 11, paddingVertical: 5, borderRadius: 20, backgroundColor: tonal },
    inactiveAction: { opacity: 0.5 },
    actionLabel: { color: accent, fontSize: 14, lineHeight: 21, fontWeight: '600' },
    viewport: { flex: 1, overflow: 'hidden' },
    readout: { paddingHorizontal: 16, paddingBottom: 16 },
    sectionTitle: { color: ink, fontSize: 17, lineHeight: 25, fontWeight: '600', marginTop: 10 },
    listItem: { paddingVertical: 9, borderBottomWidth: 1, borderColor: border },
    relationEndpoints: { color: muted, fontSize: 13, lineHeight: 21 },
    relationLabel: { color: ink, fontSize: 16, lineHeight: 24 },
  });
}
