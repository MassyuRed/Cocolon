const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const ROOT = path.resolve(__dirname, '..');
function load(relative, mocks) {
  const filename = path.join(ROOT, relative);
  const code = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
    filename, configFile: false, babelrc: false,
    plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
  }).code;
  const module = { exports: {} };
  Function('require', 'module', 'exports', code)(name => {
    assert.ok(Object.hasOwn(mocks, name), `unexpected dependency ${name}`);
    return mocks[name];
  }, module, module.exports);
  return module.exports;
}

test('deleted account cleanup removes its question and subscriber theme preferences without affecting another owner', async () => {
  const values = new Map(), calls = [];
  const key = owner => `cocolon.emlisQuestionPreference.v1:${owner}`;
  values.set(key('A'), 'false');
  values.set(key('B'), 'false');
  const storage = {
    async removeItem(k) { values.delete(k); calls.push(['remove', k]); },
    async getAllKeys() { return [...values.keys()]; },
    async multiRemove(keys) { for (const k of keys) values.delete(k); },
  };
  const storageMock = { __esModule: true, default: storage };
  const deepInsightDrafts = load('lib/deepInsightDraftStorage.js', {
    '@react-native-async-storage/async-storage': storageMock,
  });
  const subscriptionThemes = load('theme/subscriptionThemes.js', {});
  const cleanup = load('lib/accountLocalCleanup.js', {
    '@react-native-async-storage/async-storage': storageMock,
    './deepInsightDraftStorage': deepInsightDrafts,
    '../screens/input/inputDraftModel': { clearInputDraft: async owner => calls.push(['draft', owner]) },
    '../theme/subscriptionThemes': subscriptionThemes,
  });
  for (const owner of ['A', 'B']) {
    values.set(subscriptionThemes.subscriptionThemeStorageKey(owner), 'purple_lilac');
    values.set(`${cleanup.RESONANCE_HISTORY_SEEN_KEY}:${owner}`, 'synthetic-cursor');
    values.set(`${cleanup.ANALYSIS_KOKORO_SEEN_REVISIONS_KEY}:${owner}:week`, 'synthetic-graph');
    values.set(`cocolon.deepInsightDraft.v1:${owner}:theme-question`, 'synthetic-answer');
  }
  values.set('cocolon.themeName', 'light');
  await cleanup.clearDeletedAccountLocalState('A');
  assert.equal(values.has(key('A')), false);
  assert.equal(values.get(key('B')), 'false');
  assert.equal(values.has(subscriptionThemes.subscriptionThemeStorageKey('A')), false);
  assert.equal(values.get(subscriptionThemes.subscriptionThemeStorageKey('B')), 'purple_lilac');
  assert.equal(values.get('cocolon.themeName'), 'light');
  for (const [key, suffix] of [[cleanup.RESONANCE_HISTORY_SEEN_KEY, ''], [cleanup.ANALYSIS_KOKORO_SEEN_REVISIONS_KEY, ':week']]) {
    assert.equal(values.has(`${key}:A${suffix}`), false);
    assert.equal(values.has(`${key}:B${suffix}`), true);
  }
  assert.equal(values.has('cocolon.deepInsightDraft.v1:A:theme-question'), false);
  assert.equal(values.get('cocolon.deepInsightDraft.v1:B:theme-question'), 'synthetic-answer');
  assert.deepEqual(calls.filter(c => c[1] === key('A')), [['remove', key('A')]]);
});

test('local cleanup failures do not block completed account deletion', async () => {
  let clearedOwner;
  const cleanup = load('lib/accountLocalCleanup.js', {
    '@react-native-async-storage/async-storage': { __esModule: true, default: {
      removeItem: async () => { throw Error('storage failure'); },
      getAllKeys: async () => { throw Error('storage failure'); },
    } },
    './deepInsightDraftStorage': { clearDeepInsightDrafts: async () => { throw Error('storage failure'); } },
    '../screens/input/inputDraftModel': { clearInputDraft: async owner => { clearedOwner = owner; throw Error('storage failure'); } },
    '../theme/subscriptionThemes': load('theme/subscriptionThemes.js', {}),
  });
  await cleanup.clearDeletedAccountLocalState(' A ');
  assert.equal(clearedOwner, 'A');
  clearedOwner = null; await cleanup.clearDeletedAccountLocalState('');
  assert.equal(clearedOwner, null);
});

test('DeepInsight account cleanup waits for an in-progress draft write before removing it', async () => {
  const values = new Map();
  let writing, allowWrite;
  const writeStarted = new Promise(resolve => { writing = resolve; });
  const release = new Promise(resolve => { allowWrite = resolve; });
  const storageMock = { __esModule: true, default: {
    async setItem(key, value) { writing(); await release; values.set(key, value); },
    async getAllKeys() { return [...values.keys()]; },
    async multiRemove(keys) { for (const key of keys) values.delete(key); },
  } };
  const drafts = load('lib/deepInsightDraftStorage.js', {
    '@react-native-async-storage/async-storage': storageMock,
  });
  const write = drafts.saveDeepInsightDraft('A', 'theme-question', 'synthetic-answer');
  await writeStarted;
  const deletion = drafts.clearDeepInsightDrafts('A');
  allowWrite();
  await Promise.all([write, deletion]);
  assert.equal(values.size, 0);
});
