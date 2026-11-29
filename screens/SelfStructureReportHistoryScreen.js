import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  NativeModules,
  Linking,
  Share,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import CocolonBackButton from "../components/CocolonBackButton";
import { ScreenUnreadBadge } from "../components/UnreadBadge";
import { apiGet, apiPost } from "../lib/apiClient";
import { SELF_STRUCTURE_WIRE, buildSelfStructureReportDetailPath, buildSelfStructureReportHistoryPath } from "../lib/compat/legacyWireContracts";
import { useTheme } from "../theme/ThemeContext";
import { makeUiTokens } from "../ui/uiTokens";
import { applyTypographyTokens } from "../ui/applyTypographyTokens";
import { useSubscription } from "../SubscriptionContext";
import { useAuth } from '../AuthContext';
import { getEmotionRecordRevision, subscribeEmotionRecordChanges } from '../lib/emotionRecordChanges';
import { fetchMapReadIds } from "../lib/api/reportReadsApi";
import WatashiMapAccessNotice, { useWatashiMapAccess } from "../components/selfStructure/WatashiMapAccessNotice";
import {
  canExportWatashiMapPdf,
  canViewWatashiMapHistory,
  formatWatashiMapReportModeLabel,
  getWatashiMapHistoryLockBody,
  getWatashiMapHistoryLockTitle,
  getWatashiMapHistoryRetentionLabel,
  isWatashiMapSubscriptionRequired,
  normalizeWatashiMapTier,
} from "../components/selfStructure/watashiMapAccessPolicy";

const TYPE_LABEL = Object.freeze({
  monthly: "わたしマップ",
});

const TYPE_JP = Object.freeze({
  monthly: "わたしマップ",
});

const HISTORY_PAGE_LIMIT = 60;

function formatDateJP(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function formatRangeJP(startIso, endIso, reportType) {
  try {
    const s = new Date(startIso);
    const e = new Date(endIso);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return "";

    const md = (d) => `${d.getMonth() + 1}/${d.getDate()}`;

    if (reportType === "monthly") {
      return "";
    }
    return `${md(s)} ～ ${md(e)}`;
  } catch {
    return "";
  }
}

function sanitizeSelfStructureHistoryTitle(title, reportMode = "standard") {
  const raw = String(title || "").trim();
  const fallback = `${formatWatashiMapReportModeLabel(reportMode)}のわたしマップ`;
  if (!raw) return fallback;
  return raw
    .replace(/^自己構造レポート[：:].*$/g, "詳しい自己分析レポート")
    .replace(/自己構造分析レポート[（(]月次[）)]/g, "詳しい自己分析レポート")
    .replace(/自己構造レポート/g, "詳しい自己分析レポート")
    .replace(/自己分析レポート/g, "詳しい自己分析レポート")
    .replace(/自己構造/g, "わたしマップ")
    .replace(/自己分析/g, "わたしマップ");
}

function sanitizeSelfStructureReportText(text) {
  const detailToken = "__COCOLON_DETAIL_SELF_REPORT__";
  return String(text || "")
    .replace(/詳しい自己分析レポート/g, detailToken)
    .replace(/自己構造分析レポート[（(]月次[）)]/g, "詳しい自己分析レポート")
    .replace(/自己構造レポート/g, "詳しい自己分析レポート")
    .replace(/自己分析レポート/g, "詳しい自己分析レポート")
    .replace(/現在の自己分析/g, "今のわたしマップ")
    .replace(/現在の自己構造/g, "今のわたしマップ")
    .replace(/自己構造/g, "わたしマップ")
    .replace(new RegExp(detailToken, "g"), "詳しい自己分析レポート");
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function exportTextToPdf(title, text) {
  const safeTitle = String(title || "report");
  const safeText = String(text || "");

  const RNHTMLtoPDF = NativeModules?.RNHTMLtoPDF;

  const html = `
  <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, "Hiragino Sans", "Noto Sans JP", sans-serif; padding: 18px; }
        h1 { font-size: 18px; margin: 0 0 12px 0; }
        pre { white-space: pre-wrap; font-size: 12px; line-height: 1.5; }
        .meta { font-size: 10px; color: #666; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <h1>${escapeHtml(safeTitle)}</h1>
      <div class="meta">Exported from Cocolon / Watashi Map</div>
      <pre>${escapeHtml(safeText)}</pre>
    </body>
  </html>`;

  if (RNHTMLtoPDF && typeof RNHTMLtoPDF.convert === "function") {
    try {
      const fileName = safeTitle.replace(/[\\\/:*?"<>|]/g, "_").slice(0, 60);

      const res = await RNHTMLtoPDF.convert({
        html,
        fileName: fileName || "report",
        base64: false,
      });

      const filePath = res?.filePath || res?.file || res?.path;
      if (!filePath) {
        Alert.alert("PDF保存", "PDFは生成しましたが保存先の取得に失敗しました。");
        return;
      }

      const uri = String(filePath).startsWith("file://")
        ? String(filePath)
        : `file://${filePath}`;

      try {
        const can = await Linking.canOpenURL(uri);
        if (can) {
          await Linking.openURL(uri);
        } else {
          Alert.alert("PDF保存", `PDFを生成しました。\n保存先: ${uri}`);
        }
      } catch {
        Alert.alert("PDF保存", `PDFを生成しました。\n保存先: ${uri}`);
      }

      return;
    } catch (e) {
      Alert.alert("PDF保存エラー", String(e?.message || e));
      return;
    }
  }

  Alert.alert(
    "PDF保存（セットアップが必要）",
    "この端末環境ではPDF生成モジュールが未導入のため、いったんテキスト共有で保存できます。\n\nPDF保存を有効化したい場合は react-native-html-to-pdf の導入をご検討ください。",
    [
      {
        text: "テキスト共有",
        onPress: async () => {
          try {
            await Share.share({ title: safeTitle, message: safeText });
          } catch (e) {
            Alert.alert("共有エラー", String(e?.message || e));
          }
        },
      },
      { text: "OK" },
    ]
  );
}


// === Read/Unread (report_reads) ===
// Analysis と同じ既読管理テーブルを利用する。
// 既読の判定は report_id で行う（Analysis / Self Structure の report family をまたいでも uuid は衝突しない想定）。
async function markReportAsRead(reportId, owner) {
  if (!reportId) return false;
  try {
    await apiPost("/report-reads/mark", {
      report_id: String(reportId),
      report_table: SELF_STRUCTURE_WIRE.reportFamily.table,
      report_scope: SELF_STRUCTURE_WIRE.reportFamily.scope,
    }, { expectedUserId: owner });
    return true;
  } catch {
    return false;
  }
}

export default function SelfStructureReportHistoryScreen(props) {
  const access = useWatashiMapAccess();
  if (access !== 'allowed' || props.currentMapStatus?.subscriptionRequired) {
    return <WatashiMapAccessNotice checking={access === 'checking'} onBack={props.onBack}
      onOpenSubscription={props.onOpenSubscription} />;
  }
  return <PaidSelfStructureReportHistoryScreen {...props} />;
}

function PaidSelfStructureReportHistoryScreen({
  reportType = "monthly",
  onBack,
  onOpenReport,
  onOpenLatest,
  onOpenSubscription,
  historyReadSnapshot,
  currentMapStatus,
  onHistoryLoaded,
  onReportSeen,
  readStatus,
}) {
  const { themeName, colors } = useTheme();
  const ui = useMemo(() => makeUiTokens(colors, themeName), [colors, themeName]);
  const styles = useMemo(() => createStyles(colors, ui), [colors, ui]);
  const { tier: subscriptionTier, loading: subscriptionLoading } = useSubscription();
  const isDark = themeName === "dark";
  const viewerTier = normalizeWatashiMapTier(subscriptionTier);
  const { session, authOwnerGeneration } = useAuth();
  const owner = session?.user?.id || null;
  const recordRevision = useSyncExternalStore(subscribeEmotionRecordChanges, () => getEmotionRecordRevision(owner));
  const monthJst = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 7);
  const scopeKey = JSON.stringify([owner, authOwnerGeneration, viewerTier, reportType, monthJst, recordRevision,
    currentMapStatus?.accessDenied === true, currentMapStatus?.tier, currentMapStatus?.versionKey]);
  const historyAccessible = canViewWatashiMapHistory(viewerTier);
  const previous = historyReadSnapshot?.current;
  const cachedPage = !subscriptionLoading && historyAccessible && owner && !currentMapStatus?.accessDenied
    && previous?.key === scopeKey ? previous : null;
  const [rows, setRows] = useState(() => cachedPage?.rows || []);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(() => cachedPage?.hasMore || false);
  const [nextOffset, setNextOffset] = useState(() => cachedPage?.nextOffset ?? null);
  const [errorMsg, setErrorMsg] = useState("");
  const [serverLockedKey, setServerLockedKey] = useState(null);
  const [loadedAccess, setLoadedAccess] = useState(() => cachedPage);
  const scopeRef = useRef(scopeKey);
  scopeRef.current = scopeKey;
  const requestRef = useRef(0);
  const openRequestRef = useRef(0);
  const confirmedPageRef = useRef(cachedPage);
  const loadedAccessRef = useRef(loadedAccess);
  loadedAccessRef.current = loadedAccess;
  const historyTier = loadedAccess?.key === scopeKey ? loadedAccess.tier : viewerTier;
  const historyRetentionLabel = useMemo(
    () => getWatashiMapHistoryRetentionLabel(historyTier),
    [historyTier]
  );
  const showHistoryRetentionLabel = !subscriptionLoading && !!historyRetentionLabel;

  const themed = {};

  const title = `${TYPE_LABEL[reportType] || "わたしマップ"}の履歴`;

  const load = useCallback(async ({ append = false, offset = 0 } = {}) => {
    const seq = ++requestRef.current;
    openRequestRef.current += 1;
    const active = () => scopeRef.current === scopeKey && requestRef.current === seq;
    setErrorMsg("");
    if (!owner) {
      setRows([]); setLoading(false); setErrorMsg('ログインしてから、もう一度開いてください。'); return;
    }
    if (!historyAccessible) {
      setRows([]);
      setHasMore(false);
      setNextOffset(null);
      setLoading(false);
      setLoadingMore(false);
      return;
    }
    if (append) setLoadingMore(true);
    else setLoading(true);
    try {
      if (!append) await apiPost('/self-structure/monthly/ensure', {}, { expectedUserId: owner, timeoutMs: 60000 });
      if (!active()) return;
      const readPage = pageOffset => apiGet(
        buildSelfStructureReportHistoryPath({ reportType, limit: HISTORY_PAGE_LIMIT, offset: pageOffset }),
        { expectedUserId: owner, headers: { 'Cache-Control': 'no-store' } }
      );
      let json = await readPage(offset);
      if (!active()) return;
      let resultTier = normalizeWatashiMapTier(json?.subscription_tier || viewerTier);
      if (!canViewWatashiMapHistory(resultTier)) {
        setServerLockedKey(scopeKey);
        return;
      }
      let appendPage = append;
      if (append && loadedAccessRef.current?.key === scopeKey && loadedAccessRef.current.tier !== resultTier) {
        setLoadedAccess(null);
        setRows([]);
        setHasMore(false);
        setNextOffset(null);
        json = await readPage(0);
        if (!active()) return;
        resultTier = normalizeWatashiMapTier(json?.subscription_tier || viewerTier);
        if (!canViewWatashiMapHistory(resultTier)) {
          setServerLockedKey(scopeKey);
          return;
        }
        appendPage = false;
      }
      const baseRows = Array.isArray(json?.items) ? json.items : [];
      const readSet = onHistoryLoaded ? null : await fetchMapReadIds(baseRows.map(r => r.id), { expectedUserId: owner }).catch(() => null);
      if (!active()) return;
      const mapped = baseRows.map((r) => ({
        ...r,
        title: r.source_profile === 'cumulative.v1' ? `${String(r.snapshot_month).slice(0, 4)}年${Number(String(r.snapshot_month).slice(5, 7))}月のわたしマップ` : sanitizeSelfStructureHistoryTitle(r?.title, r?.report_mode),
        report_mode_label: r.source_profile === 'cumulative.v1' ? '' : formatWatashiMapReportModeLabel(r?.report_mode),
        isRead: readSet?.has(r.id) || false,
        readStatusConfirmed: readSet !== null,
      }));
      const priorRows = appendPage && confirmedPageRef.current?.key === scopeKey ? confirmedPageRef.current.rows : [];
      const rowKey = r => `${r.snapshot_month || ''}:${r.id}`;
      const rowsByKey = new Map(priorRows.map(r => [rowKey(r), r]));
      for (const row of mapped) {
        if (!rowsByKey.has(rowKey(row))) rowsByKey.set(rowKey(row), row);
      }
      const page = { key: scopeKey, tier: resultTier, rows: [...rowsByKey.values()],
        hasMore: Boolean(json?.has_more), nextOffset: json?.next_offset == null ? null : Number(json.next_offset) };
      confirmedPageRef.current = page;
      if (historyReadSnapshot && resultTier === viewerTier && json?.subscription_tier === resultTier
          && typeof json?.has_more === 'boolean' && Array.isArray(json?.items)
          && page.rows.every(r => r.source_profile === 'cumulative.v1' && r.id && r.snapshot_month)) {
        historyReadSnapshot.current = page;
      } else if (historyReadSnapshot?.current?.key === scopeKey) {
        historyReadSnapshot.current = null;
      }
      setRows(page.rows);
      setLoadedAccess(page);
      setHasMore(page.hasMore);
      setNextOffset(page.nextOffset);
      if (!appendPage) onHistoryLoaded?.();
    } catch (e) {
      if (!active()) return;
      if (historyReadSnapshot?.current?.key === scopeKey) historyReadSnapshot.current = null;
      if (isWatashiMapSubscriptionRequired(e)) {
        setServerLockedKey(scopeKey);
        return;
      }
      if (!append) setRows([]);
      setHasMore(false);
      setNextOffset(null);
      setErrorMsg(String(e?.message || e));
    } finally {
      if (active()) {
        if (append) setLoadingMore(false);
        else setLoading(false);
      }
    }
  }, [historyAccessible, reportType, scopeKey, owner, viewerTier, historyReadSnapshot, onHistoryLoaded]);

  useEffect(() => {
    if (subscriptionLoading) return;
    const cleanup = () => { requestRef.current += 1; openRequestRef.current += 1; };
    const saved = historyReadSnapshot?.current;
    if (historyAccessible && owner && !currentMapStatus?.accessDenied && saved?.key === scopeKey) {
      confirmedPageRef.current = saved;
      setRows(saved.rows);
      setLoadedAccess(saved);
      setHasMore(saved.hasMore);
      setNextOffset(saved.nextOffset);
      setErrorMsg('');
      setLoading(false);
      return cleanup;
    }
    confirmedPageRef.current = null;
    setRows([]);
    setLoadedAccess(null);
    setHasMore(false);
    setNextOffset(null);
    load({ append: false, offset: 0 });
    return cleanup;
  }, [load, subscriptionLoading, historyReadSnapshot, historyAccessible, owner, currentMapStatus?.accessDenied, scopeKey]);

  const onRefresh = useCallback(async () => {
    if (!historyAccessible) return;
    setRefreshing(true);
    await load({ append: false, offset: 0 });
    setRefreshing(false);
  }, [historyAccessible, load]);

  const loadMore = useCallback(async () => {
    if (loading || refreshing || loadingMore || !hasMore || nextOffset == null) return;
    await load({ append: true, offset: nextOffset });
  }, [loading, refreshing, loadingMore, hasMore, nextOffset, load]);

  const handleOpen = useCallback(
    async (item) => {
      const id = item.id;
      const scope = scopeKey;
      const openSeq = ++openRequestRef.current;
      const stillSelected = () => scopeRef.current === scope && openRequestRef.current === openSeq;
      if (!historyAccessible) {
        if (typeof onOpenLatest === "function") onOpenLatest();
        return;
      }
      if (item.source_profile === 'cumulative.v1' && item.snapshot_month) {
        // The cumulative viewer performs the authorized month-specific detail read.
        if (stillSelected()) onOpenReport?.({ id, source_profile: item.source_profile, snapshot_month: item.snapshot_month });
        return;
      }
      try {
        const json = await apiGet(buildSelfStructureReportDetailPath(id, item.snapshot_month),
          { expectedUserId: session?.user?.id, headers: { 'Cache-Control': 'no-store' } });
        if (!stillSelected()) return;
        const data = json?.item;
        if (!data) {
          Alert.alert("取得エラー", "レポートの取得に失敗しました");
          return;
        }

        const sanitizedData = data.source_profile === 'cumulative.v1'
          ? { id: data.id, source_profile: data.source_profile, snapshot_month: data.snapshot_month } : {
          ...data,
          title: sanitizeSelfStructureHistoryTitle(data?.title, data?.report_mode),
          content_text: sanitizeSelfStructureReportText(data?.content_text),
        };

        try {
          const ok = data.source_profile === 'cumulative.v1' ? false : await markReportAsRead(id, owner);
          if (ok) {
            onReportSeen?.(id);
            setRows((prev) =>
              (prev || []).map((r) =>
                r.id === id ? { ...r, isRead: true } : r
              )
            );
          }
        } catch {
          // no-op
        }

        if (stillSelected() && onOpenReport) onOpenReport(sanitizedData);
      } catch (e) {
        if (stillSelected()) Alert.alert("エラー", String(e?.message || e));
      }
    },
    [historyAccessible, onOpenLatest, onOpenReport, onReportSeen, scopeKey, owner, session?.user?.id]
  );

  const handleExport = useCallback(
    async (id) => {
      if (!canExportWatashiMapPdf(historyTier)) {
        Alert.alert(
          "PDF保存",
          "PDF保存は有料プランで利用できます。",
          [
            { text: "閉じる", style: "cancel" },
            typeof onOpenSubscription === "function" ? { text: "プランを見る", onPress: onOpenSubscription } : null,
          ].filter(Boolean)
        );
        return;
      }
      try {
        const json = await apiGet(buildSelfStructureReportDetailPath(id),
          { expectedUserId: session?.user?.id, headers: { 'Cache-Control': 'no-store' } });
        const data = json?.item;
        if (!data) {
          Alert.alert("取得エラー", "レポートの取得に失敗しました");
          return;
        }

        await exportTextToPdf(
          sanitizeSelfStructureHistoryTitle(data?.title, data?.report_mode) || title,
          sanitizeSelfStructureReportText(data?.content_text)
        );
      } catch (e) {
        Alert.alert("PDF保存エラー", String(e?.message || e));
      }
    },
    [historyTier, onOpenSubscription, session?.user?.id, title]
  );

  const headerLabel = useMemo(() => {
    const jp = TYPE_JP[reportType] || "わたしマップ";
    return `${jp}の履歴`;
  }, [reportType]);

  const listHeader = (<View>
      {/* 履歴保持範囲 */}
      {showHistoryRetentionLabel ? (
        <View style={styles.topActions}>
          <Text
            style={[
              styles.historyRetentionText,
              { color: ui?.text?.primary ?? colors.TEXT_ON_LIGHT },
            ]}
          >
            {historyRetentionLabel}
          </Text>
        </View>
      ) : null}
      <Text style={[styles.historyRetentionText, { color: colors.TEXT_ON_LIGHT, paddingHorizontal: 0 }]}>
        月を選ぶと、その月に保存した当時のマップと現在を見比べられます。プラン変更だけで保存済みの履歴は削除されません。
      </Text>

      {!subscriptionLoading && !historyAccessible ? (
        <View style={[styles.accessCard, isDark && themed.row]}>
          <Text style={[styles.accessTitle, themed.rowTitle]}>
            {getWatashiMapHistoryLockTitle(viewerTier)}
          </Text>
          <Text style={[styles.accessBody, themed.rowMeta]}>
            {getWatashiMapHistoryLockBody(viewerTier)}
          </Text>
          <View style={styles.accessButtonRow}>
            {typeof onOpenLatest === "function" ? (
              <TouchableOpacity style={styles.accessPrimaryButton} activeOpacity={0.85} onPress={onOpenLatest}>
                <Text style={styles.accessPrimaryButtonText}>今のわたしマップを見る</Text>
              </TouchableOpacity>
            ) : null}
            {typeof onOpenSubscription === "function" ? (
              <TouchableOpacity style={styles.accessSecondaryButton} activeOpacity={0.85} onPress={onOpenSubscription}>
                <Text style={[styles.accessSecondaryButtonText, themed.rowMeta]}>プランを見る</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      ) : null}

      {/* エラー */}
      {errorMsg ? <Text style={styles.error}>取得エラー: {errorMsg}</Text> : null}

  </View>);

  if (serverLockedKey === scopeKey) {
    return <WatashiMapAccessNotice onBack={onBack} onOpenSubscription={onOpenSubscription} />;
  }

  return (
    <SafeAreaView edges={["left", "right"]} style={[styles.container, themed.container]}>
      {/* ヘッダー */}
      <View style={[styles.header, themed.header]}>
        <CocolonBackButton
          onPress={onBack}
          style={styles.backBtn}
          accessibilityLabel="わたしマップの履歴から戻る"
        />

        <Text
          style={[styles.headerTitle, themed.headerTitle, { color: colors.TITLE_GOLD }]}
        >
          {headerLabel}
        </Text>

        <View style={styles.headerSide} />
      </View>

      {/* リスト */}
      <FlatList
          ListHeaderComponent={listHeader}
          data={!subscriptionLoading && historyAccessible && loadedAccess?.key === scopeKey ? rows : []}
          keyExtractor={(item) => `${item.snapshot_month || ''}:${item.id}`}
          refreshControl={
            !subscriptionLoading && historyAccessible ? <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.TEXT_ON_LIGHT}
              colors={[colors.TEXT_ON_LIGHT]}
            /> : undefined
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            subscriptionLoading || loading ? <ActivityIndicator accessibilityLabel="履歴を読み込み中" color={colors.TITLE_GOLD} style={{ padding: 24 }} /> : historyAccessible && !errorMsg ? (
              <Text
                style={[
                  { ...ui.typography.description, padding: 16, color: ui?.text?.description ?? colors.TEXT_SUBTLE },
                  themed.listEmptyText,
                ]}
              >
                まだわたしマップの履歴がありません
              </Text>
            ) : null
          }
          renderItem={({ item }) => {
            const isRead = readStatus?.get(item.id) ?? item.isRead;
            return (
              <TouchableOpacity
                style={[styles.row, themed.row, isRead && styles.rowRead]}
                accessibilityRole="button"
                onPress={() => handleOpen(item)}
                activeOpacity={0.85}
              >
                <View style={{ flex: 1 }}>
                  {isRead ? <Text style={[styles.rowMeta, { color: colors.TITLE_GOLD }]}>既読</Text> : null}
                  <View style={styles.rowTitleLine}>
                    <ScreenUnreadBadge visible={(readStatus?.has(item.id) || item.readStatusConfirmed) && !isRead} />
                    <Text style={[styles.rowTitle, themed.rowTitle]}>
                      {item.snapshot_month ? `${item.snapshot_month.slice(0, 4)}年${Number(item.snapshot_month.slice(5, 7))}月` : item.title || title}
                    </Text>
                    {item.report_mode_label ? (
                      <Text style={[styles.modeBadge, themed.rowMeta]}>{item.report_mode_label}</Text>
                    ) : null}
                  </View>
                  {formatRangeJP(item.period_start, item.period_end, reportType) ? (
                    <Text style={[styles.rowSub, themed.rowSub]}>
                      {formatRangeJP(item.period_start, item.period_end, reportType)}
                    </Text>
                  ) : null}
                  <Text style={[styles.rowMeta, themed.rowMeta]}>
                    保存: {formatDateJP(item.captured_at || item.generated_at || item.updated_at || item.period_end)}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={ui?.text?.description ?? colors.TEXT_SUBTLE}
                />
              </TouchableOpacity>
            );
          }}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.listFooter}>
                <ActivityIndicator size="small" color={isDark ? colors.TEXT_ON_LIGHT : undefined} />
              </View>
            ) : !subscriptionLoading && historyAccessible && hasMore ? (
              <TouchableOpacity
                style={styles.loadMoreBtn}
                onPress={loadMore}
                accessibilityRole="button" accessibilityLabel="さらに履歴を読み込む"
                activeOpacity={0.85}
              >
                <Text style={[styles.loadMoreText, themed.rowMeta]}>さらに表示</Text>
              </TouchableOpacity>
            ) : <View style={styles.listFooterSpacer} />
          }
        />
    </SafeAreaView>
  );
}

function createStyles(COLORS, ui) {
  const sectionBorder = ui.sectionFrame?.borderColor ?? COLORS.CARD_BORDER;
  const text = ui?.text || {};
  return StyleSheet.create(applyTypographyTokens({
  listContent: { width: "100%", maxWidth: 680, alignSelf: "center", paddingHorizontal: 20, paddingBottom: 24 },
  container: {
      flex: 1,
      backgroundColor: COLORS.BG_SILVER,
    },
  header: {
      paddingTop: 10,
      paddingHorizontal: 20,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.CARD_BORDER,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
      maxWidth: 640,
      alignSelf: "center",
    },
  backBtn: {
      width: 44,
      alignItems: "flex-start",
      justifyContent: "center",
      minWidth: 44,
      minHeight: 44,
      flexShrink: 0,
    },
  backText: {
      marginLeft: 2,
      color: text.description ?? COLORS.TEXT_SUBTLE,
    },
  headerSide: {
      width: 44,
      flexShrink: 0,
    },
  headerTitle: {
      flex: 1,
      marginHorizontal: 8,
      letterSpacing: 0,
      color: COLORS.TEXT_ON_LIGHT,
      textAlign: "center",
      flexShrink: 1,
      minWidth: 0,
    },

  topActions: {
      paddingHorizontal: 0,
      paddingTop: 16,
      paddingBottom: 12,
      width: "100%",
      maxWidth: 640,
      alignSelf: "center",
    },
  historyRetentionText: {
      marginTop: 0,
      color: COLORS.TEXT_ON_LIGHT,
    },
  error: {
      paddingHorizontal: 0,
      color: COLORS.ERROR,
      width: "100%",
      maxWidth: 640,
      alignSelf: "center",
      paddingVertical: 12,
    },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },

  accessCard: {
      marginHorizontal: 0,
      marginTop: 10,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: sectionBorder,
      borderRadius: 24,
      backgroundColor: COLORS.PANEL_BG,
      padding: 20,
      width: "90%",
      maxWidth: 640,
      alignSelf: "center",
    },
  accessTitle: {
      color: COLORS.TEXT_ON_LIGHT,
    },
  accessBody: {
      marginTop: 8,
      color: COLORS.TEXT_SUBTLE,
    },
  accessButtonRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginTop: 12,
      gap: 8,
    },
  accessPrimaryButton: {
      borderRadius: 24,
      backgroundColor: COLORS.GOLD_BUTTON,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginRight: 0,
      marginBottom: 0,
      minHeight: 44,
      maxWidth: "100%",
      flexShrink: 1,
      alignItems: "center",
      justifyContent: "center",
    },
  accessPrimaryButtonText: {
      color: COLORS.ACCENT_TEXT,
      textAlign: "center",
      flexShrink: 1,
    },
  accessSecondaryButton: {
      borderRadius: 24,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      backgroundColor: COLORS.SURFACE_TONAL,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 0,
      minHeight: 44,
      maxWidth: "100%",
      flexShrink: 1,
      alignItems: "center",
      justifyContent: "center",
    },
  accessSecondaryButtonText: {
      color: COLORS.ON_SURFACE_TONAL,
      textAlign: "center",
      flexShrink: 1,
    },

  row: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: sectionBorder,
      width: "100%",
      maxWidth: 640,
      alignSelf: "center",
      minHeight: 44,
      backgroundColor: COLORS.PANEL_BG,
      gap: 12,
      borderWidth: 1, borderColor: sectionBorder, borderRadius: 24, marginBottom: 12,
    },
  rowRead: {

    },
  rowTitleLine: {
      flexDirection: "column",
      alignItems: "flex-start",
      marginRight: 8,
      gap: 8,
    },
  rowTitle: {
      color: COLORS.TEXT_ON_LIGHT,
      flexShrink: 1,
      minWidth: 0,
    },
  modeBadge: {
      borderRadius: 12,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      paddingHorizontal: 10,
      paddingVertical: 4,
      color: COLORS.ON_SURFACE_TONAL,
      maxWidth: "100%",
      alignSelf: "flex-start",
      backgroundColor: COLORS.SURFACE_TONAL,
    },
  rowSub: {
      marginTop: 4,
      color: COLORS.TEXT_SUBTLE,
    },
  rowMeta: {
      marginTop: 4,
      color: COLORS.TEXT_SUBTLE,
    },
  listFooter: { paddingVertical: 16, alignItems: "center", justifyContent: "center" },
  listFooterSpacer: { height: 12 },
  loadMoreBtn: {
      marginHorizontal: 0,
      marginTop: 8,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      borderRadius: 24,
      paddingVertical: 12,
      alignItems: "center",
      justifyContent: "center",
      width: "90%",
      maxWidth: 520,
      alignSelf: "center",
      minHeight: 44,
      backgroundColor: COLORS.SURFACE_TONAL,
      paddingHorizontal: 16,
    },
  loadMoreText: {
      color: COLORS.ON_SURFACE_TONAL,
      textAlign: "center",
      flexShrink: 1,
    },

  iconBtn: {
      marginLeft: 10,
      marginRight: 10,
      paddingHorizontal: 8,
      paddingVertical: 6,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      backgroundColor: COLORS.PANEL_BG,
      alignItems: "center",
      justifyContent: "center",
      minWidth: 44,
      minHeight: 44,
    },
  iconBtnText: {
      marginTop: 2,
      color: COLORS.TEXT_ON_LIGHT,
      textAlign: "center",
    },
  }, ui, {"backText":"button","headerTitle":"screenTitle","historyRetentionText":"description","error":"body","accessTitle":"sectionTitle","accessBody":"body","accessPrimaryButtonText":"button","accessSecondaryButtonText":"button","rowTitle":"body","modeBadge":"description","rowSub":"description","rowMeta":"meta","loadMoreText":"button","iconBtnText":"button"}));
}

