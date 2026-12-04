import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../../AuthContext";
import { useSubscription } from "../../SubscriptionContext";
import { useTheme } from "../../theme/ThemeContext";
import { makeUiTokens } from "../../ui/uiTokens";
import CocolonBackButton from "../CocolonBackButton";
import CocolonButton from "../CocolonButton";
import { getWatashiMapAccess, WATASHI_MAP_PAID_NOTICE } from "./watashiMapAccessPolicy";

export function useWatashiMapAccess() {
  const { session } = useAuth();
  const { tier, loading, ownerId } = useSubscription();
  return getWatashiMapAccess(tier, loading, session?.user?.id, ownerId);
}

export default function WatashiMapAccessNotice({ checking = false, embedded = false, hideHeader = false,
  onBack, onOpenSubscription }) {
  const { colors, themeName } = useTheme();
  const ui = makeUiTokens(colors, themeName);
  const Container = embedded ? View : SafeAreaView;
  const bodyTextStyle = { ...ui.typography.body, color: colors.TEXT_ON_LIGHT };
  return <Container {...(embedded ? {} : { edges: ["left", "right"] })}
    style={[{ backgroundColor: colors.BG_SILVER }, embedded ? { alignSelf: "stretch" } : { flex: 1, padding: 20 }]}>
    {!hideHeader ? <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 16 }}>
      <CocolonBackButton onPress={onBack} accessibilityLabel="わたしマップから戻る" />
      <Text style={{ ...ui.typography.screenTitle, color: colors.TITLE_GOLD, flex: 1, textAlign: "center" }}>
        わたしマップ
      </Text>
      <View style={{ width: 44 }} />
    </View> : null}
    {checking ? <ActivityIndicator color={colors.TITLE_GOLD} accessibilityLabel="プラン情報を確認中" /> :
      <View style={{ width: "100%", maxWidth: 640, alignSelf: "center", gap: 12, padding: 16,
        borderRadius: 24, backgroundColor: colors.FIELD_BG, ...ui.sectionFrame }}>
        <Text style={bodyTextStyle}>
          日々の記録をもとに、どんな場面で何を大切にし、どう選んできたかを、文章と図で振り返れます。
        </Text>
        <Text style={bodyTextStyle}>{WATASHI_MAP_PAID_NOTICE}</Text>
        {onOpenSubscription ? <CocolonButton variant="secondary" title="プランを見る" onPress={onOpenSubscription} /> : null}
      </View>}
  </Container>;
}
