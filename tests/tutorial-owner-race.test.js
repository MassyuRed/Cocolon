const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
const tick = async () => { for (let i = 0; i < 30; i += 1) await Promise.resolve(); };
const strip = source => source.replace(/^import\s[\s\S]*?;\r?\n/gm, '').replace(/^export\s+(?=(?:async\s+)?(?:function|const)\b)/gm, '');
const profile = overrides => ({
  tutorial_intro_seen: false, tutorial_completed: false, tutorial_skipped: false, ...overrides,
});

// Execute the actual profile adapter and apiClient owner check. Only the
// session, fetch and native hooks are substituted; no real account/IO is used.
function transport(owner = 'A') {
  const gets = [], writes = [];
  let current = owner;
  const session = id => id ? { user: { id }, access_token: 'synthetic-' + id } : null;
  const auth = { getSession: async () => ({ data: { session: session(current) } }) };
  const response = body => ({ ok: true, status: 200, text: async () => JSON.stringify(body) });
  const fetch = async (url, options) => {
    const owner = String(options.headers.Authorization || '').replace('Bearer synthetic-', '');
    if (options.method === 'GET') {
      const pending = deferred(); gets.push({ ...pending, owner, signal: options.signal });
      return pending.promise.then(response);
    }
    const body = JSON.parse(options.body);
    writes.push({ owner, body });
    const failure = api.writeFailures?.shift();
    if (failure) return { ok: false, status: failure, text: async () => '{}' };
    if (body.tutorial_intro_seen === true && api.holdIntro) return api.holdIntro.promise.then(response);
    if (body.push_token === null && api.holdClear) return api.holdClear.promise.then(response);
    return response(body);
  };
  const bindings = { Platform: { OS: 'android' }, supabase: { auth }, readRuntimeApiBaseUrl: () => 'https://example.test',
    captureApiError() {}, fetch, AbortController,
    setTimeout: (fn, ms) => { const timer = setTimeout(fn, ms); timer.unref(); return timer; },
    clearTimeout, process: { env: {} } };
  const client = Function(...Object.keys(bindings), strip(read('lib/apiClient.js')) + '\nreturn {apiGet,apiPatch};')(...Object.values(bindings));
  const api = Function('apiGet', 'apiPatch', strip(read('lib/api/account/profileApi.js')) + '\nreturn {getAccountProfileMe,patchAccountProfileMe};')(client.apiGet, client.apiPatch);
  return Object.assign(api, { gets, writes, auth, session, setOwner(id) { current = id; } });
}


function tutorialProvider(owner = 'A') {
  const api = transport(owner), slots = [], effects = [], local = new Map();
  const sessionChecks = [];
  let current = owner, generation = 0, cursor = 0, dirty = false, value, heldReads = null, heldWrites = null;
  const slot = create => { const i = cursor++; if (!(i in slots)) slots[i] = create(); return i; };
  const validateStartupSession = async request => {
    sessionChecks.push(request);
    return (await api.sessionCheck) ?? false;
  };
  const bindings = {
    createContext: () => ({}), useContext: () => null, useCallback: fn => fn(),
    useRef: value => slots[slot(() => ({ current: value }))],
    useState: initial => { const i = slot(() => typeof initial === 'function' ? initial() : initial); return [slots[i], next => {
      const value = typeof next === 'function' ? next(slots[i]) : next;
      if (!Object.is(value, slots[i])) { slots[i] = value; dirty = true; }
    }]; },
    useMemo: fn => fn(), useEffect: (fn, deps) => {
      const i = slot(() => null), before = slots[i];
      if (!before || deps.some((v, j) => !Object.is(v, before.deps[j]))) {
        slots[i] = { deps, cleanup: before?.cleanup };
        effects.push(() => { before?.cleanup?.(); slots[i].cleanup = fn(); });
      }
    },
    useAuth: () => ({ session: api.session(current), recoveryMode: false, authOwnerGeneration: generation, validateStartupSession }),
    AsyncStorage: { getItem: async key => { if (heldReads) await heldReads.promise; return local.get(key) || null; },
      setItem: async (key, value) => {
        if (heldWrites) await heldWrites.promise;
        local.set(key, value);
      },
      removeItem: async key => { local.delete(key); } },
    getAccountProfileMe: api.getAccountProfileMe, patchAccountProfileMe: api.patchAccountProfileMe,
    TUTORIAL_HAS_VALID_FIXTURES: true, TUTORIAL_PIECES: [], AbortController, Date,
    console: { warn() {} }, setTimeout: fn => queueMicrotask(fn),
  };
  // Hook identities are stable in React. Cache callbacks by dependency to keep
  // this small hook renderer faithful to owner-effect lifetimes.
  bindings.useCallback = (fn, deps) => {
    const i = slot(() => null), before = slots[i];
    if (!before || deps.some((v, j) => !Object.is(v, before.deps[j]))) slots[i] = { deps, fn };
    return slots[i].fn;
  };
  const source = strip(read('TutorialContext.js')).replace(/return\s*\(\s*<TutorialContext\.Provider[\s\S]*?<\/TutorialContext\.Provider>\s*\);/, 'return value;');
  assert.doesNotMatch(source, /<TutorialContext\.Provider/);
  const Component = Function(...Object.keys(bindings), source + '\nreturn TutorialProvider;')(...Object.values(bindings));
  const render = () => { cursor = 0; dirty = false; value = Component({ children: null }); while (effects.length) effects.shift()(); return value; };
  return { api, render, local, sessionChecks, get value() { return value; },
    switchTo(id) { if (current !== id) generation++; current = id; api.setOwner(id); },
    holdReads() { heldReads = deferred(); return heldReads; }, holdWrites() { heldWrites = deferred(); return heldWrites; },
    async settle() { for (let i = 0; i < 8; i++) { await tick(); if (dirty) render(); } },
  };
}

for (const next of ['B', null]) test(`tutorial late local A flags cannot read or write ${next || 'signed-out session'}`, async () => {
  const p = tutorialProvider('A'), held = p.holdReads();
  p.local.set('cocolon:tutorialCompleted:A', 'true'); p.render();
  p.switchTo(next); p.render(); held.resolve(); await p.settle();
  assert.deepEqual(p.api.gets.map(x => x.owner), next ? ['B'] : []);
  if (next) { p.api.gets[0].resolve(profile()); await p.settle(); }
  assert.equal(p.api.writes.length, 0); assert.equal(p.value.tutorialCompleted, false);
});

test('tutorial A to B to A invalidates an older profile read', async () => {
  const p = tutorialProvider('A'); p.local.set('cocolon:tutorialCompleted:A', 'true'); p.render(); await p.settle();
  const old = p.api.gets[0];
  p.switchTo('B'); p.switchTo('A'); p.render(); await p.settle();
  assert.equal(old.signal.aborted, true);
  old.resolve(profile({ tutorial_intro_seen: true })); await p.settle();
  assert.equal(p.api.writes.length, 0);
  p.api.gets[1].resolve(profile()); await p.settle();
  assert.deepEqual(p.api.writes.map(x => x.owner), ['A']); assert.equal(p.value.tutorialCompleted, true);
  assert.equal(p.value.tutorialIntroSeen, false);
});

test('tutorial flags cannot release the first-run gate for another owner or generation', async () => {
  const p = tutorialProvider('A');
  p.render(); await p.settle();
  p.api.gets[0].resolve(profile({ tutorial_completed: true, tutorial_intro_seen: true })); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, true);
  p.switchTo('B');
  assert.equal(p.render().tutorialFlagsLoaded, false);
  await p.settle();
  p.api.gets[1].resolve(profile({ tutorial_skipped: true })); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, true);
  assert.equal(p.value.tutorialIntroSeen, false);
  p.switchTo('A'); p.switchTo('B');
  assert.equal(p.render().tutorialFlagsLoaded, false);
});

test('tutorial read failure retries before offering an intro with unknown account state', async () => {
  const p = tutorialProvider('A');
  p.render(); await p.settle();
  p.api.gets[0].reject(Error('offline')); await p.settle();
  assert.deepEqual(p.sessionChecks, []);
  assert.equal(p.value.tutorialFlagsLoaded, false);
  assert.equal(p.value.tutorialFlagsError, true);
  p.value.retryTutorialFlags(); await p.settle();
  assert.equal(p.value.tutorialFlagsError, false);
  p.api.gets[1].resolve(profile({ tutorial_skipped: true })); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, true);
  assert.equal(p.value.tutorialSkipped, true);
});

test('tutorial GET 401 validates the expected owner and retries the profile once when valid', async () => {
  const p = tutorialProvider('A');
  p.api.sessionCheck = true;
  p.render(); await p.settle();
  const rejection = Object.assign(new Error('unauthorized'), { status: 401 });
  p.api.gets[0].reject(rejection); await p.settle();
  assert.equal(p.sessionChecks.length, 1);
  assert.equal(p.sessionChecks[0].expectedUserId, 'A');
  assert.equal(p.sessionChecks[0].ownerGeneration, 0);
  p.api.gets[1].reject(rejection); await p.settle();
  assert.equal(p.sessionChecks.length, 1);
  assert.equal(p.api.gets.length, 2);
  assert.equal(p.value.tutorialFlagsError, true);
  p.value.retryTutorialFlags(); await p.settle();
  p.api.gets[2].resolve(profile()); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, true);
});

test('an old tutorial GET 401 is ignored after signing in to a different account', async () => {
  const p = tutorialProvider('A');
  p.render(); await p.settle();
  const stale = p.api.gets[0];
  p.switchTo('B'); p.render(); await p.settle();
  stale.reject(Object.assign(new Error('unauthorized'), { status: 401 }));
  await p.settle();
  assert.deepEqual(p.sessionChecks, []);
  assert.deepEqual(p.api.gets.map(get => get.owner), ['A', 'B']);
});

test('tutorial acknowledges Start without making a completion and retries the owner-bound PATCH', async () => {
  const p = tutorialProvider('A');
  p.render(); await p.settle();
  p.api.gets[0].resolve(profile()); await p.settle();
  p.api.writeFailures = [503];
  assert.equal(await p.value.acknowledgeTutorialIntro(), true);
  await p.settle();
  assert.equal(p.value.tutorialCompleted, false);
  assert.equal(p.value.tutorialSkipped, false);
  assert.equal(p.value.tutorialIntroSeen, true);
  assert.deepEqual([...p.local], [['cocolon:tutorialIntroSeen:A', 'true']]);
  assert.deepEqual(p.api.writes, Array.from({ length: 2 }, () => ({ owner: 'A', body: { tutorial_intro_seen: true } })));
  assert.equal(await p.value.acknowledgeTutorialIntro(), true);
  await p.settle();
  assert.equal(p.api.writes.length, 2, 'closing after Start needs no second acknowledgement');
  await p.value.endTutorial(); await p.settle();
  assert.equal(p.api.writes[2].body.tutorial_completed, true);
  assert.equal(p.api.writes[2].body.tutorial_skipped, false);
  assert.ok(Number.isFinite(Date.parse(p.api.writes[2].body.tutorial_completed_at)));
});

test('tutorial keeps the intro eligible until the server confirms the choice', async () => {
  const p = tutorialProvider('A');
  p.render(); await p.settle();
  p.api.gets[0].resolve(profile()); await p.settle();
  p.api.writeFailures = [503, 503];
  assert.equal(await p.value.acknowledgeTutorialIntro(), false);
  await p.settle();
  assert.equal(p.value.tutorialIntroSeen, false);
  p.api.holdIntro = deferred();
  const missingReceipt = p.value.acknowledgeTutorialIntro();
  p.api.holdIntro.resolve({ tutorial_completed: false, tutorial_skipped: false });
  assert.equal(await missingReceipt, false);
  await p.settle();
  assert.equal(p.value.tutorialIntroSeen, false);
  delete p.api.holdIntro;
  assert.equal(await p.value.acknowledgeTutorialIntro(), true);
  await p.settle();
  assert.equal(p.value.tutorialIntroSeen, true);
});

test('legacy local and remote flags are independent of a server false intro marker', async () => {
  const p = tutorialProvider('A');
  p.local.set('cocolon:tutorialCompleted:A', 'true');
  p.local.set('cocolon:tutorialSkipped:A', 'true');
  p.render(); await p.settle();
  p.api.gets[0].resolve(profile({ tutorial_completed: true, tutorial_skipped: true })); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, true);
  assert.equal(p.value.tutorialIntroSeen, false);
  assert.equal(p.value.tutorialCompleted, true);
  await p.value.acknowledgeTutorialIntro(); await p.settle();
  await p.value.endTutorial(); await p.settle();
  assert.deepEqual(p.api.writes, [{ owner: 'A', body: { tutorial_intro_seen: true } }],
    'going through the new intro does not rewrite an existing completion timestamp');
});

test('a server true marker follows the account to a new device without setting legacy flags', async () => {
  const p = tutorialProvider('A');
  p.render(); await p.settle();
  p.api.gets[0].resolve(profile({ tutorial_intro_seen: true })); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, true);
  assert.equal(p.value.tutorialIntroSeen, true);
  assert.equal(p.value.tutorialCompleted, false);
  assert.equal(p.value.tutorialSkipped, false);
  assert.equal(await p.value.acknowledgeTutorialIntro(), true);
  assert.equal(p.api.writes.length, 0);
  assert.deepEqual([...p.local], [['cocolon:tutorialIntroSeen:A', 'true']]);
});

test('only a previously confirmed intro can unblock an offline launch for the same account', async () => {
  const p = tutorialProvider('A');
  p.local.set('cocolon:tutorialIntroSeen:A', 'true');
  p.local.set('cocolon:tutorialCompleted:A', 'true');
  p.render(); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, false, 'the server is consulted first');
  p.api.gets[0].reject(Error('offline')); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, true);
  assert.equal(p.value.tutorialIntroSeen, true);
  assert.equal(p.api.writes.length, 0, 'cached choices are never written back to the profile');
  p.switchTo('B'); p.render(); await p.settle();
  p.api.gets[1].reject(Error('offline')); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, false);
  assert.equal(p.value.tutorialFlagsError, true);
});

test('a server false marker wins over the local cache and clears its positive value', async () => {
  const p = tutorialProvider('A');
  p.local.set('cocolon:tutorialIntroSeen:A', 'true');
  p.render(); await p.settle();
  p.api.gets[0].resolve(profile()); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, true);
  assert.equal(p.value.tutorialIntroSeen, false);
  assert.equal(p.local.has('cocolon:tutorialIntroSeen:A'), false);
  assert.deepEqual(p.api.writes, []);
});

test('a successful profile response without a marker cannot use the offline cache', async () => {
  const p = tutorialProvider('A');
  p.local.set('cocolon:tutorialIntroSeen:A', 'true');
  p.render(); await p.settle();
  p.api.gets[0].resolve({ tutorial_completed: true }); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, false);
  assert.equal(p.value.tutorialFlagsError, true);
  assert.equal(p.api.writes.length, 0);
});

test('an authorization failure cannot use the confirmed offline cache', async () => {
  const p = tutorialProvider('A');
  p.local.set('cocolon:tutorialIntroSeen:A', 'true');
  p.render(); await p.settle();
  p.api.gets[0].reject(Object.assign(Error('Unauthorized'), { status: 401 })); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, false);
  assert.equal(p.value.tutorialFlagsError, true);
});

test('legacy local state cannot authorize startup when the new flag read failed or is missing', async () => {
  const p = tutorialProvider('A');
  p.local.set('cocolon:tutorialSkipped:A', 'true');
  p.render(); await p.settle();
  p.api.gets[0].reject(Error('offline')); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, false);
  assert.equal(p.value.tutorialFlagsError, true);
  p.value.retryTutorialFlags(); await p.settle();
  p.api.gets[1].resolve({ tutorial_completed: true, tutorial_skipped: true }); await p.settle();
  assert.equal(p.value.tutorialFlagsLoaded, false);
  assert.equal(p.value.tutorialFlagsError, true);
  assert.equal(p.api.writes.length, 0);
});

test('a delayed intro acknowledgement cannot release a different account', async () => {
  const p = tutorialProvider('A');
  p.render(); await p.settle();
  p.api.gets[0].resolve(profile()); await p.settle();
  p.api.holdIntro = deferred();
  const choice = p.value.acknowledgeTutorialIntro();
  await tick();
  p.switchTo('B'); p.render(); await p.settle();
  p.api.gets[1].resolve(profile()); await p.settle();
  p.api.holdIntro.resolve({ tutorial_intro_seen: true });
  assert.equal(await choice, false);
  await p.settle();
  assert.equal(p.value.tutorialIntroSeen, false);
  assert.deepEqual(p.api.writes, [{ owner: 'A', body: { tutorial_intro_seen: true } }]);
});

for (const action of ['endTutorial', 'skipTutorial']) {
  test(`${action} persists the tutorial flag without resetting existing screens`, async () => {
    const p = tutorialProvider('A'); p.render(); await p.settle();
    p.api.gets[0].resolve(profile()); await p.settle();
    await p.value[action](); await p.settle();
    assert.equal(p.api.writes.length, 1); assert.equal(p.api.writes[0].owner, 'A');
    const completed = action === 'endTutorial';
    if (completed) assert.equal(p.api.writes[0].body.tutorial_completed, true);
    else assert.deepEqual(p.api.writes[0].body, { tutorial_skipped: true });
    assert.equal(p.api.writes[0].body.tutorial_skipped, !completed);
    assert.equal(p.value.tutorialCompleted, completed); assert.equal(p.value.tutorialSkipped, !completed);
    assert.equal(p.value.tutorialResetToken, 0);
  });
  test(`${action} still resets shared screens after the legacy flow`, async () => {
    const p = tutorialProvider('A'); p.render(); await p.settle();
    p.api.gets[0].resolve(profile()); await p.settle();
    assert.equal(p.value.startTutorial(), true); await p.settle();
    assert.equal(p.value.isTutorialMode, true);
    await p.value[action](); await p.settle();
    assert.equal(p.value.isTutorialMode, false);
    assert.equal(p.value.tutorialResetToken, 1);
  });
  for (const next of ['B', null]) test(`${action} delayed A storage cannot patch ${next || 'signed-out session'}`, async () => {
    const p = tutorialProvider('A'); p.render(); await p.settle();
    p.api.gets[0].resolve(profile()); await p.settle();
    const held = p.holdWrites(), work = p.value[action](); await tick();
    p.switchTo(next); p.render(); held.resolve(); await work; await p.settle();
    if (next) { p.api.gets.at(-1).resolve(profile()); await p.settle(); }
    assert.equal(p.api.writes.length, 0); assert.equal(p.value.tutorialCompleted, false); assert.equal(p.value.tutorialSkipped, false);
  });
}
