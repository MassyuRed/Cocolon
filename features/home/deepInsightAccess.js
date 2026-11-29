import { PREMIUM_UI_ENABLED } from "../../lib/subscriptionUiAvailability";

export function getDeepInsightTier(tier, loading, ownerId, subscriptionOwnerId) {
  if (!ownerId || ownerId !== subscriptionOwnerId || loading) return null;
  return tier === "free" || tier === "plus" || tier === "premium" ? tier : null;
}

export function canOpenDeepInsight(tier, lane = "theme") {
  return lane === "records"
    ? PREMIUM_UI_ENABLED && tier === "premium"
    : tier === "plus" || tier === "premium";
}

export function canOpenDeepInsightRoute(tier, route, params) {
  if (route === "DeepInsight") return canOpenDeepInsight(tier, params?.notification?.lane);
  if (route === "Input" && params?.screen === "DeepInsight") {
    return canOpenDeepInsight(tier, params.params?.notification?.lane);
  }
  return true;
}
