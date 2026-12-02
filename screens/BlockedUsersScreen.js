import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, Text, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";

import { useAuth } from "../AuthContext";
import CocolonButton from "../components/CocolonButton";
import { useOwnerRequestScope } from "../hooks/useOwnerRequestScope";
import { getModerationBlocks, publishModerationBlockChange, setModerationBlock } from "../lib/moderationApi";
import { AnalysisMenuScroll, AnalysisSubHeader, useAnalysisMenuStyles } from "./AnalysisMenuCommon";

const TITLE = "ブロックしたユーザー";

export default function BlockedUsersScreen({ navigation }) {
  const focused = useIsFocused();
  const { user, authOwnerGeneration } = useAuth();
  const { colors, ui } = useAnalysisMenuStyles();
  const { scope, isCurrent } = useOwnerRequestScope(focused ? user?.id : null, authOwnerGeneration);
  const [result, setResult] = useState(null);
  const [action, setAction] = useState(null);
  const pending = useRef(null);
  const latestLoad = useRef(null);
  const current = result?.scope === scope ? result : null;
  const activeAction = action?.scope === scope ? action : null;
  const load = useCallback(async () => {
    if (!isCurrent(scope)) return;
    const request = {};
    latestLoad.current = request;
    setResult({ scope });
    try {
      const data = await getModerationBlocks(scope.options);
      if (!Array.isArray(data?.items)) throw new Error("moderation_blocks_unavailable");
      if (isCurrent(scope) && latestLoad.current === request) setResult({ scope, items: data.items });
    } catch {
      if (isCurrent(scope) && latestLoad.current === request) setResult({ scope, failed: true });
    }
  }, [scope, isCurrent]);
  useEffect(() => { void load(); }, [load]);

  const unblock = async (target) => {
    if (!isCurrent(scope) || pending.current === scope) return;
    pending.current = scope;
    setAction({ scope, id: target.user_id, pending: true });
    try {
      await setModerationBlock(target.user_id, false, scope.options);
      publishModerationBlockChange(scope, target.user_id, false);
      if (!isCurrent(scope)) return;
      setResult(previous => previous?.scope === scope && previous.items
        ? { scope, items: previous.items.filter(item => item.user_id !== target.user_id) } : previous);
      setAction({ scope, message: "ブロックを解除しました。" });
    } catch {
      if (isCurrent(scope)) setAction({ scope, message: "解除結果を確認できませんでした。もう一度お試しください。", failed: true });
    } finally {
      if (pending.current === scope) pending.current = null;
    }
  };
  const confirmUnblock = (target, name) => Alert.alert("ブロックを解除", `${name}のブロックを解除しますか？`, [
    { text: "キャンセル", style: "cancel" },
    { text: "解除する", onPress: () => void unblock(target) },
  ]);
  const ink = [ui.typography.description, { color: colors.TEXT_ON_LIGHT }];

  return <AnalysisMenuScroll>
    <AnalysisSubHeader title={TITLE} onBack={() => navigation.goBack()} />
    {current?.failed ? <View style={{ gap: 8 }}>
      <Text style={ink} accessibilityRole="alert">ブロックしたユーザーを読み込めませんでした。</Text>
      <CocolonButton variant="secondary" onPress={load}>もう一度読み込む</CocolonButton>
    </View> : !current?.items ? <ActivityIndicator color={colors.TITLE_GOLD} accessibilityLabel="ブロックしたユーザーを確認中" />
      : current.items.length === 0 ? <Text style={ink}>ブロックしたユーザーはいません。</Text> : null}
    {activeAction?.message ? <Text style={ink} accessibilityLiveRegion="polite"
      accessibilityRole={activeAction.failed ? "alert" : undefined}>{activeAction.message}</Text> : null}
    {current?.items?.map(target => {
      const name = target.display_name || "ユーザー";
      return <View key={target.user_id} style={{ gap: 8, padding: 12, marginTop: 8, borderRadius: 16, borderWidth: 1,
        borderColor: colors.CARD_BORDER, backgroundColor: colors.FIELD_BG }}>
        <Text style={[ui.typography.body, { color: colors.TEXT_ON_LIGHT }]}>{name}</Text>
        <CocolonButton variant="secondary" accessibilityLabel={`${name}のブロックを解除`}
          loading={activeAction?.pending && activeAction.id === target.user_id} disabled={!!activeAction?.pending}
          onPress={() => confirmUnblock(target, name)}>解除する</CocolonButton>
      </View>;
    })}
  </AnalysisMenuScroll>;
}
