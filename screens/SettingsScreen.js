import React, { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useAuth } from "../AuthContext";
import { useTutorial } from "../TutorialContext";
import CocolonScreenIntro from "../components/CocolonScreenIntro";
import CocolonPressable from "../components/CocolonPressable";
import { ScreenUnreadBadge } from "../components/UnreadBadge";
import { useOwnerRequestScope } from "../hooks/useOwnerRequestScope";
import { getNoticesCurrent } from "../lib/noticeApi";
import { applyTypographyTokens } from "../ui/applyTypographyTokens";
import { AnalysisMenuScroll, useAnalysisMenuStyles } from "./AnalysisMenuCommon";
import SettingsAppSettingsScreen from "./SettingsAppSettingsScreen";
import SettingsOtherScreen from "./SettingsOtherScreen";
import SubscriptionSelectScreen from "./SubscriptionSelectScreen";

const PLAN_DESCRIPTIONS = {
  free: "日々を記録し、こころグラフで振り返る。",
  plus: "過去の記録も踏まえたEmlisの返事を受け取る。",
  premium: "すべての月次マップを見比べ、もしもルートで選択肢を考える。",
};

function createLocalStyles(colors, ui) {
  return StyleSheet.create(applyTypographyTokens({
    plan: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 18,
      minHeight: 116,
      marginBottom: 24,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: ui.sectionFrame?.borderColor ?? colors.GOLD_BUTTON_BORDER,
      backgroundColor: colors.GOLD_BUTTON,
    },
    planIcon: { width: 42, height: 42, flexShrink: 0, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: colors.SURFACE_TONAL },
    planArrow: { transform: [{ rotate: "-45deg" }] },
    planContent: { flex: 1, minWidth: 0, gap: 4 },
    planText: { color: colors.ACCENT_TEXT },
    planName: { color: colors.ACCENT_TEXT },
    section: { color: colors.TEXT_ON_LIGHT, marginBottom: 8 },
    group: { marginBottom: 24 },
    rows: { gap: 3 },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      minHeight: 56,
      paddingHorizontal: 12,
      paddingVertical: 10,
      backgroundColor: colors.FIELD_BG,
      borderWidth: 1,
      borderColor: ui.sectionFrame?.borderColor ?? colors.CARD_BORDER,
      borderRadius: 10,
    },
    first: { borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    last: { borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
    icon: { width: 32, height: 32, flexShrink: 0, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: colors.SURFACE_TONAL },
    label: { flex: 1, minWidth: 0, color: colors.TEXT_ON_LIGHT },
    disabled: { opacity: 0.6 },
    footer: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 7, marginVertical: 10 },
    footerLink: { minHeight: 44, justifyContent: "center", paddingHorizontal: 3 }, footerText: { color: colors.TEXT_SUBTLE },
  }, ui, { planText: "description", planName: "screenTitle", section: "sectionTitle", label: "button", footerText: "meta" }));
}

function SettingsMenuRow({ item, styles, colors, first, last }) {
  return (
    <CocolonPressable
      onPress={item.onPress}
      disabled={!!item.disabled}
      accessibilityRole="button"
      accessibilityLabel={item.accessibilityLabel || item.label}
      accessibilityState={{ disabled: !!item.disabled }}
      accessibilityValue={item.unread ? { text: "未読あり" } : undefined}
      style={[styles.row, first && styles.first, last && styles.last, item.disabled && styles.disabled]}
    >
      <View style={styles.icon} accessible={false} importantForAccessibility="no-hide-descendants">
        <Ionicons name={item.icon} size={18} color={colors.ON_SURFACE_TONAL} />
      </View>
      <Text style={styles.label}>{item.label}</Text>
      {item.unread ? <ScreenUnreadBadge /> : null}
      <Ionicons name={item.external ? "open-outline" : "chevron-forward"} size={16} color={colors.TEXT_SUBTLE} />
    </CocolonPressable>
  );
}

export function SettingsHomeContent({ navigation, subscription }) {
  const { colors, ui } = useAnalysisMenuStyles();
  const styles = useMemo(() => createLocalStyles(colors, ui), [colors, ui]);
  const { user, authOwnerGeneration } = useAuth();
  const { isTutorialMode } = useTutorial();
  const { scope: ownerRequest, isCurrent: isOwnerCurrent } = useOwnerRequestScope(user?.id, authOwnerGeneration);
  const [unreadNoticeScope, setUnreadNoticeScope] = useState(null);

  useFocusEffect(useCallback(() => {
    if (isTutorialMode || !isOwnerCurrent(ownerRequest)) return;
    let focused = true;
    getNoticesCurrent({}, ownerRequest.options).then((notices) => {
      if (!focused || !isOwnerCurrent(ownerRequest)) return;
      const hasUnread = notices?.feature_enabled !== false && Number(notices?.unread_count) > 0;
      setUnreadNoticeScope(hasUnread ? ownerRequest : null);
    }).catch((error) => {
      if (focused && isOwnerCurrent(ownerRequest)) {
        console.warn("SettingsScreen: notice status load failed", error);
      }
    });
    return () => { focused = false; };
  }, [isTutorialMode, isOwnerCurrent, ownerRequest]));

  const hasUnreadNotice = !isTutorialMode && unreadNoticeScope === ownerRequest;
  const planName = subscription.loading ? null : subscription.currentLabel.replace(/プラン$/, "");
  const planDescription = PLAN_DESCRIPTIONS[subscription.tier];
  const openPlans = () => { if (!subscription.actionBusy) navigation.navigate("SubscriptionSelect"); };
  const rows = [
    { label: "プランを選ぶ", icon: "diamond-outline", onPress: openPlans, disabled: subscription.actionBusy },
    { label: subscription.restoreLoading ? "購入内容を確認しています…" : "購入内容を復元", accessibilityLabel: "購入内容を復元", icon: "refresh-outline", onPress: subscription.onRestorePurchases,
      disabled: subscription.actionBusy || !subscription.restoreEnabled },
    { label: "サブスクリプションを管理", icon: "card-outline", onPress: subscription.onOpenManageSubscription, external: true,
      disabled: subscription.actionBusy || !subscription.manageEnabled },
  ];
  const footer = [
    { label: "利用規約", url: subscription.links.terms_url },
    { label: "プライバシーポリシー", url: subscription.links.privacy_url },
    { label: "サポート", url: subscription.links.support_url },
  ].filter(item => !!item.url);
  return <AnalysisMenuScroll>
    <CocolonScreenIntro
      eyebrow="YOUR SPACE"
      title="設定"
      description="あなたに合う使い方で。"
      colors={colors}
      ui={ui}
    />
    <CocolonPressable
      style={styles.plan}
      disabled={subscription.actionBusy}
      onPress={openPlans}
      accessibilityRole="button"
      accessibilityLabel="現在のプランと加入状況を開く"
      accessibilityState={{ disabled: !!subscription.actionBusy, busy: !!subscription.loading }}
      accessibilityValue={{ text: subscription.loading ? "確認中" : [planName, planDescription].filter(Boolean).join("、") }}
    >
      <View style={styles.planIcon} accessible={false} importantForAccessibility="no-hide-descendants">
        <Ionicons name="sparkles-outline" size={21} color={colors.ON_SURFACE_TONAL} />
      </View>
      <View style={styles.planContent}>
        <Text style={styles.planText}>現在のプラン</Text>
        {planName ? <>
          <Text style={styles.planName}>{planName}</Text>
          {planDescription ? <Text style={styles.planText}>{planDescription}</Text> : null}
        </> : null}
      </View>
      {subscription.loading
        ? <ActivityIndicator color={colors.ACCENT_TEXT} accessibilityLabel="現在のプランを確認中" />
        : <Ionicons name="arrow-forward" size={18} color={colors.ACCENT_TEXT} style={styles.planArrow} />}
    </CocolonPressable>
    <View style={[styles.group, styles.rows]}>
      <SettingsMenuRow
        item={{ label: "お知らせ", accessibilityLabel: "お知らせを開く", icon: "notifications-outline", unread: hasUnreadNotice, onPress: () => navigation.navigate("NoticeHistory") }}
        styles={styles} colors={colors} first
      />
      <SettingsMenuRow
        item={{ label: "アカウント", accessibilityLabel: "アカウントを開く", icon: "person-outline", onPress: () => navigation.navigate("Account") }}
        styles={styles} colors={colors}
      />
      <SettingsMenuRow
        item={{ label: "アプリの使い方", icon: "book-outline", onPress: () => navigation.navigate("CocolonGuide") }}
        styles={styles} colors={colors} last
      />
    </View>
    <View style={styles.group}>
      <Text accessibilityRole="header" style={styles.section}>アプリ設定</Text>
      <SettingsAppSettingsScreen navigation={navigation} embedded />
    </View>
    <View style={styles.group}>
      <Text accessibilityRole="header" style={styles.section}>サブスク加入状況</Text>
      <View style={styles.rows}>
        {rows.map((item, index) => <SettingsMenuRow key={item.accessibilityLabel || item.label}
          item={item} styles={styles} colors={colors} first={index === 0} last={index === rows.length - 1} />)}
      </View>
    </View>
    <View style={styles.group}><Text accessibilityRole="header" style={styles.section}>その他</Text><SettingsOtherScreen navigation={navigation} embedded /></View>
    <View style={styles.footer}>{footer.map(item => <CocolonPressable key={item.label} style={styles.footerLink} accessibilityRole="link" accessibilityLabel={item.label}
      onPress={() => subscription.openExternalPage(item.url, item.label)}><Text style={styles.footerText}>{item.label}</Text></CocolonPressable>)}</View>
  </AnalysisMenuScroll>;
}

export default function SettingsScreen() {
  const navigation = useNavigation();
  return <SubscriptionSelectScreen navigation={navigation} renderSettings={subscription => <SettingsHomeContent navigation={navigation} subscription={subscription} />} />;
}
