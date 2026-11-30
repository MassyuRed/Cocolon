import { ANALYSIS_WIRE } from "../lib/compat/legacyWireContracts";
import { PREMIUM_UI_ENABLED } from "../lib/subscriptionUiAvailability";
import { requestOpenRoute } from "./navigationRef";

const LEGACY_ANALYSIS_ROUTE_NAME = ["My", "Web"].join("");

export function buildAnalysisNotificationParams(data) {
  const now = Date.now();
  const type = String(data?.type || "").trim().toLowerCase();
  const openMode = String(data?.open_mode || "").trim();
  const reportType = String(data?.report_type || "").trim().toLowerCase();
  const selfReportType = String(data?.self_report_type || "").trim().toLowerCase();

  if (type === "report_distribution") {
    if (openMode === "reportHistory" && ["daily", "weekly", "monthly"].includes(reportType)) {
      return {
        openReportHistory: true,
        openReportHistoryType: reportType,
        openReportHistoryAt: now,
      };
    }
    if (openMode === "selfReportHistory" && selfReportType === "monthly") {
      return {
        openSelfReportHistory: true,
        openSelfReportHistoryAt: now,
      };
    }
    return {
      openDistributionHome: true,
      openDistributionHomeAt: now,
    };
  }

  if (["daily", "weekly", "monthly"].includes(reportType)) {
    return {
      openReportHistory: true,
      openReportHistoryType: reportType,
      openReportHistoryAt: now,
    };
  }

  return {
    openDistributionHome: true,
    openDistributionHomeAt: now,
  };
}

export function resolveNotificationTargetRoute(remoteMessage) {
  const data = remoteMessage?.data || {};
  const type = String(data?.type || "").trim().toLowerCase();
  const screen = String(data?.screen || "").trim();

  if (type === "emotion_log") {
    const expectedUserId = String(data?.user_id || "").trim();
    if (data.target !== "emotion_log" || !expectedUserId) return null;
    return { name: "Piece", expectedUserId, params: { screen: "EmotionLog", initial: false } };
  }

  if (type === "follow_request") {
    const expectedUserId = String(data?.user_id || "").trim();
    if (!expectedUserId || !String(data?.request_id || "").trim()) return null;
    return {
      name: "Settings",
      expectedUserId,
      params: {
        screen: "FollowListScreen",
        initial: false,
        params: { initialTab: "requests", followRequestNotificationAt: Date.now() },
      },
    };
  }

  if (type === "deep_insight_record_ready" && !PREMIUM_UI_ENABLED) return null;

  if (type === "deep_insight_theme_ready" || type === "deep_insight_record_ready") {
    const expectedUserId = String(data?.user_id || "").trim();
    const questionId = String(data?.question_id || "").trim();
    if (data.target !== "deep_insight" || !expectedUserId || !questionId) return null;
    const notification = type === "deep_insight_record_ready" ? { lane: "records", questionId } : { lane: "theme" };
    return {
      name: "Input",
      expectedUserId,
      params: { screen: "DeepInsight", initial: false, params: { notification } },
    };
  }

  if (type === "watashi_map_updated") {
    const expectedUserId = String(data?.user_id || "").trim();
    if (!expectedUserId || !String(data?.version_key || "").trim()) return null;
    return {
      name: "Analysis",
      expectedUserId,
      params: { openSelfReportLatest: true, openSelfReportLatestAt: Date.now() },
    };
  }

  if (screen === "Input") {
    return { name: "Input" };
  }
  if (type === "report_distribution") {
    return { name: "Analysis", params: buildAnalysisNotificationParams(data) };
  }
  if (type === ANALYSIS_WIRE.routes.reportType || screen === "Analysis" || screen === LEGACY_ANALYSIS_ROUTE_NAME) {
    return { name: "Analysis", params: buildAnalysisNotificationParams(data) };
  }
  return null;
}


export function requestOpenRouteFromNotification(remoteMessage) {
  const target = resolveNotificationTargetRoute(remoteMessage);
  if (target) requestOpenRoute(target);
}
