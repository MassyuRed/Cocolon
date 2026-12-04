import { useEffect, useMemo, useRef, useState } from "react";
import { emlisThreadApi } from "../../lib/api/emlisThreadApi";
import { hasUserText } from "../../lib/userText";

import { useAppRuntime } from "../../AppRuntimeContext";

const empty = () => ({ visible: false, dto: null, draft: "", busy: false, error: "", uncertain: false, reconciled: false, rejected: false });
let keySequence = 0;
function operationKey() {
  keySequence += 1;
  return `q2-${Date.now().toString(36)}-${keySequence}-${Math.random().toString(36).slice(2)}`;
}

// Drafts and in-flight payloads exist only in component memory. Each response is
// bound to the requesting account, subscription tier and open window.
export function useEmlisThread({ userId, subscriptionTier, enabled: explicitEnabled, api = emlisThreadApi }) {
  const { isFeatureEnabled } = useAppRuntime();
  const enabled = explicitEnabled ?? isFeatureEnabled("emlis_threads_enabled", false);
  const [state, setState] = useState(empty);
  const scope = useMemo(() => ({ userId, subscriptionTier, enabled }), [userId, subscriptionTier, enabled]);
  const currentScope = useRef(scope);
  currentScope.current = scope;
  const context = useRef({ scope, epoch: 0, inputId: null, busy: false, pending: null, controller: null });

  const isCurrentReader = () => context.current.scope === scope && currentScope.current === scope;

  function reset() {
    if (currentScope.current !== scope) return;
    const c = context.current;
    c.controller?.abort();
    context.current = { scope, epoch: c.epoch + 1, inputId: null, busy: false, pending: null, controller: null };
    setState(empty());
  }
  useEffect(() => {
    reset();
    return () => { context.current.epoch += 1; context.current.controller?.abort(); };
  }, [scope]);

  async function perform(method, body) {
    const c = context.current;
    if (!enabled || !userId || !isCurrentReader() || c.busy || !c.inputId) return false;
    c.busy = true;
    c.controller = new AbortController();
    const epoch = c.epoch;
    const active = () => context.current === c && c.epoch === epoch && currentScope.current === scope;
    setState(s => ({ ...s, busy: true, error: "" }));
    try {
      const dto = method === "get"
        ? await api.get(c.inputId, c.controller.signal, userId)
        : await api[method](body.threadId, body.payload, c.controller.signal, userId);
      if (!active()) return false;
      // A GET that still sees an unanswered question cannot prove that a timed
      // out admission rolled back. Keep the original payload/key for a replay.
      const answerAccepted = c.pending?.method === "answer" && (dto.timeline || []).some(
        event => event.kind === "ANSWER" && event.question_id === c.pending.payload.question_id && event.text === c.pending.payload.answer_text);
      const correctionAccepted = c.pending?.method === "correction" && (dto.timeline || []).some(
        event => event.kind === "CORRECTION" && event.target_event_id === c.pending.payload.target_event_id
          && (event.target_text === c.pending.payload.target_text || event.target_text === "")
          && event.text === c.pending.payload.explanation
          && event.operation_key === c.pending.payload.idempotency_key);
      if (method !== "get" || answerAccepted || correctionAccepted) c.pending = null;
      setState(s => ({ ...s, dto, draft: method === "answer" || answerAccepted || (!c.pending && dto.pending_question?.question_id !== s.dto?.pending_question?.question_id) ? "" : s.draft,
        uncertain: Boolean(c.pending), reconciled: method === "get", rejected: false, busy: false, error: "" }));
      return dto;
    } catch (error) {
      if (!active()) return false;
      if (error?.name === "AccountChangedError" || error?.status === 401 || error?.status === 404 || (method === "get" && error?.status === 409)) {
        c.pending = null;
        setState(s => ({ ...s, dto: null, draft: "", uncertain: false, busy: false,
          error: "この返事は現在参照できません。" }));
      } else if (method !== "get" && [409, 422].includes(error?.status)) {
        // A definite rejection admits no operation. After GET, the user may
        // submit with the current revision and a new key. Unknown ACKs retain
        // their original key below.
        c.pending = null;
        setState(s => ({ ...s, busy: false, uncertain: false, rejected: true, reconciled: false,
          error: "送信は受け付けられませんでした。閉じて、履歴から応答を開き直してください。" }));
      } else {
        setState(s => ({ ...s, busy: false, uncertain: Boolean(c.pending), reconciled: false,
          error: error?.status === 409 ? "保存状態が更新されています。閉じて、履歴から応答を開き直してください。"
            : "通信結果を確認できませんでした。閉じて、履歴から応答を開き直してください。" }));
      }
      return false;
    } finally { if (active()) c.busy = false; }
  }

  async function open(inputId, { showNotCreated = false, waitForInitial = false } = {}) {
    if (!enabled || !userId || !inputId || currentScope.current !== scope) return false;
    reset();
    context.current.inputId = String(inputId);
    setState({ ...empty(), visible: true, waitForInitial });
    const result = await perform("get");
    if (context.current.inputId !== String(inputId) || currentScope.current !== scope) return false;
    if (result?.state === "NOT_CREATED" && !showNotCreated) {
      reset();
      return false;
    }
    // An unknown GET result keeps the reader/error visible for reconciliation.
    return true;
  }
  async function sendAnswer() {
    const c = context.current;
    if (!isCurrentReader()) return false;
    const dto = state.dto;
    if (dto?.can_write === false || state.rejected || (c.pending && !state.reconciled)) return;
    if (!dto?.pending_question || !hasUserText(state.draft) || [...state.draft].length > 2000 || c.busy) return;
    if (!c.pending) c.pending = { method: "answer", threadId: dto.thread_id, payload: {
      expected_revision: dto.revision, question_id: dto.pending_question.question_id,
      idempotency_key: operationKey(), answer_text: state.draft, authored_at: new Date().toISOString(),
    } };
    if (c.pending.method !== "answer") return;
    await perform("answer", c.pending);
  }
  async function action(actionName) {
    const c = context.current;
    if (!isCurrentReader()) return false;
    const dto = state.dto;
    if (!dto || dto.can_write === false || state.rejected || c.busy || c.pending) return;
    const available = actionName === "retry_response" ? dto.can_retry
      : actionName === "continue" ? dto.can_continue
        : actionName === "stop" && dto.state === "AWAITING_CONTINUE" ? true : Boolean(dto.pending_question);
    if (!available) return;
    c.pending = { method: "action", threadId: dto.thread_id, payload: {
      action: actionName, expected_revision: dto.revision, idempotency_key: operationKey(),
      ...(actionName === "retry_response" ? { operation_id: dto.operation_id } : dto.pending_question ? { question_id: dto.pending_question.question_id } : {}),
    } };
    await perform("action", c.pending);
  }
  async function updateFrame(frame, status, correctionText) {
    const c = context.current;
    if (!isCurrentReader()) return false;
    if (!state.dto || state.dto.can_write === false || state.rejected || c.busy || c.pending) return false;
    c.pending = { method: "frame", threadId: state.dto.thread_id, payload: {
      expected_revision: state.dto.revision, idempotency_key: operationKey(),
      frame_ref: frame.frame_ref, status, correction_text: status === "REVISED" ? correctionText : null,
    } };
    return perform("frame", c.pending);
  }
  async function correctInterpretation(target, targetText, explanation, revision) {
    const c = context.current;
    const dto = state.dto;
    if (!isCurrentReader() || !dto?.can_correct
        || dto.can_write === false || state.rejected || c.busy || c.pending
        || dto.revision !== revision || (dto.current_observation || dto.correction_target)?.event_id !== target?.event_id
        || !targetText.trim() || !explanation.trim()
        || [...targetText].length > 2000 || [...explanation].length > 2000) return false;
    c.pending = { method: "correction", threadId: dto.thread_id, payload: {
      expected_revision: revision, idempotency_key: operationKey(), target_event_id: target.event_id,
      target_text: targetText, explanation,
    } };
    return perform("correction", c.pending);
  }
  const safeState = context.current.scope === scope && enabled ? state : empty();
  const pending = context.current.pending;
  const awaitingReplySubmission = safeState.busy && (pending?.method === "answer" ||
    (pending?.method === "action" && ["skip", "retry_response"].includes(pending.payload.action)));
  return { ...safeState, enabled, open, close: reset, reset, refresh: () => perform("get"), sendAnswer, action, updateFrame, correctInterpretation,
    awaitingReplySubmission,
    pendingAction: Boolean(pending && pending.method !== "answer"),
    replayPending: () => {
      const pending = context.current.pending;
      if (isCurrentReader() && pending && state.reconciled && state.dto?.can_write !== false) return perform(pending.method, pending);
    },
    setDraft: draft => { if (isCurrentReader() && !context.current.pending && !context.current.busy) setState(s => ({ ...s, draft })); },
  };
}
