const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const Renderer = require('react-test-renderer');
const babel = require('@babel/core');
const rootPath = path.resolve(__dirname, '..');
const compiledSources = new Map();

function loadSource(file, dependencies) {
  if (!compiledSources.has(file)) {
    const source = fs.readFileSync(path.join(rootPath, file), 'utf8');
    compiledSources.set(file, babel.transformSync(source, { babelrc: false, configFile: false,
      presets: [require.resolve('@babel/preset-react')], plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')] }).code);
  }
  const module = { exports: {} };
  Function('require', 'module', 'exports', compiledSources.get(file))(dependencies, module, module.exports);
  return module.exports;
}
const colors = {
  FIELD_BG: '#FFFFFF', CARD_BORDER: '#D7D2C9', TITLE_GOLD: '#800020', GOLD_BUTTON: '#5A1020',
  TEXT_ON_LIGHT: '#272123', TEXT_SUBTLE: '#6B625C',
};
const ui = {
  typography: {
    screenTitle: { fontSize: 26, lineHeight: 34, fontWeight: '600' },
    description: { fontSize: 14, lineHeight: 22, fontWeight: '400' },
    meta: { fontSize: 12, lineHeight: 18, fontWeight: '400' },
  },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
};
function assertIntroText(root, expected) {
  const textNodes = root.root.findAllByType('Text');
  const intro = textNodes.slice(0, 3);
  assert.deepEqual(intro.map(node => node.props.children), expected);
  assert.deepEqual(intro.map(node => node.props.accessibilityRole), [undefined, 'header', undefined]);
  assert.equal(intro[1].props.style.at(-1).color, colors.TITLE_GOLD);
  assert.equal(intro[0].props.style.at(-1).color, colors.TEXT_SUBTLE);
  assert.equal(intro[2].props.style.at(-1).color, colors.TEXT_SUBTLE);
  assert.ok(intro.every(node => !node.props.numberOfLines));
}

test('Plus purchase waits for a current sales decision while restore stays available', async t => {
  const open = { sales_enabled: true, client_sales_enabled: true,
    plans: {
      plus: { visible: true, purchasable: true, cta_label: 'Plusを申し込む', features: ['旧機能説明'] },
      premium: { visible: true, purchasable: true, title: 'Premiumプラン' },
    } };
  const closed = { ...open, client_sales_enabled: false };
  const actions = [];
  const refreshes = [];
  const purchaseOptions = [];
  const testCheckoutRequests = [];
  let getTestCheckout = async () => ({ enabled: false });
  let result = open;
  let account = 'A';
  let signedIn = 'A';
  let iapConnections = 0;
  let checkingStoreTier;
  const appStateListeners = new Set();
  const subscription = { tier: 'free', ownerId: 'A', loading: false,
    subscriptionBootstrap: open, subscriptionBootstrapLoading: true,
    refreshSubscriptionBootstrap: async options => { refreshes.push(['catalog', options]); actions.push('refresh'); return result; },
    refreshTier: async options => { refreshes.push(['tier', options]); return options.force && checkingStoreTier ? checkingStoreTier : null; } };
  const native = { View: 'View', Text: 'Text', TouchableOpacity: 'TouchableOpacity',
    ScrollView: 'ScrollView', StatusBar: 'StatusBar', ActivityIndicator: 'Spinner',
    Linking: { openURL: async () => {} },
    AppState: { currentState: 'active', addEventListener: (_event, listener) => {
      appStateListeners.add(listener);
      return { remove: () => appStateListeners.delete(listener) };
    } },
    Alert: { alert: title => actions.push(title) }, Platform: { OS: 'ios' }, StyleSheet: { create: x => x } };
  const previousDev = global.__DEV__;
  global.__DEV__ = false;
  const dependencies = name => {
    if (name === 'react') return React;
    if (name === 'react-native') return native;
    if (name === 'react-native-safe-area-context') return { SafeAreaView: 'SafeAreaView' };
    if (name === 'react-native-vector-icons/Ionicons') return 'Ionicons';
    if (name.endsWith('/CocolonBackButton')) return 'BackButton';
    if (name.endsWith('/ThemeContext')) return { useTheme: () => ({ colors, themeName: 'light' }) };
    if (name === '../theme/subscriptionThemes') return loadSource('theme/subscriptionThemes.js', dependencies);
    if (name.endsWith('/SubscriptionContext')) return { useSubscription: () => subscription };
    if (name.endsWith('/AuthContext')) return { useAuth: () => ({ user: { id: signedIn } }) };
    if (name.endsWith('/AppRuntimeContext')) return { useAppRuntime: () => ({ isFeatureEnabled: () => true }) };
    if (name === '../hooks/useOwnerRequestScope') return loadSource('hooks/useOwnerRequestScope.js', dependencies);
    if (name.endsWith('/subscriptionUiAvailability')) return { PREMIUM_UI_ENABLED: false };
    if (name === '../lib/subscriptionApi') return { getSubscriptionTestCheckout: options => {
      testCheckoutRequests.push(options);
      return getTestCheckout(options);
    } };
    if (name.endsWith('/uiTokens')) return { makeUiTokens: () => ui };
    if (name.endsWith('/applyTypographyTokens')) return { applyTypographyTokens: styles => styles };
    if (name.endsWith('/iapService')) return { ensureIapConnection: async () => { iapConnections++; },
      requestSubscriptionForPlan: async (plan, options) => {
        purchaseOptions.push(options);
        actions.push([plan, options.expectedUserId]);
        return {};
      } };
    if (name.endsWith('/iapRuntimeCatalog')) return { getPurchaseSku: () => 'plus', getRecognizedSkusForPlan: () => [],
      resolveSubscriptionLinks: () => ({}), getSubscriptionPlanConfig: () => ({}), getSubscriptionPolicy: () => ({}) };
    if (name.endsWith('/iapConfig')) return {};
    if (name.endsWith('/supabase')) return { supabase: { auth: { getSession: async () => ({
      data: { session: { access_token: 'fixture', user: { id: account } } },
    }) } } };
    assert.fail(`Unexpected subscription-screen import ${name}`);
  };
  const Screen = loadSource('screens/SubscriptionSelectScreen.js', dependencies).default;
  const navigate = {};
  const render = () => React.createElement(Screen, { navigation: navigate });
  let root;
  t.after(() => {
    if (root) Renderer.act(() => root.unmount());
    if (previousDev === undefined) delete global.__DEV__;
    else global.__DEV__ = previousDev;
  });
  await Renderer.act(async () => { root = Renderer.create(render()); });
  const buttonByText = title => root.root.findAllByType('TouchableOpacity').find(button =>
    button.findAllByType('Text').some(label => label.props.children === title));

  await t.test('the Settings card displays a confirmed plan during a passive read without preparing purchases', async t => {
    subscription.tier = 'plus';
    subscription.loading = true;
    const summarize = () => React.createElement(Screen, { navigation: navigate,
      renderSettings: summary => React.createElement('SettingsPlan', summary) });
    let settings;
    t.after(() => {
      if (settings) Renderer.act(() => settings.unmount());
      subscription.tier = 'free';
      subscription.ownerId = signedIn = 'A';
      subscription.loading = false;
    });
    const existingConnections = iapConnections;
    const checkedFrom = refreshes.length;
    await Renderer.act(async () => { settings = Renderer.create(summarize()); });
    const plan = () => settings.root.findByType('SettingsPlan').props;
    assert.equal(plan().loading, false);
    assert.equal(plan().currentLabel, 'Plusプラン');
    assert.equal(iapConnections, existingConnections);
    assert.deepEqual(refreshes.slice(checkedFrom).map(([name, options]) => [name, options.force]),
      [['catalog', false], ['tier', false]]);

    signedIn = 'B';
    await Renderer.act(async () => settings.update(summarize()));
    assert.equal(plan().loading, true, 'a cached plan cannot clear the next owner’s wait');
    assert.notEqual(plan().currentLabel, 'Plusプラン');

    subscription.ownerId = 'B';
    subscription.tier = 'free';
    subscription.loading = false;
    await Renderer.act(async () => settings.update(summarize()));
    assert.equal(plan().loading, false);
    assert.equal(plan().currentLabel, 'Freeプラン');
  });

  await t.test('returning from store management still checks for a plan change before displaying it', async t => {
    subscription.tier = 'plus';
    let completeVerification;
    checkingStoreTier = new Promise(resolve => { completeVerification = resolve; });
    const summarize = () => React.createElement(Screen, { navigation: navigate,
      renderSettings: summary => React.createElement('SettingsPlan', summary) });
    let settings;
    t.after(() => {
      completeVerification(null);
      if (settings) Renderer.act(() => settings.unmount());
      checkingStoreTier = null;
      subscription.tier = 'free';
    });
    await Renderer.act(async () => { settings = Renderer.create(summarize()); });
    const plan = () => settings.root.findByType('SettingsPlan').props;
    assert.equal(plan().manageEnabled, true);
    await Renderer.act(async () => { await plan().onOpenManageSubscription(); });
    await Renderer.act(async () => { for (const listener of appStateListeners) listener('active'); });
    assert.deepEqual(refreshes.at(-1), ['tier', { force: true }]);
    assert.equal(plan().loading, true);
    await Renderer.act(async () => {
      subscription.tier = 'free';
      settings.update(summarize());
      completeVerification('free');
    });
    assert.equal(plan().loading, false);
    assert.equal(plan().currentLabel, 'Freeプラン');
  });

  await t.test('only the Plus card has expandable details between its summary and current badge', async () => {
    const visibleText = () => JSON.stringify(root.toJSON());
    const textLabels = () => root.root.findAllByType('Text').map(node => node.props.children);
    const plusSummary = '関係する過去の記録も踏まえたEmlisの返事が届きます。わたしを知る問いやわたしマップで振り返り、ピースは配色や書体を選べます。';
    subscription.tier = 'plus';
    Renderer.act(() => root.update(render()));
    const initialText = visibleText();
    for (const label of [
      '日々の気持ちを、残して振り返る。',
      '気持ちを記録すると、Emlisから返事が届きます。こころグラフで振り返ったり、残したい言葉をピースにしたりできます。',
      '重ねた記録から、自分の選び方を知る。',
      plusSummary, '無料', '月額680円',
    ]) assert.ok(initialText.includes(label), label);
    assert.doesNotMatch(initialText, /記録1件につき最大1問|ピースの画像化は|Premiumプラン|旧機能説明/);
    const initialLabels = textLabels();
    const summaryIndex = initialLabels.indexOf(plusSummary);
    assert.equal(initialLabels[summaryIndex + 1], '詳しく見る');
    assert.equal(initialLabels[summaryIndex + 2], '現在');

    const expand = buttonByText('詳しく見る');
    assert.equal(expand.props.accessibilityRole, 'button');
    assert.deepEqual(expand.props.accessibilityState, { expanded: false });
    await Renderer.act(async () => expand.props.onPress());
    assert.deepEqual(buttonByText('詳細を閉じる').props.accessibilityState, { expanded: true });
    const expandedLabels = textLabels();
    const detailedText = expandedLabels.slice(expandedLabels.indexOf('詳細を閉じる') + 1, expandedLabels.indexOf('現在')).join('\n');
    assert.match(detailedText, /記録1件につき最大1問が届きます。答えずに進むこともできます/);
    assert.match(detailedText, /気になるテーマを選んで問いを受け取り/);
    assert.match(detailedText, /保存済みの月次マップを全期間/);
    assert.match(detailedText, /配色、書体、文字の大きさや揃え方/);
    assert.match(detailedText, /専用のカラーテーマ6種類/);
    assert.doesNotMatch(detailedText, /Free|Plus|Premium|日本時間の毎月1日|無制限/);
    await Renderer.act(async () => buttonByText('詳細を閉じる').props.onPress());
    assert.equal(visibleText(), initialText);

    subscription.tier = 'free';
    Renderer.act(() => root.update(render()));
    assert.ok(buttonByText('詳しく見る'));

    subscription.subscriptionBootstrap = { ...open, plans: { ...open.plans, plus: { visible: false } } };
    Renderer.act(() => root.update(render()));
    assert.equal(buttonByText('詳しく見る'), undefined);
    assert.doesNotMatch(visibleText(), /重ねた記録から|ピースの画像化は|Premiumプラン/);

    subscription.subscriptionBootstrap = open;
    Renderer.act(() => root.update(render()));
  });

  const restoreButton = root.root.findByProps({ accessibilityLabel: '購入内容を復元' });
  const loadingPurchase = buttonByText('販売設定を確認中');
  assert.equal(loadingPurchase.props.disabled, true);
  assert.equal(restoreButton.props.disabled, false);
  actions.length = 0;
  await Renderer.act(async () => { await loadingPurchase.props.onPress(); });
  assert.deepEqual(actions, []);

  subscription.subscriptionBootstrapLoading = false;
  Renderer.act(() => root.update(render()));
  const openPurchase = buttonByText('Plusを申し込む');
  assert.equal(openPurchase.props.disabled, false);
  result = closed;
  await Renderer.act(async () => { await openPurchase.props.onPress(); });
  assert.deepEqual(actions, ['refresh', '現在受付を停止しています']);

  actions.length = 0;
  result = open;
  account = 'B';
  await Renderer.act(async () => { await openPurchase.props.onPress(); });
  assert.deepEqual(actions, []);

  account = 'A';
  await Renderer.act(async () => { await openPurchase.props.onPress(); });
  assert.deepEqual(actions.slice(0, 2), ['refresh', ['plus', 'A']]);
  assert.equal(Object.hasOwn(purchaseOptions.at(-1), 'testCheckout'), false);

  await t.test('only the owner with private approval can test Plus while public sales stay closed', async () => {
    const salesStopped = { ...closed, sales_enabled: false,
      plans: { ...closed.plans, plus: { ...closed.plans.plus, purchasable: false } } };
    assert.deepEqual(testCheckoutRequests, []);
    getTestCheckout = async options => ({ enabled: options.expectedUserId === 'A' });
    subscription.subscriptionBootstrap = salesStopped;
    await Renderer.act(async () => { root.update(render()); });
    assert.equal(buttonByText('Plusをテスト購入').props.disabled, false);
    assert.equal(buttonByText('Plusを申し込む'), undefined);
    assert.deepEqual(testCheckoutRequests.map(request => request.expectedUserId), ['A']);

    actions.length = 0;
    getTestCheckout = async () => { throw Error('verification unavailable'); };
    await Renderer.act(async () => { await buttonByText('Plusをテスト購入').props.onPress(); });
    assert.deepEqual(actions, ['テスト購入を開始できませんでした']);
    assert.equal(buttonByText('受付停止中').props.disabled, true);

    getTestCheckout = async () => ({ enabled: true });
    subscription.subscriptionBootstrap = { ...salesStopped };
    await Renderer.act(async () => { root.update(render()); });
    actions.length = 0;
    await Renderer.act(async () => { await buttonByText('Plusをテスト購入').props.onPress(); });
    assert.deepEqual(actions[0], ['plus', 'A']);
    assert.equal(testCheckoutRequests.at(-1).expectedUserId, 'A');
    assert.equal(purchaseOptions.at(-1).testCheckout, true);

    let releaseDecision;
    getTestCheckout = () => new Promise(resolve => { releaseDecision = resolve; });
    actions.length = 0;
    let pendingCheckout;
    await Renderer.act(async () => {
      pendingCheckout = buttonByText('Plusをテスト購入').props.onPress();
    });
    const outgoing = testCheckoutRequests.at(-1);
    getTestCheckout = async () => ({ enabled: false });
    account = signedIn = subscription.ownerId = 'B';
    await Renderer.act(async () => { root.update(render()); });
    assert.equal(outgoing.signal.aborted, true);
    assert.equal(buttonByText('Plusをテスト購入'), undefined);
    await Renderer.act(async () => {
      releaseDecision({ enabled: true });
      await pendingCheckout;
    });
    assert.equal(buttonByText('受付停止中').props.disabled, true);
    assert.deepEqual(actions, []);
  });
});

test('Home shows the Japanese weekday and refreshes the date at local midnight and on app return', t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: new Date(2026, 10, 6, 23, 59, 59, 750) });
  let appStateListener;
  const AppState = {
    currentState: 'active',
    addEventListener(event, listener) {
      assert.equal(event, 'change');
      appStateListener = listener;
      return { remove: () => { appStateListener = null; } };
    },
  };
  const native = { AppState, View: 'View', Text: 'Text', StyleSheet: { create: value => value } };
  const dependencies = name => {
    if (name === 'react') return React;
    if (name === 'react-native') return native;
    if (name.endsWith('/CocolonScreenIntro')) return loadSource('components/CocolonScreenIntro.js', dependencies);
    assert.fail(`Unexpected Home intro import ${name}`);
  };
  const HomeScreenIntro = loadSource('screens/input/HomeScreenIntro.js', dependencies).default;
  let root;
  Renderer.act(() => { root = Renderer.create(React.createElement(HomeScreenIntro, { colors, ui })); });
  t.after(() => {
    Renderer.act(() => root.unmount());
    assert.equal(appStateListener, null);
  });
  const textBelowDate = ['今のあなたを、言葉に。', 'まとまっていなくても、そのままで。'];
  assertIntroText(root, ['11月6日 金曜日', ...textBelowDate]);

  Renderer.act(() => t.mock.timers.tick(500));
  assertIntroText(root, ['11月7日 土曜日', ...textBelowDate]);

  Renderer.act(() => appStateListener('background'));
  t.mock.timers.setTime(new Date(2026, 10, 10, 11).getTime());
  Renderer.act(() => appStateListener('active'));
  assertIntroText(root, ['11月10日 火曜日', ...textBelowDate]);
});

test('the Piece heading renders the introduction without header shortcuts', t => {
  const native = { Text: 'Text', View: 'View', StyleSheet: { create: value => value } };
  const dependencies = name => {
    if (name === 'react') return React;
    if (name === 'react-native') return native;
    if (name.endsWith('/CocolonScreenIntro')) return loadSource('components/CocolonScreenIntro.js', dependencies);
    if (name.endsWith('/PieceScreenIntro')) return loadSource('screens/piece/PieceScreenIntro.js', dependencies);
    assert.fail(`Unexpected Piece header import ${name}`);
  };
  const NexusHeader = loadSource('screens/nexus/NexusHeader.js', dependencies).default;
  let root;
  Renderer.act(() => {
    root = Renderer.create(React.createElement(NexusHeader, {
      colors, ui, titleRef: React.createRef(),
    }));
  });
  t.after(() => Renderer.act(() => root.unmount()));
  assertIntroText(root, ['ひとりひとりの記録から', 'ことばを、分け合う。', '言葉や気持ちにふれて、共鳴を届ける。']);
  assert.equal(root.root.findAllByType('Pressable').length, 0);
  assert.equal(root.toJSON().children[1].children[0], 'ことばを、分け合う。');
});

function mount(t, changes = {}, initialUnreadCount = 0, theme = { colors, ui }) {
  const navigated = [], actions = [];
  let unreadCount = initialUnreadCount;
  let requestsUnread = false;
  const subscription = { loading:false, tier:'free', currentLabel:'Freeプラン', actionBusy:false,
    restoreLoading:false, restoreEnabled:true, manageEnabled:false, links:{ terms_url:'https://test/terms', privacy_url:'https://test/privacy', support_url:'https://test/support' },
    onRestorePurchases:()=>actions.push('restore'), onOpenManageSubscription:()=>actions.push('manage'), openExternalPage:(url)=>actions.push(url), ...changes };
  const native = { View:'View', Text:'Text', ActivityIndicator:'Spinner', StyleSheet:{create:x=>x} };
  const dependencies = name => {
    if(name==='react') return React;
    if(name==='react-native') return native;
    if(name==='../TutorialContext') return {useTutorial:()=>({isTutorialMode:false})};
    if(name==='../UnreadContext') return {useUnread:()=>({
      getFeatureUnread: (scope, key) => (scope === 'Settings' && key === 'notices' && unreadCount > 0) ||
        (scope === 'EmotionLog' && key === 'requests' && requestsUnread),
    })};
    if(name==='../components/UnreadBadge') return {ScreenUnreadBadge:'UnreadBadge'};
    if(name.includes('Ionicons')) return 'Icon';
    if(name.includes('CocolonPressable')) return {__esModule:true,default:'Pressable'};
    if(name.includes('applyTypographyTokens')) return {applyTypographyTokens:x=>x};
    if(name==='./AnalysisMenuCommon') return {AnalysisMenuScroll:'Scroll',useAnalysisMenuStyles:()=>theme};
    if(name==='../components/CocolonScreenIntro') return loadSource('components/CocolonScreenIntro.js', dependencies);
    return {__esModule:true,default:name};
  };
  const { SettingsHomeContent } = loadSource('screens/SettingsScreen.js', dependencies);
  const navigation = { navigate: route => navigated.push(route) };
  const render = () => React.createElement(SettingsHomeContent, { subscription, navigation });
  let root; Renderer.act(()=>{root=Renderer.create(render());});
  t.after(()=>Renderer.act(()=>root.unmount()));
  return {root,actions,navigated,subscription,button:label=>root.root.findAllByType('Pressable').find(x=>x.props.accessibilityLabel===label),
    async updateUnread(nextUnreadCount, nextRequestsUnread) {
      unreadCount = nextUnreadCount;
      requestsUnread = nextRequestsUnread;
      await Renderer.act(async () => root.update(render()));
    }};
}
test('settings shows the live plan first, with the existing embedded controls and plan actions', t=>{
  const h=mount(t,{tier:'plus',currentLabel:'Plusプラン',manageEnabled:true});
  const labels=h.root.root.findAllByType('Text').map(x=>x.props.children).filter(x=>typeof x==='string');
  assert.ok(labels.indexOf('現在のプラン')<labels.indexOf('お知らせ'));
  assert.ok(labels.indexOf('アプリ設定')<labels.indexOf('サブスク加入状況'));
  assert.ok(labels.indexOf('サブスク加入状況')<labels.indexOf('その他'));
  assert.equal(labels.filter(label => label === '現在のプラン').length, 1);
  assert.equal(h.root.root.findByType('./SettingsAppSettingsScreen').props.embedded,true);
  assert.equal(h.root.root.findByType('./SettingsOtherScreen').props.embedded,true);
  h.button('購入内容を復元').props.onPress(); h.button('サブスクリプションを管理').props.onPress();
  assert.deepEqual(h.actions,['restore','manage']);
  h.button('プランを選ぶ').props.onPress(); assert.deepEqual(h.navigated,['SubscriptionSelect']);
});
test('settings opens notices above the existing account access', async t=>{
  const h = mount(t, {}, 2);
  await Renderer.act(async () => {});
  assertIntroText(h.root, ['YOUR SPACE', '設定', 'あなたに合う使い方で。']);
  const labels = h.root.root.findAllByType('Text').map(node => node.props.children);
  assert.ok(labels.indexOf('あなたに合う使い方で。') < labels.indexOf('現在のプラン'));
  assert.ok(labels.indexOf('現在のプラン') < labels.indexOf('お知らせ'));
  assert.ok(labels.indexOf('お知らせ') < labels.indexOf('アカウント'));
  assert.ok(labels.indexOf('アカウント') < labels.indexOf('アプリの使い方'));
  assert.ok(labels.indexOf('アプリの使い方') < labels.indexOf('アプリ設定'));
  for (const label of ['お知らせを開く', 'アカウントを開く']) {
    const surface = h.button(label).props.style[0];
    assert.equal(surface.backgroundColor, colors.FIELD_BG);
    assert.equal(surface.borderColor, colors.CARD_BORDER);
  }
  assert.deepEqual(h.button('お知らせを開く').props.accessibilityValue, { text: '未読あり' });
  assert.equal(h.root.root.findAllByType('UnreadBadge').length, 1);
  h.button('お知らせを開く').props.onPress();
  h.button('アカウントを開く').props.onPress();
  h.button('アプリの使い方').props.onPress();
  assert.deepEqual(h.navigated, ['NoticeHistory', 'Account', 'CocolonGuide']);
  await h.updateUnread(0, true);
  assert.equal(h.button('お知らせを開く').props.accessibilityValue, undefined);
  assert.deepEqual(h.button('アカウントを開く').props.accessibilityValue, { text: '未読あり' });
  await h.updateUnread(0, false);
  assert.equal(h.root.root.findAllByType('UnreadBadge').length, 0);

  const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  assert.doesNotMatch(read('navigation/MainTabs.js'), /settingsAccountAvatar|headerRightSlot/);
  assert.doesNotMatch(read('components/GlobalFrameLayout.js'), /headerRightSlot/);
  assert.match(read('navigation/SettingsStackNavigator.js'), /contentStyle: \{ backgroundColor: colors\.BG_SILVER \}/);
  assert.match(read('navigation/SettingsStackNavigator.js'), /<SettingsStack\.Screen name="NoticeHistory">\s*\{\(props\) => <NoticeHistoryScreen \{\.\.\.props\} fromSettings \/>\}/);
  assert.match(read('navigation/InputStackNavigator.js'), /<InputStack\.Screen name="NoticeHistory" component=\{NoticeHistoryScreen\}/);
});
test('settings prevents plan navigation during restore and keeps Free management disabled',t=>{
  const h=mount(t,{actionBusy:true});
  for(const label of ['現在のプランと加入状況を開く','プランを選ぶ','購入内容を復元','サブスクリプションを管理']) assert.equal(h.button(label).props.disabled,true);
  h.button('プランを選ぶ').props.onPress(); h.button('現在のプランと加入状況を開く').props.onPress();
  assert.deepEqual(h.navigated,[]);
});
test('loading plan never presents a fabricated Plus subscription',t=>{
  const h=mount(t,{loading:true,currentLabel:'Plusプラン'});
  assert.equal(h.root.root.findAllByType('Spinner').length,1);
  assert.ok(!h.root.root.findAllByType('Text').some(x=>x.props.children==='Plus'));
  assert.deepEqual(h.button('現在のプランと加入状況を開く').props.accessibilityValue, { text: '確認中' });
});

test('settings plan card describes each active tier without pricing in every theme', t => {
  const catalog = loadSource('theme/subscriptionThemes.js', name => assert.fail(`Unexpected theme catalog import ${name}`));
  const { THEME_PALETTES } = loadSource('theme/ThemeContext.js', name => {
    if (name === 'react') return React;
    if (name === './subscriptionThemes') return catalog;
    return {};
  });
  const { makeUiTokens } = loadSource('ui/uiTokens.js', name => assert.fail(`Unexpected UI token import ${name}`));
  const plans = [
    ['free', 'Free', '今日の気持ちを、そっと残す。'],
    ['plus', 'Plus', '重ねた日々から、今のわたしを見つめる。'],
    ['premium', 'Premium', 'これからのわたしに、選べる余白を。'],
  ];
  for (const [themeName, colors] of Object.entries(THEME_PALETTES)) {
    for (const [tier, name, description] of plans) {
      const theme = { colors, ui: makeUiTokens(colors, themeName) };
      const h = mount(t, { tier, currentLabel: `${name}プラン`, currentPriceLabel: '表示しない月額680円' }, 0, theme);
      const card = h.button('現在のプランと加入状況を開く');
      const text = card.findAllByType('Text');
      assert.deepEqual(text.map(node => node.props.children), ['現在のプラン', name, description]);
      assert.deepEqual(card.props.accessibilityValue, { text: `${name}、${description}` });
      assert.equal(card.props.style.backgroundColor, colors.GOLD_BUTTON);
      assert.equal(card.props.style.borderColor, colors.SECTION_BORDER);
      assert.ok(text.every(node => node.props.style.color === colors.ACCENT_TEXT && !node.props.numberOfLines));
      card.props.onPress();
      assert.deepEqual(h.navigated, ['SubscriptionSelect']);
    }
  }
});

async function mountThemeSettings(t, { storage, pendingReads = new Map(), ownerId = null, tier = 'free' }) {
  let auth = { user: ownerId ? { id: ownerId } : null, authOwnerGeneration: 0 };
  let subscription = { ownerId, isPaid: tier === 'plus' || tier === 'premium' };
  const native = {
    View: 'View', Text: 'Text', Pressable: 'Pressable',
    StyleSheet: {
      create: styles => styles,
      flatten: styles => Object.assign({}, ...styles.filter(Boolean)),
    },
    Animated: { Value: class {}, View: 'AnimatedView', timing: () => ({ start() {} }) },
  };
  const modules = new Map();
  function load(file) {
    if (!modules.has(file)) {
      modules.set(file, loadSource(file, name => {
        if (name === 'react') return React;
        if (name === 'react-native') return native;
        if (name.endsWith('/Ionicons')) return 'Icon';
        if (name === '../AuthContext') return { useAuth: () => auth };
        if (name === '../SubscriptionContext') return { useSubscription: () => subscription };
        if (name === '@react-native-async-storage/async-storage') return {
          getItem: async key => pendingReads.get(key) ?? storage.get(key) ?? null,
          setItem: async (key, value) => { storage.set(key, value); },
          removeItem: async key => { storage.delete(key); },
        };
        if (name === '../lib/apiClient') return { apiGet: async () => ({}) };
        if (name === './AnalysisMenuCommon') return {
          useAnalysisMenuStyles: () => ({ colors: theme.useTheme().colors, ui }),
        };
        return load(path.normalize(path.join(path.dirname(file), name + '.js')));
      }));
    }
    return modules.get(file);
  }
  const theme = load('theme/ThemeContext.js');
  const Settings = load('screens/SettingsAppSettingsScreen.js').default;
  let currentTheme;
  function SettingsHost() {
    currentTheme = theme.useTheme();
    return React.createElement(Settings, { embedded: true });
  }
  const render = () => React.createElement(theme.ThemeProvider, null, React.createElement(SettingsHost));
  let root;
  await Renderer.act(async () => { root = Renderer.create(render()); });
  t.after(() => Renderer.act(() => root.unmount()));
  const row = label => root.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === label);
  await Renderer.act(async () => row('カラーテーマの設定を開く').props.onPress());
  return {
    row, theme, get current() { return currentTheme; },
    setSession: (id, confirmedTier, confirmedOwner = id, authLoading = false) => Renderer.act(async () => {
      auth = { user: id ? { id } : null, authLoading,
        authOwnerGeneration: auth.authOwnerGeneration + (id !== (auth.user?.id ?? null) ? 1 : 0) };
      subscription = { ownerId: confirmedOwner, isPaid: confirmedTier === 'plus' || confirmedTier === 'premium' };
      root.update(render());
    }),
  };
}

test('the settings theme list shows Default and Black & Navy first with six accessible paid locks', async t => {
  const deviceKey = 'cocolon.themeName';
  const ownerKey = 'cocolon.themeName.subscription.A';
  const storage = new Map([[deviceKey, 'dark'], [ownerKey, 'blue_mist']]);
  const h = await mountThemeSettings(t, { storage });
  const options = Object.entries(h.theme.THEME_LABELS_JA);
  assert.equal(options.length, 8);
  assert.deepEqual(options.slice(0, 3).map(([, label]) => label), ['デフォルト', 'ブラック＆ネイビー', 'トープ＆ゴールド']);
  function assertLocks() {
    for (const [, label] of options.slice(2)) {
      const option = h.row(`${label} サブスクプラン専用`);
      assert.deepEqual(option.props.accessibilityState, { selected: false, disabled: true });
      assert.equal(option.props.disabled, true);
      assert.equal(option.props.onPress, undefined);
      assert.equal(option.findByType('Icon').props.name, 'lock-closed-outline');
    }
    for (const [key, label] of options.slice(0, 2)) {
      const option = h.row(key === h.current.themeName ? `${label} 現在選択中` : label);
      assert.equal(option.props.disabled, false);
    }
  }
  assert.equal(h.current.themeName, 'dark');
  assertLocks();

  await h.setSession('A', 'plus', 'B');
  assertLocks();
  await h.setSession('A', 'plus', 'A', true);
  assertLocks();
  await h.setSession('A', 'unknown');
  assertLocks();
  await Renderer.act(async () => h.current.setThemeName('orange_sand'));
  assert.equal(storage.get(ownerKey), 'blue_mist');

  await h.setSession('A', 'plus');
  assert.equal(h.current.themeName, 'blue_mist');
  assert.equal(h.current.colors, h.theme.THEME_PALETTES.blue_mist);
  const selectOrange = h.row(h.theme.THEME_LABELS_JA.orange_sand).props.onPress;
  await Renderer.act(async () => selectOrange());
  assert.equal(h.current.themeName, 'orange_sand');
  assert.equal(storage.get(ownerKey), 'orange_sand');

  await h.setSession('A', 'free');
  assert.equal(h.current.themeName, 'dark');
  assertLocks();
  await Renderer.act(async () => h.current.setThemeName('light'));
  assert.equal(storage.get(deviceKey), 'dark');
  assert.equal(storage.get(ownerKey), 'orange_sand');

  await h.setSession('A', 'premium');
  assert.equal(h.current.themeName, 'orange_sand');
  await Renderer.act(async () => h.row('トープ＆ゴールド').props.onPress());
  assert.equal(h.row('カラーテーマの設定を閉じる').props.accessibilityValue.text, 'トープ＆ゴールド');
  assert.equal(h.current.themeName, 'light');
  assert.equal(storage.get(deviceKey), 'dark');
  assert.equal(storage.get(ownerKey), 'light');
  await h.setSession('A', 'free');
  assert.equal(h.current.themeName, 'dark');
  await h.setSession('A', 'plus');
  assert.equal(h.current.themeName, 'light');
  await Renderer.act(async () => h.current.setThemeName('default'));
  assert.equal(storage.has(ownerKey), false);
  await Renderer.act(async () => selectOrange());
  assert.equal(h.current.themeName, 'default');
  assert.equal(storage.has(ownerKey), false);
});

test('late theme reads and controls never apply a previous account’s paid theme', async t => {
  const ownerKey = id => `cocolon.themeName.subscription.${id}`;
  const storage = new Map([['cocolon.themeName', 'light']]);
  let resolveA, resolveB;
  const pendingReads = new Map([
    [ownerKey('A'), new Promise(resolve => { resolveA = resolve; })],
    [ownerKey('B'), new Promise(resolve => { resolveB = resolve; })],
  ]);
  const h = await mountThemeSettings(t, { storage, pendingReads, ownerId: 'A', tier: 'plus' });
  assert.equal(h.current.themeName, 'default');
  const staleSelection = h.current.setThemeName;
  await h.setSession('B', 'plus', 'A');
  assert.equal(h.current.themeName, 'default');
  await h.setSession('B', 'plus');
  await Renderer.act(async () => staleSelection('pink_rose'));
  assert.equal(storage.has(ownerKey('A')), false);
  assert.equal(h.current.themeName, 'default');
  await Renderer.act(async () => h.current.setThemeName('green_fern'));
  await Renderer.act(async () => { resolveA('blue_mist'); resolveB('purple_lilac'); });
  assert.equal(h.current.themeName, 'green_fern');
  assert.equal(storage.get(ownerKey('B')), 'green_fern');

  await h.setSession(null, 'plus', 'B');
  assert.equal(h.current.themeName, 'default');
  await h.setSession('C', 'plus');
  assert.equal(h.current.themeName, 'default');
  assert.equal(storage.has(ownerKey('C')), false);
  await h.setSession('A', 'premium');
  assert.equal(h.current.themeName, 'blue_mist');
});

function mountGuide(t, params, viewport = { width: 390, fontScale: 1 }, premiumUiEnabled) {
  const actions = [];
  const navigation = { canGoBack: () => true, goBack: () => actions.push('back') };
  const modules = new Map();
  const native = {
    Modal: ({ visible, children }) => visible ? React.createElement('Modal', null, children) : null,
    Pressable: 'Pressable', ScrollView: 'ScrollView', StatusBar: 'StatusBar', StyleSheet: { create: x => x },
    Text: 'Text', TouchableOpacity: 'Pressable', View: 'View',
    useWindowDimensions: () => viewport,
  };
  function load(file) {
    if (!modules.has(file)) {
      modules.set(file, loadSource(file, name => {
        if (name === 'react') return React;
        if (name === 'react-native') return native;
        if (name === 'react-native-safe-area-context') return {
          SafeAreaProvider: 'View', SafeAreaView: 'View',
          useSafeAreaInsets: () => ({ left: 0, right: 0 }),
        };
        if (name === '@react-navigation/native') return { useNavigation: () => navigation };
        if (name === '../AuthContext') return { useAuth: () => ({ user: { id: 'A' } }) };
        if (name === '../SubscriptionContext') return { useSubscription: () => ({ tier: 'free', ownerId: 'A', loading: false }) };
        if (name.endsWith('/Ionicons')) return 'Icon';
        if (name.endsWith('/ThemeContext')) return { useTheme: () => ({ colors, themeName: 'light' }) };
        if (name.endsWith('/CocolonButton')) return 'Button';
        if (name.endsWith('/subscriptionUiAvailability') && typeof premiumUiEnabled === 'boolean') {
          return { PREMIUM_UI_ENABLED: premiumUiEnabled };
        }
        return load(path.normalize(path.join(path.dirname(file), name + '.js')));
      }));
    }
    return modules.get(file);
  }
  const Guide = load('screens/CocolonGuideScreen.js').default;
  let root;
  Renderer.act(() => { root = Renderer.create(React.createElement(Guide, { route: { params } })); });
  t.after(() => Renderer.act(() => root.unmount()));
  const tabs = () => root.root.findAllByType('Pressable').filter(x => x.props.accessibilityRole === 'tab');
  return {
    root, actions, tabs,
    selected: () => tabs().filter(tab => tab.props.accessibilityState.selected).map(tab => tab.props.accessibilityLabel),
    text: () => root.root.findAllByType('Text').map(node => node.props.children),
    press: node => Renderer.act(() => node.props.onPress()),
  };
}

test('the release manual switches between all four chapters and resets the chapter scroll', t => {
  const h = mountGuide(t, undefined, undefined, false);
  assert.deepEqual(h.tabs().map(tab => tab.props.accessibilityLabel), ['感情入力', '分析', 'ピース', 'フォロー機能']);
  assert.deepEqual(h.selected(), ['感情入力']);
  for (const [label, excerpts] of [
    ['感情入力', ['Emlisからの応答と問い', '1件の記録につき最大1問', '今回はスキップ',
      '保存した記録を全期間見返せます']],
    ['分析', ['今日・週・月', 'わたしマップ', '本文の下に表示', '保存されたすべての月次マップ',
      '全プランで記録の全期間を見返せます']],
    ['ピース', ['ピースを作って行き先を選ぶ', 'Emlisに投稿', '画像化する', '「共有」を押すと端末の共有画面が開きます', '自分のピースの右下にあるメニュー', '「削除」を選ぶと、削除する前に確認が表示されます',
      '投稿履歴', '現在投稿しているピース',
      'Freeでは「ソフトペーパー」「静かな夜」の2色', 'Plusプランでは、選べる配色が増え']],
    ['フォロー機能', ['ID検索', 'フォローする', '申請必要', '相手の歯車', '感情通知を受け取る', '自分が投稿したピースと、フォロー中の人があなたに公開したピース', '感情・強さ・時刻']],
  ]) {
    const previousBody = h.root.root.findByType('ScrollView');
    h.press(h.tabs().find(tab => tab.props.accessibilityLabel === label));
    assert.deepEqual(h.selected(), [label]);
    const activeBody = h.root.root.findByType('ScrollView');
    if (label !== '感情入力') assert.notEqual(activeBody, previousBody);
    const visibleText = activeBody.findAllByType('Text').map(({ props }) => (
      React.Children.toArray(props.children).map(child => (
        typeof child === 'string' ? child : child.props.children
      )).join('')
    )).join('\n');
    for (const excerpt of excerpts) assert.ok(visibleText.includes(excerpt), excerpt);
    if (label === 'ピース') assert.doesNotMatch(visibleText, /月5件|毎月1日|無制限/);
    assert.doesNotMatch(visibleText, /Emlisからの問いを受け取る/);
    assert.doesNotMatch(visibleText, /もしもルート|Premium|プレミアム/);
    assert.doesNotMatch(visibleText, /非公開アカウント|ベルのボタン|三点ボタン/);
    assert.ok(!visibleText.includes('画面の見方'));
    assert.ok(!visibleText.includes('よく出てくる用語'));
  }
  const followApproval = h.root.root.findAllByType('Text').find(node => node.props.accessibilityRole === 'link' && node.props.children === 'フォロー申請');
  h.press(followApproval);
  assert.ok(h.text().includes('アカウントの「フォロー申請」で「申請必要」か「申請不要」を選びます。「申請必要」のとき、届いた申請はフォローリストの「承認待ち」から確認できます。共有されたユーザーIDでの検索は、どちらの設定でもできます。'));
  h.press(h.root.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === '用語説明を閉じる'));
  h.press(h.root.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === '戻る'));
  assert.deepEqual(h.actions, ['back']);
});

test('the Premium guide presents entitlement and keeps ordinary descriptions', t => {
  const home = mountGuide(t, { screenId: 'home' }, undefined, true);
  const map = mountGuide(t, { screenId: 'analysis' }, undefined, true);
  const piece = mountGuide(t, { screenId: 'piece' }, undefined, true);
  const guideText = h => JSON.stringify(h.root.toJSON());
  assert.match(guideText(home), /Plusは最大1問、Premiumは最大3問です。/);
  assert.match(guideText(home), /今回はスキップ/);
  assert.match(guideText(map), /こころグラフ/);
  assert.match(guideText(map), /わたしマップ/);
  assert.match(guideText(map), /この分岐を考える/);
  assert.match(guideText(map), /もしもルートはPremiumプラン限定です。/);
  assert.match(guideText(piece), /Freeでは「ソフトペーパー」「静かな夜」の2色/);
  assert.match(guideText(piece), /新しく作る画像は縦長の9:16です。/);
  assert.match(guideText(piece), /文字サイズは「標準」「小さい」から選べます。/);
  assert.match(guideText(piece), /Plus・Premiumプランでは[^。]*書体と文字の配置、ロゴの表示を変更できます。/);
  assert.match(guideText(piece), /Premiumでは文字色や背景色、枠、飾りも変更できます。/);
});

test('manual shortcuts select the requested chapter and the original inline definitions still open', t => {
  const home = mountGuide(t, { screenId: 'home' });
  assert.deepEqual(home.selected(), ['感情入力']);
  const term = home.root.root.findAllByType('Text').find(node => node.props.accessibilityRole === 'link' && node.props.children === '感情入力');
  home.press(term);
  assert.ok(home.text().includes('今の思考・行動・感情をまとめて記録する入力です。'));
  home.press(home.root.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === '用語説明を閉じる'));
  assert.equal(home.root.root.findAllByType('Modal').length, 0);

  for (const [params, title] of [
    [{ screenId: 'piece' }, 'ピース'],
    [{ screenId: 'analysis' }, '分析'],
    [{ screen_id: 'emotion_log' }, 'フォロー機能'],
  ]) {
    assert.deepEqual(mountGuide(t, params).selected(), [title]);
  }
});

test('the four chapter tabs make room for Japanese labels at large text sizes', t => {
  const regular = mountGuide(t);
  const large = mountGuide(t, undefined, { width: 320, fontScale: 1.6 });
  for (const tab of regular.tabs()) {
    assert.ok(tab.props.style({ pressed: false }).some(style => typeof style?.flexBasis === 'number'));
  }
  for (const tab of large.tabs()) {
    assert.ok(tab.props.style({ pressed: false }).some(style => style?.flexBasis === '46%'));
  }
  large.press(large.tabs().find(tab => tab.props.accessibilityLabel === 'フォロー機能'));
  assert.deepEqual(large.selected(), ['フォロー機能']);
});
