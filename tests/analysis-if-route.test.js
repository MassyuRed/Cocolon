const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const Renderer = require('react-test-renderer');
const babel = require('@babel/core');
const { act } = Renderer;
const root = path.resolve(__dirname, '..');
const contract = require('../components/selfStructure/ifRouteContract');
const map = require('./fixtures/analysis-semantic-map-v3-synthetic.json');
const owner = '00000000-0000-0000-0000-000000000001';
const copy = value => JSON.parse(JSON.stringify(value));
const deferred = () => { let resolve, reject; const promise = new Promise((r, j) => { resolve = r; reject = j; }); return { promise, resolve, reject }; };
const id = '00000000-0000-0000-0000-000000000070';
const artifact = `artifact:${id.replace(/-/g, '')}@1`;

function candidate(count = 2) {
  const scenarios = Array.from({ length: count }, (_, index) => ({
    scenario_ref: `analysis-if-scenario:choice${index + 1}@1`, branch_point_ref: 'n1', visible_label: `架空の選択肢${index + 1}`,
    nodes: [{ node_ref: 'anchor', origin: 'OBSERVED_ANCHOR', visible_label: map.nodes[0].title },
      { node_ref: 'choice', origin: 'SIMULATED_EXTENSION', visible_label: `仮に選択肢${index + 1}を考える` },
      { node_ref: 'after', origin: 'UNKNOWN', visible_label: 'その後の反応はまだ分かりません。' }],
    edges: [{ edge_ref: 'e1', from_ref: 'anchor', to_ref: 'choice', visible_condition_labels: ['話が終わってから'] }],
    required_conditions: ['話が終わってから'], frictions: ['意見を言葉にする難しさ'], unmodelled_factors: ['相手の反応は不明です。'],
  }));
  return { status: 'GENERATED', id, artifact_ref: artifact, kind: 'scenario_set', content_text: '仮想の選択肢', idempotency_replayed: false,
    scenario_set_ref: 'scenario-set:choices@1', projection: {
      schema_version: 'cocolon.cmee.analysis_if_safe_projection.v1alpha1', wire_kind: 'watashi.if-route-set.v1', projection_of: artifact,
      base_observed_map_ref: map.projection_of, base_route_ref: 'route:branch@1', selection_policy: 'PARALLEL_NOT_RANKED', scenarios,
    } };
}
function saved() {
  const savedId = '00000000-0000-0000-0000-000000000071';
  const ref = `artifact:${savedId.replace(/-/g, '')}@1`;
  return { status: 'GENERATED', id: savedId, artifact_ref: ref, kind: 'saved_intent', content_text: '保存した関心の方向',
    selected_scenario_label: '架空の選択肢2', idempotency_replayed: false, projection: {
      schema_version: 'cocolon.cmee.analysis_saved_intent_safe_projection.v1alpha1', wire_kind: 'watashi.saved-route-intent.v1',
      projection_of: ref, source_scenario_set_ref: 'scenario-set:choices@1', selected_scenario_ref: 'analysis-if-scenario:choice2@1',
      visible_note: '今はこの方向を考えておきたい。', saved_at: '2026-11-14T09:00:00+00:00',
    } };
}
function savedFor(set, index, savedId = saved().id) {
  const value = saved(), scenario = set.projection.scenarios[index];
  value.id = savedId;
  value.artifact_ref = `artifact:${savedId.replace(/-/g, '')}@1`;
  value.projection.projection_of = value.artifact_ref;
  value.projection.source_scenario_set_ref = set.scenario_set_ref;
  value.projection.selected_scenario_ref = scenario.scenario_ref;
  value.selected_scenario_label = scenario.visible_label;
  return value;
}
function pending() { return { status: 'PENDING', operation_id: '00000000-0000-0000-0000-000000000072', state: 'CALL_STARTED',
  reason_codes: ['analysis_if_result_pending'], artifact: null }; }
function question() { return { status: 'QUESTION_PENDING', reason_codes: ['analysis_if_intent_unclear'], artifact: null,
  clarification_request: { clarification_id: 'question:1', core_id: 'ANALYSIS', parent_request_ref: 'request:1', target_unknown_ref: 'unknown:1',
    reason_code: 'analysis_if_intent_unclear', prompt_private: 'どの点を変えて考えたいですか？', skip_allowed: true, max_answer_count: 1,
    answer_source_role: 'SIMULATION_SESSION_MATERIAL', status: 'PENDING' } }; }

function harness(fetchResult = async () => candidate(), platform = 'android') {
  const calls = [], modules = new Map(), auth = { session: { user: { id: owner } } }, plan = { tier: 'premium', loading: false, ownerId: owner };
  const native = { Platform: { OS: platform }, AppState: { currentState: 'active', addEventListener: () => ({ remove() {} }) },
    useWindowDimensions: () => ({ width: 390, height: 800, fontScale: 1 }),
    View: 'View', Text: 'Text', ScrollView: 'ScrollView', TextInput: 'TextInput', Switch: 'Switch', ActivityIndicator: 'ActivityIndicator',
    TouchableOpacity: 'TouchableOpacity', Modal: props => props.visible ? React.createElement('ModalContent', props, props.children) : null,
    StyleSheet: { create: value => value, absoluteFill: {} } };
  const api = {
    apiFetch: async (url, options) => {
      calls.push({ url, ...options, parsedBody: options.body ? JSON.parse(options.body) : undefined });
      const result = await fetchResult(url, options);
      return result?.ok !== undefined ? result : { ok: true, status: 200, json: async () => result };
    },
    apiGet: async url => url.includes('/latest') ? { status: 'ok', has_visible_content: false,
      reason: 'no_visible_content', source_profile: 'cumulative.v1', report_id: null, generated_at: null, meta: null }
      : {}, apiPost: async () => ({}),
  };
  function load(file) {
    const filename = path.resolve(root, file); if (modules.has(filename)) return modules.get(filename).exports;
    const code = babel.transformSync(fs.readFileSync(filename, 'utf8'), { filename, babelrc: false, configFile: false,
      presets: [require.resolve('@babel/preset-react')], plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')] }).code;
    const module = { exports: {} }; modules.set(filename, module);
    const localRequire = name => {
      if (name === 'react') return React;
      if (name === 'react-native') return native;
      if (name === 'react-native-svg') return { __esModule: true, default: 'Svg', Path: 'Path' };
      if (name === 'react-native-vector-icons/Ionicons') return 'Icon';
      if (name === 'react-native-safe-area-context') return { SafeAreaProvider: 'SafeAreaProvider', SafeAreaView: 'SafeAreaView' };
      if (name === '@react-navigation/native') return { useIsFocused: () => true };
      if (name.startsWith('.')) {
        let target = path.resolve(path.dirname(filename), name); if (!target.endsWith('.js')) target += '.js';
        if (target.endsWith('/lib/apiClient.js')) return api;
        if (target.endsWith('/AuthContext.js')) return { useAuth: () => auth };
        if (target.endsWith('/SubscriptionContext.js')) return { useSubscription: () => plan };
        if (target.endsWith('/lib/subscriptionUiAvailability.js')) return { PREMIUM_UI_ENABLED: true };
        if (target.endsWith('/theme/ThemeContext.js')) return { useTheme: () => ({ colors: {}, themeName: 'light' }) };
        if (target.endsWith('/components/CocolonBackButton.js')) return () => null;
        if (target.endsWith('/components/CocolonButton.js')) return props => React.createElement('Button',
          { ...props, disabled: !!props.disabled || !!props.loading }, React.createElement('Text', null, props.title));
        return load(path.relative(root, target));
      }
      return require(name);
    };
    Function('require', 'module', 'exports', code)(localRequire, module, module.exports);
    return module.exports;
  }
  return { load, calls, auth, plan, api };
}
const props = () => ({ visible: true, onClose() {}, ownerId: owner, tier: 'premium', baseMapRef: map.projection_of,
  branchPointId: 'n1', branchLabel: map.nodes[0].title });
const byTitle = (view, title) => view.root.findAllByType('Button').find(button => button.props.title === title);
async function fill(view) {
  await act(async () => view.root.findByProps({ testID: 'analysis-if-intent' }).props.onChangeText('次は意見を伝えてみたい。'));
  await act(async () => view.root.findByProps({ testID: 'analysis-if-no-constraints' }).props.onValueChange(true));
}

test('both IF switches use the visible Black & Navy ON track and retain the native track in other themes', async () => {
  const Dialog = harness().load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  const colors = { SWITCH_TRACK_ON: '#7084AE' };
  const ids = ['analysis-if-no-constraints', 'analysis-if-use-own-choices'];
  for (const themeName of ['default', 'light', 'dark']) {
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Dialog, { ...props(), themeName, colors })); });
    for (const testID of ids) {
      const control = view.root.findByProps({ testID });
      assert.deepEqual(control.props.trackColor, themeName === 'dark' ? { true: colors.SWITCH_TRACK_ON } : undefined);
      await act(async () => control.props.onValueChange(true));
      assert.equal(control.props.value, true);
    }
    await act(async () => view.unmount());
  }
});

test('IF and Saved contracts reject rank, observation mixing and invalid identities', () => {
  assert.equal(contract.checkedIfApplicationResult(candidate(3), 'scenario_set').projection.scenarios.length, 3);
  assert.equal(contract.checkedIfApplicationResult(saved(), 'saved_intent').selected_scenario_label, '架空の選択肢2');
  assert.equal(contract.checkedIfApplicationResult(pending(), 'scenario_set').status, 'PENDING');
  for (const change of [p => p.projection.scenarios[0].rank = 1,
    p => p.projection.scenarios[0].nodes[1].origin = 'SOURCE_EXPLICIT',
    p => p.projection.scenarios[0].edges[0].to_ref = 'missing',
    p => p.projection.scenarios = [], p => p.id = saved().id]) {
    const value = candidate(); change(value);
    assert.throws(() => contract.checkedIfApplicationResult(value, 'scenario_set'));
  }
});

test('normal dialog accepts explicit no-constraint and 1–3 parallel candidates without manual alternatives', async () => {
  const h = harness(async () => candidate(3)), Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view; await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); });
  assert.equal(view.root.findByProps({ testID: 'analysis-if-create' }).props.disabled, true);
  await fill(view);
  assert.equal(view.root.findByProps({ testID: 'analysis-if-count-3' }).props.accessibilityState.selected, true);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
  assert.equal(h.calls.length, 1); assert.equal(h.calls[0].parsedBody.requested_candidate_count, 3);
  assert.deepEqual(h.calls[0].parsedBody.constraint_texts, []);
  assert.equal(h.calls[0].parsedBody.constraints_confirmed, true);
  assert.equal(h.calls[0].parsedBody.scenario_choice_texts, undefined);
  assert.equal(h.calls[0].expectedUserId, owner); assert.equal(h.calls[0].headers['Cache-Control'], 'no-store');
  const body = JSON.stringify(view.toJSON());
  const wish = n => view.root.findByProps({ testID: 'analysis-if-wish-analysis-if-scenario:choice' + n + '@1-0' });
  await act(async () => wish(1).props.onPress());
  assert.equal(wish(1).props.accessibilityState.selected, true);
  assert.equal(wish(2).props.accessibilityState.selected, false);
  assert.equal(h.calls.length, 1);
  await act(async () => wish(1).props.onPress());
  assert.equal(wish(1).props.accessibilityState.selected, false);
  assert(body.includes('架空の選択肢3')); assert(body.includes('並び順はおすすめの順位ではありません。'));
  assert(body.includes('もしもの選択・仮定')); assert(body.includes('相手の反応は不明です。'));
  await act(async () => view.unmount());
});

test('missing meaning is shown as an Analysis question without fabricated candidates', async () => {
  const h = harness(async () => question()), Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view; await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); }); await fill(view);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
  assert(JSON.stringify(view.toJSON()).includes('どの点を変えて考えたいですか？'));
  assert(!JSON.stringify(view.toJSON()).includes('架空の選択肢1'));
  assert.equal(view.root.findByProps({ testID: 'analysis-if-intent' }).props.editable, true);
  await act(async () => view.unmount());
});

test('the form sends the user’s own alternatives separately from the intention and conditions', async () => {
  const h = harness(), Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); });
  await fill(view);
  const field = testID => view.root.findByProps({ testID });
  await act(async () => field('analysis-if-use-own-choices').props.onValueChange(true));
  assert.equal(field('analysis-if-create').props.disabled, true);
  await act(async () => field('analysis-if-own-choice-1').props.onChangeText('資料の確認だけを引き受ける。'));
  await act(async () => field('analysis-if-own-choice-2').props.onChangeText('資料の確認だけを引き受ける'));
  assert.equal(field('analysis-if-create').props.disabled, true);
  await act(async () => field('analysis-if-own-choice-2').props.onChangeText('提出が済むまで新しい依頼を待ってもらう。'));
  await act(async () => field('analysis-if-create').props.onPress());
  assert.deepEqual(h.calls[0].parsedBody.scenario_choice_texts, ['資料の確認だけを引き受ける。', '提出が済むまで新しい依頼を待ってもらう。']);
  assert.equal(h.calls[0].parsedBody.branch_intent_text, '次は意見を伝えてみたい。');
  await act(async () => view.unmount());
});

test('a partially filled form leaves open positions for AI candidates', async () => {
  const h = harness(async () => candidate(2));
  const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); });
  await fill(view);
  const field = testID => view.root.findByProps({ testID });
  await act(async () => field('analysis-if-count-2').props.onPress());
  await act(async () => field('analysis-if-use-own-choices').props.onValueChange(true));
  assert.equal(field('analysis-if-create').props.disabled, true);
  await act(async () => field('analysis-if-own-choice-1').props.onChangeText('。'));
  assert.equal(field('analysis-if-create').props.disabled, true);
  await act(async () => {
    field('analysis-if-own-choice-1').props.onChangeText(' 資料の確認だけを引き受ける。 ');
    field('analysis-if-own-choice-2').props.onChangeText('　');
  });
  assert.equal(field('analysis-if-create').props.disabled, false);
  await act(async () => field('analysis-if-create').props.onPress());
  assert.equal(h.calls.length, 1);
  assert.equal(h.calls[0].parsedBody.requested_candidate_count, 2);
  assert.deepEqual(h.calls[0].parsedBody.scenario_choice_texts, ['資料の確認だけを引き受ける。']);
  assert(JSON.stringify(view.toJSON()).includes('架空の選択肢2'));
  await act(async () => view.unmount());
});

test('a rejected IF candidate preserves the form and taking a new action uses a new request', async () => {
  const set = candidate(), selection = saved();
  let creates = 0;
  const h = harness(async (url, options) => {
    if (url.includes('saved-route-intents')) {
      if (options.method === 'POST' || url.endsWith('/' + selection.id)) return selection;
      return { status: 'ok', items: [selection], limit: 60, offset: 0 };
    }
    if (++creates === 1) {
      return new Response(JSON.stringify({ detail: 'analysis_if_generation_unavailable' }), { status: 422 });
    }
    return set;
  });
  const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); });
  const field = testID => view.root.findByProps({ testID });
  const intent = '約束した提出を遅らせず、頼まれた作業を手伝う方法を考えたいです。';
  const conditions = '手伝いに使える時間は15分までです。';
  const choices = ['資料の確認だけを引き受ける。', '提出が済むまで新しい依頼を待ってもらう。'];
  await act(async () => {
    field('analysis-if-intent').props.onChangeText(intent);
    field('analysis-if-constraints').props.onChangeText(conditions);
    field('analysis-if-use-own-choices').props.onValueChange(true);
  });
  for (const [index, choice] of choices.entries()) {
    await act(async () => field(`analysis-if-own-choice-${index + 1}`).props.onChangeText(choice));
  }
  await act(async () => field('analysis-if-create').props.onPress());

  const displayed = JSON.stringify(view.toJSON());
  assert(displayed.includes('候補を確認できなかったため、今回は表示できませんでした。'));
  assert(!displayed.includes('マップや閲覧範囲を確認してください'));
  assert(!displayed.includes(set.projection.scenarios[0].visible_label));
  assert.equal(field('analysis-if-intent').props.value, intent);
  assert.equal(field('analysis-if-intent').props.editable, true);
  assert.equal(field('analysis-if-constraints').props.value, conditions);
  for (const [index, choice] of choices.entries()) {
    assert.equal(field(`analysis-if-own-choice-${index + 1}`).props.value, choice);
  }
  assert.equal(view.root.findAllByProps({ testID: 'analysis-if-retry-same' }).length, 0);
  await act(async () => {});
  assert.equal(h.calls.length, 1);
  const initial = h.calls[0].parsedBody;

  await act(async () => field('analysis-if-create').props.onPress());
  assert.equal(creates, 2);
  const retried = h.calls[1].parsedBody;
  assert.notEqual(retried.idempotency_key, initial.idempotency_key);
  assert.deepEqual({ ...retried, idempotency_key: initial.idempotency_key }, initial);
  assert(JSON.stringify(view.toJSON()).includes(set.projection.scenarios[1].visible_label));

  await act(async () => field('analysis-if-save-analysis-if-scenario:choice2@1').props.onPress());
  assert.equal(h.calls[2].parsedBody.selected_scenario_ref, set.projection.scenarios[1].scenario_ref);
  await act(async () => byTitle(view, '保存した方向').props.onPress());
  await act(async () => byTitle(view, '保存した内容を開く').props.onPress());
  assert(h.calls[4].url.endsWith('/' + selection.id));
  assert(h.calls.slice(3).every(call => call.method === 'GET'));
  assert(JSON.stringify(view.toJSON()).includes(selection.selected_scenario_label));
  assert.equal(creates, 2);
  await act(async () => view.unmount());
});

test('an auth or unrelated validation failure keeps its separate message', async () => {
  for (const [status, detail] of [[403, 'analysis_if_generation_unavailable'], [422, 'analysis_if_request_invalid']]) {
    const h = harness(async () => new Response(JSON.stringify({ detail }), { status }));
    const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); });
    await fill(view);
    await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
    const displayed = JSON.stringify(view.toJSON());
    assert(displayed.includes('マップや閲覧範囲を確認してください'));
    assert(!displayed.includes('候補を確認できなかったため'));
    assert.equal(h.calls.length, 1);
    await act(async () => view.unmount());
  }
});

test('PENDING never automatically calls again and explicit confirmation reuses exactly one key and body', async () => {
  let attempt = 0;
  const h = harness(async () => ++attempt === 1 ? pending() : candidate()), Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view; await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); }); await fill(view);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
  assert.equal(attempt, 1); assert.equal(view.root.findByProps({ testID: 'analysis-if-intent' }).props.editable, false);
  await act(async () => {}); assert.equal(attempt, 1);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-retry-same' }).props.onPress());
  assert.equal(attempt, 2); assert.equal(h.calls[0].body, h.calls[1].body);
  await act(async () => view.unmount());
});

test('unknown POST survives close/reopen and only an explicit different-condition action changes identity', async () => {
  let attempt = 0;
  const h = harness(async () => { if (++attempt === 1) throw new TypeError('network failed'); return pending(); });
  const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default, p = props(); let view;
  await act(async () => { view = Renderer.create(React.createElement(Dialog, p)); }); await fill(view);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
  await act(async () => view.update(React.createElement(Dialog, { ...p, visible: false })));
  assert.equal(view.root.findAllByType('ModalContent').length, 0);
  await act(async () => view.update(React.createElement(Dialog, p)));
  assert.equal(attempt, 1);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-retry-same' }).props.onPress());
  assert.equal(h.calls[0].body, h.calls[1].body);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-restart-different' }).props.onPress());
  await act(async () => view.root.findByProps({ testID: 'analysis-if-intent' }).props.onChangeText('別の条件で考えたい。'));
  await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
  assert.notEqual(h.calls[2].parsedBody.idempotency_key, h.calls[1].parsedBody.idempotency_key);
  await act(async () => view.unmount());
});

test('owner, entitlement, projection changes and unmount abort requests and discard late responses', async () => {
  for (const change of ['owner', 'tier', 'projection', 'unmount']) {
    const wait = deferred(), h = harness(() => wait.promise), Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
    const p = props(); let view; await act(async () => { view = Renderer.create(React.createElement(Dialog, p)); }); await fill(view);
    let task; await act(async () => { task = view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress(); });
    if (change === 'unmount') await act(async () => view.unmount());
    else await act(async () => view.update(React.createElement(Dialog, { ...p,
      ...(change === 'owner' ? { ownerId: 'other-owner' } : change === 'tier' ? { tier: 'free' }
        : { baseMapRef: 'artifact:00000000000000000000000000000099@1' }) })));
    assert(h.calls[0].signal.aborted, change);
    await act(async () => { wait.resolve(candidate()); await task; });
    assert(!JSON.stringify(view.toJSON()).includes('架空の選択肢1'), change);
    if (change !== 'unmount') await act(async () => view.unmount());
  }
});

test('two presses in one render cannot start two overlapping generation requests', async () => {
  const wait = deferred(), h = harness(() => wait.promise), Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view; await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); }); await fill(view);
  let task;
  await act(async () => {
    const submit = view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress;
    task = submit(); submit();
  });
  assert.equal(h.calls.length, 1);
  await act(async () => { wait.resolve(candidate()); await task; });
  await act(async () => view.unmount());
});

test('saving commits only the explicitly chosen scenario and optional note', async () => {
  const h = harness(async url => url.includes('saved-route-intents') ? saved() : candidate());
  const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default; let view;
  await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); }); await fill(view);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
  await act(async () => view.root.findByProps({ testID: 'analysis-if-note' }).props.onChangeText('今はこの方向を考えておきたい。'));
  await act(async () => view.root.findByProps({ testID: 'analysis-if-save-analysis-if-scenario:choice2@1' }).props.onPress());
  const payload = h.calls[1].parsedBody;
  assert.deepEqual(Object.keys(payload).sort(), ['idempotency_key', 'selected_scenario_ref', 'source_scenario_set_ref', 'user_note']);
  assert.equal(payload.selected_scenario_ref, 'analysis-if-scenario:choice2@1');
  assert.equal(payload.source_scenario_set_ref, 'scenario-set:choices@1');
  assert.equal(payload.user_note, '今はこの方向を考えておきたい。');
  assert(JSON.stringify(view.toJSON()).includes('関心の方向を保存しました。'));
  assert.equal(view.root.findByProps({ testID: 'analysis-if-saved-marker-analysis-if-scenario:choice2@1' }).children[0], '保存した関心の方向');
  assert.equal(view.root.findAllByProps({ testID: 'analysis-if-saved-marker-analysis-if-scenario:choice1@1' }).length, 0);
  await act(async () => view.unmount());
});

test('confirmed markers retain multiple explicit saves and follow the same set on history read', async () => {
  const set = candidate(3), confirmed = [savedFor(set, 0), savedFor(set, 1, '00000000-0000-0000-0000-000000000073')];
  let saves = 0;
  const h = harness(async (url, options) => options.method === 'POST'
    ? url.includes('saved-route-intents') ? confirmed[saves++] : set
    : url.includes(`/${set.id}`) ? set : { status: 'ok', items: [set], limit: 60, offset: 0 });
  const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view; await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); }); await fill(view);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
  for (const index of [0, 1]) await act(async () => view.root.findByProps({
    testID: `analysis-if-save-${set.projection.scenarios[index].scenario_ref}` }).props.onPress());
  const markers = () => set.projection.scenarios.map(scenario => view.root.findAllByProps({
    testID: `analysis-if-saved-marker-${scenario.scenario_ref}` }).length);
  assert.deepEqual(markers(), [1, 1, 0]);
  await act(async () => byTitle(view, '考えた選択肢').props.onPress());
  await act(async () => byTitle(view, '保存した内容を開く').props.onPress());
  assert.deepEqual(markers(), [1, 1, 0]);
  assert.deepEqual(set, candidate(3));
  assert.equal(h.calls.filter(call => call.method === 'POST').length, 3);
  await act(async () => view.unmount());
});

test('a new set with reused scenario refs does not inherit confirmed markers', async () => {
  const first = candidate(), next = candidate(); next.scenario_set_ref = 'scenario-set:another-set@1';
  let creates = 0;
  const h = harness(async url => url.includes('saved-route-intents') ? savedFor(first, 1) : ++creates === 1 ? first : next);
  const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view; await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); }); await fill(view);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
  await act(async () => view.root.findByProps({ testID: 'analysis-if-save-analysis-if-scenario:choice2@1' }).props.onPress());
  await act(async () => byTitle(view, '入力から考え直す').props.onPress());
  await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
  assert.equal(view.root.findAllByProps({ testID: 'analysis-if-saved-marker-analysis-if-scenario:choice2@1' }).length, 0);
  await act(async () => view.unmount());
});

for (const platform of ['ios', 'android']) test(`route notes stay with their original candidate set through retry and save on ${platform}`, async () => {
  const first = candidate(), second = candidate();
  second.id = '00000000-0000-0000-0000-000000000075';
  second.artifact_ref = second.projection.projection_of = `artifact:${second.id.replace(/-/g, '')}@1`;
  second.scenario_set_ref = 'scenario-set:second@1';
  const secondNote = '今回は帰りの時刻を先に確認したい。';
  const note = 'この回は字幕を見られる席を選びたい。';
  let creates = 0, saves = 0;
  const h = harness(async (url, options) => {
    if (options.method === 'POST' && url.includes('saved-route-intents')) {
      if (++saves === 1) return { ok: false, status: 503 };
      const body = JSON.parse(options.body);
      const set = body.source_scenario_set_ref === first.scenario_set_ref ? first : second;
      const result = savedFor(set, set.projection.scenarios.findIndex(s => s.scenario_ref === body.selected_scenario_ref));
      result.projection.visible_note = body.user_note;
      return result;
    }
    if (options.method === 'POST') return ++creates === 1 ? first : second;
    if (url.includes(`/${first.id}`)) return first;
    return { status: 'ok', items: [first], limit: 60, offset: 0 };
  }, platform);
  const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); });
  await fill(view);
  const press = testID => act(async () => view.root.findByProps({ testID }).props.onPress());
  const button = title => act(async () => byTitle(view, title).props.onPress());
  const field = () => view.root.findByProps({ testID: 'analysis-if-note' }).props;
  await press('analysis-if-create');
  await act(async () => field().onChangeText(note));
  await button('入力から考え直す');
  await press('analysis-if-create');
  assert.equal(field().value, '');
  await act(async () => field().onChangeText(secondNote));
  await press('analysis-if-save-analysis-if-scenario:choice1@1');
  assert.equal(field().value, secondNote);
  await press('analysis-if-retry-same');
  assert.equal(field().value, '');
  await button('考えた選択肢');
  await button('保存した内容を開く');
  assert.equal(field().value, note);
  await press('analysis-if-save-analysis-if-scenario:choice2@1');
  assert.equal(field().value, '');
  await press('analysis-if-save-analysis-if-scenario:choice1@1');
  const writes = h.calls.filter(c => c.method === 'POST' && c.url.includes('saved-route-intents'));
  assert.deepEqual(writes.map(c => [c.parsedBody.source_scenario_set_ref, c.parsedBody.user_note]), [
    [second.scenario_set_ref, secondNote], [second.scenario_set_ref, secondNote],
    [first.scenario_set_ref, note], [first.scenario_set_ref, null],
  ]);
  assert.equal(writes[0].body, writes[1].body);
  await act(async () => view.unmount());
});

test('failed or mismatched save receipts never create a confirmed marker', async () => {
  for (const outcome of ['failed', 'other-set', 'other-scenario']) {
    const set = candidate(); let saves = 0;
    const h = harness(async (url, options) => {
      if (!url.includes('saved-route-intents')) return set;
      saves += 1;
      if (outcome === 'failed') return { ok: false, status: 503 };
      const value = savedFor(set, outcome === 'other-scenario' ? 0 : 1);
      if (outcome === 'other-set') value.projection.source_scenario_set_ref = 'scenario-set:other@1';
      return value;
    });
    const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
    let view; await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); }); await fill(view);
    await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
    await act(async () => view.root.findByProps({ testID: 'analysis-if-save-analysis-if-scenario:choice2@1' }).props.onPress());
    for (const scenario of set.projection.scenarios) assert.equal(view.root.findAllByProps({
      testID: `analysis-if-saved-marker-${scenario.scenario_ref}` }).length, 0, outcome);
    assert.equal(saves, 1);
    assert.equal(view.root.findByProps({ testID: 'analysis-if-retry-same' }).props.title, '同じ内容で結果を確認');
    await act(async () => view.root.findByProps({ testID: 'analysis-if-retry-same' }).props.onPress());
    assert.equal(h.calls[1].body, h.calls[2].body);
    await act(async () => view.unmount());
  }
});

test('scope changes and closed-dialog late save receipts never mark another view', async () => {
  for (const change of ['owner', 'tier', 'projection', 'closed']) {
    const wait = deferred(), set = candidate(), h = harness(async url => url.includes('saved-route-intents') ? wait.promise : set);
    const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default, p = props();
    let view; await act(async () => { view = Renderer.create(React.createElement(Dialog, p)); }); await fill(view);
    await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
    let task; await act(async () => { task = view.root.findByProps({ testID: 'analysis-if-save-analysis-if-scenario:choice2@1' }).props.onPress(); });
    await act(async () => view.update(React.createElement(Dialog, { ...p,
      ...(change === 'owner' ? { ownerId: 'another-owner' } : change === 'tier' ? { tier: 'free' }
        : change === 'projection' ? { baseMapRef: 'artifact:00000000000000000000000000000099@1' } : { visible: false }) })));
    assert(h.calls[1].signal.aborted, change);
    await act(async () => { wait.resolve(savedFor(set, 1)); await task; });
    await act(async () => view.update(React.createElement(Dialog, p)));
    assert.equal(view.root.findAllByProps({ testID: 'analysis-if-saved-marker-analysis-if-scenario:choice2@1' }).length, 0, change);
    await act(async () => view.unmount());
  }
});

test('confirmed selection markers are discarded when owner, tier or base scope changes', async () => {
  for (const change of ['owner', 'tier', 'projection']) {
    const set = candidate(), h = harness(async url => url.includes('saved-route-intents') ? savedFor(set, 1) : set);
    const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default, p = props();
    let view; await act(async () => { view = Renderer.create(React.createElement(Dialog, p)); }); await fill(view);
    await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
    await act(async () => view.root.findByProps({ testID: 'analysis-if-save-analysis-if-scenario:choice2@1' }).props.onPress());
    assert.equal(view.root.findAllByProps({ testID: 'analysis-if-saved-marker-analysis-if-scenario:choice2@1' }).length, 1);
    await act(async () => view.update(React.createElement(Dialog, { ...p,
      ...(change === 'owner' ? { ownerId: 'another-owner' } : change === 'tier' ? { tier: 'free' }
        : { baseMapRef: 'artifact:00000000000000000000000000000099@1' }) })));
    await act(async () => view.update(React.createElement(Dialog, p))); await fill(view);
    await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
    assert.equal(view.root.findAllByProps({ testID: 'analysis-if-saved-marker-analysis-if-scenario:choice2@1' }).length, 0, change);
    await act(async () => view.unmount());
  }
});

test('deleted Saved confirmations do not mark a reread candidate set', async () => {
  for (const deletedElsewhere of [false, true]) {
    const set = candidate(), selection = savedFor(set, 1);
    const h = harness(async (url, options) => {
      if (options.method === 'POST') return url.includes('saved-route-intents') ? selection : set;
      if (options.method === 'DELETE') return deletedElsewhere ? { ok: false, status: 404 } : { deleted: true, id: selection.id };
      if (url.includes(`/${selection.id}`)) return selection;
      if (url.includes(`/${set.id}`)) return set;
      return { status: 'ok', items: [url.includes('saved-route-intents') ? selection : set], limit: 60, offset: 0 };
    });
    const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
    let view; await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); }); await fill(view);
    await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
    await act(async () => view.root.findByProps({ testID: 'analysis-if-save-analysis-if-scenario:choice2@1' }).props.onPress());
    await act(async () => byTitle(view, '保存した方向').props.onPress());
    await act(async () => byTitle(view, '保存した内容を開く').props.onPress());
    await act(async () => byTitle(view, 'この保存を削除').props.onPress());
    await act(async () => byTitle(view, '削除する').props.onPress());
    await act(async () => byTitle(view, '考えた選択肢').props.onPress());
    await act(async () => byTitle(view, '保存した内容を開く').props.onPress());
    assert.equal(view.root.findAllByProps({ testID: 'analysis-if-saved-marker-analysis-if-scenario:choice2@1' }).length, 0, deletedElsewhere);
    await act(async () => view.unmount());
  }
});

for (const platform of ['ios', 'android']) {
  test(`switching route histories clears the previous list and its deletion confirmation on ${platform}`, async () => {
    const set = candidate(), intent = saved(), wait = deferred();
    let attempts = 0;
    const h = harness(async url => {
      if (url.includes(`/${set.id}`)) return set;
      if (url.includes('saved-route-intents')) {
        if (++attempts === 1) return wait.promise;
        return { status: 'ok', items: [intent], limit: 60, offset: 0 };
      }
      return { status: 'ok', items: [set], limit: 1, offset: 0 };
    }, platform);
    const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); });
    const click = title => byTitle(view, title).props.onPress();
    await act(async () => click('考えた選択肢'));
    await act(async () => click('保存した内容を開く'));
    await act(async () => click('この保存を削除'));
    assert(byTitle(view, '削除する'));
    let pending;
    await act(async () => { pending = click('保存した方向'); });
    const onlyNewHistory = () => {
      assert(!JSON.stringify(view.toJSON()).includes('架空の選択肢1'));
      for (const title of ['保存した内容を開く', '削除する', 'さらに読む']) {
        assert.equal(byTitle(view, title), undefined, title);
      }
      assert(!JSON.stringify(view.toJSON()).includes('保存した内容はまだありません。'));
    };
    onlyNewHistory();
    await act(async () => { wait.resolve({ ok: false, status: 503 }); await pending; });
    onlyNewHistory();
    assert(JSON.stringify(view.toJSON()).includes('保存した内容を取得できませんでした。'));
    await act(async () => click('一覧を再取得'));
    assert(JSON.stringify(view.toJSON()).includes(intent.projection.visible_note));
    assert(!JSON.stringify(view.toJSON()).includes('架空の選択肢1'));
    assert.equal(byTitle(view, '削除する'), undefined);
    assert(h.calls.every(call => call.method === 'GET'));
    await act(async () => view.unmount());
  });
}

for (const platform of ['ios', 'android']) test(`a saved intent reopens only its original choice and conditions on ${platform}`, async () => {
  const original = candidate(), intent = savedFor(original, 1);
  original.projection.scenarios[0].required_conditions = ['別の案だけに必要な車'];
  original.projection.scenarios[1].required_conditions = ['先に部屋の音を確かめる時間'];
  original.projection.scenarios[1].frictions = ['開館前に着く負担'];
  const savedWords = '先に時間を確かめます。これからもそういう自分でいたいですか？';
  original.projection.scenarios[1].nodes[1].visible_label = savedWords;
  original.projection.scenarios[1].unmodelled_factors = ['開館時刻は未確認'];
  const other = copy(original);
  other.scenario_set_ref = 'scenario-set:newer@1';
  other.projection.scenarios[1].required_conditions = ['後日の別の候補'];
  let returned = other;
  const h = harness(async url => {
    if (url.includes('scenario-sets?')) return { status: 'ok', items: returned ? [returned] : [], limit: 1, offset: 0 };
    if (url.includes(`/${intent.id}`)) return intent;
    return { status: 'ok', items: [intent], limit: 60, offset: 0 };
  }, platform);
  const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Dialog, { ...props(), mode: 'saved', baseMapRef: null })); });
  const button = title => act(async () => byTitle(view, title).props.onPress());
  const visible = () => JSON.stringify(view.toJSON());
  await button('保存した内容を開く');
  assert(visible().includes(intent.projection.visible_note));
  for (const unavailable of [other, null]) {
    returned = unavailable;
    await button('この方向を選んだときの候補を見る');
    assert(visible().includes('この方向を選んだときの候補を取得できませんでした。'));
    assert(visible().includes(intent.projection.visible_note));
    assert(!visible().includes('後日の別の候補'));
  }
  returned = original;
  await button('この方向を選んだときの候補を見る');
  for (const detail of ['先に部屋の音を確かめる時間', '開館前に着く負担', '開館時刻は未確認']) assert(visible().includes(detail));
  assert(!visible().includes('別の案だけに必要な車'));
  assert(visible().includes(savedWords));
  assert(!visible().includes('analysis-if-wish-'));
  assert.equal(view.root.findAllByProps({ title: 'この方向を保存' }).length, 0);
  const reads = h.calls.filter(call => call.url.includes('scenario-sets?'));
  assert.equal(reads.length, 3);
  for (const call of reads) {
    const query = new URL(call.url, 'https://example.invalid').searchParams;
    assert.equal(query.get('scenario_set_ref'), original.scenario_set_ref);
    assert.equal(query.get('limit'), '1');
    assert.equal(call.expectedUserId, owner);
  }
  assert(h.calls.every(call => call.method === 'GET'));
  await act(async () => view.unmount());
});

test('Saved history opens and deletes without any current map or new generation', async () => {
  const h = harness(async (url, options) => options.method === 'DELETE' ? { deleted: true, id: saved().id }
    : url.includes(`/${saved().id}`) ? saved() : { status: 'ok', items: [saved()], limit: 60, offset: 0 });
  const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default; let view;
  await act(async () => { view = Renderer.create(React.createElement(Dialog, { visible: true, ownerId: owner, tier: 'premium', mode: 'saved', onClose() {} })); });
  assert(JSON.stringify(view.toJSON()).includes('架空の選択肢2'));
  await act(async () => byTitle(view, '保存した内容を開く').props.onPress());
  assert(JSON.stringify(view.toJSON()).includes('実行や達成を示すものではありません。'));
  await act(async () => byTitle(view, 'この保存を削除').props.onPress());
  await act(async () => byTitle(view, '削除する').props.onPress());
  assert(h.calls.every(call => ['GET', 'DELETE'].includes(call.method)));
  assert.equal(h.calls.filter(call => call.method === 'DELETE').length, 1);
  await act(async () => view.unmount());
});

test('iOS hands a node or edge to IF only after the detail dismissal acknowledgement', async () => {
  for (const branch of ['n1', 'e1']) {
    const h = harness(undefined, 'ios'), Map = h.load('components/selfStructure/SemanticWatashiMap.js').default;
    const opened = []; let view;
    await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: map, onExploreIf: ref => opened.push(ref) })); });
    await act(async () => view.root.findByProps({ testID: 'semantic-items-toggle' }).props.onPress());
    await act(async () => view.root.findByProps({ testID: `semantic-${branch[0] === 'n' ? 'node' : 'edge'}-${branch}` }).props.onPress());
    const dismiss = view.root.findByType('ModalContent').props.onDismiss;
    await act(async () => view.root.findByProps({ testID: 'semantic-if-open' }).props.onPress());
    assert.deepEqual(opened, []);
    await act(async () => dismiss()); assert.deepEqual(opened, [branch]);
    await act(async () => dismiss()); assert.deepEqual(opened, [branch]);
    await act(async () => view.unmount());
  }
});

test('ordinary Premium map exposes Saved history even when the current map is empty', async () => {
  const h = harness(async () => ({ status: 'ok', items: [], limit: 60, offset: 0 }));
  const View = h.load('components/selfStructure/CumulativeWatashiMapView.js').default; let view;
  await act(async () => { view = Renderer.create(React.createElement(View)); });
  const button = view.root.findByProps({ testID: 'analysis-if-saved-open' });
  await act(async () => button.props.onPress());
  assert(view.root.findAllByProps({ testID: 'analysis-if-dialog' }).length > 0);
  assert(h.calls.some(call => call.url.startsWith('/analysis/saved-route-intents')));
  await act(async () => view.unmount());
});

for (const list of ['保存した方向', '考えた選択肢']) {
  test('the chosen branch keeps its draft when returning from an empty ' + list, async () => {
    const h = harness(async (_url, options) => options.method === 'GET'
      ? { status: 'ok', items: [], limit: 60, offset: 0 } : candidate(3));
    const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
    const p = props();
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Dialog, p)); });
    await fill(view);
    await act(async () => byTitle(view, list).props.onPress());
    assert.match(JSON.stringify(view.toJSON()), /保存した内容はまだありません/);
    assert(byTitle(view, '入力に戻る'));
    await act(async () => view.update(React.createElement(Dialog, { ...p, visible: false })));
    await act(async () => view.update(React.createElement(Dialog, p)));
    await act(async () => byTitle(view, '入力に戻る').props.onPress());
    assert.equal(view.root.findByProps({ testID: 'analysis-if-intent' }).props.value, '次は意見を伝えてみたい。');
    assert.equal(view.root.findByProps({ testID: 'analysis-if-no-constraints' }).props.value, true);
    assert.equal(h.calls.length, 1);
    await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
    assert.equal(h.calls[1].parsedBody.branch_point_id, p.branchPointId);
    await act(async () => view.unmount());
  });
}

test('IF shows the generated question once, preserving the difference between feelings and a wish', async () => {
  const value = candidate(3);
  const [feeling, wish, own] = value.projection.scenarios;
  const step = '相手の考えを最後まで聞きます。そんな自分をどう感じますか？';
  feeling.nodes[1].visible_label = step;
  feeling.edges.push({ edge_ref: 'e2', from_ref: 'choice', to_ref: 'after', visible_condition_labels: [] });
  wish.nodes[1].visible_label = '次の本をみんなで選びます。これからも、そんな自分でいたいですか？';
  own.nodes[1].origin = 'USER_CHOICE';
  own.nodes[1].visible_label = 'これからも、そんな自分でいたいですか？';
  const h = harness(async () => value);
  const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); });
  await fill(view);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
  const output = JSON.stringify(view.toJSON());
  assert.equal(output.split(step).length - 1, 1);
  assert.equal(output.split('これから、そういう自分でいたいですか？').length - 1, 2);
  const feelingPrompt = 'この選び方を重ねた自分を想像すると、どう感じますか？';
  assert.equal(output.split(feelingPrompt).length - 1, 2);
  assert.equal(output.split(own.nodes[1].visible_label).length - 1, 2);
  const part = output.slice(output.indexOf('次の本をみんなで選びます。'), output.indexOf('analysis-if-wish-' + wish.scenario_ref));
  assert(part.includes(feelingPrompt) && part.indexOf(feelingPrompt) < part.indexOf(own.nodes[1].visible_label));
  assert.equal(wish.nodes[1].visible_label, '次の本をみんなで選びます。これからも、そんな自分でいたいですか？');
  assert.equal(view.root.findByProps({ testID: 'analysis-if-wish-' + wish.scenario_ref + '-0' }).props.accessibilityLabel,
    'これからの自分について、そうありたい');
  assert.ok(output.includes('1. 元のマップの読み取り') && output.includes('2. もしもの選択・仮定'));
  assert.ok(output.includes('話が終わってから'));
  await act(async () => view.unmount());
});

test('IF keeps both prompts once and preserves the number for a standalone simulated wish', async () => {
  const value = candidate(3);
  const [both, onlyWish, unrelated] = value.projection.scenarios;
  const feeling = 'こういう自分をどう思いますか？';
  const wish = 'これからもそういう自分でいたいですか？';
  both.nodes[1].visible_label = '次の人を待ちます。' + feeling + wish;
  onlyWish.nodes[1].visible_label = 'そんな自分でありたいと思いますか？';
  unrelated.nodes[1].visible_label = '「どう感じますか？」と相手に尋ねます。いつなら話せますか？';
  const original = copy(value);
  const h = harness(async () => value);
  const Dialog = h.load('components/selfStructure/AnalysisIfRouteDialog.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Dialog, props())); });
  await fill(view);
  await act(async () => view.root.findByProps({ testID: 'analysis-if-create' }).props.onPress());
  const output = JSON.stringify(view.toJSON());
  for (const words of [feeling, wish, onlyWish.nodes[1].visible_label, unrelated.nodes[1].visible_label]) {
    assert.equal(output.split(words).length - 1, 1);
  }
  assert.equal(output.split('この選び方を重ねた自分を想像すると、どう感じますか？').length - 1, 2);
  assert.equal(output.split('これから、そういう自分でいたいですか？').length - 1, 1);
  const display = output.slice(output.indexOf(onlyWish.visible_label), output.indexOf(onlyWish.nodes[1].visible_label));
  assert(display.lastIndexOf('2. もしもの選択・仮定') > display.indexOf('どう感じますか？'));
  assert.deepEqual(value, original);
  assert.equal(h.calls.length, 1);
  await act(async () => view.unmount());
});
