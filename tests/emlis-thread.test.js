// Run with NODE_PATH pointing to the pinned dependencies in emlis-q2-tools.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const Renderer = require('react-test-renderer');
const babel = require('@babel/core');
const { act } = Renderer;
const ROOT = path.resolve(__dirname, '..');
const correctionUiEnabled = { '../../runtime/interpretationCorrectionUi': { SHOW_INTERPRETATION_CORRECTION: true } };

function correctionDTO() {
  return { schema_version: 'cocolon.emlis_thread.application.v1', thread_id: 'correction-thread', revision: 1,
    state: 'COMPLETED', body_state: 'FINAL', can_write: true, can_correct: true,
    original: { id: 'correction-input', memo: '会議が終わった。' },
    current_observation: { event_id: 'reply-1', text: '会議を終えて安心できたのですね。' }, timeline: [] };
}

test('completed reply offers two required correction inputs and binds submission to its response', async t => {
  const dto = correctionDTO(); let sent;
  const h = await mountPollingReader(t, { get: async () => dto, correction: async (...args) => {
    sent = args;
    return { ...dto, revision: 2, correction_saved: true, correction_assessment: 'UNASSESSED',
      current_observation: { event_id: 'reply-2', text: '終わっても、まだ心配は残っているのですね。' } };
  } }, undefined, { modalMocks: correctionUiEnabled });
  await act(async () => h.value.open('correction-input'));
  const button = label => h.root.root.findAllByType('Button').find(x => x.props.children === label);
  await act(async () => button('違うと感じた内容を伝える').props.onPress());
  const input = label => h.root.root.findAllByType('TextInput').find(x => x.props.accessibilityLabel === label);
  assert.ok(input('どの内容ですか？') && input('どう違いましたか？'));
  assert.equal(button('説明を送って読み直す').props.disabled, true);
  await act(async () => input('どの内容ですか？').props.onChangeText('安心できた'));
  assert.equal(button('説明を送って読み直す').props.disabled, true);
  await act(async () => input('どう違いましたか？').props.onChangeText('まだ心配が残っています。'));
  assert.equal(button('説明を送って読み直す').props.disabled, false);
  await act(async () => button('説明を送って読み直す').props.onPress());
  assert.equal(sent[0], dto.thread_id);
  assert.equal(sent[1].target_event_id, 'reply-1');
  assert.equal(sent[1].expected_revision, 1);
  assert.equal(sent[1].target_text, '安心できた');
  assert.equal(sent[1].explanation, 'まだ心配が残っています。');
  assert.equal(sent[3], 'owner');
  assert.equal(h.value.dto.current_observation.event_id, 'reply-2');
  assert.equal(h.root.root.findAllByType('TextInput').length, 0, 'the old editor draft is gone');
});

test('correction target must match one exact occurrence and old revision cannot submit', async t => {
  const dto = { ...correctionDTO(), current_observation: { event_id: 'reply-1', text: '安心。安心。' } };
  let calls = 0;
  const h = await mountPollingReader(t, { get: async () => dto, correction: async () => { calls++; } },
    undefined, { modalMocks: correctionUiEnabled });
  await act(async () => h.value.open('correction-input'));
  const old = h.value.correctInterpretation;
  await act(async () => old(dto.current_observation, '安心', '心配です。', 0));
  assert.equal(calls, 0);
  await act(async () => h.root.root.findAllByType('Button').find(x => x.props.children === '違うと感じた内容を伝える').props.onPress());
  await act(async () => {
    h.root.root.findAllByType('TextInput').find(x => x.props.accessibilityLabel === 'どの内容ですか？').props.onChangeText('安心');
    h.root.root.findAllByType('TextInput').find(x => x.props.accessibilityLabel === 'どう違いましたか？').props.onChangeText('心配です。');
  });
  assert.equal(h.root.root.findAllByType('Button').find(x => x.props.children === '説明を送って読み直す').props.disabled, true);
  await h.user('another-owner');
  await act(async () => old(dto.current_observation, '安心。安心。', '心配です。', 1));
  assert.equal(calls, 0);
});

test('normal reader hides correction controls and requests for detail while keeping saved explanations and questions', async t => {
  const original = correctionDTO();
  const savedExplanation = 'まだ心配は残っていました。';
  const frames = [
    { frame_ref: 'tentative', trigger: '会議', received_meaning: 'ほっとした', status: 'TENTATIVE' },
    { frame_ref: 'saved-revision', trigger: '翌朝', received_meaning: '古い理解', status: 'REVISED', correction_text: '自分では怖かった。' },
  ];
  let dto = { ...original, interpretive_frames: frames };
  const h = await mountPollingReader(t, { get: async () => dto });
  await act(async () => h.value.open(dto.original.id));
  let out = JSON.stringify(h.root.toJSON());
  assert.doesNotMatch(out, /違うと感じた内容を伝える|理解を直す|この理解は使わない|違うところは直せます/);
  assert.match(out, /自分では怖かった。/);
  assert.match(out, /この理解で合っています/);

  dto = { ...original, body_state: 'CORRECTION_UNREFLECTED', correction_saved: true,
    correction_assessment: 'NEEDS_DETAIL', current_observation: null, correction_target: original.current_observation,
    timeline: [{ event_id: 'saved-explanation', kind: 'CORRECTION', text: savedExplanation, target_text: '安心できた' }] };
  await act(async () => h.value.refresh());
  out = JSON.stringify(h.root.toJSON());
  assert.match(out, /まだ心配は残っていました。/);
  assert.match(out, /違うと感じた内容は保存されています。/);
  assert.doesNotMatch(out, /もう少し教えてください|どう違いましたか|説明を送って読み直す/);

  dto = { ...dto, timeline: [{ ...dto.timeline[0], target_text: '' }] };
  await act(async () => h.value.refresh());
  out = JSON.stringify(h.root.toJSON());
  assert.match(out, /まだ心配は残っていました。/);
  assert.doesNotMatch(out, /「」について/);

  dto = { ...original, state: 'AWAITING_ANSWER', pending_question: { question_id: 'next', text: 'どの部分が心配でしたか？' } };
  await act(async () => h.value.refresh());
  out = JSON.stringify(h.root.toJSON());
  assert.match(out, /どの部分が心配でしたか/);
  assert.match(out, /Emlisへの回答/);
  assert.match(out, /今回はスキップ/);
});

test('unknown correction ACK is reconciled by the same operation key without another POST', async t => {
  let dto = correctionDTO(), payload, posts = 0;
  const h = await mountPollingReader(t, { get: async () => dto, correction: async (_id, body) => {
    posts++; payload = body; throw Error('unknown ACK');
  } });
  await act(async () => h.value.open('correction-input'));
  await act(async () => h.value.correctInterpretation(dto.current_observation, '安心できた', '心配が残っています。', 1));
  assert.equal(h.value.uncertain, true);
  dto = { ...dto, revision: 2, timeline: [{ kind: 'CORRECTION', target_event_id: payload.target_event_id,
    target_text: '', text: payload.explanation, operation_key: 'another-operation' }] };
  await act(async () => h.value.refresh());
  assert.equal(h.value.uncertain, true);
  dto = { ...dto, timeline: [{ ...dto.timeline[0], operation_key: payload.idempotency_key }] };
  await act(async () => h.value.refresh());
  assert.equal(h.value.uncertain, false);
  assert.equal(posts, 1);
});

test('a late correction response cannot reopen a closed reader or cross accounts', async t => {
  const dto = correctionDTO(); let finish, pending;
  const h = await mountPollingReader(t, { get: async () => dto, correction: () => new Promise(resolve => { finish = resolve; }) });
  await act(async () => h.value.open('correction-input'));
  await act(async () => { pending = h.value.correctInterpretation(dto.current_observation, '安心できた', '心配です。', 1); });
  await act(async () => h.value.close());
  await h.user('another-owner');
  await act(async () => { finish({ ...dto, revision: 2 }); await pending; });
  assert.equal(h.value.visible, false);
  assert.equal(h.value.dto, null);
});

for (const rounds of [2, 3]) {
  test(`later Piece choice displays and selects only the last answer (${rounds})`, async t => {
    const uuid = n => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
    const timeline = [];
    for (let round = 1; round <= rounds; round++) {
      timeline.push({ kind: 'QUESTION', event_id: uuid(round * 2), question_id: `question-${round}`, round_index: round, text: `質問${round}` });
      timeline.push({ kind: 'ANSWER', event_id: uuid(round * 2 + 1), question_id: `question-${round}`, round_index: round, text: `回答${round}` });
    }
    timeline.push({ kind: 'OBSERVATION', event_id: uuid(20), stage: 'REFINED', round_index: rounds, text: '保存済みの返事', is_current: true });
    const dto = { schema_version: 'cocolon.emlis_thread.application.v1', thread_id: uuid(30), revision: 20,
      original: { id: uuid(31), memo: '元の記録' }, state: 'COMPLETED', body_state: 'REFINED',
      answer_saved: true, answer_assessment: 'RESOLVED', meaning_updated: true, issued_count: rounds,
      current_observation: { event_id: uuid(20), text: '保存済みの返事' }, timeline };
    const { selectedPieceSupplementalAnswer } = load('screens/input/EmlisThreadModal.js', {
      'react-native': { StyleSheet: { create: x => x } }, '../../ui/uiTokens': { MODAL_ORIENTATIONS: [] },
      '../../components/CocolonButton': 'Button' });
    assert.equal(selectedPieceSupplementalAnswer(dto), timeline[2 * rounds - 1]);
    const h = await mountPollingReader(t, { get: async () => dto });
    await act(async () => h.value.open(dto.original.id));
    assert.ok(h.root.root.findAllByType('Text').some(x => x.props.children === `ピースに含めるあなたの回答 · ${rounds}問目`));
    const missingEarlier = { ...dto, timeline: timeline.filter(x => !(x.kind === 'ANSWER' && x.round_index === 1)) };
    assert.equal(selectedPieceSupplementalAnswer(missingEarlier), null);
    const duplicate = { ...dto, timeline: timeline.map(x => x.kind === 'ANSWER' ? { ...x, event_id: uuid(3) } : x) };
    assert.equal(selectedPieceSupplementalAnswer(duplicate), null);
    assert.equal(selectedPieceSupplementalAnswer({ ...dto, pending_question: { question_id: 'unfinished' } }), null);
  });
}

// Natural replies keep the existing saved DTO and read-only hook boundary.
async function mountPollingReader(t, api, initialUser = 'owner', { subscriptionTier, modalMocks = {} } = {}) {
  const native = Object.fromEntries(['ActivityIndicator','KeyboardAvoidingView','Modal','ScrollView','Text','TextInput','View'].map(x => [x,x]));
  const listeners = new Set();
  Object.assign(native, { Platform: { OS: 'ios' }, StyleSheet: { create: x => x },
    AppState: { currentState: 'active', addEventListener(_name, fn) { listeners.add(fn); return { remove: () => listeners.delete(fn) }; } } });
  const Modal = load('screens/input/EmlisThreadModal.js', { 'react-native': native,
    '../../components/CocolonButton': props => React.createElement('Button', props, props.children), ...modalMocks }).default;
  const { useEmlisThread } = load('screens/input/useEmlisThread.js', {
    '../../lib/api/emlisThreadApi': { emlisThreadApi: api },
    '../../AppRuntimeContext': { useAppRuntime: () => ({ isFeatureEnabled: () => false }) } });
  let value, root;
  function Harness({ userId }) { value = useEmlisThread({ userId, api, enabled: true }); return React.createElement(Modal, { thread: value, colors: {}, subscriptionTier }); }
  await act(async () => { root = Renderer.create(React.createElement(Harness, { userId: initialUser })); });
  t.after(async () => { await act(async () => root.unmount()); });
  return { root, get value() { return value; },
    async appState(next) { await act(async () => { native.AppState.currentState = next; for (const fn of listeners) fn(next); }); },
    async user(userId, tier) { await act(async () => root.update(React.createElement(Harness, { userId, tier }))); } };
}

test('natural reply waits with GET only, preserves paragraphs and reopens saved text', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
  const body = '今日は少し安心できたのですね。\n\n今日の記録を受け取りました。';
  const source = { id: 'input', memo: '合成入力' };
  const notCreated = { schema_version: 'cocolon.emlis_thread.application.v1', state: 'NOT_CREATED', original: source, timeline: [], can_write: true };
  const running = { ...notCreated, state: 'INITIALIZING', attempt_id: 'attempt' };
  const saved = { ...running, state: 'COMPLETED', body_state: 'FINAL', current_observation: { event_id: 'reply', text: body } };
  const gets = [];
  let resolveFirst, opening;
  const api = { get: async (...args) => {
    gets.push(args);
    if (gets.length === 1) return new Promise(resolve => { resolveFirst = resolve; });
    return gets.length === 2 ? running : saved;
  },
    answer: () => assert.fail('reader must not POST'), action: () => assert.fail('reader must not regenerate') };
  const h = await mountPollingReader(t, api);
  await act(async () => { opening = h.value.open('input', { showNotCreated: true, waitForInitial: true }); });
  const spinner = h.root.root.findByType('ActivityIndicator');
  const assertWaiting = () => {
    assert.equal(h.root.root.findByType('ActivityIndicator'), spinner, 'the same spinner stays mounted between requests');
    assert.ok(h.root.root.findAllByType('Text').some(node => node.props.children === '応答を生成中。'));
    assert.ok(!h.root.root.findAllByType('Button').some(node => node.props.children === '応答を確認する'));
  };
  assertWaiting();
  await act(async () => { resolveFirst(notCreated); await opening; });
  assertWaiting();
  await act(async () => t.mock.timers.tick(1000));
  assert.equal(gets.length, 2);
  assertWaiting();
  await act(async () => t.mock.timers.tick(1000));
  assert.equal(gets.length, 3);
  assert.equal(h.root.root.findAllByType('ActivityIndicator').length, 0);
  assert.equal(h.value.dto.current_observation.text, body);
  assert.ok(h.root.root.findAllByType('Text').some(x => x.props.children === body));
  await act(async () => t.mock.timers.tick(10000));
  assert.equal(gets.length, 3);
  await act(async () => h.value.close());
  await act(async () => h.value.open('input'));
  assert.equal(gets.length, 4);
  assert.equal(h.value.dto.current_observation.text, body);
});

test('history reader shows generation text while loading, then displays a confirmed no-reply state', async t => {
  let resolveRead, opening;
  const h = await mountPollingReader(t, { get: () => new Promise(resolve => { resolveRead = resolve; }) });
  await act(async () => { opening = h.value.open('input', { showNotCreated: true }); });
  const text = () => h.root.root.findAllByType('Text').map(node => node.props.children);
  const check = () => h.root.root.findAllByType('Button').find(node => node.props.children === '応答を確認する');
  assert.ok(text().includes('応答を生成中。'));
  assert.equal(h.root.root.findAllByType('ActivityIndicator').length, 1);
  assert.equal(check(), undefined);
  await act(async () => {
    resolveRead({ state: 'NOT_CREATED', original: { id: 'input' }, can_write: true, timeline: [] });
    await opening;
  });
  assert.ok(text().includes('この記録への返事はまだ用意されていません。'));
  assert.equal(h.root.root.findAllByType('ActivityIndicator').length, 0);
  assert.ok(check() && !check().props.disabled);
});

const replyWaitNotice = '応答には数分かかる場合があります。';
function displaysReplyWaitNotice(reader) {
  return reader.root.root.findAllByType('Text').some(node => node.props.children === replyWaitNotice);
}

for (const subscriptionTier of ['free', 'plus', 'premium', 'unknown']) {
  test(`initial reply waiting notice follows the current subscription tier (${subscriptionTier})`, async t => {
    t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
    const notCreated = { state: 'NOT_CREATED', original: { id: 'input' }, can_write: true, timeline: [] };
    const running = { ...notCreated, state: 'INITIALIZING', attempt_id: 'attempt' };
    const completed = { ...running, state: 'COMPLETED', current_observation: { event_id: 'reply', text: '保存済みの応答' } };
    let resolveGet, opening, dto;
    const h = await mountPollingReader(t, { get: () => dto ?? new Promise(resolve => { resolveGet = resolve; }) },
      undefined, { subscriptionTier });
    const paid = subscriptionTier === 'plus' || subscriptionTier === 'premium';
    await act(async () => { opening = h.value.open('input', { showNotCreated: true, waitForInitial: true }); });
    assert.equal(displaysReplyWaitNotice(h), paid);
    await act(async () => { resolveGet(notCreated); await opening; });
    assert.equal(displaysReplyWaitNotice(h), paid);
    dto = running;
    await act(async () => h.value.refresh());
    assert.equal(displaysReplyWaitNotice(h), paid);
    dto = completed;
    await act(async () => h.value.refresh());
    assert.equal(displaysReplyWaitNotice(h), false);
    dto = notCreated;
    await act(async () => h.value.open('input', { showNotCreated: true }));
    assert.equal(displaysReplyWaitNotice(h), false, 'ordinary history lookup is not response generation');
  });
}

test('paid answer shows the waiting notice during submission and saved refinement only', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
  const waiting = { state: 'AWAITING_ANSWER', thread_id: 'thread', revision: 1, can_write: true,
    pending_question: { question_id: 'question', text: 'どう思いましたか？' }, original: { id: 'input' }, timeline: [] };
  let dto = waiting, resolveAnswer, sending;
  const h = await mountPollingReader(t, { get: async () => dto,
    answer: () => new Promise(resolve => { resolveAnswer = resolve; }) }, undefined, { subscriptionTier: 'premium' });
  await act(async () => h.value.open('input'));
  assert.equal(displaysReplyWaitNotice(h), false);
  await act(async () => h.value.setDraft('安心しました。'));
  await act(async () => { sending = h.value.sendAnswer(); });
  assert.equal(displaysReplyWaitNotice(h), true);
  dto = { ...waiting, state: 'REFINING', pending_question: null, attempt_id: 'attempt' };
  await act(async () => { resolveAnswer(dto); await sending; });
  assert.equal(displaysReplyWaitNotice(h), true);
  dto = { ...dto, state: 'RESPONSE_FAILED', failure_code: 'save_result_unknown' };
  await act(async () => h.value.refresh());
  assert.equal(displaysReplyWaitNotice(h), false);
});

test('paid action shows the waiting notice for skip and retry only', async t => {
  const active = { state: 'AWAITING_ANSWER', thread_id: 'thread', revision: 1, can_write: true,
    original: { id: 'input' }, timeline: [] };
  for (const [action, dto, shouldWait] of [
    ['skip', { ...active, pending_question: { question_id: 'question', text: 'どう思いましたか？' } }, true],
    ['retry_response', { ...active, state: 'RESPONSE_FAILED', operation_id: 'operation', can_retry: true }, true],
    ['continue', { ...active, state: 'AWAITING_CONTINUE', can_continue: true }, false],
    ['stop', { ...active, state: 'AWAITING_CONTINUE', can_continue: true }, false],
  ]) {
    let resolveAction, sending, actionBody;
    const h = await mountPollingReader(t, { get: async () => dto,
      action: (_, body) => new Promise(resolve => { actionBody = body; resolveAction = resolve; }) },
    undefined, { subscriptionTier: 'plus' });
    await act(async () => h.value.open('input'));
    if (action === 'skip') {
      const skip = h.root.root.findAllByType('Button').find(node => node.props.children === '今回はスキップ');
      assert.equal(skip.props.disabled, false);
      await act(async () => { sending = skip.props.onPress(); });
      assert.equal(actionBody.action, 'skip');
      assert.equal(actionBody.question_id, dto.pending_question.question_id);
    } else {
      await act(async () => { sending = h.value.action(action); });
    }
    assert.equal(displaysReplyWaitNotice(h), shouldWait, action);
    await act(async () => { resolveAction({ ...active, state: 'COMPLETED' }); await sending; });
    assert.equal(displaysReplyWaitNotice(h), false, action);
  }
});

test('pending reader stops new GETs on background, close and owner change without extending budget', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
  let gets = 0;
  const dto = { state: 'INITIALIZING', original: { id: 'input' }, attempt_id: 'attempt', can_write: true, timeline: [] };
  const h = await mountPollingReader(t, { get: async () => { gets++; return dto; } });
  await act(async () => h.value.open('input'));
  await h.appState('background');
  await act(async () => t.mock.timers.tick(34000));
  assert.equal(gets, 1);
  await h.appState('active');
  await act(async () => t.mock.timers.tick(1000));
  assert.equal(gets, 1, 'the foreground change does not renew the initial budget');
  await act(async () => h.value.close());
  await act(async () => t.mock.timers.tick(1000));
  assert.equal(gets, 1);
  await act(async () => h.value.open('input'));
  const oldRefresh = h.value.refresh;
  await h.user('different-owner');
  await act(async () => oldRefresh());
  await act(async () => t.mock.timers.tick(5000));
  assert.equal(gets, 2);
});

test('pending reader stops automatic GET after an error and retains manual saved-state recovery', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
  let gets = 0;
  const dto = { state: 'INITIALIZING', original: { id: 'input' }, attempt_id: 'attempt', timeline: [], can_write: true };
  const h = await mountPollingReader(t, { get: async () => { gets++; if (gets === 2) throw Error('offline'); return dto; } });
  await act(async () => h.value.open('input'));
  await act(async () => t.mock.timers.tick(1000));
  assert.equal(gets, 2);
  await act(async () => t.mock.timers.tick(10000));
  assert.equal(gets, 2);
  assert.equal(h.root.root.findAllByType('ActivityIndicator').length, 0);
  const check = h.root.root.findAllByType('Button').find(x => x.props.children === '応答を確認する');
  assert.ok(check && !check.props.disabled);
  await act(async () => check.props.onPress());
  assert.equal(gets, 3);
  await act(async () => t.mock.timers.tick(1000));
  assert.equal(gets, 4);
});

function load(relative, mocks = {}, dev = true) {
  const filename = path.resolve(ROOT, relative);
  const transformed = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
    filename, configFile: false, babelrc: false,
    presets: [require.resolve('@babel/preset-react')],
    plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
  }).code;
  const module = { exports: {} };
  Function('require', 'module', 'exports', '__DEV__', transformed)(name => {
    if (Object.hasOwn(mocks, name)) return mocks[name];
    if (name === '../../ui/uiTokens') return load('ui/uiTokens.js');
    if (name === '../../lib/userText' || name === '../lib/userText') return load('lib/userText.js');
    if (name === '../hooks/useOwnerRequestScope') return load('hooks/useOwnerRequestScope.js', { 'react-native': mocks['react-native'] });
    if (name === '../../runtime/interpretationCorrectionUi') return require('../runtime/interpretationCorrectionUi');
    if (name === 'react-native-safe-area-context') return { SafeAreaView: 'SafeAreaView', useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
    return require(name);
  }, module, module.exports, dev);
  return module.exports;
}
function pieceRendererFor(os, viewConfig) {
  const unused = () => assert.fail('checking capability must not draw or initialize a native component');
  return load('features/piece/pieceRenderer.js', {
    'react-native': { Platform: { OS: os }, requireNativeComponent: unused,
      NativeModules: { PieceTextMetrics: { measureExplorationCandidates: unused, renderBitmapCanvas: unused, releaseBitmapCanvas: unused } },
      UIManager: { getViewManagerConfig: name => name === 'PieceBitmapCanvas' ? viewConfig : null } },
    './pieceLayout': {},
  });
}
const initial = {
  schema_version: 'cocolon.emlis_thread.application.v1', thread_id: 'thread', revision: 3,
  state: 'AWAITING_ANSWER', body_state: 'PRE_QUESTION', answer_saved: false,
  pending_question: { question_id: 'question', text: 'その時、どう感じましたか？' },
  original: { id: 'input', created_at: '2026-09-10T03:00:00', memo: '褒められたのに、嬉しくなかった。' },
  timeline: [{ event_id: 'old', kind: 'OBSERVATION', text: '初回の観測', is_current: true },
    { event_id: 'question', kind: 'QUESTION', text: 'その時、どう感じましたか？' }],
};
const completed = { ...initial, revision: 6, state: 'COMPLETED', body_state: 'REFINED',
  answer_saved: true, pending_question: null, current_observation: { event_id: 'new', text: '更新した観測' } };

test('input writes bind the payload owner to the same session that supplies authorization', async t => {
  let finishSession;
  const client = load('lib/apiClient.js', {
    'react-native': { Platform: { OS: 'ios' } },
    './supabase': { supabase: { auth: { getSession: () => new Promise(resolve => { finishSession = resolve; }) } } },
    './compat/legacyWireContracts': { readRuntimeApiBaseUrl: () => 'https://synthetic.invalid' },
    './monitoring': { captureApiError() {} },
  });
  const submit = load('lib/api/home/emotionSubmitApi.js', { '../client': client });
  const piece = load('features/piece/pieceApi.js', {
    '../../lib/apiClient': client,
    'react-native': { Platform: { OS: 'ios' }, NativeModules: {} },
    './piecePalette': load('features/piece/piecePalette.js'),
  });
  const saved = {
    source_ref: {
      source_input_id: '20000000-0000-4000-8000-000000000002',
      source_input_version: 'emlis.current_input_bundle.v1',
      source_input_bundle_commitment: 'sha256:' + 'a'.repeat(64),
      emlis_observation_stage: 'normal_observation',
      emlis_observation_result_identity: 'synthetic-observation',
      question_need_decision_identity: null, supplemental_answer_identity: null,
    },
    requested_format: null,
    visual_selection: { theme_id: null, aspect_ratio: null, branding_mode: null },
  };
  const preview = { preview_id: '30000000-0000-4000-8000-000000000003', expected_preview_revision: 1 };
  const options = { expectedUserId: 'A', idempotencyKey: 'owner-A' };
  const sent = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    sent.push({ url, options });
    return { ok: true, text: async () => '{"id":"saved"}' };
  });
  const calls = [
    () => submit.submitEmotionInput({ memo: 'Aの入力' }, { expectedUserId: 'A' }),
    () => piece.requestPiecePreview(saved, options),
    () => piece.requestPieceSave({ ...preview, piece_text_hash: 'a'.repeat(64),
      content_payload_hash: 'b'.repeat(64), visual_recipe_hash: 'c'.repeat(64) }, options),
    () => piece.requestPiecePreviewCancellation(preview, { expectedUserId: 'A' }),
  ];
  for (const call of calls) {
    for (const session of [{ user: { id: 'B' }, access_token: 'B-token' }, null]) {
      finishSession = null;
      const pending = call();
      assert.equal(typeof finishSession, 'function', 'each write must check the current session');
      finishSession({ data: { session } });
      await assert.rejects(pending, call === calls[0]
        ? { name: 'AccountChangedError' }
        : { name: 'PieceApiError', code: 'PIECE_AUTH_REQUIRED' });
    }
  }
  assert.equal(sent.length, 0);
  const valid = calls[0]();
  finishSession({ data: { session: { user: { id: 'A' }, access_token: 'A-refreshed-token' } } });
  assert.deepEqual(await valid, { id: 'saved' });
  assert.equal(sent[0].options.headers.Authorization, 'Bearer A-refreshed-token');
  assert.equal(sent[0].options.body, '{"memo":"Aの入力"}');
  assert.equal(Object.hasOwn(sent[0].options, 'expectedUserId'), false);
  const legacy = client.getAccessToken(); finishSession({ data: { session: null } });
  assert.equal(await legacy, null);
  const screen = fs.readFileSync(path.join(ROOT, 'screens/InputScreen.js'), 'utf8');
  for (const call of ['submitEmotionInput(payload']) {
    assert.ok(screen.includes(`${call}, { expectedUserId: requestOwner.id })`));
  }
});

async function mount(api, enabled = true, subscriptionTier = "plus") {
  const { useEmlisThread } = load('screens/input/useEmlisThread.js', {
    '../../lib/api/emlisThreadApi': { emlisThreadApi: api },
    '../../AppRuntimeContext': { useAppRuntime: () => ({ isFeatureEnabled: () => false }) },
  });
  let value, root;
  function Harness({ userId, tier = subscriptionTier }) { value = useEmlisThread({ userId, api, enabled, subscriptionTier: tier }); return null; }
  await act(async () => { root = Renderer.create(React.createElement(Harness, { userId: 'owner' })); });
  return { get value() { return value; }, root,
    async user(userId, tier) { await act(async () => root.update(React.createElement(Harness, { userId, tier }))); } };
}

test('plan changes release the open observation and reject a late reply until the same input is reopened', async () => {
  let completeRead, reads = 0;
  const paid = { ...initial, current_observation: { ...initial.current_observation, text: '前回のマップを踏まえた返事' } };
  const basic = { ...completed, current_observation: { ...completed.current_observation, text: '今回の記録への返事' } };
  const h = await mount({ get: async () => {
    reads += 1;
    if (reads === 2) return new Promise(resolve => { completeRead = resolve; });
    return reads === 1 ? paid : basic;
  }, answer: () => assert.fail('stale answer submitted') }, true, 'premium');
  await act(async () => h.value.open('same-input'));
  await act(async () => h.value.setDraft('前の問いへの下書き'));
  const previous = h.value;
  assert.equal(previous.dto.current_observation.text, paid.current_observation.text);
  let pending;
  await act(async () => { pending = h.value.refresh(); });
  await h.user('owner', 'free');
  assert.equal(h.value.visible, false);
  assert.equal(h.value.dto, null);
  assert.equal(h.value.draft, '');
  await act(async () => { completeRead(paid); await pending; });
  assert.equal(h.value.dto, null);
  await act(async () => h.value.open('same-input'));
  await act(async () => { previous.close(); previous.setDraft('古い質問'); await previous.sendAnswer(); });
  assert.equal(h.value.dto.current_observation.text, basic.current_observation.text);
  assert.equal(h.value.draft, '');
  assert.equal(reads, 3);
  await act(async () => h.root.unmount());
});

test('close and reopen read the saved question without skip or generation', async () => {
  let reads = 0;
  const h = await mount({ get: async () => { reads++; return initial; }, action: () => assert.fail('close must not post') });
  await act(async () => h.value.open('input'));
  await act(async () => h.value.setDraft('一時的な下書き'));
  await act(async () => h.value.close());
  assert.equal(h.value.visible, false); assert.equal(h.value.draft, '');
  await act(async () => h.value.open('input'));
  assert.equal(h.value.dto.pending_question.question_id, 'question'); assert.equal(reads, 2);
  await act(async () => h.root.unmount());
});

test('double tap sends once and saved answer clears draft', async () => {
  let finish, sends = 0, body;
  const h = await mount({ get: async () => initial, answer: async (_, payload) => {
    sends++; body = payload; return new Promise(resolve => { finish = resolve; });
  } });
  await act(async () => h.value.open('input'));
  await act(async () => h.value.setDraft('次も同じ成果を求められるようで、重かった。'));
  let pending;
  await act(async () => { pending = h.value.sendAnswer(); h.value.sendAnswer(); });
  assert.equal(sends, 1); assert.ok(body.idempotency_key); assert.equal(body.expected_revision, 3);
  assert.equal(h.value.busy, true);
  await act(async () => { finish(completed); await pending; });
  assert.equal(h.value.draft, ''); assert.equal(h.value.dto.answer_saved, true);
  await act(async () => h.root.unmount());
});

test('an answer with only invisible characters leaves the issued question open', async () => {
  const sent = [];
  const h = await mount({ get: async () => initial, answer: async (_, payload) => {
    sent.push(payload); return completed;
  } });
  await act(async () => h.value.open('input'));
  await act(async () => h.value.setDraft(' \u200b\u2060 '));
  await act(async () => h.value.sendAnswer());
  assert.deepEqual(sent, []);
  assert.equal(h.value.dto.pending_question.question_id, 'question');
  await act(async () => h.value.setDraft(' 仕事を一緒に終えました。👩‍💻 '));
  await act(async () => h.value.sendAnswer());
  assert.equal(sent[0].answer_text, ' 仕事を一緒に終えました。👩‍💻 ');
  assert.equal(h.value.dto.answer_saved, true);
  await act(async () => h.root.unmount());
});

test('unknown admission reconciles with GET before replaying identical payload', async () => {
  const sent = [];
  const h = await mount({ get: async () => initial, answer: async (_, payload) => {
    sent.push(payload); if (sent.length === 1) throw new Error('timeout'); return completed;
  } });
  await act(async () => h.value.open('input'));
  await act(async () => h.value.setDraft('回答'));
  await act(async () => h.value.sendAnswer());
  assert.equal(h.value.uncertain, true);
  await act(async () => { h.value.setDraft('別の回答'); await h.value.sendAnswer(); });
  assert.equal(sent.length, 1); assert.equal(h.value.draft, '回答');
  await act(async () => h.value.refresh());
  await act(async () => h.value.sendAnswer());
  assert.deepEqual(sent[1], sent[0]); assert.equal(h.value.draft, '');
  await act(async () => h.root.unmount());
});

test('account switch, logout and late response cannot reveal previous draft/body', async () => {
  let resolve;
  const h = await mount({ get: async () => new Promise(r => { resolve = r; }) });
  let opening;
  await act(async () => { opening = h.value.open('input'); });
  await h.user('different-owner');
  await act(async () => { resolve(initial); await opening; });
  assert.equal(h.value.dto, null); assert.equal(h.value.visible, false);
  await h.user('');
  assert.equal(h.value.draft, ''); assert.equal(await h.value.open('input'), false);
  await act(async () => h.root.unmount());
});

test('deletion/access removal clears source and answer draft', async () => {
  let gone = false;
  const h = await mount({ get: async () => { if (gone) throw Object.assign(new Error('gone'), { status: 404 }); return initial; } });
  await act(async () => h.value.open('input'));
  await act(async () => h.value.setDraft('保存しない回答'));
  gone = true;
  await act(async () => h.value.refresh());
  assert.equal(h.value.dto, null); assert.equal(h.value.draft, ''); assert.match(h.value.error, /参照できません/);
  await act(async () => h.root.unmount());
});

test('default-off hook makes no requests; whitespace/long answers cannot send', async () => {
  const disabled = await mount({ get: () => assert.fail('disabled') }, false);
  assert.equal(await disabled.value.open('input'), false);
  await act(async () => disabled.root.unmount());
  const h = await mount({ get: async () => initial, answer: () => assert.fail('invalid answer') });
  await act(async () => h.value.open('input'));
  for (const text of ['   ', 'あ'.repeat(2001)]) {
    await act(async () => h.value.setDraft(text)); await act(async () => h.value.sendAnswer());
  }
  await act(async () => h.root.unmount());
});

test('refinement failure shows old observation as historical and retry only when allowed', async () => {
  const native = Object.fromEntries(['ActivityIndicator','KeyboardAvoidingView','Modal','ScrollView','Text','TextInput','View'].map(x => [x,x]));
  Object.assign(native, { Platform: { OS: 'ios' }, StyleSheet: { create: x => x } });
  const { default: Modal } = load('screens/input/EmlisThreadModal.js', {
    'react-native': native,
    '../../components/CocolonButton': props => React.createElement('Button',props,props.children),
  });
  const failed = { ...completed, state: 'RESPONSE_FAILED', body_state: 'MEANING_UPDATED_BODY_UNAVAILABLE',
    timeline: initial.timeline.map(e => ({ ...e, is_current: false })), current_observation: null, can_retry: true };
  const actions = [];
  const thread = { visible: true, dto: failed, draft: '', action: value => actions.push(value), close: () => actions.push('close') };
  let root;
  await act(async () => { root = Renderer.create(React.createElement(Modal, { thread, colors: {} })); });
  const output = JSON.stringify(root.toJSON());
  assert.match(output, /以前の返事/); assert.doesNotMatch(output, /反映状況はまだ確認できていません/);
  assert.match(output, /意味の訂正は保存/); assert.equal(root.root.findAllByType('TextInput').length, 0);
  const retry = root.root.findAllByType('Button').find(b => b.props.children === '本文を再試行する');
  await act(async () => retry.props.onPress()); assert.deepEqual(actions, ['retry_response']);
  await act(async () => root.update(React.createElement(Modal, { thread: { ...thread, dto: { ...failed, can_retry: false } }, colors: {} })));
  assert.equal(root.root.findAllByType('Button').filter(b => b.props.children === '本文を再試行する').length, 0);
  await act(async () => root.unmount());
});

test('the current first reply uses a separate salutation and preserves the selectable reply', async () => {
  const native = Object.fromEntries(['ActivityIndicator','KeyboardAvoidingView','Modal','ScrollView','Text','TextInput','View'].map(x => [x,x]));
  Object.assign(native, { Platform: { OS: 'ios' }, StyleSheet: { create: x => x } });
  const { default: Modal, initialObservationSalutation } = load('screens/input/EmlisThreadModal.js', {
    'react-native': native,
    '../../components/CocolonButton': props => React.createElement('Button', props, props.children),
  });
  const dto = correctionDTO();
  const original = { ...dto.current_observation, kind: 'OBSERVATION', stage: 'INITIAL', round_index: 0, is_current: true };
  dto.timeline = [original];
  assert.equal(initialObservationSalutation(dto, 'ゲスト'), '');
  assert.equal(initialObservationSalutation(dto, 'ミナ'), 'ミナさん、');
  let root;
  const thread = { visible: true, dto, draft: '' };
  await act(async () => { root = Renderer.create(React.createElement(Modal, { thread, colors: {}, displayName: 'ミナさん' })); });
  const name = root.root.findAllByType('Text').filter(x => x.props.children === 'ミナさん、');
  assert.equal(name.length, 1);
  assert.equal(name[0].props.selectable, undefined);
  assert.ok(root.root.findAllByType('Text').some(x => x.props.selectable && x.props.children === original.text));
  for (const [stage, round] of [['REFINED', 1], ['CORRECTED', 0], ['INITIAL', 1]]) {
    const event = { ...original, stage, round_index: round };
    assert.equal(initialObservationSalutation({ ...dto, timeline: [event] }, 'ミナ'), '');
  }
  await act(async () => root.unmount());
});

test('original record fallback keeps thought and action labels paired with their exact source text', async () => {
  const native = Object.fromEntries(['ActivityIndicator','KeyboardAvoidingView','Modal','ScrollView','Text','TextInput','View'].map(x => [x,x]));
  Object.assign(native, { Platform: { OS: 'ios' }, StyleSheet: { create: x => x } });
  const { default: Modal } = load('screens/input/EmlisThreadModal.js', {
    'react-native': native,
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' },
    '../../components/CocolonButton': props => React.createElement('Button', props, props.children),
  });
  const thought = ' 迷いは残っています。\nまだ決めていません。 ';
  const action = '昨日、相談しました。\n今日は返事を送りませんでした。';
  const labels = ['考えたこと・感じたこと', '出来事・行動'];
  for (const original of [
    { memo: thought, memo_action: action },
    { memo: thought, memo_action: '' },
    { memo: '', memo_action: action },
    { memo: '', memo_action: '' },
  ]) {
    const before = JSON.stringify(original);
    const dto = { state: 'NOT_CREATED', original: { id: 'input', ...original }, timeline: [], can_write: false };
    const originalBeforeRender = JSON.stringify(dto.original);
    const thread = { visible: true, dto, draft: '', close() {} };
    let root;
    await act(async () => { root = Renderer.create(React.createElement(Modal, { thread, colors: {} })); });
    const texts = root.root.findAllByType('Text');
    for (const [field, label] of [['memo', labels[0]], ['memo_action', labels[1]]]) {
      const matchingLabels = texts.filter(node => node.props.children === label);
      assert.equal(matchingLabels.length, original[field] ? 1 : 0);
      if (!original[field]) continue;
      const body = texts.find(node => node.props.children === original[field]);
      assert.ok(body, `${field} must keep its exact original value`);
      assert.equal(body.props.selectable, true);
      assert.equal(matchingLabels[0].parent, body.parent, `${field} must stay paired with its own label`);
      assert.deepEqual(body.parent.findAllByType('Text').map(node => node.props.children), [label, original[field]]);
    }
    assert.equal(JSON.stringify(original), before);
    assert.equal(JSON.stringify(dto.original), originalBeforeRender);
    await act(async () => root.update(React.createElement(Modal, {
      thread: { ...thread, dto: { ...dto, state: 'COMPLETED', current_observation: { text: '保存済みの応答' } } }, colors: {},
    })));
    assert.equal(root.root.findAllByType('Text').filter(node => labels.includes(node.props.children)).length, 0,
      'normal response keeps the existing response-only display');
    await act(async () => root.unmount());
  }
});

test('SelfInsight hides follower notification and retains the save action', async t => {
  const Action = load('screens/input/InputActionArea.js', {
    'react-native': { Platform: { OS: 'ios' }, Text: 'Text', View: 'View' },
    'react-native-vector-icons/Ionicons': 'Icon',
    '../../components/CocolonButton': 'Button',
    '../../components/CocolonSwitch': 'Switch',
  }).default;
  let root, saved = 0;
  t.after(async () => { if (root) await act(async () => root.unmount()); });
  const props = { canSubmit: true, handleOk: () => saved++, colors: {}, styles: {} };
  await act(async () => { root = Renderer.create(React.createElement(Action, props)); });
  assert.equal(root.root.findAllByType('Switch').length, 1);
  await act(async () => root.update(React.createElement(Action, { ...props, isSelfInsightSelected: true })));
  assert.equal(root.root.findAllByType('Switch').length, 0);
  await act(async () => root.root.findByType('Button').props.onPress());
  assert.equal(saved, 1);
  await act(async () => root.update(React.createElement(Action, props)));
  assert.equal(root.root.findAllByType('Switch').length, 1);
});

test('a fallback SelfInsight receipt labels the record without ranking it as a feeling', () => {
  const { buildInputFeedbackEmotionMeta } = load('screens/input/inputFeedbackModel.js', {
    './inputOptions': load('screens/input/inputOptions.js'),
  });
  assert.deepEqual(buildInputFeedbackEmotionMeta([{ type: '自己理解', strength: 'medium' }]), {
    emotionSummary: '記録の種類：自己理解', dominantSummary: '', dominantLabel: '',
  });
});

test('real input sections expose all nine scenes, fifteen emotion strengths and distinct text controls', async t => {
  const native = { Text: 'Text', TextInput: 'TextInput', View: 'View',
    useWindowDimensions: () => ({ width: 390, fontScale: 1 }),
    StyleSheet: { flatten: value => Object.assign({}, ...[value].flat().filter(Boolean)) } };
  const options = load('screens/input/inputOptions.js');
  const common = { 'react-native': native, 'react-native-vector-icons/Ionicons': 'Icon',
    '../../components/CocolonPressable': 'Pressable', './inputOptions': options };
  const Emotion = load('screens/input/InputEmotionSection.js', common).default;
  const Category = load('screens/input/InputCategorySection.js', common).default;
  const Memo = load('screens/input/InputMemoSection.js', {
    ...common, './inputLayoutModel': load('screens/input/inputLayoutModel.js'),
  }).default;
  const emotions = ['喜び', '悲しみ', '怒り', '不安', '平穏'];
  const categories = ['生活', '仕事', '趣味', '人間関係', '恋愛', '健康', '学習', '価値観', '人生'];
  const changedStrengths = [], toggledCategories = [];
  let root;
  t.after(async () => { if (root) await act(async () => root.unmount()); });
  const emotionProps = { selectedEmotions: emotions.map(type => ({ type, strength: 'medium' })),
    isSelfInsightSelected: false, toggleEmotion() {}, changeStrength: (...args) => changedStrengths.push(args),
    strengthRowRefs: { current: {} }, styles: {}, colors: {} };
  await act(async () => { root = Renderer.create(React.createElement(Emotion, emotionProps)); });
  for (const emotion of emotions) {
    assert.equal(root.root.findByProps({ accessibilityLabel: emotion }).props.disabled, false);
    for (const [strength, label] of [['weak', '弱'], ['medium', '中'], ['strong', '強']]) {
      const button = root.root.findByProps({ accessibilityLabel: `${emotion}の強さ：${label}` });
      assert.equal(button.props.accessibilityState.selected, strength === 'medium');
      await act(async () => button.props.onPress());
    }
  }
  assert.deepEqual(changedStrengths, emotions.flatMap(emotion =>
    ['weak', 'medium', 'strong'].map(strength => [emotion, strength])));
  await act(async () => root.update(React.createElement(Emotion, { ...emotionProps,
    selectedEmotions: [{ type: '自己理解', strength: 'medium' }], isSelfInsightSelected: true })));
  assert.equal(root.root.findAllByType('Pressable').filter(node => /の強さ：/.test(node.props.accessibilityLabel)).length, 0);
  assert.equal(root.root.findByProps({ accessibilityLabel: '自己理解' }).props.accessibilityState.selected, true);
  for (const emotion of emotions) assert.equal(root.root.findByProps({ accessibilityLabel: emotion }).props.disabled, true);

  const categoryProps = { hasMemoInput: true, hasSelectedCategories: true, selectedCategories: categories,
    toggleCategory: value => toggledCategories.push(value), styles: {} };
  await act(async () => root.update(React.createElement(Category, categoryProps)));
  assert.deepEqual(root.root.findAllByType('Pressable').map(node => node.props.accessibilityLabel),
    categories.map(category => `${category}カテゴリを選択する`));
  for (const category of categories) {
    const button = root.root.findByProps({ accessibilityLabel: `${category}カテゴリを選択する` });
    assert.equal(button.props.disabled, false);
    assert.equal(button.props.accessibilityState.selected, true);
    await act(async () => button.props.onPress());
  }
  assert.deepEqual(toggledCategories, categories);
  const warning = 'カテゴリを１つ以上選択してください。';
  const requiredWarning = () => root.root.findAllByType('Text').map(node => node.props.children).includes(warning);
  assert.equal(requiredWarning(), false);
  const unselected = { ...categoryProps, hasSelectedCategories: false, selectedCategories: [] };
  await act(async () => root.update(React.createElement(Category, unselected)));
  assert.equal(requiredWarning(), true);
  await act(async () => root.update(React.createElement(Category, { ...unselected, hasMemoInput: false })));
  assert.equal(requiredWarning(), false);
  assert.ok(root.root.findAllByType('Pressable').every(node => node.props.disabled));

  const writes = [];
  const thought = ' 考えました。\nまだ決めていません。 ', action = '声をかけました。\n返事は送りませんでした。';
  const memoProps = { memo: thought, memoAction: action, setMemo: value => writes.push(['memo', value]),
    setMemoAction: value => writes.push(['memo_action', value]), inputMaxHeight: 520,
    memoInputRef: { current: null }, memoActionInputRef: { current: null },
    lastFocusTargetRef: { current: null }, memoFocusedRef: { current: false }, focusedFieldRef: { current: null },
    setActiveField() {}, scheduleScrollToFocusedInput() {}, updateMemoInputVisibleHeight() {}, styles: {}, colors: {} };
  await act(async () => root.update(React.createElement(Memo, { ...memoProps, activeField: 'memo' })));
  const thoughtInput = root.root.findByProps({ accessibilityLabel: '考えたこと・感じたこと（必須）' });
  assert.equal(thoughtInput.type, 'TextInput'); assert.equal(thoughtInput.props.defaultValue, thought);
  await act(async () => thoughtInput.props.onChangeText(thought));
  assert.equal(root.root.findByProps({ accessibilityLabel: '出来事・行動（任意）を入力する' }).type, 'Pressable');
  await act(async () => root.update(React.createElement(Memo, { ...memoProps, activeField: 'memoAction' })));
  const actionInput = root.root.findByProps({ accessibilityLabel: '出来事・行動（任意）' });
  assert.equal(actionInput.type, 'TextInput'); assert.equal(actionInput.props.defaultValue, action);
  await act(async () => actionInput.props.onChangeText(action));
  assert.deepEqual(writes, [['memo', thought], ['memo_action', action]]);
});

test('both memo fields keep paragraphs and spaces after leaving edit mode', async t => {
  const Memo = load('screens/input/InputMemoSection.js', {
    'react-native': { Text: 'Text', TextInput: 'TextInput', View: 'View' },
    'react-native-vector-icons/Ionicons': 'Icon', '../../components/CocolonPressable': 'Pressable',
    './inputLayoutModel': load('screens/input/inputLayoutModel.js'),
  }).default;
  const requestAnimationFrame = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = callback => { callback(); return 1; };
  t.after(() => {
    if (requestAnimationFrame === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = requestAnimationFrame;
  });
  const thought = '　考えたこと  一つ目。\n\n  次に考えたこと。\n最後の段落です。　';
  const action = '  最初の出来事です。\n　\n\t次にしたこと。\n';
  const fieldLabels = { memo: '考えたこと・感じたこと（必須）', memoAction: '出来事・行動（任意）' };
  const inputRef = { current: null };
  const memoFieldProps = { inputMaxHeight: 520, memoInputRef: inputRef, memoActionInputRef: inputRef,
    lastFocusTargetRef: { current: null }, memoFocusedRef: { current: false }, focusedFieldRef: { current: null },
    styles: {}, colors: {} };
  function Form() {
    const [activeField, setActiveField] = React.useState(null);
    const [memo, setMemo] = React.useState('');
    const [memoAction, setMemoAction] = React.useState('');
    return React.createElement(Memo, { ...memoFieldProps, activeField, setActiveField, memo, setMemo, memoAction, setMemoAction });
  }
  let root;
  t.after(async () => { if (root) await act(async () => root.unmount()); });
  await act(async () => { root = Renderer.create(React.createElement(Form)); });
  for (const [field, value] of [['memo', thought], ['memoAction', action]]) {
    const label = fieldLabels[field];
    const card = () => root.root.findByProps({ accessibilityLabel: `${label}を入力する` });
    const editor = () => root.root.findByProps({ accessibilityLabel: label });
    assert.equal(card().findByType('Text').props.children, 'ここに書いてください。');
    await act(async () => card().props.onPress());
    await act(async () => editor().props.onChangeText(value));
    await act(async () => editor().props.onBlur());
    const preview = card().findByType('Text');
    assert.equal(preview.props.children, value);
    assert.equal(preview.props.numberOfLines, undefined);
    await act(async () => card().props.onPress());
    assert.equal(editor().props.defaultValue, value);
    await act(async () => editor().props.onChangeText(' \n\t　'));
    await act(async () => editor().props.onBlur());
    assert.equal(card().findByType('Text').props.children, 'ここに書いてください。');
    await act(async () => card().props.onPress());
    assert.equal(editor().props.defaultValue, ' \n\t　');
    await act(async () => editor().props.onBlur());
  }
});

test('dedicated API drops source-bearing error bodies and keeps auth on', async () => {
  let options;
  const { emlisThreadApi } = load('lib/api/emlisThreadApi.js', {
    '../apiClient': { apiFetch: async (_, opts) => { options = opts; return {
      ok: false, status: 503, json: () => assert.fail('must not read private error'),
    }; } },
  });
  await assert.rejects(emlisThreadApi.answer('thread', { answer_text: 'synthetic' }), error => {
    assert.equal(error.message, 'emlis_thread_request_failed'); assert.equal(error.body, undefined); return true;
  });
  assert.notEqual(options.auth, false); assert.equal(options.method, 'POST');
});

test('changed native screens and question panel transpile', () => {
  for (const name of ['screens/InputScreen.js','screens/AnalysisHistoryScreen.js','screens/input/EmlisThreadModal.js']) {
    assert.ok(babel.transformSync(fs.readFileSync(path.join(ROOT,name),'utf8'), {
      configFile:false,babelrc:false,presets:[require.resolve('@babel/preset-react')],
    }).code);
  }
});

test('round two draft and uncertain answer survive round one receipt', async () => {
  const roundTwo = { ...initial, revision: 8, answer_saved: true, pending_question: { question_id: 'question-2' },
    timeline: [...initial.timeline, {event_id:'answer-1',kind:'ANSWER',question_id:'question',text:'前の回答'}] };
  let saved = roundTwo;
  const h = await mount({ get: async () => saved, answer: async () => { throw Error('timeout'); } });
  await act(async () => h.value.open('input')); await act(async () => h.value.setDraft('二つ目の回答'));
  await act(async () => h.value.refresh()); assert.equal(h.value.draft,'二つ目の回答');
  await act(async () => h.value.sendAnswer()); await act(async () => h.value.refresh());
  assert.equal(h.value.uncertain,true);assert.equal(h.value.draft,'二つ目の回答');
  saved = {...roundTwo,revision:11,pending_question:null,timeline:[...roundTwo.timeline,{event_id:'answer-2',kind:'ANSWER',question_id:'question-2',text:'二つ目の回答'}]};
  await act(async () => h.value.refresh());assert.equal(h.value.uncertain,false);assert.equal(h.value.draft,'');
  await act(async () => h.root.unmount());
});

test('continue is a deliberate action and frame feedback has its own replay key', async () => {
  const waiting={...completed,state:'AWAITING_CONTINUE',can_continue:true};const sent=[];
  const h=await mount({get:async()=>waiting, action:async(_,p)=>{sent.push(p);return {...initial,pending_question:{question_id:'question-2'}};},
    frame:async(_,p)=>{sent.push(p);return waiting;}});
  await act(async()=>h.value.open('input'));assert.equal(sent.length,0);
  await act(async()=>h.value.action('continue'));assert.equal(sent[0].action,'continue');assert.equal(sent[0].question_id,undefined);
  await act(async()=>h.value.updateFrame({frame_ref:'frame-version'},'REVISED','私の受け止め'));
  assert.equal(sent[1].frame_ref,'frame-version');assert.equal(sent[1].correction_text,'私の受け止め');
  assert.notEqual(sent[0].idempotency_key,sent[1].idempotency_key);
  await act(async()=>h.root.unmount());
});

test('frame editor submits an explicit revision and keeps continuation separate', async () => {
  const native=Object.fromEntries(['ActivityIndicator','KeyboardAvoidingView','Modal','ScrollView','Text','TextInput','View'].map(x=>[x,x]));
  Object.assign(native,{Platform:{OS:'ios'},StyleSheet:{create:x=>x}});
  const {default:Modal,threadStatus}=load('screens/input/EmlisThreadModal.js',{'react-native':native,
    '../../components/CocolonButton':p=>React.createElement('Button',p,p.children), ...correctionUiEnabled });
  const calls=[];const frame={frame_key:'frame',frame_ref:'version',recorded_at:'2026-09-10T00:00:00Z',trigger:'褒められた',received_meaning:'重かった',status:'TENTATIVE'};
  const thread={visible:true,dto:{...completed,interpretive_frames:[frame]},draft:'',updateFrame:async(...args)=>{calls.push(args);return true;}};
  let root;await act(async()=>{root=Renderer.create(React.createElement(Modal,{thread,colors:{}}));});
  const button=label=>root.root.findAllByType('Button').find(x=>x.props.children===label);
  await act(async()=>button('理解を直す').props.onPress());
  await act(async()=>root.root.findByType('TextInput').props.onChangeText('怖かった'));
  await act(async()=>button('訂正を保存').props.onPress());assert.equal(calls[0][1],'REVISED');assert.equal(calls[0][2],'怖かった');
  assert.doesNotMatch(threadStatus({...completed,state:'AWAITING_CONTINUE',can_continue:false}),/続けられます/);
  await act(async()=>root.unmount());
});

test('context changes show saved history without a status notice', async () => {
  const native = Object.fromEntries(['ActivityIndicator', 'KeyboardAvoidingView', 'Modal', 'ScrollView', 'Text', 'TextInput', 'View'].map(name => [name, name]));
  Object.assign(native, { Platform: { OS: 'ios' }, StyleSheet: { create: styles => styles } });
  const { default: Modal, threadStatus } = load('screens/input/EmlisThreadModal.js', {
    'react-native': native,
    '../../components/CocolonButton': () => null,
  });
  const changed = { ...completed, body_state: 'CONTEXT_CHANGED', current_observation: null };
  const saved = { ...changed, timeline: [{ event_id: 'observation', kind: 'OBSERVATION', text: '保存された返事' }] };
  assert.equal(threadStatus({ ...changed, timeline: [] }), '');
  assert.equal(threadStatus(saved), '');
  let root;
  await act(async () => { root = Renderer.create(React.createElement(Modal, { thread: { visible: true, dto: saved }, colors: {} })); });
  const labels = root.root.findAllByType('Text').map(node => node.props.children);
  assert.ok(labels.includes('以前の返事'));
  assert.ok(labels.includes('保存された返事'));
  await act(async () => root.unmount());
});

test('NOT_CREATED falls back, unknown GET retains reconciliation, and saved thread opens', async () => {
  let result={...initial,state:'NOT_CREATED',thread_id:null};let fail=false;
  const h=await mount({get:async()=>{if(fail)throw Error('timeout');return result;}});
  let opened;await act(async()=>{opened=await h.value.open('input');});assert.equal(opened,false);assert.equal(h.value.visible,false);
  fail=true;await act(async()=>{opened=await h.value.open('input');});assert.equal(opened,true);assert.equal(h.value.visible,true);assert.equal(h.value.dto,null);
  fail=false;result=initial;await act(async()=>h.value.refresh());assert.equal(h.value.dto,initial);
  await act(async()=>h.root.unmount());
});

test('read-only preserves body and pending answer without any mutation call', async () => {
  const dto={...initial,can_write:false,can_retry:false,can_continue:false};
  const noWrite=()=>assert.fail('write while paused');
  const h=await mount({get:async()=>dto,answer:noWrite,action:noWrite,frame:noWrite});
  await act(async()=>h.value.open('input'));await act(async()=>h.value.setDraft('下書き'));
  await act(async()=>{h.value.sendAnswer();h.value.action('skip');h.value.action('continue');h.value.updateFrame({frame_ref:'x'},'REJECTED');});
  assert.equal(h.value.dto,dto);assert.equal(h.value.draft,'下書き');
  await act(async()=>h.root.unmount());
});

test('definite conflict permits a new revision after GET while timeout retains its original key', async () => {
  const sent=[];let current=initial;
  const h=await mount({get:async()=>current,answer:async(_,p)=>{sent.push(p);if(sent.length===1)throw Object.assign(Error('conflict'),{status:409});return completed;}});
  await act(async()=>h.value.open('input'));await act(async()=>h.value.setDraft('回答'));
  await act(async()=>h.value.sendAnswer());assert.equal(h.value.uncertain,false);assert.equal(h.value.rejected,true);
  await act(async()=>h.value.sendAnswer());assert.equal(sent.length,1);
  current={...initial,revision:4};await act(async()=>h.value.refresh());await act(async()=>h.value.sendAnswer());
  assert.equal(sent[1].expected_revision,4);assert.notEqual(sent[1].idempotency_key,sent[0].idempotency_key);
  await act(async()=>h.root.unmount());
});

test('release runtime bootstrap enables reader; default and failed initial load stay off', async () => {
  let payload={feature_flags:{emlis_threads_enabled:true}},fail=false;
  const runtime=load('AppRuntimeContext.js',{'react-native': { AppState: { currentState: 'active', addEventListener: () => ({ remove() {} }) } }, './lib/supabase': { supabase: { auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }, './features/piece/pieceRuntime': load('features/piece/pieceRuntime.js'), './lib/apiClient':{apiGet:async()=>{if(fail)throw Error('offline');return payload;}}},false);
  const api={get:async()=>initial};
  const {useEmlisThread}=load('screens/input/useEmlisThread.js',{'../../lib/api/emlisThreadApi':{emlisThreadApi:api},'../../AppRuntimeContext':runtime},false);
  let value,control,root;
  function Harness(){control=runtime.useAppRuntime();value=useEmlisThread({userId:'owner'});return null;}
  await act(async()=>{root=Renderer.create(React.createElement(runtime.AppRuntimeProvider,null,React.createElement(Harness)));});
  assert.equal(value.enabled,false);fail=true;await act(async()=>{await assert.rejects(control.refreshAppRuntime());});assert.equal(value.enabled,false);
  fail=false;await act(async()=>control.refreshAppRuntime());assert.equal(value.enabled,true);
  await act(async()=>value.open('input'));assert.equal(value.dto,initial);
  payload={feature_flags:{emlis_threads_enabled:false}};await act(async()=>control.refreshAppRuntime());assert.equal(value.enabled,false);assert.equal(value.dto,null);
  await act(async()=>root.unmount());
});

test('current response leads with two footer choices and no history or saved-state buttons', async () => {
  const native=Object.fromEntries(['ActivityIndicator','KeyboardAvoidingView','Modal','ScrollView','Text','TextInput','View'].map(x=>[x,x]));
  Object.assign(native,{Platform:{OS:'ios'},StyleSheet:{create:x=>x}});
  const {default:Modal}=load('screens/input/EmlisThreadModal.js',{'react-native':native,'../../components/CocolonButton':p=>React.createElement('Button',p,p.children)});
  const thread={visible:true,dto:completed,draft:''};let root;
  await act(async()=>{root=Renderer.create(React.createElement(Modal,{thread,colors:{}}));});
  let out=JSON.stringify(root.toJSON());assert.match(out,/更新した観測/);assert.doesNotMatch(out,/初回の観測/);
  assert.deepEqual(root.root.findAllByType('Button').map(b=>b.props.children), ['ピースの作成', '閉じる']);
  assert.match(out,/Emlisからの応答/);assert.match(out,/応答内容/);
  assert.doesNotMatch(out,/元の記録とこれまでのやり取り|保存状況を確認|この記録へのEmlisの返事です。/);
  await act(async()=>root.unmount());
});

test('account changes remount private tab state; old hook callbacks cannot mutate the new owner', async () => {
  let session={user:{id:'A'}},mounts=0;
  const unread = load('UnreadContext.js', {
    './lib/compat/legacyWireContracts': load('lib/compat/legacyWireContracts.js'),
  });
  let setUnread;
  function Tabs(){
    const [privateDraft]=React.useState(()=>`private-${session.user.id}-${++mounts}`);
    const { getFeatureUnread, setUnread: updateUnread } = unread.useUnread();
    setUnread = updateUnread;
    return React.createElement('Tabs',{privateDraft, hasUnread: getFeatureUnread('Settings', 'notices')});
  }
  const {default:Root}=load('navigation/RootNavigator.js',{
    'react-native':{ActivityIndicator:'Spinner',View:'View'},'../AuthContext':{useAuth:()=>({session})},
    '../AuthScreen':()=>null,'../runtime/AppStartupLoadingView':()=>null,'../SubscriptionContext':{useSubscription:()=>({subscriptionBootstrapLoaded:false})},
    '../TutorialContext':{useTutorial:()=>({tutorialResetToken:0,tutorialFlagsLoaded:true,tutorialIntroSeen:true})},
    '../screens/EmlisTutorialScreen':()=>null,'./MainTabs':Tabs,'../UnreadContext':unread,
    '../lib/iap/iapService':{startIapPurchaseObserver:async()=>{},stopIapPurchaseObserver:()=>{}},
    '../lib/pushToken':{syncPushTokenOnce:async()=>{},startPushTokenSync:()=>()=>{}},
    '../features/home/deepInsightAccess':load('features/home/deepInsightAccess.js',{
      '../../lib/subscriptionUiAvailability':{PREMIUM_UI_ENABLED:false},
    }),
    '../lib/monitoring':{captureClientError:()=>{}},'./navigationRef':{
      tryOpenRouteIfPending:()=>{},setNotificationNavigationOwner:()=>{},setDeepInsightNotificationAccess:()=>{},
    },
  });
  let root;await act(async()=>{root=Renderer.create(React.createElement(Root));});assert.equal(root.root.findByType('Tabs').props.privateDraft,'private-A-1');
  const setUnreadA = setUnread;
  await act(async () => setUnreadA('Settings', 'notices', true));
  assert.equal(root.root.findByType('Tabs').props.hasUnread, true);
  session={user:{id:'B'}};await act(async()=>root.update(React.createElement(Root)));assert.equal(root.root.findByType('Tabs').props.privateDraft,'private-B-2');
  await act(async () => setUnreadA('Settings', 'notices', true));
  assert.equal(root.root.findByType('Tabs').props.hasUnread, false);
  await act(async()=>root.unmount());
  const h=await mount({get:async()=>initial,answer:()=>assert.fail('old callback sent')});
  await act(async()=>h.value.open('input'));await act(async()=>h.value.setDraft('Aの下書き'));const old=h.value;
  await h.user('B');await act(async()=>h.value.open('input'));await act(async()=>h.value.setDraft('Bの下書き'));
  await act(async()=>{old.setDraft('古い値');old.sendAnswer();old.action('skip');});assert.equal(h.value.draft,'Bの下書き');assert.equal(h.value.uncertain,false);
  await act(async()=>h.root.unmount());
});

test('root observes the authenticated account and requests a fresh provider read on verified purchase', async () => {
  let auth = { session: { user: { id: 'A' } }, authOwnerGeneration: 1 };
  const lifecycle = [], refreshes = [];
  const refreshTier = async options => refreshes.push(options);
  const observer = {
    startIapPurchaseObserver: async options => lifecycle.push(options),
    stopIapPurchaseObserver: () => lifecycle.push('stop'),
  };
  const { default: Root } = load('navigation/RootNavigator.js', {
    'react-native': {}, '../AuthContext': { useAuth: () => auth }, '../AuthScreen': () => null,
    '../SubscriptionContext': { useSubscription: () => ({ subscriptionBootstrapLoaded: true, refreshTier }) },
    '../TutorialContext': { useTutorial: () => ({ tutorialFlagsLoaded: true, tutorialIntroSeen: true }) },
    '../screens/EmlisTutorialScreen': () => null, '../UnreadContext': { UnreadProvider: p => p.children },
    '../lib/iap/iapService': observer, '../lib/pushToken': { syncPushTokenOnce: async () => {}, startPushTokenSync: () => {} },
    '../lib/monitoring': { captureClientError: () => {} },
    './navigationRef': { setDeepInsightNotificationAccess() {}, setNotificationNavigationOwner() {}, tryOpenRouteIfPending() {} },
    '../features/home/deepInsightAccess': { getDeepInsightTier: () => 'free' },
    '../runtime/AppStartupLoadingView': () => null, './MainTabs': () => null,
  });
  let root;
  await act(async () => { root = Renderer.create(React.createElement(Root)); });
  assert.equal(lifecycle.length, 1);
  assert.equal(lifecycle[0].expectedUserId, 'A');
  const afterStoreVerification = { expectedUserId: 'A', signal: new AbortController().signal };
  await act(async () => lifecycle[0].onVerifiedPurchase(afterStoreVerification));
  assert.deepEqual(refreshes, [{ force: true, afterStoreVerification }]);

  auth = { session: { user: { id: 'B' } }, authOwnerGeneration: 2 };
  await act(async () => root.update(React.createElement(Root)));
  auth = { ...auth, authOwnerGeneration: 4 };
  await act(async () => root.update(React.createElement(Root)));
  await act(async () => root.unmount());
  assert.deepEqual(lifecycle.map(step => step.expectedUserId ?? step), ['A', 'stop', 'B', 'stop', 'B', 'stop']);
});

test('unknown ACK labels the cached body as last confirmed, never current', async () => {
  const native=Object.fromEntries(['ActivityIndicator','KeyboardAvoidingView','Modal','ScrollView','Text','TextInput','View'].map(x=>[x,x]));Object.assign(native,{Platform:{OS:'ios'},StyleSheet:{create:x=>x}});
  const {default:Modal}=load('screens/input/EmlisThreadModal.js',{'react-native':native,'../../components/CocolonButton':p=>React.createElement('Button',p,p.children)});
  let root;const thread={visible:true,dto:completed,draft:'',uncertain:true};
  await act(async()=>{root=Renderer.create(React.createElement(Modal,{thread,colors:{}}));});
  let out=JSON.stringify(root.toJSON());assert.match(out,/前回確認した内容/);assert.match(out,/反映状況はまだ確認できていません/);
  await act(async()=>root.update(React.createElement(Modal,{thread:{...thread,uncertain:false},colors:{}})));out=JSON.stringify(root.toJSON());assert.match(out,/応答内容/);assert.doesNotMatch(out,/反映状況はまだ確認できていません/);
  await act(async()=>root.update(React.createElement(Modal,{thread:{...thread,uncertain:false,busy:true},colors:{}})));out=JSON.stringify(root.toJSON());assert.match(out,/前回確認した内容/);assert.match(out,/反映状況はまだ確認できていません/);
  await act(async()=>root.unmount());
});

for (const configuredBase of [null, 'https://emlis-development.invalid///']) {
  test(`history and saved Emlis use one API origin (${configuredBase ? 'development' : 'default'})`, async t => {
    const wire = load('lib/compat/legacyWireContracts.js');
    for (const key of wire.RUNTIME_COMPAT_ENV.apiBaseUrlKeys) {
      const saved = process.env[key];
      t.after(() => { if (saved === undefined) delete process.env[key]; else process.env[key] = saved; });
      delete process.env[key];
    }
    if (configuredBase) process.env.EXPO_PUBLIC_API_BASE_URL = configuredBase;
    const expectedBase = configuredBase ? 'https://emlis-development.invalid' : 'https://mashos-api.onrender.com';
    const session = { user: { id: 'owner' }, access_token: 'synthetic-token' };
    const auth = { supabase: { auth: { getSession: async () => ({ data: { session } }) } } };
    const native = Object.fromEntries(['ActivityIndicator', 'KeyboardAvoidingView', 'Modal', 'ScrollView',
      'RefreshControl', 'SafeAreaView', 'Text', 'TextInput', 'TouchableOpacity', 'View'].map(x => [x, x]));
    let confirmDelete;
    Object.assign(native, { Platform: { OS: 'ios' }, StyleSheet: { create: x => x },
      Alert: { alert: (_title, _message, buttons) => { confirmDelete = buttons.find(b => b.style === 'destructive').onPress; } },
      FlatList: ({ data, renderItem }) => React.createElement('List', null,
        data.map(item => React.createElement(React.Fragment, { key: item.id }, renderItem({ item })))),
    });
    const client = load('lib/apiClient.js', { 'react-native': native, './supabase': auth,
      './compat/legacyWireContracts': wire, './monitoring': { captureApiError: () => assert.fail('unexpected API error') } });
    assert.equal(client.API_BASE_URL, expectedBase);
    const { emlisThreadApi } = load('lib/api/emlisThreadApi.js', { '../apiClient': client });
    const threadHook = load('screens/input/useEmlisThread.js', {
      '../../lib/api/emlisThreadApi': { emlisThreadApi },
      '../../AppRuntimeContext': { useAppRuntime: () => ({ isFeatureEnabled: key => key === 'emlis_threads_enabled' }) },
    });
    const Modal = load('screens/input/EmlisThreadModal.js', { 'react-native': native,
      '../../components/CocolonButton': p => React.createElement('Button', p, p.children) }).default;
    let tier = 'premium';
    const Screen = load('screens/AnalysisHistoryScreen.js', {
      'react-native': native, 'react-native-vector-icons/Ionicons': 'Icon',
      '../components/CocolonBackButton': () => null, '../lib/supabase': auth,
      '../theme/ThemeContext': { useTheme: () => ({ themeName: 'light', colors: {} }) },
      '../ui/uiTokens': load('ui/uiTokens.js'), '../ui/applyTypographyTokens': { applyTypographyTokens: x => x },
      '../SubscriptionContext': { useSubscription: () => ({ tier, loading: false }) },
      '../lib/apiClient': client, '../lib/historyRetentionLabel': { getHistoryRetentionLabel: () => '' },
      '../AuthContext': { useAuth: () => ({ session }) }, './input/useEmlisThread': threadHook,
      './input/EmlisThreadModal': { default: Modal, __esModule: true },
      '../AppRuntimeContext': { useAppRuntime: () => ({ isFeatureEnabled: key => ['emlis_threads_enabled', 'piece_v2_preview_enabled'].includes(key) }) },
      '../features/piece/pieceRenderer': pieceRendererFor('android', {}),
    }).default;
    const row = { id: 'input', created_at: initial.original.created_at, memo: initial.original.memo, is_secret: false };
    const calls = [];
    let savedDto = { ...initial, can_write: true };
    t.mock.method(globalThis, 'fetch', async (url, options) => {
      calls.push({ url, options });
      const route = new URL(url).pathname;
      let value;
      if (route === '/emotion/history/search') value = { items: [row], meta: { has_more: false } };
      else if (route === '/emlis/threads/by-input/input') value = savedDto;
      else if (route === '/emlis/threads/thread/answers') value = savedDto = { ...completed, can_write: true };
      else if (route === '/emotion/history/input') value = {};
      else assert.fail(`unexpected route: ${route}`);
      return { ok: true, status: 200, json: async () => value, text: async () => JSON.stringify(value) };
    });
    let root;
    t.after(async () => { if (root) await act(async () => root.unmount()); });
    await act(async () => { root = Renderer.create(React.createElement(Screen)); });
    const open = () => root.root.findByProps({ accessibilityLabel: 'この記録のEmlisからの応答を開く' }).props.onPress();
    await act(async () => open());
    const reader = root.root.findByType(Modal);
    assert.equal(reader.props.pieceEnabled, true, 'history passes the enabled Piece preview flag to the reader');
    assert.equal(reader.findByType('Modal').props.visible, true);
    assert.ok(reader.findAllByType('Text').some(node => node.props.children === row.memo),
      'the reader retains the original record alongside the pending question');
    assert.match(JSON.stringify(root.toJSON()), /その時、どう感じましたか/);
    await act(async () => root.root.findByProps({ accessibilityLabel: 'Emlisへの回答' }).props.onChangeText('今は嬉しい。'));
    await act(async () => root.root.findAllByType('Button').find(b => b.props.children === '回答を送る').props.onPress());
    assert.match(JSON.stringify(root.toJSON()), /更新した観測/);
    await act(async () => root.root.findByProps({ accessibilityLabel: 'Emlisからの応答を閉じる' }).props.onPress());
    await act(async () => open());
    assert.match(JSON.stringify(root.toJSON()), /更新した観測/);
    tier = 'plus';
    await act(async () => root.update(React.createElement(Screen)));
    assert.equal(root.root.findByType('Modal').props.visible, false);
    assert.doesNotMatch(JSON.stringify(root.toJSON()), /更新した観測/);
    savedDto = {
      schema_version: initial.schema_version, state: 'NOT_CREATED',
      thread_id: null, body_state: null, can_write: false,
      can_retry: false, can_continue: false, current_observation: null,
      pending_question: null, timeline: [], interpretive_frames: [],
      original: initial.original,
    };
    const beforeMissingRead = calls.length;
    await act(async () => open());
    assert.equal(root.root.findByType('Modal').props.visible, true);
    assert.match(JSON.stringify(root.toJSON()), /この記録への返事はまだ用意されていません/);
    assert.doesNotMatch(JSON.stringify(root.toJSON()), /保存済みの本文と回答は確認できます/);
    assert.equal(root.root.findAllByProps({ accessibilityLabel: 'Emlisへの回答' }).length, 0);
    await act(async () => root.root.findByProps({ accessibilityLabel: 'Emlisからの応答を閉じる' }).props.onPress());
    await act(async () => open());
    assert.equal(root.root.findByType('Modal').props.visible, true);
    assert.equal(calls.length - beforeMissingRead, 2);
    assert.ok(calls.slice(beforeMissingRead).every(c =>
      c.options.method === 'GET' && c.url === `${expectedBase}/emlis/threads/by-input/input`));
    assert.doesNotMatch(JSON.stringify(root.toJSON()), /Secretのみ|通常のみ|lock-(open|closed)-outline/);
    await act(async () => root.root.findAllByType('TouchableOpacity').find(b =>
      b.findAllByType('Icon').some(i => i.props.name === 'trash-outline')).props.onPress());
    await act(async () => confirmDelete());
    assert.equal(root.root.findAllByProps({ accessibilityLabel: 'この記録のEmlisからの応答を開く' }).length, 0);
    assert.deepEqual(calls.map(({ url, options }) => [options.method, url]), [
      ['POST', `${expectedBase}/emotion/history/search`], ['GET', `${expectedBase}/emlis/threads/by-input/input`],
      ['POST', `${expectedBase}/emlis/threads/thread/answers`], ['GET', `${expectedBase}/emlis/threads/by-input/input`],
      ['POST', `${expectedBase}/emotion/history/search`],
      ['GET', `${expectedBase}/emlis/threads/by-input/input`], ['GET', `${expectedBase}/emlis/threads/by-input/input`],
      ['DELETE', `${expectedBase}/emotion/history/input`],
    ]);
    assert.ok(calls.every(c => c.options.headers.Authorization === 'Bearer synthetic-token'));
    const submitted = JSON.parse(calls[2].options.body);
    assert.equal(submitted.question_id, 'question'); assert.equal(submitted.answer_text, '今は嬉しい。');
    assert.equal(submitted.expected_revision, initial.revision); assert.ok(submitted.idempotency_key);
    for (const i of [0, 4]) assert.equal('secret_filter' in JSON.parse(calls[i].options.body), false);
  });
}

test('collapsed emotion history previews each entered field under its own label', async t => {
  const native = Object.fromEntries(['ActivityIndicator', 'RefreshControl', 'Text', 'TextInput',
    'TouchableOpacity', 'View'].map(name => [name, name]));
  Object.assign(native, {
    StyleSheet: { create: styles => styles },
    FlatList: ({ data, renderItem }) => React.createElement('List', null, data.map(item =>
      React.createElement('HistoryRecord', { key: item.id, recordId: item.id }, renderItem({ item })))),
  });
  const thoughtLabel = '考えたこと・感じたこと';
  const actionLabel = '出来事・行動';
  const thought = ' まだ迷いは残っています。\n次の機会に考えたいと思いました。';
  const action = '昨日、相談しました。\n今日は返事を書きました。';
  const fixtures = [
    { id: 'latest', memo: '先頭の記録' },
    { id: 'both', memo: thought, memo_action: action },
    { id: 'action', memo_action: '話を聞きに行った。' },
    { id: 'thought', memo: '少し落ち着いた。', memo_action: ' \n　' },
    { id: 'empty', memo_action: null },
  ];
  const Screen = load('screens/AnalysisHistoryScreen.js', {
    'react-native': native, 'react-native-vector-icons/Ionicons': 'Icon',
    '../components/CocolonBackButton': () => null,
    '../theme/ThemeContext': { useTheme: () => ({ themeName: 'light', colors: {} }) },
    '../ui/uiTokens': load('ui/uiTokens.js'),
    '../SubscriptionContext': { useSubscription: () => ({ tier: 'plus', loading: false }) },
    '../lib/apiClient': { apiFetch: async () => ({ ok: true, json: async () => ({
      user_id: 'owner', items: fixtures, meta: { has_more: false },
    }) }) },
    '../lib/historyRetentionLabel': { getHistoryRetentionLabel: () => '' },
    '../AuthContext': { useAuth: () => ({ session: { user: { id: 'owner' } } }) },
    './input/useEmlisThread': { useEmlisThread: () => ({ enabled: false }) }, './input/EmlisThreadModal': () => null,
    '../AppRuntimeContext': { useAppRuntime: () => ({ isFeatureEnabled: () => false }) },
  }).default;
  let root;
  t.after(async () => { if (root) await act(async () => root.unmount()); });
  await act(async () => { root = Renderer.create(React.createElement(Screen)); });

  const record = id => root.root.findByProps({ recordId: id });
  const texts = id => record(id).findAllByType('Text').map(node => node.props.children);
  const toggle = id => record(id).findAllByType('TouchableOpacity')[0];
  const bodies = () => record('both').findAllByType('Text').filter(node =>
    node.props.children === thought || node.props.children === action);
  assert.equal(toggle('both').props.accessibilityState.expanded, false);
  assert.deepEqual(texts('both').filter(Boolean), ['開く', thoughtLabel, thought, actionLabel, action]);
  assert.deepEqual(bodies().map(node => node.props.numberOfLines), [3, 3]);
  assert.deepEqual(texts('action').filter(Boolean), ['開く', actionLabel, '話を聞きに行った。']);
  assert.deepEqual(texts('thought').filter(Boolean), ['開く', thoughtLabel, '少し落ち着いた。']);
  assert.deepEqual(texts('empty').filter(Boolean), ['開く', '文章の記録なし']);

  await act(async () => toggle('both').props.onPress());
  assert.equal(toggle('both').props.accessibilityState.expanded, true);
  assert.deepEqual(bodies().map(node => [node.props.children, node.props.numberOfLines]),
    [[thought, undefined], [action, undefined]]);
  await act(async () => toggle('both').props.onPress());
  assert.equal(toggle('both').props.accessibilityState.expanded, false);
  assert.deepEqual(bodies().map(node => node.props.numberOfLines), [3, 3]);
});

test('Home emotion history reuses only its still-authorized initial page across navigation', async t => {
  let now = new Date('2026-11-26T02:00:00Z').getTime();
  t.mock.method(Date, 'now', () => now);
  let owner = 'sample-owner';
  let generation = 1;
  let tier = 'premium';
  let currentState = 'active';
  let serverValidOwner = null;
  let firstCreatedAt = new Date(now - 1000).toISOString();
  let freeBoundary = now + 50_000;
  let legacyRetention = true;
  let snapshot = { current: null };
  const calls = [];
  let releaseResponse;
  let holdNextResponse = false;
  const listeners = new Set();
  const AppState = {
    get currentState() { return currentState; },
    addEventListener(_event, fn) {
      listeners.add(fn);
      return { remove: () => listeners.delete(fn) };
    },
  };
  const changeAppState = state => {
    currentState = state;
    for (const fn of [...listeners]) fn(state);
  };
  const changes = load('lib/emotionRecordChanges.js');
  const native = Object.fromEntries(['ActivityIndicator', 'FlatList', 'Modal', 'RefreshControl',
    'Text', 'TextInput', 'TouchableOpacity', 'View'].map(name => [name, name]));
  Object.assign(native, { AppState, StyleSheet: { create: styles => styles },
    FlatList: props => React.createElement('List', props, props.ListHeaderComponent),
  });
  const row = (id, created_at = firstCreatedAt) => ({ id, created_at, memo: id });
  const apiFetch = async (route, options) => {
    assert.equal(route, '/emotion/history/search');
    assert.equal(options.expectedUserId, owner);
    assert.equal(options.signal.aborted, false);
    const payload = JSON.parse(options.body);
    calls.push(payload);
    const held = holdNextResponse;
    if (held) {
      holdNextResponse = false;
      await new Promise(resolve => { releaseResponse = resolve; });
    }
    const mode = legacyRetention
      ? { free: 'current_and_previous_month_jst', plus: 'rolling_365d', premium: 'unlimited' }[tier]
      : 'unlimited';
    return { ok: true, json: async () => ({
      user_id: serverValidOwner ?? owner,
      items: [row(payload.query || (payload.offset ? 'next-page' : held ? 'stale-page' : 'initial-page'))],
      meta: { has_more: !payload.offset, next_offset: 50,
        applied: { subscription_tier: tier, retention: { tier, mode, lt_iso: new Date(freeBoundary).toISOString() } } },
    }) };
  };
  const Screen = load('screens/AnalysisHistoryScreen.js', {
    'react-native': native, 'react-native-vector-icons/Ionicons': 'Icon',
    '../components/CocolonBackButton': () => null,
    '../theme/ThemeContext': { useTheme: () => ({ themeName: 'light', colors: {} }) },
    '../ui/uiTokens': load('ui/uiTokens.js'), '../ui/applyTypographyTokens': { applyTypographyTokens: styles => styles },
    '../SubscriptionContext': { useSubscription: () => ({ tier, loading: false }) },
    '../lib/apiClient': { apiFetch }, '../lib/historyRetentionLabel': { getHistoryRetentionLabel: () => '' },
    '../lib/emotionRecordChanges': changes,
    '../AuthContext': { useAuth: () => ({ session: { user: { id: owner } }, authOwnerGeneration: generation }) },
    './input/useEmlisThread': { useEmlisThread: () => ({ enabled: false }) }, './input/EmlisThreadModal': () => null,
    '../AppRuntimeContext': { useAppRuntime: () => ({ isFeatureEnabled: () => false }) },
    '../features/piece/pieceRenderer': pieceRendererFor('android', {}),
  }).default;
  let root;
  const close = async () => {
    if (root) await act(async () => root.unmount());
    root = undefined;
  };
  t.after(close);
  const reopen = async () => {
    await close();
    await act(async () => { root = Renderer.create(React.createElement(Screen, { historyReadSnapshot: snapshot })); });
  };
  const list = () => root.root.findByType('List');
  const ids = () => list().props.data.map(item => item.id);
  const search = () => root.root.findByType('TextInput');
  await reopen();
  assert.deepEqual(ids(), ['initial-page']);
  assert.equal(calls.length, 1);
  await reopen();
  assert.deepEqual(ids(), ['initial-page']);
  assert.equal(calls.length, 1);
  await act(async () => list().props.onEndReached());
  assert.deepEqual(ids(), ['initial-page', 'next-page']);
  assert.equal(calls.at(-1).offset, 50);
  await act(async () => search().props.onChangeText('検索語'));
  await act(async () => search().props.onSubmitEditing());
  assert.deepEqual(ids(), ['検索語']);
  await act(async () => list().props.refreshControl.props.onRefresh());
  assert.deepEqual(calls.slice(-2).map(request => request.query), ['検索語', '検索語']);
  await reopen();
  assert.deepEqual(ids(), ['initial-page']);
  assert.equal(calls.length, 5, 'explicit filtered refresh drops the separately retained default');
  changes.notifyEmotionRecordsChanged(owner);
  await reopen();
  assert.equal(calls.length, 6);
  tier = 'free';
  await reopen();
  assert.equal(calls.length, 7);
  now = freeBoundary;
  freeBoundary += 60_000;
  await reopen();
  assert.equal(calls.length, 8, 'Free calendar boundary takes precedence over the snapshot lifetime');
  tier = 'plus';
  firstCreatedAt = new Date(now - 365 * 24 * 60 * 60 * 1000 + 10).toISOString();
  await reopen();
  assert.equal(calls.length, 9);
  now += 10;
  await reopen();
  assert.equal(calls.length, 10, 'a Plus row expiry cannot be postponed until the snapshot TTL');
  tier = 'premium';
  firstCreatedAt = new Date(now).toISOString();
  await reopen();
  assert.equal(calls.length, 11);
  await act(async () => changeAppState('background'));
  assert.deepEqual(ids(), []);
  await act(async () => changeAppState('active'));
  assert.equal(calls.length, 12, 'foreground restoration reauthorizes');
  owner = 'new-owner';
  generation += 1;
  serverValidOwner = 'sample-owner';
  await reopen();
  assert.equal(calls.length, 13);
  assert.deepEqual(ids(), []);
  assert.equal(snapshot.current, null);
  serverValidOwner = null;
  await reopen();
  assert.equal(calls.length, 14);
  assert.deepEqual(ids(), ['initial-page']);
  snapshot = { current: null };
  await reopen();
  assert.equal(calls.length, 15);
  now += 60_000;
  holdNextResponse = true;
  await reopen();
  assert.equal(calls.length, 16);
  await act(async () => {
    changes.notifyEmotionRecordsChanged(owner);
    releaseResponse();
  });
  assert.equal(calls.length, 17, 'a write racing the first page causes a fresh read of the same conditions');
  assert.deepEqual(ids(), ['initial-page']);
  legacyRetention = false;
  tier = 'free';
  firstCreatedAt = '2019-11-26T02:00:00Z';
  await reopen();
  assert.equal(calls.length, 18);
  await reopen();
  assert.equal(calls.length, 18, 'all-history metadata allows the normal snapshot reuse for Free');
  await act(async () => list().props.onEndReached());
  assert.equal(calls.at(-1).offset, 50);
  assert.deepEqual(ids(), ['initial-page', 'next-page']);
  for (const [label, order] of [['古い順', 'asc'], ['新しい順', 'desc']]) {
    const button = root.root.findAllByType('TouchableOpacity').find(b =>
      b.findAllByType('Text').some(t => t.props.children === label));
    await act(async () => button.props.onPress());
    assert.equal(calls.at(-1).order, order);
    assert.equal(calls.at(-1).offset, 0);
    assert.deepEqual(ids(), ['initial-page']);
  }
  assert.ok(calls.every(c => !('secret_filter' in c)));
});

// This build regression also uses the app's existing RN / Metro dependencies.
test('RN bundle embeds only public API URLs and invalidates cached transforms on rebuild', t => {
  const { execFileSync } = require('node:child_process');
  const fixture = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'emlis-api-bundle-'));
  t.after(() => fs.rmSync(fixture, { recursive: true, force: true }));
  const buildModules = path.dirname(path.dirname(require.resolve('metro/package.json')));
  fs.mkdirSync(path.join(fixture, 'lib/compat'), { recursive: true });
  for (const file of ['babel.config.js', 'metro.config.js', 'lib/compat/legacyWireContracts.js']) {
    fs.copyFileSync(path.join(ROOT, file), path.join(fixture, file));
  }
  fs.symlinkSync(buildModules, path.join(fixture, 'node_modules'), 'dir');
  fs.writeFileSync(path.join(fixture, 'entry.js'),
    "globalThis.__emlisBase = require('./lib/compat/legacyWireContracts').readRuntimeApiBaseUrl();");
  const keys = load('lib/compat/legacyWireContracts.js').RUNTIME_COMPAT_ENV.apiBaseUrlKeys;
  const child = String.raw`
    const assert = require('node:assert/strict'), path = require('node:path'), vm = require('node:vm');
    const babel = require('@babel/core'), metro = require('metro');
    const root = process.cwd(), filename = path.join(root, 'lib/compat/legacyWireContracts.js');
    const options = { configFile: path.join(root, 'babel.config.js'), babelrc: false };
    const transformed = babel.transformFileSync(filename, options).code;
    assert.ok(!transformed.includes('not-public-api-sentinel'));
    const values = [];
    for (const runtime of [{}, { process: { env: {} } }]) {
      const module = { exports: {} };
      vm.runInNewContext(transformed, { ...runtime, module, exports: module.exports, require });
      values.push(module.exports.readRuntimeApiBaseUrl());
    }
    const unrelated = babel.transformSync('module.exports = process?.env?.PRIVATE_API_TEST;',
      { ...options, filename: path.join(root, 'unrelated.js') }).code;
    assert.ok(unrelated.includes('process'));
    assert.ok(!unrelated.includes('not-public-api-sentinel'));
    const shadowed = babel.transformSync('module.exports = process => process?.env?.PRIVATE_API_TEST;',
      { ...options, filename }).code;
    const local = { exports: {} };
    vm.runInNewContext(shadowed, { module: local });
    assert.equal(local.exports({ env: { PRIVATE_API_TEST: 'local' } }), 'local');
    (async () => {
      const config = await metro.loadConfig({ cwd: root, config: path.join(root, 'metro.config.js') });
      config.maxWorkers = 1;
      config.reporter = { update() {} };
      config.resolver.useWatchman = false;
      config.watchFolders = [...config.watchFolders, require('node:fs').realpathSync(path.join(root, 'node_modules'))];
      config.cacheStores = [new (require('metro-cache').FileStore)({ root: path.join(root, 'shared-cache') })];
      // Exercise the real transformer/cache/resolver without booting native APIs.
      config.serializer.getModulesRunBeforeMainModule = () => [];
      config.serializer.getPolyfills = () => [];
      const bundle = await metro.runBuild(config, { entry: 'entry.js', platform: 'ios', dev: false, minify: false });
      assert.ok(!bundle.code.includes('not-public-api-sentinel'));
      const runtime = {};
      vm.runInNewContext(bundle.code, runtime);
      process.stdout.write(JSON.stringify({ values, base: runtime.__emlisBase, cacheVersion: config.cacheVersion }));
    })().catch(error => { console.error(error); process.exitCode = 1; });
  `;
  const cases = [
    { values: [' https://api-build-a.invalid/// ', 'https://piece.invalid', 'https://analysis.invalid', 'https://model.invalid'], expected: 'https://api-build-a.invalid' },
    { values: [' ', 'https://piece-build-b.invalid/', 'https://analysis.invalid', 'https://model.invalid'], expected: 'https://piece-build-b.invalid' },
    { values: ['', '', 'https://analysis-build-c.invalid//', 'https://model.invalid'], expected: 'https://analysis-build-c.invalid' },
    { values: ['', '', '', 'https://model-build-d.invalid/'], expected: 'https://model-build-d.invalid' },
    { values: ['', '', '', ''], expected: 'https://mashos-api.onrender.com' },
  ];
  const cacheVersions = new Set();
  for (const scenario of cases) {
    const env = { ...process.env, NODE_PATH: buildModules, PRIVATE_API_TEST: 'not-public-api-sentinel' };
    keys.forEach((key, i) => { if (scenario.values[i]) env[key] = scenario.values[i]; else delete env[key]; });
    const result = JSON.parse(execFileSync(process.execPath, ['-'], {
      cwd: fixture, env, input: child, encoding: 'utf8', timeout: 60000,
    }));
    assert.deepEqual(result.values, [scenario.expected, scenario.expected]);
    assert.equal(result.base, scenario.expected);
    cacheVersions.add(result.cacheVersion);
  }
  assert.equal(cacheVersions.size, cases.length);
});

for (const method of ['get', 'answer', 'action', 'frame']) {
  test(`Emlis ${method} binds delayed authentication to the reader owner`, async t => {
    const sent = [];
    t.mock.method(globalThis, 'fetch', async (url, options) => {
      sent.push({ url, options });
      return { ok: true, json: async () => options.method === 'GET' ? initial : completed };
    });
    for (const outcome of ['switched', 'logged-out', 'lookup-failed', 'same-owner']) {
      let defer = false, finishSession, failSession;
      const client = load('lib/apiClient.js', {
        'react-native': { Platform: { OS: 'ios' } },
        './supabase': { supabase: { auth: { getSession: () => defer
          ? new Promise((resolve, reject) => { finishSession = resolve; failSession = reject; })
          : Promise.resolve({ data: { session: { user: { id: 'owner' }, access_token: 'initial-token' } } }) } } },
        './compat/legacyWireContracts': { readRuntimeApiBaseUrl: () => 'https://synthetic.invalid' },
        './monitoring': { captureApiError: () => assert.fail('private thread error must not be reported') },
      });
      const { emlisThreadApi } = load('lib/api/emlisThreadApi.js', { '../apiClient': client });
      const h = await mount(emlisThreadApi);
      try {
        await act(async () => h.value.open('input'));
        await act(async () => h.value.setDraft('送信前の本人の回答'));
        const before = sent.length;
        defer = true;
        let pending;
        await act(async () => {
          pending = method === 'get' ? h.value.refresh()
            : method === 'answer' ? h.value.sendAnswer()
              : method === 'action' ? h.value.action('skip')
                : h.value.updateFrame({ frame_ref: 'frame' }, 'REVISED', '本人の訂正');
        });
        assert.equal(typeof finishSession, 'function');
        assert.equal(sent.length, before);
        // Auth notification/render has not arrived yet; only getSession has changed.
        await act(async () => {
          if (outcome === 'lookup-failed') failSession(new Error('session unavailable'));
          else finishSession({ data: { session: outcome === 'logged-out' ? null : {
            user: { id: outcome === 'switched' ? 'other-owner' : 'owner' }, access_token: 'refreshed-token',
          } } });
          await pending;
        });
        if (outcome === 'same-owner') {
          assert.equal(sent.length, before + 1);
          const request = sent.at(-1);
          assert.equal(request.options.headers.Authorization, 'Bearer refreshed-token');
          assert.equal(Object.hasOwn(request.options, 'expectedUserId'), false);
          assert.equal(request.url, `https://synthetic.invalid/emlis/threads/${method === 'get' ? 'by-input/input' : `thread/${method === 'frame' ? 'frames' : method === 'answer' ? 'answers' : 'actions'}`}`);
          if (method !== 'get') {
            const body = JSON.parse(request.options.body);
            assert.equal(body.expected_revision, initial.revision);
            assert.ok(body.idempotency_key);
            if (method === 'answer') assert.equal(body.answer_text, '送信前の本人の回答');
            if (method === 'action') assert.equal(body.action, 'skip');
            if (method === 'frame') assert.equal(body.correction_text, '本人の訂正');
          }
          assert.equal(h.value.dto, method === 'get' ? initial : completed);
          assert.equal(h.value.error, '');
        } else {
          assert.equal(sent.length, before, `${outcome}: no request may use a different or missing session`);
          assert.equal(h.value.dto, null);
          assert.equal(h.value.draft, '');
          assert.equal(h.value.uncertain, false);
          assert.equal(h.value.pendingAction, false);
          assert.equal(h.value.busy, false);
          assert.ok(h.value.error);
          await act(async () => h.value.replayPending());
          assert.equal(sent.length, before);
        }
      } finally {
        await act(async () => h.root.unmount());
      }
    }
  });
}

for (const resolution of ['answered-elsewhere', 'skipped-elsewhere']) {
  test(`hook reconciliation preserves same-key unknown answer recovery after a closed question (${resolution})`, async t => {
    const native = Object.fromEntries(['ActivityIndicator', 'KeyboardAvoidingView', 'Modal', 'ScrollView',
      'Text', 'TextInput', 'View'].map(x => [x, x]));
    Object.assign(native, { Platform: { OS: 'ios' }, StyleSheet: { create: x => x } });
    const client = load('lib/apiClient.js', {
      'react-native': native,
      './supabase': { supabase: { auth: { getSession: async () => ({ data: { session: {
        user: { id: 'owner' }, access_token: 'owner-token',
      } } }) } } },
      './compat/legacyWireContracts': { readRuntimeApiBaseUrl: () => 'https://synthetic.invalid' },
      './monitoring': { captureApiError: () => assert.fail('thread error must remain private') },
    });
    const { emlisThreadApi } = load('lib/api/emlisThreadApi.js', { '../apiClient': client });
    const { useEmlisThread } = load('screens/input/useEmlisThread.js', {
      '../../lib/api/emlisThreadApi': { emlisThreadApi },
      '../../AppRuntimeContext': { useAppRuntime: () => ({ isFeatureEnabled: () => true }) },
    });
    const Modal = load('screens/input/EmlisThreadModal.js', {
      'react-native': native, '../../components/CocolonButton': p => React.createElement('Button', p, p.children),
    }).default;
    const remoteAnswer = resolution === 'answered-elsewhere';
    let saved = { ...initial, can_write: true };
    const resolved = {
      ...completed, can_write: true, state: remoteAnswer ? 'AWAITING_CONTINUE' : 'COMPLETED',
      body_state: remoteAnswer ? 'REFINED' : 'FINAL', answer_saved: remoteAnswer,
      can_continue: remoteAnswer, issued_count: 1, question_limit: 3,
      current_observation: { event_id: 'saved-body', text: remoteAnswer ? '別端末の回答を反映した観測' : '保存済みの初回観測' },
      timeline: [...initial.timeline, ...(remoteAnswer ? [{ event_id: 'remote-answer', kind: 'ANSWER',
        question_id: 'question', text: '別端末から保存した回答' }] : [])],
    };
    const calls = [];
    const answerBodies = [];
    t.mock.method(globalThis, 'fetch', async (url, options) => {
      calls.push({ url, options });
      assert.equal(options.headers.Authorization, 'Bearer owner-token');
      if (options.method === 'GET') return { ok: true, json: async () => saved };
      const body = JSON.parse(options.body);
      if (url.endsWith('/answers')) {
        answerBodies.push(options.body);
        if (answerBodies.length === 1) { saved = resolved; throw new Error('unknown response'); }
        return { ok: false, status: 409, json: () => assert.fail('private error body is not read') };
      }
      assert.ok(url.endsWith('/actions'));
      assert.equal(body.action, 'continue');
      saved = { ...resolved, state: 'AWAITING_ANSWER', revision: 7, can_continue: false, issued_count: 2,
        pending_question: { question_id: 'question-2', text: '続く質問' } };
      return { ok: true, json: async () => saved };
    });
    let thread, root;
    function Harness() {
      thread = useEmlisThread({ userId: 'owner' });
      return React.createElement(Modal, { thread, colors: {} });
    }
    const buttons = text => root.root.findAllByType('Button').filter(b => b.props.children === text);
    const press = async text => {
      assert.equal(buttons(text).length, 1, `one visible ${text} control is required`);
      assert.notEqual(buttons(text)[0].props.disabled, true);
      await act(async () => buttons(text)[0].props.onPress());
    };
    try {
      await act(async () => { root = Renderer.create(React.createElement(Harness)); });
      await act(async () => thread.open('input'));
      await act(async () => thread.setDraft('この端末で送信した回答'));
      await press('回答を送る');
      assert.equal(thread.uncertain, true);
      assert.equal(buttons('同じ回答を再送する').length, 1);
      assert.equal(buttons('同じ回答を再送する')[0].props.disabled, true);
      await act(async () => thread.refresh());
      assert.equal(thread.dto.pending_question, null);
      assert.equal(thread.uncertain, true);
      assert.equal(thread.pendingAction, false);
      assert.equal(answerBodies.length, 1, 'GET must not automatically resubmit');
      assert.equal(buttons('同じ回答を再送する').length, 1);
      assert.equal(buttons('同じ操作を再送する').length, 0);
      if (remoteAnswer) assert.equal(buttons('もう一点続ける')[0].props.disabled, true);

      saved = { ...resolved, can_write: false };
      await act(async () => thread.refresh());
      assert.equal(buttons('同じ回答を再送する')[0].props.disabled, true);
      await act(async () => buttons('同じ回答を再送する')[0].props.onPress());
      assert.equal(answerBodies.length, 1);
      saved = resolved;
      await act(async () => thread.refresh());
      await press('同じ回答を再送する');
      assert.equal(answerBodies.length, 2);
      assert.equal(answerBodies[1], answerBodies[0], 'replay must preserve question, revision, key, text and authored time');
      assert.equal(thread.uncertain, false);
      assert.equal(thread.rejected, true);
      assert.equal(thread.dto.current_observation.text, resolved.current_observation.text);
      assert.equal(saved, resolved, 'rejected replay must not overwrite the saved answer or body');
      assert.equal(buttons('同じ回答を再送する').length, 0);
      await act(async () => thread.refresh());
      assert.equal(thread.rejected, false);
      assert.equal(thread.visible, true, 'internal hook reconciliation retains the reader; UI recovery uses close/reopen');
      assert.equal(thread.dto, resolved);
      if (remoteAnswer) {
        await press('もう一点続ける');
        assert.equal(thread.dto.pending_question.question_id, 'question-2');
        assert.equal(thread.draft, '');
      }
      assert.equal(thread.busy, false);
      assert.equal(thread.uncertain, false);
      assert.equal(calls.filter(c => c.options.method === 'POST').length, remoteAnswer ? 3 : 2);
    } finally {
      if (root) await act(async () => root.unmount());
    }
  });
}

for (const readerEnabled of [true, false]) {
  test(`bootstrap retry preserves input and respects server reader flag (${readerEnabled})`, async t => {
    const priorVersion = process.env.EXPO_PUBLIC_APP_VERSION;
    process.env.EXPO_PUBLIC_APP_VERSION = '1.0.0';
    t.after(() => {
      if (priorVersion === undefined) delete process.env.EXPO_PUBLIC_APP_VERSION;
      else process.env.EXPO_PUBLIC_APP_VERSION = priorVersion;
    });
    t.mock.method(console, 'log', () => {});
    const native = Object.fromEntries(['ActivityIndicator', 'Text', 'TouchableOpacity', 'View'].map(x => [x, x]));
    Object.assign(native, { Platform: { OS: 'ios' }, Alert: { alert() {} }, AppState: { currentState: 'active', addEventListener: () => ({ remove() {} }) } });
    const client = load('lib/apiClient.js', {
      'react-native': native,
      './supabase': { supabase: { auth: { getSession: async () => ({ data: {
        session: { user: { id: 'owner' }, access_token: 'synthetic-token' },
      } }) } } },
      './compat/legacyWireContracts': { readRuntimeApiBaseUrl: () => 'https://bootstrap.invalid' },
      './monitoring': { captureApiError() {} },
    });
    const runtime = load('AppRuntimeContext.js', { 'react-native': native, './lib/supabase': { supabase: { auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }, './features/piece/pieceRuntime': load('features/piece/pieceRuntime.js'), './lib/apiClient': client }, false);
    const { emlisThreadApi } = load('lib/api/emlisThreadApi.js', { '../apiClient': client });
    const { useEmlisThread } = load('screens/input/useEmlisThread.js', {
      '../../lib/api/emlisThreadApi': { emlisThreadApi }, '../../AppRuntimeContext': runtime,
    }, false);
    const { default: Gate } = load('runtime/AppRuntimeBootstrapGate.js', {
      'react-native': native, '../AppRuntimeContext': runtime,
      './AppStartupLoadingView': () => React.createElement('Spinner'),
      './AppRuntimeBlockingScreen': props => React.createElement('Blocked', props),
      '../lib/monitoring': { captureClientError() {} },
      '../theme/ThemeContext': { useTheme: () => ({ colors: {} }) },
      'react-native-safe-area-context': { useSafeAreaInsets: () => ({ top: 24 }) },
    }, false);
    const calls = [];
    let resolveRequest, rejectRequest;
    const json = payload => ({ ok: true, status: 200, text: async () => JSON.stringify(payload), json: async () => payload });
    t.mock.method(globalThis, 'fetch', (url, options) => {
      calls.push({ url, options });
      if (url.endsWith('/app/bootstrap')) {
        if (calls.length === 1) return Promise.reject(Error('offline'));
        return new Promise((resolve, reject) => { resolveRequest = resolve; rejectRequest = reject; });
      }
      assert.equal(url, 'https://bootstrap.invalid/emlis/threads/by-input/input');
      return Promise.resolve(json(initial));
    });
    let root, thread, control, setInput, mounts = 0;
    function Input() {
      const [draft, setDraft] = React.useState('');
      React.useEffect(() => { mounts += 1; }, []);
      setInput = setDraft;
      control = runtime.useAppRuntime();
      thread = useEmlisThread({ userId: 'owner' });
      return React.createElement('Input', { draft });
    }
    const retry = () => root.root.findAllByType('TouchableOpacity')
      .find(button => button.props.accessibilityLabel === '接続情報を再確認する');
    try {
      await act(async () => { root = Renderer.create(React.createElement(runtime.AppRuntimeProvider, null,
        React.createElement(Gate, null, React.createElement(Input)))); });
      assert.equal(calls.length, 1, 'bootstrap failure must not start automatic retry');
      assert.equal(thread.enabled, false);
      await act(async () => setInput('保存前の入力を保持する'));
      assert.ok(retry(), 'initial bootstrap failure needs a reachable retry control');
      let request;
      await act(async () => {
        const press = retry().props.onPress;
        request = press();
        press();
      });
      assert.equal(calls.length, 2, 'repeated press must share the current bootstrap attempt');
      assert.equal(retry(), undefined, 'the failure notice disappears during a retry');
      assert.doesNotMatch(JSON.stringify(root.toJSON()), /接続情報を確認しています/);
      assert.equal(root.root.findByType('Input').props.draft, '保存前の入力を保持する');
      assert.equal(mounts, 1);
      await act(async () => { rejectRequest(Error('still offline')); await request; });
      assert.ok(retry(), 'the failed check shows the retry control again');
      assert.equal(thread.enabled, false);
      assert.equal(mounts, 1);
      await act(async () => { request = retry().props.onPress(); });
      await act(async () => {
        resolveRequest(json({ feature_flags: { emlis_threads_enabled: readerEnabled } }));
        await request;
      });
      assert.equal(retry(), undefined);
      assert.equal(thread.enabled, readerEnabled, 'only the server can enable the Emlis reader');
      assert.equal(root.root.findByType('Input').props.draft, '保存前の入力を保持する');
      assert.equal(mounts, 1);
      assert.equal(calls.length, 3);
      assert.ok(calls.every(call => call.url === 'https://bootstrap.invalid/app/bootstrap'));
      assert.ok(calls.every(call => !call.options.headers.Authorization));
      await act(async () => thread.open('input'));
      assert.equal(calls.length, readerEnabled ? 4 : 3);
      if (readerEnabled) assert.equal(thread.dto.pending_question.question_id, 'question');
      if (readerEnabled) {
        await act(async () => { request = control.refreshAppRuntime(); });
        await act(async () => {
          resolveRequest(json({ minimum_supported_version: '2.0.0', feature_flags: { emlis_threads_enabled: true } }));
          await request;
        });
        assert.equal(root.root.findAllByType('Input').length, 0, 'minimum version block remains authoritative');
        assert.equal(root.root.findAllByType('Blocked').length, 1);
        assert.equal(typeof root.root.findByType('Blocked').props.onRetry, 'function');
      }
    } finally {
      if (root) await act(async () => root.unmount());
    }
  });
}

for (const [os, archived] of [['ios', false], ['android', false], ['ios', true], ['android', true]])
test(`response create carries only saved input after close (${os}, ${archived ? 'archived' : 'current'})`, async () => {
  const native = Object.fromEntries(['ActivityIndicator','KeyboardAvoidingView','Modal','ScrollView','Text','TextInput','View'].map(x => [x,x]));
  Object.assign(native, { Platform: { OS: os }, StyleSheet: { create: x => x }, Alert: { alert: () => assert.fail('unexpected alert') } });
  const Modal = load('screens/input/EmlisThreadModal.js', { 'react-native': native,
    '../../components/CocolonButton': p => React.createElement('Button', p, p.children) }).default;
  const inputId = '20000000-0000-4000-8000-000000000002', owner = 'owner';
  const dto = { ...completed, body_state: 'FINAL', answer_saved: false, can_write: false,
    original: { ...initial.original, id: inputId }, interpretive_frames: [],
    ...(archived ? { body_state: 'CONTEXT_CHANGED', saved_original_piece_available: true,
      current_observation: null, timeline: [] } : {}) };
  const routes = []; let root, thread, pieceEnabled = false;
  const navigation = { getParent: () => ({ navigate: (...args) => routes.push(args) }) };
  const render = () => React.createElement(Modal, { thread, colors: {}, navigation, userId: owner, pieceEnabled });
  thread = { visible: true, dto, draft: '', close() { thread = { ...thread, visible: false, dto: null }; root.update(render()); } };
  await act(async () => { root = Renderer.create(render()); });
  const unavailable = root.root.findAllByType('Button').find(b => b.props.children === 'ピースの作成');
  assert.equal(unavailable.props.disabled, true);
  await act(async () => unavailable.props.onPress());
  assert.equal(thread.visible, true);
  assert.equal(routes.length, 0);
  pieceEnabled = true; await act(async () => root.update(render()));
  if (archived) {
    assert.match(JSON.stringify(root.toJSON()), /保存済みの応答は現在のプランで表示できません/);
    assert.doesNotMatch(JSON.stringify(root.toJSON()), /更新した観測/);
  }
  const create = root.root.findAllByType('Button').find(b => b.props.children === 'ピースの作成');
  assert.equal(create.props.disabled, false, 'Emlis read-only must not disable independent Piece creation');
  await act(async () => { create.props.onPress(); create.props.onPress(); });
  if (os === 'ios') {
    assert.equal(routes.length, 0, 'wait for native modal dismissal');
    await act(async () => root.root.findByType('Modal').props.onDismiss());
    await act(async () => root.root.findByType('Modal').props.onDismiss());
  }
  assert.equal(routes.length, 1);
  assert.equal(routes[0][0], 'Piece'); assert.equal(routes[0][1].screen, 'PieceCreate');
  const target = routes[0][1].params.savedInput;
  assert.deepEqual(Object.keys(target).sort(), ['expectedUserId', 'idempotencyKey', 'savedInputId']);
  assert.equal(target.savedInputId, inputId); assert.equal(target.expectedUserId, owner);
  assert.match(target.idempotencyKey, /^piece-preview-[0-9a-f]{32}$/);
  assert.doesNotMatch(JSON.stringify(routes), /更新した観測|褒められた/);
  await act(async () => root.unmount());
});

test('a response create waiting for dismissal cannot cross an owner change', async () => {
  const native = Object.fromEntries(['ActivityIndicator','KeyboardAvoidingView','Modal','ScrollView','Text','TextInput','View'].map(x => [x,x]));
  Object.assign(native, { Platform: { OS: 'ios' }, StyleSheet: { create: x => x }, Alert: { alert() {} } });
  const Modal = load('screens/input/EmlisThreadModal.js', { 'react-native': native,
    '../../components/CocolonButton': p => React.createElement('Button', p, p.children) }).default;
  const navigation = { getParent: () => ({ navigate: () => assert.fail('old-owner navigation') }) };
  let root, userId = 'A', thread;
  const render = () => React.createElement(Modal, { thread, colors: {}, navigation, userId, pieceEnabled: true });
  thread = { visible: true, draft: '', dto: { ...completed, body_state: 'FINAL', answer_saved: false,
    original: { id: '20000000-0000-4000-8000-000000000002' } },
    close() { thread = { ...thread, visible: false, dto: null }; root.update(render()); } };
  await act(async () => { root = Renderer.create(render()); });
  await act(async () => root.root.findAllByType('Button').find(b => b.props.children === 'ピースの作成').props.onPress());
  userId = 'B'; await act(async () => root.update(render()));
  await act(async () => root.root.findByType('Modal').props.onDismiss());
  await act(async () => root.unmount());
});

function loadPieceCreateScreen(Host, { focused, owner, enabled }) {
  return load('screens/PieceCreateScreen.js', {
    'react-native': { ScrollView: 'ScrollView', Text: 'Text', View: 'View', StyleSheet: { create: x => x } },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' }, '@react-navigation/native': { useIsFocused: focused },
    '../AuthContext': { useAuth: () => ({ session: { user: { id: owner() } } }) },
    '../AppRuntimeContext': { useAppRuntime: () => ({ isFeatureEnabled: enabled }) },
    '../TutorialContext': { useTutorial: () => ({ isTutorialMode: false }) }, '../theme/ThemeContext': { useTheme: () => ({ colors: {} }) },
    '../ui/uiTokens': load('ui/uiTokens.js'),
    '../components/CocolonBackButton': 'Back', './input/InputPieceActionArea': { default: Host, __esModule: true },
  }).default;
}

for (const [os, viewConfig] of [['android', {}], ['ios', null]]) test(`Piece creation starts the text-first host without an image renderer on ${os}`, async () => {
  const renderer = pieceRendererFor(os, viewConfig);
  assert.equal(renderer.supportsPieceBitmapCreation(), false);
  const calls = [];
  const Host = React.forwardRef((props, ref) => {
    React.useImperativeHandle(ref, () => ({ createFromSavedInput: () => calls.push(props.savedInput) }));
    return React.createElement('PieceHost', props);
  });
  const Screen = loadPieceCreateScreen(Host, { focused: () => true, owner: () => 'owner', enabled: () => true });
  const savedInput = { savedInputId: 'input', expectedUserId: 'owner', idempotencyKey: 'request' };
  let root;
  await act(async () => { root = Renderer.create(React.createElement(Screen, {
    route: { params: { savedInput } },
    navigation: { goBack() {} },
  })); });
  assert.equal(root.root.findByType('PieceHost').props.textFirst, true);
  assert.equal(root.root.findByType('PieceHost').props.creationMode, true);
  assert.deepEqual(root.root.findAllByProps({ accessibilityRole: 'header' }).map(header => header.props.children), ['ピースの文章']);
  assert.deepEqual(calls, [savedInput]);
  await act(async () => root.unmount());
});

for (const waitFor of ['focus', 'runtime']) test(`text-first Piece creation waits for ${waitFor}, then consumes the explicit request once`, async () => {
  let focused = waitFor !== 'focus', enabled = waitFor !== 'runtime', owner = 'owner'; const calls = [];
  const Host = React.forwardRef((props, ref) => { React.useImperativeHandle(ref, () => ({ createFromSavedInput: () => calls.push(props.savedInput) })); return React.createElement('PieceHost', props); });
  const Screen = loadPieceCreateScreen(Host, { focused: () => focused, owner: () => owner, enabled: () => enabled });
  const savedInput = { savedInputId: 'input', expectedUserId: owner, idempotencyKey: 'one-explicit-request' };
  const saveRecovery = {};
  const props = { route: { params: { savedInput } }, navigation: { goBack() {} }, saveRecovery }; let root;
  await act(async () => { root = Renderer.create(React.createElement(Screen, props)); });
  assert.equal(calls.length, 0);
  focused = true; enabled = true; await act(async () => root.update(React.createElement(Screen, props)));
  assert.equal(calls.length, 1);
  const firstHost = root.root.findByType('PieceHost');
  assert.equal(firstHost.props.saveRecovery, saveRecovery);
  focused = false; await act(async () => root.update(React.createElement(Screen, props)));
  assert.equal(root.root.findByType('PieceHost').props.active, false);
  focused = true; await act(async () => root.update(React.createElement(Screen, props)));
  enabled = false; await act(async () => root.update(React.createElement(Screen, props)));
  assert.equal(root.root.findByType('PieceHost'), firstHost, 'runtime refresh must retain same-key save/cancel recovery');
  assert.equal(firstHost.props.active, false);
  enabled = true; await act(async () => root.update(React.createElement(Screen, props)));
  owner = 'other'; await act(async () => root.update(React.createElement(Screen, props)));
  assert.equal(root.root.findAllByType('PieceHost').length, 0);
  owner = 'owner'; await act(async () => root.update(React.createElement(Screen, props)));
  assert.equal(calls.length, 1, 'focus, runtime and owner returns never create again');
  await act(async () => root.unmount());
});

test('GPU queue follows the first saved absolute deadline without extending it on background or later reads', async t => {
  t.mock.timers.enable({ apis: ['setTimeout','Date'], now:1000 });
  let gets=0;
  const running={state:'INITIALIZING',original:{id:'input'},attempt_id:'same',timeline:[],can_write:true,
    processing_deadline_at:new Date(261000).toISOString()};
  const h=await mountPollingReader(t,{get:async()=>{gets++;return {...running,processing_deadline_at:new Date(gets===1?261000:9999999).toISOString()};}});
  await act(async()=>h.value.open('input'));
  await act(async()=>t.mock.timers.tick(40000));
  assert.equal(gets,2,'the saved GPU queue remains readable beyond 35 seconds');
  await h.appState('background');
  await act(async()=>t.mock.timers.tick(220000));
  await h.appState('active');
  await act(async()=>t.mock.timers.tick(1000));
  assert.equal(gets,2,'background and changed server timestamps cannot renew the first deadline');
});

test('a replacement saved attempt stops visible auto-wait and reads its result on request', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
  const running = { state: 'INITIALIZING', original: { id: 'input' }, attempt_id: 'first',
    processing_deadline_at: new Date(121000).toISOString(), timeline: [], can_write: true };
  const replacement = { ...running, attempt_id: 'replacement' };
  const saved = { ...replacement, state: 'COMPLETED', body_state: 'FINAL',
    current_observation: { event_id: 'saved', text: '読み直した返事です。' } };
  const reads = [];
  const h = await mountPollingReader(t, {
    get: async (inputId, _signal, owner) => {
      reads.push([inputId, owner]);
      return [running, replacement, saved][reads.length - 1];
    },
    action: () => assert.fail('checking the saved reply must not start generation'),
  }, 'owner', { subscriptionTier: 'plus' });
  const text = () => h.root.root.findAllByType('Text').map(node => node.props.children);
  await act(async () => h.value.open('input'));
  assert.ok(text().includes(replyWaitNotice));
  await act(async () => t.mock.timers.tick(1000));
  assert.equal(h.value.dto.attempt_id, 'replacement');
  assert.ok(!text().includes(replyWaitNotice));
  assert.ok(text().includes('応答の準備が続いています。「応答を確認する」から保存状態を確認できます。'));
  await act(async () => t.mock.timers.tick(5000));
  assert.equal(reads.length, 2);
  const check = h.root.root.findAllByType('Button').find(node => node.props.children === '応答を確認する');
  await act(async () => check.props.onPress());
  assert.equal(h.value.dto.current_observation.text, saved.current_observation.text);
  assert.deepEqual(reads, [['input', 'owner'], ['input', 'owner'], ['input', 'owner']]);
});

test('a skip that is still generating a reply does not report a saved answer', async t => {
  const awaiting = { ...initial, can_write: true };
  const refining = { ...awaiting, pending_question: null, state: 'REFINING', answer_saved: false };
  const h = await mountPollingReader(t, {
    get: async () => awaiting,
    action: async (_threadId, payload) => {
      assert.equal(payload.action, 'skip');
      return refining;
    },
  }, 'owner', { subscriptionTier: 'plus' });
  await act(async () => h.value.open('input'));
  await act(async () => h.value.action('skip'));
  const text = h.root.root.findAllByType('Text').map(node => node.props.children);
  assert.ok(text.includes('応答を生成中。'));
  assert.ok(!text.includes('回答は保存済みです。Emlisの返事を更新しています。'));
});
