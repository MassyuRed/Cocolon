import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ActivityIndicator, Alert, AppState, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../AuthContext';
import { useSubscription } from '../../SubscriptionContext';
import { useTheme } from '../../theme/ThemeContext';
import { SHOW_INTERPRETATION_CORRECTION } from '../../runtime/interpretationCorrectionUi';
import { PREMIUM_UI_ENABLED } from '../../lib/subscriptionUiAvailability';
import { apiGet, apiPost } from '../../lib/apiClient';
import { readWatashiMapContinuationPage, WATASHI_MAP_CONTINUATION_HEADERS } from '../../lib/api/watashiMapContinuationApi';
import { getEmotionRecordRevision, subscribeEmotionRecordChanges } from '../../lib/emotionRecordChanges';
import { SELF_STRUCTURE_WIRE, buildSelfStructureReportDetailPath, withWatashiMapRetainedRead } from '../../lib/compat/legacyWireContracts';
import { canExportWatashiMapPdf, getWatashiMapHistoryRetentionLabel, isWatashiMapSubscriptionRequired,
  WATASHI_MAP_PAID_PLAN_REQUIRED } from './watashiMapAccessPolicy';
import { buildWatashiMapPdfDocument, hasWatashiMapPdfContent } from './watashiMapPdfDocument';
import WatashiMapV2Renderer from './WatashiMapV2Renderer';
import SemanticWatashiMap from './SemanticWatashiMap';
import AnalysisIfRouteDialog from './AnalysisIfRouteDialog';
import MapInterpretationCorrectionDialog from './MapInterpretationCorrectionDialog';
import { checkedMapAccess, checkedMapRow, checkedCurrentResult, isLegacySemanticDowngrade } from './cumulativeMapContract';
import { makeUiTokens } from '../../ui/uiTokens';
import CocolonButton from '../CocolonButton';
import ModerationActions from '../ModerationActions';
import CocolonBackButton from '../CocolonBackButton';
import WatashiMapAccessNotice, { useWatashiMapAccess } from './WatashiMapAccessNotice';

const dateLabel = value => value ? new Date(value).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }) : '';
const monthLabel = value => value ? `${value.slice(0, 4)}年${Number(value.slice(5, 7))}月` : '';
const REFRESH_POLL_MS = 3000;
const pendingRefresh = value => value === 'queued' || value === 'running';
const mapScope = row => row ? `${row.id}:${row.map_subscription_tier || ''}:${!!row.map_plan_scoped}:${!!row.retained_previous}` : null;
const NO_ACCEPTED_STRUCTURE = 'analysis_primary_structure_unavailable';
const INSUFFICIENT_INPUT = 'analysis_insufficient_input';
const HISTORY_CAPACITY_EXCEEDED = 'analysis_semantic_history_capacity_exceeded';
function emptyAnalysisReason(data) {
  if (data.skip_reason === NO_ACCEPTED_STRUCTURE || data.reason === NO_ACCEPTED_STRUCTURE) return NO_ACCEPTED_STRUCTURE;
  if (data.skip_reason === INSUFFICIENT_INPUT || data.reason === 'insufficient_input') return INSUFFICIENT_INPUT;
  return null;
}
function readRefreshStatus(data) {
  const value = data?.refresh_status;
  if (value === 'failed' && data?.refresh_failure_reason === HISTORY_CAPACITY_EXCEEDED) return HISTORY_CAPACITY_EXCEEDED;
  if (value == null || ['queued', 'running', 'failed'].includes(value)) {
    return value === 'failed' && emptyAnalysisReason(data) ? null : value || null;
  }
  throw new Error('analysis_refresh_status_invalid');
}
const temporarilyUnavailable = error => {
  const status = Number(error?.status);
  return (Number.isInteger(status) && status >= 500 && status <= 599)
    || error?.name === 'TimeoutError'
    || (error?.name === 'TypeError' && /network|fetch/i.test(String(error?.message || '')));
};
function readSavedMap(path, owner, signal, renderer = 'semantic.v3') {
  const options = {
    expectedUserId: owner, headers: { 'X-Watashi-Map-Renderer': renderer, 'Cache-Control': 'no-store',
      ...(renderer === 'semantic.v3' ? { 'X-Watashi-Map-Structure-Relations': 'v1', ...WATASHI_MAP_CONTINUATION_HEADERS } : {}) },
    signal, timeoutMs: 15000,
  };
  return apiGet(path, path.split('?')[0] === SELF_STRUCTURE_WIRE.routes.latest
    ? withWatashiMapRetainedRead(options) : options);
}

async function rereadMapForPdf(row, owner, signal) {
  const month = row.snapshot_month;
  const path = month ? buildSelfStructureReportDetailPath(row.id, month)
    : `${SELF_STRUCTURE_WIRE.routes.latest}?ensure=false`;
  const data = await readSavedMap(path, owner, signal);
  if (data?.status !== 'ok') throw new Error('analysis_map_continuation_invalid');
  const saved = month ? checkedMapRow(data.item, data) : checkedCurrentResult(data);
  if (!saved || saved.id !== row.id || saved.snapshot_month !== month
    || saved.map_subscription_tier !== row.map_subscription_tier
    || !!saved.retained_previous !== !!row.retained_previous
    || saved.content_json.watashiMap.projection_of !== row.content_json.watashiMap.projection_of
    || saved.map_continuation_unconfirmed || !saved.map_plan_scoped) {
    throw new Error('analysis_map_continuation_invalid');
  }
  return saved;
}

function canReuseCurrentMap(saved, key, recordRevision, status) {
  if (!saved || saved.state.key !== key || saved.state.recordRevision !== recordRevision) return false;
  if (!status || status.checkedAt <= saved.startedAt) return true;
  if (status.accessDenied) return false;
  const { state } = saved;
  const refreshStatus = readRefreshStatus({ refresh_status: status.refreshStatus, skip_reason: status.skipReason,
    refresh_failure_reason: status.refreshFailureReason });
  return status.hasContent === Boolean(state.row) &&
    status.versionKey === (state.row?.content_json?.watashiMap?.projection_of || null) &&
    (!!state.row?.retained_previous === (status.skipReason === 'analysis_previous_map_retained')) &&
    (!status.tier || status.tier === state.mapSubscriptionTier) &&
    refreshStatus === state.refreshStatus &&
    (!!state.row || emptyAnalysisReason({ skip_reason: status.skipReason }) === (state.emptyReason ?? null));
}

export default function CumulativeWatashiMapView(props) {
  const access = useWatashiMapAccess();
  if (access !== 'allowed' || props.currentMapStatus?.subscriptionRequired) {
    return <WatashiMapAccessNotice checking={access === 'checking'} embedded={props.embedded}
      hideHeader={props.hideHeader} onBack={props.onBack} onOpenSubscription={props.onOpenSubscription} />;
  }
  return <PaidCumulativeWatashiMapView {...props} />;
}

function PaidCumulativeWatashiMapView({ reportId = null, month = null, onBack, onLatestSeenVersion,
  renderLatestUpdateLabel, mapReadSnapshot, currentMapStatus, embedded = false, hideHeader = false, onOpenGuide,
  onReportSeen, onOpenSubscription }) {
  const { session, authOwnerGeneration } = useAuth();
  const { tier, loading: planLoading } = useSubscription();
  const focused = useIsFocused();
  const [appActive, setAppActive] = useState(!['background', 'inactive'].includes(AppState.currentState));
  const { colors, themeName } = useTheme();
  const ui = useMemo(() => makeUiTokens(colors, themeName), [colors, themeName]);
  const styles = useMemo(() => makeStyles(colors, ui), [colors, ui]);
  const owner = session?.user?.id || '';
  const recordRevision = useSyncExternalStore(subscribeEmotionRecordChanges,
    () => reportId ? 0 : getEmotionRecordRevision(owner));
  const key = `${owner}:${authOwnerGeneration ?? 0}:${tier}:${reportId || 'current'}:${month || ''}`;
  const currentKey = useRef(key);
  currentKey.current = key;
  const request = useRef(0);
  const mapLoad = useRef(null);
  const seenCallback = useRef(onLatestSeenVersion);
  seenCallback.current = onLatestSeenVersion;
  const lastSeen = useRef(null);
  const lastReportSeen = useRef(null);
  const lastComparisonSeen = useRef(null);
  const localSnapshot = useRef(null);
  const snapshot = mapReadSnapshot || localSnapshot;
  const statusRef = useRef(currentMapStatus);
  statusRef.current = currentMapStatus;
  const [state, setState] = useState(() => !reportId && appActive && !planLoading &&
    canReuseCurrentMap(snapshot.current, key, recordRevision, currentMapStatus)
    ? snapshot.current.state : { key: null, loading: true });
  const [compare, setCompare] = useState(false);
  const [about, setAbout] = useState(false);
  const [ifDialog, setIfDialog] = useState(null);
  const [mapCorrection, setMapCorrection] = useState(null);
  const [correctionNotice, setCorrectionNotice] = useState(null);
  const [exportingMap, setExportingMap] = useState(null);
  const pdfScope = useRef(null);
  const pdfRequest = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const newerComparisonStatus = reportId && compare && currentMapStatus?.checkedAt > state.comparisonCheckedAt
    ? currentMapStatus : null;
  const comparisonTierChanged = newerComparisonStatus?.tier && newerComparisonStatus.tier !== state.mapSubscriptionTier;
  const comparisonAccessChanged = newerComparisonStatus?.accessDenied || comparisonTierChanged;
  const comparisonMapChanged = newerComparisonStatus && (
    (state.now?.content_json?.watashiMap?.projection_of || null) !== (newerComparisonStatus.versionKey || null)
    || !!state.now !== newerComparisonStatus.hasContent
    || !!state.now?.retained_previous !== (newerComparisonStatus.skipReason === 'analysis_previous_map_retained')
    || (!state.now && emptyAnalysisReason({ skip_reason: newerComparisonStatus.skipReason }) !== state.emptyReason)
  );
  const currentComparison = comparisonAccessChanged || comparisonMapChanged ? null : state.now;
  const displayedMapScope = mapScope(state.row);
  const compareRef = useRef(compare);
  compareRef.current = compare;
  useEffect(() => () => {
    request.current += 1;
    mapLoad.current?.abort();
    pdfRequest.current?.controller?.abort();
    pdfRequest.current = null;
  }, []);
  const ink = colors?.TEXT_ON_LIGHT || '#17212b';
  const paper = colors?.BG_SILVER || '#fff';

  const load = useCallback(async function readMapView(withCurrent = false, force = false, readOnly = false, savedMonth = null) {
    const seq = ++request.current;
    const startedAt = Date.now();
    mapLoad.current?.abort();
    if (!reportId) snapshot.current = null;
    setState(previous => previous.key === key
      ? { ...previous, loading: true, error: null, refreshError: false, ...(savedMonth ? { now: null } : {}) }
      : { key, loading: true });
    if (!owner) { setState({ key, error: 'ログインしてから、もう一度開いてください。' }); return; }
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    mapLoad.current = controller;
    const active = () => currentKey.current === key && request.current === seq;
    const newerStatusDisagrees = next => !reportId &&
      !canReuseCurrentMap({ state: next, startedAt }, key, recordRevision, statusRef.current);
    const rereadLatest = () => {
      // A verified status may arrive while this read is pending. A fresh
      // read must not start another job or acknowledge the obsolete result.
      setState({ key, loading: true });
      return readMapView(false, false, true);
    };
    const present = result => {
      const next = { ...result, recordRevision };
      if (newerStatusDisagrees(next)) return rereadLatest();
      if (!reportId && !pendingRefresh(next.refreshStatus) && next.refreshStatus !== 'failed') {
        snapshot.current = { state: next, startedAt };
      }
      setState(next);
    };
    const readMap = (path, renderer) => readSavedMap(path, owner, controller?.signal, renderer);
    const observeAccess = value => {
      const { tier: serverTier } = checkedMapAccess(value);
      if (serverTier === 'free') throw Object.assign(new Error(WATASHI_MAP_PAID_PLAN_REQUIRED), {
        code: WATASHI_MAP_PAID_PLAN_REQUIRED,
      });
      if (active() && serverTier) setState(previous => previous.key === key && previous.mapSubscriptionTier
        && previous.mapSubscriptionTier !== serverTier ? { key, loading: true, mapSubscriptionTier: serverTier } : previous);
      return serverTier;
    };
    const readDetail = async (id, snapshotMonth, renderer) => {
      const data = await readMap(buildSelfStructureReportDetailPath(id, snapshotMonth), renderer);
      const result = checkedMapRow(data?.item, data);
      if (result.id !== id || (snapshotMonth && result.snapshot_month !== snapshotMonth)) throw new Error('analysis_month_mismatch');
      return result;
    };
    const restoreSemanticMap = async (saved, snapshotMonth = null) => {
      if (!active() || !isLegacySemanticDowngrade(saved)) return saved;
      try {
        let detail = await readDetail(saved.id, snapshotMonth, 'semantic.v2');
        if (!active()) return saved;
        if (isLegacySemanticDowngrade(detail)) detail = await readDetail(saved.id, snapshotMonth, 'semantic.v1');
        if (detail.map_subscription_tier !== saved.map_subscription_tier) throw new Error('analysis_map_access_changed');
        const map = detail.content_json.watashiMap;
        if (!active() || map.wire_kind !== 'watashi.map.v3') return saved;
        return { ...saved, content_text: detail.content_text,
          content_json: { ...saved.content_json, watashiMap: map } };
      } catch (error) {
        if (temporarilyUnavailable(error)) return saved;
        throw error;
      }
    };
    try {
      let row, now = null, comparisonFailed = false, emptyReason = null, refreshStatus = null, mapSubscriptionTier;
      if (reportId) {
        row = savedMonth || await readDetail(reportId, month);
        if (!active()) return;
        mapSubscriptionTier = observeAccess(row);
      } else {
        const data = await readMap(`${SELF_STRUCTURE_WIRE.routes.latest}?${readOnly ? 'ensure=false&background=true' : `ensure=true&background=true${force ? '&force=true' : ''}`}`);
        if (!active()) return;
        mapSubscriptionTier = observeAccess(data);
        row = checkedCurrentResult(data);
        refreshStatus = readRefreshStatus(data);
        if (!row) {
          if (active()) return present({ key, empty: true, emptyReason: emptyAnalysisReason(data),
            coverage: data?.map_context, refreshStatus, mapSubscriptionTier });
          return;
        }
      }
      if (isLegacySemanticDowngrade(row)) {
        // The authenticated first read has a complete, validated text view.
        // Keep that report readable while its compatible graph is fetched.
        const saved = row;
        if (newerStatusDisagrees({ key, row: saved, refreshStatus, mapSubscriptionTier, recordRevision })) {
          return rereadLatest();
        }
        setState(previous => previous.key === key && previous.row?.id === saved.id
          ? { ...previous, refreshStatus }
          : { key, row: saved, loading: true, semanticRestorePending: true, refreshStatus, mapSubscriptionTier, recordRevision });
        row = await restoreSemanticMap(saved, reportId ? month : null);
      }
      if (withCurrent && reportId) {
        if (!active()) return;
        try {
          const data = await readMap(`${SELF_STRUCTURE_WIRE.routes.latest}?${readOnly ? 'ensure=false&background=true' : 'ensure=true&background=true'}`);
          if (!active()) return;
          const currentTier = observeAccess(data);
          if (currentTier !== mapSubscriptionTier) throw new Error('analysis_map_access_changed');
          const current = checkedCurrentResult(data);
          refreshStatus = readRefreshStatus(data);
          emptyReason = current ? null : emptyAnalysisReason(data);
          now = await restoreSemanticMap(current);
        } catch (error) {
          if (!active()) return;
          if (!temporarilyUnavailable(error)) throw error;
          comparisonFailed = true;
        }
      }
      if (active()) {
        return present({ key, row, now, comparisonUnavailable: withCurrent && !now, comparisonFailed, emptyReason,
          comparisonCheckedAt: withCurrent && reportId ? startedAt : null, refreshStatus, mapSubscriptionTier });
      }
    } catch (error) {
      if (active() && isWatashiMapSubscriptionRequired(error)) {
        setState({ key, subscriptionRequired: true });
        return;
      }
      if (active()) setState(previous => previous.key === key && previous.row
        && previous.recordRevision === recordRevision && temporarilyUnavailable(error)
        ? { ...previous, loading: false, refreshStatus: null, refreshError: true }
        : { key, mapSubscriptionTier: previous.key === key ? previous.mapSubscriptionTier : null,
          error: 'マップを取得できませんでした。通信状況や現在の閲覧範囲を確認して、再取得してください。' });
    } finally {
      if (mapLoad.current === controller) mapLoad.current = null;
    }
  }, [key, owner, reportId, month, recordRevision, snapshot]);

  useEffect(() => {
    const listener = AppState.addEventListener('change', next => {
      if (next !== 'active' && !reportId) snapshot.current = null;
      setAppActive(next === 'active');
    });
    return () => listener.remove();
  }, [reportId, snapshot]);

  useEffect(() => {
    compareRef.current = false;
    setCompare(false);
    setAbout(false);
    setIfDialog(null);
    setMapCorrection(null);
    setCorrectionNotice(null);
  }, [key]);

  useEffect(() => {
    setIfDialog(previous => previous?.visible && previous.mode === 'create' && previous.scope !== displayedMapScope
      ? { ...previous, visible: false } : previous);
    setMapCorrection(previous => previous?.visible && previous.scope !== displayedMapScope
      ? { ...previous, visible: false } : previous);
  }, [displayedMapScope]);

  useEffect(() => {
    if (!planLoading && focused && appActive) {
      if (!reportId && canReuseCurrentMap(snapshot.current, key, recordRevision, statusRef.current)) {
        setState(snapshot.current.state);
      } else {
        if (!reportId && snapshot.current) setState({ key, loading: true });
        load(compareRef.current);
      }
    }
    return () => { request.current += 1; mapLoad.current?.abort(); };
  }, [load, planLoading, focused, appActive, reportId, snapshot, key, recordRevision]);

  useEffect(() => {
    if (reportId || planLoading || !focused || !appActive || !snapshot.current || mapLoad.current) return;
    if (canReuseCurrentMap(snapshot.current, key, recordRevision, currentMapStatus)) return;
    snapshot.current = null;
    setState({ key, loading: true });
    load(false, false, currentMapStatus?.hasContent === true);
  }, [currentMapStatus, reportId, planLoading, focused, appActive, snapshot, key, recordRevision, load]);

  useEffect(() => {
    if (!reportId || !compare || !focused || !appActive || planLoading || state.key !== key || state.loading
        || !state.row || mapLoad.current || !newerComparisonStatus) return;
    if (newerComparisonStatus.accessDenied) {
      setState({ key, error: 'マップを取得できませんでした。通信状況や現在の閲覧範囲を確認して、再取得してください。' });
      return;
    }
    if (comparisonTierChanged || comparisonMapChanged) {
      load(true, false, true, comparisonTierChanged ? null : state.row);
      return;
    }
    const refreshStatus = readRefreshStatus({
      refresh_status: newerComparisonStatus.refreshStatus, skip_reason: newerComparisonStatus.skipReason,
      refresh_failure_reason: newerComparisonStatus.refreshFailureReason,
    });
    if (refreshStatus !== state.refreshStatus || state.refreshError) {
      setState(previous => previous === state ? {
        ...previous, refreshStatus, refreshError: false, comparisonCheckedAt: newerComparisonStatus.checkedAt,
      } : previous);
    }
  }, [reportId, compare, focused, appActive, planLoading, state, key, newerComparisonStatus, comparisonTierChanged,
    comparisonMapChanged, load]);

  useEffect(() => {
    if ((!focused && reportId) || !appActive) setState(previous => (previous.row?.map_plan_scoped || previous.now?.map_plan_scoped)
      && ['plus', 'premium'].includes(previous.mapSubscriptionTier)
      ? { key: previous.key, loading: true, mapSubscriptionTier: previous.mapSubscriptionTier } : previous);
  }, [focused, appActive, reportId]);

  useEffect(() => {
    if (!focused || !appActive || planLoading || state.key !== key || state.loading
        || (reportId && !compare) || !pendingRefresh(state.refreshStatus)) return undefined;
    const seq = request.current;
    let disposed = false, timer;
    const active = () => !disposed && currentKey.current === key && request.current === seq;
    const schedule = () => { timer = setTimeout(poll, REFRESH_POLL_MS); };
    const poll = async () => {
      const startedAt = Date.now();
      try {
        const data = await apiGet(SELF_STRUCTURE_WIRE.routes.latestStatus, withWatashiMapRetainedRead({
          expectedUserId: owner, headers: { 'Cache-Control': 'no-store' }, timeoutMs: 15000 }));
        if (!active()) return;
        if (reportId && stateRef.current.comparisonCheckedAt > startedAt) {
          schedule();
          return;
        }
        if (data?.status !== 'ok' || typeof data.has_visible_content !== 'boolean'
            || (data.version_key != null && typeof data.version_key !== 'string')) throw new Error('analysis_refresh_status_invalid');
        const refreshStatus = readRefreshStatus(data);
        const { tier: serverTier } = checkedMapAccess(data);
        if (serverTier === 'free') {
          if (!reportId) snapshot.current = null;
          setState({ key, subscriptionRequired: true });
          return;
        }
        if (serverTier && serverTier !== stateRef.current.mapSubscriptionTier) {
          setState({ key, loading: true, mapSubscriptionTier: serverTier });
          await load(compareRef.current, false, true);
          return;
        }
        const displayed = reportId ? stateRef.current.now : stateRef.current.row;
        const version = displayed?.content_json?.watashiMap?.projection_of || null;
        if ((data.version_key || null) !== version || (!!displayed !== data.has_visible_content)
            || !!displayed?.retained_previous !== (data.skip_reason === 'analysis_previous_map_retained')) {
          await load(compareRef.current, false, true);
          return;
        }
        const emptyReason = displayed ? null : emptyAnalysisReason(data);
        if (stateRef.current.refreshStatus !== refreshStatus || stateRef.current.emptyReason !== emptyReason || stateRef.current.refreshError) {
          const previous = stateRef.current;
          if (previous.key !== key) return;
          const next = { ...previous, emptyReason, refreshStatus, refreshError: false,
            ...(reportId ? { comparisonCheckedAt: startedAt } : {}) };
          if (!reportId && !pendingRefresh(refreshStatus) && refreshStatus !== 'failed') {
            snapshot.current = { state: next, startedAt };
          }
          setState(next);
        }
        if (pendingRefresh(refreshStatus)) schedule();
      } catch (error) {
        if (!active()) return;
        if (isWatashiMapSubscriptionRequired(error)) {
          if (!reportId) snapshot.current = null;
          setState({ key, subscriptionRequired: true });
          return;
        }
        if (!temporarilyUnavailable(error)) {
          request.current += 1;
          setState(previous => ({ key, mapSubscriptionTier: previous.mapSubscriptionTier,
            error: 'マップを取得できませんでした。通信状況や現在の閲覧範囲を確認して、再取得してください。' }));
          return;
        }
        setState(previous => previous.key === key ? { ...previous, refreshError: true } : previous);
        schedule();
      }
    };
    schedule();
    return () => { disposed = true; clearTimeout(timer); };
  }, [focused, appActive, planLoading, state.key, state.loading, state.refreshStatus, key, owner, reportId, compare, load, snapshot]);

  useEffect(() => {
    if (state.key !== key || state.semanticRestorePending || !state.row || planLoading || !focused || !appActive
        || comparisonAccessChanged) return;
    if (reportId) {
      if (lastReportSeen.current !== key) {
        lastReportSeen.current = key;
        apiPost('/report-reads/mark', { report_id: state.row.id,
          report_table: 'analysis_observed_artifacts', report_scope: 'myprofile' },
        { expectedUserId: owner }).then(() => onReportSeen?.(state.row.id)).catch(() => {
          if (lastReportSeen.current === key) lastReportSeen.current = null;
        });
      }
      const currentVersion = compare ? currentComparison?.content_json?.watashiMap?.projection_of : null;
      if (currentVersion && lastComparisonSeen.current !== currentVersion && typeof seenCallback.current === 'function') {
        lastComparisonSeen.current = currentVersion;
        try { Promise.resolve(seenCallback.current(currentVersion)).catch(() => {}); } catch {}
      }
    } else if (typeof seenCallback.current === 'function') {
      const version = state.row.content_json.watashiMap.projection_of;
      const saved = snapshot.current;
      const sameSavedRow = saved?.state.key === key && saved.state.row?.id === state.row.id;
      if (state.recordRevision !== recordRevision || (sameSavedRow && saved.seen) ||
          (lastSeen.current?.key === key && lastSeen.current.version === version)) return;
      lastSeen.current = { key, version };
      if (sameSavedRow) saved.seen = true;
      try { Promise.resolve(seenCallback.current(version)).catch(() => {}); } catch {}
    }
  }, [state.key, state.semanticRestorePending, state.row, state.recordRevision, key, reportId, owner, planLoading,
    focused, appActive, snapshot, recordRevision, onReportSeen, compare, currentComparison, comparisonAccessChanged]);

  const coverage = (value, isSemantic = false) => value ? <View style={styles.notice}>
    <Text style={[styles.bodyText, { color: ink }]}>{isSemantic
      ? `対象の記録${value.source_count}件／根拠として結び付いた記録${value.mapped_count}件。`
      : `対象：感情入力の記録${value.source_count}件と、その本人補足。構造に反映できた記録：${value.mapped_count}件。`}</Text>
    {value.unparsed_count || value.excluded_count ? <Text style={[styles.bodyText, { color: ink }]}>
      {isSemantic
        ? `図に結び付けていない記録${value.unparsed_count}件／分析に使っていない記録${value.excluded_count}件。`
        : `未解析の範囲があります（全体または一部を読み取れていない記録${value.unparsed_count}件、通常分析の対象外${value.excluded_count}件）。`}
    </Text> : null}
    {value.stale_supplement_count ? <Text style={[styles.bodyText, { color: ink }]}>編集前の入力に結び付いた補足は、現在の入力の説明には使用していません（{value.stale_supplement_count}件）。</Text> : null}
  </View> : null;

  const viewerTier = (state.key === key && state.mapSubscriptionTier) || tier;
  const canUseIfRoute = PREMIUM_UI_ENABLED && viewerTier === 'premium';
  const showMapCorrection = SHOW_INTERPRETATION_CORRECTION && !reportId;
  const denyContinuationAccess = () => {
    if (currentKey.current !== key) return;
    if (!reportId) snapshot.current = null;
    setState({ key, subscriptionRequired: true });
  };
  const renderMap = row => row.content_json?.watashiMap?.wire_kind === 'watashi.map.v3'
      ? <SemanticWatashiMap key={`${key}:${mapScope(row)}`} contentJson={row.content_json}
          mapSubscriptionTier={row.map_plan_scoped ? row.map_subscription_tier : null} colors={colors} isDark={themeName === 'dark'}
          sectionFrame={ui.sectionFrame}
          continuation={row.map_has_overflow && focused ? {
            key: `${key}:${mapScope(row)}:${row.snapshot_month || ''}`,
            readPage: (offset, signal) => readWatashiMapContinuationPage(row, offset, owner, signal),
            onAccessDenied: denyContinuationAccess,
          } : null}
          onExploreIf={!reportId && !row.retained_previous && canUseIfRoute ? branchRef => {
            const map = row.content_json.watashiMap;
            if (currentKey.current !== key || mapScope(stateRef.current.row) !== mapScope(row)) return;
            const target = map.nodes.find(node => node.node_ref === branchRef) || map.edges.find(edge => edge.edge_ref === branchRef);
            if (target) setIfDialog({ key, scope: mapScope(row), visible: true, mode: 'create', baseMapRef: map.projection_of,
              branchPointId: branchRef, branchLabel: target.title || target.label });
          } : undefined}
          onCorrectMap={showMapCorrection && !row.retained_previous ? (kind, targetRef) => {
            const map = row.content_json.watashiMap;
            if (currentKey.current !== key || mapScope(stateRef.current.row) !== mapScope(row)) return;
            setCorrectionNotice(null);
            setMapCorrection({ key, scope: mapScope(row), visible: true, projection: map, kind, targetRef,
              mapSubscriptionTier: row.map_plan_scoped ? row.map_subscription_tier : null });
          } : undefined} />
      : <WatashiMapV2Renderer key={`${key}:${row.id}`} contentJson={row.content_json} colors={colors} isDark={themeName === 'dark'} />;

  const renderMapDetails = row => <View>
    <Text style={[styles.meta, { color: ink }]}>分析日時：{dateLabel(row.generated_at)}</Text>
    {row.captured_at ? <Text style={[styles.meta, { color: ink }]}>月次保存日時：{dateLabel(row.captured_at)}</Text> : null}
    {coverage(row.content_json?.map_context, row.content_json?.watashiMap?.wire_kind === 'watashi.map.v3')}
  </View>;

  const savedCurrent = !reportId && snapshot.current;
  const superseded = savedCurrent && savedCurrent.state === state &&
    !canReuseCurrentMap(savedCurrent, key, recordRevision, currentMapStatus);
  const visible = state.key === key && !planLoading && appActive && !superseded && !comparisonAccessChanged &&
    (Boolean(reportId) || !state.row || state.recordRevision === recordRevision);
  const showCurrentStatus = !reportId || compare;
  const displayedCurrent = reportId ? currentComparison : state.row;
  const refreshing = showCurrentStatus && pendingRefresh(state.refreshStatus);
  const capacityExceeded = showCurrentStatus && state.refreshStatus === HISTORY_CAPACITY_EXCEEDED;
  const noAnalysis = showCurrentStatus && !displayedCurrent && state.emptyReason && !state.loading && !refreshing && !capacityExceeded;
  const emptyCurrentAnalysis = noAnalysis && !reportId;
  const refreshFailed = showCurrentStatus && state.refreshStatus === 'failed';
  const retryUpdate = !reportId && (refreshFailed || (noAnalysis && state.emptyReason === NO_ACCEPTED_STRUCTURE));
  const canRetry = retryUpdate || refreshFailed || state.refreshError || state.error || state.comparisonFailed;
  const canExport = visible && focused && !state.loading && !state.semanticRestorePending
    && !state.subscriptionRequired && canExportWatashiMapPdf(viewerTier);
  const currentPdfSubtitle = displayedCurrent?.retained_previous ? '前回保存したマップ'
    : refreshing ? '更新前に保存したマップ' : reportId ? '現在のマップ' : '';
  pdfScope.current = canExport ? { key, compare, refreshing, row: state.row, comparison: compare ? currentComparison : null } : null;
  useEffect(() => {
    const pending = pdfRequest.current;
    if (!pending || pending.canShare()) return;
    // A native PDF conversion can finish after the same saved row becomes
    // visible again. Only a new press may hand off a file after leaving it.
    pending.revoked = true;
    if (pending.controller) {
      pdfRequest.current = null;
      pending.controller.abort();
      setExportingMap(null);
    }
  }, [canExport, key, compare, refreshing, state.row, currentComparison]);
  const exportPdf = async (initial, row, subtitle, save) => {
    let readingContinuation = row.map_has_overflow || row.map_continuation_unconfirmed;
    const controller = readingContinuation && typeof AbortController === 'function' ? new AbortController() : null;
    const isCurrentReport = !reportId || row === initial?.comparison;
    const canShare = () => {
      const current = pdfScope.current;
      return !pending.revoked && pdfRequest.current === pending && current?.key === initial?.key && current?.compare === initial?.compare
        && (!isCurrentReport || current?.refreshing === initial?.refreshing)
        && (current?.row === row || current?.comparison === row) && AppState.currentState === 'active';
    };
    const pending = { canShare, controller, revoked: false };
    if (!initial || pdfRequest.current) return;
    pdfRequest.current = pending;
    if (!canShare()) { pdfRequest.current = null; return; }
    setExportingMap(row);
    try {
      const pdfRow = row.map_continuation_unconfirmed ? await rereadMapForPdf(row, owner, controller?.signal) : row;
      if (!canShare()) return;
      const continuations = [];
      if (pdfRow.map_has_overflow) {
        const seen = new Set();
        let offset = 0;
        while (offset !== null) {
          const page = await readWatashiMapContinuationPage(pdfRow, offset, owner, controller?.signal);
          if (!canShare()) return;
          for (const item of page.items) {
            const relation = `${item.from_ref}:${item.to_ref}`;
            if (seen.has(relation)) throw new Error('analysis_map_continuation_invalid');
            seen.add(relation);
            continuations.push(item);
          }
          offset = page.nextOffset;
        }
      }
      pending.controller = null;
      readingContinuation = false;
      const html = buildWatashiMapPdfDocument(pdfRow, subtitle, continuations);
      if (!html) throw new Error('analysis_pdf_content_unavailable');
      const { saveAnalysisPdf, shareAnalysisPdf } = require('../../features/analysis/shareAnalysisPdf');
      const exportFile = save ? saveAnalysisPdf : shareAnalysisPdf;
      if (await exportFile({ html, fileName: 'Emlis-watashi-map', canShare }) && save && canShare()) {
        Alert.alert('PDFを保存しました', Platform.OS === 'android' ? 'ダウンロードから開けます。' : undefined);
      }
    } catch (error) {
      if (canShare()) {
        if (isWatashiMapSubscriptionRequired(error)) denyContinuationAccess();
        else Alert.alert(save ? 'PDFを保存できませんでした' : 'PDFを共有できませんでした',
          readingContinuation ? 'PDFに含める図の続きの関係を取得できませんでした。もう一度お試しください。'
            : error?.message === 'analysis_pdf_storage_permission' ? '端末のストレージへのアクセスを許可してください。' : 'もう一度お試しください。');
      }
    } finally {
      if (pdfRequest.current === pending) {
        pdfRequest.current = null;
        setExportingMap(null);
      }
    }
  };
  const openPdfActions = (row, subtitle) => {
    const initial = pdfScope.current;
    if (!initial || pdfRequest.current || (initial.row !== row && initial.comparison !== row)) return;
    Alert.alert('わたしマップのPDF', subtitle || undefined, [
      { text: 'キャンセル', style: 'cancel' },
      { text: 'PDFで共有', onPress: () => void exportPdf(initial, row, subtitle, false) },
      { text: 'PDFを保存', onPress: () => void exportPdf(initial, row, subtitle, true) },
    ]);
  };
  const renderPdfAction = (row, label, subtitle) => canExport && hasWatashiMapPdfContent(row)
    ? <CocolonButton variant="secondary" title={label} loading={exportingMap === row}
        disabled={!!exportingMap} onPress={() => openPdfActions(row, subtitle)} />
    : null;
  const Container = embedded ? View : SafeAreaView;
  const Body = embedded ? View : ScrollView;
  if (state.key === key && state.subscriptionRequired) {
    return <WatashiMapAccessNotice embedded={embedded} hideHeader={hideHeader}
      onBack={onBack} onOpenSubscription={onOpenSubscription} />;
  }
  return <Container {...(!embedded ? { edges: ['left', 'right'] } : {})}
    style={[embedded ? styles.embeddedRoot : styles.root, { backgroundColor: paper }]}>
    {!hideHeader ? <View style={styles.header}>
      <CocolonBackButton onPress={onBack} accessibilityLabel="わたしマップから戻る" />
      <Text style={[styles.title, { color: colors.TITLE_GOLD }]}>{reportId ? `${monthLabel(month)}のわたしマップ` : '今のわたしマップ'}</Text>
      <View style={{ width: 44 }} />
    </View> : null}
    {!reportId && !(visible && emptyCurrentAnalysis) ? renderLatestUpdateLabel?.(visible ? displayedCurrent?.generated_at : null) : null}
    <Body {...(embedded ? { style: [styles.body, styles.embeddedBody] } : { contentContainerStyle: styles.body, keyboardShouldPersistTaps: 'handled' })}>
      {visible && displayedCurrent?.retained_previous ? <Text style={[styles.meta, { color: ink }]}>前回の分析を表示しています。</Text> : null}
      {visible && state.row ? <>
        {compare ? <Text style={[styles.sectionTitle, { color: ink }]} accessibilityRole="header">当時：{monthLabel(month)}</Text> : null}
        {renderMap(state.row)}
        <ModerationActions ownerId={owner} targetType="watashi_map" targetId={state.row.id}
          reportLabel={compare ? '当時のマップを通報' : 'マップを通報'} />
        {renderPdfAction(state.row, compare ? '当時のマップのPDF' : 'わたしマップをPDF保存',
          reportId ? `${monthLabel(month)}に保存したマップ` : currentPdfSubtitle)}
        {compare && currentComparison ? <>
          <Text style={[styles.sectionTitle, { color: ink }]} accessibilityRole="header">現在</Text>
          {renderMap(currentComparison)}
          <ModerationActions ownerId={owner} targetType="watashi_map" targetId={currentComparison.id} reportLabel="現在のマップを通報" />
          {renderPdfAction(currentComparison, '現在のマップのPDF', currentPdfSubtitle)}
        </> : null}
        {reportId && !compare ? <Text style={[styles.meta, { color: ink }]}>{monthLabel(month)}に保存した当時のマップ</Text> : null}
        {reportId ? <CocolonButton variant="secondary" onPress={() => { setCompare(!compare); load(!compare); }}
          title={compare ? '当時のマップだけを見る' : '現在のマップと見比べる'} /> : null}
        {about ? <>
          {compare ? <Text style={[styles.sectionTitle, { color: ink }]} accessibilityRole="header">当時の分析について</Text> : null}
          {renderMapDetails(state.row)}
          {compare && currentComparison ? <>
            <Text style={[styles.sectionTitle, { color: ink }]} accessibilityRole="header">現在の分析について</Text>
            {renderMapDetails(currentComparison)}
          </> : null}
        </> : null}
      </> : null}
      {!visible || (state.loading && (!state.semanticRestorePending || compare)) ? <View style={{ gap: 12 }}>
        <ActivityIndicator color={colors.TITLE_GOLD} accessibilityLabel="保存したマップを取得しています" />
        <Text style={[styles.meta, { color: ink }]}>保存したマップを取得しています。</Text>
      </View> : null}
      {visible && refreshing ? <Text style={[styles.meta, { color: ink }]} accessibilityLiveRegion="polite">
        {reportId ? '現在の' : ''}わたしマップを更新中です。{displayedCurrent ? '保存したマップを先に表示しています。' : '更新が終わると表示されます。'}
      </Text> : null}
      {visible && capacityExceeded ? <Text style={[styles.bodyText, { color: ink }]} accessibilityLiveRegion="polite">
        {displayedCurrent ? '記録量が多いため、わたしマップを更新できませんでした。'
          : '記録量が多いため、わたしマップを作成できませんでした。'}
      </Text> : null}
      {visible && (refreshFailed || state.refreshError) ? <Text style={styles.error} accessibilityRole="alert">
        {retryUpdate ? '更新結果を取得できませんでした。更新を再試行できます。'
          : refreshing ? '更新状況を取得できませんでした。引き続き確認します。'
            : '更新結果を取得できませんでした。再取得で確認できます。'}
      </Text> : null}
      {visible && state.error ? <Text style={styles.error} accessibilityRole="alert">{state.error}</Text> : null}
      {showMapCorrection && correctionNotice?.key === key ? <Text style={[styles.bodyText, { color: ink }]} accessibilityLiveRegion="polite">
        {correctionNotice.text}
      </Text> : null}
      {visible && noAnalysis ? <Text style={[styles.bodyText, { color: ink }]}>
        {state.emptyReason === NO_ACCEPTED_STRUCTURE
          ? '表示できる分析結果をまとめられませんでした。'
          : '分析に必要な情報が足りていません。'}
      </Text> : null}
      {visible && state.empty && !state.loading && !refreshing && !emptyCurrentAnalysis && !capacityExceeded ? <><Text style={[styles.bodyText, { color: ink }]}>現在表示できるわたしマップはありません。</Text>{about ? coverage(state.coverage) : null}</> : null}
      {visible && compare && state.comparisonUnavailable && !refreshing && !noAnalysis && !capacityExceeded ? <Text style={[styles.bodyText, { color: ink }]} accessibilityRole={state.comparisonFailed ? 'alert' : undefined}>
        {state.comparisonFailed
          ? '現在のマップを取得できませんでした。当時のマップは保存されています。再取得で確認できます。'
          : '現在のマップはまだ表示できません。当時のマップは保存されています。'}
      </Text> : null}
      {visible && !emptyCurrentAnalysis && (state.row || state.empty) ? <CocolonButton variant="secondary" onPress={() => setAbout(!about)} title={about ? '分析について閉じる' : '分析について'} /> : null}
      {visible && !emptyCurrentAnalysis && about ? <Text style={[styles.meta, { color: ink }]}>{getWatashiMapHistoryRetentionLabel(viewerTier)}</Text> : null}
      {visible && !emptyCurrentAnalysis && about && onOpenGuide ? <CocolonButton variant="secondary" title="分析の使い方を見る" onPress={onOpenGuide} /> : null}
      {visible && !state.loading && !refreshing && canRetry ? <CocolonButton variant="secondary"
        onPress={() => load(compare, retryUpdate)}
        title={retryUpdate ? '更新を再試行' : '再取得'} /> : null}
      {!!owner && !planLoading && !reportId && canUseIfRoute ? <CocolonButton variant="secondary"
        testID="analysis-if-saved-open" title="保存した関心の方向" onPress={() => setIfDialog({ key, visible: true, mode: 'saved' })} /> : null}
    </Body>
    <AnalysisIfRouteDialog visible={!!ifDialog?.visible && ifDialog.key === key && !planLoading && focused && appActive
        && canUseIfRoute && (ifDialog.mode === 'saved' || ifDialog.scope === mapScope(state.row))}
      onClose={() => setIfDialog(previous => previous ? { ...previous, visible: false } : null)}
      ownerId={owner} tier={viewerTier} baseMapRef={ifDialog?.baseMapRef} branchPointId={ifDialog?.branchPointId}
      branchLabel={ifDialog?.branchLabel} mode={ifDialog?.mode} colors={colors} themeName={themeName} />
    {showMapCorrection ? <MapInterpretationCorrectionDialog
      visible={!!mapCorrection?.visible && mapCorrection.key === key && !planLoading && focused && appActive
        && mapCorrection.scope === mapScope(state.row)}
      onClose={() => setMapCorrection(previous => previous ? { ...previous, visible: false } : null)}
      onSaved={result => {
        if (currentKey.current !== key) return;
        setCorrectionNotice({ key, text: result.source_state === 'STALE'
          ? '訂正を保存しました。当時の読み取りへの説明として保持されています。'
          : result.refresh_status === 'failed'
            ? '訂正を保存しました。分析の更新結果を確認できませんでした。'
            : '訂正を保存しました。分析の更新が完了してから、読み直した結果を確認できます。' });
        load(compareRef.current, false, true);
      }}
      ownerId={owner} projection={mapCorrection?.projection} kind={mapCorrection?.kind} mapSubscriptionTier={mapCorrection?.mapSubscriptionTier}
      targetRef={mapCorrection?.targetRef} colors={colors} themeName={themeName} /> : null}
  </Container>;
}

function makeStyles(colors, ui) {
  return StyleSheet.create({
    root: { flex: 1 }, embeddedRoot: { alignSelf: 'stretch' },
    header: { padding: 20, gap: 8, flexDirection: 'row', alignItems: 'center' },
    title: { ...ui.typography.screenTitle, flex: 1, textAlign: 'center' },
    sectionTitle: { ...ui.typography.sectionTitle },
    body: { padding: 20, gap: 16, paddingBottom: 24, width: '100%', maxWidth: 680, alignSelf: 'center' },
    embeddedBody: { padding: 0, paddingBottom: 8 },
    meta: { ...ui.typography.meta }, bodyText: { ...ui.typography.body, color: colors.TEXT_ON_LIGHT },
    error: { ...ui.typography.description, color: colors.ERROR },
    notice: { padding: 16, gap: 8, borderWidth: 1, borderRadius: 16, borderColor: ui.sectionFrame?.borderColor ?? colors.CARD_BORDER, backgroundColor: colors.SURFACE_TONAL },
  });
}
