import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useAuth } from "../../AuthContext";
import { useSubscription } from "../../SubscriptionContext";
import CocolonPressable from "../../components/CocolonPressable";
import {
  buildKokoroGraphReport, buildKokoroGraphReportHtml, formatKokoroReportDate, initialKokoroReportRange,
  isKokoroReportRange, kokoroReportMonth, kokoroReportSourceRevision, lastKokoroReportDate,
} from "../../features/analysis/kokoroGraphPdf";
import { saveAnalysisPdf } from "../../features/analysis/shareAnalysisPdf";
import { useOwnerRequestScope } from "../../hooks/useOwnerRequestScope";
import { getEmotionRecordRevision } from "../../lib/emotionRecordChanges";
import { applyTypographyTokens } from "../../ui/applyTypographyTokens";
import { useKokoroWeather } from "../analysis/useKokoroWeather";
import KokoroReportCalendar from "./KokoroReportCalendar";

export default function KokoroGraphReport({ initialDate, availability, onClose, colors, ui, refreshRevision, currentPeriodRevisions }) {
  const [range, setRange] = useState(() => initialKokoroReportRange(initialDate, availability));
  const [calendarMonth, setCalendarMonth] = useState(() => kokoroReportMonth(initialDate));
  const [selecting, setSelecting] = useState("start");
  const [saving, setSaving] = useState(false);
  const [savedVersion, setSavedVersion] = useState(null);
  const [saveError, setSaveError] = useState(false);
  const savingRef = useRef(false);
  const mounted = useRef(false);
  const latest = useRef(null);
  const ownerAtOpen = useRef(null);
  const { user, authOwnerGeneration } = useAuth();
  const { scope, isCurrent } = useOwnerRequestScope(user?.id, authOwnerGeneration);
  const { tier, planCode, entitlementStatus, expiresAt } = useSubscription();
  const focused = useIsFocused();
  const { startDate, endDate } = range;
  const validRange = isKokoroReportRange(range, availability);
  const sourceRevision = kokoroReportSourceRevision(range, currentPeriodRevisions);
  const { data, loading, error, retry, recordsRevision } = useKokoroWeather("month", null, refreshRevision, validRange, focused, null,
    { includeRecords: true, startDate, endDate, sourceRevision });
  const report = useMemo(() => buildKokoroGraphReport(data, range), [data, range]);
  const dataRevision = data?.revision;
  const exportTarget = useMemo(() => ({ scope, report, recordsRevision, sourceRevision, dataRevision, tier, planCode, entitlementStatus, expiresAt }),
    [scope, report, recordsRevision, sourceRevision, dataRevision, tier, planCode, entitlementStatus, expiresAt]);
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
  const openField = field => {
    if (savingRef.current || (field === "end" && !startDate)) return;
    setSelecting(field);
    setCalendarMonth(kokoroReportMonth(field === "start" ? startDate : endDate || startDate) || calendarMonth);
  };
  const endpoint = selecting === "end";
  const maxEndDate = lastKokoroReportDate(startDate);
  const calendarMin = endpoint ? startDate : availability.minDate;
  const calendarMax = endpoint && maxEndDate && maxEndDate < availability.maxDate ? maxEndDate : availability.maxDate;
  const chooseDate = date => {
    if (savingRef.current || (calendarMin && date < calendarMin) || date > calendarMax) return;
    latest.current = null;
    setSaveError(false);
    setSavedVersion(null);
    if (endpoint) {
      const next = { startDate, endDate: date };
      if (isKokoroReportRange(next, availability)) setRange(next);
    } else {
      setRange({ startDate: date, endDate: null });
      setSelecting("end");
    }
  };
  const save = async () => {
    const selected = latest.current;
    if (!selected?.report || !isCurrent(selected.scope) || savingRef.current) return;
    const canShare = () => latest.current === selected && isCurrent(selected.scope) &&
      getEmotionRecordRevision(selected.scope.owner) === selected.recordsRevision;
    if (!canShare()) return;
    savingRef.current = true;
    setSaving(true);
    setSavedVersion(null);
    setSaveError(false);
    try {
      const stored = await saveAnalysisPdf({
        html: buildKokoroGraphReportHtml(selected.report),
        fileName: `kokoro-graph-${selected.report.startDate}-to-${selected.report.endDate}`,
        canShare,
      });
      if (mounted.current && stored) setSavedVersion({ recordsRevision: selected.recordsRevision,
        sourceRevision: selected.sourceRevision, dataRevision: selected.dataRevision });
    } catch {
      if (canShare()) setSaveError(true);
    } finally {
      savingRef.current = false;
      if (mounted.current) setSaving(false);
    }
  };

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
              <CocolonPressable containerStyle={styles.dateFieldSlot}
                style={[styles.dateField, selecting === "start" && styles.activeField]}
                accessibilityRole="button" accessibilityLabel={`開始日 ${formatKokoroReportDate(startDate) || "未選択"}`}
                accessibilityState={{ selected: selecting === "start", disabled: saving }}
                disabled={saving} onPress={() => openField("start")}>
                <Text style={styles.detail}>開始日</Text>
                <Text style={styles.dateValue}>{formatKokoroReportDate(startDate) || "日付を選択"}</Text>
              </CocolonPressable>
              <CocolonPressable containerStyle={styles.dateFieldSlot}
                style={[styles.dateField, selecting === "end" && styles.activeField]}
                accessibilityRole="button" accessibilityLabel={`終了日 ${formatKokoroReportDate(endDate) || "未選択"}`}
                accessibilityState={{ selected: selecting === "end", disabled: !startDate || saving }}
                disabled={!startDate || saving} onPress={() => openField("end")}>
                <Text style={styles.detail}>終了日</Text>
                <Text style={styles.dateValue}>{formatKokoroReportDate(endDate) || "日付を選択"}</Text>
              </CocolonPressable>
            </View>
            <Text style={styles.detail}>開始日と終了日を含めて31日間まで選べます。</Text>
            <KokoroReportCalendar month={calendarMonth} onMonthChange={setCalendarMonth}
              startDate={startDate} endDate={endDate} minDate={calendarMin} maxDate={saving ? null : calendarMax}
              selecting={selecting} onDatePress={chooseDate} colors={colors} ui={ui} />
            {!validRange && endDate ? <Text style={styles.detail}>閲覧できる範囲で日付を選び直してください。</Text> : null}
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
          <Text style={styles.detail}>選んだ期間の感情の強さの推移、週ごとの集計、日ごとの記録を1つのPDFにまとめます。</Text>
          {savedVersion !== null ? <Text accessibilityLiveRegion="polite" style={styles.detail}>
            {savedVersion.recordsRevision === getEmotionRecordRevision(scope.owner) &&
              (savedVersion.sourceRevision === sourceRevision || (dataRevision && savedVersion.dataRevision === dataRevision))
              ? "PDFを保存しました。" : "更新前の記録でPDFを保存しました。"}
          </Text> : null}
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
    dateFieldSlot: { flex: 1, minWidth: 0 },
    dateField: { minHeight: 52, paddingVertical: 7, paddingHorizontal: 4,
      borderRadius: 12, borderWidth: 1, borderColor: colors.CARD_BORDER },
    activeField: { borderColor: colors.TITLE_GOLD, backgroundColor: colors.SURFACE_TONAL },
    dateValue: { color: colors.TEXT_ON_LIGHT, marginHorizontal: 8 },
    body: { color: colors.TEXT_ON_LIGHT, marginHorizontal: 8 },
    detail: { color: colors.TEXT_SUBTLE, marginHorizontal: 8 },
    control: { minWidth: 44, minHeight: 44, justifyContent: "center", alignItems: "center" },
    link: { color: colors.TITLE_GOLD },
    save: { minHeight: 48, borderRadius: 24, justifyContent: "center", alignItems: "center",
      backgroundColor: colors.GOLD_BUTTON, borderColor: colors.GOLD_BUTTON_BORDER, borderWidth: 1, paddingHorizontal: 12 },
    disabled: { opacity: 0.5 },
    saveText: { color: colors.ACCENT_TEXT, textAlign: "center" },
  }, ui, { title: "sectionTitle", dateValue: "button", body: "description", detail: "meta", link: "button", saveText: "button" }));
}
