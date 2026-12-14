import React, {
  useEffect,
  useMemo,
  useCallback,
  useRef,
  useState,
} from "react";
import {
  Alert,
  StatusBar,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import AnalysisHistoryScreen from "./AnalysisHistoryScreen";
import SelfStructureReportHistoryScreen from "./SelfStructureReportHistoryScreen";
import SelfStructureReportViewerScreen from "./SelfStructureReportViewerScreen";
import SelfStructureReportGenerateScreen from "./SelfStructureReportGenerateScreen";
import AnalysisContentFirstScreen from "./AnalysisContentFirstScreen";
import AnalysisSelfStructureScreen from "./AnalysisSelfStructureScreen";

import { useTheme } from "../theme/ThemeContext";

import { useSubscription } from "../SubscriptionContext";
import { useTutorial } from "../TutorialContext";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import TutorialOverlay from "../components/TutorialOverlay";
import WatashiMapAccessNotice, { useWatashiMapAccess } from "../components/selfStructure/WatashiMapAccessNotice";
import {
  TUTORIAL_KOKORO_WEATHER,
  TUTORIAL_SELF_ANALYSIS_GUIDE,
  TUTORIAL_TOTAL_STEPS,
  TUTORIAL_WATASHI_MAP_REPORT,
} from "../tutorial/tutorialScenarioData";
import {
  formatLatestUpdateLabel,
  isAnalysisMenuRoute,
  isAnalysisReportType,
  normalizeSelfStructureMode,
  ROUTE_HOME,
  ROUTE_INPUT_HISTORY,
  ROUTE_SELF_REPORT_GENERATE,
  ROUTE_SELF_REPORT_HISTORY,
  ROUTE_SELF_REPORT_VIEW,
  ROUTE_SELF_STRUCTURE,
} from "./analysis/analysisRouteModel";
import { useAnalysisRouteState } from "./analysis/useAnalysisRouteState";
import { useAnalysisReportActions } from "./analysis/useAnalysisReportActions";
import { useAnalysisSelfStructureActions } from "./analysis/useAnalysisSelfStructureActions";
import { useAnalysisTutorialOverlay } from "./analysis/useAnalysisTutorialOverlay";

export default function AnalysisScreen({ navigation, analysisUnread = {}, mapReadSnapshot, currentMapStatus,
  route: screenRoute, tabRoute }) {
  const { ensurePaid } = useSubscription();
  const localMapAccess = useWatashiMapAccess();
  const mapAccess = currentMapStatus?.subscriptionRequired ? "locked" : localMapAccess;
  const { isTutorialMode, tutorialStep, setTutorialStep } = useTutorial();
  const screenRootRef = useRef(null);
  const [graphOpenRequest, setGraphOpenRequest] = useState(null);
  const mapHistoryReadSnapshot = useMemo(() => ({ current: null }), [mapReadSnapshot]);
  const { height: windowHeight } = useWindowDimensions();
  const safeInsets = useSafeAreaInsets();
  const { colors, themeName } = useTheme();

  const {
    route,
    setRoute,
    selectedSelfReport,
    setSelectedSelfReport,
    selfReportGenerateBackRoute,
    setSelfReportGenerateBackRoute,
    selfReportHistoryBackRoute,
    setSelfReportHistoryBackRoute,
    selfReportGenerateMode,
    setSelfReportGenerateMode,
    clearExternalOpenParams,
  } = useAnalysisRouteState({ navigation });

  const {
    entryMeta,
    refreshHomeSummaries,
  } = useAnalysisReportActions(isTutorialMode && mapAccess === "allowed");

  const {
    selfStructureLatestUnread,
    selfStructureHistoryUnread,
    historyReadStatus,
    markSelfStructureLatestSeen,
    markSelfStructureHistorySeen,
    graphUnread,
    graphPeriods,
    markGraphSeen,
    refreshHistoryUnread,
  } = analysisUnread;
  const onHistoryReportSeen = useCallback(id => {
    markSelfStructureHistorySeen?.(id);
    const savedPage = mapHistoryReadSnapshot.current;
    if (savedPage?.rows?.some(row => row.id === id)) {
      mapHistoryReadSnapshot.current = { ...savedPage,
        rows: savedPage.rows.map(row => row.id === id ? { ...row, isRead: true, readStatusConfirmed: true } : row) };
    }
  }, [markSelfStructureHistorySeen, mapHistoryReadSnapshot]);

  const {
    openSelfReportLatest,
    openSelfReportHistory,
    openSelfReportView,
  } = useAnalysisSelfStructureActions({
    ensurePaid,
    navigation,
    setRoute,
    setSelectedSelfReport,
    setSelfReportGenerateMode,
    setSelfReportGenerateBackRoute,
    setSelfReportHistoryBackRoute,
  });

  const resetAnalysisTutorialRoute = useCallback(() => {
    setSelectedSelfReport(null);
    setRoute(ROUTE_HOME);
  }, [setRoute, setSelectedSelfReport]);

  const {
    isAnalysisTutorialStep,
    tutorialScrollRef,
    handleTutorialScroll,
    tutorialRefs,
    tutorialOverlayConfig,
    tutorialTargetRect,
    setTutorialOverlayMetrics,
  } = useAnalysisTutorialOverlay({
    route,
    navigation,
    screenRootRef,
    windowHeight,
    safeInsets,
    isTutorialMode,
    tutorialStep,
    setTutorialStep,
    entryMeta,
    setRoute,
    resetSelectedReports: resetAnalysisTutorialRoute,
    onResetToHome: resetAnalysisTutorialRoute,
  });

  // ------------------------------------------------------------
  // Tab reselect → Analysis "home" に戻す
  // - Analysis は画面内で route state を持っているため、
  //   同じタブを再タップしたときにメイン（home）へ戻す。
  // ------------------------------------------------------------
  const routeRef = useRef(route);
  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  useEffect(() => {
    if (!navigation?.addListener) return;

    const unsubscribe = navigation.addListener("tabPress", (e) => {
      // タブ切替（他タブ→Analysis）ではなく「Analysisを表示中の再タップ」だけに反応する
      const focused =
        typeof navigation?.isFocused === "function" ? navigation.isFocused() : false;
      if (!focused) return;

      if (routeRef.current && routeRef.current !== "home") {
        try {
          e?.preventDefault?.();
        } catch {
          // noop
        }
        setSelectedSelfReport(null);
        setRoute("home");
      }
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    const shouldOpenReportHistory = !!(
      tabRoute?.params?.openReportHistory || screenRoute?.params?.openReportHistory
    );
    const nextReportType = String(
      tabRoute?.params?.openReportHistoryType || screenRoute?.params?.openReportHistoryType || ""
    ).trim().toLowerCase();

    // Older notifications use report-history params. Open the corresponding live graph.
    if (shouldOpenReportHistory && isAnalysisReportType(nextReportType)) {
      setGraphOpenRequest({ period: { daily: "today", weekly: "week", monthly: "month" }[nextReportType] });
      setRoute(ROUTE_HOME);
      clearExternalOpenParams({
        openReportHistory: false,
        openReportHistoryType: null,
        openReportHistoryAt: null,
      });
      return;
    }

    const shouldOpenSelfReportLatest = !!(
      tabRoute?.params?.openSelfReportLatest || screenRoute?.params?.openSelfReportLatest
    );
    if (shouldOpenSelfReportLatest) {
      const nextMode = normalizeSelfStructureMode(
        tabRoute?.params?.openSelfReportLatestMode || screenRoute?.params?.openSelfReportLatestMode
      );
      openSelfReportLatest(nextMode, ROUTE_SELF_STRUCTURE);
      clearExternalOpenParams({
        openSelfReportLatest: false,
        openSelfReportLatestMode: null,
        openSelfReportLatestAt: null,
      });
      return;
    }

    const shouldOpenSelfReportHistory = !!(
      tabRoute?.params?.openSelfReportHistory || screenRoute?.params?.openSelfReportHistory
    );
    if (shouldOpenSelfReportHistory) {
      openSelfReportHistory(ROUTE_SELF_STRUCTURE);
      clearExternalOpenParams({
        openSelfReportHistory: false,
        openSelfReportHistoryAt: null,
      });
      return;
    }

    const shouldOpenDistributionHome = !!(
      tabRoute?.params?.openDistributionHome || screenRoute?.params?.openDistributionHome
    );
    if (shouldOpenDistributionHome) {
      setGraphOpenRequest({ period: "today" });
      setRoute(ROUTE_HOME);
      clearExternalOpenParams({
        openDistributionHome: false,
        openDistributionHomeAt: null,
      });
    }
  }, [
    clearExternalOpenParams,
    openSelfReportHistory,
    openSelfReportLatest,
    screenRoute?.params?.openDistributionHome,
    screenRoute?.params?.openDistributionHomeAt,
    screenRoute?.params?.openReportHistory,
    screenRoute?.params?.openReportHistoryAt,
    screenRoute?.params?.openReportHistoryType,
    screenRoute?.params?.openSelfReportLatest,
    screenRoute?.params?.openSelfReportLatestAt,
    screenRoute?.params?.openSelfReportLatestMode,
    screenRoute?.params?.openSelfReportHistory,
    screenRoute?.params?.openSelfReportHistoryAt,
    tabRoute?.params?.openDistributionHome,
    tabRoute?.params?.openDistributionHomeAt,
    tabRoute?.params?.openReportHistory,
    tabRoute?.params?.openReportHistoryAt,
    tabRoute?.params?.openReportHistoryType,
    tabRoute?.params?.openSelfReportLatest,
    tabRoute?.params?.openSelfReportLatestAt,
    tabRoute?.params?.openSelfReportLatestMode,
    tabRoute?.params?.openSelfReportHistory,
    tabRoute?.params?.openSelfReportHistoryAt,
  ]);

  // ✅ Paywall CTA: SubscriptionSelect へ遷移（ナビが無い場合も落とさない）
  const openSubscriptionSelect = useCallback(() => {
    try {
      if (navigation?.navigate) {
        navigation.navigate("SubscriptionSelect");
        return;
      }
    } catch {
      // no-op
    }
    Alert.alert("プラン確認", "加入画面を開けませんでした。もう一度お試しください。");
  }, [navigation]);

  // Analysis 内の入口画面に戻ったタイミングでも更新
  useEffect(() => {
    const shouldRefreshMenuState = isAnalysisMenuRoute(route);

    if (!shouldRefreshMenuState) return undefined;

    (async () => {
      try {
        await refreshHomeSummaries();
      } catch (e) {
        console.warn("AnalysisScreen: failed to refresh menu state", e);
      }
    })();
  }, [route, refreshHomeSummaries]);

  const selfStructureUpdateLabel = formatLatestUpdateLabel(entryMeta.selfStructureLatestDate);
  // Keep the graph's authorized data and selected period across Analysis subroutes.
  const showAnalysisMain = ![
    ROUTE_INPUT_HISTORY, ROUTE_SELF_STRUCTURE, ROUTE_SELF_REPORT_HISTORY, ROUTE_SELF_REPORT_VIEW, ROUTE_SELF_REPORT_GENERATE,
  ].includes(route);

  return (
    <View ref={screenRootRef} collapsable={false} style={[styles.fill, { backgroundColor: colors.BG_SILVER }]}>
      <StatusBar
        barStyle={themeName === "dark" ? "light-content" : "dark-content"}
        backgroundColor={colors.BG_SILVER}
      />
      {route === ROUTE_INPUT_HISTORY ? (
        <AnalysisHistoryScreen
          navigation={navigation}
          onBack={() => {
            setRoute(ROUTE_HOME);
            refreshHomeSummaries();
          }}
        />
      ) : route === ROUTE_SELF_STRUCTURE ? (
        <View style={styles.fill}>
          {mapAccess === "allowed" ? <AnalysisSelfStructureScreen
            onBack={() => setRoute(ROUTE_HOME)}
            onOpenLatestReport={() => openSelfReportLatest("light", ROUTE_SELF_STRUCTURE)}
            onOpenHistory={() => openSelfReportHistory(ROUTE_SELF_STRUCTURE)}
            unreadLatest={selfStructureLatestUnread}
            unreadHistory={selfStructureHistoryUnread}
          /> : <WatashiMapAccessNotice checking={mapAccess === "checking"}
            onBack={() => setRoute(ROUTE_HOME)} onOpenSubscription={openSubscriptionSelect} />}
        </View>
      ) : route === ROUTE_SELF_REPORT_HISTORY ? (
        <SelfStructureReportHistoryScreen
          reportType="monthly"
          historyReadSnapshot={mapHistoryReadSnapshot}
          currentMapStatus={currentMapStatus}
          onBack={() => {
            setRoute(selfReportHistoryBackRoute || ROUTE_SELF_STRUCTURE);
            refreshHomeSummaries();
          }}
          onOpenReport={openSelfReportView}
          onHistoryLoaded={refreshHistoryUnread}
          onReportSeen={onHistoryReportSeen}
          readStatus={historyReadStatus}
          onOpenLatest={() => openSelfReportLatest("light", ROUTE_SELF_STRUCTURE)}
          onOpenSubscription={openSubscriptionSelect}
        />
      ) : route === ROUTE_SELF_REPORT_VIEW ? (
        <SelfStructureReportViewerScreen
          report={selectedSelfReport}
          currentMapStatus={currentMapStatus}
          onBack={() => setRoute(ROUTE_SELF_REPORT_HISTORY)}
          onReportSeen={onHistoryReportSeen}
          onLatestSeenVersion={markSelfStructureLatestSeen}
          onOpenSubscription={openSubscriptionSelect}
        />
      ) : route === ROUTE_SELF_REPORT_GENERATE ? (
        <SelfStructureReportGenerateScreen
          key={`selfReportGenerate:${selfReportGenerateMode}`}
          initialReportMode={selfReportGenerateMode}
          onBack={() => {
            setRoute(selfReportGenerateBackRoute);
            refreshHomeSummaries();
          }}
          onLatestSeenVersion={markSelfStructureLatestSeen}
          mapReadSnapshot={mapReadSnapshot}
          currentMapStatus={currentMapStatus}
          onOpenSubscription={openSubscriptionSelect}
        />
      ) : null}
      <View style={[styles.fill, !showAnalysisMain && styles.hidden]}>
        <AnalysisContentFirstScreen
          active={showAnalysisMain}
          tutorialScrollRef={tutorialScrollRef}
          onTutorialScroll={handleTutorialScroll}
          tutorialRefs={tutorialRefs}
          graphOpenRequest={graphOpenRequest}
          graphUnread={graphUnread}
          graphPeriods={graphPeriods}
          onGraphSeen={markGraphSeen}
          selfStructureUpdateLabel={selfStructureUpdateLabel}
          unreadSelfStructure={selfStructureLatestUnread || selfStructureHistoryUnread}
          unreadSelfStructureHistory={selfStructureHistoryUnread}
          onOpenSelfHistory={() => openSelfReportHistory(ROUTE_HOME)}
          onOpenSubscription={openSubscriptionSelect}
          onLatestSeenVersion={markSelfStructureLatestSeen}
          mapReadSnapshot={mapReadSnapshot}
          currentMapStatus={currentMapStatus}
          mapAccess={mapAccess}
          isTutorialMode={isAnalysisTutorialStep}
          tutorialStep={tutorialStep}
          tutorialGraphData={TUTORIAL_KOKORO_WEATHER}
          tutorialSelfAnalysisGuide={TUTORIAL_SELF_ANALYSIS_GUIDE}
          tutorialWatashiMapReport={TUTORIAL_WATASHI_MAP_REPORT}
        />
      </View>

      {tutorialOverlayConfig ? (
        <TutorialOverlay
          visible={!!tutorialOverlayConfig}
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
          cardPlacement={tutorialOverlayConfig.cardPlacement || "bottom"}
          dimOpacity={tutorialOverlayConfig.dimOpacity}
          blockBackgroundTouches={tutorialOverlayConfig.blockBackgroundTouches !== false}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  hidden: { display: "none" },
});
