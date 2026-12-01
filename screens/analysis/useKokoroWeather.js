import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useIsFocused } from "@react-navigation/native";
import { useAuth } from "../../AuthContext";
import { useSubscription } from "../../SubscriptionContext";
import { useOwnerRequestScope } from "../../hooks/useOwnerRequestScope";
import { apiGet } from "../../lib/apiClient";
import { ANALYSIS_WIRE } from "../../lib/compat/legacyWireContracts";
import { getEmotionRecordRevision, subscribeEmotionRecordChanges } from "../../lib/emotionRecordChanges";

const EMOTIONS = ["joy", "sadness", "anger", "anxiety", "calm"];
const STRENGTH_WEIGHTS = { weak: 1, medium: 2, strong: 3 };
const MAX_CACHED_READS = 12;
const isDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isCount = value => Number.isInteger(value) && value >= 0;
function isAggregate(item) {
  return item && isCount(item.input_count) && typeof item.description === "string" &&
    ["ok", "no_observation", "future", "outside_history"].includes(item.status) &&
    EMOTIONS.every(key => isCount(item.emotion_weights?.[key]) && isCount(item.emotion_share_pct?.[key]) && item.emotion_share_pct[key] <= 100) &&
    EMOTIONS.reduce((sum, key) => sum + item.emotion_share_pct[key], 0) === (item.input_count ? 100 : 0);
}
function isRecordEmotion(emotion) {
  if (!EMOTIONS.includes(emotion?.key) || ![1, 2, 3].includes(emotion.weight)) return false;
  const { weight, strength } = emotion;
  return strength === undefined || (strength === null ? weight === 2 : weight === STRENGTH_WEIGHTS[strength]);
}
function isWeather(data, period) {
  return data?.version === "kokoro.weather.live.v1" && data.period === period &&
    isDate(data.start_date) && isDate(data.end_date) &&
    [data.previous_anchor, data.next_anchor].every(value => value === null || isDate(value)) &&
    isAggregate(data.summary) && isCount(data.summary.recorded_days) &&
    Array.isArray(data.items) && data.items.length >= 1 && data.items.length <= 31 &&
    data.items.every(item => isAggregate(item) && isDate(item.date)) &&
    Array.isArray(data.time_buckets) && (period !== "today" || data.time_buckets.length === 4) &&
    data.time_buckets.every(item => isAggregate(item) && typeof item.key === "string" && typeof item.label === "string" && typeof item.hours === "string" &&
      Array.isArray(item.records) && item.records.every(record => typeof record.created_at === "string" && !Number.isNaN(Date.parse(record.created_at)) &&
        Array.isArray(record.emotions) && record.emotions.every(isRecordEmotion)));
}

export function useKokoroWeather(period, anchor, refreshRevision = 0, enabled = true, active = true, expectedRevision = null,
  { includeRecords = false, startDate = null, endDate = null } = {}) {
  const { user, authOwnerGeneration } = useAuth();
  const { scope, isCurrent } = useOwnerRequestScope(user?.id, authOwnerGeneration);
  const { tier, planCode, entitlementStatus, expiresAt } = useSubscription();
  const focused = useIsFocused();
  const sequence = useRef(0);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const recordsRevision = useSyncExternalStore(subscribeEmotionRecordChanges, () => getEmotionRecordRevision(scope.owner));
  const [day, setDay] = useState(() => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10));
  const reads = useMemo(() => new Map(), [scope, tier, planCode, entitlementStatus, expiresAt, day, recordsRevision, refreshRevision]);
  const read = useMemo(() => ({ period, anchor, includeRecords, startDate, endDate,
    key: `${period}:${anchor ?? ""}:${includeRecords}:${startDate ?? ""}:${endDate ?? ""}` }),
    [reads, period, anchor, attempt, enabled, expectedRevision, includeRecords, startDate, endDate]);
  const current = enabled && isCurrent(scope);
  const visible = current && active && focused;
  const saved = current ? reads.get(read.key) : null;
  const cachedData = saved && (!expectedRevision || saved.revision === expectedRevision.revision ||
    Date.parse(saved.read_at) >= Date.parse(expectedRevision.read_at)) ? saved : null;
  const status = visible && result?.read === read ? result : null;
  useEffect(() => {
    if (!enabled) return undefined;
    // Refresh at JST midnight even if this screen stays open overnight.
    const nextMidnight = Date.parse(`${day}T00:00:00+09:00`) + 86400000;
    const timer = setTimeout(() => setDay(new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10)), Math.max(1000, nextMidnight - Date.now()));
    return () => clearTimeout(timer);
  }, [day, enabled]);
  useEffect(() => {
    const currentSequence = ++sequence.current;
    let disposed = false;
    const fresh = () => !disposed && sequence.current === currentSequence && isCurrent(scope);
    if (!enabled || !active || !focused || !isCurrent(scope) || cachedData) return undefined;
    // A previous successful response must not mask a failed refresh or deletion.
    setResult({ read, loading: true, error: false });
    (async () => {
      try {
        const query = `?period=${encodeURIComponent(read.period)}${read.anchor ? `&anchor=${encodeURIComponent(read.anchor)}` : ""}`;
        const recordQuery = read.includeRecords ? "&include_records=true" : "";
        const rangeQuery = read.startDate && read.endDate
          ? `&start_date=${encodeURIComponent(read.startDate)}&end_date=${encodeURIComponent(read.endDate)}` : "";
        const data = await apiGet(`${ANALYSIS_WIRE.routes.kokoroWeather}${query}${recordQuery}${rangeQuery}`, scope.options);
        if (!fresh()) return;
        if (!isWeather(data, read.period)) {
          throw new Error("Invalid weather response");
        }
        reads.set(read.key, data);
        if (reads.size > MAX_CACHED_READS) reads.delete(reads.keys().next().value);
        setResult({ read, loading: false, error: false });
      } catch {
        if (fresh()) setResult({ read, loading: false, error: true });
      }
    })();
    return () => { disposed = true; };
  }, [scope, isCurrent, focused, read, reads, enabled, active]);
  return {
    data: visible ? cachedData : null,
    cachedData,
    loading: enabled && active && focused && !!user?.id && !cachedData && (!status || status.loading),
    error: !!status?.error,
    retry: useCallback(() => {
      reads.delete(read.key);
      setAttempt(value => value + 1);
    }, [reads, read.key]),
  };
}
