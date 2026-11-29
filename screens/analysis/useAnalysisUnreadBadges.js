import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { apiGet } from "../../lib/apiClient";
import { ANALYSIS_WIRE, buildSelfStructureReportHistoryPath } from "../../lib/compat/legacyWireContracts";
import { getEmotionRecordRevision, subscribeEmotionRecordChanges } from "../../lib/emotionRecordChanges";
import {
  ANALYSIS_KOKORO_SEEN_REVISIONS_KEY,
  ANALYSIS_SELF_STRUCTURE_LATEST_SEEN_VERSION_KEY,
} from "../../lib/accountLocalCleanup";
import { fetchMapReadIds } from "../../lib/api/reportReadsApi";
import { SELF_STRUCTURE_HISTORY_FETCH_LIMIT } from "./analysisRouteModel";

const PERIODS = ["today", "week", "month"];
const GRAPH_STATUS_POLL_MS = 30000;
const HISTORY_STATUS_POLL_MS = 60000;

function isGraphRevision(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value?.start_date || "") &&
    /^[a-f0-9]{64}$/.test(value?.revision || "");
}

function revisionKey(value) {
  return `${value.start_date}:${value.revision}`;
}

export function useAnalysisUnreadBadges({ scope, isCurrent, active, tier, subscriptionLoading, canReadWatashiMap, currentMapStatus }) {
  const { owner, generation } = scope;
  const ownerReads = useMemo(() => ({
    graph: {}, latest: null, graphWritten: new Set(), latestWritten: false, historySeen: new Set(),
  }), [owner, generation]);
  const [seenReady, setSeenReady] = useState(null);
  const [graphStatus, setGraphStatus] = useState(null);
  const [historyStatus, setHistoryStatus] = useState(null);
  const [, renderSeen] = useState(0);
  const recordsRevision = useSyncExternalStore(subscribeEmotionRecordChanges, () => getEmotionRecordRevision(owner));
  const graphStorageKey = `${ANALYSIS_KOKORO_SEEN_REVISIONS_KEY}:${owner}`;
  const latestStorageKey = `${ANALYSIS_SELF_STRUCTURE_LATEST_SEEN_VERSION_KEY}:${owner}`;

  useEffect(() => {
    if (!active || !isCurrent(scope)) return undefined;
    let stopped = false;
    Promise.all([
      AsyncStorage.getItem(latestStorageKey),
      ...PERIODS.map(period => AsyncStorage.getItem(`${graphStorageKey}:${period}`)),
    ])
      .then(([storedLatest, ...storedGraph]) => {
        if (stopped || !isCurrent(scope)) return;
        PERIODS.forEach((period, index) => {
          if (!ownerReads.graphWritten.has(period)) ownerReads.graph[period] = storedGraph[index];
        });
        if (!ownerReads.latestWritten) ownerReads.latest = storedLatest;
        setSeenReady(ownerReads);
      })
      .catch(() => {});
    return () => { stopped = true; };
  }, [active, isCurrent, scope, ownerReads, graphStorageKey, latestStorageKey]);

  useEffect(() => {
    if (!active || subscriptionLoading || !isCurrent(scope)) return undefined;
    let disposed = false;
    let request = 0;
    const refresh = async () => {
      const sequence = ++request;
      try {
        const result = await apiGet(`${ANALYSIS_WIRE.routes.kokoroWeather}?revisions_only=true`, scope.options);
        if (disposed || sequence !== request || !isCurrent(scope)) return;
        if (result?.version !== "kokoro.weather.revisions.v1" || !Number.isFinite(Date.parse(result.read_at)) || !PERIODS.every(period => {
          const value = result.periods?.[period];
          return isGraphRevision(value) && typeof value.has_records === "boolean";
        })) return;
        setGraphStatus(previous => {
          const before = previous?.ownerReads === ownerReads ? previous.periods : null;
          const sameRevision = period => before && revisionKey(before[period]) === revisionKey(result.periods[period]);
          if (PERIODS.every(sameRevision)) return previous;
          return {
            ownerReads,
            periods: Object.fromEntries(PERIODS.map(period => [period, sameRevision(period)
              ? before[period] : { ...result.periods[period], read_at: result.read_at }])),
          };
        });
      } catch {}
    };
    refresh();
    const timer = setInterval(refresh, GRAPH_STATUS_POLL_MS);
    return () => { disposed = true; clearInterval(timer); };
  }, [active, subscriptionLoading, tier, isCurrent, scope, ownerReads, recordsRevision]);

  const historyView = useMemo(() => ({ ownerReads, tier, canReadWatashiMap }), [ownerReads, tier, canReadWatashiMap]);
  const refreshHistoryUnread = useCallback(async () => {
    if (!active || !canReadWatashiMap || subscriptionLoading || !isCurrent(scope)) return;
    const sequence = (historyView.request || 0) + 1;
    historyView.request = sequence;
    const current = () => historyView.request === sequence && isCurrent(scope);
    try {
      const ids = [];
      let offset = 0;
      while (current()) {
        const json = await apiGet(
          buildSelfStructureReportHistoryPath({ reportType: "monthly", limit: SELF_STRUCTURE_HISTORY_FETCH_LIMIT, offset }),
          scope.options,
        );
        if (!current() || !Array.isArray(json?.items)) return;
        ids.push(...json.items.map(item => String(item?.id || "")).filter(Boolean));
        if (!json.has_more) break;
        if (!Number.isInteger(json.next_offset) || json.next_offset <= offset) return;
        offset = json.next_offset;
      }
      if (!current()) return;
      const read = await fetchMapReadIds(ids, scope.options);
      if (current()) setHistoryStatus({ view: historyView, idSet: new Set(ids), read });
    } catch {}
  }, [active, canReadWatashiMap, subscriptionLoading, isCurrent, scope, historyView]);

  useEffect(() => {
    if (!active || !canReadWatashiMap || subscriptionLoading) return undefined;
    refreshHistoryUnread();
    const timer = setInterval(refreshHistoryUnread, HISTORY_STATUS_POLL_MS);
    return () => { historyView.request = (historyView.request || 0) + 1; clearInterval(timer); };
  }, [active, canReadWatashiMap, subscriptionLoading, historyView, refreshHistoryUnread, currentMapStatus?.versionKey]);

  const markGraphSeen = useCallback((period, displayed) => {
    if (!active || !isCurrent(scope) || !PERIODS.includes(period) || !isGraphRevision(displayed)) return;
    const key = revisionKey(displayed);
    if (ownerReads.graph[period] === key) return;
    ownerReads.graphWritten.add(period);
    ownerReads.graph[period] = key;
    renderSeen(value => value + 1);
    AsyncStorage.setItem(`${graphStorageKey}:${period}`, key).catch(() => {});
  }, [active, isCurrent, scope, ownerReads, graphStorageKey]);

  const markSelfStructureLatestSeen = useCallback(version => {
    if (!active || !canReadWatashiMap || !isCurrent(scope) || !version || ownerReads.latest === version) return;
    ownerReads.latestWritten = true;
    ownerReads.latest = version;
    renderSeen(value => value + 1);
    AsyncStorage.setItem(latestStorageKey, version).catch(() => {});
  }, [active, canReadWatashiMap, isCurrent, scope, ownerReads, latestStorageKey]);

  const markSelfStructureHistorySeen = useCallback(id => {
    if (!active || !canReadWatashiMap || !isCurrent(scope) || !id || ownerReads.historySeen.has(id)) return;
    ownerReads.historySeen.add(id);
    renderSeen(value => value + 1);
  }, [active, canReadWatashiMap, isCurrent, scope, ownerReads]);

  const graphPeriods = graphStatus?.ownerReads === ownerReads ? graphStatus.periods : null;
  const graphUnread = Object.fromEntries(PERIODS.map(period => {
    const value = graphPeriods?.[period];
    return [period, Boolean(seenReady === ownerReads && value?.has_records && revisionKey(value) !== ownerReads.graph[period])];
  }));
  const selfStructureLatestUnread = Boolean(canReadWatashiMap && !subscriptionLoading && seenReady === ownerReads
    && currentMapStatus?.hasContent && currentMapStatus.versionKey && currentMapStatus.versionKey !== ownerReads.latest);
  const historyReadStatus = canReadWatashiMap && !currentMapStatus?.accessDenied
    && historyStatus?.view === historyView && !subscriptionLoading
    ? new Map([...historyStatus.idSet].map(id => [id, historyStatus.read.has(id) || ownerReads.historySeen.has(id)]))
    : null;
  const selfStructureHistoryUnread = Boolean(historyReadStatus && [...historyReadStatus.values()].some(value => !value));
  return {
    graphPeriods,
    graphUnread,
    selfStructureLatestUnread,
    selfStructureHistoryUnread,
    historyReadStatus,
    markGraphSeen,
    markSelfStructureLatestSeen,
    markSelfStructureHistorySeen,
    refreshHistoryUnread,
  };
}
