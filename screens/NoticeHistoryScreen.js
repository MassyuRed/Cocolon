import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";

import { useTheme } from "../theme/ThemeContext";
import { useAuth } from "../AuthContext";
import { useSubscription } from "../SubscriptionContext";
import { canOpenDeepInsightRoute, getDeepInsightTier } from "../features/home/deepInsightAccess";
import { useOwnerRequestScope } from "../hooks/useOwnerRequestScope";
import { makeUiTokens } from "../ui/uiTokens";
import { applyTypographyTokens } from "../ui/applyTypographyTokens";
import CocolonBackButton from "../components/CocolonBackButton";
import CocolonButton from "../components/CocolonButton";
import CocolonPressable from "../components/CocolonPressable";
import NoticeRichText from "../components/NoticeRichText";
import UnreadBadge from "../components/UnreadBadge";
import { publishNoticeReadChange, subscribeNoticeReadChanges } from "../lib/noticeReadChanges";
import { NOTICE_UNREAD_POLL_MS } from "../navigation/navigationConstants";
import {
  filterNoticeDeepInsightActions,
  getNoticeButtonActions,
  openNoticeAction,
} from "../lib/noticeActionRuntime";
import {
  getNoticesHistory,
  markNoticesRead,
} from "../lib/noticeApi";

const HISTORY_PAGE_LIMIT = 50;
const EMPTY_HISTORY = { items: [], hasMore: false, nextOffset: null, unreadCount: 0 };
const INPUT_STACK_ROUTES = new Set(["Input", "InputHistory", "DeepInsight", "TutorialIntro"]);

function formatNoticeDateLabel(value) {
  const raw = String(value || "").trim();
  if (!raw) return "—";
  try {
    const dt = new Date(raw);
    if (Number.isNaN(dt.getTime())) return raw;
    const yyyy = dt.getFullYear();
    const mm = `${dt.getMonth() + 1}`.padStart(2, "0");
    const dd = `${dt.getDate()}`.padStart(2, "0");
    return `${yyyy}.${mm}.${dd}`;
  } catch {
    return raw;
  }
}

function formatNoticeDateTimeLabel(value) {
  const raw = String(value || "").trim();
  if (!raw) return "—";
  try {
    const dt = new Date(raw);
    if (Number.isNaN(dt.getTime())) return raw;
    const yyyy = dt.getFullYear();
    const mm = `${dt.getMonth() + 1}`.padStart(2, "0");
    const dd = `${dt.getDate()}`.padStart(2, "0");
    const hh = `${dt.getHours()}`.padStart(2, "0");
    const mi = `${dt.getMinutes()}`.padStart(2, "0");
    return `${yyyy}.${mm}.${dd} ${hh}:${mi}`;
  } catch {
    return raw;
  }
}

export default function NoticeHistoryScreen({ navigation, route, fromSettings = false }) {
  const { user, authOwnerGeneration, screenReadCache } = useAuth();
  const { tier, loading: subscriptionLoading, ownerId: subscriptionOwnerId } = useSubscription();
  const deepInsightTier = getDeepInsightTier(tier, subscriptionLoading, user?.id, subscriptionOwnerId);
  const deepInsightTierRef = useRef(null);
  deepInsightTierRef.current = deepInsightTier;
  const { scope: ownerRequest, isCurrent: isOwnerCurrent } = useOwnerRequestScope(user?.id, authOwnerGeneration);
  const { colors, themeName } = useTheme();
  const ui = useMemo(() => makeUiTokens(colors, themeName), [colors, themeName]);
  const styles = useMemo(() => createStyles(colors, ui), [colors, ui]);
  const isDark = themeName === "dark";
  const isIOS = Platform.OS === "ios";

  const returnCache = fromSettings ? screenReadCache : null;
  const [loadedHistory, setLoadedHistory] = useState(null);
  const snapshotRef = useRef(null);
  const wasRead = useMemo(() => new Map(), [ownerRequest.owner, ownerRequest.generation]);
  const matchesOwner = value => !!ownerRequest.owner && value?.owner === ownerRequest.owner &&
    value.generation === ownerRequest.generation;
  const retained = matchesOwner(loadedHistory) ? loadedHistory
    : matchesOwner(returnCache?.noticeHistory) ? returnCache.noticeHistory : null;
  const { items, hasMore, nextOffset, unreadCount } = retained ?? EMPTY_HISTORY;
  snapshotRef.current = retained;
  const [loading, setLoading] = useState(!retained);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const handledOpenKeyRef = useRef("");
  const historyRequestRef = useRef(null);
  const loadSequenceRef = useRef(0);
  const readInProgress = useRef(null);
  const hasCurrentHistory = !!retained;

  const requestedOpenId = String(route?.params?.open_notice_id || "").trim();
  const requestedOpenAt = String(route?.params?.open_notice_at || "").trim();
  const requestedOpenKey = requestedOpenId ? `${requestedOpenId}:${requestedOpenAt}` : "";

  const mergeRows = useCallback((prevRows, nextRows) => {
    const seen = new Set(prevRows.map((item) => String(item?.notice_id || "")));
    const merged = [...prevRows];
    for (const row of nextRows) {
      const id = String(row?.notice_id || "");
      if (!id || seen.has(id)) continue;
      seen.add(id);
      merged.push(row);
    }
    return merged;
  }, []);

  const saveSnapshot = useCallback(snapshot => {
    const next = { ...snapshot, owner: ownerRequest.owner, generation: ownerRequest.generation };
    snapshotRef.current = next;
    if (returnCache) returnCache.noticeHistory = next;
    setLoadedHistory(next);
  }, [ownerRequest.owner, ownerRequest.generation, returnCache]);

  const applyReadReceipt = useCallback(change => {
    if (change.ownerId !== ownerRequest.owner || change.generation !== ownerRequest.generation ||
        !isOwnerCurrent(ownerRequest)) return;
    const ids = new Set(change.noticeIds);
    ids.forEach(id => wasRead.set(id, change.readAt));
    const latest = snapshotRef.current;
    if (!latest) return;
    const nextItems = latest.items.map(item => ids.has(String(item.notice_id)) && !item.is_read
      ? { ...item, is_read: true, read_at: item.read_at || change.readAt }
      : item);
    const updatedRows = nextItems.filter((item, index) => item !== latest.items[index]).length;
    const nextCount = Number.isInteger(change.unreadCount) ? change.unreadCount : latest.unreadCount - updatedRows;
    if (updatedRows || latest.unreadCount !== nextCount) {
      saveSnapshot({ ...latest, items: nextItems, unreadCount: Math.max(0, nextCount) });
    }
  }, [isOwnerCurrent, ownerRequest, saveSnapshot, wasRead]);

  useEffect(() => subscribeNoticeReadChanges(applyReadReceipt), [applyReadReceipt]);

  const load = useCallback(async ({ append = false, offset = 0, quiet = false } = {}) => {
    if (!isOwnerCurrent(ownerRequest)) return;
    const sequence = ++loadSequenceRef.current;
    readInProgress.current = sequence;
    const isFresh = () => isOwnerCurrent(ownerRequest) && sequence === loadSequenceRef.current;
    setLoadError(null);
    if (append) setLoadingMore(true);
    else {
      setLoadingMore(false);
      setLoading(!quiet);
    }
    try {
      const keepThrough = !append && quiet ? snapshotRef.current?.items.length || 0 : 0;
      let items = append ? snapshotRef.current?.items || [] : [];
      let pageOffset = offset;
      let hasMore, nextOffset, unreadCount;
      do {
        const json = await getNoticesHistory({ limit: HISTORY_PAGE_LIMIT, offset: pageOffset }, ownerRequest.options);
        if (!isFresh()) return;
        if (json?.feature_enabled === false) {
          saveSnapshot(EMPTY_HISTORY);
          return;
        }
        const rows = Array.isArray(json?.items) ? json.items : [];
        items = mergeRows(items, rows);
        nextOffset = Number(json?.next_offset) || null;
        hasMore = !!json?.has_more && nextOffset > pageOffset;
        unreadCount = Math.max(0, Number(json?.unread_count) || 0);
        pageOffset = nextOffset;
      } while (hasMore && pageOffset < keepThrough);
      // A response already in flight can predate a confirmed read receipt.
      const refreshed = items.map(item => {
        const readAt = wasRead.get(String(item.notice_id));
        if (!readAt || item.is_read) return item;
        unreadCount -= 1;
        return { ...item, is_read: true, read_at: item.read_at || readAt };
      });
      saveSnapshot({ items: refreshed, hasMore, nextOffset, unreadCount: Math.max(0, unreadCount) });
    } catch (e) {
      if (!isFresh()) return;
      console.warn("NoticeHistoryScreen: load failed", e);
      if (e?.status >= 400 && e.status < 500) {
        saveSnapshot(EMPTY_HISTORY);
        if (returnCache) returnCache.noticeHistory = null;
      }
      setLoadError(append ? "more" : "initial");
    } finally {
      if (readInProgress.current === sequence) readInProgress.current = null;
      if (!isFresh()) return;
      if (append) setLoadingMore(false);
      else setLoading(false);
    }
  }, [mergeRows, ownerRequest, isOwnerCurrent, returnCache, saveSnapshot, wasRead]);

  useFocusEffect(useCallback(() => {
    if (!isOwnerCurrent(ownerRequest)) return undefined;
    const timer = setInterval(() => {
      if (!readInProgress.current) void load({ quiet: true });
    }, NOTICE_UNREAD_POLL_MS);
    return () => clearInterval(timer);
  }, [isOwnerCurrent, ownerRequest, load]));

  useEffect(() => {
    const previous = historyRequestRef.current;
    const newScope = previous?.scope !== ownerRequest;
    historyRequestRef.current = { scope: ownerRequest, openKey: requestedOpenKey };
    if (newScope && (previous?.scope.owner !== ownerRequest.owner ||
        previous?.scope.generation !== ownerRequest.generation)) {
      setExpandedId(null);
      handledOpenKeyRef.current = "";
    }
    const missingRequestedNotice = requestedOpenKey && previous?.openKey !== requestedOpenKey &&
      !items.some(item => String(item?.notice_id || "") === requestedOpenId);
    if (newScope || missingRequestedNotice) void load({ quiet: hasCurrentHistory && !missingRequestedNotice });
  }, [hasCurrentHistory, items, load, ownerRequest, requestedOpenId, requestedOpenKey]);

  const markReadForIds = useCallback(async (noticeIds) => {
    if (!isOwnerCurrent(ownerRequest)) return;
    const ids = (noticeIds || []).map((value) => String(value || "").trim()).filter(Boolean);
    if (!ids.length) return;

    const unreadBefore = new Set(
      (items || [])
        .filter((item) => !item?.is_read)
        .map((item) => String(item?.notice_id || "")),
    );
    const targetUnreadIds = ids.filter((id) => unreadBefore.has(id));
    if (!targetUnreadIds.length) return;

    const readAt = new Date().toISOString();
    try {
      const res = await markNoticesRead({ notice_ids: targetUnreadIds }, ownerRequest.options);
      if (!isOwnerCurrent(ownerRequest)) return;
      publishNoticeReadChange({
        ownerId: ownerRequest.owner,
        generation: ownerRequest.generation,
        noticeIds: targetUnreadIds,
        unreadCount: res?.unread_count,
        readAt,
      });
    } catch (e) {
      if (!isOwnerCurrent(ownerRequest)) return;
      console.warn("NoticeHistoryScreen: mark read failed", e);
    }
  }, [items, ownerRequest, isOwnerCurrent]);

  useEffect(() => {
    if (!requestedOpenId || !requestedOpenKey) return;
    if (!items.length) return;
    if (handledOpenKeyRef.current === requestedOpenKey) return;
    const target = items.find((item) => String(item?.notice_id || "") === requestedOpenId);
    if (!target) return;
    handledOpenKeyRef.current = requestedOpenKey;
    setExpandedId(requestedOpenId);
    if (!target?.is_read) {
      void markReadForIds([requestedOpenId]);
    }
  }, [items, markReadForIds, requestedOpenId, requestedOpenKey]);

  const handleToggleItem = useCallback((item) => {
    if (!isOwnerCurrent(ownerRequest)) return;
    const noticeId = String(item?.notice_id || "").trim();
    if (!noticeId) return;
    const next = expandedId === noticeId ? null : noticeId;
    setExpandedId(next);
    if (next && !item?.is_read) void markReadForIds([noticeId]);
  }, [expandedId, markReadForIds, ownerRequest, isOwnerCurrent]);

  const openInternalRoute = useCallback((routeName, params = {}) => {
    if (!isOwnerCurrent(ownerRequest)) return false;
    const safeRouteName = String(routeName || "").trim();
    if (!safeRouteName || !canOpenDeepInsightRoute(deepInsightTierRef.current, safeRouteName, params)) return false;
    if (fromSettings && INPUT_STACK_ROUTES.has(safeRouteName)) {
      const parent = navigation?.getParent?.();
      if (!parent?.navigate) return false;
      parent.navigate("Input", { screen: safeRouteName, params, initial: false });
      return true;
    }
    try {
      navigation?.navigate?.(safeRouteName, params);
      return true;
    } catch {
      // noop
    }
    try {
      const parent = typeof navigation?.getParent === "function" ? navigation.getParent() : null;
      parent?.navigate?.(safeRouteName, params);
      return true;
    } catch {
      // noop
    }
    return false;
  }, [fromSettings, navigation, ownerRequest, isOwnerCurrent]);

  const handlePressAction = useCallback(async (item, action) => {
    if (!action || !isOwnerCurrent(ownerRequest)) return;

    if (!item?.is_read && item?.notice_id) {
      await markReadForIds([String(item.notice_id)]);
    }

    if (!isOwnerCurrent(ownerRequest)) return;
    try {
      await openNoticeAction(action, { openInternalRoute });
    } catch (e) {
      if (!isOwnerCurrent(ownerRequest)) return;
      Alert.alert("お知らせ", String(e?.message || "リンクを開けませんでした。"));
    }
  }, [markReadForIds, openInternalRoute, ownerRequest, isOwnerCurrent]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || readInProgress.current != null || !hasMore || nextOffset == null) return;
    await load({ append: true, offset: nextOffset });
  }, [hasMore, load, loading, loadingMore, nextOffset]);

  const renderItem = useCallback(({ item: notice }) => {
    const item = filterNoticeDeepInsightActions(notice, deepInsightTier);
    const noticeId = String(item?.notice_id || "");
    const expanded = expandedId === noticeId;
    const category = String(item?.category || "").trim();
    const buttonActions = getNoticeButtonActions(item?.actions, item?.cta);

    return (
      <View style={styles.itemCard}>
        <CocolonPressable
          style={styles.itemHeader}
          onPress={() => handleToggleItem(item)}
          accessibilityLabel={expanded ? "お知らせ詳細を閉じる" : "お知らせ詳細を開く"}
          accessibilityState={{ expanded }}
        >
          <View style={styles.itemHeaderLeft}>
            <Text style={styles.itemDay}>{formatNoticeDateLabel(item?.published_at)}</Text>
            <Text style={styles.itemTitle}>
              {item?.title || "お知らせ"}
            </Text>
          </View>
          <View style={styles.itemHeaderRight}>
            {!item?.is_read ? (
              <UnreadBadge variant="new" label="NEW" style={styles.itemUnreadBadge} />
            ) : null}
            <Ionicons
              name={expanded ? "chevron-up" : "chevron-down"}
              size={18}
              color={colors.TEXT_SUBTLE}
            />
          </View>
        </CocolonPressable>

        {expanded ? (
          <View style={styles.itemBody}>
            <NoticeRichText
              body={String(item?.body || "").trim() || "本文はありません。"}
              bodySegments={item?.body_segments}
              actions={item?.actions}
              onPressAction={(action) => handlePressAction(item, action)}
              textStyle={styles.bodyText}
              linkStyle={styles.bodyLinkText}
            />

            <View style={styles.metaBlock}>
              <Text style={styles.metaText}>
                配信日時: {formatNoticeDateTimeLabel(item?.published_at)}
              </Text>
              {item?.read_at ? (
                <Text style={styles.metaText}>
                  既読: {formatNoticeDateTimeLabel(item?.read_at)}
                </Text>
              ) : null}
            </View>

            {category && category !== "other" ? (
              <View style={styles.categoryChip}>
                <Text style={styles.categoryChipText}>{category}</Text>
              </View>
            ) : null}

            {buttonActions.map((action, index) => (
              <View
                key={`${String(action?.key || action?.label || index)}-${index}`}
                style={styles.ctaButtonWrap}
              >
                <CocolonButton
                  variant="secondary"
                  onPress={() => handlePressAction(item, action)}
                  accessibilityLabel={String(action?.label || "")}
                >
                  {String(action?.label || "")}
                </CocolonButton>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    );
  }, [colors.TEXT_SUBTLE, deepInsightTier, expandedId, handlePressAction, handleToggleItem, styles]);

  const header = useMemo(() => (
    <View>
      <View style={styles.header}>
        <CocolonBackButton
          onPress={() => navigation?.goBack?.()}
          style={styles.backButton}
          accessibilityLabel={fromSettings ? "設定に戻る" : "ホームに戻る"}
        />
        <Text style={styles.headerTitle}>お知らせ</Text>
        <View style={styles.headerSpacer} />
      </View>
      <Text style={styles.helpText}>
        タイトルをタップすると本文を開けます。最新のお知らせから順に確認できます。
      </Text>
      {hasCurrentHistory && unreadCount > 0 ? (
        <View style={styles.unreadSummaryRow}>
          <UnreadBadge variant="new" label="NEW" />
          <Text style={styles.unreadSummaryText}>未読 {unreadCount} 件</Text>
        </View>
      ) : null}
    </View>
  ), [fromSettings, hasCurrentHistory, navigation, styles, unreadCount]);

  const empty = useMemo(() => {
    if (loading) {
      return (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="small" color={colors.TEXT_SUBTLE} />
          <Text style={styles.loadingText}>履歴を読み込み中…</Text>
        </View>
      );
    }
    if (loadError === "initial") {
      return (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText} accessibilityRole="alert">お知らせを読み込めませんでした。</Text>
          <CocolonButton variant="secondary" onPress={() => load({ offset: 0 })}>もう一度読み込む</CocolonButton>
        </View>
      );
    }
    return (
      <View style={styles.emptyCard}>
        <Text style={styles.emptyText}>まだ表示できるお知らせはありません。</Text>
      </View>
    );
  }, [colors.TEXT_SUBTLE, load, loadError, loading, styles]);

  const footer = useMemo(() => {
    if (loadingMore) {
      return (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="small" color={colors.TEXT_SUBTLE} />
        </View>
      );
    }
    if (loadError === "initial" && items.length > 0) {
      return (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText} accessibilityRole="alert">更新できませんでした。前回の内容を表示しています。</Text>
          <CocolonButton variant="secondary" onPress={() => load({ offset: 0 })}>もう一度読み込む</CocolonButton>
        </View>
      );
    }
    if (hasMore) {
      return (
        <View>
          {loadError === "more" ? <Text style={styles.helpText} accessibilityRole="alert">続きを読み込めませんでした。</Text> : null}
        <CocolonPressable
          containerStyle={styles.loadMoreContainer}
          style={styles.loadMoreBtn}
          onPress={loadMore}
          accessibilityLabel={loadError === "more" ? "続きをもう一度読み込む" : "さらにお知らせを読み込む"}
        >
          <Text style={styles.loadMoreText}>{loadError === "more" ? "続きをもう一度読み込む" : "さらに表示"}</Text>
        </CocolonPressable>
        </View>
      );
    }
    return <View style={{ height: 4 }} />;
  }, [colors.TEXT_SUBTLE, hasMore, items.length, load, loadError, loadMore, loadingMore, styles]);

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.safeArea}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.BG_SILVER}
      />
      <View style={styles.container}>
        <FlatList
          data={items}
          refreshing={loading && items.length > 0}
          onRefresh={() => void load()}
          keyExtractor={(item, index) => String(item?.notice_id || index)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={header}
          ListEmptyComponent={empty}
          ListFooterComponent={footer}
          removeClippedSubviews={!isIOS}
        />
      </View>
    </SafeAreaView>
  );
}

function createStyles(COLORS, ui) {
  return StyleSheet.create(applyTypographyTokens({
    safeArea: {
      flex: 1,
      backgroundColor: COLORS.BG_SILVER,
    },
    container: {
      flex: 1,
      paddingHorizontal: 0,
      paddingTop: 0,
    },
    listContent: {
      paddingBottom: 24,
      flexGrow: 1,
      width: "100%",
      maxWidth: 680,
      alignSelf: "center",
      paddingHorizontal: 20,
      paddingTop: 16,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 16,
      gap: 12,
      minWidth: 0,
    },
    backButton: {
      padding: 4,
      width: 44,
      minWidth: 44,
      minHeight: 44,
      flexShrink: 0,
    },
    headerTitle: {
      color: COLORS.TITLE_GOLD,
      flex: 1,
      flexShrink: 1,
      minWidth: 0,
      textAlign: "center",
    },
    headerSpacer: {
      width: 44,
      flexShrink: 0,
    },
    helpText: {
      color: COLORS.TEXT_SUBTLE,
      marginBottom: 12,
    },
    unreadSummaryRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
      gap: 8,
      flexWrap: "wrap",
    },
    unreadSummaryText: {
      color: COLORS.TEXT_ON_LIGHT,
      flexShrink: 1,
    },
    loadingWrap: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 24,
    },
    loadingText: {
      marginTop: 8,
      color: COLORS.TEXT_SUBTLE,
    },
    emptyCard: {
      backgroundColor: COLORS.PANEL_BG,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      paddingHorizontal: 20,
      paddingVertical: 20,
    },
    emptyText: {
      color: COLORS.TEXT_ON_LIGHT,
    },
    itemCard: {
      backgroundColor: COLORS.PANEL_BG,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      marginBottom: 12,
      overflow: "hidden",
    },
    itemHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingVertical: 20,
      minHeight: 44,
      gap: 12,
    },
    itemHeaderLeft: {
      flex: 1,
      paddingRight: 0,
      minWidth: 0,
    },
    itemHeaderRight: {
      alignItems: "flex-end",
      justifyContent: "center",
      flexShrink: 0,
    },
    itemUnreadBadge: {
      marginBottom: 8,
      alignSelf: "flex-end",
    },
    itemDay: {
      color: COLORS.TEXT_SUBTLE,
      marginBottom: 4,
    },
    itemTitle: {
      color: COLORS.TEXT_ON_LIGHT,
      minWidth: 0,
      flexShrink: 1,
    },
    itemBody: {
      paddingHorizontal: 20,
      paddingBottom: 20,
      borderTopWidth: 1,
      borderTopColor: COLORS.CARD_BORDER,
    },
    bodyText: {
      marginTop: 12,
      color: COLORS.TEXT_ON_LIGHT,
    },
    bodyLinkText: {
      color: COLORS.TITLE_GOLD,
      textDecorationLine: "underline",
    },
    metaBlock: {
      marginTop: 12,
    },
    metaText: {
      color: COLORS.TEXT_SUBTLE,
      marginBottom: 4,
    },
    categoryChip: {
      marginTop: 10,
      alignSelf: "flex-start",
      borderRadius: 16,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      backgroundColor: COLORS.SURFACE_TONAL,
      paddingHorizontal: 12,
      paddingVertical: 6,
      maxWidth: "100%",
    },
    categoryChipText: {
      color: COLORS.ON_SURFACE_TONAL,
      textTransform: "capitalize",
      flexShrink: 1,
    },
    ctaButtonWrap: {
      marginTop: 12,
    },
    loadMoreContainer: {
      marginTop: 6,
      width: "100%",
      maxWidth: 520,
      alignSelf: "center",
    },
    loadMoreBtn: {
      borderRadius: 24,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      backgroundColor: COLORS.SURFACE_TONAL,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 20,
      paddingVertical: 12,
      minHeight: 44,
    },
    loadMoreText: {
      color: COLORS.ON_SURFACE_TONAL,
      textAlign: "center",
      flexShrink: 1,
    },
  }, ui, {"headerTitle":"screenTitle","helpText":"description","unreadSummaryText":"description","loadingText":"description","emptyText":"body","itemDay":"meta","itemTitle":"sectionTitle","bodyText":"body","bodyLinkText":"body","metaText":"meta","categoryChipText":"description","loadMoreText":"button"}));
}
