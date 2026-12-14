const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const deferred = () => { let resolve; const promise = new Promise(a => { resolve = a; }); return { promise, resolve }; };
const tick = async () => { for (let i = 0; i < 30; i++) await Promise.resolve(); };
const strip = source => source.replace(/^import\s[\s\S]*?;\r?\n/gm, '').replace(/^export\s+(?:default\s+)?(?=(?:async\s+)?(?:function|const)\b)/gm, '');

function harness(file, exportName, args = {}) {
  let owner = 'A', generation = 0, cursor = 0, dirty = false, value, sessionWait = null, writeWait = null;
  let now = 1_000;
  const slots = [], effects = [], gets = [], writes = [], alerts = [], signouts = [], destinations = [], users = new Map();
  const pushedDestinations = [];
  let keyboardDismissals = 0;
  const navigationListeners = new Map();
  const navigation = { navigate: (...args) => destinations.push(args), push: (...args) => pushedDestinations.push(args), addListener(name, listener) {
    navigationListeners.set(name, listener);
    return () => { navigationListeners.delete(name); };
  } };
  const currentUser = () => { if (!owner) return null; if (!users.has(owner)) users.set(owner, {id:owner}); return users.get(owner); };
  const slot = fn => { const i = cursor++; if (!(i in slots)) slots[i] = fn(); return i; };
  const response = (body, status = 200) => ({ ok: status < 300, status, text: async () => JSON.stringify(body), json: async () => body });
  const auth = { getSession: async () => {
    if (sessionWait) await sessionWait.promise;
    return { data: { session: owner ? { user: { id: owner }, access_token: 'synthetic-' + owner } : null } };
  } };
  const fetch = async (url, opts) => {
    if (opts.signal?.aborted) throw Object.assign(new Error('cancelled'), { name: 'AbortError' });
    const target = String(opts.headers.Authorization || '').replace('Bearer synthetic-', '');
    if (opts.method === 'GET') {
      const pending = deferred();
      gets.push({ resolve: (body, status) => pending.resolve(response(body, status)), url, owner: target, signal: opts.signal });
      return pending.promise;
    }
    const body = JSON.parse(opts.body); writes.push({ url, owner: target, body });
    if (writeWait) await writeWait.promise;
    return response(body);
  };
  const cb = { Platform: { OS: 'android' }, supabase: { auth }, readRuntimeApiBaseUrl: () => 'https://example.test', captureApiError() {},
    fetch, AbortController, setTimeout: (fn, ms) => { const t = setTimeout(fn, ms); t.unref(); return t; }, clearTimeout, process: { env: {} } };
  const client = Function(...Object.keys(cb), strip(read('lib/apiClient.js')) + '\nreturn {apiGet,apiPatch,apiPost,apiFetch};')(...Object.values(cb));
  const model = Function(strip(read('screens/account/accountModel.js')) + '\nreturn {normalizeDisplayName,DISPLAY_NAME_MAX_LENGTH,DISPLAY_NAME_TAKEN_MESSAGE,mapDisplayNameConflictMessage,readAccountStatusValue};')();
  const followChanges = Function(strip(read('screens/account/followChanges.js')) + '\nreturn {subscribeToFollowChanges,publishFollowChange};')();
  const buildAccountIdSearchPath = Function(strip(read('lib/compat/legacyWireContracts.js')) + '\nreturn buildAccountIdSearchPath;')();
  const bindings = { ...client, ...model, ...followChanges, buildAccountIdSearchPath, AbortController, Date: { now: () => now },
    AppState: { currentState: 'active' },
    Keyboard: { dismiss: () => { keyboardDismissals++; } },
    useAuth: () => ({ user: currentUser(), authOwnerGeneration: generation, screenReadCache: args.screenReadCache,
      authLoading: false, signOut: async opts => { signouts.push(opts); return args.signOut?.(); } }),
    useTheme: () => ({ colors: {}, themeName: 'default' }), useAnalysisMenuStyles: () => ({ ui: {} }),
    createLocalStyles: () => ({}), THEME_VARIANTS: {},
    useUnread: () => ({ setUnread() {} }), useTutorial: () => ({}), useAppRuntime: () => ({ isFeatureEnabled: () => true }),
    clearDeletedAccountLocalState: async () => {}, EMOTION_NOTIFICATION_GLOBAL_OWNER_ID: 'global',
    resolveEmotionNotificationEnabled: () => true,
    ACCOUNT_WIRE: { routes: { visibilityMe: '/account/visibility/me', status: '/account/status' } }, FOLLOW_WIRE: { routes: { create: '/follow/create', delete: '/follow/delete' } },
    buildFollowStatsPath: id => '/follow/stats/' + id,
    readShareCode: value => value?.share_code, readConnectCode: value => value?.connect_code,
    readShareCodePublic: (value, fallback) => value?.is_share_code_public ?? fallback,
    Alert: { alert: (...args) => alerts.push(args) }, Share: { share: async () => {} }, console: { warn() {}, error() {} },
    useRef: initial => slots[slot(() => ({ current: initial }))],
    useState: initial => { const i = slot(() => typeof initial === 'function' ? initial() : initial); return [slots[i], next => {
      const v = typeof next === 'function' ? next(slots[i]) : next;
      if (!Object.is(v, slots[i])) { slots[i] = v; dirty = true; }
    }]; }, useMemo: fn => fn(), useCallback: fn => fn, useEffect: (fn, deps) => {
      const i = slot(() => null), before = slots[i];
      if (!before || deps.some((v,j) => !Object.is(v,before.deps[j]))) { slots[i] = { deps }; effects.push(() => { before?.cleanup?.(); slots[i].cleanup = fn(); }); }
    },
  };
  bindings.useLayoutEffect = bindings.useEffect;
  bindings.useOwnerRequestScope = Function(...Object.keys(bindings), strip(read('hooks/useOwnerRequestScope.js')) + '\nreturn useOwnerRequestScope;')(...Object.values(bindings));
  let source = read(file);
  if (exportName.startsWith('Settings')) {
    source = source.slice(source.indexOf('export default function ' + exportName));
    source = source.slice(0, source.indexOf('  const Container = embedded ? View : AnalysisMenuScroll;')) +
      (exportName === 'SettingsAppSettingsScreen' ? 'return {updatePushEnabled,updateEmotionNotificationEnabled};\n}' : 'return {handleLogout,handleDeleteAccount,executeDeleteAccount};\n}');
  }
  const Component = Function(...Object.keys(bindings), strip(source) + '\nreturn ' + exportName + ';')(...Object.values(bindings));
  const render = () => { cursor = 0; dirty = false; value = Component({ user: currentUser(), targetUserId: owner, isSelf: true, navigation, ...args }); while (effects.length) effects.shift()(); return value; };
  render();
  return { gets, writes, alerts, signouts, destinations, pushedDestinations, render,
    get value() { return value; }, get keyboardDismissals() { return keyboardDismissals; },
    reopen() { slots.forEach(entry => entry?.cleanup?.()); slots.length = 0; render(); },
    emitNavigation(name) { navigationListeners.get(name)?.(); },
    advanceClock(ms) { now += ms; },
    publishFollowChange: followChanges.publishFollowChange,
    holdSession() { sessionWait = deferred(); return sessionWait; },
    holdWrite() { writeWait = deferred(); return writeWait; },
    switchTo(id) { if (owner !== id) generation++; owner = id; render(); },
    async settle() { for (let i = 0; i < 8; i++) { await tick(); if (dirty) render(); } },
    async resolveAllGets(body = {}) { for (const req of gets) req.resolve(body); await this.settle(); },
  };
}

test('confirming Settings logout uses the signed-in account and tells the user about failures', async () => {
  const p = harness('screens/SettingsOtherScreen.js', 'SettingsOtherScreen', {
    signOut: async () => { throw new Error('logout unavailable'); },
  });
  p.value.handleLogout();
  const [title, prompt, actions] = p.alerts[0];
  assert.equal(title, 'ログアウト');
  assert.equal(prompt, 'ログアウトしますか？');
  await actions.find(action => action.style === 'destructive').onPress();
  assert.deepEqual(p.signouts, [{ rethrow: true, expectedUserId: 'A' }]);
  assert.equal(p.alerts[1][0], 'ログアウトできませんでした');
});

for (const next of ['B', null]) test(`name availability response cannot write after A to ${next || 'logout'}`, async () => {
  const p = harness('screens/account/useAccountProfile.js','useAccountProfile'); await p.settle(); await p.resolveAllGets({ display_name: 'A-name' });
  p.value.openNameEdit(); p.render(); p.value.setNameDraft('edited-A'); p.render();
  const work = p.value.saveDisplayName(); await p.settle(); const old = p.gets.at(-1);
  p.switchTo(next); old.resolve({ available: true }); await work; await p.settle();
  assert.equal(p.writes.length, 0); assert.equal(p.value.nameEditOpen, false);
});

test('same-owner name edit uses the account profile as its canonical display name', async () => {
  const p = harness('screens/account/useAccountProfile.js','useAccountProfile'); await p.settle(); await p.resolveAllGets({ display_name: 'A-name' });
  p.value.openNameEdit(); p.render(); p.value.setNameDraft('edited-A'); p.render(); const work = p.value.saveDisplayName();
  await p.settle(); p.gets.at(-1).resolve({ available: true }); await work; await p.settle();
  assert.deepEqual(p.writes.map(x => ({owner:x.owner,body:x.body})), [{ owner:'A', body:{display_name:'edited-A'} }]);
  assert.equal(p.value.displayName,'edited-A');
});

test('reopening your account keeps settled profile data and a slow read cannot undo a new name', async () => {
  const cache = {};
  const p = harness('screens/account/useAccountProfile.js', 'useAccountProfile', { screenReadCache: cache });
  await p.settle();
  await p.resolveAllGets({ user_id: 'A', display_name: 'A-name', share_code: 'A-code' });
  p.reopen();
  await p.settle();
  assert.equal(p.value.loading, false);
  assert.equal(p.value.displayName, 'A-name');
  assert.equal(p.value.shareCode, 'A-code');
  const stale = p.gets.at(-1);
  p.value.openNameEdit(); p.render(); p.value.setNameDraft('A-edited'); p.render();
  const work = p.value.saveDisplayName();
  await p.settle(); p.gets.at(-1).resolve({ available: true }); await work; await p.settle();
  stale.resolve({ user_id: 'A', display_name: 'A-old' }); await p.settle();
  assert.equal(p.value.displayName, 'A-edited');
  p.reopen(); await p.settle();
  assert.equal(p.value.displayName, 'A-edited');
  p.switchTo('B'); await p.settle();
  assert.equal(p.value.displayName, '');
  assert.equal(p.value.shareCode, '');
  assert.equal(p.value.loading, true);
});

test('viewing someone else does not persist their profile after leaving', async () => {
  const cache = {};
  const p = harness('screens/account/useAccountProfile.js', 'useAccountProfile', {
    screenReadCache: cache, targetUserId: 'C', isSelf: false,
  });
  await p.settle();
  await p.resolveAllGets({ user_id: 'C', display_name: 'C-name' });
  assert.equal(p.value.displayName, 'C-name');
  p.reopen(); await p.settle();
  assert.equal(p.value.displayName, '');
  assert.equal(p.value.loading, true);
  assert.equal(cache.ownProfile, undefined);
});

test('ID search opens the returned account as a new screen without replacing the search', async () => {
  const p = harness('screens/account/useAccountIdSearch.js', 'useAccountIdSearch');
  p.value.onChangeIdSearchQuery('　ａｂｃ１２ｄｅｆ３４　');
  p.render();
  const search = p.value.searchUserById();
  await p.settle();
  assert.equal(p.gets[0].url, 'https://example.test/account/id-search?code=' + encodeURIComponent('ａｂｃ１２ｄｅｆ３４'));
  assert.equal(p.gets[0].owner, 'A');
  p.gets[0].resolve({ user_id: 'B', display_name: '検索結果' });
  await search;
  await p.settle();
  assert.equal(p.gets.length, 1);
  assert.deepEqual(p.value.idSearchResult, { userId: 'B', displayName: '検索結果' });
  p.value.navigateToAccount('another-account');
  assert.equal(p.pushedDestinations.length, 0);
  assert.equal(p.keyboardDismissals, 0);
  p.value.navigateToAccount(p.value.idSearchResult.userId);
  assert.deepEqual(p.destinations, []);
  assert.deepEqual(p.pushedDestinations, [['Account', { viewedUserId: 'B', userId: 'B', user_id: 'B' }]]);
  assert.equal(p.keyboardDismissals, 1);
  assert.deepEqual(p.value.idSearchResult, { userId: 'B', displayName: '検索結果' });
});

test('ID search distinguishes a missing account from a service failure', async () => {
  const p = harness('screens/account/useAccountIdSearch.js', 'useAccountIdSearch');
  p.value.onChangeIdSearchQuery('ABC12DEF34');
  p.render();
  for (const [status, message] of [
    [404, '該当するユーザーが見つかりませんでした。ユーザーIDを確認してください。'],
    [502, '検索できませんでした。時間をおいてもう一度お試しください。'],
  ]) {
    const search = p.value.searchUserById();
    await p.settle();
    p.gets.at(-1).resolve({ detail: 'synthetic' }, status);
    await search;
    await p.settle();
    assert.equal(p.value.idSearchError, message);
    assert.equal(p.value.idSearchLoading, false);
  }
});

test('ID search drops results after an account switch', async () => {
  const p = harness('screens/account/useAccountIdSearch.js', 'useAccountIdSearch');
  p.value.onChangeIdSearchQuery('ABC12DEF34');
  p.render();
  const search = p.value.searchUserById();
  await p.settle();
  const lookup = p.gets[0];
  assert.equal(lookup.owner, 'A');
  p.switchTo('B');
  assert.equal(lookup.signal.aborted, true);
  lookup.resolve({ user_id: 'C', display_name: '検索結果' });
  await search;
  await p.settle();
  assert.equal(p.value.idSearchResult, null);
  assert.equal(p.value.idSearchQuery, '');
});

test('editing an ID cancels the old request and lets the new search finish first', async () => {
  const p = harness('screens/account/useAccountIdSearch.js', 'useAccountIdSearch');
  p.value.onChangeIdSearchQuery('ABC12DEF34');
  p.render();
  const first = p.value.searchUserById();
  await p.settle();
  p.value.onChangeIdSearchQuery('ABC12DEF35');
  p.render();
  const second = p.value.searchUserById();
  await p.settle();
  assert.equal(p.gets[0].signal.aborted, true);
  p.gets[1].resolve({ user_id: 'B', display_name: '新しい結果' });
  await second;
  p.gets[0].resolve({ user_id: 'C', display_name: '古い結果' });
  await first;
  await p.settle();
  assert.deepEqual(p.value.idSearchResult, { userId: 'B', displayName: '新しい結果' });
  assert.equal(p.value.idSearchLoading, false);
});

for (const hook of ['useAccountVisibility','useAccountFollowState']) {
  for (const next of ['B',null]) test(`${hook} delayed auth cannot mutate ${next || 'logout'}`, async () => {
    const p = harness('screens/account/'+hook+'.js',hook, hook.endsWith('FollowState') ? {targetUserId:'C',connectCode:'C-code'} : {});
    await p.settle(); await p.resolveAllGets({});
    const held = p.holdSession();
    const work = hook.endsWith('Visibility') ? p.value.patchAccountVisibilityMe({is_private_account:true}) : p.value.onToggleFollow();
    await tick(); p.switchTo(next); held.resolve(); await work; await p.settle();
    assert.equal(p.writes.length,0);
  });
}

test('notification all-off cannot cascade from A into B after the first pending request', async () => {
  const p = harness('screens/SettingsAppSettingsScreen.js','SettingsAppSettingsScreen'); await p.settle(); await p.resolveAllGets({});
  const held = p.holdSession(), work = p.value.updatePushEnabled(false); await tick(); p.switchTo('B'); held.resolve(); await work; await p.settle();
  assert.equal(p.writes.length,0);
});

test('same-owner notification all-off keeps the active setting writes and omits retired report and question settings', async () => {
  const p = harness('screens/SettingsAppSettingsScreen.js','SettingsAppSettingsScreen'); await p.settle(); await p.resolveAllGets({});
  await p.value.updatePushEnabled(false); await p.settle();
  assert.deepEqual(p.writes.map(x => x.owner),['A','A']);
  assert.ok(p.writes.every(({ url }) => !url.includes('report-distribution') && !url.includes('today-question')));
});

test('notification all-off stops after its A profile response when B is active', async () => {
  const p = harness('screens/SettingsAppSettingsScreen.js','SettingsAppSettingsScreen'); await p.settle(); await p.resolveAllGets({});
  const held = p.holdWrite(), work = p.value.updatePushEnabled(false); await tick();
  assert.equal(p.writes.length,1); assert.equal(p.writes[0].owner,'A');
  p.switchTo('B'); held.resolve(); await work; await p.settle();
  assert.equal(p.writes.length,1);
});

test('visibility keeps active settings and ignores retired ranking flags on read and write', async () => {
  const p = harness('screens/account/useAccountVisibility.js','useAccountVisibility'); await p.settle();
  assert.equal('is_ranking_visible' in p.value.accountVisibility, false);
  await p.resolveAllGets({is_private_account:false,is_share_code_public:true,is_recommendation_enabled:true,is_ranking_visible:true});
  assert.equal('is_ranking_visible' in p.value.accountVisibility, false);
  await p.value.patchAccountVisibilityMe({is_ranking_visible:false}); await p.settle();
  assert.equal(p.writes.length, 0);
  await p.value.patchAccountVisibilityMe({is_private_account:true,is_recommendation_enabled:false,is_ranking_visible:true}); await p.settle();
  assert.equal('is_ranking_visible' in p.value.accountVisibility, false);
  assert.equal(p.value.accountVisibility.is_private_account,true);
  assert.equal(p.value.accountVisibility.is_recommendation_enabled,false);
  assert.equal(p.value.accountVisibility.is_share_code_public,true);
  assert.equal(p.writes[0].owner,'A');
  assert.deepEqual(p.writes[0].body,{is_private_account:true,is_recommendation_enabled:false});
});

test('follow approval is loaded per owner, writes only the approval setting, and ignores an older read', async () => {
  const p = harness('screens/account/useAccountVisibility.js', 'useAccountVisibility');
  assert.equal(p.value.followApprovalRequired, null);
  await p.settle();
  await p.resolveAllGets({requires_follow_approval:false, is_private_account:true});
  assert.equal(p.value.followApprovalRequired, false);
  const pendingRead = p.value.loadAccountVisibilityMe();
  await p.settle();
  const stale = p.gets.at(-1);
  assert.equal(p.gets.length, 2);
  await p.value.patchAccountVisibilityMe({requires_follow_approval:true});
  await p.settle();
  stale.resolve({requires_follow_approval:false, is_private_account:true});
  await pendingRead;
  await p.settle();
  assert.equal(p.value.followApprovalRequired, true);
  assert.equal(p.value.accountVisibility.is_private_account, true);
  assert.deepEqual(p.writes[0].body, {requires_follow_approval:true});
  p.switchTo('B');
  assert.equal(p.value.followApprovalRequired, null);
});

test('account return reuses only recent, confirmed own approval settings', async () => {
  const p = harness('screens/account/useAccountVisibility.js', 'useAccountVisibility');
  await p.settle();
  p.emitNavigation('focus');
  await p.settle();
  assert.equal(p.gets.length, 1, 'focus while the first GET is pending shares the result');
  await p.resolveAllGets({requires_follow_approval:false});

  p.advanceClock(1_000);
  p.emitNavigation('blur');
  p.emitNavigation('focus');
  await p.settle();
  assert.equal(p.gets.length, 1);
  assert.equal(p.value.visibilityLoading, false);
  assert.equal(p.value.followApprovalRequired, false);

  p.advanceClock(30_000);
  p.emitNavigation('focus');
  await p.settle();
  assert.equal(p.gets.length, 2);
  await p.resolveAllGets({requires_follow_approval:true});
  assert.equal(p.value.followApprovalRequired, true);

  p.switchTo('B');
  await p.settle();
  assert.equal(p.value.followApprovalRequired, null);
  assert.equal(p.gets.length, 3);
  assert.equal(p.gets[2].owner, 'B');
});

test('missing approval data can be retried immediately when the account refocuses', async () => {
  const p = harness('screens/account/useAccountVisibility.js', 'useAccountVisibility');
  await p.settle();
  await p.resolveAllGets({is_private_account:false});
  assert.equal(p.value.followApprovalRequired, null);
  p.emitNavigation('focus');
  await p.settle();
  assert.equal(p.gets.length, 2);
  await p.resolveAllGets({requires_follow_approval:true});
  assert.equal(p.value.followApprovalRequired, true);
});

test('follow approval is neither fetched nor changed when visiting another account', async () => {
  const p = harness('screens/account/useAccountVisibility.js', 'useAccountVisibility', {isSelf:false});
  await p.settle();
  await p.value.patchAccountVisibilityMe({requires_follow_approval:true});
  assert.equal(p.value.followApprovalRequired, null);
  assert.equal(p.gets.length, 0);
  assert.equal(p.writes.length, 0);
});

test('normal follow state keeps both counts and sends the selected connect code', async () => {
  const p = harness('screens/account/useAccountFollowState.js','useAccountFollowState',{targetUserId:'C',connectCode:'C-code'}); await p.settle();
  await p.resolveAllGets({following_count:2,follower_count:4,is_following:false});
  assert.equal(p.value.followingCount,2); assert.equal(p.value.followerCount,4);
  const work=p.value.onToggleFollow(); await p.settle();
  await p.resolveAllGets({following_count:3,follower_count:4,is_following:true}); await work; await p.settle();
  assert.equal(p.value.isFollowing,true); assert.equal(p.value.followingCount,3);
  assert.equal(p.writes[0].owner,'A'); assert.deepEqual(p.writes[0].body,{connect_code:'C-code'});
});

test('profile unfollow writes once after confirmation and keeps the relationship after cancellation', async () => {
  const p = harness('screens/account/useAccountFollowState.js', 'useAccountFollowState', { targetUserId: 'C' });
  await p.settle();
  await p.resolveAllGets({ follower_count: 4, is_following: true });
  await p.value.onToggleFollow();
  await p.value.onToggleFollow();
  assert.equal(p.alerts.length, 1);
  assert.equal(p.writes.length, 0);
  p.alerts[0][2].find(button => button.style === 'cancel').onPress();
  assert.equal(p.value.isFollowing, true);
  assert.equal(p.writes.length, 0);

  await p.value.onToggleFollow();
  const confirm = p.alerts[1][2].find(button => button.style === 'destructive').onPress;
  const work = confirm();
  await confirm();
  await p.settle();
  await p.resolveAllGets({ follower_count: 3, is_following: false });
  await work;
  assert.equal(p.value.isFollowing, false);
  assert.deepEqual(p.writes.map(({ owner, url, body }) => [owner, url, body]), [
    ['A', 'https://example.test/follow/delete', { owner_user_id: 'C' }],
  ]);
});

test('unfollow confirmation cannot outlive the authenticated account', async () => {
  const p = harness('screens/account/useAccountFollowState.js', 'useAccountFollowState', { targetUserId: 'C' });
  await p.settle();
  await p.resolveAllGets({ is_following: true });
  await p.value.onToggleFollow();
  const confirm = p.alerts[0][2].find(button => button.style === 'destructive').onPress;
  p.switchTo('B');
  await confirm();
  await p.settle();
  assert.equal(p.writes.length, 0);
});

test('account return preserves loaded status and counts until its session changes a follow relation', async () => {
  const p = harness('screens/account/useAccountFollowState.js','useAccountFollowState',{targetUserId:'C'});
  await p.settle();
  await p.resolveAllGets({following_count:2,follower_count:4});
  const initialReads = p.gets.length;
  assert.equal(initialReads, 2);
  p.emitNavigation('blur');
  p.emitNavigation('focus');
  p.publishFollowChange({ owner: 'A', generation: -1, target: 'C' });
  p.publishFollowChange({ owner: 'A', generation: 0, target: 'D' });
  p.publishFollowChange({ owner: 'B', generation: 0, target: 'C' });
  await p.settle();
  assert.equal(p.gets.length, initialReads);
  assert.equal(p.value.followingCount, 2);
  p.publishFollowChange({ owner: 'A', generation: 0, target: 'C' });
  await p.settle();
  assert.equal(p.gets.length, initialReads + 2);
  assert.equal(p.value.followCountLoading, false);
  assert.equal(p.value.statusLoading, false);
  await p.resolveAllGets({following_count:3, follower_count:4});
  assert.equal(p.value.followingCount, 3);
});

test('account deletion binds its API mutation and later signout to the confirmed owner', async () => {
  const p = harness('screens/SettingsOtherScreen.js','SettingsOtherScreen');
  await p.value.executeDeleteAccount(); await p.settle();
  assert.equal(p.writes[0].owner,'A'); assert.equal(p.writes[0].url,'https://example.test/account/delete');
  assert.equal(p.signouts[0].expectedUserId,'A');
});

test('delayed account deletion authentication cannot delete B', async () => {
  const p = harness('screens/SettingsOtherScreen.js','SettingsOtherScreen'); const held = p.holdSession(), work = p.value.executeDeleteAccount();
  await tick(); p.switchTo('B'); held.resolve(); await work; await p.settle();
  assert.equal(p.writes.length,0); assert.equal(p.signouts.length,0);
});
