import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Alert,
  AppState,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import TutorialOverlay, {
  syncTutorialSpotlightTarget,
  waitForTutorialFrames,
} from "../components/TutorialOverlay";
import CocolonButton from "../components/CocolonButton";
import { useTutorial } from "../TutorialContext";
import { useAuth } from "../AuthContext";
import { useSubscription } from "../SubscriptionContext";
import { useOwnerRequestScope } from "../hooks/useOwnerRequestScope";
import { useAppRuntime } from "../AppRuntimeContext";
import { useUnread } from "../UnreadContext";
import { subscribeNexusFeedChanges } from "../lib/nexusFeedChanges";
import { useTheme } from "../theme/ThemeContext";
import { makeUiTokens } from "../ui/uiTokens";
import { applyTypographyTokens } from "../ui/applyTypographyTokens";
import {
  getNexusResonancePieces,
  getNexusEmotionLog,
  getNexusFollowingUsers,
  deleteNexusPiece,
  getNexusPieces,
  markNexusPieceRead,
  postNexusPieceResonance,
  setPublishedPieceResonance,
} from "../lib/nexusApi";
import NexusHeader from "./nexus/NexusHeader";
import NexusTabBar from "./nexus/NexusTabBar";
import PieceOwnerHistoryScreen from "./PieceOwnerHistoryScreen";
import NexusPieceFeedSection from "./nexus/NexusPieceFeedSection";
import NexusEmotionLogSection from "./nexus/NexusEmotionLogSection";
import NexusHistorySection from "./nexus/NexusHistorySection";
import NexusOwnerPickerModal from "./nexus/NexusOwnerPickerModal";
import {
  PIECE_TUTORIAL_STEP_START,
  PIECE_TUTORIAL_STEP_END,
  OWNER_FILTER_ALL,
  OWNER_FILTER_SELF,
  OWNER_FILTER_USER,
  PIECE_ORDER_LATEST,
  PIECE_ORDER_OLDEST,
  HISTORY_ORDER_LATEST,
  HISTORY_ORDER_OLDEST,
} from "./nexus/nexusRouteModel";
import {
  normalizeEmotionLogItems,
  normalizeFollowListUsers,
  normalizeSavedPieces,
  normalizeTutorialPieceItems,
  normalizeDetailResonanceCount,
} from "./nexus/nexusNormalize";
import {
  resolvePieceQInstanceId,
  resolvePieceQKey,
  isPieceV2Post,
  isPieceNew,
  clearPieceUnread,
  isNewerUnreadDate,
  isUnreadRowVisible,
  isPieceResonated,
  readPieceViewerState,
  resolvePieceOwnerUserId,
  applyPieceResonanceReceipt,
  reconcileResonanceHistory,
} from "./nexus/nexusHistoryModel";
import { subscribeToFollowChanges } from "./account/followChanges";
import { TUTORIAL_TOTAL_STEPS } from "../tutorial/tutorialScenarioData";

const EMPTY_PIECES = { loading: false, items: [], error: "" };
const LOADING_PIECES = { ...EMPTY_PIECES, loading: true };
const EMPTY_EMOTION_LOG = { loading: false, loaded: false, items: [], error: "" };
const LOADING_EMOTION_LOG = { ...EMPTY_EMOTION_LOG, loading: true };
const LOADING_HISTORY = { loading: true, loadedModes: {}, order: null, resonances: [], error: "" };
const HISTORY_LIMIT = 20;
const NEXUS_FRESHNESS_MS = 2 * 60 * 1000;
const PIECE_VISIBLE_DWELL_MS = 350;
const VISIBLE_READ_RETRY_MS = 10 * 1000;
const FOLLOW_DEPENDENT_READS = ["piece", "emotion_log", "history", "owners"];
const NO_PENDING_RESONANCES = Object.freeze({});
const CONTENT_MAX_WIDTH = 680;
const CONTENT_HORIZONTAL_PADDING = 20;
const TAB_GAP = 8;
const HISTORY_TAB_PEEK = 12;

function isFreshRead(read) {
  return read.settledAt != null && Date.now() - read.settledAt < NEXUS_FRESHNESS_MS;
}

function hasSettledList(previous, scope) {
  return previous?.scope === scope && !previous.loading && !previous.error;
}

function keepAfterReadFailure(previous, scope, error) {
  const status = Number(error?.status || error?.statusCode || 0);
  return (status === 0 || status >= 500) && hasSettledList(previous, scope);
}

function isPublishedPieceUnavailable(error) {
  return error?.status === 404 && error?.body?.detail === "Piece not found";
}

function displayPendingResonances(items, pendingById) {
  if (pendingById === NO_PENDING_RESONANCES) return items;
  return items.map(item => {
    const id = resolvePieceQInstanceId(item);
    if (!Object.prototype.hasOwnProperty.call(pendingById, id)) return item;
    const pending = pendingById[id];
    if (isPieceResonated(item) === pending.resonated) return item;
    const count = normalizeDetailResonanceCount(item?.metrics?.resonances ?? item?.resonances);
    return applyPieceResonanceReceipt(item, {
      resonated: pending.resonated,
      resonances: item?.metrics?.resonances === null ? null : Math.max(0, count + (pending.resonated ? 1 : -1)),
    });
  });
}

function isSavedPieceId(id) {
  return typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id) &&
    id !== "00000000-0000-0000-0000-000000000000";
}

function savedPieceIdFromPost(item) {
  if (!isPieceV2Post(item)) return null;
  const publicId = resolvePieceQInstanceId(item);
  const id = publicId.startsWith("piece:") ? publicId.slice(6) : null;
  return isSavedPieceId(id) ? id : null;
}

export default function NexusScreen({ navigation, route, pieceUnreadStatus, onPieceRead, emotionLogUnreadStatus,
  onEmotionLogDisplayed, resonanceUnreadStatus, onResonanceHistoryRead, onResonanceChanged, preloadPieceLists }) {
  const { colors, themeName } = useTheme();
  const { getFeatureUnread } = useUnread();
  const { user, initializing: authInitializing, authOwnerGeneration } = useAuth();
  const { tier, entitlementStatus } = useSubscription();
  const { isFeatureEnabled } = useAppRuntime();
  const followerSharingEnabled = isFeatureEnabled("follower_sharing_enabled", false) === true;
  const access = useMemo(() => ({}), [tier, entitlementStatus, followerSharingEnabled]);
  const ui = useMemo(() => makeUiTokens(colors, themeName), [colors, themeName]);
  const styles = useMemo(() => createStyles(colors, ui), [colors, ui]);
  const isDark = themeName === "dark";
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const safeInsets = useSafeAreaInsets();
  const tabRowWidth = Math.min(windowWidth - safeInsets.left - safeInsets.right, CONTENT_MAX_WIDTH)
    - CONTENT_HORIZONTAL_PADDING * 2;
  const widthWithHistoryPeek = (tabRowWidth - TAB_GAP * 3 - HISTORY_TAB_PEEK) / 3;
  const tabWidth = Math.max(72, Math.min(98, Math.floor(widthWithHistoryPeek)));
  const {
    isTutorialMode,
    tutorialStep,
    tutorialPieces,
    setTutorialStep,
    ensureTutorialPiecesSeed,
  } = useTutorial();

  const viewerUserId = useMemo(
    () => String(user?.id || "").trim() || null,
    [user?.id]
  );
  const { scope: ownerRequest, isCurrent: isOwnerCurrent } = useOwnerRequestScope(viewerUserId, authOwnerGeneration);
  const canReadOwnPieces = !authInitializing && !!viewerUserId && !isTutorialMode &&
    isFeatureEnabled("piece_v2_owner_read_enabled", false) === true;
  const canEditOwnPieceImage = canReadOwnPieces && isFeatureEnabled("piece_v2_export_enabled", false) === true;
  const canDeleteOwnSavedPiece = canReadOwnPieces && isFeatureEnabled("piece_v2_delete_enabled", false) === true;
  const ownPieceActionScope = useMemo(() => ({}), [viewerUserId, authOwnerGeneration, canEditOwnPieceImage, canDeleteOwnSavedPiece]);
  const ownPieceActionScopeRef = useRef(ownPieceActionScope);
  ownPieceActionScopeRef.current = ownPieceActionScope;
  const ownPieceActionSerial = useRef(0);
  const [ownPieceAction, setOwnPieceAction] = useState(null);
  const activeOwnPieceAction = ownPieceAction?.scope === ownPieceActionScope ? ownPieceAction : null;
  const ownerHistoryScope = useMemo(() => ({}), [viewerUserId, authOwnerGeneration, authInitializing, isTutorialMode]);
  const ownerHistoryEntry = useRef(null);
  if (ownerHistoryEntry.current?.scope !== ownerHistoryScope ||
      ownerHistoryEntry.current.enabled !== canReadOwnPieces) {
    ownerHistoryEntry.current = { scope: ownerHistoryScope, enabled: canReadOwnPieces };
  }
  const renderedOwnerHistoryEntry = ownerHistoryEntry.current;
  const ownerHistoryMounted = useRef(false);
  useEffect(() => {
    ownerHistoryMounted.current = true;
    return () => { ownerHistoryMounted.current = false; };
  }, []);
  const viewerDisplayName = useMemo(() => {
    const metadata = user?.user_metadata || {};
    return (
      String(
        metadata?.display_name || metadata?.displayName || user?.email || ""
      ).trim() || null
    );
  }, [user?.email, user?.user_metadata]);

  const screenRootRef = useRef(null);
  const scrollRef = useRef(null);
  const currentScrollYRef = useRef(0);
  const pieceViewportRef = useRef({ height: 0, sectionTop: 0 });
  const pieceVisibilityTimerRef = useRef(null);
  const titleRef = useRef(null);
  const pieceTabRef = useRef(null);
  const selfPieceCardRef = useRef(null);
  const followedPieceCardRef = useRef(null);
  const [tutorialTargetRect, setTutorialTargetRect] = useState(null);
  const [tutorialOverlayMetrics, setTutorialOverlayMetrics] = useState(null);

  const [selectedTab, setActiveTab] = useState("piece");
  const [openedOwnerHistoryScope, setOpenedOwnerHistoryScope] = useState(null);
  const ownerHistoryRef = useRef(null);
  const hasOpenedOwnerHistory = openedOwnerHistoryScope === ownerHistoryScope;
  const activeTab = selectedTab === "posted_history" && !hasOpenedOwnerHistory ? "piece" : selectedTab;
  const handleSelectTab = useCallback((tab) => {
    if (tab === "posted_history") {
      if (!ownerHistoryMounted.current || navigation?.isFocused?.() === false ||
          ownerHistoryEntry.current !== renderedOwnerHistoryEntry ||
          (!renderedOwnerHistoryEntry.enabled && !hasOpenedOwnerHistory) ||
          !isOwnerCurrent(ownerRequest)) return;
      setOpenedOwnerHistoryScope(ownerHistoryScope);
    }
    setActiveTab(tab);
  }, [hasOpenedOwnerHistory, isOwnerCurrent, navigation, ownerHistoryScope, ownerRequest, renderedOwnerHistoryEntry]);
  const requestedPostedHistory = route?.params?.openPostedHistory === true;
  useEffect(() => {
    if (!requestedPostedHistory || !canReadOwnPieces) return;
    let handled = false;
    const openRequestedHistory = () => {
      if (handled || navigation?.isFocused?.() === false || !isOwnerCurrent(ownerRequest)) return;
      handled = true;
      handleSelectTab("posted_history");
      navigation?.setParams?.({ openPostedHistory: undefined });
    };
    openRequestedHistory();
    return navigation?.addListener?.("focus", openRequestedHistory);
  }, [requestedPostedHistory, canReadOwnPieces, navigation, isOwnerCurrent, ownerRequest, handleSelectTab]);
  const scrollToHistoryTop = useCallback(() => scrollRef.current?.scrollTo({ y: 0, animated: false }), []);
  const [ownerFilterMode, setOwnerFilterMode] = useState(OWNER_FILTER_ALL);
  const [ownerFilterUserId, setOwnerFilterUserId] = useState(null);
  const [ownerPickerVisible, setOwnerPickerVisible] = useState(false);
  const [pieceOrder, setPieceOrder] = useState(PIECE_ORDER_LATEST);
  const [historyOrder, setHistoryOrder] = useState(HISTORY_ORDER_LATEST);
  const [revisions, setRevisions] = useState({ piece: 0, emotion_log: 0, history: 0, owners: 0 });
  const invalidateReads = useCallback((tabs) => {
    setRevisions((previous) => {
      const next = { ...previous };
      for (const tab of tabs) next[tab] += 1;
      return next;
    });
  }, []);
  useEffect(() => {
    if (!viewerUserId || isTutorialMode) return undefined;
    const unsubscribeFollow = subscribeToFollowChanges(viewerUserId, authOwnerGeneration, viewerUserId, null,
      (change) => {
        if (change.kind === "moderation" && change.blocked === true && change.target === ownerFilterUserId) {
          setOwnerFilterMode(OWNER_FILTER_ALL);
          setOwnerFilterUserId(null);
        }
        invalidateReads(FOLLOW_DEPENDENT_READS);
      });
    const unsubscribeNexus = subscribeNexusFeedChanges((ownerId, tabs) => {
      if (ownerId === viewerUserId) invalidateReads(tabs);
    });
    return () => {
      unsubscribeFollow();
      unsubscribeNexus();
    };
  }, [viewerUserId, authOwnerGeneration, isTutorialMode, invalidateReads, ownerFilterUserId]);

  const pieceReadScopeRef = useRef(null);
  if (!pieceReadScopeRef.current || pieceReadScopeRef.current.owner !== ownerRequest ||
      pieceReadScopeRef.current.filter !== ownerFilterMode || pieceReadScopeRef.current.target !== ownerFilterUserId ||
      pieceReadScopeRef.current.order !== pieceOrder || pieceReadScopeRef.current.tutorial !== isTutorialMode ||
      pieceReadScopeRef.current.access !== access || pieceReadScopeRef.current.revision !== revisions.piece) {
    pieceReadScopeRef.current = { owner: ownerRequest, filter: ownerFilterMode, target: ownerFilterUserId,
      order: pieceOrder, tutorial: isTutorialMode, access, revision: revisions.piece };
  }
  const pieceReadScope = pieceReadScopeRef.current;
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;
  const historyReadScopeRef = useRef(null);
  if (!historyReadScopeRef.current || historyReadScopeRef.current.owner !== ownerRequest ||
      historyReadScopeRef.current.order !== historyOrder || historyReadScopeRef.current.tutorial !== isTutorialMode ||
      historyReadScopeRef.current.access !== access || historyReadScopeRef.current.revision !== revisions.history) {
    historyReadScopeRef.current = { owner: ownerRequest, order: historyOrder, tutorial: isTutorialMode,
      access, revision: revisions.history };
  }
  const historyReadScope = historyReadScopeRef.current;
  const emotionLogReadScope = useMemo(() => ({}), [ownerRequest, isTutorialMode, access, revisions.emotion_log]);
  const ownerOptionsScope = useMemo(() => ({}), [ownerRequest, isTutorialMode, revisions.owners]);
  const layoutScope = activeTab === "piece" ? pieceReadScope
    : activeTab === "emotion_log" ? emotionLogReadScope : historyReadScope;
  const rowLayouts = useMemo(() => new Map(), [layoutScope]);
  const rowLayoutsRef = useRef(rowLayouts);
  rowLayoutsRef.current = rowLayouts;
  const emotionLogScopeRef = useRef(emotionLogReadScope);
  emotionLogScopeRef.current = emotionLogReadScope;
  const ownerOptionsScopeRef = useRef(ownerOptionsScope);
  ownerOptionsScopeRef.current = ownerOptionsScope;
  const resonanceActivity = useMemo(() => ({ feedRead: null, historyRead: null, submitting: new Set() }), [ownerRequest]);
  const pieceReads = useMemo(() => ({ confirmed: new Set(), pending: new Set() }), [ownerRequest, isTutorialMode]);

  const tutorialPieceItems = useMemo(
    () => normalizeTutorialPieceItems(tutorialPieces),
    [tutorialPieces]
  );
  const isNexusTutorialStep =
    !!isTutorialMode &&
    tutorialStep >= PIECE_TUTORIAL_STEP_START &&
    tutorialStep <= PIECE_TUTORIAL_STEP_END;

  const [pieceResult, setPieceState] = useState(null);
  const pieceState = pieceResult?.scope === pieceReadScope ? pieceResult
    : authInitializing || viewerUserId ? LOADING_PIECES : EMPTY_PIECES;
  const publishedHistoryScope = useMemo(() => ({ requested: false }), [ownerRequest, canReadOwnPieces, access, revisions.piece]);
  const publishedHistoryScopeRef = useRef(publishedHistoryScope);
  publishedHistoryScopeRef.current = publishedHistoryScope;
  const [publishedHistoryPosts, setPublishedHistoryPosts] = useState(null);
  useEffect(() => {
    if (activeTab !== "posted_history" || !canReadOwnPieces || !isOwnerCurrent(ownerRequest) || publishedHistoryScope.requested) return;
    publishedHistoryScope.requested = true;
    void getNexusPieces({ user_id: viewerUserId, sort: PIECE_ORDER_LATEST, limit: 100,
      include_piece_v2: true, include_piece_v2_resonance: true }, ownerRequest.options).then(result => {
      if (isOwnerCurrent(ownerRequest) && publishedHistoryScopeRef.current === publishedHistoryScope) {
        const items = Array.isArray(result?.items) ? result.items.filter(item => (
          savedPieceIdFromPost(item) && resolvePieceOwnerUserId(item) === viewerUserId
        )) : [];
        setPublishedHistoryPosts({ scope: publishedHistoryScope, items });
      }
    }).catch(() => {
      publishedHistoryScope.requested = false;
    });
  }, [activeTab, canReadOwnPieces, isOwnerCurrent, ownerRequest, publishedHistoryScope, viewerUserId]);
  const ownPublishedPieces = useMemo(() => {
    const fromHistory = publishedHistoryPosts?.scope === publishedHistoryScope ? publishedHistoryPosts.items : [];
    const byId = new Map(fromHistory.map(item => [resolvePieceQInstanceId(item), item]));
    for (const item of pieceState.items) {
      if (savedPieceIdFromPost(item) && resolvePieceOwnerUserId(item) === viewerUserId) {
        byId.set(resolvePieceQInstanceId(item), item);
      }
    }
    return [...byId.values()];
  }, [pieceState.items, publishedHistoryPosts, publishedHistoryScope, viewerUserId]);
  const [emotionLogResult, setEmotionLogState] = useState(null);
  const emotionLogState = emotionLogResult?.scope === emotionLogReadScope
    ? emotionLogResult
    : !isTutorialMode && (authInitializing || viewerUserId) ? LOADING_EMOTION_LOG : EMPTY_EMOTION_LOG;
  const [historyResult, setHistoryState] = useState(null);
  const historyState = historyResult?.scope === historyReadScope ? historyResult : LOADING_HISTORY;
  const [ownerOptionsResult, setOwnerOptionsState] = useState(null);
  const ownerOptionsLoaded = ownerOptionsResult?.scope === ownerOptionsScope;
  const ownerOptionsLoading = !isTutorialMode && !!viewerUserId && !ownerOptionsLoaded;
  const ownerOptions = ownerOptionsLoaded ? ownerOptionsResult.items : [];
  const [refreshing, setRefreshing] = useState(false);
  const [focusRevision, setFocusRevision] = useState(0);

  const [resonanceSubmission, setResonanceSubmission] = useState(null);
  const resonanceSubmittingIds = resonanceSubmission?.activity === resonanceActivity
    ? resonanceSubmission.pendingById : NO_PENDING_RESONANCES;
  const displayPieceState = useMemo(() => ({
    ...pieceState, items: displayPendingResonances(pieceState.items, resonanceSubmittingIds),
  }), [pieceState, resonanceSubmittingIds]);
  const displayHistoryState = useMemo(() => ({
    ...historyState, resonances: displayPendingResonances(historyState.resonances, resonanceSubmittingIds),
  }), [historyState, resonanceSubmittingIds]);
  const [pieceDeleteSubmittingIds, setPieceDeleteSubmittingIds] = useState({});
  useEffect(() => {
    setResonanceSubmission(null);
    setPieceDeleteSubmittingIds({});
  }, [ownerRequest]);

  const baseOwnerOptions = useMemo(() => {
    if (!viewerUserId) return [];
    return [
      {
        key: OWNER_FILTER_ALL,
        mode: OWNER_FILTER_ALL,
        userId: null,
        label: "すべて",
        meta: "自分 + フォロー中",
      },
      {
        key: OWNER_FILTER_SELF,
        mode: OWNER_FILTER_SELF,
        userId: viewerUserId,
        label: "自分",
        meta: viewerDisplayName,
      },
    ];
  }, [viewerDisplayName, viewerUserId]);

  const selectedOwnerOption = useMemo(() => {
    const options = Array.isArray(ownerOptions) && ownerOptions.length > 0
      ? ownerOptions
      : baseOwnerOptions;
    if (ownerFilterMode === OWNER_FILTER_SELF) {
      return options.find((option) => option.mode === OWNER_FILTER_SELF) || null;
    }
    if (ownerFilterMode === OWNER_FILTER_USER) {
      const selectedUserId = String(ownerFilterUserId || "").trim();
      return (
        options.find(
          (option) =>
            option.mode === OWNER_FILTER_USER &&
            String(option.userId || "").trim() === selectedUserId
        ) || null
      );
    }
    return options.find((option) => option.mode === OWNER_FILTER_ALL) || null;
  }, [baseOwnerOptions, ownerFilterMode, ownerFilterUserId, ownerOptions]);

  const ownerPickerOptions =
    Array.isArray(ownerOptions) && ownerOptions.length > 0
      ? ownerOptions
      : baseOwnerOptions;

  const selectedOwnerLabel =
    String(selectedOwnerOption?.label || "").trim() ||
    (ownerFilterMode === OWNER_FILTER_SELF
      ? "自分"
      : ownerFilterMode === OWNER_FILTER_USER
      ? "選択中のユーザー"
      : "すべて");

  const pieceEmptyText = useMemo(() => {
    if (ownerFilterMode === OWNER_FILTER_SELF) {
      return "自分のピースはまだありません。";
    }
    if (ownerFilterMode === OWNER_FILTER_USER) {
      return `${selectedOwnerLabel}のピースはまだありません。`;
    }
    return "ピースはまだありません。";
  }, [ownerFilterMode, selectedOwnerLabel]);

  const showPieceControls =
    !isTutorialMode && activeTab === "piece" && !!viewerUserId;
  const historyLoadedModeKey = useMemo(
    () => `resonances:${historyOrder}`,
    [historyOrder]
  );

  const prefetchedPieceUnread = pieceUnreadStatus?.hasUnread ?? !!getFeatureUnread("Piece", "piecesNew");
  const latestPiecePostId = pieceUnreadStatus?.latestPostId;
  const currentPieceUnreadRef = useRef(null);
  currentPieceUnreadRef.current = { hasUnread: prefetchedPieceUnread, latestPostId: latestPiecePostId };
  const prefetchedEmotionLogUnread = emotionLogUnreadStatus?.hasUnread ?? getFeatureUnread("EmotionLog", "feed");
  const emotionLogHead = emotionLogUnreadStatus?.headCreatedAt;
  const latestResonanceSavedAt = resonanceUnreadStatus?.latestSavedAt;
  const currentOtherHeads = useRef({});
  currentOtherHeads.current = { emotionLogHead, latestResonanceSavedAt };
  const unreadPieceIds = useMemo(() => pieceState.items.filter(isPieceNew).map(resolvePieceQInstanceId).filter(Boolean), [pieceState.items]);
  const pieceTabUnread = !isTutorialMode && prefetchedPieceUnread;
  const emotionLogTabUnread = !isTutorialMode && prefetchedEmotionLogUnread;
  const resonanceTabUnread = !isTutorialMode && resonanceUnreadStatus?.hasUnread === true;
  const unreadEmotionRows = useMemo(() => new Map(
    emotionLogTabUnread && emotionLogUnreadStatus && !emotionLogState.loading && !emotionLogState.error
      ? emotionLogState.items
        .filter(row => isNewerUnreadDate(row.createdAt, emotionLogUnreadStatus.lastReadAt))
        .map(row => [row.id, row.createdAt])
      : []
  ), [emotionLogState, emotionLogTabUnread, emotionLogUnreadStatus]);
  const unreadResonanceRows = useMemo(() => new Map(
    resonanceTabUnread && !historyState.loading && !historyState.error
      ? historyState.resonances
        .filter(row => !resonanceUnreadStatus.localIds.has(resolvePieceQInstanceId(row)) &&
          isNewerUnreadDate(row.savedAt, resonanceUnreadStatus.seenAt))
        .map(row => [resolvePieceQInstanceId(row), row.savedAt])
      : []
  ), [historyState, resonanceTabUnread, resonanceUnreadStatus]);

  const loadOwnerOptions = useCallback(async () => {
    if (!isOwnerCurrent(ownerRequest) || isTutorialMode || authInitializing ||
        ownerOptionsScope.pending || isFreshRead(ownerOptionsScope)) return;
    const isCurrentRead = () => isOwnerCurrent(ownerRequest) && ownerOptionsScopeRef.current === ownerOptionsScope;
    ownerOptionsScope.pending = true;
    try {
      const json = await getNexusFollowingUsers(viewerUserId, 1000, ownerRequest.options);
      if (!isCurrentRead()) return;
      const followUsers = normalizeFollowListUsers(json);
      const followOptions = followUsers
        .filter((followUser) => followUser.id !== viewerUserId)
        .map((followUser) => ({
          key: `${OWNER_FILTER_USER}:${followUser.id}`,
          mode: OWNER_FILTER_USER,
          userId: followUser.id,
          label: followUser.displayName,
          meta: followUser.friendCode,
        }));

      ownerOptionsScope.settledAt = Date.now();
      setOwnerOptionsState({ scope: ownerOptionsScope, items: [...baseOwnerOptions, ...followOptions] });
    } catch (e) {
      if (!isCurrentRead()) return;
      console.warn("NexusScreen: loadOwnerOptions failed", e);
      setOwnerOptionsState({ scope: ownerOptionsScope, items: baseOwnerOptions });
    } finally {
      ownerOptionsScope.pending = false;
    }
  }, [authInitializing, baseOwnerOptions, isTutorialMode, viewerUserId, ownerRequest, isOwnerCurrent, ownerOptionsScope]);

  const loadPieces = useCallback(async (force = false) => {
    if (!isOwnerCurrent(ownerRequest) || isTutorialMode || authInitializing ||
        pieceReadScope.pending || (!force && isFreshRead(pieceReadScope))) return;
    const isCurrentRead = () => isOwnerCurrent(ownerRequest) && pieceReadScopeRef.current === pieceReadScope;

    const params = {
      sort: pieceOrder,
      limit: 20,
      include_piece_v2: true,
      include_piece_v2_resonance: true,
      include_piece_read_state: true,
    };

    if (ownerFilterMode === OWNER_FILTER_SELF) {
      params.user_id = viewerUserId;
    } else if (ownerFilterMode === OWNER_FILTER_USER) {
      const selectedUserId = String(ownerFilterUserId || "").trim();
      if (!selectedUserId) {
        setPieceState({ ...EMPTY_PIECES, scope: pieceReadScope });
        return;
      }
      params.user_id = selectedUserId;
    } else {
      params.following_only = false;
    }

    const receipts = new Map();
    resonanceActivity.feedRead = receipts;
    pieceReadScope.pending = true;
    pieceReadScope.unreadAtStart = currentPieceUnreadRef.current;
    pieceReadScope.settledAt = null;
    setPieceState(previous => hasSettledList(previous, pieceReadScope)
      ? previous : { ...LOADING_PIECES, scope: pieceReadScope });
    try {
      const json = await getNexusPieces(params, ownerRequest.options);
      if (!isCurrentRead()) return;
      const items = (Array.isArray(json?.items) ? json.items : []).map((row) => {
        const id = resolvePieceQInstanceId(row);
        const receipt = receipts.get(id);
        const item = receipt ? applyPieceResonanceReceipt(row, receipt) : row;
        return isPieceNew(item) && (resolvePieceOwnerUserId(item) === viewerUserId || pieceReads.confirmed.has(id))
          ? clearPieceUnread(item)
          : item;
      });
      pieceReadScope.settledAt = Date.now();
      setPieceState({ ...EMPTY_PIECES, scope: pieceReadScope, items });
    } catch (e) {
      if (!isCurrentRead()) return;
      console.warn("NexusScreen: loadPieces failed", e);
      setPieceState(previous => keepAfterReadFailure(previous, pieceReadScope, e) ? previous : {
        scope: pieceReadScope,
        loading: false,
        items: [],
        error: String(e?.message || "ピースを読み込めませんでした。"),
      });
    } finally {
      pieceReadScope.pending = false;
      if (resonanceActivity.feedRead === receipts) resonanceActivity.feedRead = null;
      if (pieceReadScope.reloadAfterRead && isCurrentRead()) {
        pieceReadScope.reloadAfterRead = false;
        pieceReadScope.settledAt = null;
        if (activeTabRef.current === "piece" && navigation?.isFocused?.() !== false) void loadPieces(true);
      }
    }
  }, [
    authInitializing,
    isTutorialMode,
    ownerFilterMode,
    ownerFilterUserId,
    pieceOrder,
    viewerUserId,
    ownerRequest, isOwnerCurrent, pieceReadScope, resonanceActivity, pieceReads, navigation,
  ]);

  const markVisiblePieceRead = useCallback(async (id) => {
    if (!isOwnerCurrent(ownerRequest) || pieceReads.pending.has(id) || pieceReads.confirmed.has(id)) return;
    pieceReads.pending.add(id);
    try {
      const receipt = await markNexusPieceRead(id, ownerRequest.options);
      if (!isOwnerCurrent(ownerRequest) || receipt?.status !== "ok" ||
          receipt.q_instance_id !== id || receipt.is_new !== false) return;
      pieceReads.confirmed.add(id);
      setPieceState(previous => previous?.scope?.owner === ownerRequest ? {
        ...previous,
        items: previous.items.map(item => resolvePieceQInstanceId(item) === id ? clearPieceUnread(item) : item),
      } : previous);
      onPieceRead?.();
    } catch (error) {
      if (id.startsWith("piece:") && isPublishedPieceUnavailable(error) &&
          isOwnerCurrent(ownerRequest) && pieceReadScopeRef.current === pieceReadScope) {
        invalidateReads(["piece", "history"]);
      }
      // An unconfirmed read leaves the unread dot available for another display.
    } finally {
      pieceReads.pending.delete(id);
    }
  }, [invalidateReads, isOwnerCurrent, onPieceRead, ownerRequest, pieceReads, pieceReadScope]);

  const canReadVisibleRows = !isTutorialMode && !authInitializing &&
    !ownerPickerVisible && ownerRequest.foreground;
  const visibleReadsAllowedRef = useRef(canReadVisibleRows);
  visibleReadsAllowedRef.current = canReadVisibleRows;
  const checkVisibleRows = useCallback(() => {
    pieceVisibilityTimerRef.current = null;
    if (activeTab === "posted_history" || !visibleReadsAllowedRef.current || (AppState.currentState || "active") !== "active" ||
        !isOwnerCurrent(ownerRequest) || navigation?.isFocused?.() === false ||
        rowLayoutsRef.current !== rowLayouts) return;
    const { height, sectionTop } = pieceViewportRef.current;
    if (!height) return;
    const viewportTop = currentScrollYRef.current;
    const inView = id => isUnreadRowVisible(rowLayouts.get(id), sectionTop, viewportTop, height);
    if (activeTab === "piece") {
      const visible = unreadPieceIds.filter(inView);
      for (const id of visible) void markVisiblePieceRead(id);
      if (visible.length) pieceVisibilityTimerRef.current = setTimeout(checkVisibleRows, VISIBLE_READ_RETRY_MS);
      return;
    }
    const timedRows = activeTab === "emotion_log" ? unreadEmotionRows : unreadResonanceRows;
    let newestVisibleDate = null;
    for (const [id, date] of timedRows) {
      if (inView(id) && isNewerUnreadDate(date, newestVisibleDate)) newestVisibleDate = date;
    }
    if (newestVisibleDate) {
      if (activeTab === "emotion_log") void onEmotionLogDisplayed?.(newestVisibleDate);
      else void onResonanceHistoryRead?.(newestVisibleDate);
      pieceVisibilityTimerRef.current = setTimeout(checkVisibleRows, VISIBLE_READ_RETRY_MS);
    }
  }, [activeTab, isOwnerCurrent, markVisiblePieceRead, navigation, ownerRequest, rowLayouts, unreadPieceIds,
    unreadEmotionRows, unreadResonanceRows, onEmotionLogDisplayed, onResonanceHistoryRead]);

  const activeUnreadCount = activeTab === "piece" ? unreadPieceIds.length :
    activeTab === "emotion_log" ? unreadEmotionRows.size : activeTab === "history" ? unreadResonanceRows.size : 0;
  const scheduleVisibleRowCheck = useCallback(() => {
    if (rowLayoutsRef.current !== rowLayouts) return;
    clearTimeout(pieceVisibilityTimerRef.current);
    if (canReadVisibleRows && activeUnreadCount > 0) {
      pieceVisibilityTimerRef.current = setTimeout(checkVisibleRows, PIECE_VISIBLE_DWELL_MS);
    }
  }, [activeUnreadCount, canReadVisibleRows, checkVisibleRows, rowLayouts]);

  useEffect(() => {
    scheduleVisibleRowCheck();
    return () => clearTimeout(pieceVisibilityTimerRef.current);
  }, [focusRevision, scheduleVisibleRowCheck]);

  const handleVisibleRowLayout = useCallback((id, layout) => {
    if (rowLayoutsRef.current !== rowLayouts) return;
    rowLayouts.set(id, layout);
    scheduleVisibleRowCheck();
  }, [rowLayouts, scheduleVisibleRowCheck]);

  const loadEmotionLog = useCallback(async (force = false) => {
    if (!isOwnerCurrent(ownerRequest) || isTutorialMode || authInitializing ||
        emotionLogReadScope.pending || (!force && isFreshRead(emotionLogReadScope))) return;
    const isCurrentRead = () => isOwnerCurrent(ownerRequest) && emotionLogScopeRef.current === emotionLogReadScope;

    emotionLogReadScope.pending = true;
    emotionLogReadScope.settledAt = null;
    emotionLogReadScope.headAtStart = currentOtherHeads.current.emotionLogHead;
    setEmotionLogState(previous => hasSettledList(previous, emotionLogReadScope)
      ? previous : { ...LOADING_EMOTION_LOG, scope: emotionLogReadScope });
    try {
      const json = await getNexusEmotionLog(20, ownerRequest.options);
      if (!isCurrentRead()) return;
      emotionLogReadScope.settledAt = Date.now();
      setEmotionLogState({
        ...EMPTY_EMOTION_LOG,
        scope: emotionLogReadScope,
        loaded: true,
        items: normalizeEmotionLogItems(json),
      });
    } catch (e) {
      if (!isCurrentRead()) return;
      console.warn("NexusScreen: loadEmotionLog failed", e);
      setEmotionLogState(previous => keepAfterReadFailure(previous, emotionLogReadScope, e) ? previous : {
        ...EMPTY_EMOTION_LOG,
        scope: emotionLogReadScope,
        loaded: true,
        error: String(e?.message || "感情通知を読み込めませんでした。"),
      });
    } finally {
      emotionLogReadScope.pending = false;
      if (emotionLogReadScope.reloadAfterRead && isCurrentRead()) {
        emotionLogReadScope.reloadAfterRead = false;
        emotionLogReadScope.settledAt = null;
        if (activeTabRef.current === "emotion_log" && navigation?.isFocused?.() !== false) void loadEmotionLog(true);
      }
    }
  }, [authInitializing, isTutorialMode, ownerRequest, isOwnerCurrent, emotionLogReadScope, navigation]);

  const loadHistory = useCallback(
    async (force = false) => {
      if (!isOwnerCurrent(ownerRequest) || authInitializing || isTutorialMode ||
          historyReadScope.pending || (!force && isFreshRead(historyReadScope))) return;
      const isCurrentRead = () => isOwnerCurrent(ownerRequest) && historyReadScopeRef.current === historyReadScope;
      const safeMode = `resonances:${historyOrder}`;

      const receipts = new Map();
      resonanceActivity.historyRead = receipts;
      const readRows = async () => normalizeSavedPieces(await getNexusResonancePieces(HISTORY_LIMIT, historyOrder, {
        ...ownerRequest.options,
        includePieceV2: true,
      }));
      historyReadScope.pending = true;
      historyReadScope.settledAt = null;
      historyReadScope.headAtStart = currentOtherHeads.current.latestResonanceSavedAt;
      setHistoryState(previous => hasSettledList(previous, historyReadScope)
        ? previous : { ...LOADING_HISTORY, scope: historyReadScope });
      try {
        const missedConfirmedWrite = (rows) => {
          const loadedIds = new Set(rows.map(resolvePieceQInstanceId));
          return [...receipts].some(([id, receipt]) => receipt.resonated && !loadedIds.has(id));
        };
        let rows = await readRows();
        if (!isCurrentRead()) return;
        while (missedConfirmedWrite(rows)) {
          // A save completed during the read. Recheck access before displaying it in history.
          receipts.clear();
          rows = await readRows();
          if (!isCurrentRead()) return;
        }
        historyReadScope.settledAt = Date.now();
        setHistoryState({
          scope: historyReadScope,
          loading: false,
          loadedModes: { [safeMode]: true },
          order: historyOrder,
          resonances: reconcileResonanceHistory(rows, receipts, historyOrder, HISTORY_LIMIT),
          error: "",
        });
      } catch (e) {
        if (!isCurrentRead()) return;
        console.warn("NexusScreen: loadHistory failed", e);
        setHistoryState(previous => keepAfterReadFailure(previous, historyReadScope, e) ? previous : {
          scope: historyReadScope,
          loading: false,
          loadedModes: { [safeMode]: true },
          order: historyOrder,
          resonances: [],
          error: String(e?.message || "履歴を読み込めませんでした。"),
        });
      } finally {
        historyReadScope.pending = false;
        if (resonanceActivity.historyRead === receipts) resonanceActivity.historyRead = null;
        if (historyReadScope.reloadAfterRead && isCurrentRead()) {
          historyReadScope.reloadAfterRead = false;
          historyReadScope.settledAt = null;
          if (activeTabRef.current === "history" && navigation?.isFocused?.() !== false) void loadHistory(true);
        }
      }
    },
    [authInitializing, historyOrder, isTutorialMode, ownerRequest, isOwnerCurrent, historyReadScope, resonanceActivity, navigation]
  );

  useEffect(() => {
    if (!isTutorialMode) return;
    setOwnerFilterMode(OWNER_FILTER_ALL);
    setOwnerFilterUserId(null);
    setOwnerPickerVisible(false);
    void ensureTutorialPiecesSeed();
    if (activeTab !== "piece") {
      setActiveTab("piece");
    }
  }, [activeTab, ensureTutorialPiecesSeed, isTutorialMode]);

  useEffect(() => {
    if (ownerFilterMode !== OWNER_FILTER_SELF) return;
    if (!viewerUserId) {
      setOwnerFilterMode(OWNER_FILTER_ALL);
      setOwnerFilterUserId(null);
      return;
    }
    if (ownerFilterUserId !== viewerUserId) {
      setOwnerFilterUserId(viewerUserId);
    }
  }, [ownerFilterMode, ownerFilterUserId, viewerUserId]);

  useEffect(() => {
    if (ownerFilterMode !== OWNER_FILTER_USER) return;
    const selectedUserId = String(ownerFilterUserId || "").trim();
    if (!selectedUserId) {
      setOwnerFilterMode(OWNER_FILTER_ALL);
      setOwnerFilterUserId(null);
      return;
    }
    if (ownerOptionsLoading || !Array.isArray(ownerOptions) || ownerOptions.length <= 0) {
      return;
    }
    const stillSelectable = ownerOptions.some(
      (option) =>
        option.mode === OWNER_FILTER_USER &&
        String(option.userId || "").trim() === selectedUserId
    );
    if (!stillSelectable) {
      setOwnerFilterMode(OWNER_FILTER_ALL);
      setOwnerFilterUserId(null);
    }
  }, [ownerFilterMode, ownerFilterUserId, ownerOptions, ownerOptionsLoading]);

  useEffect(() => {
    if (!ownerPickerVisible || showPieceControls) return;
    setOwnerPickerVisible(false);
  }, [ownerPickerVisible, showPieceControls]);

  useEffect(() => {
    if (!navigation?.addListener) return undefined;
    return navigation.addListener("focus", () => setFocusRevision((revision) => revision + 1));
  }, [navigation]);

  const loadActiveTab = activeTab === "emotion_log" ? loadEmotionLog
    : activeTab === "history" ? loadHistory : activeTab === "piece" ? loadPieces : null;
  useEffect(() => {
    if (navigation?.isFocused?.() !== false) void loadActiveTab?.();
  }, [focusRevision, loadActiveTab, navigation]);

  const listWarmup = useMemo(() => ({ feedStarted: false, historyStarted: false }), [ownerRequest]);
  useEffect(() => {
    if (!preloadPieceLists || authInitializing || isTutorialMode || !isOwnerCurrent(ownerRequest) ||
        activeTab !== "piece" || ownerFilterMode !== OWNER_FILTER_ALL || pieceOrder !== PIECE_ORDER_LATEST) return;
    if (!listWarmup.feedStarted) {
      listWarmup.feedStarted = true;
      if (pieceReadScope.settledAt === undefined) void loadPieces();
    }
    // Start the second list after the feed so the initially visible tab goes first.
    if (!listWarmup.historyStarted && pieceResult?.scope === pieceReadScope && !pieceResult.loading &&
        historyOrder === HISTORY_ORDER_LATEST && historyReadScope.settledAt === undefined) {
      listWarmup.historyStarted = true;
      void loadHistory();
    }
  }, [activeTab, authInitializing, historyOrder, historyReadScope, isOwnerCurrent, isTutorialMode, listWarmup,
    loadHistory, loadPieces, ownerFilterMode, ownerRequest, pieceOrder, pieceReadScope, pieceResult, preloadPieceLists]);

  useEffect(() => {
    if (navigation?.isFocused?.() === false) return;
    void loadOwnerOptions();
  }, [focusRevision, loadOwnerOptions, navigation]);

  const unreadSignal = useMemo(() => ({}), [ownerRequest, isTutorialMode]);
  useEffect(() => {
    const previousPieceUnread = unreadSignal.pieces;
    const previousPiecePostId = unreadSignal.latestPiecePostId;
    const previousEmotionUnread = unreadSignal.emotions;
    const previousEmotionHead = unreadSignal.emotionHead;
    const previousResonanceHead = unreadSignal.resonanceHead;
    unreadSignal.pieces = prefetchedPieceUnread;
    unreadSignal.latestPiecePostId = latestPiecePostId;
    unreadSignal.emotions = prefetchedEmotionLogUnread;
    unreadSignal.emotionHead = emotionLogHead;
    unreadSignal.resonanceHead = latestResonanceSavedAt;
    const newPiecePost = latestPiecePostId !== undefined && latestPiecePostId !== previousPiecePostId &&
      latestPiecePostId !== pieceReadScope.unreadAtStart?.latestPostId;
    const newPieceUnread = previousPieceUnread === false && prefetchedPieceUnread &&
      !pieceReadScope.unreadAtStart?.hasUnread;
    const clearedElsewhere = previousPieceUnread === true && !prefetchedPieceUnread &&
      ownerFilterMode === OWNER_FILTER_ALL && pieceOrder === PIECE_ORDER_LATEST && unreadPieceIds.length > 0;
    if ((newPiecePost || newPieceUnread || clearedElsewhere) && (pieceReadScope.settledAt != null || pieceReadScope.pending)) {
      pieceReadScope.settledAt = null;
      if (pieceReadScope.pending) pieceReadScope.reloadAfterRead = true;
      else if (activeTab === "piece" && navigation?.isFocused?.() !== false) void loadPieces(true);
    }
    const refreshChangedHead = (changed, readScope, tab, load) => {
      if (!changed || (readScope.settledAt == null && !readScope.pending)) return;
      readScope.settledAt = null;
      if (readScope.pending) readScope.reloadAfterRead = true;
      else if (activeTab === tab && navigation?.isFocused?.() !== false) void load(true);
    };
    const newEmotionHead = emotionLogHead !== undefined && emotionLogHead !== previousEmotionHead &&
      emotionLogHead !== emotionLogReadScope.headAtStart;
    const emotionUnreadWithoutHead = emotionLogHead === undefined &&
      previousEmotionUnread === false && prefetchedEmotionLogUnread;
    refreshChangedHead(newEmotionHead || emotionUnreadWithoutHead, emotionLogReadScope, "emotion_log", loadEmotionLog);
    if (latestResonanceSavedAt !== undefined && latestResonanceSavedAt !== previousResonanceHead &&
        latestResonanceSavedAt !== historyReadScope.headAtStart) {
      refreshChangedHead(true, historyReadScope, "history", loadHistory);
    }
  }, [activeTab, emotionLogHead, emotionLogReadScope, historyReadScope, latestPiecePostId, latestResonanceSavedAt,
    loadEmotionLog, loadHistory, loadPieces, navigation, ownerFilterMode, pieceOrder, pieceReadScope,
    prefetchedEmotionLogUnread, prefetchedPieceUnread, unreadPieceIds.length, unreadSignal]);

  const handleRefreshTab = useCallback(async () => {
    if (refreshing || navigation?.isFocused?.() === false) return;
    setRefreshing(true);
    try {
      if (loadActiveTab) await loadActiveTab(true);
      else {
        invalidateReads(["piece"]);
        await ownerHistoryRef.current?.act("loadHistory");
      }
    } finally {
      setRefreshing(false);
    }
  }, [invalidateReads, loadActiveTab, navigation, refreshing]);

  const handlePressGuide = useCallback(() => {
    try {
      if (navigation?.navigate) {
        navigation.navigate("CocolonGuide", { screenId: "piece" });
        return;
      }
    } catch (e) {
      console.warn("NexusScreen: navigate CocolonGuide failed", e);
    }

    try {
      const parent =
        typeof navigation?.getParent === "function" ? navigation.getParent() : null;
      if (parent && typeof parent.navigate === "function") {
        parent.navigate("CocolonGuide", { screenId: "piece" });
        return;
      }
    } catch (e) {
      console.warn("NexusScreen: parent navigate CocolonGuide failed", e);
    }

    Alert.alert("ガイド", "ガイド画面を開けませんでした。");
  }, [navigation]);

  const handleOpenOwner = useCallback(
    (userId) => {
      if (isTutorialMode) return;
      const viewedUserId = String(userId || "").trim();
      if (!viewedUserId) return;
      try {
        navigation?.navigate?.("Account", { viewedUserId });
      } catch {
        // noop
      }
    },
    [isTutorialMode, navigation]
  );

  const canResonatePieceOwner = useCallback(
    (ownerUserId) => {
      const normalizedOwnerUserId = String(ownerUserId || "").trim();
      if (!normalizedOwnerUserId || normalizedOwnerUserId === viewerUserId) {
        return false;
      }

      const selectableFollowOwner = (ownerPickerOptions || []).some(
        (option) =>
          option?.mode === OWNER_FILTER_USER &&
          String(option?.userId || "").trim() === normalizedOwnerUserId
      );
      if (selectableFollowOwner) return true;

      return (
        ownerFilterMode === OWNER_FILTER_USER &&
        String(ownerFilterUserId || "").trim() === normalizedOwnerUserId
      );
    },
    [ownerFilterMode, ownerFilterUserId, ownerPickerOptions, viewerUserId]
  );

  const canResonatePiece = useCallback(
    (item) => {
      if (isTutorialMode) return false;
      const ownerUserId = resolvePieceOwnerUserId(item);
      if (!viewerUserId || !ownerUserId || ownerUserId === viewerUserId) {
        return false;
      }

      const viewerState = readPieceViewerState(item);
      const serverAllows = viewerState.can_resonate ?? viewerState.canResonate;
      if (typeof serverAllows === "boolean") return serverAllows;
      return !isPieceV2Post(item) && canResonatePieceOwner(ownerUserId);
    },
    [canResonatePieceOwner, isTutorialMode, viewerUserId]
  );

  const handleSelectOwnerOption = useCallback(
    (option) => {
      const mode = option?.mode || OWNER_FILTER_ALL;
      if (mode === OWNER_FILTER_SELF && viewerUserId) {
        setOwnerFilterMode(OWNER_FILTER_SELF);
        setOwnerFilterUserId(viewerUserId);
      } else if (mode === OWNER_FILTER_USER && option?.userId) {
        setOwnerFilterMode(OWNER_FILTER_USER);
        setOwnerFilterUserId(String(option.userId));
      } else {
        setOwnerFilterMode(OWNER_FILTER_ALL);
        setOwnerFilterUserId(null);
      }
      setOwnerPickerVisible(false);
    },
    [viewerUserId]
  );

  const handleSetPieceOrder = useCallback((nextOrder) => {
    const normalized =
      nextOrder === PIECE_ORDER_OLDEST ? PIECE_ORDER_OLDEST : PIECE_ORDER_LATEST;
    setPieceOrder((current) => (current === normalized ? current : normalized));
  }, []);

  const handleSetHistoryOrder = useCallback((nextOrder) => {
    const normalized =
      nextOrder === HISTORY_ORDER_OLDEST ? HISTORY_ORDER_OLDEST : HISTORY_ORDER_LATEST;
    setHistoryOrder((current) => (current === normalized ? current : normalized));
  }, []);

  const handleOpenTutorialFlow = useCallback(() => {
    void ensureTutorialPiecesSeed();
    setTutorialStep(17);

    try {
      navigation?.navigate?.("TutorialFlow", {
        tutorialOpenAt: Date.now(),
      });
    } catch {
      Alert.alert(
        "チュートリアルを進められません",
        "もう一度お試しください。"
      );
    }
  }, [ensureTutorialPiecesSeed, navigation, setTutorialStep]);

  const handlePressPieceResonance = useCallback(
    async (item) => {
      if (!item || !isOwnerCurrent(ownerRequest) || !canResonatePiece(item)) return;

      const qInstanceId = resolvePieceQInstanceId(item);
      if (!qInstanceId || resonanceActivity.submitting.has(qInstanceId)) return;

      const published = isPieceV2Post(item);
      const requestedResonance = !isPieceResonated(item);
      resonanceActivity.submitting.add(qInstanceId);
      setResonanceSubmission(previous => ({
        activity: resonanceActivity,
        pendingById: {
          ...(previous?.activity === resonanceActivity ? previous.pendingById : NO_PENDING_RESONANCES),
          [qInstanceId]: { resonated: requestedResonance },
        },
      }));

      try {
        const result = published
          ? await setPublishedPieceResonance({ qInstanceId, resonated: requestedResonance }, ownerRequest.options)
          : await postNexusPieceResonance({
            qInstanceId,
            qKey: resolvePieceQKey(item),
            resonated: requestedResonance,
          }, ownerRequest.options);
        if (!isOwnerCurrent(ownerRequest)) return;
        if (published && (result?.q_instance_id !== qInstanceId ||
            typeof result.resonated !== "boolean" || !Number.isInteger(result.resonances) || result.resonances < 0)) {
          throw new Error("共鳴の更新結果を確認できませんでした。");
        }

        const resonated = typeof result?.resonated === "boolean" ? result.resonated : requestedResonance;
        const currentCount = normalizeDetailResonanceCount(item?.metrics?.resonances ?? item?.resonances);
        const countChange = Number(resonated) - Number(!requestedResonance);
        const receipt = {
          resonated,
          resonances: result?.resonances == null
            ? Math.max(0, currentCount + countChange)
            : normalizeDetailResonanceCount(result.resonances),
          views: result?.views == null ? null : normalizeDetailResonanceCount(result.views),
        };
        onResonanceChanged?.(qInstanceId, resonated);
        resonanceActivity.feedRead?.set(qInstanceId, receipt);
        resonanceActivity.historyRead?.set(qInstanceId, receipt);

        setPieceState((previous) => previous ? ({
          ...previous,
          items: previous.items.map((row) => resolvePieceQInstanceId(row) === qInstanceId
            ? applyPieceResonanceReceipt(row, receipt)
            : row),
        }) : previous);
        if (!historyReadScopeRef.current?.pending) {
          invalidateReads(["history"]);
        }
        setHistoryState((previous) => {
          if (previous?.scope !== historyReadScopeRef.current || previous.loading) return previous;
          return {
            ...previous,
            resonances: reconcileResonanceHistory(
              previous.resonances,
              new Map([[qInstanceId, receipt]]),
              previous.order,
              HISTORY_LIMIT
            ),
          };
        });
      } catch (e) {
        if (!isOwnerCurrent(ownerRequest)) return;
        if (published && isPublishedPieceUnavailable(e)) {
          invalidateReads(["piece", "history"]);
          Alert.alert("ピースを表示できません", "現在、このピースを閲覧できません。");
          return;
        }
        console.warn("NexusScreen: piece resonance failed", e);
        const statusCode = Number(e?.status || e?.statusCode || 0);
        const rawMessage = String(e?.message || "").trim();
        const message =
          statusCode === 403
            ? "フォローしているユーザーのピースにのみ共鳴できます。"
            : statusCode === 400 && rawMessage.toLowerCase().includes("self")
              ? "自分のピースには共鳴できません。"
              : rawMessage || "共鳴を更新できませんでした。";
        Alert.alert("共鳴を更新できません", message);
      } finally {
        resonanceActivity.submitting.delete(qInstanceId);
        if (isOwnerCurrent(ownerRequest)) {
          setResonanceSubmission(previous => {
            if (previous?.activity !== resonanceActivity) return previous;
            const pendingById = { ...previous.pendingById };
            delete pendingById[qInstanceId];
            return Object.keys(pendingById).length ? { activity: resonanceActivity, pendingById } : null;
          });
        }
      }
    },
    [canResonatePiece, ownerRequest, isOwnerCurrent, invalidateReads, resonanceActivity, onResonanceChanged]
  );

  const startOwnPieceAction = useCallback((pieceId, initialAction) => {
    if (!isSavedPieceId(pieceId) || !isOwnerCurrent(ownerRequest) || navigation?.isFocused?.() === false ||
        ownPieceActionScopeRef.current !== ownPieceActionScope ||
        !["piece", "posted_history"].includes(activeTabRef.current) ||
        !(initialAction === "image" && canEditOwnPieceImage || initialAction === "delete" && canDeleteOwnSavedPiece)) return;
    const serial = ++ownPieceActionSerial.current;
    setOwnPieceAction(current => current?.scope === ownPieceActionScope ? current : {
      scope: ownPieceActionScope,
      serial,
      savedPiece: { pieceId, expectedUserId: viewerUserId, initialAction },
    });
  }, [canDeleteOwnSavedPiece, canEditOwnPieceImage, isOwnerCurrent, navigation, ownPieceActionScope, ownerRequest, viewerUserId]);

  const finishOwnPieceAction = useCallback((deletedPieceId) => {
    if (!activeOwnPieceAction || ownPieceActionScopeRef.current !== activeOwnPieceAction.scope) return;
    setOwnPieceAction(current => current === activeOwnPieceAction ? null : current);
    if (deletedPieceId === activeOwnPieceAction.savedPiece.pieceId) {
      ownerHistoryRef.current?.refreshPublishedHistory?.();
    }
  }, [activeOwnPieceAction]);

  const canOpenPieceImage = item => canEditOwnPieceImage && !!savedPieceIdFromPost(item) &&
    resolvePieceOwnerUserId(item) === viewerUserId;
  const canDeletePiece = item => !isTutorialMode && !!viewerUserId && !!resolvePieceQInstanceId(item) &&
    resolvePieceOwnerUserId(item) === viewerUserId &&
    (!isPieceV2Post(item) || canDeleteOwnSavedPiece && !!savedPieceIdFromPost(item));
  const handleOpenPieceImage = item => {
    if (canOpenPieceImage(item) && activeTabRef.current === "piece") startOwnPieceAction(savedPieceIdFromPost(item), "image");
  };

  const handlePressPieceDelete = useCallback(
    (item) => {
      if (isTutorialMode || !isOwnerCurrent(ownerRequest)) return;

      const qInstanceId = resolvePieceQInstanceId(item);
      const ownerUserId = resolvePieceOwnerUserId(item);
      if (!qInstanceId || !viewerUserId || ownerUserId !== viewerUserId) {
        return;
      }
      if (isPieceV2Post(item)) {
        if (activeTabRef.current === "piece") startOwnPieceAction(savedPieceIdFromPost(item), "delete");
        return;
      }
      if (pieceDeleteSubmittingIds[qInstanceId]) return;

      Alert.alert(
        "ピースを削除しますか？",
        "本当に削除しますか？元に戻せません。",
        [
          { text: "キャンセル", style: "cancel" },
          {
            text: "削除",
            style: "destructive",
            onPress: async () => {
              if (!isOwnerCurrent(ownerRequest)) return;
              setPieceDeleteSubmittingIds((prev) => ({
                ...(prev || {}),
                [qInstanceId]: true,
              }));

              try {
                await deleteNexusPiece({ qInstanceId }, ownerRequest.options);
                if (!isOwnerCurrent(ownerRequest)) return;
                if (activeTabRef.current === "posted_history") void ownerHistoryRef.current?.act("loadHistory");
                else setOpenedOwnerHistoryScope(null);
                invalidateReads(["piece"]);
              } catch (e) {
                if (!isOwnerCurrent(ownerRequest)) return;
                console.warn("NexusScreen: piece delete failed", e);
                const statusCode = Number(e?.status || e?.statusCode || 0);
                const rawMessage = String(e?.message || "").trim();
                const message =
                  statusCode === 403
                    ? "自分のピースだけ削除できます。"
                    : rawMessage || "ピースを削除できませんでした。";
                Alert.alert("削除できません", message);
              } finally {
                if (!isOwnerCurrent(ownerRequest)) return;
                setPieceDeleteSubmittingIds((prev) => {
                  const next = { ...(prev || {}) };
                  delete next[qInstanceId];
                  return next;
                });
              }
            },
          },
        ]
      );
    },
    [isTutorialMode, pieceDeleteSubmittingIds, viewerUserId, ownerRequest, isOwnerCurrent, invalidateReads, startOwnPieceAction]
  );

  const getTutorialTargetRef = useCallback(() => {
    if (!isNexusTutorialStep) return null;

    switch (tutorialStep) {
      case 14:
        return pieceTabRef;
      case 15:
        return selfPieceCardRef;
      case 16:
        return followedPieceCardRef;
      default:
        return null;
    }
  }, [isNexusTutorialStep, tutorialStep]);

  const tutorialOverlayConfig = useMemo(() => {
    if (!isNexusTutorialStep) return null;

    switch (tutorialStep) {
      case 13:
        return {
          step: 13,
          mode: "info",
          title: "ピース画面",
          message:
            "ピース画面の説明をします。\n\n自分やフォローしているユーザーのピースや感情通知を閲覧することができます。",
          nextLabel: "投稿タブへ",
          onNext: () => setTutorialStep(14),
          disableSpotlight: true,
          dimOpacity: 0,
        };
      case 14:
        return {
          step: 14,
          mode: "info",
          title: "投稿タブ",
          message:
            "投稿タブでは、自分やフォローしているユーザーのピースを一覧で確認できます。",
          nextLabel: "自分のピースへ",
          onNext: () => setTutorialStep(15),
        };
      case 15:
        return {
          step: 15,
          mode: "info",
          title: "自分のピース",
          message:
            "先ほどの入力から生成した自分のピースです。\n\n問いと答えとして、読みやすく整えています。",
          nextLabel: "Userのピースへ",
          onNext: () => setTutorialStep(16),
        };
      case 16:
        return {
          step: 16,
          mode: "info",
          title: "フォロー中ユーザーのピース",
          message:
            "フォロー中ユーザーのピースも同じように閲覧できます。\n\n次は、感情入力からつながる4つの体験を表で見ます。",
          nextLabel: "つながり表を見る",
          onNext: handleOpenTutorialFlow,
          cardPlacement: "top",
        };
      default:
        return null;
    }
  }, [handleOpenTutorialFlow, isNexusTutorialStep, tutorialStep, setTutorialStep]);

  const syncTutorialTargetRect = useCallback(async () => {
    if (!isNexusTutorialStep) {
      return null;
    }

    const targetRef = getTutorialTargetRef();
    if (!targetRef || !screenRootRef.current) {
      return null;
    }

    return syncTutorialSpotlightTarget({
      enabled: isNexusTutorialStep,
      targetRef,
      rootRef: screenRootRef,
      scrollRef,
      currentScrollYRef,
      overlayMetrics: tutorialOverlayMetrics,
      windowHeight,
      safeInsets,
      cardPlacement: tutorialOverlayConfig?.cardPlacement || "bottom",
      measureOptions: {
        maxAttempts: 3,
        settleFrames: 1,
      },
    });
  }, [
    getTutorialTargetRef,
    isNexusTutorialStep,
    safeInsets,
    tutorialOverlayConfig?.cardPlacement,
    tutorialOverlayMetrics,
    windowHeight,
  ]);

  useLayoutEffect(() => {
    if (!isNexusTutorialStep) {
      setTutorialTargetRect(null);
      setTutorialOverlayMetrics(null);
      return;
    }

    let cancelled = false;

    const run = async () => {
      await waitForTutorialFrames(2);
      if (cancelled) return;

      const nextRect = await syncTutorialTargetRect();
      if (!cancelled) {
        setTutorialTargetRect(nextRect);
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [
    isNexusTutorialStep,
    tutorialStep,
    activeTab,
    tutorialPieceItems.length,
    tutorialOverlayMetrics,
    syncTutorialTargetRect,
  ]);

  const renderActiveTab = () => {
    switch (activeTab) {
      case "posted_history":
        return null;
      case "emotion_log":
        return (
          <NexusEmotionLogSection
            emotionLogState={emotionLogState}
            unreadRows={unreadEmotionRows}
            onRowLayout={handleVisibleRowLayout}
            styles={styles}
            colors={colors}
            ui={ui}
          />
        );
      case "history":
        return (
          <NexusHistorySection
            isTutorialMode={isTutorialMode}
            historyState={displayHistoryState}
            viewerUserId={viewerUserId}
            historyOrder={historyOrder}
            historyLoadedModeKey={historyLoadedModeKey}
            styles={styles}
            colors={colors}
            handleSetHistoryOrder={handleSetHistoryOrder}
            handleOpenOwner={handleOpenOwner}
            canResonatePiece={canResonatePiece}
            resonanceSubmittingIds={resonanceSubmittingIds}
            handlePressPieceResonance={handlePressPieceResonance}
            unreadRows={unreadResonanceRows}
            onRowLayout={handleVisibleRowLayout}
          />
        );
      case "piece":
      default:
        return (
          <NexusPieceFeedSection
            isTutorialMode={isTutorialMode}
            tutorialPieceItems={tutorialPieceItems}
            selfPieceCardRef={selfPieceCardRef}
            followedPieceCardRef={followedPieceCardRef}
            handleOpenOwner={handleOpenOwner}
            showPieceControls={showPieceControls}
            styles={styles}
            colors={colors}
            ownerOptionsLoading={ownerOptionsLoading}
            selectedOwnerLabel={selectedOwnerLabel}
            setOwnerPickerVisible={setOwnerPickerVisible}
            pieceOrder={pieceOrder}
            handleSetPieceOrder={handleSetPieceOrder}
            pieceState={displayPieceState}
            pieceEmptyText={pieceEmptyText}
            viewerUserId={viewerUserId}
            canResonatePiece={canResonatePiece}
            resonanceSubmittingIds={resonanceSubmittingIds}
            handlePressPieceResonance={handlePressPieceResonance}
            pieceDeleteSubmittingIds={pieceDeleteSubmittingIds}
            handlePressPieceDelete={handlePressPieceDelete}
            canDeletePiece={canDeletePiece}
            canOpenPieceImage={canOpenPieceImage}
            handleOpenPieceImage={handleOpenPieceImage}
            onPieceLayout={handleVisibleRowLayout}
          />
        );
    }
  };

  return (
    <SafeAreaView edges={["left", "right"]} ref={screenRootRef} collapsable={false} style={styles.container}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.BG_SILVER}
      />
      <ScrollView
        ref={scrollRef}
        refreshControl={!isTutorialMode && viewerUserId
          ? <RefreshControl refreshing={refreshing} onRefresh={handleRefreshTab} tintColor={colors.TITLE_GOLD} colors={[colors.TITLE_GOLD]} />
          : undefined}
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onLayout={(event) => {
          pieceViewportRef.current.height = event.nativeEvent.layout.height;
          scheduleVisibleRowCheck();
        }}
        onScroll={(e) => {
          currentScrollYRef.current =
            e?.nativeEvent?.contentOffset?.y ?? currentScrollYRef.current;
          scheduleVisibleRowCheck();
        }}
      >
        <NexusHeader titleRef={titleRef} colors={colors} ui={ui} />

        <NexusTabBar
          activeTab={activeTab}
          setActiveTab={handleSelectTab}
          pieceTabRef={pieceTabRef}
          pieceTabUnread={pieceTabUnread}
          emotionLogTabUnread={emotionLogTabUnread}
          resonanceTabUnread={resonanceTabUnread}
          showPostedHistory={canReadOwnPieces || hasOpenedOwnerHistory}
          tabWidth={tabWidth}
          styles={styles}
        />

        <View style={styles.tabContent} onLayout={(event) => {
          pieceViewportRef.current.sectionTop = event.nativeEvent.layout.y;
          scheduleVisibleRowCheck();
        }}>
          {renderActiveTab()}
          {hasOpenedOwnerHistory ? (
            <PieceOwnerHistoryScreen
              key={`${viewerUserId}:${authOwnerGeneration}`}
              inline
              visible={activeTab === "posted_history"}
              expectedUserId={viewerUserId}
              historyRef={ownerHistoryRef}
              scrollToHistoryTop={scrollToHistoryTop}
              publishedPieces={ownPublishedPieces}
              onOwnPieceAction={startOwnPieceAction}
            />
          ) : null}
        </View>
        <CocolonButton variant="secondary" style={styles.guideFooter} title="ピースについて" onPress={handlePressGuide} />
      </ScrollView>

      {activeOwnPieceAction ? (
        <PieceOwnerHistoryScreen
          key={activeOwnPieceAction.serial}
          inline
          actionOnly
          expectedUserId={viewerUserId}
          savedPiece={activeOwnPieceAction.savedPiece}
          onActionFinished={finishOwnPieceAction}
        />
      ) : null}

      <NexusOwnerPickerModal
        visible={ownerPickerVisible && showPieceControls}
        onClose={() => setOwnerPickerVisible(false)}
        styles={styles}
        colors={colors}
        ownerPickerOptions={ownerPickerOptions}
        ownerFilterMode={ownerFilterMode}
        ownerFilterUserId={ownerFilterUserId}
        handleSelectOwnerOption={handleSelectOwnerOption}
      />

      {tutorialOverlayConfig ? (
        <TutorialOverlay
          visible={isNexusTutorialStep}
          targetRect={tutorialOverlayConfig.disableSpotlight ? null : tutorialTargetRect}
          title={tutorialOverlayConfig.title}
          message={tutorialOverlayConfig.message}
          step={tutorialOverlayConfig.step}
          totalSteps={TUTORIAL_TOTAL_STEPS}
          mode={tutorialOverlayConfig.mode}
          nextLabel={tutorialOverlayConfig.nextLabel}
          onNext={tutorialOverlayConfig.onNext}
          onMetricsChange={setTutorialOverlayMetrics}
          showStepPill={false}
          actionHint={tutorialOverlayConfig.actionHint}
          cardPlacement={tutorialOverlayConfig.cardPlacement}
          dimOpacity={tutorialOverlayConfig.dimOpacity}
          blockBackgroundTouches={tutorialOverlayConfig.blockBackgroundTouches !== false}
        />
      ) : null}
    </SafeAreaView>
  );
}

function createStyles(COLORS, ui) {
  const font = ui?.font || {};
  const text = ui?.text || {};
  return StyleSheet.create(
    applyTypographyTokens(
      {
        container: {
      flex: 1,
      backgroundColor: COLORS.BG_SILVER,
    },
        scrollContainer: {
      paddingTop: 16,
      paddingBottom: 24,
      paddingHorizontal: CONTENT_HORIZONTAL_PADDING,
      alignItems: "stretch",
      width: '100%',
      maxWidth: CONTENT_MAX_WIDTH,
      alignSelf: 'center',
    },
        guideFooter: { marginTop: 16 },
        tabBar: {
      marginBottom: 16,
    },
        tabBarContent: {
      gap: TAB_GAP,
    },
        tabItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      minHeight: 48,
      paddingVertical: 10,
      paddingHorizontal: 8,
      backgroundColor: COLORS.FIELD_BG,
      borderWidth: 1,
      borderColor: ui.sectionFrame.borderColor,
      borderRadius: ui.radius.button,
      overflow: "hidden",
    },
        tabItemActive: {
      backgroundColor: COLORS.GOLD_BUTTON,
      borderColor: COLORS.GOLD_BUTTON_BORDER,
    },
        tabLabelText: {
      color: COLORS.TEXT_ON_LIGHT,
      flexShrink: 1,
      textAlign: 'center',
    },
        tabLabelTextActive: {
      color: COLORS.ACCENT_TEXT,
    },
        tabContent: {
          marginTop: 2,
        },
        pieceControls: {
      marginBottom: 16,
    },
        ownerFilterButton: {
      borderRadius: 16,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      backgroundColor: COLORS.FIELD_BG,
      paddingHorizontal: 12,
      paddingVertical: 12,
      minHeight: 48,
    },
        ownerFilterButtonDisabled: {

    },
        ownerFilterButtonContent: {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        },
        ownerFilterSideSlot: {
          width: 24,
          alignItems: "flex-end",
          justifyContent: "center",
        },
        ownerFilterButtonText: {
      flex: 1,
      color: COLORS.TEXT_ON_LIGHT,
      textAlign: "center",
    },
        pieceSortRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: 'flex-start',
      marginTop: 12,
      flexWrap: 'wrap',
      gap: 8,
    },
        pieceSortButton: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      backgroundColor: COLORS.FIELD_BG,
      minHeight: 44,
      justifyContent: 'center',
    },
        pieceSortButtonSpacer: {
      marginLeft: 0,
    },
        pieceSortButtonActive: {
      backgroundColor: COLORS.GOLD_BUTTON,
      borderColor: COLORS.GOLD_BUTTON_BORDER,
    },
        pieceSortButtonText: {
      color: COLORS.TEXT_ON_LIGHT,
    },
        pieceSortButtonTextActive: {
      color: COLORS.ACCENT_TEXT,
    },
        loader: {
          marginTop: 24,
          marginBottom: 24,
        },
        emptyText: {
      color: text.description ?? COLORS.TEXT_SUBTLE,
    },
        errorText: {
      color: COLORS.ERROR,
    },
        subsectionTitle: {
      color: COLORS.TEXT_ON_LIGHT,
      marginBottom: 12,
      marginTop: 0,
    },
        emotionLogCard: {
      backgroundColor: COLORS.FIELD_BG,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: ui.sectionFrame.borderColor,
      paddingVertical: 0,
      shadowColor: "#000",
      shadowOpacity: 0.06,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
      elevation: 1,
    },
        emotionLogRow: {
      paddingVertical: 20,
      paddingHorizontal: 20,
    },
        emotionLogName: {
      color: COLORS.TEXT_ON_LIGHT,
    },
        emotionLogBadgeArea: {
      marginTop: 12,
      alignItems: 'flex-start',
    },
        emotionLogNoEmotion: {
      width: "100%",
      color: text.description ?? COLORS.TEXT_SUBTLE,
      textAlign: 'left',
    },
        emotionLogBadgeRow: {
      width: "100%",
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: 'flex-start',
      gap: 6,
    },
        emotionLogBadge: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 999,
      marginHorizontal: 0,
      marginVertical: 0,
    },
        emotionLogBadgeText: {
    },
        emotionLogTime: {
      color: text.description ?? COLORS.TEXT_SUBTLE,
    },
        emotionLogSeparator: {
      height: 1,
      backgroundColor: COLORS.CARD_BORDER,
      marginLeft: 20,
      marginRight: 20,
    },
        simpleCard: {
      borderRadius: 24,
      borderWidth: 1,
      borderColor: ui.sectionFrame.borderColor,
      backgroundColor: COLORS.FIELD_BG,
      paddingHorizontal: 20,
      paddingVertical: 16,
      marginBottom: 12,
      shadowColor: "#000",
      shadowOpacity: 0.06,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
      elevation: 1,
      minHeight: 56,
    },
        simpleCardHeader: {
      flexDirection: 'column',
      alignItems: 'stretch',
      justifyContent: "space-between",
      marginBottom: 0,
      gap: 6,
    },
        simpleCardTitle: {
      color: COLORS.TEXT_ON_LIGHT,
      paddingRight: 0,
    },
        simpleCardMeta: {
      color: text.description ?? COLORS.TEXT_SUBTLE,
    },
        historyControls: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: 'flex-start',
      marginBottom: 16,
      flexWrap: 'wrap',
    },
        historySortRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: 'wrap',
      gap: 8,
    },
        historySortButton: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      backgroundColor: COLORS.FIELD_BG,
      minHeight: 44,
      justifyContent: 'center',
    },
        historySortButtonSpacer: {
      marginLeft: 0,
    },
        historySortButtonActive: {
      backgroundColor: COLORS.GOLD_BUTTON,
      borderColor: COLORS.GOLD_BUTTON_BORDER,
    },
        historySortButtonText: {
      color: COLORS.TEXT_ON_LIGHT,
    },
        historySortButtonTextActive: {
      color: COLORS.ACCENT_TEXT,
    },
        pickerBackdrop: {
      flex: 1,
      backgroundColor: "rgba(15, 23, 42, 0.38)",
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingVertical: 20,
    },
        pickerCard: {
      width: "100%",
      maxWidth: 520,
      maxHeight: '100%',
      borderRadius: 24,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      backgroundColor: COLORS.FIELD_BG,
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 20,
      shadowColor: "#000",
      shadowOpacity: 0.06,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
      elevation: 1,
      flexShrink: 1,
    },
        pickerHeader: {
      marginBottom: 16,
    },
        pickerTitle: {
      color: COLORS.TEXT_ON_LIGHT,
      textAlign: "center",
    },
        pickerScroll: {
      width: "100%",
      flexShrink: 1,
    },
        pickerScrollContent: {
          paddingVertical: 4,
        },
        pickerOption: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderRadius: 16,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      backgroundColor: COLORS.FIELD_BG,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 8,
      minHeight: 48,
    },
        pickerOptionActive: {
      borderColor: COLORS.ON_SURFACE_TONAL,
      backgroundColor: COLORS.SURFACE_TONAL,
    },
        pickerOptionTextWrap: {
      flex: 1,
      paddingRight: 10,
      minWidth: 0,
    },
        pickerOptionText: {
      color: COLORS.TEXT_ON_LIGHT,
    },
        pickerOptionTextActive: {
      color: COLORS.ON_SURFACE_TONAL,
    },
        pickerOptionMeta: {
      marginTop: 3,
      color: text.description ?? COLORS.TEXT_SUBTLE,
    },
        pickerOptionMetaActive: {
      color: COLORS.ON_SURFACE_TONAL,
    },
        pickerActionRow: {
      marginTop: 16,
      width: "100%",
    },
      },
      ui, {"tabLabelText":"button","ownerFilterButtonText":"button","pieceSortButtonText":"button","emptyText":"description","errorText":"description","subsectionTitle":"sectionTitle","emotionLogName":"body","emotionLogNoEmotion":"description","emotionLogBadgeText":"description","emotionLogTime":"meta","simpleCardTitle":"body","simpleCardMeta":"meta","historySortButtonText":"button","pickerTitle":"modalTitle","pickerOptionText":"body","pickerOptionMeta":"meta"}
    )
  );
}

