export const WATASHI_MAP_TIERS = Object.freeze({
  FREE: "free",
  PLUS: "plus",
  PREMIUM: "premium",
});

export const WATASHI_MAP_HISTORY_RETENTION_LABEL = Object.freeze({
  plus: "月次マップの閲覧範囲：直近12回分",
  premium: "月次マップの閲覧範囲：全期間",
});

export const WATASHI_MAP_PAID_NOTICE = "わたしマップは、有料プランに加入するとご覧いただけます。";
export const WATASHI_MAP_PAID_PLAN_REQUIRED = "watashi_map_paid_plan_required";

export function getWatashiMapAccess(tier, loading, ownerId, subscriptionOwnerId) {
  if (ownerId && (loading || tier === "unknown" || ownerId !== subscriptionOwnerId)) return "checking";
  return ownerId && (tier === "plus" || tier === "premium") ? "allowed" : "locked";
}

export function isWatashiMapSubscriptionRequired(error) {
  return error?.code === WATASHI_MAP_PAID_PLAN_REQUIRED ||
    error?.body?.detail === WATASHI_MAP_PAID_PLAN_REQUIRED ||
    error?.body?.detail?.code === WATASHI_MAP_PAID_PLAN_REQUIRED;
}

export function normalizeWatashiMapTier(rawTier) {
  const tier = String(rawTier || "").trim().toLowerCase();
  if (tier === "premium" || tier === "pro") return WATASHI_MAP_TIERS.PREMIUM;
  if (tier === "plus" || tier === "paid") return WATASHI_MAP_TIERS.PLUS;
  return WATASHI_MAP_TIERS.FREE;
}

export function normalizeWatashiMapReportMode(rawMode) {
  const mode = String(rawMode || "").trim().toLowerCase();
  if (mode === "structural") return "deep";
  if (mode === "light" || mode === "standard" || mode === "deep") return mode;
  return "standard";
}

export function formatWatashiMapReportModeLabel(rawMode) {
  const mode = normalizeWatashiMapReportMode(rawMode);
  if (mode === "deep") return "深いマップ";
  if (mode === "standard") return "標準マップ";
  return "概要";
}

export function canViewWatashiMapHistory(rawTier) {
  return normalizeWatashiMapTier(rawTier) !== WATASHI_MAP_TIERS.FREE;
}

export function getWatashiMapHistoryLimit(rawTier) {
  return { free: 0, plus: 12, premium: null }[normalizeWatashiMapTier(rawTier)];
}

export function canViewWatashiMapMode(rawTier, rawMode) {
  if (!canViewWatashiMapHistory(rawTier) || !['light', 'standard', 'deep', 'structural'].includes(String(rawMode || '').trim().toLowerCase())) return false;
  return normalizeWatashiMapReportMode(rawMode) === 'light'
    || canViewWatashiMapDetailReport(rawTier, rawMode);
}

export function canViewWatashiMapDetailReport(rawTier, rawMode = "standard") {
  const tier = normalizeWatashiMapTier(rawTier);
  const mode = normalizeWatashiMapReportMode(rawMode);
  if (mode === "light") return false;
  if (mode === "deep") return tier === WATASHI_MAP_TIERS.PREMIUM;
  return tier === WATASHI_MAP_TIERS.PLUS || tier === WATASHI_MAP_TIERS.PREMIUM;
}

export function canViewWatashiMapDeep(rawTier) {
  return normalizeWatashiMapTier(rawTier) === WATASHI_MAP_TIERS.PREMIUM;
}

export function canExportWatashiMapPdf(rawTier) {
  return normalizeWatashiMapTier(rawTier) !== WATASHI_MAP_TIERS.FREE;
}

export function getWatashiMapHistoryRetentionLabel(rawTier) {
  const tier = normalizeWatashiMapTier(rawTier);
  return WATASHI_MAP_HISTORY_RETENTION_LABEL[tier] || "";
}

export function getWatashiMapHistoryLockTitle(rawTier) {
  const tier = normalizeWatashiMapTier(rawTier);
  if (tier === WATASHI_MAP_TIERS.FREE) return "わたしマップの履歴";
  return "詳しい自己分析レポートの履歴";
}

export function getWatashiMapHistoryLockBody(rawTier) {
  const tier = normalizeWatashiMapTier(rawTier);
  if (tier === WATASHI_MAP_TIERS.FREE) {
    return WATASHI_MAP_PAID_NOTICE;
  }
  if (tier === WATASHI_MAP_TIERS.PLUS) {
    return "Plusプランでは、保存された直近12回分の月次マップを振り返れます。";
  }
  return "Premiumプランではわたしマップ履歴を制限なく振り返れます。";
}

export function getWatashiMapDetailLockLabel(rawTier, rawMode = "standard") {
  const tier = normalizeWatashiMapTier(rawTier);
  const mode = normalizeWatashiMapReportMode(rawMode);
  if (mode === "deep" && tier !== WATASHI_MAP_TIERS.PREMIUM) {
    return "長期の変化と深い分かれ道はPremiumプランで見られます。";
  }
  if (mode === "light") {
    return "詳しい自己分析レポートはPlusプラン以上で読めます。";
  }
  return "詳しい自己分析レポートはPlusプラン以上で読めます。";
}
