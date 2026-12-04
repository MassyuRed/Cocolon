import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { ScreenUnreadBadge } from "../../components/UnreadBadge";
import { emotionTint } from "../../ui/emotionColors";
import { STRENGTH_LABEL } from "./nexusNormalize";

export default function NexusEmotionLogSection({ emotionLogState, unreadRows, onRowLayout, styles, colors, ui }) {
  if (emotionLogState.loading) {
    return <ActivityIndicator style={styles.loader} color={colors.TITLE_GOLD} />;
  }
  if (emotionLogState.error) {
    return <Text style={styles.errorText}>{emotionLogState.error}</Text>;
  }
  if (!emotionLogState.items.length) {
    return <Text style={styles.emptyText}>感情通知はまだありません。</Text>;
  }
  return (
    <View style={styles.emotionLogCard}>
      {emotionLogState.items.map((row, rowIndex) => (
        <React.Fragment key={row.id}>
          <View style={styles.emotionLogRow} onLayout={event => onRowLayout?.(row.id, event.nativeEvent.layout)}>
            <View style={headerStyles.row}>
              <Text style={[styles.emotionLogName, headerStyles.name]}>{row.ownerName}</Text>
              <View style={headerStyles.timeRow}>
                <ScreenUnreadBadge visible={unreadRows?.has(row.id) === true} />
                <Text style={[styles.emotionLogTime, headerStyles.time]}>{row.timeLabel}</Text>
              </View>
            </View>
            <View style={styles.emotionLogBadgeArea}>
              {(row.items || []).length === 0 ? (
                <Text style={styles.emotionLogNoEmotion}>まだ感情が選択されていません</Text>
              ) : (
                <View style={styles.emotionLogBadgeRow}>
                  {(row.items || []).map((item, itemIndex) => {
                    const type = String(item?.type || "").trim() || "感情";
                    const strengthKey = String(item?.strength || "").trim();
                    const labelStrength = STRENGTH_LABEL[strengthKey] || "";
                    const tint = emotionTint(type, ui?.text?.description ?? colors.TEXT_SUBTLE);
                    return (
                      <View key={`${type}-${strengthKey}-${itemIndex}`} style={[styles.emotionLogBadge, { backgroundColor: tint.bg }]}>
                        <Text style={[styles.emotionLogBadgeText, { color: colors.TEXT_ON_LIGHT }]}>
                          {type}{labelStrength ? `（${labelStrength}）` : ""}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
          {rowIndex < emotionLogState.items.length - 1 ? <View style={styles.emotionLogSeparator} /> : null}
        </React.Fragment>
      ))}
    </View>
  );
}

const headerStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  name: { flex: 1, minWidth: 0 },
  timeRow: { flexDirection: "row", alignItems: "center", gap: 6, maxWidth: "60%" },
  time: { flexShrink: 1, textAlign: "right" },
});
