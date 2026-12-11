const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
const tick = async () => { for (let i = 0; i < 30; i += 1) await Promise.resolve(); };
const strip = source => source.replace(/^import\s[\s\S]*?;\r?\n/gm, '').replace(/^export\s+(?=(?:async\s+)?(?:function|const)\b)/gm, '');

const createSupabaseLogoutFetch = Function(strip(read('lib/supabaseLogoutFetch.js')) +
  '\nreturn createSupabaseLogoutFetch;')();
const AUTH_FIXTURE_URL = 'https://supabase.example.test';
const localLogoutUrl = AUTH_FIXTURE_URL + '/auth/v1/logout?scope=local';

for (const field of ['code', 'error_code']) {
  test(`an already absent device session (${field}) reaches the SDK's local sign-out cleanup`, async () => {
    const body = { [field]: 'session_not_found' };
    const response = new Response(JSON.stringify(body), { status: 403 });
    const requests = [];
    const authFetch = createSupabaseLogoutFetch(AUTH_FIXTURE_URL, async (...args) => {
      requests.push(args);
      return response;
    });
    const logout = await authFetch(localLogoutUrl, { method: 'POST' });
    assert.equal(logout.status, 204);
    assert.equal(await logout.text(), '');
    assert.deepEqual(requests, [[localLogoutUrl, { method: 'POST' }]]);
    assert.deepEqual(await response.json(), body);
  });
}

test('logout leaves unrelated failures, routes and origins untouched', async () => {
  const cases = [
    [localLogoutUrl, 'POST', 403, '{"code":"forbidden"}'],
    [localLogoutUrl, 'POST', 403, 'not JSON'],
    [localLogoutUrl, 'POST', 503, '{"code":"session_not_found"}'],
    [localLogoutUrl, 'GET', 403, '{"code":"session_not_found"}'],
    [AUTH_FIXTURE_URL + '/auth/v1/user', 'POST', 403, '{"code":"session_not_found"}'],
    [AUTH_FIXTURE_URL + '/auth/v1/logout?scope=global', 'POST', 403, '{"code":"session_not_found"}'],
    ['https://different.example.test/auth/v1/logout?scope=local', 'POST', 403, '{"code":"session_not_found"}'],
  ];
  for (const [url, method, status, body] of cases) {
    const response = new Response(body, { status });
    const authFetch = createSupabaseLogoutFetch(AUTH_FIXTURE_URL, async () => response);
    assert.equal(await authFetch(url, { method }), response);
    assert.equal(await response.text(), body);
  }
});

// Execute the actual profile adapter and apiClient owner check. Only the
// session, fetch and native hooks are substituted; no real account/IO is used.
function transport(owner = 'A') {
  const gets = [], writes = [];
  const profileNames = new Map();
  let current = owner;
  const session = id => id ? { user: { id, email: `${id}@example.test` }, access_token: 'synthetic-' + id } : null;
  const auth = { getSession: async () => ({ data: { session: session(current) } }) };
  const response = body => ({ ok: true, status: 200, text: async () => JSON.stringify(body) });
  const fetch = async (url, options) => {
    const owner = String(options.headers.Authorization || '').replace('Bearer synthetic-', '');
    if (options.method === 'GET') {
      const pending = deferred(); gets.push({ ...pending, owner, signal: options.signal });
      return pending.promise.then(profile => {
        profileNames.set(owner, profile.display_name);
        return response(profile);
      });
    }
    const body = JSON.parse(options.body);
    writes.push({ owner, body });
    if (body.push_token === null && api.holdClear) return api.holdClear.promise.then(response);
    return response({ ...body, user_id: owner, display_name: body.display_name ?? profileNames.get(owner) });
  };
  const bindings = { Platform: { OS: 'android' }, supabase: { auth }, readRuntimeApiBaseUrl: () => 'https://example.test',
    captureApiError() {}, fetch, AbortController,
    setTimeout: (fn, ms) => { const timer = setTimeout(fn, ms); timer.unref(); return timer; },
    clearTimeout, process: { env: {} } };
  const client = Function(...Object.keys(bindings), strip(read('lib/apiClient.js')) + '\nreturn {apiGet,apiPatch};')(...Object.values(bindings));
  const api = Function('apiGet', 'apiPatch', strip(read('lib/api/account/profileApi.js')) + '\nreturn {ensureAccountProfile,syncAccountProfilePushToken,clearAccountProfilePushToken};')(client.apiGet, client.apiPatch);
  return Object.assign(api, { gets, writes, auth, session, setOwner(id) { current = id; } });
}

function authProvider(owner = 'A', initialRead = null, {
  initialUrl = null, initialSceneURL, env = {}, initialAppState = 'active', authInitialization, autoRefreshStart,
} = {}) {
  const api = transport(owner), slots = [], effects = [];
  const authLinkCalls = [], localSignOuts = [], passwordRequests = [], passwordVerifications = [];
  const signupRequests = [], confirmationResends = [];
  const startupSessionChecks = [];
  const autoRefreshCalls = [], appStateListeners = new Set();
  let cursor = 0, dirty = false, authCallback, urlCallback, initial = true, value, nativeSignOuts = 0;
  const slot = create => { const i = cursor++; if (!(i in slots)) slots[i] = create(); return i; };
  const getSession = api.auth.getSession;
  const auth = { ...api.auth, getSession: () => {
    if (initial) { initial = false; if (initialRead) return initialRead.promise; }
    return getSession();
  }, getUser: async (...args) => {
    startupSessionChecks.push(args);
    const result = await api.startupSessionCheck;
    if (result?.error?.name === 'AuthSessionMissingError') {
      api.setOwner(null);
      authCallback('SIGNED_OUT', null);
    }
    return result;
  }, onAuthStateChange: fn => { authCallback = fn; return { data: { subscription: { unsubscribe() {} } } }; },
  initialize: async () => authInitialization?.promise,
  startAutoRefresh: async () => { autoRefreshCalls.push('start'); await autoRefreshStart?.promise; },
  stopAutoRefresh: async () => { autoRefreshCalls.push('stop'); },
  exchangeCodeForSession: async code => {
    authLinkCalls.push(['code', code]);
    return (await api.linkResult) ?? { error: null };
  },
  setSession: async tokens => { authLinkCalls.push(['session', tokens]); return { error: null }; },
  verifyOtp: async otp => { authLinkCalls.push(['otp', otp]); return { error: null }; },
  signUp: async request => { signupRequests.push(request); return { data: { user: null, session: null }, error: null }; },
  resend: async request => { confirmationResends.push(request); return { error: null }; },
  signOut: async options => {
    nativeSignOuts++;
    if (options?.scope !== 'local') return { error: null };
    localSignOuts.push(options);
    const closeLocalSession = () => { api.setOwner(null); authCallback('SIGNED_OUT', null); };
    if (api.localSignOutClearsFirst) closeLocalSession();
    const result = (await api.localSignOutResult) ?? { error: null };
    if (!result.error && !api.localSignOutClearsFirst) closeLocalSession();
    return result;
  } };
  const AppState = {
    currentState: initialAppState,
    addEventListener(event, listener) {
      assert.equal(event, 'change');
      appStateListeners.add(listener);
      return { remove: () => appStateListeners.delete(listener) };
    },
  };
  const bindings = {
    createContext: () => ({}), useContext: () => null,
    useRef: value => slots[slot(() => ({ current: value }))],
    useState: initial => { const i = slot(() => typeof initial === 'function' ? initial() : initial); return [slots[i], next => {
      const value = typeof next === 'function' ? next(slots[i]) : next;
      if (!Object.is(value, slots[i])) { slots[i] = value; dirty = true; }
    }]; },
    useMemo: fn => fn(), useEffect: (fn, deps) => {
      const i = slot(() => null), before = slots[i];
      if (!before || deps.some((value, index) => !Object.is(value, before.deps[index]))) {
        slots[i] = { deps, cleanup: before?.cleanup };
        effects.push(() => { before?.cleanup?.(); slots[i].cleanup = fn(); });
      }
    },
    supabase: { auth }, AppState, Platform: { OS: 'android' }, AbortController,
    Linking: { getInitialURL: async () => initialUrl, addEventListener: (_event, cb) => {
      urlCallback = cb;
      return { remove() {} };
    } },
    ensureAccountProfile: api.ensureAccountProfile, clearAccountProfilePushToken: api.clearAccountProfilePushToken,
    createPasswordVerificationClient: () => ({ auth: {
      signInWithPassword: async args => {
        passwordVerifications.push(args);
        return (await api.verificationResult) ?? { data: { user: { id: 'A' }, session: {} } };
      },
      signOut: async ({ scope }) => { assert.equal(scope, 'local'); api.verificationSignOut = true; },
    } }),
    requestOwnerPasswordChange: async (token, signal, attributes) => {
      passwordRequests.push({ token, signal, attributes });
      return (await api.passwordResult) ?? { id: 'A' };
    },
    console: { warn() {}, error() {} }, process: { env },
  };
  const source = strip(read('AuthContext.js')).replace(
    'return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;', 'return value;');
  assert.doesNotMatch(source, /<AuthContext\.Provider/);
  const Component = Function(...Object.keys(bindings), source + '\nreturn AuthProvider;')(...Object.values(bindings));
  const render = () => { cursor = 0; dirty = false; value = Component({ children: null, initialSceneURL }); while (effects.length) effects.shift()(); return value; };
  render();
  return { api, render, authLinkCalls, localSignOuts, passwordRequests, passwordVerifications, autoRefreshCalls, startupSessionChecks,
    signupRequests, confirmationResends,
    get value() { return value; }, get nativeSignOuts() { return nativeSignOuts; },
    setAppState(state) { AppState.currentState = state; for (const listener of appStateListeners) listener(state); },
    unmount() { for (const effect of slots) effect?.cleanup?.(); },
    openUrl(url) { urlCallback({ url }); },
    switchTo(id) { api.setOwner(id); authCallback(id ? 'SIGNED_IN' : 'SIGNED_OUT', api.session(id)); },
    async settle() { for (let i = 0; i < 8; i += 1) { await tick(); if (dirty) render(); } },
  };
}

test('401 session validation shares the locked SDK lookup and lets an absent session return to login', async () => {
  const p = authProvider();
  await p.settle();
  const pending = deferred();
  p.api.startupSessionCheck = pending.promise;
  const request = {
    expectedUserId: 'A', ownerGeneration: p.value.authOwnerGeneration, signal: new AbortController().signal,
  };

  const first = p.value.validateStartupSession(request);
  const second = p.value.validateStartupSession(request);
  assert.deepEqual(p.startupSessionChecks, [[]], 'no explicit JWT bypasses the SDK session lock');
  pending.resolve({ data: { user: null }, error: { name: 'AuthSessionMissingError' } });
  assert.deepEqual(await Promise.all([first, second]), [false, false]);
  await p.settle();
  assert.equal(p.value.session, null);
  assert.deepEqual(p.localSignOuts, []);
});

test('startup validation only accepts a current owner and leaves a temporary failure signed in', async () => {
  const p = authProvider();
  await p.settle();
  const request = {
    expectedUserId: 'A', ownerGeneration: p.value.authOwnerGeneration, signal: new AbortController().signal,
  };
  p.api.startupSessionCheck = { data: { user: null }, error: { name: 'AuthRetryableFetchError' } };
  assert.equal(await p.value.validateStartupSession(request), false);
  assert.equal(p.value.session.user.id, 'A');
  const pending = deferred();
  p.api.startupSessionCheck = pending.promise;
  const check = p.value.validateStartupSession(request);
  p.switchTo('B');
  await p.settle();
  assert.equal(await p.value.validateStartupSession(request), false);
  pending.resolve({ data: { user: { id: 'A' } }, error: null });
  assert.equal(await check, false);
  assert.equal(p.value.session.user.id, 'B');
  assert.equal(p.startupSessionChecks.length, 2);
});

test('a password recovery link waits for a stale session check before creating its session', async () => {
  const p = authProvider();
  await p.settle();
  const pending = deferred();
  p.api.startupSessionCheck = pending.promise;
  const request = {
    expectedUserId: 'A', ownerGeneration: p.value.authOwnerGeneration, signal: new AbortController().signal,
  };
  const check = p.value.validateStartupSession(request);
  p.openUrl('cocolon://reset-password#token_hash=fixture&type=recovery');
  await p.settle();
  assert.equal(p.value.checkingRecoveryLink, true);
  assert.deepEqual(p.authLinkCalls, []);
  pending.resolve({ data: { user: null }, error: { name: 'AuthSessionMissingError' } });
  assert.equal(await check, false);
  await p.settle();
  assert.deepEqual(p.authLinkCalls, [['otp', { type: 'recovery', token_hash: 'fixture' }]]);
  assert.equal(p.value.recoveryMode, true);
  assert.equal(p.value.checkingRecoveryLink, false);
});

test('native auth auto-refresh follows app state and keeps the same signed-in owner', async () => {
  const p = authProvider('A', null, { initialAppState: 'background' });
  await p.settle();
  assert.deepEqual(p.autoRefreshCalls, ['stop']);
  p.setAppState('active');
  p.setAppState('active');
  await p.settle();
  assert.deepEqual(p.autoRefreshCalls, ['stop', 'start']);
  p.setAppState('inactive');
  p.setAppState('background');
  await p.settle();
  assert.deepEqual(p.autoRefreshCalls, ['stop', 'start', 'stop']);
  p.setAppState('active');
  await p.settle();
  assert.equal(p.value.user.id, 'A');
  assert.equal(p.nativeSignOuts, 0);
  p.unmount();
  p.setAppState('background');
  p.setAppState('active');
  await tick();
  assert.deepEqual(p.autoRefreshCalls, ['stop', 'start', 'stop', 'start', 'stop']);
});

test('a late native auth start is stopped when the app switches away', async () => {
  const authInitialization = deferred(), autoRefreshStart = deferred();
  const p = authProvider(null, null, { authInitialization, autoRefreshStart });
  p.setAppState('inactive');
  authInitialization.resolve();
  await p.settle();
  assert.deepEqual(p.autoRefreshCalls, ['stop']);
  p.setAppState('active');
  await tick();
  p.setAppState('background');
  await tick();
  assert.deepEqual(p.autoRefreshCalls, ['stop', 'start']);
  autoRefreshStart.resolve();
  await p.settle();
  assert.deepEqual(p.autoRefreshCalls, ['stop', 'start', 'stop']);
  p.unmount();
});

test('password change verifies on an isolated session and pins requests to the active owner', async () => {
  const p = authProvider();
  await p.settle();
  const controller = new AbortController();
  const owner = { expectedUserId: 'A', signal: controller.signal };
  await p.value.changePassword({ ...owner, requestCode: true });
  await p.value.changePassword({ ...owner, currentPassword: ' old password ', newPassword: 'new password', nonce: '123456' });
  assert.deepEqual(p.passwordVerifications, [{ email: 'A@example.test', password: ' old password ' }]);
  assert.deepEqual(p.passwordRequests, [
    { token: 'synthetic-A', signal: controller.signal, attributes: undefined },
    { token: 'synthetic-A', signal: controller.signal, attributes: {
      password: 'new password', current_password: ' old password ', nonce: '123456',
    } },
  ]);
  assert.equal(p.nativeSignOuts, 0);
  assert.equal(p.api.verificationSignOut, true);
  assert.equal(p.value.user.id, 'A');
});

test('password change cannot continue after an invalid password or a change of owner', async () => {
  const p = authProvider();
  await p.settle();
  const args = { expectedUserId: 'A', signal: new AbortController().signal, currentPassword: 'invalid', newPassword: 'test-value' };
  p.api.verificationResult = { error: { code: 'invalid_credentials' } };
  await assert.rejects(p.value.changePassword(args), { code: 'invalid_credentials' });
  assert.deepEqual(p.passwordRequests, []);
  const pending = deferred();
  p.api.verificationResult = pending.promise;
  const stale = p.value.changePassword(args);
  await tick();
  p.switchTo('B');
  p.switchTo('A');
  pending.resolve({ data: { user: { id: 'A' }, session: {} } });
  await assert.rejects(stale, { code: 'account_changed' });
  assert.deepEqual(p.passwordRequests, []);
  assert.equal(p.nativeSignOuts, 0);
  assert.equal(p.api.verificationSignOut, true);
});

test('recovery link keeps navigation gated while exchanging and gives a safe expiry message', async () => {
  const p = authProvider(null);
  await p.settle();
  const pending = deferred();
  p.api.linkResult = pending.promise;
  p.openUrl('cocolon://reset-password?code=fixture');
  await p.settle();
  assert.equal(p.value.checkingRecoveryLink, true);
  p.openUrl('cocolon://reset-password?code=fixture');
  assert.deepEqual(p.authLinkCalls, [['code', 'fixture']]);
  pending.resolve({ error: new Error('provider details') });
  await p.settle();
  assert.equal(p.value.checkingRecoveryLink, false);
  assert.equal(p.value.recoveryMode, false);
  assert.match(p.value.authError, /新しいリンクを発行/);
  assert.doesNotMatch(p.value.authError, /provider details/);
});

test('public profile and unrelated URLs do not reach the auth client on cold or warm open', async () => {
  const p = authProvider('A', null, { initialUrl: 'https://emlis.app/u/test-profile?code=fixture' });
  await p.settle();
  p.openUrl('cocolon://u/test-profile?token_hash=fixture');
  p.openUrl('https://emlis.app/auth/reset/elsewhere?code=fixture');
  await p.settle();
  assert.deepEqual(p.authLinkCalls, []);
  assert.equal(p.value.user.id, 'A');
});

test('native signup and password reset keep their callback formats and recovery state', async () => {
  const p = authProvider(null, null, { initialUrl: 'cocolon://auth-callback?code=signup-fixture' });
  await p.settle();
  assert.deepEqual(p.authLinkCalls, [['code', 'signup-fixture']]);
  assert.equal(p.value.recoveryMode, false);

  p.openUrl('cocolon://reset-password?code=reset-fixture');
  await p.settle();
  assert.deepEqual(p.authLinkCalls.at(-1), ['code', 'reset-fixture']);
  assert.equal(p.value.recoveryMode, true);

  p.openUrl('https://emlis.app/auth/reset#token_hash=otp-fixture&type=recovery');
  await p.settle();
  assert.deepEqual(p.authLinkCalls.at(-1), ['otp', { token_hash: 'otp-fixture', type: 'recovery' }]);
});

test('native signup and resend send confirmation through the official HTTPS page by default', async () => {
  const p = authProvider(null);
  await p.settle();
  const email = 'signup@example.test';
  const redirect = 'https://emlis.app/auth/confirm';

  await p.value.signUp({ email, password: 'signup-fixture', displayName: 'Fixture' });
  await p.value.resendSignupConfirmationEmail({ email });

  assert.deepEqual(p.signupRequests.map(({ options }) => [options.emailRedirectTo, options.redirectTo]), [[redirect, redirect]]);
  assert.deepEqual(p.confirmationResends, [{ type: 'signup', email, options: { emailRedirectTo: redirect, redirectTo: redirect } }]);
});

test('recovery cancellation ends only the local session and stays in recovery if sign-out fails', async () => {
  const p = authProvider('A', null, { initialUrl: 'cocolon://reset-password?code=reset-fixture' });
  await p.settle();
  const first = deferred();
  p.api.localSignOutResult = first.promise;
  const cancellation = p.value.cancelRecoveryMode();
  assert.equal(await p.value.cancelRecoveryMode(), false);
  await p.settle();
  assert.equal(p.value.authLoading, true);
  assert.equal(p.value.recoveryMode, true);
  assert.deepEqual(p.localSignOuts, [{ scope: 'local' }]);

  first.resolve({ error: new Error('offline') });
  assert.equal(await cancellation, false);
  await p.settle();
  assert.equal(p.value.user.id, 'A');
  assert.equal(p.value.recoveryMode, true);
  assert.equal(p.value.authLoading, false);
  assert.match(p.value.authError, /通信状況/);

  p.api.localSignOutResult = null;
  assert.equal(await p.value.cancelRecoveryMode(), true);
  await p.settle();
  assert.equal(p.value.session, null);
  assert.equal(p.value.recoveryMode, false);
  assert.deepEqual(p.localSignOuts, [{ scope: 'local' }, { scope: 'local' }]);
});

test('a stale recovery cancellation cannot sign out a different or newly signed-in account', async () => {
  const p = authProvider('A', null, { initialUrl: 'cocolon://reset-password?code=reset-fixture' });
  await p.settle();
  const cancelPreviousRecovery = p.value.cancelRecoveryMode;
  p.switchTo('B');
  assert.equal(await cancelPreviousRecovery(), false);
  p.switchTo('A');
  assert.equal(await cancelPreviousRecovery(), false);
  assert.equal(p.nativeSignOuts, 0);
});

test('a local SIGNED_OUT still opens login when the SDK later reports a remote revocation error', async () => {
  const p = authProvider('A', null, { initialUrl: 'cocolon://reset-password?code=reset-fixture' });
  await p.settle();
  p.api.localSignOutClearsFirst = true;
  p.api.localSignOutResult = Promise.resolve({ error: new Error('remote server unavailable') });
  assert.equal(await p.value.cancelRecoveryMode(), true);
  await p.settle();
  assert.equal(p.value.session, null);
  assert.equal(p.value.recoveryMode, false);
  assert.equal(p.value.authError, '');
});

test('a scene connected after background startup keeps its first auth URL', async () => {
  const p = authProvider(null, null, {
    initialUrl: 'cocolon://auth-callback?code=old-bridge-fixture',
    initialSceneURL: 'cocolon://reset-password?code=new-scene-fixture',
  });
  await p.settle();
  assert.deepEqual(p.authLinkCalls, [['code', 'new-scene-fixture']]);
  assert.equal(p.value.recoveryMode, true);
});

test('a first scene link uses the usual shared profile route even if the bridge already exists', async () => {
  const routes = [], reads = [];
  const linking = Function('Linking', 'API_BASE_URL', 'apiFetch', 'buildPublicProfileByShareCodePath', 'requestOpenRoute',
    strip(read('navigation/linkingRuntime.js')) + '\nreturn appLinking;')(
    { getInitialURL: async () => 'cocolon://u/old-bridge-profile' }, 'https://example.test',
    async url => {
      reads.push(url);
      return { ok: true, json: async () => ({ user_id: 'new-scene-owner' }) };
    },
    code => `/profile/${code}`, route => routes.push(route),
  );
  assert.equal(await linking.getInitialURL('https://emlis.app/u/new-scene-profile'), null);
  assert.deepEqual(reads, ['https://example.test/profile/new-scene-profile']);
  assert.deepEqual(routes, [{ name: 'Piece', params: { screen: 'Account', params: { viewedUserId: 'new-scene-owner' } } }]);
});

test('configured exact redirect remains available for existing callback settings', async () => {
  const p = authProvider(null, null, { env: {
    SIGNUP_REDIRECT_URL: 'https://example.test/confirm',
    PASSWORD_RESET_REDIRECT_URL: 'https://example.test/reset',
  } });
  p.openUrl('https://example.test/confirm#access_token=access-fixture&refresh_token=refresh-fixture');
  await p.settle();
  assert.deepEqual(p.authLinkCalls, [['session', { access_token: 'access-fixture', refresh_token: 'refresh-fixture' }]]);
  assert.equal(p.value.recoveryMode, false);
  p.openUrl('https://example.test/reset?code=reset-fixture');
  await p.settle();
  assert.equal(p.value.recoveryMode, true);
});

test('same-owner profile initialization retains its GET/PATCH and payload', async () => {
  const api = transport('A');
  const work = api.ensureAccountProfile({ displayName: 'A-name', pushPlatform: 'android', expectedUserId: 'A' });
  await tick(); api.gets[0].resolve({ display_name: null }); await work;
  assert.deepEqual(api.writes, [{ owner: 'A', body: { display_name: 'A-name', push_platform: 'android' } }]);
});

for (const next of ['B', null]) test(`late A profile GET cannot PATCH after ${next || 'signout'}`, async () => {
  const api = transport('A');
  const work = api.ensureAccountProfile({ displayName: 'A-name', pushPlatform: 'android', expectedUserId: 'A' });
  await tick(); api.setOwner(next); api.gets[0].resolve({ display_name: null });
  await assert.rejects(work, { name: 'AccountChangedError' });
  assert.equal(api.writes.length, 0);
});

test('A to B to A invalidates the first profile request even when auth events are batched', async () => {
  const p = authProvider('A'); await p.settle(); const first = p.api.gets[0];
  p.switchTo('B'); p.switchTo('A'); await p.settle();
  assert.equal(first.signal.aborted, true);
  assert.equal(p.api.gets.length, 2);
  first.resolve({ display_name: null }); await p.settle();
  assert.equal(p.api.writes.length, 0);
  p.api.gets[1].resolve({ display_name: 'current-A' }); await p.settle();
  assert.deepEqual(p.api.writes, [{ owner: 'A', body: { push_platform: 'android' } }]);
  assert.equal(p.value.user.id, 'A');
});

test('signout aborts the in-flight profile initialization', async () => {
  const p = authProvider('A'); await p.settle(); const old = p.api.gets[0];
  p.switchTo(null); old.resolve({ display_name: null }); await p.settle();
  assert.equal(old.signal.aborted, true); assert.equal(p.api.writes.length, 0);
  assert.equal(p.value.session, null);
});

test('the canonical display name follows the current owner and same-owner rename', async () => {
  const p = authProvider('A'); await p.settle();
  const oldGeneration = p.value.authOwnerGeneration;
  p.api.gets[0].resolve({ display_name: 'A-name' }); await p.settle();
  assert.equal(p.value.accountDisplayName, 'A-name');
  p.value.rememberOwnDisplayName('A', oldGeneration, 'A-renamed'); await p.settle();
  assert.equal(p.value.accountDisplayName, 'A-renamed');

  p.switchTo('B'); await p.settle();
  assert.equal(p.value.accountDisplayName, '');
  p.switchTo('A'); await p.settle();
  p.value.rememberOwnDisplayName('A', oldGeneration, 'old name'); await p.settle();
  assert.equal(p.value.accountDisplayName, '');
  p.api.gets.at(-1).resolve({ display_name: 'A-current' }); await p.settle();
  assert.equal(p.value.accountDisplayName, 'A-current');
});

test('a slow profile initialization cannot overwrite a completed rename', async () => {
  const p = authProvider('A'); await p.settle();
  p.value.rememberOwnDisplayName('A', p.value.authOwnerGeneration, 'Renamed-A');
  p.api.gets[0].resolve({ display_name: 'Stale-A' }); await p.settle();
  assert.equal(p.value.accountDisplayName, 'Renamed-A');
});

for (const failed of [false, true]) test(`late initial session ${failed ? 'failure' : 'success'} cannot undo a newer auth event`, async () => {
  const initial = deferred(), p = authProvider('A', initial);
  p.switchTo('B'); await p.settle();
  if (failed) initial.reject(Error('old lookup failed'));
  else initial.resolve({ data: { session: p.api.session('A') } });
  await p.settle();
  assert.equal(p.value.user.id, 'B'); assert.equal(p.value.initializing, false);
  assert.equal(p.value.authError, '');
  assert.deepEqual(p.api.gets.map(get => get.owner), ['B']);
});

test('a delayed logout cannot sign the new owner out after clearing the old token', async () => {
  const p = authProvider('A'); await p.settle();
  p.api.gets[0].resolve({ display_name: 'A' }); await p.settle();
  p.api.holdClear = deferred(); const logout = p.value.signOut({ rethrow: true }); await tick();
  p.switchTo('B'); p.api.holdClear.resolve({}); await logout; await p.settle();
  assert.equal(p.nativeSignOuts, 0); assert.equal(p.value.user.id, 'B');
  assert.equal(p.api.writes.at(-1).owner, 'A');
});

test('A to B to A while token clearing waits cannot revive an old logout', async () => {
  const p=authProvider('A');await p.settle();p.api.gets[0].resolve({display_name:'A'});await p.settle();
  p.api.holdClear=deferred();const work=p.value.signOut({rethrow:true});await tick();
  p.switchTo('B');p.switchTo('A');p.api.holdClear.resolve({});await work;await p.settle();
  assert.equal(p.nativeSignOuts,0);assert.equal(p.value.user.id,'A');
  assert.equal(p.value.authOwnerGeneration,2);
});

for (const changed of [false, true]) test(`push-token lookup ${changed ? 'rejects a changed owner' : 'retains the same owner'}`, async () => {
  const api = transport('A'), token = deferred();
  const messaging = () => ({ getToken: () => token.promise });
  const bindings = { Platform: { OS: 'android', Version: 32 }, PermissionsAndroid: {}, messaging,
    syncAccountProfilePushToken: api.syncAccountProfilePushToken, setTimeout, console: { log() {} }, Date };
  const push = Function(...Object.keys(bindings), strip(read('lib/pushToken.js')) + '\nreturn {syncPushTokenOnce};')(...Object.values(bindings));
  const work = push.syncPushTokenOnce({ userId: 'A' }); await tick();
  if (changed) api.setOwner('B'); token.resolve('synthetic-device-token');
  if (changed) { await assert.rejects(work, { name: 'AccountChangedError' }); assert.equal(api.writes.length, 0); }
  else {
    assert.equal((await work).ok, true);
    assert.equal(api.writes[0].owner, 'A');
    assert.equal(api.writes[0].body.push_token, 'synthetic-device-token');
    assert.equal(api.writes[0].body.push_deep_insight_supported, true);
  }
});

test('compatibility marker is written with a real supported token only', async () => {
  const api = transport('A');
  await api.syncAccountProfilePushToken({ token: 'legacy-device', expectedUserId: 'A' });
  await api.syncAccountProfilePushToken({ token: ' ', deepInsightSupported: true, expectedUserId: 'A' });
  await api.clearAccountProfilePushToken({ expectedUserId: 'A' });
  assert.equal(api.writes[0].body.push_token, 'legacy-device');
  assert.equal(api.writes[1].body.push_token, null);
  assert.equal(api.writes[2].body.push_token, null);
  assert.ok(api.writes.every(({ body }) => !Object.hasOwn(body, 'push_deep_insight_supported')));
});

test('old-owner push-token clearing cannot PATCH the newly authenticated owner', async () => {
  const api = transport('B');
  await assert.rejects(api.clearAccountProfilePushToken({ expectedUserId: 'A' }), { name: 'AccountChangedError' });
  assert.equal(api.writes.length, 0);
});

test('a completed old-owner deletion cannot sign out the new owner', async () => {
  const p=authProvider('A'); await p.settle(); p.switchTo('B'); await p.settle();
  await p.value.signOut({skipPushTokenClear:true,rethrow:true,expectedUserId:'A'});
  assert.equal(p.nativeSignOuts,0); assert.equal(p.value.user.id,'B');
});

test('same-owner explicit logout clears the device session without logging out other devices', async () => {
  const p=authProvider('A'); await p.settle();
  await p.value.signOut({skipPushTokenClear:true,rethrow:true,expectedUserId:'A'});
  await p.settle();
  assert.equal(p.nativeSignOuts,1);
  assert.deepEqual(p.localSignOuts,[{ scope: 'local' }]);
  assert.equal(p.value.session,null);
});

test('a genuine device logout failure is visible to the caller and keeps the session active', async () => {
  const p=authProvider('A'); await p.settle();
  p.api.localSignOutResult=Promise.resolve({ error: new Error('logout failed') });
  await assert.rejects(p.value.signOut({skipPushTokenClear:true,rethrow:true,expectedUserId:'A'}), /logout failed/);
  await p.settle();
  assert.equal(p.value.user.id,'A');
  assert.equal(p.value.authLoading,false);
});
