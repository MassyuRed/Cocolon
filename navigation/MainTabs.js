import React, { useEffect, useRef, useState } from "react";
import { AppState, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CommonActions, StackActions } from "@react-navigation/native";
import { createBottomTabNavigator, BottomTabBar } from "@react-navigation/bottom-tabs";
import Ionicons from "react-native-vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import messaging from "@react-native-firebase/messaging";

import { useAuth } from "../AuthContext";
import { useOwnerRequestScope } from "../hooks/useOwnerRequestScope";
import { useUnread } from "../UnreadContext";
import { useSubscription } from "../SubscriptionContext";
import { getWatashiMapAccess, isWatashiMapSubscriptionRequired } from "../components/selfStructure/watashiMapAccessPolicy";
import { canOpenDeepInsight, getDeepInsightTier } from "../features/home/deepInsightAccess";
import { useTutorial } from "../TutorialContext";
import { useTheme } from "../theme/ThemeContext";
import { supabase } from "../lib/supabase";
import { ANALYSIS_WIRE, PIECE_WIRE, SELF_STRUCTURE_WIRE, deleteWireSectionKeys, withWatashiMapRetainedRead } from "../lib/compat/legacyWireContracts";
import { getCurrentUserId } from "../lib/user";
import { RESONANCE_HISTORY_SEEN_KEY } from "../lib/accountLocalCleanup";
import { API_BASE_URL, apiFetch, apiGet, apiPost } from "../lib/apiClient";
import { getNexusEmotionLogUnreadStatus, getNexusPiecesAsQnaList, getNexusPiecesUnreadStatus,
  getNexusResonancePieces, markNexusEmotionLogFeedRead } from "../lib/nexusApi";
import { subscribeNexusFeedChanges } from "../lib/nexusFeedChanges";
import { subscribeFollowRequestReadChanges } from "../lib/followRequestReadChanges";
import { isNewerUnreadDate, resolvePieceQInstanceId } from "../screens/nexus/nexusHistoryModel";
import { getNoticesCurrent } from "../lib/noticeApi";
import { subscribeNoticeReadChanges } from "../lib/noticeReadChanges";
import { subscribeToFollowChanges } from "../screens/account/followChanges";
import { useAnalysisUnreadBadges } from "../screens/analysis/useAnalysisUnreadBadges";
import { hasPushNotificationPermission } from "../lib/pushToken";
import { BottomTabUnreadBadge } from "../components/UnreadBadge";
import GlobalFrameLayout, { FRAME_BORDER_WIDTH } from "../components/GlobalFrameLayout";
import { navigationRef, buildAnalysisRootNavigationParams } from "./navigationRef";
import { requestOpenRouteFromNotification, resolveNotificationTargetRoute } from "./notificationRouting";
import InputStackNavigator from "./InputStackNavigator";
import AnalysisStackNavigator from "./AnalysisStackNavigator";
import PieceStackNavigator from "./PieceStackNavigator";
import AppStartupLoadingView from "../runtime/AppStartupLoadingView";
import SettingsStackNavigator from "./SettingsStackNavigator";
import {
  ANALYSIS_STARTUP_REVALIDATE_DELAY_MS,
  ANALYSIS_STARTUP_WARMUP_MIN_INTERVAL_MS,
  EMOTION_LOG_UNREAD_POLL_MS,
  HIDDEN_SCREENS,
  MAIN_TAB_ROUTES,
  NOTICE_UNREAD_POLL_MS,
  PIECE_UNREAD_POLL_MS,
  PIECE_SUB_ROUTES,
  SCREEN_PREFETCH_DEFER_MS,
  SCREEN_PREFETCH_MIN_INTERVAL_MS,
  SELF_STRUCTURE_BANNER_AUTO_HIDE_MS,
  SELF_STRUCTURE_LATEST_STATUS_POLL_MS,
  UNREAD_PREFETCH_MIN_INTERVAL_MS,
} from "./navigationConstants";

const Tab = createBottomTabNavigator();
const RESONANCE_UNREAD_WINDOW = 20;
const INCOMING_PUSH_BANNER_MESSAGES = {
  deep_insight_theme_ready: "わたしを知る問いで新しいテーマの問いを受け取れます",
  deep_insight_record_ready: "わたしを知る問いに新しいふりかえりの問いが届きました",
  follow_request: "フォロー申請が届きました",
  emotion_log: "感情通知が届きました",
};

async function resolveCurrentUserId() {
  try {
    const id = await getCurrentUserId();
    if (id) return id;
  } catch {}

  try {
    const { data, error } = await supabase.auth.getUser();
    if (!error) {
      return data?.user?.id ?? null;
    }
  } catch {}

  return null;
}

function CocolonTabBar(props) {
  const { colors } = useTheme();
  const { state } = props;
  const currentRoute = state.routes[state.index];
  const currentRouteName = currentRoute?.name;
  const effectiveRouteName =
    PIECE_SUB_ROUTES.has(currentRouteName)
      ? "Piece"
      : currentRouteName;

  if (HIDDEN_SCREENS.has(currentRoute.name)) {
    return null;
  }

  const filteredRoutes = state.routes.filter((route) => MAIN_TAB_ROUTES.has(route.name));
  const activeIndex = Math.max(0, filteredRoutes.findIndex((r) => r.name === effectiveRouteName));
  const filteredState = {
    ...state,
    routes: filteredRoutes,
    index: activeIndex,
  };

  return (
    <View
      style={{
        backgroundColor: colors.SURFACE_TONAL,
        borderTopWidth: 0,
      }}
    >
      <BottomTabBar {...props} state={filteredState} />
    </View>
  );
}

function NotificationBanner({ colors, message, onPress }) {
  return (
    <TouchableOpacity
      activeOpacity={0.92}
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: colors.BORDER_GOLD,
        backgroundColor: colors.PANEL_BG,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        shadowColor: "#000000",
        shadowOpacity: 0.12,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
      }}
    >
      <Ionicons name="notifications-outline" size={18} color={colors.TITLE_GOLD} style={{ marginRight: 10 }} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.TEXT_ON_LIGHT, fontSize: 13, fontWeight: "700" }}>{message}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.TEXT_SUBTLE} />
    </TouchableOpacity>
  );
}

export function createPieceSaveRecovery(owner) {
  const pending = new Map();
  const sourceKey = (inputId, questionId) => JSON.stringify([inputId, questionId ?? null]);
  const entryKey = entry => {
    const source = entry.operation.request.source_ref;
    return sourceKey(source.source_input_id, source.deep_insight_question_id);
  };
  const publication = runtime => runtime !== null && typeof runtime === 'object';
  let active = true;
  return Object.freeze({
    find(expectedUserId, savedInputId, deepInsightQuestionId) {
      return active && owner && expectedUserId === owner
        ? pending.get(sourceKey(savedInputId, deepInsightQuestionId))?.entry : undefined;
    },
    remember(entry) {
      const key = entryKey(entry);
      if (!active || !owner || entry.operation.expectedUserId !== owner || pending.has(key)) return false;
      pending.set(key, { entry, stop: null, quotaExhausted: false });
      return true;
    },
    forget(entry) {
      const key = entryKey(entry);
      if (pending.get(key)?.entry === entry) pending.delete(key);
    },
    setQuotaExhausted(entry, value) {
      if (!active) return;
      const record = pending.get(entryKey(entry));
      if (record?.entry === entry) record.quotaExhausted = value === true;
    },
    isQuotaExhausted(entry) {
      const record = pending.get(entryKey(entry));
      return active && record?.entry === entry && record.quotaExhausted === true;
    },
    markDisabled(entry, runtime) {
      const record = pending.get(entryKey(entry));
      if (record?.entry !== entry) return;
      if (!record.stop) record.stop = { publications: new WeakSet(), unknown: false };
      if (publication(runtime)) record.stop.publications.add(runtime);
      else record.stop.unknown = true;
    },
    canResume(entry, runtime, eligible, runtimeRefresh = false) {
      if (!active) return false;
      const record = pending.get(entryKey(entry));
      if (record?.entry !== entry) return false;
      if (!record.stop) return true;
      if (!eligible || !publication(runtime) || record.stop.publications.has(runtime)) return false;
      if (record.stop.unknown && runtimeRefresh) record.stop.unknown = false;
      return !record.stop.unknown;
    },
    activate() { active = true; },
    revoke() { active = false; pending.clear(); },
  });
}

export default function MainTabs() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const navigationFontScale = Math.max(1, Number(fontScale) || 1);
  const tabIconAreaHeight = 28 + (navigationFontScale - 1) * 18;
  const tabLabelLineHeight = 18;
  // The item adds 5px above and below the icon/label stack.
  const tabBarContentHeight = Math.ceil(8 + 10 + tabIconAreaHeight + tabLabelLineHeight * navigationFontScale);
  const {
    getScopeUnread,
    getFeatureUnread,
    setUnread,
    setUnreadGroup,
    getPrefetchEntryFresh,
    setPrefetch,
    applyStartupSnapshot,
  } = useUnread();

  const { isPaid, loading: subscriptionLoading, tier, ownerId: subscriptionOwnerId,
    subscriptionBootstrapLoaded, subscriptionBootstrapLoading } = useSubscription();
  const { session, recoveryMode, authOwnerGeneration } = useAuth();
  const {
    isTutorialMode,
    tutorialFlagsLoaded,
    tutorialCompleted,
    tutorialSkipped,
    tutorialCompletionInProgress,
  } = useTutorial();
  const tutorialOfferGenerationRef = useRef(null);
  const [isAppActive, setIsAppActive] = useState(() => (AppState?.currentState || "active") === "active");
  const [selfStructureBanner, setSelfStructureBanner] = useState({ visible: false, reportMode: "standard" });
  const [selfStructureStatus, setSelfStructureStatus] = useState(null);
  const [incomingPushBanners, setIncomingPushBanners] = useState([]);
  const [deepInsightReady, setDeepInsightReady] = useState(null);
  const incomingPushNotifiedRef = useRef(new Set());
  const selfStructureBannerHideTimerRef = useRef(null);
  const selfStructureLatestVersionRef = useRef(null);
  const selfStructureLatestInitializedRef = useRef(false);
  const selfStructureStatusSequenceRef = useRef(0);
  const selfStructurePushVersionRef = useRef(null);
  const selfStructureNotifiedVersionRef = useRef(null);
  const analysisStartupWarmupLastRunAtRef = useRef(0);
  const analysisStartupWarmupTimerRef = useRef(null);
  const analysisStartupWarmupSeqRef = useRef(0);
  const analysisSubscriptionRefreshPendingRef = useRef(false);

  const [activeRouteName, setActiveRouteName] = useState("Input");
  const [activeLeafName, setActiveLeafName] = useState("Input");
  const [initialInputOwner, setInitialInputOwner] = useState(null);
  const [startupComplete, setStartupComplete] = useState(false);
  const currentOwner = session?.user?.id || null;
  const deepInsightTier = getDeepInsightTier(tier, subscriptionLoading, currentOwner, subscriptionOwnerId);
  const deepInsightScope = React.useMemo(() => ({ tier: deepInsightTier }),
    [currentOwner, authOwnerGeneration, deepInsightTier]);
  const deepInsightScopeRef = useRef(deepInsightScope);
  deepInsightScopeRef.current = deepInsightScope;
  const canReadWatashiMap = getWatashiMapAccess(tier, subscriptionLoading, currentOwner, subscriptionOwnerId) === "allowed";
  const mapPollScope = React.useMemo(() => ({}), [currentOwner, authOwnerGeneration, tier, canReadWatashiMap]);
  const mapPollScopeRef = useRef(mapPollScope);
  mapPollScopeRef.current = mapPollScope;
  const { scope: ownerRequest, isCurrent: isOwnerCurrent } = useOwnerRequestScope(currentOwner, authOwnerGeneration);
  const pieceUnreadScope = React.useMemo(() => ({ localResonances: new Set() }),
    [currentOwner, authOwnerGeneration, isTutorialMode]);
  const pieceUnreadScopeRef = useRef(pieceUnreadScope);
  pieceUnreadScopeRef.current = pieceUnreadScope;
  const pieceUnreadPoll = React.useMemo(() => ({}), [ownerRequest, pieceUnreadScope]);
  const [pieceUnreadResult, setPieceUnreadResult] = useState(null);
  const pieceUnreadStatus = pieceUnreadResult?.scope === pieceUnreadScope ? pieceUnreadResult : null;
  const [resonanceUnreadResult, setResonanceUnreadStatus] = useState(null);
  const resonanceUnreadStatus = resonanceUnreadResult?.scope === pieceUnreadScope ? resonanceUnreadResult : null;
  const [emotionLogUnreadResult, setEmotionLogUnreadStatus] = useState(null);
  const emotionLogUnreadStatus = emotionLogUnreadResult?.scope === pieceUnreadScope ? emotionLogUnreadResult : null;
  const mapReadSnapshot = React.useMemo(() => ({ current: null }), [ownerRequest, subscriptionLoading, tier, isAppActive]);
  const currentMapStatus = canReadWatashiMap && selfStructureStatus?.mapPollScope === mapPollScope ? selfStructureStatus : null;
  const analysisUnread = useAnalysisUnreadBadges({ scope: ownerRequest, isCurrent: isOwnerCurrent,
    active: isAppActive && !isTutorialMode, tier, subscriptionLoading,
    canReadWatashiMap: canReadWatashiMap && !currentMapStatus?.accessDenied, currentMapStatus });
  const analysisHasUnread = analysisUnread.selfStructureLatestUnread || analysisUnread.selfStructureHistoryUnread
    || Object.values(analysisUnread.graphUnread).some(Boolean);
  const [pieceSaveScope, setPieceSaveScope] = useState(() => ({ owner: currentOwner,
    recovery: createPieceSaveRecovery(currentOwner) }));
  if (pieceSaveScope.owner !== currentOwner) {
    setPieceSaveScope({ owner: currentOwner, recovery: createPieceSaveRecovery(currentOwner) });
  }
  const saveRecovery = pieceSaveScope.recovery;
  useEffect(() => {
    saveRecovery.activate();
    return () => saveRecovery.revoke();
  }, [saveRecovery]);
  const onInitialInputSettled = React.useCallback((owner) => {
    if (owner && owner === currentOwner) setInitialInputOwner(owner);
  }, [currentOwner]);
  const commonStartupReady = subscriptionBootstrapLoaded && !subscriptionBootstrapLoading && !subscriptionLoading && tier !== "unknown" && tutorialFlagsLoaded;
  const homeStartupRequired = !isTutorialMode && activeRouteName === "Input" && activeLeafName === "Input";
  const appStartupReady = startupComplete || (commonStartupReady && (!homeStartupRequired || initialInputOwner === currentOwner));
  useEffect(() => {
    if (appStartupReady) setStartupComplete(true);
  }, [appStartupReady]);
  const tutorialScreenFocused = activeRouteName === "Input" && activeLeafName === "TutorialIntro";
  const frameEnabled = !tutorialScreenFocused && !HIDDEN_SCREENS.has(activeRouteName);
  const [pieceLinkPayload, setPieceLinkPayload] = useState(null);

  useEffect(() => {
    if (
      !currentOwner ||
      recoveryMode ||
      !isAppActive ||
      activeRouteName !== "Input" ||
      activeLeafName !== "Input" ||
      !tutorialFlagsLoaded ||
      tutorialCompleted ||
      tutorialSkipped ||
      isTutorialMode ||
      tutorialCompletionInProgress ||
      tutorialOfferGenerationRef.current === authOwnerGeneration
    ) return;

    const frame = requestAnimationFrame(() => {
      if (!isOwnerCurrent(ownerRequest) || !navigationRef.isReady() ||
          navigationRef.getCurrentRoute()?.name !== "Input") return;
      const tabNavigatorKey = navigationRef.getRootState()?.key;
      if (!tabNavigatorKey) return;
      tutorialOfferGenerationRef.current = authOwnerGeneration;
      navigationRef.dispatch({
        ...CommonActions.navigate("Input", {
          screen: "TutorialIntro",
          initial: false,
          params: { entry: "first" },
        }),
        target: tabNavigatorKey,
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [
    activeLeafName,
    activeRouteName,
    authOwnerGeneration,
    currentOwner,
    isAppActive,
    isOwnerCurrent,
    isTutorialMode,
    ownerRequest,
    recoveryMode,
    tutorialCompleted,
    tutorialSkipped,
    tutorialCompletionInProgress,
    tutorialFlagsLoaded,
  ]);

  const getTabBarActiveName = React.useCallback((name) => {
    const n = typeof name === "string" ? name : "";
    const effective =
      PIECE_SUB_ROUTES.has(n)
        ? "Piece"
        : n;
    return MAIN_TAB_ROUTES.has(effective) ? effective : "Input";
  }, []);

  const showTabUnreadBadge = React.useCallback(
    (routeName) => {
      if (routeName === "Settings") {
        return !isTutorialMode && (
          getFeatureUnread("Settings", "notices") || getFeatureUnread("EmotionLog", "requests")
        );
      }
      if (routeName === "Piece") {
        return !isTutorialMode && !!(
          (pieceUnreadStatus?.hasUnread ?? getFeatureUnread("Piece", "piecesNew")) ||
          (emotionLogUnreadStatus?.hasUnread ?? getFeatureUnread("EmotionLog", "feed")) ||
          resonanceUnreadStatus?.hasUnread
        );
      }
      if (routeName === "Analysis") return !isTutorialMode && analysisHasUnread;
      return !!getScopeUnread(routeName);
    },
    [getFeatureUnread, getScopeUnread, isTutorialMode, pieceUnreadStatus?.hasUnread,
      emotionLogUnreadStatus?.hasUnread, resonanceUnreadStatus?.hasUnread, analysisHasUnread]
  );

  const handleMainTabPress = React.useCallback(
    (pressedTabName, navigation, route, e) => {
      if (isTutorialMode) {
        try { e?.preventDefault?.(); } catch {}
        return;
      }

      const currentRoute = typeof activeRouteName === "string" ? activeRouteName : "";
      const currentActiveTab = getTabBarActiveName(currentRoute);
      if (currentActiveTab === pressedTabName && currentRoute !== pressedTabName) {
        try { e?.preventDefault?.(); } catch {}
        try { navigation?.navigate?.(pressedTabName); } catch {}
        return;
      }

      try {
        const isFocused = !!navigation?.isFocused?.();
        if (!isFocused) return;
        const nestedState = route?.state;
        const nestedIndex = typeof nestedState?.index === "number" ? nestedState.index : 0;

        if (pressedTabName === "Analysis") {
          try { e?.preventDefault?.(); } catch {}
          if (nestedIndex > 0) {
            const targetKey = nestedState?.key;
            if (targetKey) {
              try {
                navigation?.dispatch?.({ ...StackActions.popToTop(), target: targetKey });
              } catch {}
            } else {
              try { navigation?.navigate?.(pressedTabName); } catch {}
            }
          }
          try {
            navigation?.navigate?.("Analysis", { openDistributionHome: true, openDistributionHomeAt: Date.now() });
          } catch {}
          return;
        }

        if (nestedIndex > 0) {
          try { e?.preventDefault?.(); } catch {}
          const targetKey = nestedState?.key;
          if (targetKey) {
            try {
              navigation?.dispatch?.({ ...StackActions.popToTop(), target: targetKey });
            } catch {}
          } else {
            try { navigation?.navigate?.(pressedTabName); } catch {}
          }
        }
      } catch {}
    },
    [activeRouteName, getTabBarActiveName, isTutorialMode]
  );


  const stripUnreadFromStartupSnapshot = React.useCallback((payload) => {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;

    try {
      const cloned = JSON.parse(JSON.stringify(payload));
      const startupRoot =
        cloned?.startup && typeof cloned.startup === "object" && !Array.isArray(cloned.startup)
          ? cloned.startup
          : cloned;

      if (
        startupRoot?.sections &&
        typeof startupRoot.sections === "object" &&
        !Array.isArray(startupRoot.sections)
      ) {
        deleteWireSectionKeys(startupRoot.sections, ANALYSIS_WIRE.startupSections.unread);
        deleteWireSectionKeys(startupRoot.sections, PIECE_WIRE.startupSections.unread);
        // Each foreground status reader owns its badge. A delayed startup
        // snapshot must not replace a newer status or read receipt.
        delete startupRoot.sections.emotion_log_unread;
        delete startupRoot.sections.notice_current;
        delete startupRoot.sections.notices_current;
      }

      return cloned;
    } catch {
      return null;
    }
  }, []);

  const __lastActivityLoginPingAtRef = React.useRef(0);
  const __lastUnreadPrefetchAtRef = React.useRef(0);
  const screenPrefetchTimerRef = React.useRef(null);

  const pingActivityLogin = React.useCallback(async () => {
    if (!isOwnerCurrent(ownerRequest)) return;
    try {
      const now = Date.now();
      const last = Number(__lastActivityLoginPingAtRef.current || 0) || 0;
      if (now - last < 10 * 1000) return;
      __lastActivityLoginPingAtRef.current = now;
      const url = `${API_BASE_URL}/activity/login`;
      const res = await apiFetch(url, {
        method: "POST",
        ...ownerRequest.options,
      });
      if (!res.ok) {}
    } catch {}
  }, [ownerRequest, isOwnerCurrent]);

  const refreshPieceUnreadBadge = React.useCallback(async (afterChange = false) => {
    const canApply = () => !isTutorialMode && (AppState.currentState || "active") === "active" &&
      isOwnerCurrent(ownerRequest) &&
      pieceUnreadScopeRef.current === pieceUnreadScope;
    if (!canApply()) return;
    if (pieceUnreadPoll.pending) {
      if (afterChange) pieceUnreadPoll.refreshAgain = true;
      return;
    }

    pieceUnreadPoll.pending = true;
    do {
      pieceUnreadPoll.refreshAgain = false;
      try {
        const json = await getNexusPiecesUnreadStatus({ ...ownerRequest.options, includePieceV2: true });
        if (!canApply() || pieceUnreadPoll.refreshAgain) continue;
        const hasUnread = json?.has_unread ?? json?.hasUnread;
        if (typeof hasUnread !== "boolean") continue;
        const latestPostId = json.latest_post_id === null || typeof json.latest_post_id === "string"
          ? json.latest_post_id : undefined;
        setPieceUnreadResult(previous => previous?.scope === pieceUnreadScope &&
          previous.hasUnread === hasUnread && previous.latestPostId === latestPostId ? previous
          : { scope: pieceUnreadScope, hasUnread, latestPostId });
        if (pieceUnreadScope.lastAnnounced !== hasUnread) {
          pieceUnreadScope.lastAnnounced = hasUnread;
          setUnread("Piece", "piecesNew", hasUnread);
        }
      } catch {
        // Keep the last valid badge during a temporary connection failure.
      }
    } while (pieceUnreadPoll.refreshAgain && canApply());
    pieceUnreadPoll.pending = false;
  }, [isTutorialMode, isOwnerCurrent, ownerRequest, pieceUnreadPoll, pieceUnreadScope, setUnread]);

  const refreshPieceUnreadAfterChange = React.useCallback(() => {
    void refreshPieceUnreadBadge(true);
  }, [refreshPieceUnreadBadge]);

  const refreshResonanceUnread = React.useCallback(async (afterChange = false) => {
    const canApply = () => !isTutorialMode && isOwnerCurrent(ownerRequest);
    if (!canApply()) return;
    if (pieceUnreadPoll.resonancePending) {
      if (afterChange) pieceUnreadPoll.resonanceAgain = true;
      return;
    }

    const storageKey = `${RESONANCE_HISTORY_SEEN_KEY}:${ownerRequest.owner}`;
    pieceUnreadPoll.resonancePending = true;
    do {
      pieceUnreadPoll.resonanceAgain = false;
      const localResonances = pieceUnreadScope.localResonances;
      try {
        const cursorTask = pieceUnreadScope.resonanceCursor === undefined
          ? AsyncStorage.getItem(storageKey) : Promise.resolve(pieceUnreadScope.resonanceCursor);
        const [cursor, json] = await Promise.all([cursorTask, getNexusResonancePieces(
          Math.min(localResonances.size + 1, RESONANCE_UNREAD_WINDOW), "newest",
          { ...ownerRequest.options, includePieceV2: true, statusOnly: true }
        )]);
        if (!canApply() || pieceUnreadPoll.resonanceAgain || !Array.isArray(json?.items)) continue;
        const savedAt = (item) => item?.saved_at ?? item?.savedAt ?? null;
        const latestSavedAt = savedAt(json.items[0]);
        const latestUnreadAt = savedAt(json.items.find(item => !localResonances.has(resolvePieceQInstanceId(item))));
        if (json.items.length && !isNewerUnreadDate(latestSavedAt, null)) continue;

        let seenAt = cursor;
        const moreRecentRead = pieceUnreadScope.resonanceCursor;
        if (isNewerUnreadDate(moreRecentRead, seenAt)) seenAt = moreRecentRead;
        const onlyLocalNew = !isNewerUnreadDate(latestUnreadAt, seenAt) && isNewerUnreadDate(latestSavedAt, seenAt);
        if (!pieceUnreadScope.savingResonanceCursor && (seenAt === null || onlyLocalNew)) {
          // First use establishes a baseline for existing history. When only
          // actions from this device remain, persist that they were already seen.
          seenAt = latestSavedAt || "";
          pieceUnreadScope.savingResonanceCursor = true;
          try {
            await AsyncStorage.setItem(storageKey, seenAt);
            pieceUnreadScope.resonanceCursor = seenAt;
          } finally {
            pieceUnreadScope.savingResonanceCursor = false;
          }
          if (!canApply() || pieceUnreadPoll.resonanceAgain) continue;
          localResonances.clear();
        }
        pieceUnreadScope.resonanceCursor = seenAt;
        const hasUnread = isNewerUnreadDate(latestUnreadAt, seenAt);
        setResonanceUnreadStatus(previous => previous?.scope === pieceUnreadScope &&
          previous.hasUnread === hasUnread && previous.latestSavedAt === latestSavedAt && previous.seenAt === seenAt &&
          previous.latestUnreadAt === latestUnreadAt && localResonances.size === previous.localIds.size &&
          [...localResonances].every(id => previous.localIds.has(id)) ? previous : {
            scope: pieceUnreadScope, hasUnread, latestSavedAt, latestUnreadAt, seenAt,
            localIds: new Set(localResonances),
          });
      } catch {
        // Retain the last confirmed observation across a transient failure.
      }
    } while (pieceUnreadPoll.resonanceAgain && canApply());
    pieceUnreadPoll.resonancePending = false;
  }, [isOwnerCurrent, isTutorialMode, ownerRequest, pieceUnreadPoll, pieceUnreadScope]);

  const markResonanceHistoryRead = React.useCallback(async (savedAt) => {
    const cursor = pieceUnreadScope.resonanceCursor;
    if (isTutorialMode || !isOwnerCurrent(ownerRequest) || cursor === undefined ||
        !isNewerUnreadDate(savedAt, cursor) || pieceUnreadScope.savingResonanceCursor) return;
    pieceUnreadScope.savingResonanceCursor = true;
    try {
      await AsyncStorage.setItem(`${RESONANCE_HISTORY_SEEN_KEY}:${ownerRequest.owner}`, savedAt);
      if (!isOwnerCurrent(ownerRequest)) return;
      pieceUnreadScope.resonanceCursor = savedAt;
      setResonanceUnreadStatus(previous => previous?.scope === pieceUnreadScope ? {
        ...previous, seenAt: savedAt, hasUnread: isNewerUnreadDate(previous.latestUnreadAt, savedAt),
      } : previous);
      void refreshResonanceUnread(true);
    } catch {
      // Keep the badge until the displayed position is persisted.
    } finally {
      pieceUnreadScope.savingResonanceCursor = false;
    }
  }, [isOwnerCurrent, isTutorialMode, ownerRequest, pieceUnreadScope, refreshResonanceUnread]);

  const handleResonanceChanged = React.useCallback((id, isResonated) => {
    if (!isOwnerCurrent(ownerRequest)) return;
    const localIds = pieceUnreadScope.localResonances;
    if (isResonated) localIds.add(id);
    else localIds.delete(id);
    void refreshResonanceUnread(true);
  }, [isOwnerCurrent, ownerRequest, pieceUnreadScope, refreshResonanceUnread]);

  useEffect(() => {
    if (!isAppActive || isTutorialMode || !currentOwner) return undefined;
    const tick = () => {
      void refreshPieceUnreadBadge();
      void refreshResonanceUnread();
    };
    tick();
    const timer = setInterval(tick, PIECE_UNREAD_POLL_MS);
    const unsubscribeFollow = subscribeToFollowChanges(currentOwner, authOwnerGeneration, currentOwner,
      null, () => {
        refreshPieceUnreadAfterChange();
        void refreshResonanceUnread(true);
      });
    const unsubscribeNexus = subscribeNexusFeedChanges((ownerId, tabs) => {
      if (ownerId === currentOwner && tabs.includes("piece")) refreshPieceUnreadAfterChange();
      if (ownerId === currentOwner && tabs.includes("history")) void refreshResonanceUnread(true);
    });
    return () => {
      clearInterval(timer);
      unsubscribeFollow();
      unsubscribeNexus();
    };
  }, [isAppActive, isTutorialMode, currentOwner, authOwnerGeneration, refreshPieceUnreadBadge,
    refreshPieceUnreadAfterChange, refreshResonanceUnread]);

  const clearAnalysisStartupWarmupTimer = React.useCallback(() => {
    try {
      if (analysisStartupWarmupTimerRef.current) {
        clearTimeout(analysisStartupWarmupTimerRef.current);
      }
    } catch {}
    analysisStartupWarmupTimerRef.current = null;
  }, []);

  const fetchAndApplyStartupSnapshot = React.useCallback(async ({ forceRefresh = false, source = "startup", applyIf } = {}) => {
    if (!isOwnerCurrent(ownerRequest)) return null;
    const params = new URLSearchParams();
    if (forceRefresh) {
      params.set("force_refresh", "true");
    }
    try {
      const timezoneName = Intl?.DateTimeFormat?.().resolvedOptions?.().timeZone;
      const normalizedTz = String(timezoneName || "").trim();
      if (normalizedTz) {
        params.set("timezone_name", normalizedTz);
      }
    } catch {}

    const query = params.toString();
    const path = query ? `/app/startup?${query}` : "/app/startup";
    const json = await apiGet(path, ownerRequest.options);
    if (!isOwnerCurrent(ownerRequest)) return null;

    if (typeof applyIf === "function") {
      try {
        if (!applyIf()) return null;
      } catch {
        return null;
      }
    }

    const snapshot = stripUnreadFromStartupSnapshot(json);
    if (!snapshot) return null;

    return applyStartupSnapshot(snapshot, {
      source,
      fetchedAt: Date.now(),
      replaceUnreadScopes: [],
      replacePrefetchScopes: false,
    });
  }, [
    applyStartupSnapshot,
    stripUnreadFromStartupSnapshot,
    ownerRequest, isOwnerCurrent,
  ]);

  const revalidateAnalysisUnreadFromStartup = React.useCallback(async ({ source = ANALYSIS_WIRE.startupSource.startup, applyIf } = {}) => {
    if (!isOwnerCurrent(ownerRequest)) return;
    try {
      await fetchAndApplyStartupSnapshot({
        forceRefresh: true,
        source,
        applyIf,
      });
    } catch (e) {
      console.warn("MainTabs: failed to refresh startup snapshot", e);
    }
  }, [fetchAndApplyStartupSnapshot, ownerRequest, isOwnerCurrent]);

  const warmAnalysisUnreadAtStartup = React.useCallback(async ({ force = false, sourcePrefix = ANALYSIS_WIRE.startupSource.startup } = {}) => {
    if (!isOwnerCurrent(ownerRequest)) return;
    try {
      const now = Date.now();
      const last = Number(analysisStartupWarmupLastRunAtRef.current || 0) || 0;
      if (!force && now - last < ANALYSIS_STARTUP_WARMUP_MIN_INTERVAL_MS) return;
      analysisStartupWarmupLastRunAtRef.current = now;

      clearAnalysisStartupWarmupTimer();

      const warmupSeq = ++analysisStartupWarmupSeqRef.current;
      const isWarmupStale = () => !isOwnerCurrent(ownerRequest) || warmupSeq !== analysisStartupWarmupSeqRef.current;
      const applyIfCurrent = () => !isWarmupStale();
      if (!force) {
        try {
          await fetchAndApplyStartupSnapshot({
            forceRefresh: true,
            source: `${sourcePrefix}_seed`,
            applyIf: applyIfCurrent,
          });
        } catch (e) {
          console.warn("MainTabs: failed to seed startup snapshot", e);
        }
      }

      if (isWarmupStale()) return;

      await revalidateAnalysisUnreadFromStartup({
        source: `${sourcePrefix}_read_only`,
        applyIf: applyIfCurrent,
      });

      if (isWarmupStale()) return;

      analysisStartupWarmupTimerRef.current = setTimeout(() => {
        Promise.resolve()
          .then(async () => {
            if (isWarmupStale()) return;
            await revalidateAnalysisUnreadFromStartup({
              source: `${sourcePrefix}_final_revalidate`,
              applyIf: applyIfCurrent,
            });
          })
          .catch(() => null)
          .finally(() => {
            if (!isWarmupStale()) {
              analysisStartupWarmupTimerRef.current = null;
            }
          });
      }, ANALYSIS_STARTUP_REVALIDATE_DELAY_MS);
    } catch {}
  }, [
    clearAnalysisStartupWarmupTimer,
    fetchAndApplyStartupSnapshot,
    revalidateAnalysisUnreadFromStartup,
    ownerRequest, isOwnerCurrent,
  ]);

  const refreshEmotionLogUnreadState = React.useCallback(async (afterChange = false) => {
    const canApply = () => !isTutorialMode && isOwnerCurrent(ownerRequest);
    if (!canApply()) return;
    if (pieceUnreadPoll.emotionPending) {
      if (afterChange) pieceUnreadPoll.emotionAgain = true;
      return;
    }
    pieceUnreadPoll.emotionPending = true;
    do {
      pieceUnreadPoll.emotionAgain = false;
      try {
        const json = await getNexusEmotionLogUnreadStatus(ownerRequest.options);
        if (!canApply() || pieceUnreadPoll.emotionAgain || typeof json?.feed_unread !== "boolean" ||
            typeof json?.requests_unread !== "boolean") continue;
        const hasUnread = json.feed_unread;
        const headCreatedAt = json.feed_head_created_at;
        const lastReadAt = json.feed_last_read_at ?? null;
        setEmotionLogUnreadStatus(previous => previous?.scope === pieceUnreadScope &&
          previous.hasUnread === hasUnread && previous.headCreatedAt === headCreatedAt &&
          previous.lastReadAt === lastReadAt ? previous : {
            scope: pieceUnreadScope, hasUnread, headCreatedAt, lastReadAt,
          });
        setUnreadGroup("EmotionLog", { feed: hasUnread, requests: json.requests_unread });
      } catch {
        // A failed status check gives no information about either kind of unread.
      }
    } while (pieceUnreadPoll.emotionAgain && canApply());
    pieceUnreadPoll.emotionPending = false;
  }, [isOwnerCurrent, isTutorialMode, ownerRequest, pieceUnreadPoll, pieceUnreadScope, setUnreadGroup]);

  const markEmotionLogFeedRead = React.useCallback(async (lastSeenCreatedAt) => {
    if (isTutorialMode || !isOwnerCurrent(ownerRequest) || !isNewerUnreadDate(lastSeenCreatedAt, null) ||
        pieceUnreadPoll.markingEmotionRead) return;
    pieceUnreadPoll.markingEmotionRead = true;
    try {
      const receipt = await markNexusEmotionLogFeedRead(lastSeenCreatedAt, ownerRequest.options);
      if (!isOwnerCurrent(ownerRequest) || receipt?.status !== "ok" ||
          !isNewerUnreadDate(receipt.last_read_at, null) || isNewerUnreadDate(lastSeenCreatedAt, receipt.last_read_at)) return;
      setEmotionLogUnreadStatus(previous => previous?.scope === pieceUnreadScope &&
        isNewerUnreadDate(receipt.last_read_at, previous.lastReadAt) ? {
          ...previous, lastReadAt: receipt.last_read_at,
          hasUnread: previous.headCreatedAt === undefined ? previous.hasUnread :
            isNewerUnreadDate(previous.headCreatedAt, receipt.last_read_at),
        } : previous);
      void refreshEmotionLogUnreadState(true);
    } catch {
      // The confirmed cursor and badge stay in place if the receipt failed.
    } finally {
      pieceUnreadPoll.markingEmotionRead = false;
    }
  }, [isOwnerCurrent, isTutorialMode, ownerRequest, pieceUnreadPoll, pieceUnreadScope, refreshEmotionLogUnreadState]);

  const PREFETCH_MAX_AGE_MS = 2 * 60 * 1000;
  const __lastScreenPrefetchAtRef = React.useRef(0);

  const prefetchPieceScreenData = React.useCallback(async () => {
    if (!isOwnerCurrent(ownerRequest)) return;
    try {
      const userId = ownerRequest.owner;
      const cacheKey = `qnaList:${userId}:newest`;
      const fresh = getPrefetchEntryFresh?.("Piece", cacheKey, PREFETCH_MAX_AGE_MS);
      const isFresh = !!fresh?.value?.targetUserId && String(fresh.value.targetUserId) === String(userId);
      if (!isFresh) {
        const json = await getNexusPiecesAsQnaList({
          targetUserId: userId,
          mode: "newest",
          limit: 100,
        }, ownerRequest.options);
        if (!isOwnerCurrent(ownerRequest)) return;
        const items = Array.isArray(json?.items) ? json.items : [];
        const meta = json?.meta && typeof json.meta === "object" ? json.meta : null;
        setPrefetch("Piece", cacheKey, { userId, targetUserId: userId, mode: "newest", items, meta });
      }
    } catch {}
  }, [getPrefetchEntryFresh, setPrefetch, ownerRequest, isOwnerCurrent]);

  const runAllScreenPrefetch = React.useCallback(async () => {
    if (!isOwnerCurrent(ownerRequest)) return;
    try {
      const now = Date.now();
      const last = Number(__lastScreenPrefetchAtRef.current || 0) || 0;
      if (now - last < SCREEN_PREFETCH_MIN_INTERVAL_MS) return;
      __lastScreenPrefetchAtRef.current = now;
      await prefetchPieceScreenData();
    } catch {}
  }, [prefetchPieceScreenData, ownerRequest, isOwnerCurrent]);

  const runAllUnreadPrefetch = React.useCallback((opts = {}) => {
    if (!isOwnerCurrent(ownerRequest)) return;
    const includeScreenPrefetch = opts?.includeScreenPrefetch !== false;
    try { pingActivityLogin(); } catch {}

    try {
      const now = Date.now();
      const last = Number(__lastUnreadPrefetchAtRef.current || 0) || 0;
      if (now - last < UNREAD_PREFETCH_MIN_INTERVAL_MS) return;
      __lastUnreadPrefetchAtRef.current = now;
    } catch {}

    const tasks = [
      refreshEmotionLogUnreadState,
      warmAnalysisUnreadAtStartup,
    ];

    Promise.all(tasks.map((fn) => Promise.resolve().then(() => fn()).catch(() => null))).catch(() => {});

    if (includeScreenPrefetch) {
      try {
        if (screenPrefetchTimerRef.current) clearTimeout(screenPrefetchTimerRef.current);
      } catch {}
      screenPrefetchTimerRef.current = setTimeout(() => {
        Promise.resolve()
          .then(() => runAllScreenPrefetch())
          .catch(() => null)
          .finally(() => {
            screenPrefetchTimerRef.current = null;
          });
      }, SCREEN_PREFETCH_DEFER_MS);
    }
  }, [
    pingActivityLogin,
    refreshEmotionLogUnreadState,
    warmAnalysisUnreadAtStartup,
    runAllScreenPrefetch,
    ownerRequest, isOwnerCurrent,
  ]);

  const clearSelfStructureBannerTimer = React.useCallback(() => {
    try {
      if (selfStructureBannerHideTimerRef.current) clearTimeout(selfStructureBannerHideTimerRef.current);
    } catch {}
    selfStructureBannerHideTimerRef.current = null;
  }, []);

  const hideSelfStructureBanner = React.useCallback(() => {
    clearSelfStructureBannerTimer();
    setSelfStructureBanner((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }, [clearSelfStructureBannerTimer]);

  const showSelfStructureBanner = React.useCallback((reportMode = "standard", versionKey) => {
    if (!versionKey || selfStructureNotifiedVersionRef.current === versionKey) return;
    selfStructureNotifiedVersionRef.current = versionKey;
    clearSelfStructureBannerTimer();
    setSelfStructureBanner({ visible: true, reportMode: reportMode === "deep" ? "deep" : "standard" });
    selfStructureBannerHideTimerRef.current = setTimeout(() => {
      setSelfStructureBanner((prev) => ({ ...prev, visible: false }));
    }, SELF_STRUCTURE_BANNER_AUTO_HIDE_MS);
  }, [clearSelfStructureBannerTimer]);

  const openSelfStructureLatestFromBanner = React.useCallback(() => {
    const reportMode = selfStructureBanner.reportMode === "deep" ? "deep" : "standard";
    hideSelfStructureBanner();
    try {
      if (navigationRef.isReady()) {
        navigationRef.navigate("Analysis", buildAnalysisRootNavigationParams({
          openSelfReportLatest: true,
          openSelfReportLatestMode: reportMode,
          openSelfReportLatestAt: Date.now(),
        }));
      }
    } catch {}
  }, [hideSelfStructureBanner, selfStructureBanner.reportMode]);

  useEffect(() => {
    return () => {
      clearSelfStructureBannerTimer();
    };
  }, [clearSelfStructureBannerTimer]);

  useEffect(() => {
    return () => {
      analysisStartupWarmupSeqRef.current += 1;
      clearAnalysisStartupWarmupTimer();
    };
  }, [clearAnalysisStartupWarmupTimer]);

  useEffect(() => {
    return () => {
      try {
        if (screenPrefetchTimerRef.current) clearTimeout(screenPrefetchTimerRef.current);
      } catch {}
    };
  }, []);

  useEffect(() => {
    const handler = (state) => {
      setIsAppActive(state === "active");
    };
    const sub = AppState?.addEventListener ? AppState.addEventListener("change", handler) : null;
    return () => {
      try {
        if (sub && typeof sub.remove === "function") sub.remove();
        else if (AppState?.removeEventListener) AppState.removeEventListener("change", handler);
      } catch {}
    };
  }, []);

  useEffect(() => {
    if (subscriptionLoading) {
      analysisSubscriptionRefreshPendingRef.current = true;
      return;
    }
    if (!analysisSubscriptionRefreshPendingRef.current) return;
    analysisSubscriptionRefreshPendingRef.current = false;
    Promise.resolve()
      .then(() =>
        warmAnalysisUnreadAtStartup({
          force: true,
          sourcePrefix: isPaid ? ANALYSIS_WIRE.startupSource.ready : ANALYSIS_WIRE.startupSource.resolved,
        })
      )
      .catch(() => null);
  }, [isPaid, subscriptionLoading, warmAnalysisUnreadAtStartup]);

  useEffect(() => {
    hideSelfStructureBanner();
    incomingPushNotifiedRef.current.clear();
    setIncomingPushBanners([]);
    setDeepInsightReady(null);
  }, [hideSelfStructureBanner, currentOwner, authOwnerGeneration]);

  useEffect(() => {
    hideSelfStructureBanner();
    selfStructureLatestInitializedRef.current = false;
    selfStructureLatestVersionRef.current = null;
    selfStructurePushVersionRef.current = null;
    selfStructureNotifiedVersionRef.current = null;
    selfStructureStatusSequenceRef.current += 1;
  }, [hideSelfStructureBanner, mapPollScope]);

  useEffect(() => {
    if (!incomingPushBanners.length) return undefined;
    const timer = setTimeout(() => setIncomingPushBanners([]), SELF_STRUCTURE_BANNER_AUTO_HIDE_MS);
    return () => clearTimeout(timer);
  }, [incomingPushBanners]);

  const refreshSelfStructureLatestStatus = React.useCallback(async () => {
    if (!canReadWatashiMap || !isAppActive || !isOwnerCurrent(ownerRequest) || mapPollScopeRef.current !== mapPollScope) return;
    const sequence = ++selfStructureStatusSequenceRef.current;
    const checkedAt = Date.now();
    try {
      const json = await apiGet(SELF_STRUCTURE_WIRE.routes.latestStatus, withWatashiMapRetainedRead(ownerRequest.options));
      if (!isOwnerCurrent(ownerRequest) || AppState.currentState !== "active"
        || mapPollScopeRef.current !== mapPollScope || sequence !== selfStructureStatusSequenceRef.current) return;
      if (json?.map_subscription_tier === "free") {
        setSelfStructureStatus({ mapPollScope, checkedAt, accessDenied: true, subscriptionRequired: true });
        hideSelfStructureBanner();
        return;
      }
      const hasVisibleContent = json?.has_visible_content === true;
      const nextVersionKey = hasVisibleContent ? String(json?.version_key || "").trim() || null : null;
      if (json?.status === "ok" && typeof json.has_visible_content === "boolean" &&
          [null, undefined, "queued", "running", "failed"].includes(json.refresh_status)) {
        const serverTier = json.map_subscription_tier || null;
        const refreshStatus = json.refresh_status || null;
        const refreshFailureReason = refreshStatus === 'failed' ? json.refresh_failure_reason || null : null;
        const skipReason = json.skip_reason || null;
        setSelfStructureStatus(previous => previous?.mapPollScope === mapPollScope && !previous.accessDenied &&
          previous.versionKey === nextVersionKey && previous.hasContent === hasVisibleContent &&
          previous.tier === serverTier && previous.refreshStatus === refreshStatus &&
          previous.refreshFailureReason === refreshFailureReason && previous.skipReason === skipReason ? previous : {
            mapPollScope, checkedAt, versionKey: nextVersionKey, hasContent: hasVisibleContent,
            tier: serverTier, refreshStatus, refreshFailureReason, skipReason,
          });
      }
      const reportMode = String(json?.saved_report_mode || "").trim().toLowerCase() === "deep" ? "deep" : "standard";
      const retained = json?.skip_reason === "analysis_previous_map_retained";
      const initialized = selfStructureLatestInitializedRef.current;
      const changed = (selfStructureLatestVersionRef.current || null) !== nextVersionKey;
      const pushMatches = !!nextVersionKey && selfStructurePushVersionRef.current === nextVersionKey;
      selfStructureLatestInitializedRef.current = true;
      if (nextVersionKey && (!retained || !selfStructureLatestVersionRef.current)) {
        selfStructureLatestVersionRef.current = nextVersionKey;
      }
      if (pushMatches) selfStructurePushVersionRef.current = null;
      if (!retained && nextVersionKey && hasVisibleContent && ((initialized && changed) || pushMatches)) {
        showSelfStructureBanner(reportMode, nextVersionKey);
      }
    } catch (error) {
      if ([401, 403].includes(Number(error?.status)) && isOwnerCurrent(ownerRequest) &&
          mapPollScopeRef.current === mapPollScope && sequence === selfStructureStatusSequenceRef.current) {
        setSelfStructureStatus({ mapPollScope, checkedAt, accessDenied: true,
          subscriptionRequired: isWatashiMapSubscriptionRequired(error) });
        hideSelfStructureBanner();
      }
    }
  }, [canReadWatashiMap, isAppActive, mapPollScope, showSelfStructureBanner, hideSelfStructureBanner, ownerRequest, isOwnerCurrent]);

  const onDeepInsightAnswerSaved = React.useCallback((ownerId) => {
    if (ownerId !== ownerRequest.owner || !isOwnerCurrent(ownerRequest) || mapPollScopeRef.current !== mapPollScope) return;
    mapReadSnapshot.current = null;
    void refreshSelfStructureLatestStatus();
  }, [isOwnerCurrent, ownerRequest, mapPollScope, mapReadSnapshot, refreshSelfStructureLatestStatus]);

  useEffect(() => {
    if (!isAppActive || !ownerRequest.owner) return undefined;
    try {
      return messaging().onMessage(async (remoteMessage) => {
        const data = remoteMessage?.data || {};
        if (!isOwnerCurrent(ownerRequest) || AppState.currentState !== "active" || data.user_id !== ownerRequest.owner) return;
        if (typeof INCOMING_PUSH_BANNER_MESSAGES[data.type] === "string") {
          const target = resolveNotificationTargetRoute(remoteMessage);
          if (!target) return;
          const isFollowRequest = data.type === "follow_request";
          const isEmotionLog = data.type === "emotion_log";
          if (isEmotionLog && isTutorialMode) return;
          const isSocialPush = isFollowRequest || isEmotionLog;
          const canOpenPush = () => isSocialPush || (deepInsightScopeRef.current === deepInsightScope
            && canOpenDeepInsight(deepInsightScope.tier, target.params?.params?.notification?.lane));
          if (!canOpenPush()) return;
          const notificationId = isEmotionLog ? remoteMessage.messageId : isFollowRequest ? data.request_id : data.question_id;
          const notificationKey = notificationId ? `${data.type}:${notificationId}` : null;
          if (notificationKey && incomingPushNotifiedRef.current.has(notificationKey)) return;
          if (isSocialPush) void refreshEmotionLogUnreadState(true);
          const allowed = await hasPushNotificationPermission().catch(() => false);
          if (!allowed || !canOpenPush() || !isOwnerCurrent(ownerRequest) || AppState.currentState !== "active"
            || (notificationKey && incomingPushNotifiedRef.current.has(notificationKey))) return;
          if (notificationKey) incomingPushNotifiedRef.current.add(notificationKey);
          if (!isSocialPush) setDeepInsightReady({ scope: ownerRequest, deepInsightScope, key: notificationKey });
          setIncomingPushBanners((previous) => [...previous.filter((item) => item.type !== data.type), {
            type: data.type,
            remoteMessage,
            scope: ownerRequest,
            deepInsightScope: isSocialPush ? null : deepInsightScope,
          }]);
          return;
        }
        if (data.type !== "watashi_map_updated" || !canReadWatashiMap || mapPollScopeRef.current !== mapPollScope) return;
        const versionKey = String(data.version_key || "").trim();
        if (!versionKey) return;
        selfStructurePushVersionRef.current = versionKey;
        refreshSelfStructureLatestStatus().catch(() => null);
      });
    } catch {
      return undefined; // The existing status check also works without push permission.
    }
  }, [canReadWatashiMap, deepInsightScope, isAppActive, isTutorialMode, mapPollScope, ownerRequest, isOwnerCurrent, refreshSelfStructureLatestStatus, refreshEmotionLogUnreadState]);

  useEffect(() => {
    if (!canReadWatashiMap || !isAppActive) return undefined;
    let intervalId = null;
    const tick = () => { refreshSelfStructureLatestStatus().catch(() => null); };
    tick();
    intervalId = setInterval(tick, SELF_STRUCTURE_LATEST_STATUS_POLL_MS);
    return () => {
      try { if (intervalId) clearInterval(intervalId); } catch {}
    };
  }, [canReadWatashiMap, isAppActive, refreshSelfStructureLatestStatus]);

  useEffect(() => {
    runAllUnreadPrefetch();
    const handler = (state) => {
      if (state === "active") runAllUnreadPrefetch();
    };
    const sub = AppState?.addEventListener ? AppState.addEventListener("change", handler) : null;
    return () => {
      try {
        if (sub && typeof sub.remove === "function") sub.remove();
        else if (AppState?.removeEventListener) AppState.removeEventListener("change", handler);
      } catch {}
    };
  }, [runAllUnreadPrefetch]);

  useEffect(() => {
    if (!isAppActive || !currentOwner || isTutorialMode) return undefined;
    const tick = () => { void refreshEmotionLogUnreadState(); };
    const refreshAfterChange = () => { void refreshEmotionLogUnreadState(true); };
    tick();
    const timer = setInterval(tick, EMOTION_LOG_UNREAD_POLL_MS);
    const unsubscribeFollow = subscribeToFollowChanges(currentOwner, authOwnerGeneration, currentOwner,
      null, refreshAfterChange);
    const unsubscribeRequestRead = subscribeFollowRequestReadChanges((ownerId, generation) => {
      if (ownerId === currentOwner && (generation == null || generation === authOwnerGeneration)) refreshAfterChange();
    });
    const unsubscribeNexus = subscribeNexusFeedChanges((ownerId, tabs) => {
      if (ownerId === currentOwner && tabs.includes("emotion_log")) refreshAfterChange();
    });
    return () => {
      clearInterval(timer);
      unsubscribeFollow();
      unsubscribeRequestRead();
      unsubscribeNexus();
    };
  }, [isAppActive, isTutorialMode, currentOwner, authOwnerGeneration, refreshEmotionLogUnreadState]);

  useEffect(() => {
    if (!isAppActive || isTutorialMode || !isOwnerCurrent(ownerRequest)) return;

    let stopped = false;
    let pending = false;
    let receiptRevision = 0;
    const canApply = () => !stopped && isOwnerCurrent(ownerRequest);
    const refresh = async () => {
      if (pending || !canApply()) return;
      pending = true;
      const revision = receiptRevision;
      try {
        const status = await getNoticesCurrent({}, ownerRequest.options);
        if (!canApply() || revision !== receiptRevision) return;
        if (status?.feature_enabled === false) {
          setUnread("Settings", "notices", false);
        } else if (Number.isInteger(status?.unread_count)) {
          setUnread("Settings", "notices", status.unread_count > 0);
        }
      } catch {
        // A failed refresh leaves the last confirmed status visible.
      } finally {
        pending = false;
      }
    };
    const unsubscribe = subscribeNoticeReadChanges(({ ownerId, generation, unreadCount }) => {
      if (ownerId !== ownerRequest.owner || generation !== ownerRequest.generation ||
          !canApply() || !Number.isInteger(unreadCount)) return;
      receiptRevision += 1;
      setUnread("Settings", "notices", unreadCount > 0);
    });
    void refresh();
    const timer = setInterval(refresh, NOTICE_UNREAD_POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
      unsubscribe();
    };
  }, [isAppActive, isTutorialMode, isOwnerCurrent, ownerRequest, setUnread]);

  const visibleIncomingPushBanners = incomingPushBanners.filter(({ scope, deepInsightScope: pushScope }) =>
    isOwnerCurrent(scope) && (!pushScope || pushScope === deepInsightScope));
  const showMapBanner = canReadWatashiMap && !currentMapStatus?.accessDenied && selfStructureBanner.visible;
  const notificationBanners = (showMapBanner || visibleIncomingPushBanners.length > 0) ? (
    <View style={{ gap: 8 }}>
      {showMapBanner && (
        <NotificationBanner colors={colors} message="わたしマップが更新されました" onPress={openSelfStructureLatestFromBanner} />
      )}
      {visibleIncomingPushBanners.map(({ type, remoteMessage, scope, deepInsightScope: pushScope }) => (
        <NotificationBanner
          key={type}
          colors={colors}
          message={INCOMING_PUSH_BANNER_MESSAGES[type]}
          onPress={() => {
            if (!isOwnerCurrent(scope) || (pushScope && pushScope !== deepInsightScopeRef.current)) return;
            setIncomingPushBanners((previous) => previous.filter((item) => item.remoteMessage !== remoteMessage));
            requestOpenRouteFromNotification(remoteMessage);
          }}
        />
      ))}
    </View>
  ) : null;

  return (
    <View style={{ flex: 1 }}>
    <View style={{ flex: 1 }} accessibilityElementsHidden={!appStartupReady} importantForAccessibility={appStartupReady ? "auto" : "no-hide-descendants"}>
    <GlobalFrameLayout frameEnabled={frameEnabled} headerBottomSlot={tutorialScreenFocused ? null : notificationBanners}>
      <Tab.Navigator
        backBehavior="history"
        initialRouteName="Input"
        tabBar={(props) => (isTutorialMode || tutorialScreenFocused ? null : <CocolonTabBar {...props} />)}
        screenListeners={{
          state: (e) => {
            const st = e?.data?.state;
            const name = st?.routes?.[st?.index]?.name;
            if (!name) return;
            setActiveRouteName((prev) => (prev === name ? prev : name));
            let leaf = st?.routes?.[st?.index];
            while (leaf?.state?.routes?.length) leaf = leaf.state.routes[leaf.state.index || 0];
            setActiveLeafName(leaf?.name || name);
          },
        }}
        screenOptions={({ route }) => ({
          headerShown: false,
          sceneContainerStyle: {
            backgroundColor: colors.BG_SILVER,
            borderLeftColor: colors.BORDER_GOLD,
            borderRightColor: colors.BORDER_GOLD,
            borderLeftWidth: HIDDEN_SCREENS.has(route.name) ? 0 : FRAME_BORDER_WIDTH,
            borderRightWidth: HIDDEN_SCREENS.has(route.name) ? 0 : FRAME_BORDER_WIDTH,
          },
          tabBarLabelPosition: "below-icon",
          tabBarIconStyle: { width: 54, height: tabIconAreaHeight },
          tabBarIcon: ({ color, size, focused }) => {
            let iconName;
            switch (route.name) {
              case "Input": iconName = "create-outline"; break;
              case "Analysis": iconName = "globe-outline"; break;
              case "Piece": iconName = "cube-outline"; break;
              case "Settings": iconName = "settings-outline"; break;
              default: iconName = "ellipse-outline";
            }
            const icon = <Ionicons name={iconName} size={20} color={focused ? colors.ACCENT_TEXT : color} />;
            const showUnreadBadge = showTabUnreadBadge(route.name);
            return (
              <View style={{ width: 54, minHeight: tabIconAreaHeight, borderRadius: 17,
                backgroundColor: focused ? colors.GOLD_BUTTON : "transparent",
                alignItems: "center", justifyContent: "center", overflow: "visible" }}>
                {icon}
                {showUnreadBadge ? (
                  <BottomTabUnreadBadge
                    visible={showUnreadBadge}
                    style={{ position: "absolute", top: 0, right: -4, minHeight: 22, paddingHorizontal: 4, paddingVertical: 1 }}
                  />
                ) : null}
              </View>
            );
          },
          tabBarActiveTintColor: colors.TITLE_GOLD,
          tabBarInactiveTintColor: colors.TEXT_SUBTLE,
          tabBarStyle: {
            backgroundColor: colors.SURFACE_TONAL,
            borderTopColor: colors.CARD_BORDER,
            borderTopWidth: 0,
            paddingTop: 8,
            height: tabBarContentHeight + insets.bottom,
            paddingBottom: insets.bottom,
          },
          tabBarLabel: ({ focused, color }) => {
            let label;
            switch (route.name) {
              case "Input": label = "ホーム"; break;
              case "Analysis": label = "分析"; break;
              case "Piece": label = "ピース"; break;
              case "Settings": label = "設定"; break;
              default: label = route.name;
            }
            const showUnreadBadge = showTabUnreadBadge(route.name);
            const labelColor = focused || !showUnreadBadge ? color : colors.TEXT_ON_LIGHT;
            return <Text style={{ color: labelColor, fontSize: 12, lineHeight: tabLabelLineHeight, includeFontPadding: false, textAlign: "center", fontWeight: focused || showUnreadBadge ? "600" : "400" }}>{label}</Text>;
          },
        })}
      >
        <Tab.Screen
          name="Input"
          listeners={({ navigation, route }) => ({ tabPress: (e) => handleMainTabPress(route.name, navigation, route, e) })}
        >
          {(props) => <InputStackNavigator {...props} onInitialInputSettled={onInitialInputSettled}
            appStartupReady={appStartupReady} saveRecovery={saveRecovery}
            onDeepInsightAnswerSaved={onDeepInsightAnswerSaved}
            deepInsightReadyKey={deepInsightReady?.deepInsightScope === deepInsightScope && isOwnerCurrent(deepInsightReady.scope)
              ? deepInsightReady.key : null} />}
        </Tab.Screen>
        <Tab.Screen
          name="Analysis"
          listeners={({ navigation, route }) => ({ tabPress: (e) => handleMainTabPress(route.name, navigation, route, e) })}
        >
          {(tabProps) => (
            <AnalysisStackNavigator
              {...tabProps}
              onSetPieceLinkPayload={setPieceLinkPayload}
              analysisUnread={analysisUnread}
              mapReadSnapshot={mapReadSnapshot}
              currentMapStatus={currentMapStatus}
            />
          )}
        </Tab.Screen>
        <Tab.Screen
          name="Piece"
          listeners={({ navigation, route }) => ({ tabPress: (e) => handleMainTabPress(route.name, navigation, route, e) })}
        >
          {(tabProps) => (
            <PieceStackNavigator
              {...tabProps}
              saveRecovery={saveRecovery}
              pieceUnreadStatus={pieceUnreadStatus}
              emotionLogUnreadStatus={emotionLogUnreadStatus}
              resonanceUnreadStatus={resonanceUnreadStatus}
              onPieceRead={refreshPieceUnreadAfterChange}
              onResonanceHistoryRead={markResonanceHistoryRead}
              onResonanceChanged={handleResonanceChanged}
              linkPayload={pieceLinkPayload}
              onConsumeLinkPayload={() => setPieceLinkPayload(null)}
              onEmotionLogDisplayed={markEmotionLogFeedRead}
            />
          )}
        </Tab.Screen>
        <Tab.Screen
          name="Settings"
          component={SettingsStackNavigator}
          listeners={({ navigation, route }) => ({ tabPress: (e) => handleMainTabPress(route.name, navigation, route, e) })}
        />
      </Tab.Navigator>
    </GlobalFrameLayout>
    </View>
    {!appStartupReady ? <AppStartupLoadingView overlay /> : null}
    </View>
  );
}


