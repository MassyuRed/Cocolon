import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useAuth } from "../../AuthContext";
import { useSubscription } from "../../SubscriptionContext";
import CocolonPressable from "../../components/CocolonPressable";
import { buildKokoroGraphReport, buildKokoroGraphReportHtml } from "../../features/analysis/kokoroGraphPdf";
import { saveAnalysisPdf } from "../../features/analysis/shareAnalysisPdf";
import { useOwnerRequestScope } from "../../hooks/useOwnerRequestScope";
import { getEmotionRecordRevision } from "../../lib/emotionRecordChanges";
import { applyTypographyTokens } from "../../ui/applyTypographyTokens";
import { useKokoroWeather } from "../analysis/useKokoroWeather";

export default function KokoroGraphReport({ initialMonth, onClose, colors, ui, refreshRevision }) {
  const [month, setMonth] = useState(initialMonth);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const savingRef = useRef(false);
  const mounted = useRef(false);
  const latest = useRef(null);
  const ownerAtOpen = useRef(null);
  const { user, authOwnerGeneration } = useAuth();
  const { scope, isCurrent } = useOwnerRequestScope(user?.id, authOwnerGeneration);
  const { tier, planCode, entitlementStatus, expiresAt } = useSubscription();
  const focused = useIsFocused();
  const { data, loading, error, retry } = useKokoroWeather("month", month, refreshRevision, true, focused, null,
    { includeRecords: true });
  const report = useMemo(() => buildKokoroGraphReport(data, month), [data, month]);
  const exportTarget = useMemo(() => ({ scope, report, tier, planCode, entitlementStatus, expiresAt }),
    [scope, report, tier, planCode, entitlementStatus, expiresAt]);
  const styles = useMemo(() => makeStyles(colors, ui), [colors, ui]);

  useLayoutEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useLayoutEffect(() => {
    const owner = { id: scope.owner, generation: scope.generation };
    if (ownerAtOpen.current === null) ownerAtOpen.current = owner;
    if (!owner.id || owner.id !== ownerAtOpen.current.id || owner.generation !== ownerAtOpen.current.generation) {
      latest.current = null;
      onClose();
      return undefined;
    }
    latest.current = focused ? exportTarget : null;
    return () => { latest.current = null; };
  }, [exportTarget, focused, onClose, scope]);

  const close = () => {
    latest.current = null;
    onClose();
  };
  const move = anchor => {
    if (!anchor || savingRef.current) return;
    latest.current = null;
    setSaveError(false);
    setSaved(false);
    setMonth(anchor);
  };
  const save = async () => {
    const selected = latest.current;
    if (!selected?.report || !isCurrent(selected.scope) || savingRef.current) return;
    const recordsRevision = getEmotionRecordRevision(selected.scope.owner);
    const canShare = () => latest.current === selected && isCurrent(selected.scope) &&
      getEmotionRecordRevision(selected.scope.owner) === recordsRevision &&
      !(selected.tier !== "free" && selected.expiresAt && Date.parse(selected.expiresAt) <= Date.now());
    if (!canShare()) return;
    savingRef.current = true;
    setSaving(true);
    setSaved(false);
    setSaveError(false);
    try {
      const stored = await saveAnalysisPdf({
        html: buildKokoroGraphReportHtml(selected.report),
        fileName: `kokoro-graph-${selected.report.month.slice(0, 7)}`,
        canShare,
      });
      if (mounted.current && stored) setSaved(true);
    } catch {
      if (canShare()) setSaveError(true);
    } finally {
      savingRef.current = false;
      if (mounted.current) setSaving(false);
    }
  };

  const monthLabel = `${month.slice(0, 4)}年${Number(month.slice(5, 7))}月`;
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.row}>
            <Text style={styles.title} accessibilityRole="header">こころグラフのレポート</Text>
            <CocolonPressable style={styles.control} accessibilityRole="button" accessibilityLabel="閉じる" onPress={close}>
              <Ionicons name="close" size={21} color={colors.TITLE_GOLD} />
            </CocolonPressable>
          </View>
          <View style={styles.card}>
            <View style={styles.row}>
              <CocolonPressable style={styles.control} accessibilityRole="button" accessibilityLabel="レポートの前月"
                disabled={!report?.previousAnchor || saving} onPress={() => move(report?.previousAnchor)}>
                <Ionicons name="chevron-back" size={19} color={report?.previousAnchor ? colors.TITLE_GOLD : colors.TEXT_SUBTLE} />
              </CocolonPressable>
              <Text style={styles.month}>{monthLabel}</Text>
              <CocolonPressable style={styles.control} accessibilityRole="button" accessibilityLabel="レポートの翌月"
                disabled={!report?.nextAnchor || saving} onPress={() => move(report?.nextAnchor)}>
                <Ionicons name="chevron-forward" size={19} color={report?.nextAnchor ? colors.TITLE_GOLD : colors.TEXT_SUBTLE} />
              </CocolonPressable>
            </View>
            {loading ? <ActivityIndicator color={colors.TITLE_GOLD} accessibilityLabel="レポートを読み込んでいます" /> :
              report ? <>
                <Text style={styles.body}>{report.range}（日本時間）</Text>
                <Text style={styles.detail}>集計対象 {report.coverage}</Text>
                <Text style={styles.detail}>{report.recordedDays}日・{report.inputCount}件の記録</Text>
              </> : error || data ? <>
                <Text style={styles.body}>レポートの記録を読み込めませんでした。</Text>
                <CocolonPressable style={styles.control} accessibilityRole="button" onPress={retry}>
                  <Text style={styles.link}>もう一度読み込む</Text>
                </CocolonPressable>
              </> : null}
          </View>
          <Text style={styles.detail}>月の全体像、週ごとの感情と強さ、日ごとの記録が1つのPDFにまとまります。</Text>
          {saved ? <Text accessibilityLiveRegion="polite" style={styles.detail}>PDFを保存しました。</Text> : null}
          {saveError ? <Text accessibilityLiveRegion="polite" style={styles.detail}>PDFを保存できませんでした。もう一度お試しください。</Text> : null}
          <CocolonPressable style={[styles.save, (!report || saving) && styles.disabled]} accessibilityRole="button"
            accessibilityLabel="この期間をPDFで保存"
            accessibilityState={{ disabled: !report || saving, busy: saving }} disabled={!report || saving} onPress={save}>
            <Text style={styles.saveText}>{saving ? "PDFを作成しています" : "この期間をPDFで保存"}</Text>
          </CocolonPressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

function makeStyles(colors, ui) {
  return StyleSheet.create(applyTypographyTokens({
    screen: { flex: 1, backgroundColor: colors.BG_SILVER },
    content: { padding: 20, alignSelf: "center", maxWidth: 640, width: "100%", gap: 14 },
    card: { backgroundColor: colors.FIELD_BG, borderRadius: 24, padding: 12, gap: 8, ...ui?.sectionFrame },
    row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
    title: { color: colors.TEXT_ON_LIGHT, flex: 1 },
    month: { color: colors.TEXT_ON_LIGHT, textAlign: "center", flex: 1 },
    body: { color: colors.TEXT_ON_LIGHT, marginHorizontal: 8 },
    detail: { color: colors.TEXT_SUBTLE, marginHorizontal: 8 },
    control: { minWidth: 44, minHeight: 44, justifyContent: "center", alignItems: "center" },
    link: { color: colors.TITLE_GOLD },
    save: { minHeight: 48, borderRadius: 24, justifyContent: "center", alignItems: "center",
      backgroundColor: colors.GOLD_BUTTON, borderColor: colors.GOLD_BUTTON_BORDER, borderWidth: 1, paddingHorizontal: 12 },
    disabled: { opacity: 0.5 },
    saveText: { color: colors.ACCENT_TEXT, textAlign: "center" },
  }, ui, { title: "sectionTitle", month: "sectionTitle", body: "description", detail: "meta", link: "button", saveText: "button" }));
}
