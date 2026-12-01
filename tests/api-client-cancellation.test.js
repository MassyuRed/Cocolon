const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function harness(getSession, options = {}) {
  const abortController = Object.prototype.hasOwnProperty.call(options, 'abortController')
    ? options.abortController : AbortController;
  const sent = [];
  const source = fs.readFileSync(path.join(__dirname, '../lib/apiClient.js'), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const module = { exports: {} };
  const requireStub = name => {
    if (name === 'react-native') return { Platform: { OS: 'ios' } };
    if (name === './supabase') return {
      supabase: { auth: { getSession } }, supabaseUrl: 'https://auth.invalid', supabaseAnonKey: 'test-anon-key',
    };
    if (name === './compat/legacyWireContracts') return { readRuntimeApiBaseUrl: () => 'https://api.invalid' };
    if (name === './monitoring') return { captureApiError() {} };
    throw new Error(`Unexpected import: ${name}`);
  };
  vm.runInNewContext(code, {
    module, exports: module.exports, require: requireStub, process: { env: {} },
    AbortController: abortController,
    setTimeout: options.setTimeout ?? setTimeout,
    clearTimeout: options.clearTimeout ?? clearTimeout,
    fetch: async (url, request) => {
      sent.push({ url, options: request });
      return options.fetch ? options.fetch(url, request)
        : { ok: true, status: 200, text: async () => '{"ok":true}' };
    },
  });
  return { api: module.exports, sent };
}

const sessionA = () => Promise.resolve({ data: { session: {
  user: { id: 'owner-A' }, access_token: 'synthetic-token-A',
} } });

test('cancelled owner scope never invokes fetch even when token resolution succeeds', async () => {
  const controller = new AbortController();
  controller.abort();
  const { api, sent } = harness(sessionA);
  await assert.rejects(api.apiPost('/account/profile', { display_name: 'A' }, {
    expectedUserId: 'owner-A', signal: controller.signal,
  }), error => error.name === 'AbortError');
  assert.equal(sent.length, 0);
});

test('scope cancelled during authentication cannot send after the same owner returns', async () => {
  let resolveSession;
  const pendingSession = new Promise(resolve => { resolveSession = resolve; });
  const controller = new AbortController();
  const { api, sent } = harness(() => pendingSession);
  const request = api.apiPost('/account/profile', { display_name: 'A' }, {
    expectedUserId: 'owner-A', signal: controller.signal,
  });
  controller.abort();
  resolveSession(await sessionA());
  await assert.rejects(request, error => error.name === 'AbortError');
  assert.equal(sent.length, 0);
});

test('cancellation remains effective without a platform AbortController', async () => {
  const { api, sent } = harness(sessionA, { abortController: undefined });
  await assert.rejects(api.apiGet('/notice', { signal: { aborted: true } }),
    error => error.name === 'AbortError');
  assert.equal(sent.length, 0);
});

test('cancelled unauthenticated request does not invoke fetch', async () => {
  const controller = new AbortController(); controller.abort();
  const { api, sent } = harness(() => { throw new Error('must not resolve auth'); });
  await assert.rejects(api.apiGet('/public', { auth: false, signal: controller.signal }),
    error => error.name === 'AbortError');
  assert.equal(sent.length, 0);
});

test('active owner request preserves authorization, body and parsed response', async () => {
  const { api, sent } = harness(sessionA);
  const result = await api.apiPost('/account/profile', { display_name: 'A' }, { expectedUserId: 'owner-A' });
  assert.equal(result.ok, true);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].url, 'https://api.invalid/account/profile');
  assert.equal(sent[0].options.headers.Authorization, 'Bearer synthetic-token-A');
  assert.equal(sent[0].options.body, '{"display_name":"A"}');
});

test('password-change transport keeps the fixed Auth routes, owner token and cancellation signal', async () => {
  const controller = new AbortController();
  const { api, sent } = harness(() => { throw new Error('already bound to the original session'); }, {
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ id: 'owner-A' }) }),
  });
  const attributes = { password: 'test-new-password', current_password: 'test-old-password', nonce: 'test-code' };
  const result = await api.requestOwnerPasswordChange('synthetic-original-token', controller.signal, attributes);
  await api.requestOwnerPasswordChange('synthetic-original-token', controller.signal);

  assert.equal(result.id, 'owner-A');
  assert.deepEqual(sent.map(({ url, options }) => [url, options.method]), [
    ['https://auth.invalid/auth/v1/user', 'PUT'], ['https://auth.invalid/auth/v1/reauthenticate', 'GET'],
  ]);
  assert.deepEqual(JSON.parse(sent[0].options.body), attributes);
  assert.equal(sent[1].options.body, undefined);
  for (const { options } of sent) {
    assert.equal(options.headers.Authorization, 'Bearer synthetic-original-token');
    assert.equal(options.headers.apikey, 'test-anon-key');
    assert.equal(options.headers['X-Supabase-Api-Version'], '2024-01-01');
    assert.equal(options.signal, controller.signal);
  }
});

test('password-change transport preserves an Auth reauthentication error code', async () => {
  const { api } = harness(sessionA, {
    fetch: async () => ({ ok: false, status: 400, json: async () => ({ code: 'reauthentication_needed' }) }),
  });
  await assert.rejects(api.requestOwnerPasswordChange('synthetic-original-token', new AbortController().signal, {}),
    error => error.code === 'reauthentication_needed');
});


test('a confirmed DeepInsight answer can arrive after two bounded storage calls', async () => {
  const timers = new Map();
  let finishResponse;
  let markFetchStarted;
  const fetchStarted = new Promise(resolve => { markFetchStarted = resolve; });
  const { api, sent } = harness(sessionA, {
    setTimeout(callback, delay) { timers.set(callback, delay); return callback; },
    clearTimeout(callback) { timers.delete(callback); },
    fetch: (_, request) => new Promise((resolve, reject) => {
      request.signal.addEventListener('abort', () => reject(new Error('fetch aborted')), { once: true });
      finishResponse = resolve;
      markFetchStarted();
    }),
  });
  const module = { exports: {} };
  const source = fs.readFileSync(path.join(__dirname, '../lib/api/home/deepInsightApi.js'), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  vm.runInNewContext(code, { module, exports: module.exports, require(name) {
    assert.equal(name, '../client');
    return api;
  } });
  const question = { id: 'saved-theme-question', answer_text: '目印があると安心します。', answered_at: '2026-12-01T03:00:00Z' };
  const pending = module.exports.saveDeepInsightAnswer(question.id, question.answer_text, { expectedUserId: 'owner-A' });
  await fetchStarted;
  for (const [callback, delay] of timers) {
    if (delay <= 16000) callback();
  }
  finishResponse({ ok: true, status: 200, text: async () => JSON.stringify({ question }) });
  assert.deepEqual({ ...(await pending).question }, question);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].url, 'https://api.invalid/deep-insight/answers');
  assert.equal(sent[0].options.headers.Authorization, 'Bearer synthetic-token-A');
  assert.deepEqual(JSON.parse(sent[0].options.body), { question_id: question.id, answer_text: question.answer_text });
});
