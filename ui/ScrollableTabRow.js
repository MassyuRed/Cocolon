import React, { useCallback, useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

export default function ScrollableTabRow({
  selectedKey,
  tabs,
  renderTab,
  style,
  contentContainerStyle,
}) {
  const scrollView = useRef(null);
  const viewportWidth = useRef(0);
  const scrollOffset = useRef(0);
  const tabLayouts = useRef(new Map());

  const revealSelectedTab = useCallback(() => {
    const layout = tabLayouts.current.get(selectedKey);
    const width = viewportWidth.current;
    if (!layout || !width) return;

    const offset = scrollOffset.current;
    const rightEdge = layout.x + layout.width;
    let target = offset;
    if (layout.x < offset || layout.width > width) {
      target = layout.x;
    } else if (rightEdge > offset + width) {
      target = rightEdge - width;
    }
    if (target !== offset) {
      scrollView.current?.scrollTo?.({ x: target, animated: true });
    }
  }, [selectedKey]);

  useEffect(() => {
    revealSelectedTab();
  }, [revealSelectedTab]);

  return (
    <ScrollView
      ref={scrollView}
      horizontal
      directionalLockEnabled
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={style}
      contentContainerStyle={[styles.row, contentContainerStyle]}
      onLayout={event => {
        viewportWidth.current = event.nativeEvent.layout.width;
        revealSelectedTab();
      }}
      onScroll={event => {
        scrollOffset.current = event.nativeEvent.contentOffset.x;
      }}
      scrollEventThrottle={16}
    >
      {tabs.map(tab => (
        <View key={tab.key} onLayout={event => {
          tabLayouts.current.set(tab.key, event.nativeEvent.layout);
          if (tab.key === selectedKey) revealSelectedTab();
        }}>
          {renderTab(tab)}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
});
