import React from "react";
import { Text, View } from "react-native";

import CocolonPressable from "../../components/CocolonPressable";
import { ScreenUnreadBadge } from "../../components/UnreadBadge";
import ScrollableTabRow from "../../ui/ScrollableTabRow";
import { TABS } from "./nexusRouteModel";

const FEED_TABS = TABS.filter(tab => tab.key !== "posted_history");

export default function NexusTabBar({
  activeTab,
  setActiveTab,
  pieceTabRef,
  pieceTabUnread,
  emotionLogTabUnread,
  resonanceTabUnread,
  showPostedHistory,
  tabWidth,
  styles,
}) {
  return (
    <ScrollableTabRow
      selectedKey={activeTab}
      tabs={showPostedHistory ? TABS : FEED_TABS}
      style={styles.tabBar}
      contentContainerStyle={styles.tabBarContent}
      renderTab={(tab) => {
        const isActive = activeTab === tab.key;
        const isUnread =
          (tab.key === "piece" && pieceTabUnread) ||
          (tab.key === "emotion_log" && emotionLogTabUnread) ||
          (tab.key === "history" && resonanceTabUnread);
        return (
          <View
            key={tab.key}
            ref={tab.key === "piece" ? pieceTabRef : undefined}
            collapsable={false}
            style={{ width: tabWidth }}
          >
            <CocolonPressable
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => setActiveTab(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityValue={isUnread ? { text: "未読あり" } : undefined}
            >
              <Text style={[styles.tabLabelText, isActive && styles.tabLabelTextActive]}>
                {tab.label}
              </Text>
              <ScreenUnreadBadge visible={isUnread} />
            </CocolonPressable>
          </View>
        );
      }}
    />
  );
}
