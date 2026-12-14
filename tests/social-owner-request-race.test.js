// Actual screen callbacks, owner hook and API adapters; all network/native I/O is synthetic.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const Renderer = require('react-test-renderer');
const babel = require('@babel/core');
const { act } = Renderer;
const ROOT = path.resolve(__dirname, '..');
const compiled = new Map();
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };
const tick = async () => { for (let i = 0; i < 30; i++) await Promise.resolve(); };

async function harness(t, file, initialTab = 'following', options = {}) {
  const control = { owner: 'A', generation: 0, session: { user: { id: 'A' }, access_token: 'synthetic-A' },
    authGate: null, holdRead: null, failWrite: false, ...options };
  const calls = [], events = [], alerts = [], routes = [], timers = [], listeners = new Set(), pushListeners = new Set(), modules = new Map();
  const noop = () => {};
  const tutorialPieces = [];
  const native = Object.fromEntries(['ActivityIndicator', 'KeyboardAvoidingView', 'Modal', 'Pressable', 'ScrollView', 'StatusBar',
    'Text', 'TextInput', 'TouchableOpacity', 'View', 'RefreshControl'].map(name => [name, name]));
  native.Keyboard = { addListener: () => ({ remove: noop }) };
  Object.assign(native, { Platform: { OS: 'ios' }, StyleSheet: { create: value => value, flatten: value => value },
    useWindowDimensions: () => ({ width: 390, height: 844, fontScale: 1 }),
    AppState: { currentState: 'active', addEventListener: (_name, listener) => {
      listeners.add(listener); return { remove: () => listeners.delete(listener) };
    } }, Alert: { alert: (...args) => alerts.push(args) },
    FlatList: props => React.createElement('List', props,
      props.ListHeaderComponent,
      props.data.length ? props.data.map((item, index) => React.createElement(React.Fragment, { key: item.id || item.notice_id || index }, props.renderItem({ item }))) : props.ListEmptyComponent,
      props.ListFooterComponent),
  });
  const navigationListeners = new Map();
  const navigation = { navigate: (...args) => routes.push(args), goBack: noop, isFocused: () => true,
    ...options.noticeNavigation,
    addListener(name, listener) {
      if (!navigationListeners.has(name)) navigationListeners.set(name, new Set());
      navigationListeners.get(name).add(listener);
      return () => navigationListeners.get(name).delete(listener);
    } };
  const unread = { getScopeUnread: () => false, getFeatureUnread: (scope, key) =>
      control.featureUnread?.[scope]?.[key] ?? key === 'feed',
    setUnread: (...args) => events.push(['unread', ...args]), setUnreadGroup: (...args) => events.push(['unreadGroup', ...args]),
    setPrefetch: (...args) => events.push(['prefetch', ...args]), getPrefetchEntryFresh: () => null,
    applyStartupSnapshot: value => events.push(['startup', value]) };
  const session = () => control.owner ? control.session : null;
  const auth = { getSession: async () => { if (control.authGate) await control.authGate.promise; return { data: { session: session() } }; },
    getUser: async () => ({ data: { user: session()?.user }, error: null }) };
  const notice = { notice_id: 'notice', title: 'お知らせ', body: '確認本文', is_read: false, actions: [] };
  const packet = (body, ok = true, status = ok ? 200 : 503) => ({ ok, status, text: async () => JSON.stringify(body), json: async () => body });
  function defaultBody(url, options) {
    const sharingPath = new URL(url).pathname;
    if (sharingPath === '/follow/followers/content-visibility') return { items: control.followerSettings || [] };
    if (options.method === 'PATCH' && sharingPath.endsWith('/content-visibility')) {
      const id = decodeURIComponent(sharingPath.split('/').at(-2));
      const target = control.followerSettings.find(row => row.follower_user_id === id);
      Object.assign(target, JSON.parse(options.body));
      return target;
    }
    if (sharingPath.endsWith('/content-reception')) {
      const id = decodeURIComponent(sharingPath.split('/').at(-2));
      const settings = control.receptionSettings ??= {};
      const target = settings[id] ??= { owner_user_id: id, receive_piece_posts: true, receive_emotion_notifications: true };
      if (options.method === 'PATCH') Object.assign(target, JSON.parse(options.body));
      return { ...target };
    }
    if (options.method !== 'GET') return control.writeResponse?.(sharingPath, options)
      ?? { unread_count: 0, resonated: true, resonances: 1 };
    const p = new URL(url).pathname;
    if (p === '/account/profile') {
      const target_user_id = new URL(url).searchParams.get('target_user_id');
      return { target_user_id, display_name: `${target_user_id}-name` };
    }
    if (p === '/deep-insight') return control.deepInsightState;
    if (p === '/deep-insight/history') return control.deepInsightHistory;
    if (p.startsWith('/deep-insight/questions/')) return control.notifiedQuestion;
    if (p === '/self-structure/latest/status') return control.mapStatus || { version_key: null, has_visible_content: false };
    if (p === '/nexus/pieces') return { items: control.pieceFeed?.(new URL(url)) ?? control.pieceFeedItems ?? [] };
    if (p === '/nexus/pieces/unread-status') return control.pieceUnreadStatus ?? { has_unread: false };
    if (p === '/piece/resonances/pieces' || p === '/nexus/history/resonances') {
      const limit = Number(new URL(url).searchParams.get('limit')) || 20;
      return { items: (control.resonanceHistoryItems || []).slice(0, limit) };
    }
    if (p.startsWith('/nexus/pieces/')) return control.legacyPieceDetail || {};
    if (p === '/notices/history') return control.noticesHistory?.(new URL(url)) ?? { items: [notice], unread_count: 1 };
    if (p === '/notices/current') return { feature_enabled: true, unread_count: control.noticeCount ?? 0 };
    if (p === '/follow/list') return { rows: [{ id: 'C', display_name: 'C-name' }, { id: 'D', display_name: 'D-name' }] };
    if (p === '/follow/stats') return { following_count: 2, follower_count: 0 };
    if (p.includes('/follow/requests')) return { requests: [{ request_id: 'request', requester_user_id: 'C', requester_display_name: 'C-name',
      target_user_id: 'C', target_display_name: 'C-name' }], total_items: 1 };
    if (p.includes('emotion-notification')) return { settings: [] };
    if (p === '/nexus/emotion-log') return { items: control.emotionLogItems || [
      { id: 'notification', owner_user_id: 'C', created_at: '2026-11-07T00:00:00Z', emotions: ['不安'] },
    ] };
    if (p === '/emotion-log/unread-status') return control.emotionUnreadStatus ?? { feed_unread: false, requests_unread: false };
    if (p.endsWith('/unread-status')) return { feed_unread: true, has_unread: false };
    return { items: [] };
  }
  const fetch = async (url, options) => {
    assert.equal(options.signal?.aborted, false, 'an obsolete operation must stop before the transport');
    const call = { url, path: new URL(url).pathname, options, owner: options.headers.Authorization?.replace('Bearer synthetic-', '') };
    calls.push(call);
    const hold = options.method === 'GET' ? control.holdRead : control.holdWrite;
    if (hold?.(call)) {
      Object.assign(call, deferred());
      return call.promise;
    }
    const readStatus = options.method === 'GET' ? control.readStatus?.(call) : undefined;
    if (readStatus) return packet(defaultBody(url, options), readStatus < 400, readStatus);
    const writeStatus = options.method !== 'GET' ? control.writeStatus?.(call) : undefined;
    if (writeStatus) return packet(defaultBody(url, options), writeStatus < 400, writeStatus);
    return packet(defaultBody(url, options), options.method === 'GET' ? !control.failRead?.(call) : !control.failWrite);
  };
  const timer = (callback, ms) => { const entry = { callback, ms, active: true }; timers.push(entry); return entry; };
  const clear = entry => { if (entry) entry.active = false; };
  function load(relative) {
    if (modules.has(relative)) return modules.get(relative);
    const filename = path.join(ROOT, relative);
    if (!compiled.has(relative)) compiled.set(relative, babel.transformSync(fs.readFileSync(filename, 'utf8'), {
      filename, babelrc: false, configFile: false, presets: [require.resolve('@babel/preset-react')],
      plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
    }).code);
    const module = { exports: {} }; modules.set(relative, module.exports);
    const requireLocal = name => {
      if (name === 'react') return React;
      if (name === 'react-native') return native;
      if (name === 'react-native-iap') return {};
      if (name === 'react-native-vector-icons/Ionicons') return 'Icon';
      if (name === 'react-native-safe-area-context') return { SafeAreaProvider: 'SafeAreaProvider', SafeAreaView: 'SafeAreaView', useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
      if (name === '@react-native-async-storage/async-storage') return {
        getItem: async key => control.storage?.[key] ?? null,
        setItem: async (key, value) => { (control.storage ??= {})[key] = value; },
        getAllKeys: async () => Object.keys(control.storage || {}),
        multiGet: async keys => keys.map(key => [key, control.storage?.[key] ?? null]),
        removeItem: async key => { delete (control.storage ??= {})[key]; },
      };
      if (name === '@react-native-firebase/messaging') return Object.assign(
        () => ({
          onMessage: listener => {
            pushListeners.add(listener); return () => pushListeners.delete(listener);
          },
          hasPermission: () => control.pushPermission?.() ?? Promise.resolve(1),
        }),
        { AuthorizationStatus: { AUTHORIZED: 1, PROVISIONAL: 2 } },
      );
      if (name === '@react-navigation/native') return {
        CommonActions: { preload: name => ({ type: 'PRELOAD', payload: { name } }) },
        StackActions: { popToTop: noop }, useNavigation: () => navigation, useIsFocused: () => true,
        useFocusEffect: effect => React.useEffect(() => {
          let cleanup = effect();
          const unFocus = navigation.addListener('focus', () => { cleanup?.(); cleanup = effect(); });
          const unBlur = navigation.addListener('blur', () => { cleanup?.(); cleanup = undefined; });
          return () => { cleanup?.(); unFocus(); unBlur(); };
        }, [effect]),
      };
      if (name === '@react-navigation/bottom-tabs') return { createBottomTabNavigator: () => ({
        Navigator: props => React.createElement('Navigator', props, props.children),
        Screen: props => typeof props.children === 'function' ? props.children({ navigation }) : null,
      }), BottomTabBar: 'BottomTabBar' };
      if (name === '@react-navigation/native-stack') return { createNativeStackNavigator: () => ({
        Navigator: ({ initialRouteName, children }) => React.Children.toArray(children)
          .find(screen => screen.props.name === (control.stackRoute ?? initialRouteName)),
        Screen: ({ name, children, component }) => {
          const props = { navigation, route: { name, params: control.screenParams } };
          return children ? children(props) : React.createElement(component, props);
        },
      }) };
      const target = name.startsWith('.') ? path.relative(ROOT, path.resolve(path.dirname(filename), name)) + '.js' : name;
      if (relative === 'navigation/PieceStackNavigator.js' && target.startsWith('screens/') && target !== 'screens/NexusScreen.js') {
        return { __esModule: true, default: path.basename(target, '.js'), PieceSavedActionScreen: 'PieceSavedActionScreen' };
      }
      if (target === 'lib/subscriptionUiAvailability.js' && typeof options.premiumUiEnabled === 'boolean') {
        return { PREMIUM_UI_ENABLED: options.premiumUiEnabled };
      }
      if (target === 'AuthContext.js') return { useAuth: () => ({ user: session()?.user, session: session(), initializing: false,
        screenReadCache: control.screenReadCache,
        recoveryMode: false, authOwnerGeneration: control.generation }) };
      if (target === 'UnreadContext.js') return { useUnread: () => unread };
      if (target === 'SubscriptionContext.js') return { useSubscription: () => ({ isPaid: false, loading: !!control.subscriptionLoading,
        tier: control.tier ?? (file === 'screens/DeepInsightScreen.js' ? 'plus' : 'free'),
        ownerId: control.subscriptionOwnerId ?? control.owner, subscriptionBootstrapLoaded: true, subscriptionBootstrapLoading: false }) };
      if (target === 'TutorialContext.js') return { useTutorial: () => ({ isTutorialMode: !!control.isTutorialMode, tutorialStep: 0, tutorialPieces,
        tutorialFlagsLoaded: true, tutorialIntroSeen: true, ensureTutorialPiecesSeed: noop, setTutorialStep: noop }) };
      if (target === 'AppRuntimeContext.js') return { useAppRuntime: () => ({
        isFeatureEnabled: name => (name === 'follower_sharing_enabled' && !!control.followerSharingEnabled) ||
          (name === 'piece_v2_preview_enabled' && !!control.piecePreviewEnabled) ||
          (name === 'piece_v2_owner_read_enabled' && !!control.pieceOwnerHistoryEnabled) ||
          (name === 'piece_v2_export_enabled' && !!control.pieceImageEnabled) ||
          (name === 'piece_v2_delete_enabled' && !!control.pieceDeleteEnabled),
      }) };
      if (target === 'tutorial/tutorialScenarioData.js') return { TUTORIAL_TOTAL_STEPS: 16, TUTORIAL_PIECES: [] };
      if (target === 'theme/ThemeContext.js') return { useTheme: () => {
        if (relative === 'screens/nexus/NexusPieceCard.js') control.onPieceCardRender?.();
        return { colors: options.colors ?? {}, themeName: options.themeName ?? 'light' };
      } };
      if (target === 'lib/supabase.js') return { supabase: { auth } };
      if (target === 'lib/user.js') return { getCurrentUserId: async () => control.owner };
      if (target === 'lib/monitoring.js') return { captureApiError: noop };
      if (target === 'navigation/navigationRef.js') return {
        navigationRef: { isReady: () => !!control.tabState, getRootState: () => control.tabState,
          dispatch: action => events.push(['navigation', action]) },
        buildAnalysisRootNavigationParams: value => value,
        requestOpenRoute: value => routes.push(value),
      };
      if (target === 'screens/AnalysisMenuCommon.js') return { AnalysisSubHeader: 'Header' };
      if (target === 'components/GlobalFrameLayout.js') return { __esModule: true, FRAME_BORDER_WIDTH: 0,
        default: props => React.createElement('GlobalFrameLayout', props, props.headerBottomSlot, props.children) };
      if (target === 'lib/noticeActionRuntime.js') return { ...load(target), getNoticeButtonActions: () => [{ label: 'リンクを開く' }],
        openNoticeAction: async (_action, { openInternalRoute }) => openInternalRoute(control.noticeActionRoute || 'Account') };
      if (target === 'components/TutorialOverlay.js') return { __esModule: true, default: 'TutorialOverlay',
        syncTutorialSpotlightTarget: async () => null, waitForTutorialFrames: async () => {} };
      if (target === 'components/UnreadBadge.js') return { __esModule: true, default: 'UnreadBadge', BottomTabUnreadBadge: 'UnreadBadge', ScreenUnreadBadge: 'UnreadBadge' };
      if (control.realFeedCards && ['screens/nexus/NexusPieceFeedSection.js', 'screens/nexus/NexusPieceCard.js',
        'screens/nexus/NexusHistorySection.js'].includes(target)) return load(target);
      if (control.realModerationActions && target === 'components/ModerationActions.js') return load(target);
      if (control.realNexusTabs && target === 'screens/nexus/NexusTabBar.js') return load(target);
      if (target === 'components/selfStructure/watashiMapAccessPolicy.js') return load(target);
      if (target.startsWith('components/') || target.startsWith('runtime/') || /navigation\/.*StackNavigator\.js$/.test(target) ||
          /screens\/nexus\/Nexus/.test(target) || target === 'screens/PieceOwnerHistoryScreen.js') {
        return { __esModule: true, default: path.basename(target, '.js'), BottomTabUnreadBadge: 'UnreadBadge' };
      }
      if (name.startsWith('.')) return load(target);
      return require(name);
    };
    Function('require', 'module', 'exports', 'fetch', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'console', compiled.get(relative))(
      requireLocal, module, module.exports, fetch, timer, clear, timer, clear, { warn: noop });
    modules.set(relative, module.exports); return module.exports;
  }
  const { default: Screen, DeepInsightReturnCacheContext } = load(file);
  let root;
  let routeKey = 0;
  let accountRoute;
  const element = () => {
    const screen = React.createElement(Screen, { key: routeKey, navigation,
      route: { params: { initialTab, ...control.screenParams } }, ...options.screenProps });
    if (control.mountNexusAccount) {
      const Account = load('screens/AccountScreen.js').default;
      const account = accountRoute ? React.createElement(Account, { navigation, route: accountRoute }) : null;
      return React.createElement(React.Fragment, null, screen, account);
    }
    return DeepInsightReturnCacheContext && control.returnCache
      ? React.createElement(DeepInsightReturnCacheContext.Provider, { value: control.returnCache }, screen) : screen;
  };
  await act(async () => { root = Renderer.create(element(), { createNodeMock: options.createNodeMock }); await tick(); });
  t.after(async () => { await act(async () => root.unmount()); });
  const h = { control, calls, events, alerts, routes, root,
    find: type => root.root.findByType(type),
    async flush() { await act(async () => { await tick(); }); },
    async reopen() { routeKey += 1; await act(async () => { root.update(element()); await tick(); }); },
    async update() { await act(async () => { root.update(element()); await tick(); }); },
    async openNavigatedAccount() {
      const [name, params] = routes.at(-1);
      assert.equal(name, 'Account');
      accountRoute = { params };
      await h.update();
    },
    async changeRecords(owner) { await act(async () => {
      load('lib/emotionRecordChanges.js').notifyEmotionRecordsChanged(owner); await tick();
    }); },
    async navigationEvent(name) { await act(async () => {
      for (const listener of [...(navigationListeners.get(name) || [])]) listener();
      await tick();
    }); },
    async updateParams(params) { control.screenParams = params; await act(async () => { root.update(element()); await tick(); }); },
    async publishFollowChange(change) { await act(async () => {
      load('screens/account/followChanges.js').publishFollowChange(change);
      await tick();
    }); },
    async publishNexusFeedChange(owner, tabs) { await act(async () => {
      load('lib/nexusFeedChanges.js').notifyNexusFeedChange(owner, tabs);
      await tick();
    }); },
    async publishNoticeReadChange(ownerId, unreadCount, generation = control.generation, noticeIds = []) { await act(async () => {
      load('lib/noticeReadChanges.js').publishNoticeReadChange({
        ownerId, generation, unreadCount, noticeIds, readAt: '2026-11-29T12:00:00Z',
      });
      await tick();
    }); },
    async switchTo(owner, generationDelta = 1) { control.owner = owner; control.generation += generationDelta;
      control.session = owner ? { user: { id: owner }, access_token: 'synthetic-' + owner } : null;
      await act(async () => { root.update(element()); await tick(); }); },
    async background(state) { await act(async () => { native.AppState.currentState = state;
      for (const listener of [...listeners]) listener(state); await tick(); }); },
    async backgroundCycle() { await act(async () => {
      for (const state of ['background', 'active']) { native.AppState.currentState = state;
        for (const listener of [...listeners]) listener(state); }
      await tick();
    }); },
    holdAuth() { control.authGate = deferred(); return control.authGate; },
    async releaseAuth(gate) { control.authGate = null; await act(async () => { gate.resolve(); await tick(); }); },
    async resolve(call, body, status = 200) {
      await act(async () => { call.resolve(packet(body, status < 400, status)); await tick(); });
    },
    async fireTimers(maxMs = 10000) { const pending = timers.filter(entry => entry.active && entry.ms < maxMs);
      await act(async () => { for (const entry of pending) { entry.active = false; entry.callback(); } await tick(); }); },
    async pollMapStatus() { await act(async () => {
      for (const entry of timers.filter(item => item.active && item.ms === 20000)) entry.callback();
      await tick();
    }); },
    async pollPieceStatus() { await act(async () => {
      for (const entry of timers.filter(item => item.active && item.ms === 30000)) entry.callback();
      await tick();
    }); },
    async push(data, fields) { await act(async () => {
      for (const listener of [...pushListeners]) listener({ data, ...fields }); await tick();
    }); },
    pushListeners,
    bannerCount: () => root.root.findAllByType('Text').filter(node => node.props.children === 'わたしマップが更新されました').length,
    bannerTimers: () => timers.filter(entry => entry.ms === 4500).length,
    mutations: () => calls.filter(call => call.options.method !== 'GET'),
  };
  await h.flush(); return h;
}

async function openFollowSettings(h, name = 'C-name') {
  const button = h.root.root.findByProps({ accessibilityLabel: `${name}のフォロー設定` });
  await act(async () => { button.props.onPress(); await tick(); });
}

function followButton(h, title) {
  return h.root.root.findAllByType('CocolonButton').find(node => node.props.title === title);
}

test('own follower menu shows independent saved defaults and changes only the selected permission', async t => {
  const defaults = follower_user_id => ({ follower_user_id, can_view_pieces: true, can_receive_emotion_notifications: true });
  const h = await harness(t, 'screens/FollowListScreen.js', 'followers', {
    followerSharingEnabled: true, followerSettings: [defaults('C'), { ...defaults('D'), can_view_pieces: false }],
  });
  const press = async name => {
    const control = h.root.root.findAllByType('TouchableOpacity').find(node => node.props.accessibilityLabel === name);
    assert.ok(control, name);
    await act(async () => { control.props.onPress(); await tick(); });
  };
  const switches = () => h.root.root.findAllByType('CocolonSwitch');
  const profile = h.root.root.findByProps({ accessibilityLabel: 'C-nameのアカウントを開く' });
  const settings = h.root.root.findByProps({ accessibilityLabel: 'C-nameのフォロー設定' });
  assert.deepEqual(settings.parent.children, [profile, settings]);
  await press('C-nameのフォロー設定');
  assert.deepEqual(switches().map(node => [node.props.accessibilityLabel, node.props.value]), [['ピース投稿', true], ['感情通知', true]]);
  await act(async () => { switches()[0].props.onValueChange(false); await tick(); });
  const writes = h.mutations();
  assert.equal(writes.length, 1);
  assert.equal(writes[0].path, '/follow/followers/C/content-visibility');
  assert.deepEqual(JSON.parse(writes[0].options.body), { can_view_pieces: false });
  assert.deepEqual(switches().map(node => node.props.value), [false, true]);

  const close = h.root.root.findAllByType('CocolonButton').find(node => node.props.title === '閉じる');
  await act(async () => { close.props.onPress(); await tick(); });
  await press('D-nameのフォロー設定');
  assert.deepEqual(switches().map(node => node.props.value), [false, true]);
  await act(async () => { switches()[1].props.onValueChange(false); await tick(); });
  assert.deepEqual(JSON.parse(h.mutations()[1].options.body), { can_receive_emotion_notifications: false });
  const deleteFollower = () => h.root.root.findByProps({ accessibilityLabel: 'D-name：フォロワーから削除' });
  await act(async () => { deleteFollower().props.onPress(); });
  assert.ok(h.root.root.findByProps({ children: 'D-nameをフォロワーから削除しますか？' }));
  assert.equal(h.mutations().length, 2);
  await act(async () => { followButton(h, 'キャンセル').props.onPress(); });
  assert.equal(h.mutations().length, 2);
  assert.deepEqual(switches().map(node => node.props.value), [false, false]);
  await act(async () => { deleteFollower().props.onPress(); });
  await act(async () => { await followButton(h, '削除する').props.onPress(); });
  assert.equal(h.mutations()[2].path, '/follow/remove-follower');
  assert.deepEqual(JSON.parse(h.mutations()[2].options.body), { viewer_user_id: 'D' });
  assert.deepEqual(h.find('List').props.data.map(row => row.id), ['C']);
  assert.equal(h.root.root.findAllByType('Modal').length, 0);
});

test('follower permission reads cannot reopen an obsolete owner menu', async t => {
  const h = await harness(t, 'screens/FollowListScreen.js', 'followers', {
    followerSharingEnabled: true, holdRead: call => call.path === '/follow/followers/content-visibility',
  });
  await openFollowSettings(h);
  const old = h.calls.find(call => call.path === '/follow/followers/content-visibility');
  assert.ok(old);
  await h.switchTo('B');
  await h.resolve(old, { items: [{ follower_user_id: 'C', can_view_pieces: true, can_receive_emotion_notifications: true }] });
  assert.equal(h.root.root.findAllByType('CocolonSwitch').length, 0);
  assert.equal(h.mutations().length, 0);
});

test('following rows have two independent reception settings and one trailing entry point', async t => {
  const h = await harness(t, 'screens/FollowListScreen.js', 'following', {
    receptionSettings: {
      C: { owner_user_id: 'C', receive_piece_posts: true, receive_emotion_notifications: false },
    },
  });
  const settings = h.root.root.findByProps({ accessibilityLabel: 'C-nameのフォロー設定' });
  const profile = h.root.root.findByProps({ accessibilityLabel: 'C-nameのアカウントを開く' });
  assert.deepEqual(settings.parent.children, [profile, settings]);
  assert.equal(settings.parent.props.style.at(-1).flexDirection, 'row');
  assert.equal(settings.props.style.width, 44);
  assert.equal(settings.props.style.height, 44);
  assert.equal(profile.findByType('Text').props.numberOfLines, 1);
  assert.equal(h.root.root.findAllByProps({ accessibilityLabel: 'C-name：フォローを解除' }).length, 0);
  await act(async () => { profile.props.onPress(); });
  assert.equal(h.routes.at(-1)[1].viewedUserId, 'C');
  await openFollowSettings(h);
  const switchFor = label => h.root.root.findAllByType('CocolonSwitch')
    .find(node => node.props.accessibilityLabel === label);
  const receivePiece = () => switchFor('ピース投稿');
  const receiveEmotions = () => switchFor('感情通知');
  assert.equal(receivePiece().props.value, true);
  assert.equal(receiveEmotions().props.value, false);
  assert.equal(h.root.root.findAllByProps({ children: '受け取る' }).length >= 1, true);
  assert.equal(h.root.root.findAllByProps({ children: '受け取らない' }).length >= 1, true);
  for (const [control, key, enabled] of [
    [receivePiece, 'receive_piece_posts', false],
    [receiveEmotions, 'receive_emotion_notifications', true],
  ]) {
    await act(async () => { control().props.onValueChange(enabled); await tick(); });
    const write = h.mutations().at(-1);
    assert.equal(write.path, '/follow/following/C/content-reception');
    assert.equal(write.options.method, 'PATCH');
    assert.deepEqual(JSON.parse(write.options.body), { [key]: enabled });
    assert.equal(control().props.value, enabled);
  }
  await act(async () => { followButton(h, '閉じる').props.onPress(); await tick(); });
  await openFollowSettings(h);
  assert.equal(receivePiece().props.value, false);
  assert.equal(receiveEmotions().props.value, true);
  const deleteFollowing = h.root.root.findByProps({ accessibilityLabel: 'C-name：フォローを解除' });
  const beforeUnfollow = h.mutations().length;
  await act(async () => { deleteFollowing.props.onPress(); });
  assert.ok(h.root.root.findByProps({ children: 'C-nameへのフォローを解除しますか？' }));
  assert.equal(h.mutations().length, beforeUnfollow);
  await act(async () => { await followButton(h, '解除する').props.onPress(); });
  assert.equal(h.mutations().at(-1).path, '/follow/delete');
  assert.deepEqual(JSON.parse(h.mutations().at(-1).options.body), { owner_user_id: 'C' });
});

test('another account’s follow rows remain one-line profile links with no settings control', async t => {
  const h = await harness(t, 'screens/FollowListScreen.js', 'followers', {
    followerSharingEnabled: true, screenParams: { viewedUserId: 'remote-account' },
  });
  assert.ok(h.root.root.findByProps({ accessibilityLabel: 'C-nameのアカウントを開く' }));
  assert.equal(h.root.root.findAllByProps({ accessibilityLabel: 'C-nameのフォロー設定' }).length, 0);
  assert.equal(h.root.root.findAllByProps({ accessibilityLabel: 'D-nameのフォロー設定' }).length, 0);
  assert.equal(h.mutations().length, 0);
});

test('the approval tab reloads but waits for a visible row before marking that request read', async t => {
  const h = await harness(t, 'screens/FollowListScreen.js', 'requests', {
    featureUnread: { EmotionLog: { requests: true } },
  });
  const incomingReads = () => h.calls.filter(call => call.path === '/follow/requests/incoming').length;
  const before = incomingReads();
  assert.equal(h.mutations().length, 0);
  await h.updateParams({ followRequestNotificationAt: 42 });
  assert.equal(incomingReads(), before + 1);
  assert.equal(h.mutations().length, 0);
  assert.ok(h.root.root.findByProps({ accessibilityLabel: 'C-name：承認' }));
  const list = h.find('List');
  await act(async () => list.props.onViewableItemsChanged({ viewableItems: [
    { item: list.props.data[0], isViewable: true },
  ] }));
  assert.equal(h.mutations().length, 1);
  assert.equal(h.mutations()[0].path, '/follow/requests/read');
  assert.deepEqual(JSON.parse(h.mutations()[0].options.body), { request_id: 'request' });
});

test('FollowList centers its themed title and reuses the visible list on focus', async t => {
  const titleColor = '#8A6D1D';
  const h = await harness(t, 'screens/FollowListScreen.js', 'following', { colors: { TITLE_GOLD: titleColor } });
  const title = h.root.root.findAllByType('Text').find(node => node.props.children === 'フォローリスト');
  assert.ok(title);
  const [backButton, titleNode, spacer] = title.parent.children;
  assert.equal(backButton.type, 'CocolonBackButton');
  assert.equal(backButton.props.accessibilityLabel, '前の画面に戻る');
  assert.equal(titleNode, title);
  assert.equal(title.parent.props.style.flexDirection, 'row');
  assert.equal(title.props.style.textAlign, 'center');
  assert.equal(title.props.style.color, titleColor);
  assert.equal(backButton.props.style.width, spacer.props.style.width);
  assert.equal(h.root.root.findAllByProps({ accessibilityLabel: 'フォローリストを更新する' }).length, 0);

  const count = path => h.calls.filter(call => call.path === path).length;
  const initialReads = ['/follow/list', '/follow/stats'].map(count);
  const initialRows = h.find('List').props.data;
  await h.navigationEvent('blur');
  await h.navigationEvent('focus');
  assert.deepEqual(['/follow/list', '/follow/stats'].map(count), initialReads);
  assert.equal(h.find('List').props.data, initialRows);
});

test('a confirmed same-session follow change refreshes the affected list without blanking it', async t => {
  const h = await harness(t, 'screens/FollowListScreen.js', 'following');
  const initialRows = h.find('List').props.data;
  const count = () => h.calls.filter(call => call.path === '/follow/list').length;
  const initialReads = count();
  h.control.holdRead = call => call.path === '/follow/list';
  await h.publishFollowChange({ owner: 'A', generation: -1, target: 'C' });
  await h.publishFollowChange({ owner: 'B', generation: 0, target: 'C' });
  assert.equal(count(), initialReads);
  await h.publishFollowChange({ owner: 'A', generation: 0, target: 'C' });
  assert.equal(count(), initialReads + 1);
  assert.equal(h.find('List').props.data, initialRows);
  await h.resolve(h.calls.findLast(call => call.path === '/follow/list'), { rows: [initialRows[1]] });
  assert.deepEqual(h.find('List').props.data.map(row => row.id), ['D']);
});

for (const [tab, label] of [['following', 'フォロー中'], ['followers', 'フォロワー']]) {
  test(`opening the account's ${tab} list renders the selected tab with valid native text`, async t => {
    const h = await harness(t, 'screens/FollowListScreen.js', tab);
    const list = h.find('List');
    const selected = list.findAllByProps({ accessibilityRole: 'tab' })
      .filter(node => node.props.accessibilityState.selected);
    assert.equal(selected.length, 1);
    assert.ok(selected[0].props.accessibilityLabel.startsWith(label + ' '));
    const request = h.calls.find(call => call.path === '/follow/list');
    assert.equal(new URL(request.url).searchParams.get('tab'), tab);
    assert.deepEqual(list.props.data.map(item => item.id), ['C', 'D']);

    // React Native rejects raw text nodes, including whitespace, inside a View.
    const rawText = list.findAllByType('View').flatMap(view =>
      view.children.filter(child => typeof child === 'string'));
    assert.deepEqual(rawText, []);
  });
}

const followActions = [
  ['following', 'ピース投稿'],
  ['following', '感情通知'],
  ['following', 'C-name：フォローを解除', '解除する'],
  ['followers', 'C-name：フォロワーから削除', '削除する'],
  ['requests', 'C-name：承認'],
  ['requests', 'C-name：拒否', '拒否する'],
  ['requested', 'C-name：取消', '申請を取り消す'],
];
async function followAction(h, tab, label, confirmLabel) {
  if (tab === 'following' || tab === 'followers') await openFollowSettings(h);
  const control = h.root.root.findByProps({ accessibilityLabel: label });
  if (confirmLabel) {
    const before = h.mutations().length;
    await act(async () => { control.props.onPress(); });
    assert.equal(h.mutations().length, before);
    const button = followButton(h, confirmLabel);
    if (button) return button.props.onPress;
    const [, message, buttons] = h.alerts.at(-1);
    assert.match(message, /C-name/);
    assert.equal(buttons.find(button => button.style === 'cancel').text, 'キャンセル');
    return buttons.find(button => button.text === confirmLabel).onPress;
  }
  return control.props.onPress ?? (() => control.props.onValueChange(false));
}
for (const [tab, label, confirmLabel] of followActions) for (const next of ['B', null, 'ABA', 'ABA-hidden']) {
  test(`follow ${label}/${tab} cannot write after ${next || 'logout'}`, async t => {
    const h = await harness(t, 'screens/FollowListScreen.js', tab);
    const callback = await followAction(h, tab, label, confirmLabel);
    const before = h.mutations().length, gate = h.holdAuth();
    let work; await act(async () => { work = callback(); await tick(); });
    if (next === 'ABA') { await h.switchTo('B'); await h.switchTo('A'); }
    else if (next === 'ABA-hidden') await h.switchTo('A', 2);
    else await h.switchTo(next);
    await h.releaseAuth(gate); await work; await h.flush();
    assert.equal(h.mutations().slice(before).filter(call => !call.path.endsWith('/read')).length, 0);
  });
}
for (const [tab, label, confirmLabel] of followActions) test(`same-owner follow ${label}/${tab} keeps its original write`, async t => {
  const h = await harness(t, 'screens/FollowListScreen.js', tab);
  const callback = await followAction(h, tab, label, confirmLabel);
  const before = h.mutations().length;
  await act(async () => { await callback(); });
  assert.equal(h.mutations().length, before + 1);
  assert.equal(h.mutations().at(-1).owner, 'A');
});

for (const [tab, label, confirmLabel] of followActions.filter(action => action[2])) {
  test(`an open ${tab} confirmation cannot change an obsolete owner's follow relationship`, async t => {
    const h = await harness(t, 'screens/FollowListScreen.js', tab);
    const confirm = await followAction(h, tab, label, confirmLabel);
    await h.switchTo('B');
    await act(async () => { await confirm(); });
    assert.equal(h.mutations().length, 0);
  });
}

for (const next of ['B', null, 'ABA', 'ABA-hidden']) test(`Nexus resonance authentication cannot cross ${next || 'logout'}`, async t => {
  const h = await harness(t, 'screens/NexusScreen.js');
  const item = { q_instance_id: 'piece', owner: { user_id: 'C' }, viewer_state: { can_resonate: true } };
  const callback = h.find('NexusPieceFeedSection').props.handlePressPieceResonance;
  const gate = h.holdAuth(); let work;
  await act(async () => { work = callback(item); await tick(); });
  if (next === 'ABA') { await h.switchTo('B'); await h.switchTo('A'); }
  else if (next === 'ABA-hidden') await h.switchTo('A', 2);
  else await h.switchTo(next);
  await h.releaseAuth(gate); await work;
  assert.equal(h.mutations().length, 0);
});
for (const next of ['B', null, 'ABA', 'ABA-hidden']) test(`Nexus deletion confirmation cannot resume after ${next || 'logout'}`, async t => {
  const h = await harness(t, 'screens/NexusScreen.js');
  await act(async () => h.find('NexusPieceFeedSection').props.handlePressPieceDelete({ q_instance_id: 'own-piece', owner: { user_id: 'A' } }));
  const confirm = h.alerts.at(-1)[2].find(button => button.style === 'destructive').onPress;
  if (next === 'ABA') { await h.switchTo('B'); await h.switchTo('A'); }
  else if (next === 'ABA-hidden') await h.switchTo('A', 2);
  else await h.switchTo(next);
  await act(async () => { await confirm(); });
  assert.equal(h.mutations().length, 0);
});

for (const dimension of ['owner', 'order']) test(`Nexus ${dimension} A to B to A ignores the first A response`, async t => {
  const h = await harness(t, 'screens/NexusScreen.js');
  h.control.holdRead = call => /\/nexus\/(pieces|reflections)$/.test(call.path);
  const change = async value => {
    await act(async () => {
      if (dimension === 'owner') h.find('NexusOwnerPickerModal').props.handleSelectOwnerOption({ mode: 'user', userId: value });
      else h.find('NexusPieceFeedSection').props.handleSetPieceOrder(value);
      await tick();
    });
  };
  await change(dimension === 'owner' ? 'C' : 'oldest');
  const latestPieceRead = () => h.calls.findLast(call => call.path === '/nexus/pieces');
  const first = latestPieceRead();
  await change(dimension === 'owner' ? 'D' : 'latest');
  await change(dimension === 'owner' ? 'C' : 'oldest');
  const latest = latestPieceRead();
  assert.notEqual(first, latest);
  await h.resolve(latest, { items: [{ q_instance_id: 'newest-selection' }] });
  await h.resolve(first, { items: [{ q_instance_id: 'obsolete-selection' }] });
  assert.deepEqual(h.find('NexusPieceFeedSection').props.pieceState.items.map(item => item.q_instance_id), ['newest-selection']);
});

for (const next of ['B', null, 'ABA', 'ABA-hidden']) test(`notice read and its link cannot cross ${next || 'logout'}`, async t => {
  const h = await harness(t, 'screens/NoticeHistoryScreen.js');
  h.control.failWrite = true;
  await act(async () => h.root.root.findByProps({ accessibilityLabel: 'お知らせ詳細を開く' }).props.onPress());
  await h.flush();
  const node = h.root.root.findByProps({ accessibilityLabel: 'リンクを開く' });
  const gate = h.holdAuth(); let work;
  h.control.failWrite = false;
  const callback = node.props.onPress;
  const before = h.mutations().length;
  await act(async () => { work = callback(); await tick(); });
  if (next === 'ABA') { await h.switchTo('B'); await h.switchTo('A'); }
  else if (next === 'ABA-hidden') await h.switchTo('A', 2);
  else await h.switchTo(next);
  await h.releaseAuth(gate); await work;
  assert.equal(h.mutations().length, before);
  assert.equal(h.routes.length, 0);
});

test('background interrupts pending Nexus writes and foreground permits a fresh same-owner action', async t => {
  const h = await harness(t, 'screens/NexusScreen.js');
  const item = { q_instance_id: 'piece', owner: { user_id: 'C' }, viewer_state: { can_resonate: true } };
  const gate = h.holdAuth(); let work;
  await act(async () => { work = h.find('NexusPieceFeedSection').props.handlePressPieceResonance(item); await tick(); });
  await h.background('background'); await h.releaseAuth(gate); await work;
  assert.equal(h.mutations().length, 0);
  await h.background('active');
  await act(async () => { await h.find('NexusPieceFeedSection').props.handlePressPieceResonance(item); });
  assert.equal(h.mutations().length, 1); assert.equal(h.mutations()[0].owner, 'A');
});

for (const next of ['B', null, 'ABA', 'ABA-hidden']) test(`MainTabs retained feed-read callback cannot affect ${next || 'logout'}`, async t => {
  const h = await harness(t, 'navigation/MainTabs.js');
  const callback = h.find('PieceStackNavigator').props.onEmotionLogDisplayed;
  const gate = h.holdAuth(); let work;
  await act(async () => { work = callback('2026-11-07T00:00:00Z'); await tick(); });
  if (next === 'ABA') { await h.switchTo('B'); await h.switchTo('A'); }
  else if (next === 'ABA-hidden') await h.switchTo('A', 2);
  else await h.switchTo(next);
  await h.releaseAuth(gate); await work;
  assert.equal(h.mutations().filter(call => call.path === '/emotion-log/unread/read-feed').length, 0);
});

test('same-owner Nexus resonance and confirmed deletion retain the requested IDs', async t => {
  const h = await harness(t, 'screens/NexusScreen.js');
  await act(async () => { await h.find('NexusPieceFeedSection').props.handlePressPieceResonance({
    q_instance_id: 'followed-piece', q_key: 'question-key', owner: { user_id: 'C' }, viewer_state: { can_resonate: true },
  }); });
  await act(async () => h.find('NexusPieceFeedSection').props.handlePressPieceDelete({ q_instance_id: 'own-piece', owner: { user_id: 'A' } }));
  await act(async () => { await h.alerts.at(-1)[2].find(button => button.style === 'destructive').onPress(); });
  assert.deepEqual(h.mutations().map(call => [call.owner, call.options.method]), [['A', 'POST'], ['A', 'DELETE']]);
  assert.deepEqual(JSON.parse(h.mutations()[0].options.body), { q_instance_id: 'followed-piece', q_key: 'question-key' });
  assert.ok(h.mutations()[1].path.endsWith('/own-piece'));
});

for (const next of ['B', null, 'ABA-hidden']) test(`confirmed Nexus deletion authentication cannot cross ${next || 'logout'}`, async t => {
  const h = await harness(t, 'screens/NexusScreen.js');
  await act(async () => h.find('NexusPieceFeedSection').props.handlePressPieceDelete({ q_instance_id: 'own-piece', owner: { user_id: 'A' } }));
  const confirm = h.alerts.at(-1)[2].find(button => button.style === 'destructive').onPress;
  const gate = h.holdAuth(); let work;
  await act(async () => { work = confirm(); await tick(); });
  await h.switchTo(next === 'ABA-hidden' ? 'A' : next, next === 'ABA-hidden' ? 2 : 1);
  await h.releaseAuth(gate); await work;
  assert.equal(h.mutations().length, 0);
});

test('history sort A to B to A rejects the first A receipt and completes the latest request', async t => {
  const h = await harness(t, 'screens/NexusScreen.js');
  h.control.holdRead = call => call.path === '/nexus/history/resonances';
  await act(async () => { h.find('NexusTabBar').props.setActiveTab('history'); await tick(); });
  const first = h.calls.findLast(call => call.resolve);
  assert.ok(first);
  await act(async () => { h.find('NexusHistorySection').props.handleSetHistoryOrder('oldest'); await tick(); });
  await act(async () => { h.find('NexusHistorySection').props.handleSetHistoryOrder('newest'); await tick(); });
  const latest = h.calls.findLast(call => call.resolve);
  assert.notEqual(first, latest);
  await h.resolve(latest, { items: [{ q_instance_id: 'current-history' }] });
  await h.resolve(first, { items: [{ q_instance_id: 'obsolete-history' }] });
  const state = h.find('NexusHistorySection').props.historyState;
  assert.equal(state.loading, false);
  assert.equal(state.order, 'newest');
  assert.deepEqual(state.resonances.map(item => item.qInstanceId), ['current-history']);
});

test('rapid background and foreground retire old work and leave a usable new scope', async t => {
  const h = await harness(t, 'screens/NexusScreen.js');
  const old = h.find('NexusPieceFeedSection').props.handlePressPieceResonance;
  const item = { q_instance_id: 'piece', owner: { user_id: 'C' }, viewer_state: { can_resonate: true } };
  await h.backgroundCycle();
  await act(async () => { await old(item); });
  assert.equal(h.mutations().length, 0);
  await act(async () => { await h.find('NexusPieceFeedSection').props.handlePressPieceResonance(item); });
  assert.equal(h.mutations().length, 1);
});

test('the dedicated emotion log clears prior rows on foreground and ignores an older refresh', async t => {
  const path = '/emotion-log/feed';
  const row = { id: 'before-restriction', owner_name: '前回だけの相手', items: [{ type: '不安' }] };
  const h = await harness(t, 'screens/EmotionLogScreen.js', undefined, { holdRead: call => call.path === path });
  const textVisible = () => h.root.root.findAllByType('Text').some(node => node.props.children === row.owner_name);
  await h.resolve(h.calls.find(call => call.path === path), { items: [row] });
  assert.equal(textVisible(), true);
  await h.backgroundCycle();
  const obsolete = h.calls.findLast(call => call.path === path);
  assert.equal(textVisible(), false);
  await h.backgroundCycle();
  await h.resolve(obsolete, { items: [row] });
  assert.equal(textVisible(), false);
  const latest = h.calls.findLast(call => call.path === path);
  assert.notEqual(latest, obsolete);
  await h.resolve(latest, { items: [] });
  assert.equal(textVisible(), false);
});

test('the dedicated emotion log uses the timestamp of the visible notification and opens only current follow settings', async t => {
  const path = '/emotion-log/feed';
  const displayed = [];
  const visibleAt = '2026-11-29T03:15:00Z';
  const newestAt = '2026-11-29T04:30:00Z';
  const h = await harness(t, 'screens/EmotionLogScreen.js', undefined, {
    holdRead: call => call.path === path,
    screenProps: {
      emotionLogUnreadStatus: { hasUnread: true, headCreatedAt: newestAt, lastReadAt: null },
      onEmotionLogDisplayed: date => displayed.push(date),
    },
  });
  const items = [[newestAt, '後から届いた相手'], [visibleAt, '表示した相手']].map(([created_at, owner_name]) => ({
    id: created_at, owner_name, created_at, items: [{ type: '平穏', strength: 'medium' }],
  }));
  await h.resolve(h.calls.find(call => call.path === path), { items });
  const viewLayout = (height, y = 0) => ({ nativeEvent: { layout: { height, y } } });
  const scroll = h.find('ScrollView');
  const row = label => h.root.root.findAllByType('View').findLast(node => node.props.onLayout &&
    node.findAllByType('Text').some(text => text.props.children === label));
  const feed = h.root.root.findAllByType('View').find(node => node.props.onLayout &&
    items.every(item => node.findAllByType('Text').some(text => text.props.children === item.owner_name)));
  await act(async () => {
    scroll.props.onLayout(viewLayout(200));
    scroll.props.onScroll({ nativeEvent: { contentOffset: { y: 300 } } });
    feed.props.onLayout(viewLayout(500, 80));
    row('後から届いた相手').props.onLayout(viewLayout(120));
    row('表示した相手').props.onLayout(viewLayout(130, 240));
  });
  await h.fireTimers();
  assert.deepEqual(displayed, [visibleAt]);

  const follow = () => h.root.root.findByProps({ accessibilityLabel: 'フォロー一覧を開く' }).props.onPress;
  const oldFollow = follow();
  await act(async () => oldFollow());
  assert.deepEqual(h.routes, [['FollowListScreen', { viewedUserId: 'A', targetUserId: 'A', initialTab: 'following' }]]);
  await h.switchTo('B');
  await act(async () => { oldFollow(); follow()(); });
  assert.deepEqual(h.routes.at(-1), ['FollowListScreen', { viewedUserId: 'B', targetUserId: 'B', initialTab: 'following' }]);
  assert.equal(h.routes.length, 2);
});

test('MainTabs refreshes the unread badge without prefetching protected emotion feed rows', async t => {
  const h = await harness(t, 'navigation/MainTabs.js');
  await h.fireTimers();
  await h.flush();
  assert.ok(h.calls.some(call => call.path === '/emotion-log/unread-status'));
  assert.ok(!h.calls.some(call => call.path === '/emotion-log/feed'));
  assert.ok(!h.events.some(([kind, scope, key]) => kind === 'prefetch' && scope === 'EmotionLog' && key === 'feed'));
});

test('the opt-in post feed renders new Piece text, preserves old Q&A, and refreshes after withdrawal', async t => {
  const nativePiece = { source_type: 'piece_v2', q_instance_id: 'piece:posted', owner: { user_id: 'A', display_name: '自分' },
    body: '　静かに考える時間を大切にしています。  \n\n一人で決めたいわけではありません。　', created_at: '2026-11-21T00:00:00Z' };
  const legacyPiece = { source_type: 'emotion_generated', q_instance_id: 'legacy', owner: { user_id: 'C', display_name: 'C-name' },
    question: { title: '既存投稿の問い' }, body: '　既存投稿の答え  ', created_at: '2026-11-20T00:00:00Z' };
  let focused = true;
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    realFeedCards: true, pieceFeedItems: [nativePiece, legacyPiece],
    noticeNavigation: { isFocused: () => focused },
  });
  const text = () => h.root.root.findAllByType('Text').map(node => node.props.children);
  assert.equal(new URL(h.calls.find(call => call.path === '/nexus/pieces').url).searchParams.get('include_piece_v2'), 'true');
  assert.ok(text().includes(nativePiece.body));
  assert.ok(text().includes('既存投稿の問い'));
  assert.ok(text().includes(legacyPiece.body.trim()));
  assert.equal(text().filter(label => label === '問い').length, 1);
  assert.equal(text().filter(label => label === '答え').length, 1);

  focused = false;
  await h.navigationEvent('blur');
  assert.ok(text().includes(nativePiece.body));
  h.control.pieceFeedItems = [legacyPiece];
  await h.publishNexusFeedChange('A', ['piece']);
  assert.ok(!text().includes(nativePiece.body));
  assert.deepEqual(nexusReadCounts(h), [1, 0, 0]);
  focused = true;
  await h.navigationEvent('focus');
  assert.ok(!text().includes(nativePiece.body));
  assert.ok(text().includes(legacyPiece.body.trim()));
  assert.deepEqual(nexusReadCounts(h), [2, 0, 0]);
});

test('the Piece tabs dispatch the same verified owner actions and keep the posted history counts owner-bound', async t => {
  const pieceId = 'f1fcf08d-4baf-422e-8faa-fab45f23e54e';
  const ownerPost = { source_type: 'piece_v2', q_instance_id: `piece:${pieceId}`,
    owner: { user_id: 'A', display_name: '本人' }, body: '本人の保存済み本文', metrics: { resonances: 3 } };
  const otherPost = { ...ownerPost, q_instance_id: 'piece:9a5cbbd3-5580-48a3-b145-2ca674350e55',
    owner: { user_id: 'C' }, body: '他の人の投稿' };
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    realFeedCards: true, pieceFeedItems: [ownerPost, otherPost],
    pieceOwnerHistoryEnabled: true, pieceImageEnabled: true, pieceDeleteEnabled: true,
  });
  const host = () => h.root.root.findAllByType('PieceOwnerHistoryScreen').find(node => node.props.actionOnly);
  const click = async (id) => act(async () => h.root.root.findAllByProps({ testID: id }).at(-1).props.onPress());
  assert.equal(h.root.root.findAllByProps({ testID: 'nexus-piece-actions-toggle' }).length, 1);
  await click('nexus-piece-actions-toggle');
  await click('nexus-piece-image-action');
  assert.deepEqual(host().props.savedPiece, { pieceId, expectedUserId: 'A', initialAction: 'image' });
  assert.deepEqual(h.routes, []);
  await act(async () => host().props.onActionFinished());
  await click('nexus-piece-delete-action');
  assert.deepEqual(host().props.savedPiece, { pieceId, expectedUserId: 'A', initialAction: 'delete' });
  assert.deepEqual(h.alerts, []);
  assert.equal(h.mutations().length, 0);
  await act(async () => host().props.onActionFinished());

  await selectNexusTab(h, 'posted_history');
  const history = h.root.root.findAllByType('PieceOwnerHistoryScreen').find(node => !node.props.actionOnly);
  assert.deepEqual(history.props.publishedPieces.map(item => [item.q_instance_id, item.metrics.resonances]), [[`piece:${pieceId}`, 3]]);
  assert.ok(h.calls.some(call => call.path === '/nexus/pieces' && new URL(call.url).searchParams.get('user_id') === 'A'));
  const oldAction = history.props.onOwnPieceAction;
  await act(async () => oldAction(pieceId, 'image'));
  assert.deepEqual(host().props.savedPiece, { pieceId, expectedUserId: 'A', initialAction: 'image' });
  await h.switchTo('B');
  await act(async () => oldAction(pieceId, 'delete'));
  assert.equal(host(), undefined);
  assert.equal(h.mutations().length, 0);
});

test('the Piece draft card shows the author and exact text without a timestamp, unread badge or share action', async t => {
  const item = {
    owner: { user_id: 'A', display_name: '書き手' },
    body: '　初めての投稿です。\n\n二段落目。　',
    created_at: '2026-12-03T01:00:00Z',
  };
  const h = await harness(t, 'screens/nexus/NexusPieceCard.js', undefined, {
    screenProps: { draft: true, item, isUnread: true, viewerUserId: 'A',
      canOpenImage: true, canDelete: true, onOpenImage: () => {}, onPressDelete: () => {} },
  });
  const header = h.root.root.findByProps({ testID: 'nexus-piece-card-header' });
  assert.deepEqual(header.findAllByType('Text').map(node => node.props.children), ['書き手']);
  const body = h.root.root.findByProps({ testID: 'piece-canonical-text' });
  assert.equal(body.props.children, item.body);
  assert.equal(body.props.selectable, true);
  assert.equal(h.root.root.findAllByType('UnreadBadge').length, 0);
  assert.equal(h.root.root.findAllByType('CocolonPressable').length, 0);
});

test('the Piece card keeps owner actions folded, distinguishes an unavailable count, and fences stale ownership', async t => {
  const actions = [];
  const screenProps = {
    item: { source_type: 'piece_v2', q_instance_id: 'piece:own', owner: { user_id: 'A' },
      body: '本人の投稿', metrics: { resonances: null } },
    viewerUserId: 'A', canResonate: true, canOpenImage: true, canDelete: true,
    onOpenImage: () => actions.push('image'), onPressDelete: () => actions.push('delete'),
  };
  const titleColor = '#800020';
  const h = await harness(t, 'screens/nexus/NexusPieceCard.js', undefined, { screenProps, colors: { TITLE_GOLD: titleColor } });
  const matching = id => h.root.root.findAllByProps({ testID: `nexus-piece-${id}` });
  const toggle = () => matching('actions-toggle')[0];
  assert.equal(matching('resonance-count')[0].props.children, '—');
  assert.equal(matching('resonance-toggle').length, 0);
  assert.equal(toggle().props.accessibilityState.expanded, false);
  assert.deepEqual(toggle().findByType('Icon').props, { name: 'chevron-down', size: 18, color: titleColor, accessible: false });
  assert.equal(matching('image-action').length, 0);
  assert.equal(matching('delete-action').length, 0);

  await act(async () => toggle().props.onPress());
  assert.equal(toggle().props.accessibilityState.expanded, true);
  assert.equal(toggle().findByType('Icon').props.name, 'chevron-up');
  assert.equal(matching('image-action')[0].findByType('Text').props.children, '画像化');
  assert.equal(matching('delete-action')[0].findByType('Text').props.children, '削除');
  await act(async () => { matching('image-action')[0].props.onPress(); matching('delete-action')[0].props.onPress(); });
  assert.deepEqual(actions, ['image', 'delete']);
  await act(async () => toggle().props.onPress());
  assert.equal(matching('image-action').length, 0);
  assert.equal(matching('delete-action').length, 0);
  await act(async () => toggle().props.onPress());

  screenProps.imageSubmitting = true;
  await h.update();
  assert.equal(matching('image-action')[0].props.accessibilityState.busy, true);
  assert.equal(matching('delete-action')[0].props.disabled, true);
  screenProps.viewerUserId = 'B';
  await h.update();
  assert.equal(matching('actions-toggle').length, 0);
  assert.equal(matching('image-action').length, 0);
  assert.equal(matching('delete-action').length, 0);
});

test('the Piece feed discloses one own post and invokes its actions with that post only', async t => {
  const actions = [];
  const posts = ['A', 'A', 'C'].map((owner, index) => ({ source_type: 'piece_v2',
    q_instance_id: `piece:${index}`, owner: { user_id: owner }, body: `投稿${index}` }));
  const h = await harness(t, 'screens/nexus/NexusPieceFeedSection.js', undefined, { realFeedCards: true, screenProps: {
    pieceState: { items: posts }, viewerUserId: 'A', canResonatePiece: () => false,
    resonanceSubmittingIds: {}, pieceDeleteSubmittingIds: {}, canOpenPieceImage: () => true,
    handleOpenPieceImage: item => actions.push(['image', item]),
    canDeletePiece: () => true, handlePressPieceDelete: item => actions.push(['delete', item]),
  } });
  const matching = id => h.root.root.findAllByProps({ testID: `nexus-piece-${id}` });
  assert.equal(matching('actions-toggle').length, 2);
  await act(async () => matching('actions-toggle')[1].props.onPress());
  assert.deepEqual(matching('actions-toggle').map(toggle => toggle.props.accessibilityState.expanded), [false, true]);
  assert.equal(matching('image-action').length, 1);
  assert.equal(matching('delete-action').length, 1);
  await act(async () => { matching('image-action')[0].props.onPress(); matching('delete-action')[0].props.onPress(); });
  assert.deepEqual(actions, [['image', posts[1]], ['delete', posts[1]]]);
});

test('public Piece hearts show zero for the writer and persist a followed post in the resonance list until removed', async t => {
  const own = { source_type: 'piece_v2', q_instance_id: 'piece:own', owner: { user_id: 'A', display_name: '自分' },
    body: '自分のピース本文', created_at: '2026-11-26T01:00:00Z', viewer_state: { can_resonate: true } };
  let followed = { source_type: 'piece_v2', q_instance_id: 'piece:followed', owner: { user_id: 'C', display_name: 'かれん' },
    body: '　急いで返事をしなくていいと思いました。 \n\nメモに書いてから話すことにしました。　',
    created_at: '2026-11-26T00:00:00Z', metrics: { resonances: 0 },
    viewer_state: { can_resonate: true, is_resonated: false } };
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    realFeedCards: true, pieceFeedItems: [own, followed], colors: { TITLE_GOLD: '#800020', SECTION_BORDER: '#D7D2C9' },
  });
  const mutationPath = '/nexus/pieces/piece%3Afollowed/resonance';
  h.control.writeResponse = (path, options) => {
    assert.equal(path, mutationPath);
    assert.equal(options.method, 'PUT');
    const { resonated } = JSON.parse(options.body);
    const resonances = resonated ? 1 : 0;
    followed = { ...followed, metrics: { resonances }, viewer_state: { ...followed.viewer_state, is_resonated: resonated } };
    h.control.pieceFeedItems = [own, followed];
    h.control.resonanceHistoryItems = resonated ? [{ ...followed, saved_at: '2026-11-26T02:00:00Z' }] : [];
    return { q_instance_id: followed.q_instance_id, resonated, resonances };
  };
  const findCount = () => h.root.root.findAllByProps({ testID: 'nexus-piece-resonance-count' }).map(node => node.props.children);
  const findToggle = () => h.root.root.findByProps({ testID: 'nexus-piece-resonance-toggle' });
  const text = () => h.root.root.findAllByType('Text').map(node => node.props.children);
  const switchTab = tab => act(async () => { h.find('NexusTabBar').props.setActiveTab(tab); await tick(); });
  const initialFeed = h.calls.find(call => call.path === '/nexus/pieces');
  assert.equal(new URL(initialFeed.url).searchParams.get('include_piece_v2_resonance'), 'true');
  const headers = h.root.root.findAllByProps({ testID: 'nexus-piece-card-header' });
  assert.equal(headers.length, 2);
  for (const row of headers) {
    assert.equal(row.props.style.flexDirection, 'row');
    assert.ok(row.props.style.borderBottomWidth > 0);
    const [name, date] = row.findAllByType('Text');
    assert.equal(name.props.style.color, '#800020');
    assert.equal(name.props.style.fontWeight, '700');
    assert.equal(date.props.style.textAlign, 'right');
  }
  assert.ok(!h.root.root.findAllByType('Icon').some(node => /person-circle|ellipsis/.test(node.props.name)));
  assert.deepEqual(findCount(), [0, 0]);
  assert.ok(h.root.root.findByProps({ accessibilityLabel: '共鳴 0件' }));
  assert.equal(findToggle().props.accessibilityState.selected, false);
  await act(async () => { await findToggle().props.onPress(); });
  assert.deepEqual(findCount(), [0, 1]);
  assert.equal(findToggle().props.accessibilityState.selected, true);
  assert.ok(h.root.root.findAllByType('Icon').some(node => node.props.name === 'heart' && node.props.color === '#800020'));

  await switchTab('history');
  const history = h.calls.findLast(call => call.path === '/nexus/history/resonances');
  assert.equal(new URL(history.url).searchParams.get('include_piece_v2'), 'true');
  assert.ok(text().includes(followed.body));
  await act(async () => { await findToggle().props.onPress(); });
  assert.ok(!text().includes(followed.body));
  assert.deepEqual(h.mutations().map(call => JSON.parse(call.options.body).resonated), [true, false]);
  await switchTab('piece');
  assert.deepEqual(findCount(), [0, 0]);
  assert.equal(findToggle().props.accessibilityState.selected, false);
});

for (const scenario of ['piece', 'history', 'other 404', '503', 'network', 'different owner', 'new session']) test(`a withdrawn Piece stays hidden only after an authoritative resonance response (${scenario})`, async t => {
  const withdrawn = { source_type: 'piece_v2', q_instance_id: 'piece:f1fcf08d-4baf-422e-8faa-fab45f23e54e',
    owner: { user_id: 'C', display_name: 'C-name' }, body: '取り下げられた本文', created_at: '2026-11-26T00:00:00Z',
    metrics: { resonances: 1 }, viewer_state: { can_resonate: true, is_resonated: true } };
  const visible = { ...withdrawn, q_instance_id: 'piece:9a5cbbd3-5580-48a3-b145-2ca674350e55',
    owner: { user_id: 'D', display_name: 'D-name' }, body: '引き続き読める本文' };
  const inHistory = rows => rows.map(row => ({ ...row, saved_at: '2026-11-26T02:00:00Z' }));
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    realFeedCards: true, pieceFeedItems: [withdrawn, visible], resonanceHistoryItems: inHistory([withdrawn, visible]),
  });
  const tab = scenario === 'history' ? 'history' : 'piece';
  await selectNexusTab(h, 'history');
  await selectNexusTab(h, tab);
  const findText = body => h.root.root.findAllByType('Text').find(node => node.props.children === body);
  const toggle = findText(withdrawn.body).parent.findByProps({ testID: 'nexus-piece-resonance-toggle' });
  const path = '/nexus/pieces/' + encodeURIComponent(withdrawn.q_instance_id) + '/resonance';
  const status = scenario === '503' ? 503 : 404;
  const detail = scenario === 'other 404' ? 'Not Found' : status === 503 ? 'Piece resonance unavailable' : 'Piece not found';
  h.control.writeStatus = call => {
    if (call.path !== path) return undefined;
    if (scenario === 'network') throw new Error('synthetic network failure');
    return status;
  };
  h.control.writeResponse = () => ({ detail });
  h.control.pieceFeedItems = [visible];
  h.control.resonanceHistoryItems = inHistory([visible]);
  const activeList = nexusLists[tab].path;
  if (scenario === 'different owner' || scenario === 'new session') {
    h.control.holdWrite = call => call.path === path;
    let pending;
    await act(async () => { pending = toggle.props.onPress(); await tick(); });
    const oldRequest = h.mutations()[0];
    await h.switchTo(scenario === 'different owner' ? 'B' : 'A');
    const readCount = h.calls.length;
    await h.resolve(oldRequest, { detail }, status);
    await pending;
    assert.equal(h.calls.length, readCount, 'late denial must not invalidate a new owner’s lists');
    assert.ok(findText(visible.body));
    assert.equal(h.alerts.length, 0);
    return;
  }
  h.control.holdRead = call => call.path === activeList;
  let pendingRefresh, obsolete;
  if (scenario === 'piece' || scenario === 'history') {
    const refresh = h.find('ScrollView').props.refreshControl;
    await act(async () => { pendingRefresh = refresh.props.onRefresh(); await tick(); });
    obsolete = h.calls.findLast(call => call.path === activeList);
    assert.ok(obsolete.promise);
  }
  await act(async () => { await toggle.props.onPress(); await tick(); });
  if (['other 404', '503', 'network'].includes(scenario)) {
    assert.ok(findText(withdrawn.body));
    assert.ok(findText(visible.body));
    assert.deepEqual(nexusReadCounts(h), [1, 0, 1]);
    return;
  }
  assert.ok(!findText(withdrawn.body), 'confirmed loss of access clears the old card before the list refresh finishes');
  assert.deepEqual(h.alerts.at(-1).slice(0, 2), ['ピースを表示できません', '現在、このピースを閲覧できません。']);
  const next = h.calls.findLast(call => call.path === activeList);
  assert.notEqual(next, obsolete);
  assert.ok(next.promise);
  const staleRows = tab === 'history' ? inHistory([withdrawn, visible]) : [withdrawn, visible];
  await h.resolve(obsolete, { items: staleRows });
  await pendingRefresh;
  assert.ok(!findText(withdrawn.body), 'a late read cannot restore the inaccessible card');
  const refreshed = tab === 'history' ? h.control.resonanceHistoryItems : h.control.pieceFeedItems;
  h.control.holdRead = null;
  await h.resolve(next, { items: refreshed });
  assert.ok(findText(visible.body));
  await selectNexusTab(h, tab === 'piece' ? 'history' : 'piece');
  assert.ok(!findText(withdrawn.body));
  assert.ok(findText(visible.body));
  assert.deepEqual(nexusReadCounts(h), tab === 'piece' ? [3, 0, 2] : [2, 0, 3]);
  assert.deepEqual(h.mutations().map(call => [call.path, call.options.method, call.owner]), [[path, 'PUT', 'A']]);
});

test('account status shows the creation date of the signed-in owner and omits login totals', async t => {
  const h = await harness(t, 'screens/AccountScreen.js', undefined, {
    session: { user: { id: 'A', created_at: '2026-12-03T15:30:00Z' }, access_token: 'synthetic-A' },
  });
  const hasText = value => h.root.root.findAllByType('Text').some(node => node.props.children === value);
  assert.ok(hasText('アカウント作成日'));
  assert.ok(hasText('2026/12/04'));
  assert.ok(!hasText('ログイン日数'));
  assert.ok(!hasText('連続ログイン日数'));

  await h.updateParams({ viewedUserId: 'B' });
  assert.ok(!hasText('アカウント作成日'));
  assert.ok(!hasText('2026/12/04'));
  assert.ok(hasText('入力数'));

  await h.switchTo('B');
  assert.ok(hasText('アカウント作成日'));
  assert.ok(!hasText('2026/12/04'));
  assert.ok(hasText('—'));
});

test('moderation is available on the confirmed other account and reports that user', async t => {
  const h = await harness(t, 'screens/AccountScreen.js', undefined, {
    realModerationActions: true,
    holdRead: call => call.path === '/account/profile',
    writeResponse: () => ({ ok: true }),
  });
  const controls = () => h.root.root.findAllByType('CocolonPressable')
    .filter(node => ['ユーザーを通報', 'ブロックする'].includes(node.props.accessibilityLabel));
  assert.equal(controls().length, 0, 'a visit to your own account has no moderation controls');
  for (const [id, returnedId, status] of [['missing', null, 404], ['unloaded', null, 503], ['mismatch', 'B', 200]]) {
    await h.updateParams({ viewedUserId: id });
    assert.equal(controls().length, 0);
    const profile = h.calls.findLast(call => call.path === '/account/profile');
    await h.resolve(profile, returnedId ? { target_user_id: returnedId, display_name: 'another user' } : {}, status);
    assert.equal(controls().length, 0);
  }

  await h.updateParams({ viewedUserId: 'C' });
  await h.resolve(h.calls.findLast(call => call.path === '/account/profile'), { target_user_id: 'C', display_name: 'C-name' });
  assert.deepEqual(controls().map(node => node.props.accessibilityLabel), ['ユーザーを通報', 'ブロックする']);
  h.control.isTutorialMode = true;
  await h.update();
  assert.equal(controls().length, 0);
  h.control.isTutorialMode = false;
  await h.update();

  await act(async () => { controls()[0].props.onPress(); });
  assert.equal(h.mutations().length, 0);
  const reason = h.root.root.findAllByProps({ accessibilityRole: 'radio' })
    .find(node => node.findAllByType('Text').some(text => text.props.children === 'スパム・宣伝'));
  await act(async () => { reason.props.onPress(); });
  const submit = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '通報を送信');
  await act(async () => { await submit.props.onPress(); });
  const [report] = h.mutations();
  assert.equal(h.mutations().length, 1);
  assert.deepEqual([report.owner, report.options.method, report.path], ['A', 'POST', '/moderation/reports']);
  assert.deepEqual(JSON.parse(report.options.body), { target_type: 'user', target_id: 'C', reason: 'spam' });
  await h.switchTo('C');
  assert.equal(controls().length, 0, 'a route that targets the signed-in user remains their own account');
});

test('blocking the author from their account immediately returns to the remaining filtered feed', async t => {
  const followed = { source_type: 'piece_v2', q_instance_id: 'piece:followed', owner: { user_id: 'C', display_name: 'C-name' },
    body: 'ブロック対象のピース本文', created_at: '2026-11-26T00:00:00Z' };
  const other = { ...followed, q_instance_id: 'piece:other', owner: { user_id: 'D', display_name: 'D-name' }, body: '別の人のピース本文' };
  const blockedAuthor = url => url.searchParams.get('user_id') === 'C';
  let blocked = false;
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    realFeedCards: true, realModerationActions: true, mountNexusAccount: true,
    pieceFeed: url => blocked ? [other] : blockedAuthor(url) ? [followed] : [followed, other],
    holdRead: call => blocked && call.path === '/follow/list',
    readStatus: call => blocked && call.path === '/nexus/pieces' && blockedAuthor(new URL(call.url)) ? 403 : undefined,
    writeResponse: (path, options) => {
      assert.equal(path, '/moderation/blocks/C');
      assert.equal(options.method, 'PUT');
      blocked = true;
      return { ok: true };
    },
  });
  const feedReads = () => h.calls.filter(call => call.path === '/nexus/pieces').map(call => new URL(call.url));
  const hasText = body => h.root.root.findAllByType('Text').some(node => node.props.children === body);
  await act(async () => { h.find('NexusOwnerPickerModal').props.handleSelectOwnerOption({ mode: 'user', userId: 'C' }); await tick(); });
  assert.ok(blockedAuthor(feedReads().at(-1)));
  assert.ok(hasText(followed.body));
  assert.ok(!hasText(other.body));
  assert.equal(h.root.root.findAllByProps({ accessibilityLabel: '投稿を通報' }).length, 0);
  assert.equal(h.root.root.findAllByProps({ accessibilityLabel: 'ブロックする' }).length, 0);

  const feedCount = feedReads().length;
  await act(async () => { h.root.root.findByProps({ accessibilityLabel: 'C-nameのアカウントを開く' }).props.onPress(); });
  assert.deepEqual(h.routes.at(-1), ['Account', { viewedUserId: 'C' }]);
  await h.openNavigatedAccount();
  await act(async () => { h.root.root.findByProps({ accessibilityLabel: 'ブロックする' }).props.onPress(); });
  assert.equal(h.mutations().length, 0);
  const confirm = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === 'ブロックを確定');
  await act(async () => { await confirm.props.onPress(); });
  assert.deepEqual(h.mutations().map(call => [call.owner, call.options.method, call.path]), [['A', 'PUT', '/moderation/blocks/C']]);
  assert.ok(!feedReads().slice(feedCount).some(blockedAuthor), 'the blocked author must not be queried again');
  assert.equal(feedReads().at(-1).searchParams.get('following_only'), 'false');
  assert.ok(hasText(other.body));
  assert.ok(!hasText(followed.body));
  await act(async () => h.root.root.findByProps({ accessibilityLabel: '表示ユーザーを選択する' }).props.onPress());
  const following = h.calls.findLast(call => call.path === '/follow/list');
  assert.ok(following.promise, 'reopening the picker checks the updated following list');
  await h.resolve(following, { rows: [{ id: 'D', display_name: 'D-name' }] });
});

test('legacy followed Q&A heart can be removed using the established removal route', async t => {
  const piece = { q_instance_id: 'legacy', q_key: 'question', owner: { user_id: 'C' },
    viewer_state: { is_resonated: true, can_resonate: true }, metrics: { resonances: 1 } };
  const h = await harness(t, 'screens/NexusScreen.js', undefined, { realFeedCards: true, pieceFeedItems: [piece],
    writeResponse: () => ({ resonated: false, resonances: 0 }), });
  await act(async () => { await h.root.root.findByProps({ testID: 'nexus-piece-resonance-toggle' }).props.onPress(); });
  const [remove] = h.mutations();
  assert.equal(remove.path, '/piece/resonances/delete');
  assert.equal(remove.options.method, 'POST');
  assert.deepEqual(JSON.parse(remove.options.body), { q_instance_id: 'legacy', q_key: 'question' });
  assert.equal(h.root.root.findByProps({ testID: 'nexus-piece-resonance-count' }).props.children, 0);
  assert.equal(h.root.root.findByProps({ testID: 'nexus-piece-resonance-toggle' }).props.accessibilityState.selected, false);
});

test('a pending resonance renders immediately, then rolls back or shows the confirmed server count', async t => {
  const piece = { source_type: 'piece_v2', q_instance_id: 'piece:followed', owner: { user_id: 'C' },
    viewer_state: { is_resonated: false, can_resonate: true }, metrics: { resonances: 5 } };
  const receipts = [];
  let cardRenders = 0;
  const other = { ...piece, q_instance_id: 'piece:other', viewer_state: { can_resonate: false } };
  const h = await harness(t, 'screens/NexusScreen.js', undefined, { realFeedCards: true,
    pieceFeedItems: [piece, other], holdWrite: call => call.options.method === 'PUT',
    onPieceCardRender: () => { cardRenders++; },
    screenProps: { onResonanceChanged: (...args) => receipts.push(args) },
  });
  const toggle = () => h.root.root.findByProps({ testID: 'nexus-piece-resonance-toggle' }).props;
  const check = (selected, busy, count) => {
    assert.deepEqual(toggle().accessibilityState, { selected, busy });
    assert.equal(h.root.root.findAllByProps({ testID: 'nexus-piece-resonance-count' })[0].props.children, count);
  };
  let first;
  const beforeTap = cardRenders;
  await act(async () => { first = toggle().onPress(); await tick(); });
  check(true, true, 6);
  assert.equal(cardRenders - beforeTap, 1, 'changing one heart must not rerender unrelated cards');
  assert.deepEqual(receipts, []);
  await act(async () => { await toggle().onPress(); });
  assert.equal(h.mutations().length, 1);
  await h.resolve(h.mutations()[0], { detail: 'Temporarily unavailable' }, 503);
  await first;
  check(false, false, 5);
  assert.deepEqual(receipts, []);

  let second;
  await act(async () => { second = toggle().onPress(); await tick(); });
  check(true, true, 6);
  await h.resolve(h.mutations()[1], { q_instance_id: piece.q_instance_id, resonated: true, resonances: 8 });
  await second;
  check(true, false, 8);
  assert.deepEqual(receipts, [[piece.q_instance_id, true]]);
});

test('each earlier Nexus history read rechecks for resonances confirmed during it', async t => {
  const piece = { source_type: 'piece_v2', q_instance_id: 'piece:recent', owner: { user_id: 'C' },
    viewer_state: { can_resonate: true, is_resonated: false }, metrics: { resonances: 0 } };
  const other = { ...piece, q_instance_id: 'piece:other' };
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    pieceFeedItems: [piece, other], holdWrite: call => call.options.method === 'PUT',
    holdRead: call => call.path === '/nexus/history/resonances',
  });
  const press = h.find('NexusPieceFeedSection').props.handlePressPieceResonance;
  let mutation, otherMutation;
  await act(async () => { mutation = press(piece); void press(piece); await tick(); });
  assert.equal(h.mutations().length, 1, 'double tap with the same view state sends only one receipt request');
  await act(async () => { otherMutation = press(other); await tick(); });
  await act(async () => { h.find('NexusTabBar').props.setActiveTab('history'); await tick(); });
  const history = h.calls.findLast(call => call.path === '/nexus/history/resonances');
  await h.resolve(h.mutations()[0], { q_instance_id: piece.q_instance_id, resonated: true, resonances: 1 });
  await mutation;
  await h.resolve(history, { items: [] });
  const refreshed = h.calls.findLast(call => call.path === '/nexus/history/resonances');
  assert.notEqual(refreshed, history);
  await h.resolve(h.mutations()[1], { q_instance_id: other.q_instance_id, resonated: true, resonances: 1 });
  await otherMutation;
  h.control.holdRead = null;
  const saved = h.control.resonanceHistoryItems = [piece, other].map((item) => ({
    ...item, metrics: { resonances: 1 }, saved_at: '2026-11-26T02:00:00Z',
  }));
  await h.resolve(refreshed, { items: [saved[0]] });
  assert.equal(h.calls.filter(call => call.path === '/nexus/history/resonances').length, 3);
  assert.deepEqual(h.find('NexusHistorySection').props.historyState.resonances.map(row => row.q_instance_id),
    [piece.q_instance_id, other.q_instance_id]);
});

const nexusLists = {
  piece: { path: '/nexus/pieces', section: 'NexusPieceFeedSection', state: 'pieceState', rows: 'items', fixture: 'pieceFeedItems' },
  emotion_log: { path: '/nexus/emotion-log', section: 'NexusEmotionLogSection', state: 'emotionLogState', rows: 'items', fixture: 'emotionLogItems' },
  history: { path: '/nexus/history/resonances', section: 'NexusHistorySection', state: 'historyState', rows: 'resonances', fixture: 'resonanceHistoryItems' },
};
const selectNexusTab = (h, tab) => act(async () => { h.find('NexusTabBar').props.setActiveTab(tab); await tick(); });

test('Piece navigator opens Nexus, keeps sharing callbacks and returns to own posted history once', async t => {
  const pops = [], cleared = [];
  const onEmotionLogDisplayed = () => {};
  const onResonanceChanged = () => {};
  const h = await harness(t, 'navigation/PieceStackNavigator.js', undefined, {
    pieceOwnerHistoryEnabled: true,
    screenProps: { onEmotionLogDisplayed, onResonanceChanged },
    noticeNavigation: {
      popTo: (name, params) => pops.push([name, params]),
      setParams: params => cleared.push(params),
    },
  });
  const activeTab = () => h.find('NexusTabBar').props.activeTab;
  assert.equal(activeTab(), 'piece');
  for (const tab of ['emotion_log', 'history', 'posted_history', 'piece']) {
    await selectNexusTab(h, tab);
    assert.equal(activeTab(), tab);
  }
  h.control.stackRoute = 'EmotionLog';
  await h.update();
  assert.equal(h.find('EmotionLogScreen').props.onEmotionLogDisplayed, onEmotionLogDisplayed);
  assert.equal(h.find('EmotionLogScreen').props.screenMode, 'log');
  h.control.stackRoute = 'PieceLibrary';
  await h.update();
  assert.equal(h.find('PieceLibraryScreen').props.onResonanceChanged, onResonanceChanged);
  h.control.stackRoute = 'PieceHistory';
  await h.update();
  h.find('PieceHistoryMenuScreen').props.onOpenPostedHistory();
  assert.deepEqual(pops, [['Piece', { openPostedHistory: true }]]);
  h.control.stackRoute = pops[0][0];
  await h.updateParams(pops[0][1]);
  assert.equal(activeTab(), 'posted_history');
  assert.equal(h.find('PieceOwnerHistoryScreen').props.visible, true);
  assert.equal(h.find('PieceOwnerHistoryScreen').props.expectedUserId, 'A');
  assert.deepEqual(cleared.at(-1), { openPostedHistory: undefined });
  await h.updateParams(cleared.at(-1));
  await selectNexusTab(h, 'piece');
  assert.equal(activeTab(), 'piece');
});
const nexusReadCounts = (h) => Object.values(nexusLists).map(({ path }) =>
  h.calls.filter(call => call.path === path && call.options.method === 'GET').length);
const nexusItem = (id) => ({ id, q_instance_id: id, owner_user_id: 'C', owner: { user_id: 'C' },
  created_at: '2026-11-07T00:00:00Z', emotions: ['不安'] });
const nexusRowIds = (h, tab) => {
  const { section, state, rows } = nexusLists[tab];
  return h.find(section).props[state][rows].map(row => row.q_instance_id ?? row.qInstanceId ?? row.id);
};

test('preloading the real Nexus lists makes both results visible without starting a new read on open', async t => {
  let focused = false;
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    noticeNavigation: { isFocused: () => focused }, screenProps: { preloadPieceLists: true },
    holdRead: ({ path }) => path === '/nexus/pieces' || path === '/nexus/history/resonances',
  });
  assert.deepEqual(nexusReadCounts(h), [1, 0, 1], 'both lists start on the unfocused screen');
  const feed = h.calls.find(call => call.path === '/nexus/pieces');
  const history = h.calls.find(call => call.path === '/nexus/history/resonances');
  await h.resolve(history, { items: [nexusItem('prefetched-resonance')] });
  await h.resolve(feed, { items: [{ ...nexusItem('prefetched-post'), viewer_state: { is_new: true } }] });
  await act(async () => {
    h.find('ScrollView').props.onLayout({ nativeEvent: { layout: { height: 500 } } });
    h.find('NexusPieceFeedSection').props.onPieceLayout('prefetched-post', { y: 50, height: 200 });
  });
  await h.fireTimers();
  assert.equal(h.mutations().length, 0, 'preloading never writes a read receipt');
  focused = true;
  await h.navigationEvent('focus');
  assert.deepEqual(nexusRowIds(h, 'piece'), ['prefetched-post']);
  await selectNexusTab(h, 'history');
  assert.deepEqual(nexusRowIds(h, 'history'), ['prefetched-resonance']);
  assert.deepEqual(nexusReadCounts(h), [1, 0, 1]);
});

test('Nexus reads followed-user choices only when the picker is needed', async t => {
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    screenProps: { preloadPieceLists: true }, holdRead: call => call.path === '/follow/list',
    pieceFeedItems: [nexusItem('visible-post')],
  });
  assert.deepEqual(nexusRowIds(h, 'piece'), ['visible-post']);
  assert.ok(!h.calls.some(call => call.path === '/follow/list'));
  await act(async () => h.find('NexusPieceFeedSection').props.setOwnerPickerVisible(true));
  const picker = () => h.find('NexusOwnerPickerModal').props;
  assert.equal(picker().visible, true);
  assert.equal(picker().loading, true);
  assert.deepEqual(picker().ownerPickerOptions.map(option => option.label), ['すべて', '自分']);
  await h.resolve(h.calls.find(call => call.path === '/follow/list'), { rows: [{ id: 'C', display_name: 'C-name' }] });
  assert.equal(picker().loading, false);
  assert.deepEqual(picker().ownerPickerOptions.map(option => option.label), ['すべて', '自分', 'C-name']);
  assert.deepEqual(nexusRowIds(h, 'piece'), ['visible-post']);
});

test('a follow change discards an in-flight preloaded Piece feed before first focus', async t => {
  let focused = false;
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    noticeNavigation: { isFocused: () => focused }, screenProps: { preloadPieceLists: true },
    holdRead: ({ path }) => path === '/nexus/pieces',
  });
  const obsolete = h.calls.find(call => call.path === '/nexus/pieces');
  await h.publishFollowChange({ owner: 'A', generation: 0, target: 'C', kind: 'moderation', blocked: true });
  await h.resolve(obsolete, { items: [nexusItem('revoked-post')] });
  assert.deepEqual(nexusRowIds(h, 'piece'), []);
  focused = true;
  await h.navigationEvent('focus');
  const current = h.calls.findLast(call => call.path === '/nexus/pieces');
  assert.notEqual(current, obsolete);
  await h.resolve(current, { items: [nexusItem('still-allowed-post')] });
  assert.deepEqual(nexusRowIds(h, 'piece'), ['still-allowed-post']);
});

test('Nexus keeps each settled list on return and tab switching without reading the public aggregate', async t => {
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    pieceFeedItems: [nexusItem('post')],
    emotionLogItems: [nexusItem('emotion')],
    resonanceHistoryItems: [nexusItem('resonance')],
  });
  assert.deepEqual(nexusReadCounts(h), [1, 0, 0]);
  assert.equal(h.root.root.findAllByType('NexusTodayEmotionSummary').length, 0);

  const sections = [['piece', 'post'], ['emotion_log', 'emotion'], ['history', 'resonance']];
  for (const [tab, id] of sections) {
    await selectNexusTab(h, tab);
    assert.deepEqual(nexusRowIds(h, tab), [id]);
    await h.navigationEvent('blur');
    await h.navigationEvent('focus');
    assert.deepEqual(nexusRowIds(h, tab), [id]);
  }
  for (const [tab, id] of sections) {
    await selectNexusTab(h, tab);
    assert.deepEqual(nexusRowIds(h, tab), [id]);
  }
  assert.deepEqual(nexusReadCounts(h), [1, 1, 1]);
  assert.ok(!h.calls.some(call => call.path === '/nexus/emotion-ranking'));
});

test('Nexus explicit refresh reloads only the current list, and saves the new result for return', async t => {
  const h = await harness(t, 'screens/NexusScreen.js');
  const tabs = Object.keys(nexusLists);
  for (const tab of tabs) await selectNexusTab(h, tab);
  assert.deepEqual(nexusReadCounts(h), [1, 1, 1]);

  for (const [index, [tab, { fixture }]] of Object.entries(nexusLists).entries()) {
    await selectNexusTab(h, tab);
    h.control[fixture] = [nexusItem(tab + '-refreshed')];
    const expectedReads = nexusReadCounts(h);
    const refresh = h.find('ScrollView').props.refreshControl;
    assert.equal(refresh.type, 'RefreshControl');
    await act(async () => { await refresh.props.onRefresh(); await tick(); });
    expectedReads[index] += 1;
    assert.deepEqual(nexusReadCounts(h), expectedReads);
    assert.deepEqual(nexusRowIds(h, tab), [tab + '-refreshed']);
    await h.navigationEvent('blur');
    await h.navigationEvent('focus');
    assert.deepEqual(nexusReadCounts(h), expectedReads);
  }
});

test('Nexus reads again on entry after the settled list reaches the freshness limit', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-11-07T00:00:00Z') });
  const h = await harness(t, 'screens/NexusScreen.js', undefined, { pieceFeedItems: [nexusItem('original')] });
  h.control.pieceFeedItems = [];
  t.mock.timers.tick(119999);
  await h.navigationEvent('blur');
  await h.navigationEvent('focus');
  assert.deepEqual(nexusReadCounts(h), [1, 0, 0]);
  assert.deepEqual(nexusRowIds(h, 'piece'), ['original']);

  t.mock.timers.tick(1);
  await h.navigationEvent('blur');
  await h.navigationEvent('focus');
  assert.deepEqual(nexusReadCounts(h), [2, 0, 0]);
  assert.deepEqual(nexusRowIds(h, 'piece'), []);
});

for (const [tab, { path, section, state, fixture }] of Object.entries(nexusLists)) {
  test(`Nexus ${tab} shows settled rows while a same-scope refocus read is pending`, async t => {
    t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-11-07T00:00:00Z') });
    const h = await harness(t, 'screens/NexusScreen.js', undefined, { [fixture]: [nexusItem('original')] });
    await selectNexusTab(h, tab);
    h.control.holdRead = call => call.path === path;
    t.mock.timers.tick(120000);
    await h.navigationEvent('blur');
    await h.navigationEvent('focus');

    const pending = h.calls.findLast(call => call.path === path);
    assert.equal(typeof pending.resolve, 'function');
    assert.equal(h.find(section).props[state].loading, false);
    assert.deepEqual(nexusRowIds(h, tab), ['original']);

    await h.resolve(pending, { items: [nexusItem('updated')] });
    assert.deepEqual(nexusRowIds(h, tab), ['updated']);
  });
}

test('Nexus keeps the settled list on a transient failure, and clears it on access denial', async t => {
  const h = await harness(t, 'screens/NexusScreen.js', undefined, { pieceFeedItems: [nexusItem('original')] });
  const refresh = async status => {
    h.control.readStatus = call => call.path === '/nexus/pieces' ? status : undefined;
    await act(async () => { await h.find('ScrollView').props.refreshControl.props.onRefresh(); await tick(); });
  };
  await refresh(503);
  assert.deepEqual(nexusRowIds(h, 'piece'), ['original']);
  await refresh(403);
  assert.deepEqual(nexusRowIds(h, 'piece'), []);
});

test('Nexus discards visible rows immediately when the entitlement changes', async t => {
  const h = await harness(t, 'screens/NexusScreen.js', undefined, { tier: 'premium', pieceFeedItems: [nexusItem('prior-tier')] });
  h.control.holdRead = call => call.path === '/nexus/pieces';
  h.control.tier = 'free';
  await h.update();
  assert.deepEqual(nexusRowIds(h, 'piece'), []);
  const changed = h.calls.findLast(call => call.path === '/nexus/pieces');
  assert.equal(typeof changed.resolve, 'function');
  await h.resolve(changed, { items: [nexusItem('new-tier')] });
  assert.deepEqual(nexusRowIds(h, 'piece'), ['new-tier']);
});

test('Nexus reopens only the list changed by a confirmed same-owner update on another screen', async t => {
  const h = await harness(t, 'screens/NexusScreen.js');
  await selectNexusTab(h, 'history');
  await selectNexusTab(h, 'emotion_log');
  assert.deepEqual(nexusReadCounts(h), [1, 1, 1]);
  h.control.pieceFeedItems = [nexusItem('published')];
  await h.publishNexusFeedChange('B', ['piece']);
  await selectNexusTab(h, 'piece');
  assert.deepEqual(nexusReadCounts(h), [1, 1, 1]);
  assert.deepEqual(nexusRowIds(h, 'piece'), []);

  await selectNexusTab(h, 'emotion_log');
  await h.publishNexusFeedChange('A', ['piece']);
  assert.deepEqual(nexusReadCounts(h), [1, 1, 1]);
  await selectNexusTab(h, 'piece');
  assert.deepEqual(nexusReadCounts(h), [2, 1, 1]);
  assert.deepEqual(nexusRowIds(h, 'piece'), ['published']);
  await selectNexusTab(h, 'history');
  assert.deepEqual(nexusReadCounts(h), [2, 1, 1]);
});

test('Nexus refreshes lists signaled by new unread items and only marks the newly displayed notification', async t => {
  const observed = [];
  const screenProps = { emotionLogUnreadStatus: { hasUnread: false, headCreatedAt: null, lastReadAt: null },
    onEmotionLogDisplayed: date => observed.push(date) };
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    featureUnread: { EmotionLog: { feed: false } },
    emotionLogItems: [nexusItem('older')],
    screenProps,
  });
  await selectNexusTab(h, 'history');
  await selectNexusTab(h, 'emotion_log');
  assert.deepEqual(nexusReadCounts(h), [1, 1, 1]);
  const createdAt = '2026-11-07T01:30:00Z';
  const later = '2026-11-07T02:30:00Z';
  h.control.emotionLogItems = [{ ...nexusItem('later'), created_at: later },
    { ...nexusItem('new'), created_at: createdAt }];
  screenProps.emotionLogUnreadStatus = { hasUnread: true, headCreatedAt: later, lastReadAt: null };
  await h.update();
  assert.deepEqual(nexusReadCounts(h), [1, 2, 1]);
  assert.deepEqual(nexusRowIds(h, 'emotion_log'), ['later', 'new']);
  const section = h.find('NexusEmotionLogSection').props;
  await act(async () => {
    h.find('ScrollView').props.onLayout({ nativeEvent: { layout: { height: 500 } } });
    section.onRowLayout('later', { y: 0, height: 90 });
    section.onRowLayout('new', { y: 520, height: 100 });
    h.find('ScrollView').props.onScroll({ nativeEvent: { contentOffset: { y: 400 } } });
  });
  await h.fireTimers();
  assert.deepEqual(observed, [createdAt]);

  h.control.pieceFeedItems = [{ ...nexusItem('new-post'), viewer_state: { is_new: true } }];
  h.control.featureUnread.Piece = { piecesNew: true };
  await h.update();
  assert.deepEqual(nexusReadCounts(h), [1, 2, 1]);
  await selectNexusTab(h, 'piece');
  assert.deepEqual(nexusReadCounts(h), [2, 2, 1]);
  assert.deepEqual(nexusRowIds(h, 'piece'), ['new-post']);
});

test('Nexus confirmed resonance invalidates only the settled resonance list', async t => {
  const post = { ...nexusItem('piece:followed'), source_type: 'piece_v2',
    viewer_state: { can_resonate: true, is_resonated: false }, metrics: { resonances: 0 } };
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    pieceFeedItems: [post], writeResponse: (path, options) => {
      if (path !== '/nexus/pieces/piece%3Afollowed/resonance' || options.method !== 'PUT') return undefined;
      h.control.resonanceHistoryItems = [{ ...post, saved_at: '2026-11-07T00:00:00Z' }];
      return { q_instance_id: post.q_instance_id, resonated: true, resonances: 1 };
    },
  });
  await selectNexusTab(h, 'emotion_log');
  await selectNexusTab(h, 'history');
  assert.deepEqual(nexusRowIds(h, 'history'), []);
  await selectNexusTab(h, 'piece');
  await act(async () => {
    await h.find('NexusPieceFeedSection').props.handlePressPieceResonance(post);
    await tick();
  });
  assert.deepEqual(nexusReadCounts(h), [1, 1, 1]);
  assert.equal(h.find('NexusPieceFeedSection').props.pieceState.items[0].viewer_state.is_resonated, true);

  await selectNexusTab(h, 'history');
  assert.deepEqual(nexusRowIds(h, 'history'), [post.q_instance_id]);
  await selectNexusTab(h, 'emotion_log');
  assert.deepEqual(nexusRowIds(h, 'emotion_log'), ['notification']);
  await selectNexusTab(h, 'piece');
  assert.equal(h.find('NexusPieceFeedSection').props.pieceState.items[0].viewer_state.is_resonated, true);
  assert.deepEqual(nexusReadCounts(h), [1, 1, 2]);
});

test('Nexus frames individual tabs in each theme', async t => {
  for (const [themeName, sectionBorder] of [
    ['default', '#D7D2C9'], ['light', '#927C4D'], ['dark', '#7084AE'],
  ]) {
    const h = await harness(t, 'screens/NexusScreen.js', undefined, {
      themeName, colors: { SECTION_BORDER: sectionBorder },
    });
    const { tabBar, tabItem, emotionLogCard, simpleCard } = h.find('NexusTabBar').props.styles;
    assert.equal(tabBar.borderWidth, undefined);
    for (const edge of ['Top', 'Right', 'Bottom', 'Left']) {
      assert.equal(tabItem[`border${edge}Width`] ?? tabItem.borderWidth, 1, `${themeName} ${edge}`);
      assert.equal(tabItem[`border${edge}Color`] ?? tabItem.borderColor, sectionBorder, `${themeName} ${edge}`);
    }
    assert.equal(emotionLogCard.borderColor, sectionBorder);
    assert.equal(simpleCard.borderColor, sectionBorder);
  }
});

test('all four Nexus tab selections paint the same rounded native control', async t => {
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    realNexusTabs: true, pieceOwnerHistoryEnabled: true, colors: { GOLD_BUTTON: '#521425' },
  });
  const tabs = () => h.root.root.findAllByType('CocolonPressable')
    .filter(element => element.props.accessibilityRole === 'tab');
  assert.ok(h.root.root.findAllByType('ScrollView').some(element => element.props.horizontal));
  assert.equal(tabs().length, 4);
  for (let index = 0; index < 4; index += 1) {
    await act(async () => { tabs()[index].props.onPress(); await tick(); });
    const selected = tabs()[index];
    assert.deepEqual(tabs().map(tab => tab.props.accessibilityState.selected),
      Array.from({ length: 4 }, (_, i) => i === index));
    assert.equal(selected.parent.props.collapsable, false);
    assert.ok(selected.props.style[0].borderRadius >= selected.props.style[0].minHeight / 2);
    assert.equal(selected.props.style[0].overflow, 'hidden');
    assert.equal(selected.props.style[1].backgroundColor, '#521425');
  }
});

test('MainTabs coalesces outstanding emotion unread and drops the previous owner response', async t => {
  const endpoints = ['/emotion-log/unread-status'];
  const h = await harness(t, 'navigation/MainTabs.js', undefined, {
    holdRead: call => endpoints.includes(call.path),
  });
  const pending = h.calls.filter(call => endpoints.includes(call.path));
  await h.pollPieceStatus();
  assert.equal(h.calls.filter(call => endpoints.includes(call.path)).length, 1);
  await h.switchTo('B');
  const next = h.calls.filter(call => endpoints.includes(call.path) && call.owner === 'B');
  assert.equal(next.length, 1);
  const updates = () => h.events.filter(event => event[0] === 'unreadGroup' && event[1] === 'EmotionLog');
  const previousEffects = updates().length;
  for (const old of pending) await h.resolve(old, { feed_unread: true, requests_unread: true });
  assert.equal(updates().length, previousEffects);
  for (const current of next) await h.resolve(current, { feed_unread: false, requests_unread: false });
  assert.deepEqual(updates().at(-1), ['unreadGroup', 'EmotionLog', { feed: false, requests: false }]);
  h.control.holdRead = null;
  await h.navigationEvent('focus');
  assert.equal(h.calls.filter(call => endpoints.includes(call.path) && call.owner === 'B').length, 1);
});

test('MainTabs discovers new posts before entry and keeps refreshing while active', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', undefined,
    { pieceUnreadStatus: { has_unread: true, latest_post_id: 'newest' } });
  const piece = () => h.find('PieceStackNavigator').props;
  assert.equal(piece().pieceUnreadStatus.hasUnread, true);
  assert.equal(h.calls.some(call => call.path === '/nexus/pieces'), false);
  const statusCall = h.calls.find(call => call.path === '/nexus/pieces/unread-status');
  assert.equal(new URL(statusCall.url).searchParams.get('include_piece_v2'), 'true');

  h.control.pieceUnreadStatus = { has_unread: true, latest_post_id: 'later' };
  await h.pollPieceStatus();
  assert.equal(piece().pieceUnreadStatus.latestPostId, 'later');
  h.control.failRead = call => call.path === '/nexus/pieces/unread-status';
  await h.pollPieceStatus();
  assert.equal(piece().pieceUnreadStatus.latestPostId, 'later');

  h.control.failRead = null;
  h.control.pieceUnreadStatus = { has_unread: false, latest_post_id: 'later' };
  await act(async () => { piece().onPieceRead(); await tick(); });
  assert.equal(piece().pieceUnreadStatus.hasUnread, false);

  const callCount = h.calls.filter(call => call.path === '/nexus/pieces/unread-status').length;
  await h.background('background');
  await h.pollPieceStatus();
  assert.equal(h.calls.filter(call => call.path === '/nexus/pieces/unread-status').length, callCount);
  await h.background('active');
  assert.equal(h.calls.filter(call => call.path === '/nexus/pieces/unread-status').length, callCount + 1);
});

test('MainTabs detects later resonance activity before entry and persists the displayed history cursor', async t => {
  const old = { q_instance_id: 'baseline', saved_at: '2026-11-07T00:00:00Z' };
  const remote = { q_instance_id: 'other-device', saved_at: '2026-11-07T00:00:01Z' };
  const local = { q_instance_id: 'this-device', saved_at: '2026-11-07T00:00:02Z' };
  const h = await harness(t, 'navigation/MainTabs.js', undefined, { resonanceHistoryItems: [old] });
  const piece = () => h.find('PieceStackNavigator').props;
  assert.equal(piece().resonanceUnreadStatus.hasUnread, false);
  assert.equal(h.control.storage['resonanceHistorySeenAt:A'], old.saved_at);
  const query = new URL(h.calls.find(call => call.path === '/nexus/history/resonances').url).searchParams;
  assert.equal(query.get('limit'), '1');
  assert.equal(query.get('status_only'), 'true');

  h.control.resonanceHistoryItems = [remote, old];
  await h.pollPieceStatus();
  assert.equal(piece().resonanceUnreadStatus.hasUnread, true);
  h.control.resonanceHistoryItems = [local, remote, old];
  await act(async () => { piece().onResonanceChanged(local.q_instance_id, true); await tick(); });
  assert.equal(piece().resonanceUnreadStatus.hasUnread, true);
  assert.equal(piece().resonanceUnreadStatus.localIds.has(local.q_instance_id), true);
  await act(async () => { await piece().onResonanceHistoryRead(remote.saved_at); await tick(); });
  assert.equal(piece().resonanceUnreadStatus.hasUnread, false);
  assert.equal(h.control.storage['resonanceHistorySeenAt:A'], local.saved_at);
  await h.reopen();
  assert.equal(piece().resonanceUnreadStatus.hasUnread, false);
});

test('MainTabs keeps a later emotion notification unread when an earlier display receipt arrives', async t => {
  const old = '2026-11-07T00:00:01Z';
  const later = '2026-11-07T00:00:02Z';
  const endpoint = '/emotion-log/unread-status';
  const h = await harness(t, 'navigation/MainTabs.js', undefined, {
    emotionUnreadStatus: { feed_unread: true, requests_unread: true, feed_head_created_at: old },
    writeResponse: route => route.endsWith('/read-feed') ? { status: 'ok', last_read_at: old } : undefined,
  });
  const piece = () => h.find('PieceStackNavigator').props;
  assert.equal(piece().emotionLogUnreadStatus.hasUnread, true);
  h.control.holdRead = call => call.path === endpoint;
  await h.pollPieceStatus();
  const obsolete = h.calls.findLast(call => call.path === endpoint);
  h.control.holdRead = null;
  h.control.emotionUnreadStatus = { feed_unread: true, requests_unread: true, feed_head_created_at: later, feed_last_read_at: old };
  await act(async () => { await piece().onEmotionLogDisplayed(old); await tick(); });
  await h.resolve(obsolete, { feed_unread: false, requests_unread: false, feed_head_created_at: old, feed_last_read_at: old });
  assert.equal(piece().emotionLogUnreadStatus.headCreatedAt, later);
  assert.equal(piece().emotionLogUnreadStatus.hasUnread, true);
  assert.equal(piece().emotionLogUnreadStatus.lastReadAt, old);
  h.control.failRead = call => call.path === endpoint;
  await h.pollPieceStatus();
  assert.equal(piece().emotionLogUnreadStatus.hasUnread, true);
});

test('MainTabs discovers notices off-screen and ignores status fetched before an exact read receipt', async t => {
  const endpoint = '/notices/current';
  const h = await harness(t, 'navigation/MainTabs.js', undefined, { noticeCount: 1 });
  const changes = () => h.events.filter(event => event[0] === 'unread' && event[1] === 'Settings' && event[2] === 'notices');
  assert.deepEqual(changes().at(-1), ['unread', 'Settings', 'notices', true]);
  assert.equal(h.calls.some(call => call.path === '/notices/history'), false);

  h.control.holdRead = call => call.path === endpoint;
  await h.pollPieceStatus();
  const stale = h.calls.filter(call => call.path === endpoint).at(-1);
  await h.publishNoticeReadChange('A', 0);
  assert.deepEqual(changes().at(-1), ['unread', 'Settings', 'notices', false]);
  const before = changes().length;
  await h.resolve(stale, { feature_enabled: true, unread_count: 1 });
  await h.publishNoticeReadChange('A', 1, h.control.generation - 1);
  assert.equal(changes().length, before);

  h.control.holdRead = null;
  h.control.failRead = call => call.path === endpoint;
  await h.pollPieceStatus();
  assert.equal(changes().length, before);
  h.control.failRead = null;
  await h.pollPieceStatus();
  assert.deepEqual(changes().at(-1), ['unread', 'Settings', 'notices', true]);

  const requestCount = h.calls.filter(call => call.path === endpoint).length;
  await h.background('background');
  await h.pollPieceStatus();
  assert.equal(h.calls.filter(call => call.path === endpoint).length, requestCount);
  await h.background('active');
  assert.equal(h.calls.filter(call => call.path === endpoint).length, requestCount + 1);
});

test('Nexus acknowledges only posts actually displayed in the scroll viewport', async t => {
  const unread = id => ({ ...nexusItem(id), viewer_state: { is_new: true } });
  const own = { ...unread('own'), owner: { user_id: 'A' } };
  const fresh = unread('fresh');
  const below = unread('below');
  const onPieceRead = [];
  const h = await harness(t, 'screens/NexusScreen.js', undefined, {
    pieceFeedItems: [own, fresh, below],
    screenProps: { pieceUnreadStatus: { hasUnread: true }, onPieceRead: () => onPieceRead.push(true) },
    writeResponse: path => ({ status: 'ok', q_instance_id: path.split('/').at(-2), is_new: false }),
  });
  const acknowledge = () => h.mutations().filter(call => call.path.endsWith('/read'));
  const feed = () => h.find('NexusPieceFeedSection').props;
  const scroll = () => h.find('ScrollView').props;
  const tabContentStyle = h.find('NexusTabBar').props.styles.tabContent;
  const tabContent = h.root.root.findByProps({ style: tabContentStyle });
  const layout = (y, height) => ({ nativeEvent: { layout: { y, height } } });
  assert.equal(acknowledge().length, 0);
  assert.equal(feed().pieceState.items[0].viewer_state.is_new, false);
  await act(async () => {
    scroll().onLayout(layout(0, 500));
    tabContent.props.onLayout(layout(80, 1000));
    feed().onPieceLayout('fresh', { y: 60, height: 200 });
    feed().onPieceLayout('below', { y: 600, height: 200 });
  });
  await h.fireTimers();
  assert.deepEqual(acknowledge().map(call => call.path), ['/nexus/pieces/fresh/read']);
  assert.equal(feed().pieceState.items[1].viewer_state.is_new, false);
  assert.equal(feed().pieceState.items[2].viewer_state.is_new, true);

  await act(async () => { scroll().onScroll({ nativeEvent: { contentOffset: { y: 500 } } }); });
  await h.fireTimers();
  assert.deepEqual(acknowledge().map(call => call.path), ['/nexus/pieces/fresh/read', '/nexus/pieces/below/read']);
  assert.equal(feed().pieceState.items[2].viewer_state.is_new, false);
  assert.equal(onPieceRead.length, 2);
});

for (const outcome of ['withdrawn', 'temporarily unavailable', 'other 404', 'obsolete layout', 'new session']) {
  test(`a displayed unread Piece respects the read marker result (${outcome})`, async t => {
    const original = { ...nexusItem('piece:f1fcf08d-4baf-422e-8faa-fab45f23e54e'), source_type: 'piece_v2',
      viewer_state: { is_new: true }, body: '表示していた他者のピース' };
    const other = { ...nexusItem('piece:9a5cbbd3-5580-48a3-b145-2ca674350e55'), source_type: 'piece_v2', body: '引き続き読めるピース' };
    const path = '/nexus/pieces/' + encodeURIComponent(original.q_instance_id) + '/read';
    const acknowledgements = [];
    const h = await harness(t, 'screens/NexusScreen.js', undefined, {
      pieceFeedItems: [original, other],
      resonanceHistoryItems: [original],
      screenProps: { onPieceRead: () => acknowledgements.push(true), pieceUnreadStatus: { hasUnread: true } },
    });
    await selectNexusTab(h, 'history');
    await selectNexusTab(h, 'piece');
    const feed = () => h.find('NexusPieceFeedSection').props;
    const scroll = () => h.find('ScrollView').props;
    const layout = (y, height) => ({ nativeEvent: { layout: { y, height } } });
    const tabContentStyle = h.find('NexusTabBar').props.styles.tabContent;
    await act(async () => {
      scroll().onLayout(layout(0, 500));
      h.root.root.findByProps({ style: tabContentStyle }).props.onLayout(layout(80, 1000));
      feed().onPieceLayout(original.q_instance_id, { y: 60, height: 180 });
    });
    const superseded = outcome === 'new session' || outcome === 'obsolete layout';
    const status = outcome === 'temporarily unavailable' ? 503 : 404;
    const detail = outcome === 'other 404' ? 'Not Found' : status === 503 ? 'Piece read marker unavailable' : 'Piece not found';
    h.control.writeStatus = call => call.path === path ? status : undefined;
    h.control.writeResponse = () => ({ detail });
    if (superseded) h.control.holdWrite = call => call.path === path;
    if (outcome === 'withdrawn') {
      h.control.holdRead = call => call.path === '/nexus/pieces';
      h.control.pieceFeedItems = [other];
      h.control.resonanceHistoryItems = [];
    }
    await h.fireTimers();
    assert.deepEqual(h.mutations().map(call => [call.path, call.options.method, call.owner]), [[path, 'PUT', 'A']]);
    if (superseded) {
      if (outcome === 'new session') await h.switchTo('A');
      else await act(async () => { feed().handleSetPieceOrder('oldest'); await tick(); });
      const currentReads = nexusReadCounts(h);
      await h.resolve(h.mutations()[0], { detail }, status);
      assert.deepEqual(nexusReadCounts(h), currentReads);
      assert.ok(nexusRowIds(h, 'piece').includes(original.q_instance_id));
    } else if (outcome === 'withdrawn') {
      assert.ok(!nexusRowIds(h, 'piece').includes(original.q_instance_id));
      const refresh = h.calls.findLast(call => call.path === '/nexus/pieces');
      assert.ok(refresh.promise);
      h.control.holdRead = null;
      await h.resolve(refresh, { items: [other] });
      assert.deepEqual(nexusRowIds(h, 'piece'), [other.q_instance_id]);
      await h.fireTimers();
      assert.equal(h.mutations().length, 1);
      await selectNexusTab(h, 'history');
      assert.deepEqual(nexusRowIds(h, 'history'), []);
    } else {
      assert.deepEqual(nexusReadCounts(h), [1, 0, 1]);
      assert.equal(feed().pieceState.items[0].viewer_state.is_new, true);
    }
    assert.deepEqual(acknowledgements, []);
    if (outcome === 'temporarily unavailable') {
      h.control.writeStatus = null;
      h.control.writeResponse = () => ({ status: 'ok', q_instance_id: original.q_instance_id, is_new: false });
      await act(async () => { scroll().onScroll({ nativeEvent: { contentOffset: { y: 10 } } }); });
      await h.fireTimers();
      assert.equal(h.mutations().length, 2);
      assert.equal(feed().pieceState.items[0].viewer_state.is_new, false);
      assert.deepEqual(acknowledgements, [true]);
    }
    assert.equal(h.alerts.length, 0);
  });
}

test('Nexus silently refreshes an open feed when another post arrives with NEW already present', async t => {
  const first = { ...nexusItem('first'), viewer_state: { is_new: true } };
  const screenProps = { pieceUnreadStatus: { hasUnread: true, latestPostId: 'first' } };
  const h = await harness(t, 'screens/NexusScreen.js', undefined, { screenProps, pieceFeedItems: [first] });
  const feedCalls = () => h.calls.filter(call => call.path === '/nexus/pieces');
  assert.equal(feedCalls().length, 1);
  assert.equal(new URL(feedCalls()[0].url).searchParams.get('include_piece_read_state'), 'true');
  assert.deepEqual(nexusRowIds(h, 'piece'), ['first']);

  screenProps.pieceUnreadStatus = { hasUnread: true, latestPostId: 'later' };
  h.control.holdRead = call => call.path === '/nexus/pieces';
  await h.update();
  assert.equal(feedCalls().length, 2);
  assert.deepEqual(nexusRowIds(h, 'piece'), ['first']);
  assert.equal(h.find('NexusPieceFeedSection').props.pieceState.loading, false);
  await h.resolve(feedCalls().at(-1), { items: [nexusItem('later'), first] });
  assert.deepEqual(nexusRowIds(h, 'piece'), ['later', 'first']);

  h.control.holdRead = null;
  h.control.pieceFeedItems = [nexusItem('later'), { ...first, viewer_state: { is_new: false } }];
  screenProps.pieceUnreadStatus = { hasUnread: false, latestPostId: 'later' };
  await h.update();
  assert.equal(feedCalls().length, 3);
  assert.equal(h.find('NexusPieceFeedSection').props.pieceState.items[1].viewer_state.is_new, false);
});

test('Nexus leaves an unread card pending on background or a superseded feed layout', async t => {
  const post = { ...nexusItem('post'), viewer_state: { is_new: true } };
  const h = await harness(t, 'screens/NexusScreen.js', undefined, { pieceFeedItems: [post] });
  const feed = () => h.find('NexusPieceFeedSection').props;
  const scroll = h.find('ScrollView').props;
  await act(async () => {
    scroll.onLayout({ nativeEvent: { layout: { height: 500 } } });
    feed().onPieceLayout('post', { y: 60, height: 200 });
  });
  await h.background('background');
  await h.fireTimers();
  assert.equal(h.mutations().filter(call => call.path.endsWith('/read')).length, 0);
  await h.background('active');

  const oldLayout = feed().onPieceLayout;
  await act(async () => { feed().handleSetPieceOrder('oldest'); await tick(); });
  await act(async () => { oldLayout('post', { y: 60, height: 200 }); });
  await h.fireTimers();
  assert.equal(h.mutations().filter(call => call.path.endsWith('/read')).length, 0);
});

test('MainTabs preloads the Piece tab after Home startup without loading the legacy Piece Library', async t => {
  const tabState = { key: 'tabs', index: 0, preloadedRouteKeys: [], routes: [
    { key: 'input', name: 'Input' }, { key: 'piece', name: 'Piece' },
  ] };
  const h = await harness(t, 'navigation/MainTabs.js', undefined, { tabState });
  await h.fireTimers();
  assert.ok(!h.events.some(([kind]) => kind === 'navigation'));
  await act(async () => { h.find('InputStackNavigator').props.onInitialInputSettled('A'); await tick(); });
  assert.equal(h.find('PieceStackNavigator').props.preloadPieceLists, true);
  await h.fireTimers(200);
  await h.flush();
  assert.deepEqual(h.events.filter(([kind]) => kind === 'navigation'), [
    ['navigation', { type: 'PRELOAD', payload: { name: 'Piece' }, target: 'tabs' }],
  ]);
  assert.ok(!h.events.some(([kind, scope]) => kind === 'prefetch' && scope === 'Piece'));
  assert.ok(!h.calls.some(call => call.path === '/nexus/recommend/users'));
});

test('MainTabs ignores the old startup response after switching owners', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { holdRead: call => call.path === '/app/startup' });
  const old = h.calls.findLast(call => call.path === '/app/startup' && call.resolve);
  assert.ok(old);
  await h.switchTo('B');
  await h.resolve(old, { marker: 'obsolete-A-startup' });
  assert.ok(!JSON.stringify(h.events).includes('obsolete-A-startup'));
});

test('notice read is confirmed only by a same-owner receipt and a valid link still opens', async t => {
  const h = await harness(t, 'screens/NoticeHistoryScreen.js');
  h.control.failWrite = true;
  await act(async () => h.root.root.findByProps({ accessibilityLabel: 'お知らせ詳細を開く' }).props.onPress());
  await h.flush();
  assert.equal(h.find('List').props.data[0].is_read, false);
  h.control.failWrite = false;
  await act(async () => { await h.root.root.findByProps({ accessibilityLabel: 'リンクを開く' }).props.onPress(); });
  assert.equal(h.find('List').props.data[0].is_read, true);
  assert.deepEqual(h.routes, [['Account', {}]]);
  assert.ok(h.mutations().every(call => call.owner === 'A'));
});

test('a Home receipt clears only the corresponding notice in an already-open history', async t => {
  const h = await harness(t, 'screens/NoticeHistoryScreen.js', undefined, {
    noticesHistory: () => ({ items: ['first', 'second'].map(notice_id => ({ notice_id, title: notice_id, is_read: false })),
      unread_count: 2 }),
  });
  const readFlags = () => h.find('List').props.data.map(item => item.is_read);
  await h.publishNoticeReadChange('B', 1, h.control.generation, ['first']);
  assert.deepEqual(readFlags(), [false, false]);
  await h.publishNoticeReadChange('A', 1, h.control.generation, ['first']);
  assert.deepEqual(readFlags(), [true, false]);
  assert.equal(h.mutations().length, 0);
});

test('notice history keeps added pages on return and loads a new Home notice only when it is missing', async t => {
  const notice = id => ({ notice_id: id, title: id, body: '確認本文', is_read: true });
  const h = await harness(t, 'screens/NoticeHistoryScreen.js', undefined, {
    noticesHistory: url => url.searchParams.get('offset') === '1'
      ? { items: [notice('older')], has_more: false }
      : { items: [notice('latest')], has_more: true, next_offset: 1 },
  });
  const readCount = () => h.calls.filter(call => call.path === '/notices/history').length;
  await act(async () => { await h.root.root.findByProps({ accessibilityLabel: 'さらにお知らせを読み込む' }).props.onPress(); });
  assert.equal(readCount(), 2);
  const pages = h.find('List').props.data;
  assert.deepEqual(pages.map(row => row.notice_id), ['latest', 'older']);
  await h.navigationEvent('blur');
  await h.navigationEvent('focus');
  await h.updateParams({ open_notice_id: 'older', open_notice_at: '1' });
  assert.equal(readCount(), 2);
  assert.equal(h.find('List').props.data, pages);
  assert.equal(h.root.root.findByProps({ accessibilityLabel: 'お知らせ詳細を閉じる' }).props.accessibilityState.expanded, true);
  h.control.noticesHistory = () => ({ items: [notice('new')] });
  await h.updateParams({ open_notice_id: 'new', open_notice_at: '2' });
  assert.equal(readCount(), 3);
  assert.deepEqual(h.find('List').props.data.map(row => row.notice_id), ['new']);
  assert.equal(h.root.root.findByProps({ accessibilityLabel: 'お知らせ詳細を閉じる' }).props.accessibilityState.expanded, true);
});

test('notices reached from Settings return there and can still link into the Home stack', async t => {
  const parentRoutes = [];
  let wentBack = false;
  const h = await harness(t, 'screens/NoticeHistoryScreen.js', undefined, {
    screenProps: { fromSettings: true },
    noticeActionRoute: 'InputHistory',
    noticeNavigation: {
      goBack: () => { wentBack = true; },
      getParent: () => ({ navigate: (...args) => parentRoutes.push(args) }),
    },
  });
  h.root.root.findByProps({ accessibilityLabel: '設定に戻る' }).props.onPress();
  assert.equal(wentBack, true);
  await act(async () => h.root.root.findByProps({ accessibilityLabel: 'お知らせ詳細を開く' }).props.onPress());
  await act(async () => h.root.root.findByProps({ accessibilityLabel: 'リンクを開く' }).props.onPress());
  assert.deepEqual(parentRoutes, [['Input', { screen: 'InputHistory', params: {}, initial: false }]]);
  assert.deepEqual(h.routes, []);
});

test('Settings notice history reopens with its loaded pages and refreshes without a blank list', async t => {
  const notice = id => ({ notice_id: id, title: id, is_read: true });
  const h = await harness(t, 'screens/NoticeHistoryScreen.js', undefined, {
    screenProps: { fromSettings: true }, screenReadCache: {},
    noticesHistory: url => url.searchParams.get('offset') === '1'
      ? { items: [notice('older')], has_more: false }
      : { items: [notice('latest')], has_more: true, next_offset: 1 },
  });
  const readIds = () => h.find('List').props.data.map(row => row.notice_id);
  await act(async () => { await h.root.root.findByProps({ accessibilityLabel: 'さらにお知らせを読み込む' }).props.onPress(); });
  h.control.holdRead = call => call.path === '/notices/history' && new URL(call.url).searchParams.get('offset') === '0';
  await h.reopen();
  assert.deepEqual(readIds(), ['latest', 'older']);
  assert.equal(h.find('List').props.refreshing, false);
  const first = h.calls.findLast(call => call.path === '/notices/history');
  await h.resolve(first, { items: [notice('updated')], has_more: true, next_offset: 1 });
  assert.deepEqual(readIds(), ['updated', 'older']);

  await h.reopen();
  const oldOwner = h.calls.findLast(call => call.path === '/notices/history');
  await h.switchTo('B');
  assert.deepEqual(readIds(), []);
  await h.resolve(oldOwner, { items: [notice('private-to-A')] });
  assert.deepEqual(readIds(), []);
  await h.resolve(h.calls.findLast(call => call.path === '/notices/history'), { items: [notice('B-only')] });
  assert.deepEqual(readIds(), ['B-only']);
});

test('a fresh Settings notice response removes the cached list when notices are disabled', async t => {
  const h = await harness(t, 'screens/NoticeHistoryScreen.js', undefined, {
    screenProps: { fromSettings: true }, screenReadCache: {},
  });
  assert.equal(h.find('List').props.data.length, 1);
  h.control.holdRead = call => call.path === '/notices/history';
  await h.reopen();
  assert.equal(h.find('List').props.data.length, 1);
  await h.resolve(h.calls.findLast(call => call.path === '/notices/history'), { feature_enabled: false, items: [] });
  assert.equal(h.find('List').props.data.length, 0);
});

test('a stale Settings notice refresh cannot undo a read receipt and a forbidden refresh clears the cache', async t => {
  const cache = {};
  const h = await harness(t, 'screens/NoticeHistoryScreen.js', undefined, {
    screenProps: { fromSettings: true }, screenReadCache: cache,
  });
  const received = h.find('List').props.data[0];
  h.control.holdRead = call => call.path === '/notices/history';
  await h.reopen();
  const stale = h.calls.findLast(call => call.path === '/notices/history');
  await act(async () => h.root.root.findByProps({ accessibilityLabel: 'お知らせ詳細を開く' }).props.onPress());
  await h.flush();
  assert.equal(h.find('List').props.data[0].is_read, true);
  await h.resolve(stale, { items: [received], unread_count: 1 });
  assert.equal(h.find('List').props.data[0].is_read, true);
  assert.equal(cache.noticeHistory.unreadCount, 0);

  h.control.holdRead = null;
  h.control.readStatus = call => call.path === '/notices/history' ? 403 : undefined;
  await h.reopen();
  assert.deepEqual(h.find('List').props.data, []);
  assert.equal(cache.noticeHistory, null);
});

test('Nexus automatic feed read stops on background and resumes only from a fresh foreground load', async t => {
  const observed = [];
  const createdAt = '2026-11-07T00:00:00Z';
  const h = await harness(t, 'screens/NexusScreen.js', undefined, { screenProps: {
    emotionLogUnreadStatus: { hasUnread: true, headCreatedAt: createdAt, lastReadAt: null },
    onEmotionLogDisplayed: date => observed.push(date),
  } });
  h.control.holdRead = call => call.path === '/nexus/emotion-log';
  await act(async () => { h.find('NexusTabBar').props.setActiveTab('emotion_log'); await tick(); });
  const feed = h.calls.findLast(call => call.path === '/nexus/emotion-log');
  assert.ok(feed.resolve);
  const gate = h.holdAuth();
  const row = { id: 'notification', created_at: createdAt, items: [{ type: '不安', strength: 'strong' }] };
  await h.resolve(feed, { items: [row] });
  const layout = async () => act(async () => {
    h.find('ScrollView').props.onLayout({ nativeEvent: { layout: { height: 500 } } });
    h.find('NexusEmotionLogSection').props.onRowLayout('notification', { y: 60, height: 100 });
  });
  await layout();
  await h.background('background'); await h.releaseAuth(gate);
  await h.fireTimers();
  assert.deepEqual(observed, []);
  h.control.holdRead = null;
  await h.background('active'); await h.flush();
  await layout();
  await h.fireTimers();
  assert.deepEqual(observed, [createdAt]);
});

for (const [index, [tab, { path, fixture }]] of Object.entries(nexusLists).entries()) {
  test(`Nexus ${tab} clears shared rows on confirmed access changes and rejects older receipts`, async t => {
    const previous = nexusItem('previously-shared');
    const h = await harness(t, 'screens/NexusScreen.js', undefined, { [fixture]: [previous] });
    await selectNexusTab(h, tab);
    assert.deepEqual(nexusRowIds(h, tab), ['previously-shared']);
    h.control.holdRead = call => call.path === path;
    const readCounts = nexusReadCounts(h);
    const request = () => h.calls.findLast(call => call.path === path);

    await h.publishFollowChange({ owner: 'A', generation: -1, target: 'C' });
    await h.publishFollowChange({ owner: 'B', generation: 0, target: 'C' });
    assert.deepEqual(nexusReadCounts(h), readCounts);
    assert.deepEqual(nexusRowIds(h, tab), ['previously-shared']);

    await h.publishFollowChange({ owner: 'A', generation: 0, target: 'C' });
    const staleRequest = request();
    assert.equal(typeof staleRequest.resolve, 'function');
    assert.deepEqual(nexusRowIds(h, tab), []);

    await h.publishFollowChange({ owner: 'A', generation: 0, target: 'D' });
    const currentRequest = request();
    assert.notEqual(currentRequest, staleRequest);
    readCounts[index] += 2;
    assert.deepEqual(nexusReadCounts(h), readCounts);
    assert.deepEqual(nexusRowIds(h, tab), []);
    await h.resolve(currentRequest, { items: [] });
    await h.resolve(staleRequest, { items: [previous] });
    assert.deepEqual(nexusRowIds(h, tab), []);
  });
}

test('same-owner MainTabs feed read retains its displayed timestamp', async t => {
  const h = await harness(t, 'navigation/MainTabs.js');
  await act(async () => { await h.find('PieceStackNavigator').props.onEmotionLogDisplayed('2026-11-07T00:00:00Z'); });
  const reads = h.mutations().filter(call => call.path === '/emotion-log/unread/read-feed');
  assert.equal(reads.length, 1); assert.equal(reads[0].owner, 'A');
  assert.deepEqual(JSON.parse(reads[0].options.body), { last_seen_created_at: '2026-11-07T00:00:00Z' });
});

test('legacy resonance history clears previous results before a failed recheck on focus', async t => {
  const endpoint = '/piece/resonances/pieces';
  const h = await harness(t, 'screens/ResonanceHistoryListScreen.js', undefined, {
    resonanceHistoryItems: [{ q_instance_id: 'previously-shared', title: '以前の共鳴' }],
  });
  const ids = () => h.find('List').props.data.map(row => row.q_instance_id);
  assert.deepEqual(ids(), ['previously-shared']);
  await h.navigationEvent('blur');
  assert.deepEqual(ids(), []);
  h.control.failRead = call => call.path === endpoint;
  await h.navigationEvent('focus');
  assert.deepEqual(ids(), []);
});

test('legacy resonance history starts one read per sort change and rechecks on return', async t => {
  const endpoint = '/piece/resonances/pieces';
  const h = await harness(t, 'screens/ResonanceHistoryListScreen.js');
  const reads = () => h.calls.filter(call => call.path === endpoint);
  const orders = () => reads().map(call => new URL(call.url).searchParams.get('order'));
  const select = label => act(async () => {
    h.root.root.findByProps({ accessibilityLabel: label }).props.onPress();
    await tick();
  });
  assert.deepEqual(orders(), ['newest']);
  h.control.holdRead = call => call.path === endpoint;
  await select('古い順');
  assert.deepEqual(orders(), ['newest', 'oldest']);
  assert.equal(h.root.root.findAllByProps({ accessibilityLabel: '共鳴履歴を読込中' }).length, 1);
  await h.resolve(reads().at(-1), { items: [] });
  h.control.holdRead = null;
  await select('古い順');
  assert.deepEqual(orders(), ['newest', 'oldest']);
  await h.navigationEvent('blur');
  await h.navigationEvent('focus');
  assert.deepEqual(orders(), ['newest', 'oldest', 'oldest']);
});

test('legacy Piece Library clears a shared detail on blur and never caches a followed user list', async t => {
  const h = await harness(t, 'screens/PieceLibraryScreen.js', undefined, {
    screenParams: { viewedUserId: 'C', openQInstanceId: 'shared-detail' },
    legacyPieceDetail: { title: '以前共有されたピース', q_instance_id: 'shared-detail' },
  });
  const contains = value => h.root.root.findAllByType('Text').some(node => node.props.children === value);
  assert.equal(contains('以前共有されたピース'), true);
  const picker = h.root.root.findAllByType('CocolonButton').find(node =>
    node.findAllByType('Text').some(label => label.props.children === 'ピースを表示'));
  assert.ok(picker);
  await act(async () => { await picker.props.onPress(); await tick(); });
  assert.ok(h.calls.some(call => call.path === '/nexus/pieces' && new URL(call.url).searchParams.get('user_id') === 'C'));
  assert.ok(!h.events.some(([kind, scope, key]) => kind === 'prefetch' && scope === 'Piece' && key.includes(':C:')));
  await h.navigationEvent('blur');
  assert.equal(contains('以前共有されたピース'), false);
});

const mapStatusPath = '/self-structure/latest/status';
const mapPush = (user = 'A', version = 'map-new') => ({ type: 'watashi_map_updated', user_id: user,
  version_key: version, report_id: 'synthetic-report', target: 'watashi_map' });

test('a confirmed DeepInsight answer invalidates the same owner’s current map before the next poll', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'plus',
    mapStatus: { status: 'ok', version_key: 'map-old', has_visible_content: true, map_subscription_tier: 'plus' },
  });
  const savedSnapshot = { state: { row: { id: 'map-old' } }, startedAt: Date.now() };
  const snapshot = () => h.find('AnalysisStackNavigator').props.mapReadSnapshot;
  snapshot().current = savedSnapshot;
  const answerSaved = h.find('InputStackNavigator').props.onDeepInsightAnswerSaved;
  const readsBefore = h.calls.filter(row => row.path === mapStatusPath).length;
  h.control.mapStatus = { ...h.control.mapStatus, refresh_status: 'queued' };
  await act(async () => { answerSaved('A'); });
  assert.equal(snapshot().current, null);
  assert.equal(h.calls.filter(row => row.path === mapStatusPath).length, readsBefore + 1);
  assert.equal(h.find('AnalysisStackNavigator').props.currentMapStatus.refreshStatus, 'queued');
  assert.equal(h.bannerCount(), 0);

  await h.switchTo('B');
  snapshot().current = savedSnapshot;
  const readsAfterSwitch = h.calls.filter(row => row.path === mapStatusPath).length;
  await act(async () => { answerSaved('A'); });
  assert.equal(snapshot().current, savedSnapshot);
  assert.equal(h.calls.filter(row => row.path === mapStatusPath).length, readsAfterSwitch);
});

test('Plus map completion shows the existing in-app banner without FCM and one version is not announced twice', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'plus',
    mapStatus: { version_key: 'map-old', has_visible_content: true },
  });
  assert.equal(h.bannerCount(), 0, 'mounting an existing map is not a new completion');
  h.control.mapStatus = { version_key: 'map-new', has_visible_content: true };
  await h.pollMapStatus();
  assert.equal(h.bannerCount(), 1);
  assert.equal(h.bannerTimers(), 1);
  await h.push(mapPush());
  await h.pollMapStatus();
  assert.equal(h.bannerTimers(), 1, 'FCM and polling the same saved version share the notification');
  await h.fireTimers();
  assert.equal(h.bannerCount(), 0);
  await h.push(mapPush());
  assert.equal(h.bannerCount(), 0, 'a duplicate FCM delivery does not show the dismissed banner again');
});

test('a queued empty initial status is announced when the first visible map completes', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'plus',
    mapStatus: { version_key: null, has_visible_content: false, refresh_status: 'queued' },
  });
  assert.equal(h.bannerCount(), 0);
  h.control.mapStatus = { version_key: 'map-new', has_visible_content: true, refresh_status: null };
  await h.pollMapStatus();
  assert.equal(h.bannerCount(), 1);
});

test('restoring source validity for the same saved map is not a new completion', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'plus',
    mapStatus: { version_key: 'map-old', has_visible_content: true },
  });
  h.control.mapStatus = { version_key: null, has_visible_content: false, refresh_status: 'queued' };
  await h.pollMapStatus();
  h.control.mapStatus = { version_key: 'map-old', has_visible_content: true };
  await h.pollMapStatus();
  assert.equal(h.bannerTimers(), 0);
  assert.equal(h.bannerCount(), 0);
});

test('MainTabs negotiates retained map reads and announces only newly completed versions', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'plus',
    mapStatus: { status: 'ok', version_key: 'map-current', has_visible_content: true, map_subscription_tier: 'premium' },
  });
  h.control.mapStatus = { ...h.control.mapStatus, version_key: 'map-previous',
    skip_reason: 'analysis_previous_map_retained' };
  await h.pollMapStatus();
  await h.push(mapPush('A', 'map-previous'));
  assert.equal(h.bannerCount(), 0);
  h.control.mapStatus = { ...h.control.mapStatus, version_key: 'map-current', skip_reason: null };
  await h.pollMapStatus();
  assert.equal(h.bannerCount(), 0);
  h.control.mapStatus.version_key = 'map-replacement';
  await h.pollMapStatus();
  assert.equal(h.bannerCount(), 1);
  const statusCalls = h.calls.filter(call => call.path === mapStatusPath);
  assert(statusCalls.length >= 4);
  assert(statusCalls.every(call => call.owner === 'A' &&
    call.options.headers['X-Watashi-Map-Retained-Read'] === 'v1'));
});

test('foreground completion FCM is only a hint and requires a matching visible current version', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'plus',
    mapStatus: { version_key: 'map-old', has_visible_content: true },
  });
  await h.push(mapPush('A', 'obsolete-version'));
  assert.equal(h.bannerCount(), 0);
  h.control.mapStatus = { version_key: 'map-new', has_visible_content: false, refresh_status: 'running' };
  await h.push(mapPush());
  assert.equal(h.bannerCount(), 0, 'a notification cannot make a source-invalid map visible');
  h.control.mapStatus = { version_key: 'map-new', has_visible_content: true };
  await h.push(mapPush());
  assert.equal(h.bannerCount(), 1);
});

test('a matching foreground completion is shown before any successful status baseline and an older read cannot rewind it', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'plus', holdRead: call => call.path === mapStatusPath });
  const first = h.calls.find(call => call.path === mapStatusPath && call.resolve);
  assert.ok(first);
  await h.push(mapPush());
  const current = h.calls.findLast(call => call.path === mapStatusPath && call.resolve);
  assert.notEqual(current, first);
  await h.resolve(current, { version_key: 'map-new', has_visible_content: true });
  assert.equal(h.bannerCount(), 1);
  await h.resolve(first, { version_key: 'map-old', has_visible_content: true });
  assert.equal(h.bannerTimers(), 1);
});

test('map FCM and a pending status response cannot cross account changes or the background boundary', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'plus',
    mapStatus: { version_key: 'map-old', has_visible_content: true },
  });
  const before = h.calls.length;
  await h.push(mapPush('B'));
  assert.equal(h.calls.length, before, 'another owner FCM starts no status request');
  const retainedListener = [...h.pushListeners][0];
  h.control.holdRead = call => call.path === mapStatusPath;
  await h.push(mapPush());
  const old = h.calls.findLast(call => call.path === mapStatusPath && call.resolve);
  h.control.holdRead = null;
  await h.switchTo('B');
  await h.resolve(old, { version_key: 'map-new', has_visible_content: true });
  assert.equal(h.bannerCount(), 0);
  const afterSwitch = h.calls.length;
  await act(async () => { retainedListener({ data: mapPush() }); await tick(); });
  assert.equal(h.calls.length, afterSwitch, 'retained A listener is retired after owner change');
  await h.background('background');
  const beforeBackgroundPush = h.calls.length;
  await h.push(mapPush('B'));
  assert.equal(h.calls.length, beforeBackgroundPush);
  assert.equal(h.bannerCount(), 0);
});

test('a status response received in the background does not consume the foreground completion', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'plus',
    mapStatus: { version_key: 'map-old', has_visible_content: true },
  });
  h.control.holdRead = call => call.path === mapStatusPath;
  await h.push(mapPush());
  const pending = h.calls.findLast(call => call.path === mapStatusPath && call.resolve);
  await h.background('background');
  await h.resolve(pending, { version_key: 'map-new', has_visible_content: true });
  assert.equal(h.bannerTimers(), 0);
  h.control.holdRead = null;
  h.control.mapStatus = { version_key: 'map-new', has_visible_content: true };
  await h.background('active');
  assert.equal(h.bannerCount(), 1, 'resuming still announces the current visible version');
});

test('Free has no map status, history poll or completion banner when an old push arrives', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'free',
    mapStatus: { version_key: 'map-old', has_visible_content: true },
  });
  await h.push(mapPush());
  await h.pollMapStatus();
  assert.equal(h.bannerCount(), 0);
  assert(!h.calls.some(call => call.path.startsWith('/self-structure/')));
});

function notificationNavigationHarness(premiumUiEnabled) {
  const routes = [], modules = new Map();
  let ready = false;
  const ref = { isReady: () => ready, getRootState: () => ({ routes: [{ name: 'Analysis' }, { name: 'Input' }, { name: 'Piece' }, { name: 'Settings' }] }),
    navigate: (...args) => routes.push(args) };
  function load(relative) {
    if (modules.has(relative)) return modules.get(relative);
    const filename = path.join(ROOT, relative);
    const code = babel.transformSync(fs.readFileSync(filename, 'utf8'), { filename, babelrc: false, configFile: false,
      plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')] }).code;
    const module = { exports: {} };
    Function('require', 'module', 'exports', code)(name => {
      if (name === '@react-navigation/native') return { createNavigationContainerRef: () => ref };
      if (name === 'react-native') return { Linking: {} };
      if (name.endsWith('legacyWireContracts')) return { ANALYSIS_WIRE: { routes: { reportType: 'analysis' } } };
      if (name.endsWith('subscriptionUiAvailability') && typeof premiumUiEnabled === 'boolean') {
        return { PREMIUM_UI_ENABLED: premiumUiEnabled };
      }
      if (name.startsWith('.')) return load(path.relative(ROOT, path.resolve(path.dirname(filename), name)) + '.js');
      throw new Error('unexpected navigation dependency: ' + name);
    }, module, module.exports);
    modules.set(relative, module.exports); return module.exports;
  }
  return { routes, nav: load('navigation/navigationRef.js'), routing: load('navigation/notificationRouting.js'), load,
    ready: value => { ready = value; } };
}

test('cold map notification waits for the restored same owner and opens the current map viewer', () => {
  const h = notificationNavigationHarness();
  h.routing.requestOpenRouteFromNotification({ data: mapPush() });
  h.ready(true); h.nav.tryOpenRouteIfPending();
  assert.equal(h.routes.length, 0, 'navigation readiness is not authentication readiness');
  h.nav.setNotificationNavigationOwner('A', true);
  assert.equal(h.routes.length, 1);
  assert.equal(h.routes[0][0], 'Analysis');
  assert.equal(h.routes[0][1].screen, 'Analysis');
  assert.equal(h.routes[0][1].params.openSelfReportLatest, true);
  h.nav.tryOpenRouteIfPending(); assert.equal(h.routes.length, 1);
});

test('follow request notification waits for the receiving account and opens its approval tab', () => {
  const message = { data: { type: 'follow_request', user_id: 'A', request_id: 'request-1' } };
  const h = notificationNavigationHarness();
  h.routing.requestOpenRouteFromNotification(message);
  h.ready(true); h.nav.tryOpenRouteIfPending();
  assert.deepEqual(h.routes, []);
  h.nav.setNotificationNavigationOwner('B', true);
  h.nav.setNotificationNavigationOwner('A', true);
  assert.deepEqual(h.routes, [], 'a pending notification opened under the wrong account is discarded');
  h.routing.requestOpenRouteFromNotification({ data: { ...message.data, request_id: '' } });
  assert.deepEqual(h.routes, [], 'a malformed request does not navigate to a fallback screen');
  h.routing.requestOpenRouteFromNotification(message);
  assert.equal(h.routes.length, 1);
  assert.equal(h.routes[0][0], 'Settings');
  assert.equal(h.routes[0][1].screen, 'FollowListScreen');
  assert.equal(h.routes[0][1].initial, false);
  assert.equal(h.routes[0][1].params.initialTab, 'requests');
  assert.ok(Number.isFinite(h.routes[0][1].params.followRequestNotificationAt));
});

test('an emotion push tap opens the existing feed only under its receiving account', () => {
  const message = { data: { type: 'emotion_log', target: 'emotion_log', user_id: 'A' } };
  const h = notificationNavigationHarness();
  h.routing.requestOpenRouteFromNotification(message);
  h.ready(true); h.nav.tryOpenRouteIfPending();
  assert.deepEqual(h.routes, []);
  h.nav.setNotificationNavigationOwner('A', true);
  assert.deepEqual(h.routes, [['Piece', { screen: 'EmotionLog', initial: false }]]);
  h.nav.tryOpenRouteIfPending();
  assert.equal(h.routes.length, 1);

  const switched = notificationNavigationHarness();
  switched.routing.requestOpenRouteFromNotification(message);
  switched.nav.setNotificationNavigationOwner('B', true);
  switched.ready(true); switched.nav.setNotificationNavigationOwner('A', true);
  assert.deepEqual(switched.routes, []);
  switched.nav.setNotificationNavigationOwner('B', true);
  switched.routing.requestOpenRouteFromNotification(message);
  for (const data of [{ ...message.data, target: 'Input' }, { ...message.data, user_id: '', screen: 'Input' }, {}]) {
    switched.routing.requestOpenRouteFromNotification({ data });
  }
  switched.routing.requestOpenRouteFromNotification({ notification: { body: '感情通知が届きました' } });
  assert.deepEqual(switched.routes, [], 'a different receiver, malformed event and legacy push without receiver do not open a feed');
});

test('signed-out, switched-owner and superseded-generation pending map taps never open a later account', () => {
  for (const nextOwner of [null, 'B']) {
    const h = notificationNavigationHarness();
    h.routing.requestOpenRouteFromNotification({ data: mapPush() });
    h.nav.setNotificationNavigationOwner(nextOwner, true);
    h.ready(true); h.nav.setNotificationNavigationOwner('A', true);
    assert.equal(h.routes.length, 0);
  }
  const h = notificationNavigationHarness();
  h.nav.setNotificationNavigationOwner('A', true);
  h.routing.requestOpenRouteFromNotification({ data: mapPush() });
  h.nav.setNotificationNavigationOwner(null, false); // Root cleanup on logout, recovery or owner-generation change.
  h.routing.requestOpenRouteFromNotification({ data: mapPush() });
  h.ready(true); h.nav.setNotificationNavigationOwner('A', true);
  assert.equal(h.routes.length, 0);
});

test('warm map taps require their owner while generic Home and report notification routes are unchanged', () => {
  const h = notificationNavigationHarness(); h.ready(true); h.nav.setNotificationNavigationOwner('B', true);
  h.routing.requestOpenRouteFromNotification({ data: mapPush() });
  assert.equal(h.routes.length, 0);
  h.routing.requestOpenRouteFromNotification({ data: mapPush('B') });
  assert.equal(h.routes.length, 1);
  h.nav.setNotificationNavigationOwner(null, true);
  h.routing.requestOpenRouteFromNotification({ data: { screen: 'Input' } });
  assert.equal(h.routes.at(-1)[0], 'Input');
  h.routing.requestOpenRouteFromNotification({ data: { type: 'report_distribution' } });
  assert.equal(h.routes.at(-1)[1].params.openDistributionHome, true);
});

test('DeepInsight notifications open the right entry only for the intended owner', () => {
  const h = notificationNavigationHarness(false);
  const data = { type: 'deep_insight_record_ready', target: 'deep_insight', user_id: 'A', question_id: 'record-4' };
  h.routing.requestOpenRouteFromNotification({ data });
  h.ready(true); h.nav.setNotificationNavigationOwner('B', true);
  assert.deepEqual(h.routes, []);
  h.nav.setNotificationNavigationOwner('A', true);
  h.nav.setDeepInsightNotificationAccess('A', 'premium');
  h.routing.requestOpenRouteFromNotification({ data: { ...data, question_id: '' } });
  assert.deepEqual(h.routes, []);
  h.routing.requestOpenRouteFromNotification({ data });
  h.routing.requestOpenRouteFromNotification({ data: { ...data, type: 'deep_insight_theme_ready' } });
  assert.deepEqual(h.routes, [
    ['Input', { screen: 'DeepInsight', initial: false, params: { notification: { lane: 'records', questionId: 'record-4' } } }],
    ['Input', { screen: 'DeepInsight', initial: false, params: { notification: { lane: 'theme' } } }],
  ]);
});

test('release DeepInsight notification taps ignore the record lane and still open theme', () => {
  const h = notificationNavigationHarness();
  const data = { type: 'deep_insight_record_ready', target: 'deep_insight', user_id: 'A', question_id: 'record-4' };
  h.routing.requestOpenRouteFromNotification({ data });
  h.ready(true);
  h.nav.setNotificationNavigationOwner('A', true);
  h.nav.setDeepInsightNotificationAccess('A', 'plus');
  assert.deepEqual(h.routes, []);
  h.routing.requestOpenRouteFromNotification({ data: { ...data, type: 'deep_insight_theme_ready' } });
  assert.deepEqual(h.routes, [
    ['Input', { screen: 'DeepInsight', initial: false, params: { notification: { lane: 'theme' } } }],
  ]);
});

test('a cold DeepInsight tap waits for the receiving owner’s paid plan and discards Free taps', () => {
  const h = notificationNavigationHarness(false);
  const data = { type: 'deep_insight_theme_ready', target: 'deep_insight', user_id: 'A', question_id: 'theme-5' };
  h.routing.requestOpenRouteFromNotification({ data });
  h.ready(true);
  h.nav.setNotificationNavigationOwner('A', true);
  h.nav.setDeepInsightNotificationAccess('B', 'plus');
  assert.deepEqual(h.routes, []);
  h.nav.setDeepInsightNotificationAccess('A', 'free');
  h.nav.setDeepInsightNotificationAccess('A', 'plus');
  assert.deepEqual(h.routes, [], 'a blocked Free tap is not replayed after upgrading');
  h.routing.requestOpenRouteFromNotification({ data: { ...data, type: 'deep_insight_record_ready' } });
  assert.deepEqual(h.routes, [], 'Plus does not open the Premium record lane');
  h.nav.setDeepInsightNotificationAccess('A', null);
  h.routing.requestOpenRouteFromNotification({ data });
  assert.deepEqual(h.routes, []);
  h.nav.setDeepInsightNotificationAccess('A', 'plus');
  assert.equal(h.routes.length, 1);
  assert.equal(h.routes[0][1].params.notification.lane, 'theme');
});

test('general notices keep other links while DeepInsight actions follow the confirmed subscription', () => {
  const { load } = notificationNavigationHarness(true);
  const { filterNoticeDeepInsightActions } = load('lib/noticeActionRuntime.js');
  const ordinary = { kind: 'url', label: '別のお知らせ', url: 'https://example.com', key: 'regular' };
  const theme = { kind: 'internal_route', label: 'テーマから考える', route: 'DeepInsight', key: 'theme' };
  const records = { kind: 'internal_route', label: '記録をふりかえる', route: 'Input', key: 'records',
    params: { screen: 'DeepInsight', params: { notification: { lane: 'records' } } } };
  const segments = [theme, records, ordinary].map(action => ({ type: 'action', text: action.label, action_key: action.key }));
  const notice = { actions: [theme, records, ordinary], body_segments: segments, body: segments.map(segment => segment.text).join('') };
  for (const tier of [null, 'free']) {
    const visible = filterNoticeDeepInsightActions(notice, tier);
    assert.deepEqual(visible.actions.map(action => action.key), ['regular']);
    assert.equal(visible.body, ordinary.label);
    assert.deepEqual(visible.body_segments, [segments[2]]);
    const legacy = filterNoticeDeepInsightActions({ body: 'お知らせ本文', cta: theme }, tier);
    assert.equal(legacy.cta, null);
    assert.equal(legacy.body, 'お知らせ本文');
  }
  assert.deepEqual(filterNoticeDeepInsightActions(notice, 'plus').actions.map(action => action.key), ['theme', 'regular']);
  assert.equal(filterNoticeDeepInsightActions(notice, 'premium'), notice);
});

test('release foreground DeepInsight shows only the theme notification', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'plus' });
  const record = { type: 'deep_insight_record_ready', target: 'deep_insight', user_id: 'A', question_id: 'record-4' };
  const banners = () => h.root.root.findAllByType('Text')
    .map(text => text.props.children).filter(text => typeof text === 'string' && text.includes('新しい'));
  await h.push(record);
  assert.equal(h.root.root.findByType('InputStackNavigator').props.deepInsightReadyKey, null);
  assert.deepEqual(banners(), []);
  await h.push({ ...record, type: 'deep_insight_theme_ready', question_id: 'theme-5' });
  assert.equal(h.root.root.findByType('InputStackNavigator').props.deepInsightReadyKey, 'deep_insight_theme_ready:theme-5');
  assert.deepEqual(banners(), ['わたしを知る問いで新しいテーマの問いを受け取れます']);
});

test('foreground DeepInsight notifications display once and open the selected private route', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { premiumUiEnabled: false, tier: 'premium' });
  const record = { type: 'deep_insight_record_ready', target: 'deep_insight', user_id: 'A', question_id: 'record-4' };
  const theme = { ...record, type: 'deep_insight_theme_ready', question_id: 'theme-5' };
  const recordLabel = 'わたしを知る問いに新しいふりかえりの問いが届きました';
  const themeLabel = 'わたしを知る問いで新しいテーマの問いを受け取れます';
  const banners = () => h.root.root.findAllByType('TouchableOpacity')
    .filter(node => node.findAllByType('Text').some(text => [recordLabel, themeLabel].includes(text.props.children)));
  const readyKey = () => h.root.root.findByType('InputStackNavigator').props.deepInsightReadyKey;
  await h.push({ ...record, user_id: 'B' });
  await h.push({ ...record, target: 'other' });
  assert.equal(banners().length, 0);
  assert.equal(readyKey(), null);

  h.control.pushPermission = async () => 0;
  await h.push(record);
  assert.equal(banners().length, 0);
  h.control.pushPermission = async () => 1;
  await h.push(record);
  assert.equal(readyKey(), 'deep_insight_record_ready:record-4');
  await h.push(theme);
  assert.equal(banners().length, 2);
  assert.equal(readyKey(), 'deep_insight_theme_ready:theme-5');

  const pressOldTheme = banners()[1].props.onPress;
  await act(async () => banners()[0].props.onPress());
  assert.deepEqual(h.routes, [{
    name: 'Input',
    expectedUserId: 'A',
    params: { screen: 'DeepInsight', initial: false, params: { notification: { lane: 'records', questionId: 'record-4' } } },
  }]);
  await h.push(record);
  assert.equal(banners().length, 1, 'a duplicate must remain suppressed after a tap');
  assert.equal(readyKey(), 'deep_insight_theme_ready:theme-5');
  await h.switchTo('B');
  await act(async () => pressOldTheme());
  assert.equal(banners().length, 0);
  assert.equal(readyKey(), null);
  assert.equal(h.routes.length, 1);
});

test('pending foreground notification permission cannot cross an account switch', async t => {
  const permission = deferred();
  const h = await harness(t, 'navigation/MainTabs.js', 'following', {
    pushPermission: () => permission.promise, premiumUiEnabled: false, tier: 'premium',
  });
  await h.push({ type: 'deep_insight_record_ready', target: 'deep_insight', user_id: 'A', question_id: 'record-4' });
  await h.switchTo('B');
  await act(async () => permission.resolve(1));
  assert.doesNotMatch(JSON.stringify(h.root.toJSON()), /新しいふりかえりの問い/);
});

test('foreground DeepInsight hides Free and drops old banners and permission work on downgrade', async t => {
  const h = await harness(t, 'navigation/MainTabs.js', 'following', { tier: 'free' });
  const data = { type: 'deep_insight_theme_ready', target: 'deep_insight', user_id: 'A', question_id: 'theme-5' };
  const bannerLabel = 'わたしを知る問いで新しいテーマの問いを受け取れます';
  const banners = () => h.root.root.findAllByType('TouchableOpacity')
    .filter(node => node.findAllByType('Text').some(text => text.props.children === bannerLabel));
  await h.push(data);
  assert.equal(banners().length, 0);
  h.control.tier = 'plus';
  await h.update();
  await h.push(data);
  assert.equal(banners().length, 1);
  const pressOldBanner = banners()[0].props.onPress;
  const permission = deferred();
  h.control.pushPermission = () => permission.promise;
  await h.push({ ...data, question_id: 'theme-6' });
  h.control.tier = 'free';
  await h.update();
  await act(async () => { permission.resolve(1); pressOldBanner(); });
  assert.equal(banners().length, 0);
  assert.equal(h.root.root.findByType('InputStackNavigator').props.deepInsightReadyKey, null);
  assert.deepEqual(h.routes, []);
});

test('foreground follow push refreshes the approval badge and shows one owner-bound banner', async t => {
  const h = await harness(t, 'navigation/MainTabs.js');
  const request = { type: 'follow_request', user_id: 'A', request_id: 'request-1' };
  const unreadReads = () => h.calls.filter(call => call.path === '/emotion-log/unread-status').length;
  const banners = () => h.root.root.findAllByType('TouchableOpacity')
    .filter(node => node.findAllByType('Text').some(text => text.props.children === 'フォロー申請が届きました'));
  const initialReads = unreadReads();
  await h.push({ ...request, user_id: 'B' });
  assert.equal(unreadReads(), initialReads);
  assert.equal(banners().length, 0);
  await h.push(request);
  assert.equal(unreadReads(), initialReads + 1);
  assert.equal(banners().length, 1);
  assert.equal(h.root.root.findByType('InputStackNavigator').props.deepInsightReadyKey, null);
  await act(async () => banners()[0].props.onPress());
  assert.equal(h.routes.length, 1);
  assert.equal(h.routes[0].name, 'Settings');
  assert.equal(h.routes[0].expectedUserId, 'A');
  assert.equal(h.routes[0].params.params.initialTab, 'requests');
  await h.push(request);
  assert.equal(banners().length, 0);
});

test('foreground emotion push refreshes unread and opens the feed without displaying remote details or marking it read', async t => {
  const h = await harness(t, 'navigation/MainTabs.js');
  const data = { type: 'emotion_log', target: 'emotion_log', user_id: 'A' };
  const fields = { messageId: 'push-1', notification: { title: 'sender name', body: 'private text' } };
  const unreadReads = () => h.calls.filter(call => call.path === '/emotion-log/unread-status').length;
  const banners = () => h.root.root.findAllByType('TouchableOpacity')
    .filter(node => node.findAllByType('Text').some(text => text.props.children === '感情通知が届きました'));
  const initialReads = unreadReads();
  await h.push({ ...data, user_id: 'B' }, fields);
  await h.push({ ...data, target: 'other' }, fields);
  assert.equal(unreadReads(), initialReads);
  assert.equal(banners().length, 0);

  await h.push(data, fields);
  assert.equal(unreadReads(), initialReads + 1);
  assert.equal(banners().length, 1);
  assert.ok(h.root.root.findAllByType('Text').every(node => !['sender name', 'private text'].includes(node.props.children)));
  assert.equal(h.root.root.findByType('InputStackNavigator').props.deepInsightReadyKey, null);
  const tap = banners()[0].props.onPress;
  await act(async () => tap());
  assert.deepEqual(h.routes, [{ name: 'Piece', expectedUserId: 'A', params: { screen: 'EmotionLog', initial: false } }]);
  assert.equal(h.mutations().filter(call => call.path === '/emotion-log/unread/read-feed').length, 0,
    'receiving or opening a push never marks its content read');

  await h.push(data, fields);
  assert.equal(banners().length, 0);
  assert.equal(unreadReads(), initialReads + 1);
  await h.push(data, { ...fields, messageId: 'push-2' });
  const oldTap = banners()[0].props.onPress;
  await h.switchTo('B');
  await act(async () => oldTap());
  assert.equal(h.routes.length, 1);
  assert.equal(banners().length, 0);
});

test('theme cooldown read recovers after failure without creating a question', async t => {
  const base = { can_use_theme: true, can_use_records: false, record_available_today: false,
    theme_available_today: false, theme_next_available_at: new Date(Date.now() - 1000).toISOString(),
    records: null, theme: null, history: [] };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', { deepInsightState: base });
  const text = () => JSON.stringify(h.root.toJSON());
  assert.match(text(), /次の問いは.*日本時間/);
  h.control.failRead = call => call.path === '/deep-insight';
  await h.fireTimers();
  assert.match(text(), /新しい問いを受け取れるか確認できませんでした/);
  h.control.failRead = null;
  h.control.deepInsightState = { ...base, theme_available_today: true };
  const retry = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === 'もう一度確認する');
  await act(async () => { await retry.props.onPress(); });
  assert.match(text(), /考えたいテーマを選んでください/);
  assert.doesNotMatch(text(), /確認できませんでした/);
  assert.equal(h.calls.filter(call => call.path === '/deep-insight').length, 3);
  assert.deepEqual(h.mutations(), []);
});

test('DeepInsight can recheck the same slot when the server still reports cooldown after the timer', async t => {
  const saved = { id: 'saved-theme', lane: 'theme', theme: '日々の過ごし方', question_text: '何から始めますか？',
    issued_on: '2026-12-01', answered_at: '2026-12-01T08:00:00Z', answer_text: '朝は窓を開けます。' };
  const starting = { can_use_theme: true, can_use_records: false, record_available_today: false,
    theme_available_today: false, theme_next_available_at: new Date(Date.now() - 1000).toISOString(),
    theme_notification_enabled: true, records: null, theme: saved, history: [saved] };
  const cache = { snapshot: null, foregroundRevision: 0 };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', { deepInsightState: starting, returnCache: cache });
  const page = () => JSON.stringify(h.root.toJSON());
  const retryButton = () => h.root.root.findAllByType('CocolonButton').find(node => node.props.children === 'もう一度確認する');
  assert.equal(retryButton(), undefined);
  await h.fireTimers();
  assert.equal(h.calls.length, 2);
  assert.match(page(), /次の問いは.*日本時間/);
  assert.doesNotMatch(page(), /確認できませんでした/);
  assert.ok(retryButton());

  h.control.deepInsightState = { ...starting, theme_available_today: true, theme: null };
  await h.reopen();
  assert.ok(retryButton());
  await act(async () => { await retryButton().props.onPress(); });
  assert.match(page(), /考えたいテーマを選んでください/);
  assert.equal(retryButton(), undefined);
  assert.deepEqual(cache.snapshot.data.history, [saved]);
  assert.equal(cache.snapshot.data.theme_next_available_at, starting.theme_next_available_at);
  assert.equal(cache.snapshot.data.theme_notification_enabled, true);
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path, call.owner]), [
    ['GET', '/deep-insight', 'A'], ['GET', '/deep-insight', 'A'], ['GET', '/deep-insight', 'A'],
  ]);
});

test('only a qualified DeepInsight record answer opens the existing private Piece creation route', async t => {
  const questionId = '30000000-0000-4000-8000-000000000001';
  const inputId = '20000000-0000-4000-8000-000000000002';
  const question = { id: questionId, lane: 'records', question_text: '記録からの問い',
    issued_on: '2026-11-28', answered_at: '2026-11-28T01:00:00Z', answer_text: 'PRIVATE ANSWER',
    piece_source_input_id: inputId };
  const history = [question,
    { ...question, id: '30000000-0000-4000-8000-000000000003', lane: 'theme' },
    { ...question, id: '30000000-0000-4000-8000-000000000004', piece_source_input_id: null },
    { ...question, id: '30000000-0000-4000-8000-000000000005', answered_at: null }];
  const data = { can_use_theme: true, can_use_records: true, record_available_today: false,
    theme_available_today: false, records: null, theme: null, history };
  const routes = [];
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'premium', premiumUiEnabled: false, piecePreviewEnabled: true, deepInsightState: data,
    noticeNavigation: { getParent: () => ({ navigate: (...args) => routes.push(args) }) },
  });
  const buttons = h.root.root.findAllByType('CocolonButton')
    .filter(node => node.props.children === 'この回答を含めてピースを作成');
  assert.equal(buttons.length, 1);
  assert.equal(routes.length, 0);
  const open = buttons[0].props.onPress;
  await act(async () => { open(); open(); });
  assert.equal(routes.length, 1);
  const [tab, target] = routes[0];
  assert.equal(tab, 'Piece');
  assert.equal(target.screen, 'PieceCreate');
  assert.equal(target.initial, false);
  const { idempotencyKey, ...binding } = target.params.savedInput;
  assert.match(idempotencyKey, /^piece-preview-[0-9a-f]{32}$/);
  assert.deepEqual(binding, { savedInputId: inputId, expectedUserId: 'A', deepInsightQuestionId: questionId });
  assert.deepEqual(h.mutations(), []);
  h.control.tier = 'plus';
  await h.switchTo('B');
  assert.equal(h.root.root.findAllByType('CocolonButton')
    .filter(node => node.props.children === 'この回答を含めてピースを作成').length, 0);
  await act(async () => open());
  assert.equal(routes.length, 1, 'old owner action cannot navigate');
});

test('returning to an open DeepInsight screen checks a cooldown that elapsed in the background', async t => {
  const base = { can_use_theme: true, can_use_records: false, record_available_today: false,
    theme_available_today: false, theme_next_available_at: new Date(Date.now() - 1000).toISOString(),
    records: null, theme: null, history: [] };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', { deepInsightState: base });
  await h.background('background');
  h.control.deepInsightState = { ...base, theme_available_today: true };
  await h.background('active');
  assert.match(JSON.stringify(h.root.toJSON()), /考えたいテーマを選んでください/);
  assert.equal(h.calls.filter(call => call.path === '/deep-insight').length, 2);
  assert.deepEqual(h.mutations(), []);
});

for (const recovered of [true, false]) {
  test(`DeepInsight notification shows the ${recovered ? 'recovered' : 'current'} Piece eligibility after a theme cooldown read`, async t => {
    const question = { id: '30000000-0000-4000-8000-000000000001', lane: 'records',
      question_text: '何を先に確かめたいですか？', issued_on: '2026-11-28',
      answered_at: '2026-11-28T01:00:00Z', answer_text: '先に資料を確認したいです。' };
    const source = '20000000-0000-4000-8000-000000000002';
    const linked = { ...question, piece_source_input_id: source };
    const base = { can_use_theme: true, can_use_records: true, record_available_today: false,
      theme_available_today: false, theme_next_available_at: new Date(Date.now() - 1000).toISOString(),
      records: null, theme: null, history: [recovered ? question : linked] };
    const routes = [];
    const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
      tier: 'premium', premiumUiEnabled: false, piecePreviewEnabled: true, deepInsightState: base,
      screenParams: { notification: { lane: 'records', questionId: question.id } },
      noticeNavigation: { getParent: () => ({ navigate: (...args) => routes.push(args) }) },
    });
    const buttons = () => h.root.root.findAllByType('CocolonButton')
      .filter(node => node.props.children === 'この回答を含めてピースを作成');
    assert.equal(buttons().length, recovered ? 0 : 1);
    const previousOpen = buttons()[0]?.props.onPress;
    h.control.deepInsightState = { ...base, theme_available_today: true, history: [recovered ? linked : question] };
    await h.fireTimers();

    assert.equal(h.root.root.findAllByType('Text').filter(node => node.props.children === question.answer_text).length, 1);
    assert.equal(buttons().length, recovered ? 1 : 0);
    await act(async () => { if (recovered) buttons()[0].props.onPress(); else previousOpen(); });
    assert.equal(routes.length, recovered ? 1 : 0);
    if (recovered) {
      const { savedInput } = routes[0][1].params;
      assert.equal(routes[0][0], 'Piece');
      assert.equal(savedInput.savedInputId, source);
      assert.equal(savedInput.deepInsightQuestionId, question.id);
      assert.equal(savedInput.expectedUserId, 'A');
    }
    assert.deepEqual(h.calls.map(call => call.path), ['/deep-insight', '/deep-insight']);
    assert.deepEqual(h.mutations(), []);
  });
}

test('DeepInsight keeps themes first and scrolls to a current reflection when a notification opens it', async t => {
  const current = { id: 'current-record', lane: 'records', question_text: '本日のふりかえり',
    issued_on: '2026-11-22', answered_at: null };
  const scrolls = [];
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    premiumUiEnabled: false, tier: 'premium',
    deepInsightState: { can_use_theme: true, can_use_records: true, record_available_today: false,
      theme_available_today: true, records: current, theme: null, history: [] },
    screenParams: { notification: { lane: 'records', questionId: current.id } },
    createNodeMock: element => element.type === 'ScrollView' ? { scrollTo: value => scrolls.push(value) } : null,
  });
  assert.deepEqual(h.root.root.findByType('SafeAreaView').props.edges, ['left', 'right']);
  const headers = h.root.root.findAllByType('Text').filter(node => node.props.accessibilityRole === 'header');
  assert.deepEqual(headers.map(node => node.props.children), ['テーマから考える', '記録をふりかえる', '回答の履歴']);
  assert.equal(headers[0].parent.props.onLayout, undefined);
  await act(async () => {
    headers[1].parent.props.onLayout({ nativeEvent: { layout: { y: 310 } } });
    headers[1].parent.props.onLayout({ nativeEvent: { layout: { y: 355 } } });
  });
  assert.deepEqual(scrolls, [{ y: 310, animated: false }]);
  assert.deepEqual(h.mutations(), []);
});

test('an old reflection notification opens its own question and answer outside recent history', async t => {
  const deepInsightState = { can_use_theme: true, can_use_records: true, record_available_today: true,
    theme_available_today: true, records: null, theme: null, history: [] };
  const notifiedQuestion = { id: 'older-record', lane: 'records', question_text: '前の通知の問い',
    answer_text: 'その問いに保存した回答', issued_on: '2026-09-10', answered_at: '2026-09-11T00:00:00Z' };
  const questionPath = '/deep-insight/questions/older-record';
  const scrolls = [];
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    premiumUiEnabled: false, tier: 'premium',
    deepInsightState, notifiedQuestion,
    screenParams: { notification: { lane: 'records', questionId: notifiedQuestion.id } },
    failRead: (call) => call.path === questionPath,
    createNodeMock: element => element.type === 'ScrollView' ? { scrollTo: value => scrolls.push(value) } : null,
  });
  const text = () => JSON.stringify(h.root.toJSON());
  const card = heading => h.root.root.findAllByType('Text').find(node => node.props.children === heading).parent;
  assert.match(text(), /通知に対応する問いを読み込めませんでした/);
  act(() => card('記録をふりかえる').props.onLayout({ nativeEvent: { layout: { y: 310 } } }));
  h.control.failRead = null;
  const retry = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === 'もう一度確認する');
  await act(async () => { await retry.props.onPress(); });
  assert.match(text(), /前の通知の問い/);
  assert.match(text(), /その問いに保存した回答/);
  assert.doesNotMatch(text(), /通知に対応する問いを読み込めませんでした/);
  act(() => card('回答の履歴').props.onLayout({ nativeEvent: { layout: { y: 540 } } }));
  assert.deepEqual(scrolls, [{ y: 310, animated: false }, { y: 540, animated: false }]);
  assert.deepEqual(h.calls.filter(call => call.path === questionPath).map(call => call.owner), ['A', 'A']);
  assert.deepEqual(h.mutations(), []);
});

const deepInsightReturnData = (answer) => ({ can_use_theme: true, can_use_records: true,
  record_available_today: false, theme_available_today: true, records: null, theme: null,
  history: [{ id: 'saved-answer', lane: 'theme', question_text: '質問', answer_text: answer, answered_at: '2026-11-26' }] });

test('DeepInsight answers an older theme in its original history position', async t => {
  const first = deepInsightReturnData('最近の回答');
  const older = { id: 'old-theme', lane: 'theme', theme: '人間関係',
    question_text: '話を切り出す場所はどう選びますか？', issued_on: '2026-11-25', answered_at: null };
  const saved = { ...older, answer_text: '先に静かな場所を選びます。', answered_at: '2026-11-27T01:00:00Z' };
  const refreshedOwners = [];
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'plus', deepInsightState: { ...first, history: [...first.history, older] },
    writeResponse: path => path === '/deep-insight/answers' ? { question: saved } : null,
    screenProps: { onAnswerSaved: owner => refreshedOwners.push(owner) },
  });
  await act(async () => { h.find('TextInput').props.onChangeText(saved.answer_text); });
  const save = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '回答を保存する');
  await act(async () => { await save.props.onPress(); });

  const answers = h.root.root.findAllByType('Text').filter(node => node.props.selectable).map(node => node.props.children);
  assert.deepEqual(answers, [first.history[0].answer_text, saved.answer_text]);
  assert.deepEqual(refreshedOwners, ['A']);
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path]), [
    ['GET', '/deep-insight'], ['POST', '/deep-insight/answers'],
  ]);
});

test('DeepInsight refreshes the notification preference with the next theme slot', async t => {
  const starting = { ...deepInsightReturnData('本人の回答'), theme_available_today: false,
    theme_next_available_at: new Date(Date.now() - 1000).toISOString(), theme_notification_enabled: false };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', { tier: 'plus', deepInsightState: starting });
  const toggle = () => h.root.root.findByType('CocolonSwitch');
  assert.equal(toggle().props.value, false);
  h.control.deepInsightState = { ...starting, theme_available_today: true, theme_notification_enabled: true };
  await h.fireTimers();
  assert.match(JSON.stringify(h.root.toJSON()), /考えたいテーマを選んでください/);
  assert.equal(toggle().props.value, true);
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path]), [
    ['GET', '/deep-insight'], ['GET', '/deep-insight'],
  ]);
});

test('DeepInsight confirms a notification setting after a lost write response', async t => {
  const starting = { ...deepInsightReturnData('本人の回答'), theme_notification_enabled: false };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'plus', deepInsightState: starting, returnCache: { snapshot: null, foregroundRevision: 0 },
  });
  const toggle = () => h.root.root.findByType('CocolonSwitch');
  assert.equal(toggle().props.value, false);
  h.control.failWrite = true;
  h.control.deepInsightState = { ...starting, theme_notification_enabled: true };
  await act(async () => { await toggle().props.onValueChange(true); });
  assert.equal(toggle().props.value, true);
  assert.doesNotMatch(JSON.stringify(h.root.toJSON()), /通知設定を保存できませんでした/);
  await h.reopen();
  assert.equal(toggle().props.value, true);
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path]), [
    ['GET', '/deep-insight'], ['PATCH', '/deep-insight/theme-notification'], ['GET', '/deep-insight'],
  ]);
  assert(h.calls.every(call => call.owner === 'A'));
});

for (const enabled of [false, true]) test(`DeepInsight clears the notification save error when foreground confirms ${enabled}`, async t => {
  const starting = { ...deepInsightReturnData('本人の回答'), theme_available_today: false,
    theme_next_available_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(), theme_notification_enabled: !enabled };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', { tier: 'plus', deepInsightState: starting });
  const toggle = () => h.root.root.findByType('CocolonSwitch');
  const error = /通知設定を保存できませんでした/;
  const display = () => JSON.stringify(h.root.toJSON());
  h.control.failWrite = true;
  h.control.failRead = call => call.path === '/deep-insight';
  await act(async () => { await toggle().props.onValueChange(enabled); });
  assert.equal(toggle().props.value, !enabled);
  assert.match(display(), error);

  h.control.failRead = null;
  await h.backgroundCycle();
  assert.match(display(), error);
  h.control.deepInsightState = { ...starting, theme_notification_enabled: enabled };
  await h.backgroundCycle();
  assert.equal(toggle().props.value, enabled);
  assert.doesNotMatch(display(), error);
  assert.match(display(), /次の問いは/);

  h.control.deepInsightState = starting;
  await h.backgroundCycle();
  assert.equal(toggle().props.value, !enabled);
  assert.doesNotMatch(display(), error);
  assert.deepEqual(h.mutations().map(call => [call.options.method, call.path, JSON.parse(call.options.body)]), [
    ['PATCH', '/deep-insight/theme-notification', { enabled }],
  ]);
});

test('DeepInsight keeps a notification preference confirmed while the immediate confirmation was pending', async t => {
  const starting = { ...deepInsightReturnData('本人の回答'), theme_notification_enabled: false };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', { tier: 'plus', deepInsightState: starting });
  const toggle = () => h.root.root.findByType('CocolonSwitch');
  h.control.failWrite = true;
  h.control.holdRead = call => call.path === '/deep-insight';
  await act(async () => { void toggle().props.onValueChange(true); });
  const delayedConfirmation = h.calls.at(-1);
  assert.equal(delayedConfirmation.path, '/deep-insight');
  assert.equal(toggle().props.disabled, true);

  h.control.holdRead = null;
  h.control.deepInsightState = { ...starting, theme_notification_enabled: true };
  await h.backgroundCycle();
  assert.equal(toggle().props.value, true);
  await h.resolve(delayedConfirmation, starting);
  assert.equal(toggle().props.value, true);
  assert.equal(toggle().props.disabled, false);
  assert.doesNotMatch(JSON.stringify(h.root.toJSON()), /通知設定を保存できませんでした/);
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path]), [
    ['GET', '/deep-insight'], ['PATCH', '/deep-insight/theme-notification'], ['GET', '/deep-insight'], ['GET', '/deep-insight'],
  ]);
});

test('DeepInsight reads older answers for the same owner, retries a failed page, and keeps one copy of each answer', async t => {
  const cursor = 'first/=+?';
  const first = deepInsightReturnData('最近の本人の回答');
  const older = { ...first.history[0], id: 'old-answer', answer_text: '何年も前の本人の回答', answered_at: '2020-11-26' };
  const oldest = { ...older, id: 'oldest-answer', answer_text: '最も古い本人の回答', answered_at: '2019-11-26' };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    deepInsightState: { ...first, history_next_cursor: cursor },
    deepInsightHistory: { items: [first.history[0], older], next_cursor: 'next-page' },
    failRead: call => call.path === '/deep-insight/history',
  });
  const button = label => h.root.root.findAllByType('CocolonButton').find(node => node.props.children === label);
  const display = () => JSON.stringify(h.root.toJSON());
  assert.deepEqual(h.calls.map(call => call.path), ['/deep-insight']);
  await act(async () => { await button('さらに読み込む').props.onPress(); });
  assert.match(display(), /回答の履歴を読み込めませんでした/);
  assert.match(display(), /最近の本人の回答/);

  h.control.failRead = null;
  await act(async () => { await button('もう一度読み込む').props.onPress(); });
  assert.equal(h.calls.at(-1).owner, 'A');
  assert.equal(new URL(h.calls.at(-1).url).searchParams.get('cursor'), cursor);
  assert.equal(new URL(h.calls.at(-1).url).searchParams.get('limit'), '30');
  assert.match(display(), /何年も前の本人の回答/);
  assert.equal(h.root.root.findAllByType('Text').filter(node => node.props.children === '最近の本人の回答').length, 1);

  h.control.deepInsightHistory = { items: [oldest], next_cursor: null };
  await act(async () => { await button('さらに読み込む').props.onPress(); });
  assert.equal(new URL(h.calls.at(-1).url).searchParams.get('cursor'), 'next-page');
  assert.match(display(), /最も古い本人の回答/);
  assert.equal(button('さらに読み込む'), undefined);
});

test('DeepInsight refreshes the first history page without losing loaded older answers', async t => {
  const first = { ...deepInsightReturnData('最近の本人の回答'), theme_available_today: false,
    theme_next_available_at: new Date(Date.now() - 1000).toISOString(), history_next_cursor: 'first-page' };
  const boundary = { ...first.history[0], id: 'first-page-end', answer_text: '最初のページの末尾の回答' };
  first.history.push(boundary);
  const older = { ...first.history[0], id: 'old-answer', question_text: '以前に発行された問い',
    answer_text: '以前に保存した本人の回答', answered_at: '2020-11-26' };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'plus', deepInsightState: first,
    deepInsightHistory: { items: [older], next_cursor: null },
  });
  const more = () => h.root.root.findAllByType('CocolonButton').find(node => node.props.children === 'さらに読み込む');
  const display = () => JSON.stringify(h.root.toJSON());
  await act(async () => { await more().props.onPress(); });
  assert.match(display(), /以前に発行された問い/);
  assert.match(display(), /以前に保存した本人の回答/);
  assert.equal(more(), undefined);

  const latest = { ...first.history[0], id: 'fresh-answer', answer_text: '更新されたページの回答' };
  h.control.deepInsightState = { ...first, theme_available_today: true, history: [latest, boundary] };
  await h.fireTimers();
  assert.match(display(), /考えたいテーマを選んでください/);
  assert.match(display(), /更新されたページの回答/);
  assert.doesNotMatch(display(), /最近の本人の回答/);
  assert.match(display(), /以前に発行された問い/);
  assert.match(display(), /以前に保存した本人の回答/);
  assert.equal(more(), undefined);
  assert.deepEqual(h.calls.map(call => call.path), ['/deep-insight', '/deep-insight/history', '/deep-insight']);

  h.control.deepInsightState = { ...h.control.deepInsightState, history_next_cursor: 'changed-first-page' };
  await h.backgroundCycle();
  assert.doesNotMatch(display(), /以前に保存した本人の回答/);
  assert.ok(more());
  await act(async () => { await more().props.onPress(); });
  assert.equal(new URL(h.calls.at(-1).url).searchParams.get('cursor'), 'changed-first-page');
  assert.match(display(), /以前に保存した本人の回答/);
});

for (const { failedSave, event } of [
  { failedSave: false, event: 'foreground' },
  { failedSave: true, event: 'foreground' },
  { failedSave: false, event: 'focus' },
  { failedSave: false, event: 'reopen' },
]) test(`DeepInsight refreshes an older unanswered theme on ${event} after ${failedSave ? 'a lost save reply' : 'another device answers it'}`, async t => {
  const cursor = 'first-page';
  const cache = { snapshot: null, foregroundRevision: 0 };
  const confirmedOwners = [];
  const next = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const current = { ...deepInsightReturnData('最近の本人の回答'), theme_available_today: false,
    theme_next_available_at: next, history_next_cursor: cursor };
  const older = { ...current.history[0], id: 'old-question', question_text: '片付ける前に何を確かめますか？',
    issued_on: '2020-11-26', answer_text: null, answered_at: null };
  const saved = { ...older, answer_text: '使う人に先に聞いています。', answered_at: new Date().toISOString() };
  const draft = failedSave ? saved.answer_text : 'この端末で書き始めた別の下書き';
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'plus', returnCache: cache, deepInsightState: current, deepInsightHistory: { items: [older], next_cursor: null },
    screenProps: { onAnswerSaved: owner => confirmedOwners.push(owner) },
  });
  const button = label => h.root.root.findAllByType('CocolonButton').find(node => node.props.children === label);
  const more = () => button('さらに読み込む');
  const display = () => JSON.stringify(h.root.toJSON());
  await act(async () => { await more().props.onPress(); });
  assert.match(display(), /片付ける前に何を確かめますか/);
  await act(async () => { h.find('TextInput').props.onChangeText(draft); });
  assert.equal(more(), undefined);
  if (failedSave) {
    h.control.failWrite = true;
    h.control.failRead = call => call.path.endsWith('/old-question');
    await act(async () => { await button('回答を保存する').props.onPress(); });
    assert.match(display(), /回答を保存できませんでした/);
  }

  if (event === 'focus') await h.navigationEvent('blur');
  h.control.deepInsightHistory = { items: [saved], next_cursor: null };
  if (event === 'focus') await h.navigationEvent('focus');
  else if (event === 'reopen') await h.reopen();
  else {
    cache.foregroundRevision += 1; // InputStackNavigator advances the shared cache on foreground return.
    await h.backgroundCycle();
  }
  assert.equal(h.root.root.findAllByType('TextInput').length, 0);
  assert.match(display(), /最近の本人の回答/);
  assert.equal(cache.snapshot.data.theme_next_available_at, next);
  await act(async () => { await more().props.onPress(); });
  assert.equal(new URL(h.calls.at(-1).url).searchParams.get('cursor'), cursor);
  assert.equal(h.root.root.findAllByType('TextInput').length, 0);
  assert.equal(h.root.root.findAllByType('Text').filter(node => node.props.children === saved.answer_text).length, 1);
  const draftKey = `cocolon.deepInsightDraft.v1:A:${older.id}`;
  assert.equal(h.control.storage[draftKey], failedSave ? undefined : draft);
  if (!failedSave) assert.match(display(), /この端末で書き始めた別の下書き/);
  assert.equal(more(), undefined);
  assert.deepEqual(confirmedOwners, failedSave ? ['A'] : []);
  assert.deepEqual(h.mutations().map(call => call.path), failedSave ? ['/deep-insight/answers'] : []);
});

test('DeepInsight confirms a locally submitted older answer by ID when reopening', async t => {
  const returnCache = { snapshot: null, foregroundRevision: 0 };
  const confirmedOwners = [];
  const next = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const recent = { ...deepInsightReturnData('最近の本人の回答'), theme_available_today: false,
    theme_next_available_at: next, history_next_cursor: 'first-page' };
  const question = { ...recent.history[0], id: 'older-question', question_text: '片付ける前に何を確かめますか？',
    issued_on: '2026-10-26', answer_text: null, answered_at: null };
  const saved = { ...question, answer_text: '一緒に使う人に、次に必要なものを聞きます。', answered_at: new Date().toISOString() };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    returnCache, deepInsightState: recent, deepInsightHistory: { items: [question], next_cursor: null },
    screenProps: { onAnswerSaved: owner => confirmedOwners.push(owner) },
  });
  const button = label => h.root.root.findAllByType('CocolonButton').find(node => node.props.children === label);
  await act(async () => { await button('さらに読み込む').props.onPress(); });
  await act(async () => { h.find('TextInput').props.onChangeText(saved.answer_text); });
  h.control.failWrite = true;
  h.control.failRead = call => call.path.endsWith('/older-question');
  await act(async () => { await button('回答を保存する').props.onPress(); });
  assert.match(JSON.stringify(h.root.toJSON()), /回答を保存できませんでした/);
  assert.deepEqual(confirmedOwners, []);

  h.control.failRead = null;
  h.control.notifiedQuestion = saved;
  await h.reopen();
  assert.equal(h.root.root.findAllByType('TextInput').length, 0);
  assert.equal(h.root.root.findAllByType('Text').filter(node => node.props.children === saved.answer_text).length, 1);
  assert.equal(h.control.storage['cocolon.deepInsightDraft.v1:A:older-question'], undefined);
  assert.equal(returnCache.snapshot.data.theme_next_available_at, next);
  assert.equal(button('さらに読み込む'), undefined);
  assert.deepEqual(confirmedOwners, ['A']);
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path, call.owner]), [
    ['GET', '/deep-insight', 'A'], ['GET', '/deep-insight/history', 'A'], ['POST', '/deep-insight/answers', 'A'],
    ['GET', '/deep-insight/questions/older-question', 'A'], ['GET', '/deep-insight', 'A'],
    ['GET', '/deep-insight/questions/older-question', 'A'],
  ]);
});

test('DeepInsight discards a history page resolved after changing accounts', async t => {
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    deepInsightState: { ...deepInsightReturnData('最初の利用者の回答'), history_next_cursor: 'older-page' },
    holdRead: call => call.path === '/deep-insight/history',
  });
  const button = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === 'さらに読み込む');
  await act(async () => { void button.props.onPress(); await tick(); });
  const page = h.calls.at(-1);
  assert.equal(page.owner, 'A');
  const laterOwner = deepInsightReturnData('次の利用者の回答');
  h.control.deepInsightState = { ...laterOwner, history_next_cursor: 'older-page' };
  await h.switchTo('B');
  await h.resolve(page, { items: [{ ...laterOwner.history[0], id: 'private-a', answer_text: '最初の利用者の古い回答' }], next_cursor: null });
  const display = JSON.stringify(h.root.toJSON());
  assert.doesNotMatch(display, /最初の利用者/);
  assert.match(display, /次の利用者の回答/);
  assert.match(display, /さらに読み込む/);
});

test('Free or unresolved subscription never opens a direct DeepInsight screen or reads its data', async t => {
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'free', deepInsightState: deepInsightReturnData('本人の保存済みの回答'),
  });
  assert.equal(h.root.toJSON(), null);
  assert.deepEqual(h.calls, []);
  h.control.tier = 'plus';
  h.control.subscriptionLoading = true;
  await h.update();
  assert.equal(h.root.toJSON(), null);
  assert.deepEqual(h.calls, []);
  h.control.subscriptionLoading = false;
  await h.update();
  assert.match(JSON.stringify(h.root.toJSON()), /本人の保存済みの回答/);
  assert.deepEqual(h.calls.map(call => call.path), ['/deep-insight']);
});

test('canonical locked DeepInsight clears cached content and does not read a notified record', async t => {
  const returnCache = { snapshot: null, foregroundRevision: 0 };
  const notification = { lane: 'records', questionId: 'saved-record' };
  const saved = { id: 'saved-record', lane: 'records', question_text: '保存した記録の問い' };
  let dismissed = 0;
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'premium', premiumUiEnabled: false, returnCache, screenParams: { notification },
    noticeNavigation: { canGoBack: () => true, goBack: () => { dismissed++; } },
    deepInsightState: { ...deepInsightReturnData('以前表示した回答'), records: saved },
  });
  assert.match(JSON.stringify(h.root.toJSON()), /以前表示した回答/);
  h.control.deepInsightState = { can_use_theme: false, can_use_records: false, history: [] };
  await h.changeRecords('A');
  assert.equal(h.root.toJSON(), null);
  assert.equal(returnCache.snapshot.data, undefined);
  assert.equal(dismissed, 1);
  assert.deepEqual(h.calls.map(call => call.path), ['/deep-insight', '/deep-insight']);
});

test('DeepInsight reuses a successful read on ordinary focus and across stack reopen', async t => {
  const cache = { snapshot: null, foregroundRevision: 0 };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    returnCache: cache, deepInsightState: deepInsightReturnData('表示済みの本人回答'),
  });
  const reads = () => h.calls.filter(call => call.path === '/deep-insight');
  await h.navigationEvent('blur');
  await h.navigationEvent('focus');
  await h.reopen();
  assert.equal(reads().length, 1);
  assert.match(JSON.stringify(h.root.toJSON()), /表示済みの本人回答/);
  h.control.deepInsightState = deepInsightReturnData('復帰時に確認した回答');
  cache.foregroundRevision += 1;
  await h.reopen();
  assert.equal(reads().length, 2);
  assert.match(JSON.stringify(h.root.toJSON()), /復帰時に確認した回答/);
});

for (const event of ['focus', 'reopen']) test(`DeepInsight ${event} reads the current theme answer saved on another device`, async t => {
  const cache = { snapshot: null, foregroundRevision: 0 };
  const question = { id: 'pending-theme', lane: 'theme', theme: '日々の過ごし方',
    question_text: '本を選ぶ前に何を確かめますか？', answered_at: null };
  const next = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const starting = { ...deepInsightReturnData('以前の回答'), theme: question,
    theme_available_today: false, theme_next_available_at: next, theme_notification_enabled: true };
  const draft = '長さから選びます。';
  const saved = { ...question, answer_text: '読める時間を先に確かめます。', answered_at: new Date().toISOString() };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'plus', returnCache: cache, deepInsightState: starting,
  });
  await act(async () => { h.find('TextInput').props.onChangeText(draft); });
  assert.equal(cache.snapshot.data.theme.id, question.id);
  if (event === 'focus') await h.navigationEvent('blur');
  h.control.deepInsightState = { ...starting, theme: saved, history: [saved, ...starting.history] };
  if (event === 'focus') await h.navigationEvent('focus');
  else await h.reopen();

  assert.equal(h.root.root.findAllByType('TextInput').length, 0);
  assert.deepEqual(cache.snapshot.data.theme, saved);
  assert.deepEqual(cache.snapshot.data.history.filter(item => item.id === question.id), [saved]);
  assert.equal(cache.snapshot.data.theme_next_available_at, next);
  assert.equal(cache.snapshot.data.theme_notification_enabled, true);
  assert.match(JSON.stringify(h.root.toJSON()), /長さから選びます/);
  assert.equal(h.control.storage[`cocolon.deepInsightDraft.v1:A:${question.id}`], draft);
  await h.reopen();
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path, call.owner]), [
    ['GET', '/deep-insight', 'A'], ['GET', '/deep-insight', 'A'],
  ]);
});

test('a lost theme issue response without an active slot is recovered when DeepInsight reopens', async t => {
  const returnCache = { snapshot: null, foregroundRevision: 0 };
  const starting = deepInsightReturnData('以前の回答');
  starting.history[0].theme = 'これからのこと';
  const issued = { id: 'issued-theme', lane: 'theme', theme: 'これからのこと',
    question_text: 'どんな準備なら続けられそうですか？', answered_at: null };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    returnCache, deepInsightState: starting,
  });
  await act(async () => {
    h.root.root.findAllByType('CocolonPressable')
      .find(node => node.props.accessibilityLabel === 'これからのこと').props.onPress();
  });
  h.control.failWrite = true;
  const issue = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '問いを受け取る');
  await act(async () => { await issue.props.onPress(); });
  h.control.deepInsightState = { ...starting, theme: issued, theme_available_today: false };
  await h.reopen();
  assert.match(JSON.stringify(h.root.toJSON()), /どんな準備なら続けられそうですか/);
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path]), [
    ['GET', '/deep-insight'], ['POST', '/deep-insight/questions'], ['GET', '/deep-insight'], ['GET', '/deep-insight'],
  ]);
  await h.reopen();
  assert.equal(h.calls.length, 5);
  assert.deepEqual([h.calls.at(-1).options.method, h.calls.at(-1).path], ['GET', '/deep-insight']);
  assert.match(JSON.stringify(h.root.toJSON()), /どんな準備なら続けられそうですか/);
});

for (const concurrent of [false, true]) test(`DeepInsight recovers the ${concurrent ? 'concurrently answered' : 'committed'} theme and schedule after losing the issue response`, async t => {
  const starting = deepInsightReturnData('以前の回答');
  const selected = 'これからのこと';
  const issued = { id: 'issued-theme', lane: 'theme', theme: concurrent ? '日々の過ごし方' : selected,
    question_text: 'どんな準備なら続けられそうですか？',
    answered_at: concurrent ? '2026-11-30T01:00:00Z' : null,
    answer_text: concurrent ? '夜に手帳を出しておきます。' : null };
  const next = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'plus', deepInsightState: starting, returnCache: { snapshot: null, foregroundRevision: 0 },
  });
  await act(async () => {
    h.root.root.findAllByType('CocolonPressable')
      .find(node => node.props.accessibilityLabel === selected).props.onPress();
  });
  h.control.failWrite = true;
  h.control.deepInsightState = { ...starting, theme: issued, theme_available_today: false, theme_next_available_at: next };
  const issue = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '問いを受け取る');
  await act(async () => { await issue.props.onPress(); });
  const visible = JSON.stringify(h.root.toJSON());
  assert.match(visible, /どんな準備なら続けられそうですか/);
  if (concurrent) {
    assert.match(visible, /日々の過ごし方/);
    assert.equal(h.root.root.findAllByType('Text').filter(node => node.props.children === issued.answer_text).length, 1);
  }
  assert.match(visible, /次の問いは.*日本時間.*から受け取れます/);
  assert.doesNotMatch(visible, /テーマの問いを受け取れませんでした/);
  await h.reopen();
  const readsAndWrite = [
    ['GET', '/deep-insight'], ['POST', '/deep-insight/questions'], ['GET', '/deep-insight'],
  ];
  if (!concurrent) readsAndWrite.push(['GET', '/deep-insight']);
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path]), readsAndWrite);
  assert(h.calls.every(call => call.owner === 'A'));
});

test('DeepInsight immediately confirms a theme answer after losing the response without posting again', async t => {
  const returnCache = { snapshot: null, foregroundRevision: 0 };
  const confirmedOwners = [];
  const question = { id: 'pending-theme', lane: 'theme', theme: '日々の過ごし方',
    question_text: 'いつ落ち着けますか？', answered_at: null };
  const starting = { ...deepInsightReturnData('以前の回答'), theme: question, theme_available_today: false };
  const saved = { ...question, answer_text: '窓を開けたあとが落ち着きます。', answered_at: '2026-11-30T01:00:00Z' };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    returnCache, deepInsightState: starting, screenProps: { onAnswerSaved: owner => confirmedOwners.push(owner) },
  });
  await act(async () => { h.root.root.findByType('TextInput').props.onChangeText(saved.answer_text); });
  const draftKey = `cocolon.deepInsightDraft.v1:A:${question.id}`;
  assert.equal(h.control.storage[draftKey], saved.answer_text);
  h.control.failWrite = true;
  h.control.holdRead = call => call.path.endsWith('/pending-theme');
  h.control.deepInsightState = { ...starting, theme: saved, history: [saved, ...starting.history] };
  const save = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '回答を保存する');
  await act(async () => { void save.props.onPress(); });
  assert.equal(h.root.root.findByType('TextInput').props.editable, false);
  assert.deepEqual(confirmedOwners, []);
  await h.resolve(h.calls.at(-1), saved);
  assert.deepEqual(confirmedOwners, ['A']);
  assert.match(JSON.stringify(h.root.toJSON()), /窓を開けたあとが落ち着きます/);
  assert.equal(h.root.root.findAllByType('TextInput').length, 0);
  assert.equal(h.control.storage[draftKey], undefined);
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path]), [
    ['GET', '/deep-insight'], ['POST', '/deep-insight/answers'], ['GET', '/deep-insight/questions/pending-theme'],
  ]);
  assert(h.calls.every(call => call.owner === 'A'));
});

for (const exit of ['foreground', 'reopen', 'account change']) test(`DeepInsight scopes a saved answer confirmed after two failed replies on ${exit}`, async t => {
  const cache = { snapshot: null, foregroundRevision: 0 };
  const confirmedOwners = [];
  const question = { id: 'pending-theme', lane: 'theme', theme: '日々の過ごし方',
    question_text: 'いつ落ち着けますか？', answered_at: null };
  const next = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const starting = { ...deepInsightReturnData('以前の回答'), theme: question, theme_available_today: false,
    theme_next_available_at: next };
  const saved = { ...question, answer_text: '窓を開けたあとが落ち着きます。', answered_at: new Date().toISOString() };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    returnCache: cache, deepInsightState: starting, failWrite: true,
    failRead: call => call.path.endsWith('/pending-theme'),
    screenProps: { onAnswerSaved: owner => confirmedOwners.push(owner) },
  });
  await act(async () => { h.find('TextInput').props.onChangeText(saved.answer_text); });
  const save = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '回答を保存する');
  await act(async () => { await save.props.onPress(); });
  assert.match(JSON.stringify(h.root.toJSON()), /回答を保存できませんでした/);
  assert.deepEqual(confirmedOwners, []);
  const draftKey = `cocolon.deepInsightDraft.v1:A:${question.id}`;
  assert.equal(h.control.storage[draftKey], saved.answer_text);

  h.control.deepInsightState = { ...starting, theme: saved, history: [saved, ...starting.history] };
  if (exit === 'account change') {
    await h.switchTo('B');
    assert.deepEqual(confirmedOwners, []);
    assert.equal(h.control.storage[draftKey], saved.answer_text);
    assert.equal(h.calls.at(-1).owner, 'B');
    assert.deepEqual(h.mutations().map(call => call.owner), ['A']);
    return;
  }
  if (exit === 'reopen') await h.reopen();
  else await h.backgroundCycle();
  assert.equal(cache.snapshot.data.theme.id, question.id);
  assert.equal(cache.snapshot.data.theme_next_available_at, next);
  assert.deepEqual(cache.snapshot.data.history.filter(item => item.id === question.id), [saved]);
  assert.equal(h.control.storage[draftKey], undefined);
  assert.deepEqual(confirmedOwners, ['A']);
  await h.reopen();
  assert.deepEqual(confirmedOwners, ['A']);
  assert.deepEqual(h.mutations().map(call => call.path), ['/deep-insight/answers']);
});

test('DeepInsight only checks the map once when a foreground read confirms a pending save before its reply', async t => {
  const confirmedOwners = [];
  const question = { id: 'pending-theme', lane: 'theme', question_text: 'いつ落ち着けますか？', answered_at: null };
  const starting = { ...deepInsightReturnData('以前の回答'), theme: question, theme_available_today: false };
  const saved = { ...question, answer_text: '窓を開けたあとが落ち着きます。', answered_at: new Date().toISOString() };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    deepInsightState: starting, holdWrite: call => call.path === '/deep-insight/answers',
    screenProps: { onAnswerSaved: owner => confirmedOwners.push(owner) },
  });
  await act(async () => { h.find('TextInput').props.onChangeText(saved.answer_text); });
  const save = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '回答を保存する');
  await act(async () => { void save.props.onPress(); });
  const post = h.calls.at(-1);
  assert.equal(post.path, '/deep-insight/answers');
  h.control.deepInsightState = { ...starting, theme: saved, history: [saved, ...starting.history] };
  await h.backgroundCycle();
  assert.equal(h.root.root.findAllByType('TextInput').length, 0);
  assert.deepEqual(confirmedOwners, ['A']);
  await h.resolve(post, { question: saved });
  assert.deepEqual(confirmedOwners, ['A']);
});

for (const status of [200, 503]) test(`DeepInsight keeps the draft and does not notify the map for a different saved question after ${status}`, async t => {
  const pending = { id: 'pending-theme', lane: 'theme', theme: 'これからのこと',
    question_text: '何から始めますか？', answered_at: null };
  const saved = { ...pending, id: 'another-question', answer_text: '道具を用意します。', answered_at: '2026-11-30T01:00:00Z' };
  const confirmedOwners = [];
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    deepInsightState: { ...deepInsightReturnData('以前の回答'), theme: pending, theme_available_today: false },
    screenProps: { onAnswerSaved: owner => confirmedOwners.push(owner) },
    notifiedQuestion: saved,
    writeStatus: call => call.path === '/deep-insight/answers' ? status : undefined,
    writeResponse: path => path === '/deep-insight/answers' ? { question: saved } : null,
  });
  await act(async () => { h.find('TextInput').props.onChangeText(saved.answer_text); });
  const save = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '回答を保存する');
  await act(async () => { await save.props.onPress(); });
  assert.deepEqual(confirmedOwners, []);
  assert.equal(h.find('TextInput').props.value, saved.answer_text);
  assert.equal(h.control.storage[`cocolon.deepInsightDraft.v1:A:${pending.id}`], saved.answer_text);
  assert.equal(h.calls.filter(call => call.path === '/deep-insight/questions/pending-theme').length, status === 503 ? 1 : 0);
});

for (const [status, detail] of [[409, 'deep_insight_answer_conflict'], [503, 'deep_insight_storage_unavailable']]) test(
    `DeepInsight reads the answer already saved for the same question after ${status} and keeps different local text as a draft`, async t => {
  const question = { id: 'pending-theme', lane: 'theme', theme: '日々の過ごし方',
    question_text: 'いつ落ち着けますか？', answered_at: null };
  const starting = { ...deepInsightReturnData('以前の回答'), theme: question, theme_available_today: false };
  const saved = { ...question, answer_text: '窓を開けたあとが落ち着きます。', answered_at: '2026-11-30T01:00:00Z' };
  const draft = '外を一人で歩いたあとです。';
  const cache = { snapshot: null, foregroundRevision: 0 };
  const confirmedOwners = [];
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    returnCache: cache, deepInsightState: starting, notifiedQuestion: saved,
    screenProps: { onAnswerSaved: owner => confirmedOwners.push(owner) },
    writeStatus: call => call.path === '/deep-insight/answers' ? status : undefined,
    writeResponse: path => path === '/deep-insight/answers' ? { detail } : null,
  });
  await act(async () => { h.find('TextInput').props.onChangeText(draft); });
  const save = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '回答を保存する');
  await act(async () => { await save.props.onPress(); });
  const draftKey = `cocolon.deepInsightDraft.v1:A:${question.id}`;
  assert.equal(h.root.root.findAllByType('TextInput').length, 0);
  assert.deepEqual(confirmedOwners, ['A']);
  assert.deepEqual(cache.snapshot.data.history.filter(item => item.id === question.id), [saved]);
  assert.equal(cache.snapshot.data.theme.answer_text, saved.answer_text);
  assert.match(JSON.stringify(h.root.toJSON()), /回答は保存済みです/);
  assert.match(JSON.stringify(h.root.toJSON()), /この端末の未保存の下書き/);
  assert.equal(h.control.storage[draftKey], draft);
  await h.reopen();
  assert.match(JSON.stringify(h.root.toJSON()), /外を一人で歩いたあとです/);
  const discard = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '下書きを削除する');
  await act(async () => { discard.props.onPress(); });
  assert.doesNotMatch(JSON.stringify(h.root.toJSON()), /外を一人で歩いたあとです/);
  assert.equal(h.control.storage[draftKey], undefined);
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path]), [
    ['GET', '/deep-insight'], ['POST', '/deep-insight/answers'], ['GET', '/deep-insight/questions/pending-theme'],
  ]);
  assert(h.calls.every(call => call.owner === 'A'));
});

test('DeepInsight does not submit an invisible answer and preserves text with joiners', async t => {
  const question = { id: 'pending-theme', lane: 'theme', theme: '日々の過ごし方',
    question_text: 'どんなときに落ち着けますか？', answered_at: null };
  const saved = { ...question, answer_text: '\u200b絵を描いて落ち着きます👩\u200d🎨。', answered_at: new Date().toISOString() };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    deepInsightState: { ...deepInsightReturnData('以前の回答'), theme: question, theme_available_today: false },
    writeResponse: path => path === '/deep-insight/answers' ? { question: saved } : undefined,
  });
  const save = () => h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '回答を保存する');
  await act(async () => { h.find('TextInput').props.onChangeText(' \u200b\u200d\u2060 '); });
  assert.equal(save().props.disabled, true);
  await act(async () => { await save().props.onPress(); });
  assert.equal(h.mutations().length, 0);
  await act(async () => { h.find('TextInput').props.onChangeText(saved.answer_text); });
  assert.equal(save().props.disabled, false);
  await act(async () => { await save().props.onPress(); });
  const [submit] = h.mutations();
  assert.deepEqual(JSON.parse(submit.options.body), { question_id: question.id, answer_text: saved.answer_text });
  assert.equal(h.root.root.findAllByType('Text').filter(node => node.props.children === saved.answer_text).length, 1);
});

test('an unsaved DeepInsight answer reopens only for its owner and original question', async t => {
  const question = { id: 'pending-theme', lane: 'theme', theme: '日々の過ごし方',
    question_text: 'どんなときに落ち着けますか？', answered_at: null };
  const starting = { ...deepInsightReturnData('以前の回答'), theme: question, theme_available_today: false };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    deepInsightState: starting, notifiedQuestion: question,
  });
  const input = () => h.root.root.findByType('TextInput');
  const text = '  窓を開けたあと。\n\n静かなときです。  ';
  await act(async () => {
    input().props.onChangeText('窓を開けた');
    input().props.onChangeText(text);
  });
  h.control.failWrite = true;
  const save = () => h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '回答を保存する');
  await act(async () => { await save().props.onPress(); });
  assert.match(JSON.stringify(h.root.toJSON()), /回答を保存できませんでした/);
  assert.equal(h.mutations().filter(call => call.path === '/deep-insight/answers').length, 1);

  const reopened = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    deepInsightState: starting, storage: h.control.storage,
  });
  const reopenedInput = () => reopened.root.root.findByType('TextInput');
  assert.equal(reopenedInput().props.value, text);
  assert.deepEqual(reopened.mutations(), []);
  await reopened.switchTo('B');
  assert.equal(reopenedInput().props.value, '');
  reopened.control.deepInsightState = { ...starting, theme: { ...question, id: 'another-theme' } };
  await reopened.switchTo('A');
  assert.equal(reopenedInput().props.value, '');
  reopened.control.deepInsightState = starting;
  await reopened.reopen();
  assert.equal(reopenedInput().props.value, text);
  await act(async () => { reopenedInput().props.onChangeText(''); });
  await reopened.reopen();
  assert.equal(reopenedInput().props.value, '');
  assert.equal(reopened.control.storage['cocolon.deepInsightDraft.v1:A:pending-theme'], undefined);
});

test('a ready notification refreshes the open DeepInsight view and defers a hidden view until focus', async t => {
  const screenProps = { readyKey: null };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    screenProps, tier: 'premium', premiumUiEnabled: false, deepInsightState: deepInsightReturnData('保存済みの回答'),
    returnCache: { snapshot: null, foregroundRevision: 0 },
  });
  const question = { id: 'record-4', lane: 'records', question_text: '何を先に確かめたいですか？',
    issued_on: '2026-11-29', answered_at: null };
  const reads = () => h.calls.filter(call => call.path === '/deep-insight');
  const page = () => JSON.stringify(h.root.toJSON());
  assert.match(page(), /今は新しいふりかえりの問いがありません/);

  h.control.deepInsightState = { ...h.control.deepInsightState, records: question };
  screenProps.readyKey = 'deep_insight_record_ready:record-4';
  await h.update();
  assert.equal(reads().length, 2);
  assert.match(page(), /何を先に確かめたいですか/);

  await h.navigationEvent('blur');
  const later = { ...question, id: 'record-5', question_text: 'どんな条件なら続けやすいですか？' };
  h.control.deepInsightState = { ...h.control.deepInsightState, records: later };
  screenProps.readyKey = 'deep_insight_record_ready:record-5';
  await h.update();
  assert.equal(reads().length, 2);
  await h.navigationEvent('focus');
  assert.equal(reads().length, 3);
  assert.match(page(), /どんな条件なら続けやすいですか/);
  await h.reopen();
  assert.equal(reads().length, 3);
  assert.deepEqual(h.mutations(), []);
});

test('DeepInsight refreshes on a confirmed owner input update and fences plan, owner, and notification changes', async t => {
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    returnCache: { snapshot: null, foregroundRevision: 0 }, tier: 'premium', premiumUiEnabled: false,
    deepInsightState: deepInsightReturnData('有料状態の本人回答'),
  });
  const reads = () => h.calls.filter(call => call.path === '/deep-insight');
  const display = () => JSON.stringify(h.root.toJSON());
  await h.changeRecords('somebody-else');
  assert.equal(reads().length, 1);
  h.control.deepInsightState = deepInsightReturnData('新しい記録のあとに取得した回答');
  await h.changeRecords('A');
  assert.equal(reads().length, 2);
  assert.match(display(), /新しい記録のあとに取得した回答/);

  h.control.holdRead = call => call.path === '/deep-insight';
  await h.changeRecords('A');
  const stale = reads().at(-1);
  assert.equal(typeof stale.resolve, 'function');
  h.control.tier = 'free';
  await h.update();
  assert.equal(h.root.toJSON(), null);
  await h.resolve(stale, deepInsightReturnData('失効後に届いた回答'));
  assert.equal(h.root.toJSON(), null);
  assert.equal(reads().length, 3);

  h.control.tier = 'premium';
  h.control.screenParams = { notification: { lane: 'records', questionId: 'older' } };
  h.control.notifiedQuestion = { id: 'older', lane: 'records', question_text: '通知の固有質問', answered_at: null };
  await h.update();
  assert.doesNotMatch(display(), /参照権更新後の回答/);
  await h.resolve(reads().at(-1), deepInsightReturnData('参照権更新後の回答'));
  assert.match(display(), /通知の固有質問/);

  h.control.subscriptionOwnerId = 'A';
  await h.switchTo('B');
  assert.equal(h.root.toJSON(), null);
  assert.equal(reads().at(-1).owner, 'A');
  h.control.subscriptionOwnerId = 'B';
  await h.update();
  assert.equal(reads().at(-1).owner, 'B');
});

test('DeepInsight preserves a saved answer when a concurrent older fetch completes', async t => {
  const confirmedOwners = [];
  const pending = { id: 'pending', lane: 'theme', question_text: 'お題', answered_at: null };
  const saved = { ...pending, answer_text: '保存できた回答', answered_at: '2026-11-26' };
  const stale = { ...deepInsightReturnData('先に取得した回答'), theme: pending };
  const ready = { ...stale, theme: saved, history: [saved, ...stale.history] };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    deepInsightState: stale, writeResponse: path => path === '/deep-insight/answers' ? { question: saved } : null,
    screenProps: { onAnswerSaved: owner => confirmedOwners.push(owner) },
  });
  h.control.holdRead = call => call.path === '/deep-insight';
  await h.backgroundCycle();
  const oldRead = h.calls.filter(call => call.path === '/deep-insight').at(-1);
  assert.equal(typeof oldRead.resolve, 'function');
  await act(async () => { h.root.root.findByType('TextInput').props.onChangeText(saved.answer_text); });
  const save = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '回答を保存する');
  await act(async () => { await save.props.onPress(); });
  h.control.deepInsightState = ready;
  h.control.holdRead = null;
  await h.resolve(oldRead, stale);
  assert.deepEqual(confirmedOwners, ['A']);
  assert.match(JSON.stringify(h.root.toJSON()), /保存できた回答/);
  assert.equal(h.root.root.findAllByType('TextInput').length, 0);
  assert.equal(h.calls.filter(call => call.path === '/deep-insight').length, 3);
});

test('DeepInsight keeps a saved answer when the original theme issue response arrives late', async t => {
  const returnCache = { snapshot: null, foregroundRevision: 0 };
  const confirmedOwners = [];
  const starting = deepInsightReturnData('以前の回答');
  const question = { id: 'new-theme', lane: 'theme', theme: '日々の過ごし方',
    question_text: '落ち着くために最初に何をしますか？', issued_on: '2026-12-03', answered_at: null, answer_text: null };
  const saved = { ...question, answered_at: new Date().toISOString(), answer_text: '先に窓を開けて空気を入れ替えます。' };
  const next = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'plus', returnCache, deepInsightState: starting,
    holdWrite: call => call.path === '/deep-insight/questions',
    writeResponse: path => path === '/deep-insight/answers' ? { question: saved } : undefined,
    screenProps: { onAnswerSaved: owner => confirmedOwners.push(owner) },
  });
  const button = label => h.root.root.findAllByType('CocolonButton').find(node => node.props.children === label);
  await act(async () => {
    h.root.root.findAllByType('CocolonPressable')
      .find(node => node.props.accessibilityLabel === question.theme).props.onPress();
  });
  await act(async () => { void button('問いを受け取る').props.onPress(); });
  const issue = h.calls.at(-1);
  assert.equal(issue.path, '/deep-insight/questions');

  h.control.deepInsightState = { ...starting, theme: question, theme_available_today: false, theme_next_available_at: next };
  returnCache.foregroundRevision += 1; // InputStackNavigator advances this when the app comes to the foreground.
  await h.backgroundCycle();
  await act(async () => { h.find('TextInput').props.onChangeText(saved.answer_text); });
  await act(async () => { await button('回答を保存する').props.onPress(); });
  assert.equal(h.root.root.findAllByType('TextInput').length, 0);
  assert.deepEqual(confirmedOwners, ['A']);

  await h.resolve(issue, { status: 'issued', question, theme_next_available_at: next });
  assert.equal(h.root.root.findAllByType('TextInput').length, 0);
  assert.equal(h.root.root.findAllByType('Text').filter(node => node.props.children === saved.answer_text).length, 1);
  assert.deepEqual(returnCache.snapshot.data.theme, saved);
  assert.equal(returnCache.snapshot.data.theme_next_available_at, next);
  assert.equal(h.control.storage['cocolon.deepInsightDraft.v1:A:new-theme'], undefined);
  assert.deepEqual(confirmedOwners, ['A']);
  assert.deepEqual(h.mutations().map(call => [call.path, call.owner]), [
    ['/deep-insight/questions', 'A'], ['/deep-insight/answers', 'A'],
  ]);
});

test('DeepInsight first record auto-issue is preserved without repeating it on return', async t => {
  const question = { id: 'new-record', lane: 'records', question_text: '記録からの問い', answered_at: null };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    premiumUiEnabled: false, tier: 'premium',
    returnCache: { snapshot: null, foregroundRevision: 0 },
    deepInsightState: { ...deepInsightReturnData('以前の回答'), record_available_today: true },
    writeResponse: path => path === '/deep-insight/questions' ? { question, status: 'issued' } : null,
  });
  assert.match(JSON.stringify(h.root.toJSON()), /記録からの問い/);
  await h.navigationEvent('blur');
  await h.navigationEvent('focus');
  await h.reopen();
  assert.equal(h.calls.filter(call => call.path === '/deep-insight').length, 1);
  assert.equal(h.mutations().filter(call => call.path === '/deep-insight/questions').length, 1);
  assert.match(JSON.stringify(h.root.toJSON()), /記録からの問い/);
});

for (const previousNotification of [false, true]) test(`DeepInsight returns to the saved ${previousNotification ? 'older notified' : 'current'} record answer by ID`, async t => {
  const question = { id: 'covered-record', lane: 'records', question_text: 'どの行程を残したいですか？',
    issued_on: '2026-12-01', answered_at: null };
  const saved = { ...question, answered_at: '2026-12-02T07:00:00Z', answer_text: '見返しを折ったところです。' };
  const data = deepInsightReturnData('以前の回答');
  const cache = { snapshot: null, foregroundRevision: 0 };
  const confirmedOwners = [];
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'premium', premiumUiEnabled: false, returnCache: cache, notifiedQuestion: question,
    deepInsightState: { ...data, records: previousNotification ? null : question },
    screenParams: { notification: { lane: 'records', questionId: question.id } },
    screenProps: { onAnswerSaved: owner => confirmedOwners.push(owner) },
  });
  const draft = '糸の色を選びました。';
  await act(async () => { h.find('TextInput').props.onChangeText(draft); });
  await h.navigationEvent('blur');
  h.control.notifiedQuestion = saved;
  if (previousNotification) await h.reopen();
  else await h.navigationEvent('focus');
  assert.equal(h.root.root.findAllByType('TextInput').length, 0);
  assert.equal(h.root.root.findAllByType('Text').filter(node => node.props.children === saved.answer_text).length, 1);
  assert.equal(h.control.storage[`cocolon.deepInsightDraft.v1:A:${question.id}`], draft);
  assert.deepEqual(cache.snapshot.notifiedQuestion, saved);
  if (!previousNotification) assert.deepEqual(cache.snapshot.data.records, saved);
  await h.reopen();
  const idPath = '/deep-insight/questions/covered-record';
  assert.deepEqual(h.calls.map(call => [call.options.method, call.path, call.owner]),
    ['/deep-insight', ...(previousNotification ? [idPath] : []), idPath].map(path => ['GET', path, 'A']));
  assert.deepEqual(confirmedOwners, []);
});

test('DeepInsight checks only the two open record IDs when a different older notification is visible', async t => {
  const current = { id: 'today', lane: 'records', question_text: '今の問い', answered_at: null };
  const older = { ...current, id: 'notified', question_text: '以前の通知の問い' };
  const other = { ...current, id: 'history', question_text: '履歴の別の問い' };
  const cache = { snapshot: null, foregroundRevision: 0 };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'premium', premiumUiEnabled: false, returnCache: cache, notifiedQuestion: older,
    deepInsightState: { ...deepInsightReturnData('別の回答'), records: current, history: [other] },
    screenParams: { notification: { lane: 'records', questionId: older.id } },
  });
  await h.navigationEvent('blur');
  h.control.holdRead = call => call.path.startsWith('/deep-insight/questions/');
  await h.navigationEvent('focus');
  const held = h.calls.filter(call => call.resolve);
  assert.deepEqual(held.map(call => [call.path, call.owner]), [
    ['/deep-insight/questions/today', 'A'], ['/deep-insight/questions/notified', 'A'],
  ]);
  const saved = { ...current, answered_at: '2026-12-03', answer_text: '今の問いへの回答' };
  await h.resolve(held[0], saved);
  await h.resolve(held[1], { ...older, answered_at: '2026-12-02', answer_text: '以前の通知への回答' });
  const display = JSON.stringify(h.root.toJSON());
  assert.match(display, /今の問いへの回答/);
  assert.match(display, /以前の通知への回答/);
  assert.deepEqual(cache.snapshot.data.history, [saved, other]);
  assert.equal(h.calls.filter(call => call.path === '/deep-insight').length, 1);
  assert.deepEqual(h.mutations(), []);
});

for (const accountChange of [false, true]) test(`DeepInsight fences the record focus reply after ${accountChange ? 'an account switch' : 'a concurrent local save'}`, async t => {
  const question = { id: 'current-record', lane: 'records', question_text: '何を先に選びますか？', answered_at: null };
  const saved = { ...question, answered_at: '2026-12-02T07:00:00Z', answer_text: '先に紙を選びます。' };
  const cache = { snapshot: null, foregroundRevision: 0 };
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'premium', premiumUiEnabled: false, returnCache: cache,
    deepInsightState: { ...deepInsightReturnData('Aの回答'), records: question },
    writeResponse: path => path === '/deep-insight/answers' ? { question: saved } : null,
  });
  h.control.holdRead = call => call.path === '/deep-insight/questions/current-record';
  await h.navigationEvent('blur');
  await h.navigationEvent('focus');
  const pending = h.calls.at(-1);
  assert.equal(typeof pending.resolve, 'function');
  await h.navigationEvent('blur');
  await h.navigationEvent('focus');
  assert.equal(h.calls.at(-1), pending);
  if (accountChange) {
    h.control.deepInsightState = deepInsightReturnData('Bの回答');
    await h.switchTo('B');
  } else {
    await act(async () => { h.find('TextInput').props.onChangeText(saved.answer_text); });
    const save = h.root.root.findAllByType('CocolonButton').find(node => node.props.children === '回答を保存する');
    await act(async () => { await save.props.onPress(); });
  }
  await h.resolve(pending, { ...saved, answer_text: '遅れて届いた回答' });
  const display = JSON.stringify(h.root.toJSON());
  assert.doesNotMatch(display, /遅れて届いた回答/);
  assert.ok(display.includes(accountChange ? 'Bの回答' : saved.answer_text));
  assert.equal(cache.snapshot.data.records?.answer_text, accountChange ? undefined : saved.answer_text);
});

test('Plus DeepInsight leaves the theme path available and neither loads nor issues a record question', async t => {
  const record = { id: 'older-record', lane: 'records', question_text: '記録由来の非表示の問い',
    issued_on: '2026-11-28', answered_at: '2026-11-28T01:00:00Z', answer_text: '記録由来の非表示の回答' };
  const visibleThemeAnswer = 'テーマの回答は見返せます';
  const data = deepInsightReturnData(visibleThemeAnswer);
  const h = await harness(t, 'screens/DeepInsightScreen.js', 'following', {
    tier: 'plus', premiumUiEnabled: false,
    deepInsightState: { ...data, history: [...data.history, record], record_available_today: true },
    screenParams: { notification: { lane: 'records', questionId: 'missing-record' } },
  });
  let rendered = JSON.stringify(h.root.toJSON());
  assert.match(rendered, /考えたいテーマを選んでください/);
  assert(rendered.includes(visibleThemeAnswer));
  assert.doesNotMatch(rendered, /記録をふりかえる|記録由来の非表示|Premium/);
  assert.deepEqual(h.mutations(), []);
  assert(h.calls.every(call => !call.path.includes('/questions/')));

  await h.updateParams({});
  rendered = JSON.stringify(h.root.toJSON());
  assert.doesNotMatch(rendered, /記録をふりかえる|記録由来の非表示|Premium/);
  assert.deepEqual(h.mutations(), []);
});
