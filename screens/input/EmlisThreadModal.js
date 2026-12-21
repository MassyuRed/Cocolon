import { MODAL_ORIENTATIONS } from "../../ui/uiTokens";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, AppState, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import CocolonButton from "../../components/CocolonButton";
import { SafeAreaView } from "react-native-safe-area-context";

export function threadStatus(dto) {
  if (dto?.state === "NOT_CREATED") return dto.can_write === false ? "この記録への返事はまだ用意されていません。現在は返事の更新を一時停止しています。" : "この記録への返事はまだ用意されていません。";
  if (!dto || dto.state === "NOT_CREATED") return "この記録への返事はまだ用意されていません。";
  if (dto.body_state === "CONTEXT_CHANGED") {
    if (archivedPieceSource(dto)) return "現在のプランでは、以前の返事は表示できません。";
    return dto.timeline?.some(event => event.kind === "OBSERVATION")
      ? "参照できる記録や解釈が変わっています。以前の返事は履歴として表示しています。"
      : "参照できる記録や解釈が変わったため、以前の返事は表示できません。";
  }
  if (dto.failure_code === "save_result_unknown") return "処理の完了を確認できません。「応答を確認する」から保存状態を確認できます。";
  if (dto.can_write === false && (!dto.current_observation || dto.pending_question || dto.can_continue)) return "応答の更新を一時停止しています。保存済みの本文と回答は確認できます。";
  if (dto.failure_code === "safe_state_answer_owner_required") return "この内容への専用の返事はまだ用意できていません。記録は保存されています。";
  if (dto.failure_code === "separate_safety_owner_required") return "この内容は通常の返事とは別の対応が必要です。";
  if (dto.correction_assessment === "NEEDS_DETAIL") return "違うと感じた内容を保存しました。どう違ったのか、ご自身の考えや実際の状況をもう少し教えてください。";
  if (dto.body_state === "CORRECTION_UNREFLECTED") return "説明は保存されています。読み直した返事はまだ用意できていません。";
  if (dto.body_state === "MEANING_UPDATED_BODY_UNAVAILABLE") return "回答と意味の訂正は保存されています。更新後の本文はまだ用意できていません。";
  if (dto.state === "INITIALIZING") return "記録をもとにEmlisの返事を準備しています。";
  if (dto.state === "REFINING") return dto.answer_saved ? "回答は保存済みです。Emlisの返事を準備しています。" : "Emlisの返事を準備しています。";
  if (dto.pending_question || dto.state === "AWAITING_CONTINUE") return "";
  if (dto.body_state === "ANSWER_UNREFLECTED") return "回答は保存されています。返事にはまだ反映できていない部分があります。";
  if (dto.body_state === "PARTIALLY_REFINED") return "回答の確認できた部分を反映しました。まだ読み取れていない部分も残っています。";
  if (dto.body_state === "UNCHANGED") return "回答は保存済みです。返事を変える新しい材料はなかったため、本文はそのままです。";
  if (dto.state === "RESPONSE_FAILED") return "Emlisの返事を用意できませんでした。記録は保存されています。";
  if (dto.correction_saved && dto.current_observation) return "いただいた説明をもとに読み直した応答です。説明がない部分まで、理由や意図を決めたものではありません。";
  return "";
}
function dateLabel(value) {
  if (!value) return "";
  const normalized = /(?:Z|[+-]\d\d:\d\d)$/i.test(value) ? value : `${value}Z`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString("ja-JP");
}

const savedIdentity = value => typeof value === "string"
  && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value)
  && value !== "00000000-0000-0000-0000-000000000000";

// This is a visible choice, not proof of the private ADD checkpoint. The source
// request must still revalidate this exact saved answer on the server.
export function selectedPieceSupplementalAnswer(dto) {
  if (dto?.correction_saved === true) {
    if (!selectedPieceCorrection(dto) || dto.issued_count < 1) return null;
    const answers = dto.timeline.filter(event => event.kind === 'ANSWER');
    return answers[answers.length - 1];
  }
  if (dto?.correction_saved || !savedIdentity(dto?.original?.id) || dto.state !== "COMPLETED" || dto.body_state !== "REFINED"
      || dto.answer_saved !== true || dto.answer_assessment !== "RESOLVED" || dto.meaning_updated !== true
      || !savedIdentity(dto.current_observation?.event_id) || !Number.isInteger(dto.issued_count)
      || dto.issued_count < 1 || dto.issued_count > 3 || dto.pending_question || dto.can_continue
      || dto.can_retry || dto.failure_code || !Array.isArray(dto.timeline)) return null;
  if (dto.timeline.some(event => event?.kind === 'CORRECTION')) return null;
  const answers = dto.timeline.filter(event => event?.kind === "ANSWER");
  const questions = dto.timeline.filter(event => event?.kind === "QUESTION");
  const current = dto.timeline.filter(event => event?.kind === "OBSERVATION" && event.is_current === true);
  const count = dto.issued_count;
  if (answers.length !== count || questions.length !== count || current.length !== 1
      || current[0].event_id !== dto.current_observation.event_id || current[0].stage !== "REFINED"
      || current[0].round_index !== count) return null;
  for (let index = 0; index < count; index += 1) {
    const answer = answers[index], question = questions[index];
    if (answer.round_index !== index + 1 || question.round_index !== index + 1 || !savedIdentity(answer.event_id)
        || typeof answer.text !== "string" || !answer.text.trim()
        || typeof question.question_id !== "string" || !question.question_id
        || answer.question_id !== question.question_id) return null;
  }
  if (new Set(answers.map(answer => answer.event_id)).size !== count
      || new Set(questions.map(question => question.question_id)).size !== count) return null;
  return answers[count - 1];
}

// Display qualification only. The saved-source API revalidates the private
// correction and this exact observation before it becomes Piece material.
export function selectedPieceCorrection(dto) {
  if (!savedIdentity(dto?.original?.id) || dto.state !== 'COMPLETED' || dto.body_state !== 'FINAL' ||
      dto.correction_saved !== true || dto.correction_assessment !== 'UNASSESSED' ||
      !Number.isInteger(dto.issued_count) || dto.issued_count < 0 || dto.issued_count > 3 ||
      dto.pending_question || dto.can_continue || dto.can_retry || dto.failure_code ||
      !savedIdentity(dto.current_observation?.event_id) || !Array.isArray(dto.timeline)) return null;
  const rounds = dto.issued_count;
  if (rounds === 0 ? dto.answer_saved !== false :
      dto.answer_saved !== true || dto.answer_assessment !== 'RESOLVED' || dto.meaning_updated !== false) return null;
  const corrections = dto.timeline.filter(event => event?.kind === 'CORRECTION');
  const observations = dto.timeline.filter(event => event?.kind === 'OBSERVATION');
  const answers = dto.timeline.filter(event => event?.kind === 'ANSWER');
  const questions = dto.timeline.filter(event => event?.kind === 'QUESTION');
  const current = observations.filter(event => event.is_current === true);
  // Question-first threads have one reply after the last answer. Older
  // threads include an opening reply and one reply after each answer.
  const questionFirst = rounds > 0 && dto.timeline[0]?.kind === 'QUESTION';
  const base = questionFirst ? 0 : rounds;
  if (corrections.length < 1 || answers.length !== rounds || questions.length !== rounds ||
      observations.length !== base + corrections.length + 1 || current.length !== 1 ||
      current[0].event_id !== dto.current_observation.event_id || current[0].stage !== 'CORRECTED' ||
      current[0].round_index !== rounds) return null;
  if (observations[0].stage !== (questionFirst ? 'REFINED' : 'INITIAL') ||
      observations[0].round_index !== (questionFirst ? rounds : 0) ||
      dto.timeline.length !== observations.length + corrections.length + answers.length + questions.length ||
      !observations.every(event => savedIdentity(event.event_id)) ||
      new Set([...corrections, ...observations, ...answers, ...questions].map(event => event.event_id)).size !==
        corrections.length + observations.length + answers.length + questions.length) return null;
  for (let i = 0; i < rounds; i += 1) {
    const question = questions[i], answer = answers[i];
    const before = questionFirst ? answers[i - 1] : observations[i];
    const result = questionFirst ? observations[0] : observations[i + 1];
    if (!savedIdentity(question.event_id) || !savedIdentity(answer.event_id) ||
        question.round_index !== i + 1 || answer.round_index !== i + 1 ||
        typeof question.question_id !== 'string' || !question.question_id || answer.question_id !== question.question_id ||
        typeof answer.text !== 'string' || !answer.text.trim() ||
        result.stage !== 'REFINED' || result.round_index !== (questionFirst ? rounds : i + 1) ||
        (before && dto.timeline.indexOf(before) >= dto.timeline.indexOf(question)) ||
        dto.timeline.indexOf(question) >= dto.timeline.indexOf(answer) ||
        dto.timeline.indexOf(answer) >= dto.timeline.indexOf(result)) return null;
  }
  if (new Set(questions.map(event => event.question_id)).size !== rounds) return null;
  for (let i = 0; i < corrections.length; i += 1) {
    const correction = corrections[i], target = observations[base + i], result = observations[base + i + 1];
    if (!savedIdentity(correction.event_id) || correction.round_index !== rounds || correction.assessment !== 'UNASSESSED' ||
        typeof correction.text !== 'string' || !correction.text.trim() ||
        typeof correction.target_text !== 'string' || !correction.target_text.trim() ||
        !savedIdentity(correction.target_event_id) || correction.target_event_id !== target.event_id ||
        result.stage !== 'CORRECTED' || target.round_index !== rounds || result.round_index !== rounds ||
        dto.timeline.indexOf(target) >= dto.timeline.indexOf(correction) ||
        dto.timeline.indexOf(correction) >= dto.timeline.indexOf(result)) return null;
  }
  if (observations[observations.length - 1] !== current[0]) return null;
  return corrections[corrections.length - 1];
}

// A change of plan can hide the reply while the server still explicitly
// offers the original alone. The source request rechecks access and version.
function archivedPieceSource(dto) {
  return dto?.saved_original_piece_available === true && dto.state === "COMPLETED"
    && dto.body_state === "CONTEXT_CHANGED" && !dto.current_observation && savedIdentity(dto.original?.id)
    && dto.issued_count === 0 && dto.answer_saved === false && dto.correction_saved === false
    && !dto.pending_question && !dto.can_continue && !dto.can_retry && !dto.failure_code
    && Array.isArray(dto.timeline) && dto.timeline.length === 0;
}

function originalPieceSource(dto) {
  return archivedPieceSource(dto) || !!dto?.current_observation && !dto.correction_saved && !dto.answer_saved && savedIdentity(dto.original?.id)
    && dto.state === "COMPLETED" && dto.body_state === "FINAL" && !dto.pending_question
    && Array.isArray(dto.timeline) && !dto.timeline.some(event => ['ANSWER', 'CORRECTION'].includes(event?.kind));
}

function pieceSourceStamp(dto) {
  if (!originalPieceSource(dto) && !selectedPieceSupplementalAnswer(dto) && !selectedPieceCorrection(dto)) return null;
  return JSON.stringify([dto.thread_id, dto.revision, dto.original.id, dto.body_state,
    dto.current_observation?.event_id ?? null, selectedPieceSupplementalAnswer(dto)?.event_id || null]);
}

function FrameEditor({ frame, thread, textStyle, borderColor }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(frame.correction_text || "");
  const disabled = thread.busy || thread.uncertain || thread.rejected || thread.dto?.can_write === false;
  return <View style={[s.section, { borderColor }]}>
    <Text style={[s.label, textStyle]}>あなたの言葉からの仮の理解</Text>
    <Text style={[s.description, textStyle]}>{dateLabel(frame.recorded_at)}の「{frame.trigger}」について</Text>
    <Text selectable style={[s.body, textStyle]}>{frame.status === "REVISED" ? frame.correction_text : frame.received_meaning}</Text>
    <Text style={[s.body, textStyle]}>{frame.status === "REJECTED" ? "この理解は今後使いません。" : frame.status === "REVISED" ? "あなたの訂正を保存しました。次の観測から参照します。" : "今回も同じ受け止めとは決めません。違うところは直せます。"}</Text>
    {frame.status === "TENTATIVE" && <CocolonButton disabled={disabled} onPress={() => thread.updateFrame(frame, "CONFIRMED")}>この理解で合っています</CocolonButton>}
    <CocolonButton variant="secondary" disabled={disabled} onPress={() => setEditing(!editing)}>理解を直す</CocolonButton>
    {editing && <>
      <TextInput value={value} onChangeText={setValue} multiline editable={!disabled} maxLength={2000}
        accessibilityLabel="解釈の訂正" style={[s.input, textStyle, { borderColor }]} />
      <CocolonButton disabled={disabled || !value.trim()} onPress={async () => {
        if (await thread.updateFrame(frame, "REVISED", value)) setEditing(false);
      }}>訂正を保存</CocolonButton>
    </>}
    {frame.status !== "REJECTED" && <CocolonButton variant="secondary" disabled={disabled} onPress={() => thread.updateFrame(frame, "REJECTED")}>この理解は使わない</CocolonButton>}
  </View>;
}

function InterpretationCorrectionEditor({ thread, textStyle, borderColor, active }) {
  const dto = thread.dto;
  const target = dto.current_observation || dto.correction_target;
  const previous = [...(dto.timeline || [])].reverse().find(item => item.kind === "CORRECTION");
  const [editing, setEditing] = useState(dto.correction_assessment === "NEEDS_DETAIL");
  const [targetText, setTargetText] = useState(dto.correction_target ? previous?.target_text || "" : "");
  const [explanation, setExplanation] = useState(dto.correction_target ? previous?.text || "" : "");
  const disabled = !active || thread.busy || thread.uncertain || thread.rejected || thread.pendingAction || dto.can_write === false;
  const first = target?.text?.indexOf(targetText) ?? -1;
  const unique = !!targetText.trim() && first >= 0 && target.text.indexOf(targetText, first + 1) < 0;
  const inLimit = [...targetText].length <= 2000 && [...explanation].length <= 2000;
  return <View style={[s.section, { borderColor }]}>
    <CocolonButton variant="secondary" disabled={disabled} onPress={() => setEditing(!editing)}>違うと感じた内容を伝える</CocolonButton>
    {editing && <>
      <Text style={[s.label, textStyle]}>どの内容ですか？</Text>
      <Text style={[s.description, textStyle]}>応答の該当箇所をコピーしてください。同じ言葉がある場合は前後も含めてください。</Text>
      {!!dto.correction_target && <Text selectable style={[s.body, textStyle]}>{target.text}</Text>}
      <TextInput accessibilityLabel="どの内容ですか？" multiline value={targetText} onChangeText={setTargetText}
        editable={!disabled} maxLength={4000} style={[s.input, textStyle, { borderColor }]} />
      {!!targetText && !unique && <Text style={[s.description, textStyle]}>応答の中の一箇所に当てはまる文章を指定してください。</Text>}
      <Text style={[s.label, textStyle]}>どう違いましたか？</Text>
      <Text style={[s.description, textStyle]}>ご自身の考えや、実際の状況を教えてください。</Text>
      <TextInput accessibilityLabel="どう違いましたか？" multiline value={explanation} onChangeText={setExplanation}
        editable={!disabled} maxLength={4000} style={[s.input, textStyle, { borderColor }]} />
      {!inLimit && <Text style={[s.description, textStyle]}>それぞれ2,000文字以内で入力してください。</Text>}
      <CocolonButton disabled={disabled || !unique || !explanation.trim() || !inLimit}
        onPress={() => thread.correctInterpretation(target, targetText, explanation, dto.revision)}>説明を送って読み直す</CocolonButton>
    </>}
  </View>;
}

export function initialObservationSalutation(dto, displayName) {
  const name = typeof displayName === "string" ? displayName.trim() : "";
  if (!name || ["user", "ユーザー", "ゲスト"].includes(name.toLowerCase()) || /[\r\n\u2028\u2029]/u.test(name)) return "";
  if (!dto?.current_observation || !Array.isArray(dto.timeline)) return "";
  const first = dto.timeline.find(event => event.kind === "OBSERVATION");
  // With a question, the first visible reply may be the one after answering or skipping.
  if (dto.state !== "COMPLETED" || !first || first.event_id !== dto.current_observation.event_id
      || !["INITIAL", "REFINED"].includes(first.stage)) return "";
  const address = name.endsWith("さん") ? name : `${name}さん`;
  const text = (dto.current_observation.text || "").trimStart();
  if (text.startsWith(address) && /^[、，,]/u.test(text.slice(address.length).trimStart())) return "";
  return `${address}、`;
}

export default function EmlisThreadModal({ thread, colors, navigation, userId = "", pieceEnabled = false, displayName = "" }) {
  const { dto, busy, error, draft, uncertain } = thread;
  const textStyle = { color: colors.TEXT_ON_LIGHT };
  const continuing = dto?.state === "AWAITING_CONTINUE";
  const awaitingChoice = !!dto?.pending_question || continuing;
  // Older records may contain a preliminary observation alongside the question.
  const deferReply = awaitingChoice || dto?.body_state === "PRE_QUESTION"
    || (dto?.state === "REFINING" && !dto.correction_saved);
  const title = dto?.pending_question
    ? `Emlisからの質問${dto.question_limit > 1 && dto.issued_count ? ` · ${dto.issued_count}問目` : ""}`
    : continuing && dto.can_continue ? "次の質問に進みますか？"
    : continuing && dto.can_write !== false ? "ここまでの回答で応答を受け取りますか？" : "Emlisからの応答";
  const salutation = initialObservationSalutation(dto, displayName);
  const pendingPiece = useRef(null);
  const live = useRef(null);
  live.current = { thread, navigation, userId, pieceEnabled };
  useEffect(() => () => { pendingPiece.current = null; live.current = null; }, []);
  const [appState, setAppState] = useState(AppState?.currentState);
  const [readStopped, setReadStopped] = useState(false);
  const polling = useRef(null);
  useEffect(() => {
    const listener = AppState?.addEventListener?.("change", setAppState);
    return () => listener?.remove();
  }, []);
  useEffect(() => {
    // Time spent deciding what to write doesn't count towards the next generation.
    if (!thread.visible || awaitingChoice) { polling.current = null; if (readStopped) setReadStopped(false); return; }
    const inputId = dto?.original?.id;
    if (!inputId) return;
    const queued = thread.waitForInitial === true && dto.state === "NOT_CREATED"
      && !dto.attempt_id && dto.can_write === true;
    const now = Date.now();
    if (!polling.current || polling.current.inputId !== inputId) {
      polling.current = { inputId, startedAt: now, deadlineAt: now + (queued ? 300000 : 35000),
        queued, serverDeadlineBound: false, attemptId: null, stopped: false };
    }
    const budget = polling.current;
    if (budget.queued && !queued && now < budget.deadlineAt && !budget.stopped) {
      budget.queued = false;
      budget.startedAt = now;
      budget.deadlineAt = now + 35000;
    }
    if (budget.attemptId && !dto.attempt_id) budget.stopped = true;
    if (dto.attempt_id) {
      if (budget.attemptId && budget.attemptId !== dto.attempt_id) budget.stopped = true;
      budget.attemptId = dto.attempt_id;
    }
    const serverDeadline = Date.parse(dto.processing_deadline_at || "");
    if (!budget.serverDeadlineBound && dto.attempt_id && Number.isFinite(serverDeadline)) {
      if (serverDeadline > budget.startedAt) budget.deadlineAt = Math.max(budget.deadlineAt, Math.min(serverDeadline, budget.startedAt + 270000));
      budget.serverDeadlineBound = true;
    }
    if (error || uncertain || thread.rejected || dto.can_write === false) budget.stopped = true;
    const pending = (dto.state === "NOT_CREATED" && thread.waitForInitial)
      || ["INITIALIZING", "REFINING"].includes(dto.state);
    if (pending && Date.now() >= budget.deadlineAt) {
      if (!readStopped) setReadStopped(true);
      return;
    }
    if (!pending || budget.stopped || appState !== "active" || busy || thread.pendingAction) return;
    const timer = setTimeout(() => {
      if (Date.now() >= budget.deadlineAt) setReadStopped(true);
      else if (AppState?.currentState === "active" && !budget.stopped) thread.refresh();
    }, Math.min(budget.deadlineAt - now,
      !budget.queued || now - budget.startedAt < 10000 ? 1000
        : now - budget.startedAt < 30000 ? 2000 : 5000));
    // Do not abort the hook's shared controller: it may own an answer POST.
    return () => clearTimeout(timer);
  }, [thread.visible, thread.waitForInitial, awaitingChoice, dto, busy, error, uncertain, thread.rejected, thread.pendingAction, appState, thread.refresh, readStopped]);
  useEffect(() => { if (thread.visible) pendingPiece.current = null; }, [thread.visible, dto?.original?.id]);
  useEffect(() => {
    if (dto && pendingPiece.current && pendingPiece.current.sourceStamp !== pieceSourceStamp(dto)) pendingPiece.current = null;
  }, [dto]);
  useEffect(() => { pendingPiece.current = null; }, [userId, navigation, pieceEnabled]);
  useEffect(() => { if (appState && appState !== "active") pendingPiece.current = null; }, [appState]);
  const readOnly = dto?.can_write === false;
  const blocked = readOnly || thread.rejected;
  const history = (dto?.timeline || []).filter(event =>
    !(dto?.current_observation && event.event_id === dto.current_observation.event_id)
    && !(event.kind === "QUESTION" && dto?.pending_question && event.question_id === dto.pending_question.question_id));

  const canCreatePiece = value => !!value && value.pieceEnabled === true && !!value.userId &&
    typeof value.navigation?.getParent?.()?.navigate === "function" && value.navigation?.isFocused?.() !== false && value.thread.visible &&
    (originalPieceSource(value.thread.dto) || !!selectedPieceSupplementalAnswer(value.thread.dto) || !!selectedPieceCorrection(value.thread.dto)) &&
    !value.thread.busy && !value.thread.error && !value.thread.uncertain &&
    !value.thread.rejected && !value.thread.pendingAction;
  const openPiece = () => {
    const request = pendingPiece.current;
    pendingPiece.current = null;
    const current = live.current;
    if (!request || !current || current.thread.visible || current.navigation?.isFocused?.() === false || request.owner !== current.userId ||
        request.navigation !== current.navigation || current.pieceEnabled !== true ||
        (AppState?.currentState && AppState.currentState !== "active") ||
        (current.thread.dto && request.sourceStamp !== pieceSourceStamp(current.thread.dto))) return;
    try {
      current.navigation.getParent().navigate("Piece", {
        screen: "PieceCreate", params: { savedInput: request.savedInput }, initial: false,
      });
    } catch { Alert.alert("ピースの作成", "作成画面を開けませんでした。もう一度お試しください。"); }
  };
  const createPiece = () => {
    const current = live.current;
    if (pendingPiece.current || !canCreatePiece(current) || current.thread.dto !== dto) return;
    try {
      const bytes = new Uint8Array(16);
      globalThis.crypto.getRandomValues(bytes);
      const supplementalAnswer = selectedPieceSupplementalAnswer(dto);
      const correction = selectedPieceCorrection(dto);
      const savedInput = Object.freeze({ savedInputId: dto.original.id, expectedUserId: current.userId,
        idempotencyKey: "piece-preview-" + Array.from(bytes, v => v.toString(16).padStart(2, "0")).join(""),
        ...(supplementalAnswer ? { supplementalAnswerIdentity: supplementalAnswer.event_id } : {}),
        ...(correction ? { expectedObservationIdentity: dto.current_observation.event_id,
          expectedStage: 'corrected_observation' } : {}) });
      pendingPiece.current = { savedInput, owner: current.userId, navigation: current.navigation, sourceStamp: pieceSourceStamp(dto) };
      current.thread.close();
      // iOS must finish dismissing this native modal before Piece opens its own.
    } catch {
      pendingPiece.current = null;
      Alert.alert("ピースの作成", "作成の準備ができませんでした。もう一度お試しください。");
    }
  };
  useEffect(() => {
    if (Platform.OS !== "ios" && !thread.visible) openPiece();
  }, [thread.visible]);
  const checkingInitial = thread.waitForInitial === true && dto?.state === "NOT_CREATED" && dto.can_write === true;
  const status = error || (checkingInitial
    ? (readStopped ? "記録は保存されています。返事はまだ確認できません。再入力は不要です。"
                   : "記録を保存しました。Emlisの返事を確認しています。")
    : readStopped && ["NOT_CREATED", "INITIALIZING", "REFINING"].includes(dto?.state)
    ? "応答の準備が続いています。「応答を確認する」から保存状態を確認できます。" : threadStatus(dto));
  const supplementalAnswer = selectedPieceSupplementalAnswer(dto);
  const correction = selectedPieceCorrection(dto);

  return <Modal visible={thread.visible} transparent animationType={Platform.OS === "ios" ? "fade" : "none"}
    onRequestClose={thread.close} onDismiss={openPiece} supportedOrientations={MODAL_ORIENTATIONS}>
    <SafeAreaView edges={["top", "bottom", "left", "right"]} style={s.safeArea}>
    <KeyboardAvoidingView style={s.backdrop} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={[s.card, { backgroundColor: colors.FIELD_BG, borderColor: colors.CARD_BORDER }]}>
        <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
          <Text style={[s.title, { color: colors.TITLE_GOLD }]}>{title}</Text>
          {!deferReply && dto?.current_observation && <View style={[s.section, { borderColor: colors.CARD_BORDER }]}>
            <Text style={[s.label, textStyle]}>応答内容</Text>
            {(busy || error || uncertain || thread.rejected) && <Text style={[s.body, textStyle]}>前回確認した内容です。反映状況はまだ確認できていません。</Text>}
            {!!salutation && <Text style={[s.body, textStyle]}>{salutation}</Text>}
            <Text selectable style={[s.body, textStyle]}>{dto.current_observation.text}</Text>
          </View>}
          {!deferReply && thread.visible && dto?.can_correct && <InterpretationCorrectionEditor
            key={`${userId}:${dto.thread_id}:${dto.revision}:${(dto.current_observation || dto.correction_target)?.event_id}`}
            thread={thread} active={appState === "active"} textStyle={textStyle} borderColor={colors.CARD_BORDER} />}
          {dto?.pending_question && <View style={[s.section, { borderColor: colors.CARD_BORDER, backgroundColor: colors.SURFACE_TONAL }]}>
            <Text selectable style={[s.body, textStyle]}>{dto.pending_question.text}</Text>
          </View>}
          {!!status && <Text accessibilityLiveRegion="polite" style={[s.body, textStyle]}>{status}</Text>}
          {busy && <ActivityIndicator accessibilityLabel="保存状態を確認中" color={colors.TITLE_GOLD} />}
          {((!dto?.current_observation && !awaitingChoice) || readStopped || error || uncertain || thread.rejected || (awaitingChoice && readOnly)
            || ["INITIALIZING", "REFINING"].includes(dto?.state)) &&
            <CocolonButton variant="secondary" disabled={busy}
              onPress={() => { polling.current = null; setReadStopped(false); thread.refresh(); }}>
              応答を確認する
            </CocolonButton>}
          {dto?.pending_question && <View style={s.content}>
            <TextInput multiline value={draft} onChangeText={thread.setDraft} editable={!busy && !uncertain && !blocked}
              maxLength={4000} accessibilityLabel="Emlisへの回答" placeholder="この質問への回答"
              placeholderTextColor={colors.TEXT_ON_LIGHT} textAlignVertical="top"
              style={[s.input, textStyle, { borderColor: colors.CARD_BORDER, backgroundColor: colors.FIELD_BG }]} />
            <Text style={[s.description, textStyle]}>{[...draft].length} / 2000文字</Text>
            <CocolonButton disabled={blocked || busy || thread.pendingAction || (uncertain && !thread.reconciled) || !draft.trim() || [...draft].length > 2000} onPress={thread.sendAnswer}>
              {uncertain ? "同じ回答を再送する" : "回答を送る"}
            </CocolonButton>
            <CocolonButton variant="secondary" disabled={blocked || busy || uncertain} onPress={() => thread.action("skip")}>今回はスキップ</CocolonButton>
          </View>}
          {continuing && <View style={s.content}>
            {dto.can_continue && <CocolonButton disabled={blocked || busy || uncertain} onPress={() => thread.action("continue")}>もう一点続ける</CocolonButton>}
            <CocolonButton variant="secondary" disabled={blocked || busy || uncertain} onPress={() => thread.action("stop")}>ここで終える</CocolonButton>
          </View>}
          {dto?.can_continue && <Text style={[s.description, textStyle]}>この記録では、あと{Math.max(0, dto.question_limit - dto.issued_count)}問まで続けられます。</Text>}
          {!deferReply && (dto?.interpretive_frames || []).map(frame => <FrameEditor key={`${dto.thread_id}:${frame.frame_ref}`} frame={frame} thread={thread} textStyle={textStyle} borderColor={colors.CARD_BORDER} />)}
          {dto?.can_retry && <CocolonButton disabled={blocked || busy || uncertain} onPress={() => thread.action("retry_response")}>本文を再試行する</CocolonButton>}
          {uncertain && (thread.pendingAction || !dto?.pending_question) && <CocolonButton disabled={blocked || busy || !thread.reconciled} onPress={thread.replayPending}>
            {thread.pendingAction ? "同じ操作を再送する" : "同じ回答を再送する"}
          </CocolonButton>}
          {!deferReply && !dto?.current_observation && <View style={s.content}>
          {dto?.original ? <View style={[s.section, { borderColor: colors.CARD_BORDER }]}>
            <Text style={[s.description, textStyle]}>元の記録 · {dateLabel(dto.original.created_at)}</Text>
            {!!dto.original.memo && <View style={s.originalField}>
              <Text style={[s.label, textStyle]}>考えたこと・感じたこと</Text>
              <Text selectable style={[s.body, textStyle]}>{dto.original.memo}</Text>
            </View>}
            {!!dto.original.memo_action && <View style={s.originalField}>
              <Text style={[s.label, textStyle]}>出来事・行動</Text>
              <Text selectable style={[s.body, textStyle]}>{dto.original.memo_action}</Text>
            </View>}
          </View> : null}
          {history.map(event => <View key={event.event_id} style={[s.section, { borderColor: colors.CARD_BORDER }]}>
            <Text style={[s.label, textStyle]}>{event.kind === "QUESTION" ? `Emlisからの質問${event.round_index ? ` · ${event.round_index}問目` : ""}`
              : event.kind === "ANSWER" ? `あなたの回答 · ${dateLabel(event.authored_at || event.recorded_at)}`
                : event.kind === "CORRECTION" ? "あなたからの説明"
                  : event.is_disputed ? "以前の返事（違うと伝えた内容を含みます）" : "以前の返事"}</Text>
            {event.kind === "CORRECTION" && <Text selectable style={[s.description, textStyle]}>「{event.target_text}」について</Text>}
            <Text selectable style={[s.body, textStyle]}>{event.text}</Text>
          </View>)}
          </View>}
        {supplementalAnswer && <View style={[s.section, { borderColor: colors.CARD_BORDER }]}>
          <Text style={[s.label, textStyle]}>{`ピースに含めるあなたの回答 · ${supplementalAnswer.round_index}問目`}</Text>
          <Text selectable style={[s.body, textStyle]}>{supplementalAnswer.text}</Text>
          <Text style={[s.description, textStyle]}>{correction ? "元の記録と、この回答と説明を使います。" : "元の記録と、この回答を使います。"}</Text>
        </View>}
        {correction && <View style={[s.section, { borderColor: colors.CARD_BORDER }]}>
          <Text style={[s.label, textStyle]}>ピースに含めるあなたの説明</Text>
          {dto.timeline.filter(event => event.kind === 'CORRECTION').map(event =>
            <Text key={event.event_id} selectable style={[s.body, textStyle]}>{event.text}</Text>)}
          <Text style={[s.description, textStyle]}>{supplementalAnswer ? '元の記録と、表示した回答・説明を使います。' : dto.timeline.filter(event => event.kind === 'CORRECTION').length === 1 ? '元の記録と、この説明を使います。' : '元の記録と、ここに表示した説明を使います。'}</Text>
        </View>}
        {archivedPieceSource(dto) && canCreatePiece(live.current) &&
          <Text style={[s.description, textStyle]}>ピースには元の記録だけを使います。</Text>}
        {!deferReply && <CocolonButton disabled={!canCreatePiece(live.current)} onPress={createPiece}>{correction && supplementalAnswer ? '回答と説明を含めてピースを作成' : correction ? '説明を含めてピースを作成' : supplementalAnswer ? "この回答を含めてピースを作成" : "ピースの作成"}</CocolonButton>}
        <CocolonButton variant="secondary" onPress={thread.close} accessibilityLabel={awaitingChoice ? "質問画面を閉じる" : "Emlisからの応答を閉じる"}>閉じる</CocolonButton>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>;
}
const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)" },
  backdrop: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  card: { width: "100%", maxWidth: 520, maxHeight: "100%", flexShrink: 1, borderWidth: 1, borderRadius: 24, padding: 20, gap: 14 },
  title: { fontSize: 22, lineHeight: 30, fontWeight: "600" }, content: { gap: 20, paddingBottom: 16 },
  section: { gap: 8, padding: 16, borderWidth: 1, borderRadius: 16 }, label: { fontSize: 14, lineHeight: 22, fontWeight: "600" },
  description: { fontSize: 14, lineHeight: 22, fontWeight: "400" }, originalField: { gap: 8 },
  body: { fontSize: 16, lineHeight: 27, fontWeight: "400" }, input: { minHeight: 100, maxHeight: 200, borderWidth: 1, borderRadius: 16, padding: 16, fontSize: 16, lineHeight: 27, fontWeight: "400" },
});
