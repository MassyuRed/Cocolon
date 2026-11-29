import React from "react";
import { Text, View } from "react-native";

import CocolonPressable from "../../components/CocolonPressable";
import { ScreenUnreadBadge } from "../../components/UnreadBadge";
import { TABS } from "./nexusRouteModel";

export default function NexusTabBar({
  activeTab,
  setActiveTab,
  pieceTabRef,
  pieceTabUnread,
  emotionLogTabUnread,
  resonanceTabUnread,
  styles,
}) {
  return (
    <View style={styles.tabBar}>
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <View
            key={tab.key}
            ref={tab.key === "piece" ? pieceTabRef : undefined}
            collapsable={false}
            style={styles.tabItemWrap}
          >
            <CocolonPressable
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => setActiveTab(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <View style={styles.tabLabelWrap}>
                <View style={styles.tabLabelRow}>
                  <Text style={[styles.tabLabelText, isActive && styles.tabLabelTextActive]}>
                    {tab.label}
                  </Text>
                  <ScreenUnreadBadge
                    visible={
                      (tab.key === "piece" && pieceTabUnread) ||
                      (tab.key === "emotion_log" && emotionLogTabUnread) ||
                      (tab.key === "history" && resonanceTabUnread)
                    }
                    style={styles.tabUnreadBadge}
                  />
                </View>
              </View>
            </CocolonPressable>
          </View>
        );
      })}
    </View>
  );
}
