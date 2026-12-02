import React, { useRef, useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

import { useAuth } from "../AuthContext";
import { useOwnerRequestScope } from "../hooks/useOwnerRequestScope";
import { publishModerationBlockChange, setModerationBlock, submitModerationReport } from "../lib/moderationApi";
import { useTheme } from "../theme/ThemeContext";
import { makeUiTokens } from "../ui/uiTokens";
import CocolonButton from "./CocolonButton";
import CocolonPressable from "./CocolonPressable";

const REASONS = [
  ["harassment", "嫌がらせ・差別"],
  ["inappropriate", "不適切な内容"],
  ["spam", "スパム・宣伝"],
  ["privacy", "個人情報の公開"],
  ["other", "その他"],
];

function ActionLink({ label, icon, onPress, color, typography }) {
  return <CocolonPressable onPress={onPress} accessibilityLabel={label} style={styles.link}>
    <Ionicons name={icon} size={16} color={color} accessible={false} />
    <Text style={[typography, { color, flexShrink: 1 }]}>{label}</Text>
  </CocolonPressable>;
}

export default function ModerationActions({ ownerId, targetType, targetId, reportLabel, blockUserId, onBlocked }) {
  const { user, authOwnerGeneration } = useAuth();
  if (!ownerId || user?.id !== ownerId) return null;
  return <ModerationControls key={`${ownerId}:${authOwnerGeneration}:${targetType}:${targetId}:${blockUserId}`}
    ownerId={ownerId} authOwnerGeneration={authOwnerGeneration} targetType={targetType} targetId={targetId}
    reportLabel={reportLabel} blockUserId={blockUserId} onBlocked={onBlocked} />;
}

function ModerationControls({ ownerId, authOwnerGeneration, targetType, targetId, reportLabel, blockUserId, onBlocked }) {
  const { colors, themeName } = useTheme();
  const { typography } = makeUiTokens(colors, themeName);
  const [mode, setMode] = useState(null);
  const [reported, setReported] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const canBlock = blockUserId && blockUserId !== ownerId;
  const complete = () => {
    if (mode === "report") setReported(true);
    else {
      setBlocked(true);
      Alert.alert("ブロックしました", "設定の「ブロックしたユーザー」から解除できます。");
    }
    setMode(null);
    if (mode === "block") onBlocked?.();
  };
  const linkStyle = { color: colors.TEXT_SUBTLE, typography: typography.button };
  return <View>
    {!mode ? <View style={styles.links}>
      {targetType && targetId && !reported && !blocked ? <ActionLink {...linkStyle} label={reportLabel}
        icon="flag-outline" onPress={() => setMode("report")} /> : null}
      {canBlock && !blocked ? <ActionLink {...linkStyle} label="ブロックする"
        icon="ban-outline" onPress={() => setMode("block")} /> : null}
      {reported || blocked ? <Text accessibilityLiveRegion="polite" style={[typography.description, { color: colors.TEXT_ON_LIGHT }]}>
        {blocked ? "ユーザーをブロックしました。" : "通報を受け付けました。"}
      </Text> : null}
    </View> : <ModerationForm mode={mode} ownerId={ownerId} authOwnerGeneration={authOwnerGeneration}
      targetType={targetType} targetId={targetId} blockUserId={blockUserId} reportLabel={reportLabel}
      onClose={() => setMode(null)} onComplete={complete} colors={colors} typography={typography} />}
  </View>;
}

function ModerationForm({ mode, ownerId, authOwnerGeneration, targetType, targetId, blockUserId, reportLabel, onClose, onComplete, colors, typography }) {
  const { scope, isCurrent } = useOwnerRequestScope(ownerId, authOwnerGeneration);
  const [reason, setReason] = useState(null);
  const [details, setDetails] = useState("");
  const [request, setRequest] = useState(null);
  const busyScope = useRef(null);
  const submitting = request?.scope === scope && request.pending;
  const failed = request?.scope === scope && !request.pending;
  const isReport = mode === "report";
  const generated = targetType !== "piece_post" && targetType !== "user";
  const ink = [typography.description, { color: colors.TEXT_ON_LIGHT }];
  const submit = async () => {
    if (!isCurrent(scope) || busyScope.current === scope || (isReport && !reason)) return;
    busyScope.current = scope;
    setRequest({ scope, pending: true });
    try {
      if (isReport) {
        await submitModerationReport({ targetType, targetId, reason, details: details.trim() }, scope.options);
        if (isCurrent(scope)) onComplete();
      } else {
        await setModerationBlock(blockUserId, true, scope.options);
        if (isCurrent(scope)) onComplete();
        publishModerationBlockChange(scope, blockUserId, true);
      }
    } catch {
      if (isCurrent(scope)) setRequest({ scope, pending: false });
    } finally {
      if (busyScope.current === scope) busyScope.current = null;
    }
  };

  return <View style={[styles.form, { borderColor: colors.CARD_BORDER, backgroundColor: colors.FIELD_BG }]}>
    <Text accessibilityRole="header" style={[typography.sectionTitle, { color: colors.TEXT_ON_LIGHT }]}>
      {isReport ? reportLabel : "このユーザーをブロックしますか？"}
    </Text>
    <Text style={ink}>{isReport
      ? generated ? "対象の生成内容と通報理由を運営へ送信します。"
        : "通報したことが相手に通知されることはありません。"
      : "相手とのフォロー関係が解除され、お互いの投稿と感情通知が表示されなくなります。設定から解除できます。"}</Text>
    {isReport ? <>
      <View accessibilityRole="radiogroup" style={styles.reasons}>
        {REASONS.map(([value, label]) => <CocolonPressable key={value} onPress={() => setReason(value)} disabled={submitting}
          accessibilityRole="radio" accessibilityState={{ checked: reason === value, disabled: submitting }}
          style={[styles.option, { borderColor: colors.CARD_BORDER, backgroundColor: reason === value ? colors.SURFACE_TONAL : colors.FIELD_BG }]}>
          <Text style={[typography.button, { color: reason === value ? colors.ON_SURFACE_TONAL : colors.TEXT_ON_LIGHT }]}>{label}</Text>
        </CocolonPressable>)}
      </View>
      <TextInput multiline value={details} onChangeText={setDetails} maxLength={500} editable={!submitting}
        accessibilityLabel="補足（任意）" placeholder="補足（任意）" placeholderTextColor={colors.TEXT_SUBTLE}
        style={[ink, styles.details, { borderColor: colors.CARD_BORDER }]} />
    </> : null}
    {failed ? <Text accessibilityRole="alert" style={ink}>
      {isReport ? "通報結果を確認できませんでした。もう一度お試しください。" : "ブロック結果を確認できませんでした。もう一度お試しください。"}
    </Text> : null}
    <View style={styles.formButtons}>
      <CocolonButton variant="secondary" disabled={submitting} onPress={onClose}>キャンセル</CocolonButton>
      <CocolonButton loading={submitting} disabled={isReport && !reason} onPress={submit}>
        {isReport ? "通報を送信" : "ブロックを確定"}
      </CocolonButton>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  links: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 },
  link: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 5, maxWidth: "100%", paddingVertical: 5 },
  form: { borderWidth: 1, padding: 12, borderRadius: 14, gap: 12 },
  reasons: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  option: { minHeight: 44, justifyContent: "center", paddingHorizontal: 10, borderRadius: 12, borderWidth: 1 },
  details: { minHeight: 66, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1, textAlignVertical: "top" },
  formButtons: { gap: 6 },
});
