import AsyncStorage from "@react-native-async-storage/async-storage";

import { clearDeepInsightDrafts } from "./deepInsightDraftStorage";
import { clearInputDraft } from "../screens/input/inputDraftModel";
import { subscriptionThemeStorageKey } from "../theme/subscriptionThemes";

export const ANALYSIS_SELF_STRUCTURE_LATEST_SEEN_VERSION_KEY = "cocolon:selfStructureLatestSeenVersion";
export const ANALYSIS_KOKORO_SEEN_REVISIONS_KEY = "cocolon:kokoroGraphSeen:v1";
export const RESONANCE_HISTORY_SEEN_KEY = "resonanceHistorySeenAt";
const ANALYSIS_LATEST_REPORT_CACHE_PREFIX = "cocolon:analysisLatestReport";
const KOKORO_WEATHER_LATEST_REPORT_CACHE_PREFIX = "cocolon:kokoroWeatherLatestReport:v1";
const LEGACY_EMLIS_QUESTION_PREFERENCE_PREFIX = "cocolon.emlisQuestionPreference.v1";

function normalizeUserId(userId) {
  return String(userId || "").trim();
}

function buildSelfStructureLatestSeenKey(userId) {
  const uid = normalizeUserId(userId);
  if (!uid) return ANALYSIS_SELF_STRUCTURE_LATEST_SEEN_VERSION_KEY;
  return `${ANALYSIS_SELF_STRUCTURE_LATEST_SEEN_VERSION_KEY}:${uid}`;
}

function buildReportCachePrefix(userId, prefix) {
  const uid = normalizeUserId(userId);
  const normalizedPrefix = String(prefix || "").trim();
  if (!uid || !normalizedPrefix) return null;
  return `${normalizedPrefix}:${uid}:`;
}

function buildAnalysisLatestReportCachePrefix(userId) {
  return buildReportCachePrefix(userId, ANALYSIS_LATEST_REPORT_CACHE_PREFIX);
}

function buildKokoroWeatherLatestReportCachePrefix(userId) {
  return buildReportCachePrefix(userId, KOKORO_WEATHER_LATEST_REPORT_CACHE_PREFIX);
}

async function removeAsyncStorageKeysByPrefix(prefix) {
  const normalizedPrefix = String(prefix || "").trim();
  if (!normalizedPrefix) return;

  try {
    const keys = await AsyncStorage.getAllKeys();
    const matchingKeys = (Array.isArray(keys) ? keys : []).filter((key) =>
      String(key || "").startsWith(normalizedPrefix)
    );
    if (matchingKeys.length > 0) {
      await AsyncStorage.multiRemove(matchingKeys);
    }
  } catch {
    // Local cleanup must not block account deletion completion.
  }
}

export async function clearDeletedAccountLocalState(userId) {
  const uid = normalizeUserId(userId);
  if (!uid) return;

  await Promise.allSettled([
    clearInputDraft(uid),
    clearDeepInsightDrafts(uid),
    AsyncStorage.removeItem(subscriptionThemeStorageKey(uid)),
    AsyncStorage.removeItem(`${LEGACY_EMLIS_QUESTION_PREFERENCE_PREFIX}:${uid}`),
    AsyncStorage.removeItem(buildSelfStructureLatestSeenKey(uid)),
    AsyncStorage.removeItem(`${RESONANCE_HISTORY_SEEN_KEY}:${uid}`),
    removeAsyncStorageKeysByPrefix(buildReportCachePrefix(uid, ANALYSIS_KOKORO_SEEN_REVISIONS_KEY)),
    removeAsyncStorageKeysByPrefix(buildAnalysisLatestReportCachePrefix(uid)),
    removeAsyncStorageKeysByPrefix(buildKokoroWeatherLatestReportCachePrefix(uid)),
  ]);
}
