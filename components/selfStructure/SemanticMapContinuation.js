import React, { useEffect, useRef, useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { MODAL_ORIENTATIONS } from '../../ui/uiTokens';
import { isWatashiMapSubscriptionRequired } from './watashiMapAccessPolicy';

export default function SemanticMapContinuation({ projection, readPage, onAccessDenied, styles }) {
  const [opened, setOpened] = useState(false);
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [failedOffset, setFailedOffset] = useState(null);
  const pending = useRef(null);
  useEffect(() => () => {
    pending.current?.controller?.abort();
    pending.current = null;
  }, []);

  const load = async offset => {
    if (pending.current) return;
    const request = { controller: typeof AbortController === 'function' ? new AbortController() : null };
    pending.current = request;
    setLoading(true);
    setFailedOffset(null);
    try {
      const result = await readPage(offset, request.controller?.signal);
      if (pending.current === request) setPage(result);
    } catch (error) {
      if (pending.current !== request) return;
      if (isWatashiMapSubscriptionRequired(error)) onAccessDenied();
      else setFailedOffset(offset);
    } finally {
      if (pending.current === request) {
        pending.current = null;
        setLoading(false);
      }
    }
  };
  const close = () => {
    pending.current?.controller?.abort();
    pending.current = null;
    setOpened(false);
    setLoading(false);
    setFailedOffset(null);
  };
  const nodeTitles = new Map(projection.nodes.map(node => [node.node_ref, node.title]));

  return <>
    <TouchableOpacity testID="semantic-map-continuation-open" accessibilityRole="button" style={styles.secondaryAction}
      onPress={() => { setOpened(true); if (!page) void load(0); }}>
      <Text style={styles.actionLabel}>図の続きの関係を見る</Text>
    </TouchableOpacity>
    {opened ? <Modal visible transparent animationType="fade" onRequestClose={close} supportedOrientations={MODAL_ORIENTATIONS}>
      <SafeAreaProvider><SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.overlay}>
        <View style={styles.dialog} accessibilityViewIsModal onAccessibilityEscape={close}>
          <View style={styles.dialogHeader}>
            <Text accessibilityRole="header" style={[styles.sectionTitle, { flex: 1 }]}>図の続きの関係</Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="図の続きの関係を閉じる"
              style={styles.close} testID="semantic-map-continuation-close" onPress={close}>
              <Text style={styles.closeText}>閉じる</Text>
            </TouchableOpacity>
          </View>
          <ScrollView key={page?.offset} contentContainerStyle={styles.detailBody}>
            {page ? projection.overview.primary_structures.map(structure => {
              const items = page.items.filter(item => item.axis_node_refs.join(',') === structure.node_refs.join(','));
              return items.length > 0 ? <View key={structure.title} style={styles.linear}>
                <Text accessibilityRole="header" style={styles.sectionTitle}>{structure.title}</Text>
                {items.map(item => <View key={`${item.from_ref}:${item.to_ref}`} style={styles.linearItem}>
                  <Text style={styles.sectionTitle}>{item.label}</Text>
                  <Text style={styles.context}>{`${nodeTitles.get(item.from_ref)} ／ ${nodeTitles.get(item.to_ref) || item.title}`}</Text>
                  <Text style={styles.body}>{item.description}</Text>
                </View>)}
              </View> : null;
            }) : null}
            {loading ? <Text accessibilityLiveRegion="polite" style={styles.body}>関係を取得しています。</Text> : null}
            {failedOffset !== null ? <Text accessibilityRole="alert" style={styles.body}>図の続きの関係を取得できませんでした。</Text> : null}
          </ScrollView>
          <View style={styles.continuationPager}>
            {page?.previousOffset != null ? <TouchableOpacity testID="semantic-map-continuation-previous" accessibilityRole="button"
              disabled={loading} accessibilityState={{ disabled: loading }} style={styles.secondaryAction}
              onPress={() => void load(page.previousOffset)}>
              <Text style={styles.actionLabel}>前の関係を読む</Text>
            </TouchableOpacity> : null}
            {failedOffset !== null ? <TouchableOpacity accessibilityRole="button" style={styles.secondaryAction}
              onPress={() => void load(failedOffset)}><Text style={styles.actionLabel}>再取得</Text></TouchableOpacity>
              : page?.nextOffset != null ? <TouchableOpacity testID="semantic-map-continuation-next" accessibilityRole="button"
                disabled={loading} accessibilityState={{ disabled: loading }} style={styles.secondaryAction}
                onPress={() => void load(page.nextOffset)}><Text style={styles.actionLabel}>次の関係を読む</Text></TouchableOpacity>
                : null}
          </View>
        </View>
      </SafeAreaView></SafeAreaProvider>
    </Modal> : null}
  </>;
}
