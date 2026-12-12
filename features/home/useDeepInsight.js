import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  getDeepInsight,
  getDeepInsightHistory,
  getDeepInsightQuestion,
  requestDeepInsightQuestion,
  saveDeepInsightAnswer,
  updateDeepInsightThemeNotification,
} from "../../lib/api/home/deepInsightApi";
import { getEmotionRecordRevision, subscribeEmotionRecordChanges } from "../../lib/emotionRecordChanges";

export function isUnanswered(question) {
  return Boolean(question && question.answered_at == null);
}

function readStamp(request) {
  const day = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return [day, getEmotionRecordRevision(request.ownerId), request.cache.foregroundRevision, request.ready.current].join(":");
}

function pastExpiry(snapshot, expiresAt) {
  const expiry = Date.parse(expiresAt);
  return Number.isFinite(expiry) && expiry <= Date.now() && snapshot?.readAt < expiry;
}

function themeUnlockDue(snapshot) {
  const next = snapshot?.data?.theme_next_available_at;
  return snapshot?.data && !snapshot.data.theme_available_today && snapshot.checkedThemeUnlock !== next
    && Date.parse(next) <= Date.now();
}

function paidPlanRequired(error) {
  return error?.status === 403 && error.body?.detail === "deep_insight_paid_plan_required";
}

function saveMayHaveCompleted(error) {
  return error?.name !== "AbortError" && error?.name !== "AccountChangedError"
    && (error?.status == null || error.status === 408 || error.status >= 500);
}

function answerAlreadySaved(error) {
  return error?.status === 409 && error.body?.detail === "deep_insight_answer_conflict";
}

function isSavedAnswer(saved, question) {
  return saved?.id === question.id && saved.lane === question.lane && saved.answered_at
    && typeof saved.answer_text === "string" && Boolean(saved.answer_text.trim());
}

function updateHistoryAnswer(history, saved, addMissing = true) {
  const answers = history || [];
  if (answers.some((item) => item.id === saved.id)) {
    return answers.map((item) => item.id === saved.id ? saved : item);
  }
  return addMissing ? [saved, ...answers] : answers;
}

function withSavedAnswer(previous, saved, addToHistory = true) {
  return {
    ...previous,
    notifiedQuestion: previous.notifiedQuestion?.id === saved.id ? saved : previous.notifiedQuestion,
    data: {
      ...previous.data,
      [saved.lane]: previous.data[saved.lane]?.id === saved.id ? saved : previous.data[saved.lane],
      history: updateHistoryAnswer(previous.data.history, saved, addToHistory),
    },
  };
}

const invalidateRead = (previous) => ({ ...previous, stamp: null });

function reusableSnapshot(cache, accessKey, notification, expiresAt) {
  const entry = cache.snapshot;
  return entry?.accessKey === accessKey && entry.notification === notification && !pastExpiry(entry, expiresAt)
    ? entry : null;
}

export default function useDeepInsight(ownerId, notification, { accessKey, returnCache, expiresAt, readyKey = null, onAnswerSaved, recordsAllowed = false }) {
  const fallbackCache = useRef({ snapshot: null, foregroundRevision: 0 });
  const ready = useRef(readyKey);
  const cache = returnCache ?? fallbackCache.current;
  const current = useRef(null);
  const answerSaved = useRef(onAnswerSaved);
  answerSaved.current = onAnswerSaved;
  const [view, setView] = useState(() => reusableSnapshot(cache, accessKey, notification, expiresAt));
  const [loadError, setLoadError] = useState(false);
  const [themeRefreshError, setThemeRefreshError] = useState(false);
  const [questionLoads, setQuestionLoads] = useState({});
  const [questionErrors, setQuestionErrors] = useState({});
  const [notificationSaving, setNotificationSaving] = useState(false);
  const [notificationError, setNotificationError] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [failedHistoryCursor, setFailedHistoryCursor] = useState(null);
  const isCurrent = useCallback((request) => current.current === request && !request.signal.aborted, []);

  const publish = useCallback((request, next) => {
    if (!isCurrent(request)) return;
    request.view = next;
    if (request.cache.writer === request) request.cache.snapshot = next;
    setView(next);
  }, [isCurrent]);

  const denyAccess = useCallback((request) => {
    if (!isCurrent(request)) return;
    request.autoIssueRecords = false;
    request.pendingAnswers.clear();
    request.writes += 1;
    publish(request, {
      accessDenied: true,
      accessKey: request.accessKey,
      notification: request.notification,
      readAt: Date.now(),
      stamp: readStamp(request),
    });
  }, [isCurrent, publish]);

  const changeData = useCallback((request, transform) => {
    if (!isCurrent(request) || !request.view?.data) return;
    request.writes += 1;
    publish(request, transform(request.view));
  }, [isCurrent, publish]);

  const confirmSavedAnswers = useCallback((request, questions) => {
    let confirmed = false;
    for (const question of questions) {
      const pending = request.pendingAnswers.get(question?.id);
      if (pending && isSavedAnswer(question, pending)) {
        request.pendingAnswers.delete(question.id);
        confirmed = true;
      }
    }
    if (confirmed) answerSaved.current?.(request.ownerId);
  }, []);

  const recheckRecordAnswer = useCallback(async (request, question) => {
    if (request.recordReads.has(question.id)) return;
    request.recordReads.add(question.id);
    try {
      const saved = await getDeepInsightQuestion(question.id, request.options);
      if (!isCurrent(request) || !isSavedAnswer(saved, question)) return;
      const latest = request.view;
      const stillOpen = (item) => item?.id === saved.id && isUnanswered(item);
      if (!stillOpen(latest?.data?.records) && !stillOpen(latest?.notifiedQuestion)) return;
      // An older notification can be outside all loaded history pages.
      changeData(request, previous => withSavedAnswer(previous, saved, previous.data.records?.id === saved.id));
      confirmSavedAnswers(request, [saved]);
    } catch (error) {
      if (paidPlanRequired(error)) denyAccess(request);
      // A transient read failure leaves the draft available until the next focus.
    } finally {
      request.recordReads.delete(question.id);
    }
  }, [changeData, confirmSavedAnswers, denyAccess, isCurrent]);

  const confirmThemeState = useCallback(async (request, error) => {
    if (!saveMayHaveCompleted(error) || !isCurrent(request) || request.view?.accessDenied) throw error;
    const confirmed = await getDeepInsight(request.options).catch((readError) => {
      throw paidPlanRequired(readError) ? readError : error;
    });
    if (!isCurrent(request) || request.view?.accessDenied) return;
    if (confirmed?.can_use_theme === false && confirmed.can_use_records === false) {
      denyAccess(request);
      return;
    }
    return confirmed;
  }, [denyAccess, isCurrent]);

  const issue = useCallback(async (request, lane, theme) => {
    if (lane === "records" && (!request?.recordsAllowed || request.view?.data?.can_use_records !== true)) return;
    if (!request || !isCurrent(request) || request.view?.accessDenied || request.lanes.has(lane)) return;
    request.lanes.add(lane);
    setQuestionLoads((prev) => ({ ...prev, [lane]: true }));
    setQuestionErrors((prev) => ({ ...prev, [lane]: false }));
    try {
      const result = await requestDeepInsightQuestion(lane, theme, request.options).catch(async (error) => {
        if (lane !== "theme") throw error;
        const confirmed = await confirmThemeState(request, error);
        if (!isCurrent(request) || request.view?.accessDenied) return;
        if (confirmed?.theme?.lane !== "theme" || confirmed.theme_available_today !== false) throw error;
        return { status: "existing", question: confirmed.theme, theme_next_available_at: confirmed.theme_next_available_at };
      });
      if (!isCurrent(request) || request.view?.accessDenied) return;
      const { question: issued, status, theme_next_available_at: nextThemeAt } = result;
      // An answer can be confirmed while the original issue response is still in flight.
      const currentQuestion = request.view?.data?.[lane];
      const question = issued && isSavedAnswer(currentQuestion, issued) ? currentQuestion : issued;
      if (status === "no_question" && lane === "theme") {
        setQuestionErrors((prev) => ({ ...prev, theme: true }));
      }
      changeData(request, (previous) => ({
        ...previous,
        data: {
          ...previous.data,
          [lane]: question ?? previous.data[lane],
          [lane === "records" ? "record_available_today" : "theme_available_today"]:
            status === "no_question" && lane === "theme" && !nextThemeAt,
          ...(lane === "theme" && nextThemeAt !== undefined ? { theme_next_available_at: nextThemeAt } : {}),
          ...(question?.answered_at ? { history: updateHistoryAnswer(previous.data.history, question) } : {}),
        },
      }));
    } catch (error) {
      if (paidPlanRequired(error)) denyAccess(request);
      else if (isCurrent(request) && error?.name !== "AccountChangedError") {
        setQuestionErrors((prev) => ({ ...prev, [lane]: true }));
        if (lane === "records" || saveMayHaveCompleted(error)) changeData(request, invalidateRead);
      }
    } finally {
      request.lanes.delete(lane);
      if (isCurrent(request)) setQuestionLoads((prev) => ({ ...prev, [lane]: false }));
    }
  }, [changeData, confirmThemeState, denyAccess, isCurrent]);

  const issueIfAvailable = useCallback((request) => {
    if (!request.focused || !request.autoIssueRecords || request.notifiedQuestionId) return;
    request.autoIssueRecords = false;
    void issue(request, "records");
  }, [issue]);

  const load = useCallback(async function read(request, themeOnly = false) {
    if (!request || !isCurrent(request)) return;
    if (request.loading) {
      if (!themeOnly && request.readStamp !== readStamp(request)) request.followup = true;
      if (themeOnly && themeUnlockDue(request.view)) request.followupTheme = true;
      return;
    }
    request.loading = true;
    request.readStamp = readStamp(request);
    const requestedAt = Date.now();
    const writes = request.writes;
    if (!themeOnly) setLoadError(false);
    setThemeRefreshError(false);
    try {
      const result = await getDeepInsight(request.options);
      if (!isCurrent(request)) return;
      if (result?.can_use_theme === false && result.can_use_records === false) {
        denyAccess(request);
        return;
      }
      let notifiedQuestion = null;
      let notificationReadFailed = false;
      const canReadRecords = request.recordsAllowed && result.can_use_records === true;
      const questionId = canReadRecords ? request.notifiedQuestionId : null;
      if (!themeOnly && questionId) {
        const matches = (question) => question?.id === questionId && question.lane === "records";
        try {
          const question = [result.records, ...(result.history || [])].find(matches)
            ?? await getDeepInsightQuestion(questionId, request.options);
          if (!isCurrent(request)) return;
          notifiedQuestion = matches(question) ? question : null;
          notificationReadFailed = !notifiedQuestion;
        } catch (error) {
          if (!isCurrent(request) || error?.name === "AccountChangedError") return;
          if (paidPlanRequired(error)) {
            denyAccess(request);
            return;
          }
          notificationReadFailed = true;
        }
      }
      const historyFirstCursor = result.history_next_cursor;
      const freshHistory = result.history || [];
      const freshIds = new Set(freshHistory.map(question => question.id));
      const cached = request.view;
      const recoveredOlderAnswers = new Map();
      if (historyFirstCursor && cached?.historyFirstCursor === historyFirstCursor
          && cached.continuedHistoryIds && request.pendingAnswers.size) {
        // A locally submitted answer may be older than the first history page.
        const pending = cached.data.history.filter(question => isUnanswered(question) && !freshIds.has(question.id)
          && cached.continuedHistoryIds.has(question.id) && request.pendingAnswers.has(question.id));
        await Promise.all(pending.map(async (question) => {
          try {
            const confirmed = await getDeepInsightQuestion(question.id, request.options);
            if (isSavedAnswer(confirmed, question)) recoveredOlderAnswers.set(question.id, confirmed);
          } catch (error) {
            if (paidPlanRequired(error) || error?.name === "AccountChangedError") throw error;
          }
        }));
        if (!isCurrent(request) || request.view?.accessDenied) return;
      }
      // A concurrent successful mutation is newer than this read, so refresh
      // from the server again without replacing the saved local result.
      if (writes !== request.writes) {
        request.followup = true;
        return;
      }
      if (typeof request.unconfirmedThemeNotification === "boolean"
          && request.unconfirmedThemeNotification === result.theme_notification_enabled) {
        request.unconfirmedThemeNotification = undefined;
        setNotificationError(false);
      }
      const previous = request.view;
      let history = freshHistory;
      let historyNextCursor = historyFirstCursor;
      let continuedHistoryIds;
      // The cursor fixes the history position. An older unanswered question may
      // have been answered on another device while that position stayed the same.
      if (historyFirstCursor && previous?.historyFirstCursor === historyFirstCursor && previous.continuedHistoryIds) {
        const older = previous.data.history.filter(question =>
          previous.continuedHistoryIds.has(question.id) && !freshIds.has(question.id))
          .map(question => recoveredOlderAnswers.get(question.id) ?? question);
        if (!older.some(isUnanswered)) {
          history = [...history, ...older];
          historyNextCursor = previous.data.history_next_cursor;
          continuedHistoryIds = new Set(older.map(question => question.id));
        }
      }
      if (request.pendingAnswers.size) {
        confirmSavedAnswers(request, [result.theme, result.records, notifiedQuestion, ...history, ...recoveredOlderAnswers.values()]);
      }
      if (themeOnly && previous?.data) {
        const refreshedNotification = history.find((question) =>
          question.lane === "records" && question.id === previous.notifiedQuestion?.id);
        publish(request, {
          ...previous,
          checkedThemeUnlock: previous.data.theme_next_available_at,
          historyFirstCursor,
          continuedHistoryIds,
          notifiedQuestion: canReadRecords ? refreshedNotification ?? previous.notifiedQuestion : null,
          data: {
            ...previous.data,
            can_use_records: canReadRecords,
            records: canReadRecords ? previous.data.records : null,
            can_use_theme: result.can_use_theme,
            theme: result.theme,
            theme_available_today: result.theme_available_today,
            theme_next_available_at: result.theme_next_available_at,
            theme_notification_enabled: result.theme_notification_enabled,
            history,
            history_next_cursor: historyNextCursor,
          },
        });
        return;
      }
      publish(request, {
        accessKey: request.accessKey,
        notification: request.notification,
        stamp: request.readStamp,
        readAt: requestedAt,
        checkedThemeUnlock: previous && Date.parse(result.theme_next_available_at) <= requestedAt
          ? result.theme_next_available_at : null,
        historyFirstCursor,
        continuedHistoryIds,
        data: continuedHistoryIds ? { ...result, history, history_next_cursor: historyNextCursor } : result,
        notifiedQuestion,
        notificationReadFailed,
      });
      request.autoIssueRecords = canReadRecords && !questionId
        && result.record_available_today && !isUnanswered(result.records);
      issueIfAvailable(request);
    } catch (error) {
      if (paidPlanRequired(error)) denyAccess(request);
      else if (isCurrent(request) && error?.name !== "AccountChangedError") {
        if (themeOnly) setThemeRefreshError(true);
        else if (!request.view) setLoadError(true);
      }
    } finally {
      request.loading = false;
      const checkTheme = request.followupTheme && themeUnlockDue(request.view);
      request.followupTheme = false;
      if (isCurrent(request) && request.followup) {
        request.followup = false;
        if (request.focused) void read(request);
        else if (request.view) publish(request, { ...request.view, stamp: null });
      } else if (isCurrent(request) && request.focused && checkTheme) {
        void read(request, true);
      }
    }
  }, [confirmSavedAnswers, denyAccess, isCurrent, issueIfAvailable, publish]);

  useEffect(() => {
    const controller = new AbortController();
    const initial = reusableSnapshot(cache, accessKey, notification, expiresAt);
    if (cache.answerScope?.accessKey !== accessKey) {
      cache.answerScope = { accessKey, pending: new Map() };
    }
    const request = {
      options: { expectedUserId: ownerId, signal: controller.signal },
      signal: controller.signal,
      accessKey,
      cache,
      ownerId,
      notification,
      ready,
      recordsAllowed,
      notifiedQuestionId: recordsAllowed && notification?.lane === "records" ? notification.questionId : null,
      view: initial,
      lanes: new Set(),
      answers: new Set(),
      recordReads: new Set(),
      pendingAnswers: cache.answerScope.pending,
      writes: 0,
    };
    current.current = request;
    setView(initial);
    setLoadError(false);
    setThemeRefreshError(false);
    setQuestionLoads({});
    setQuestionErrors({});
    setNotificationSaving(false);
    setNotificationError(false);
    setHistoryLoading(false);
    setFailedHistoryCursor(null);
    return () => {
      controller.abort();
      if (cache.writer === request) {
        // A write in flight can have reached the server even after abort.
        if (request.lanes.size || request.answers.size || request.savingNotification || request.autoIssueRecords) {
          if (cache.snapshot) cache.snapshot = { ...cache.snapshot, stamp: null };
        }
        cache.writer = null;
      }
    };
  }, [accessKey, cache, expiresAt, notification, ownerId, recordsAllowed]);

  useEffect(() => {
    ready.current = readyKey;
    const request = current.current;
    if (request?.focused && isCurrent(request) && request.view?.stamp !== readStamp(request)) {
      void load(request);
    }
  }, [isCurrent, load, readyKey]);

  useFocusEffect(useCallback(() => {
    const request = current.current;
    if (!request || !isCurrent(request)) return undefined;
    request.focused = true;
    cache.writer = request;
    const refresh = (onFocus = false) => {
      if (!request.focused || !isCurrent(request)) return;
      if (pastExpiry(request.view, expiresAt)) publish(request, null);
      // An open theme in the current slot or history may have been answered on another device.
      const data = request.view?.data;
      const hasOpenTheme = onFocus && (isUnanswered(data?.theme)
        || data?.history?.some((question) => question.lane === "theme" && isUnanswered(question)));
      const openRecords = onFocus === true && request.recordsAllowed && data?.can_use_records === true
        ? [data?.records, request.view?.notifiedQuestion].filter(isUnanswered) : [];
      if (request.view?.stamp !== readStamp(request) || hasOpenTheme) void load(request);
      else if (themeUnlockDue(request.view)) void load(request, openRecords.length === 0);
      else {
        for (const question of openRecords) void recheckRecordAnswer(request, question);
        issueIfAvailable(request);
      }
    };
    const unsubscribe = subscribeEmotionRecordChanges(refresh);
    let previousState = AppState.currentState;
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active" && previousState !== "active") {
        if (!returnCache) cache.foregroundRevision += 1;
        // Let the navigator's foreground counter advance before reading it.
        void Promise.resolve().then(refresh);
      }
      previousState = state;
    });
    refresh(true);
    return () => {
      request.focused = false;
      unsubscribe();
      appState.remove();
    };
  }, [accessKey, cache, expiresAt, isCurrent, issueIfAvailable, load, notification, publish, recheckRecordAnswer, returnCache]));

  const savedView = view?.notification === notification ? view : null;
  const data = savedView?.data;
  const nextThemeAt = data?.theme_next_available_at;
  const themeAvailable = data?.theme_available_today;
  useEffect(() => {
    const request = current.current;
    const unlockAt = Date.parse(nextThemeAt);
    if (themeAvailable || !Number.isFinite(unlockAt) || !request || !isCurrent(request)
        || savedView.checkedThemeUnlock === nextThemeAt) return undefined;
    const timer = setTimeout(() => {
      if (request.focused) void load(request, true);
    }, Math.max(0, unlockAt - Date.now() + 1000));
    return () => clearTimeout(timer);
  }, [accessKey, isCurrent, load, nextThemeAt, notification, savedView?.checkedThemeUnlock, themeAvailable]);

  useEffect(() => {
    const request = current.current;
    const expiry = Date.parse(expiresAt);
    if (!request || !savedView || !Number.isFinite(expiry) || savedView.readAt >= expiry
        || expiry - Date.now() > 2_147_483_647) return undefined;
    const timer = setTimeout(() => {
      if (!isCurrent(request) || !pastExpiry(request.view, expiresAt)) return;
      publish(request, null);
      if (request.focused) void load(request);
    }, Math.max(0, expiry - Date.now()));
    return () => clearTimeout(timer);
  }, [expiresAt, isCurrent, load, publish, savedView?.readAt]);

  const answer = useCallback(async (question, text) => {
    const request = current.current;
    if (question.lane === "records" && (!request?.recordsAllowed || request.view?.data?.can_use_records !== true)) return;
    if (!request || !isCurrent(request) || request.view?.accessDenied || request.answers.has(question.id)) return;
    request.answers.add(question.id);
    request.pendingAnswers.set(question.id, { id: question.id, lane: question.lane });
    try {
      const saved = await saveDeepInsightAnswer(question.id, text, request.options).then(
        ({ question: result }) => {
          if (!isSavedAnswer(result, question) || result.answer_text !== text) {
            throw new Error("Invalid saved DeepInsight answer");
          }
          return result;
        },
        async (error) => {
          if ((!answerAlreadySaved(error) && !saveMayHaveCompleted(error))
              || !isCurrent(request) || request.view?.accessDenied) throw error;
          // The saved answer settles the form even if this submission failed.
          const confirmed = await getDeepInsightQuestion(question.id, request.options).catch((readError) => {
            throw paidPlanRequired(readError) ? readError : error;
          });
          if (!isSavedAnswer(confirmed, question)) throw error;
          return confirmed;
        },
      );
      if (!isCurrent(request) || request.view?.accessDenied) return;
      changeData(request, previous => withSavedAnswer(previous, saved));
      confirmSavedAnswers(request, [saved]);
      return saved;
    } catch (error) {
      if (paidPlanRequired(error)) {
        denyAccess(request);
        return;
      }
      // If confirmation could not finish, preserve the draft and recheck on the next focus.
      if (answerAlreadySaved(error) || saveMayHaveCompleted(error)) changeData(request, invalidateRead);
      else if (isCurrent(request) && error?.name !== "AbortError") request.pendingAnswers.delete(question.id);
      throw error;
    } finally {
      request.answers.delete(question.id);
    }
  }, [changeData, confirmSavedAnswers, denyAccess, isCurrent]);

  const setThemeNotification = useCallback(async (enabled) => {
    const request = current.current;
    if (!request || !isCurrent(request) || request.view?.accessDenied || request.savingNotification) return;
    request.savingNotification = true;
    request.unconfirmedThemeNotification = undefined;
    setNotificationSaving(true);
    setNotificationError(false);
    try {
      const result = await updateDeepInsightThemeNotification(enabled, request.options).catch(async (error) => {
        const confirmed = await confirmThemeState(request, error);
        if (!isCurrent(request) || request.view?.accessDenied) return;
        if (confirmed?.theme_notification_enabled !== enabled) throw error;
        return { enabled };
      });
      if (!isCurrent(request) || request.view?.accessDenied) return;
      const saved = result?.enabled;
      if (typeof saved !== "boolean") throw new Error("Invalid theme notification preference");
      changeData(request, (previous) => ({
        ...previous, data: { ...previous.data, theme_notification_enabled: saved },
      }));
    } catch (error) {
      if (paidPlanRequired(error)) denyAccess(request);
      else if (isCurrent(request) && error?.name !== "AccountChangedError") {
        if (saveMayHaveCompleted(error)) {
          if (request.view?.data?.theme_notification_enabled === enabled) return;
          request.unconfirmedThemeNotification = enabled;
          changeData(request, invalidateRead);
        }
        setNotificationError(true);
      }
    } finally {
      request.savingNotification = false;
      if (isCurrent(request)) setNotificationSaving(false);
    }
  }, [changeData, confirmThemeState, denyAccess, isCurrent]);

  const loadMoreHistory = useCallback(async () => {
    const request = current.current;
    const cursor = request?.view?.data?.history_next_cursor;
    if (!request || !isCurrent(request) || request.historyLoading || typeof cursor !== "string" || !cursor) return;
    request.historyLoading = true;
    setHistoryLoading(true);
    setFailedHistoryCursor(null);
    try {
      const { items, next_cursor: nextCursor } = await getDeepInsightHistory(cursor, request.options);
      const latest = request.view;
      if (!isCurrent(request) || latest?.data?.history_next_cursor !== cursor) return;
      if (!Array.isArray(items) || (nextCursor !== null && (!nextCursor || typeof nextCursor !== "string" || nextCursor === cursor))) {
        throw new Error("Invalid DeepInsight history page");
      }
      const history = [...(latest.data.history || [])];
      const seen = new Set(history.map((question) => question.id));
      const continuedHistoryIds = new Set(latest.continuedHistoryIds);
      for (const item of items) {
        if (!item?.id || seen.has(item.id)) continue;
        history.push(item);
        seen.add(item.id);
        continuedHistoryIds.add(item.id);
      }
      publish(request, { ...latest, continuedHistoryIds, data: { ...latest.data, history, history_next_cursor: nextCursor } });
      if (request.pendingAnswers.size) confirmSavedAnswers(request, items);
    } catch (error) {
      if (paidPlanRequired(error)) denyAccess(request);
      else if (isCurrent(request) && request.view?.data?.history_next_cursor === cursor
        && error?.name !== "AbortError" && error?.name !== "AccountChangedError") setFailedHistoryCursor(cursor);
    } finally {
      request.historyLoading = false;
      if (isCurrent(request)) setHistoryLoading(false);
    }
  }, [confirmSavedAnswers, denyAccess, isCurrent, publish]);

  return {
    data,
    accessDenied: savedView?.accessDenied === true,
    loadError,
    notifiedQuestion: savedView?.notifiedQuestion,
    notificationReadFailed: savedView?.notificationReadFailed,
    themeRefreshError,
    themeRecheckAvailable: Boolean(nextThemeAt && !themeAvailable && savedView?.checkedThemeUnlock === nextThemeAt),
    questionLoads,
    questionErrors,
    notificationSaving,
    notificationError,
    setThemeNotification,
    historyLoading,
    historyError: failedHistoryCursor !== null && failedHistoryCursor === data?.history_next_cursor,
    loadMoreHistory,
    reload: () => load(current.current),
    refreshTheme: () => load(current.current, true),
    issueRecords: () => data?.can_use_records === true && issue(current.current, "records"),
    issueTheme: (theme) => issue(current.current, "theme", theme),
    answer,
  };
}
