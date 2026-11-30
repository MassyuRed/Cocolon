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

test('deleted account cleanup removes its old question preference without affecting another owner', async () => {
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
  const cleanup = load('lib/accountLocalCleanup.js', {
    '@react-native-async-storage/async-storage': storageMock,
    './inputDraftStorage': { clearInputDraft: async owner => calls.push(['draft', owner]) },
  });
  for (const owner of ['A', 'B']) {
    values.set(`${cleanup.RESONANCE_HISTORY_SEEN_KEY}:${owner}`, 'synthetic-cursor');
    values.set(`${cleanup.ANALYSIS_KOKORO_SEEN_REVISIONS_KEY}:${owner}:week`, 'synthetic-graph');
  }
  await cleanup.clearDeletedAccountLocalState('A');
  assert.equal(values.has(key('A')), false);
  assert.equal(values.get(key('B')), 'false');
  for (const [key, suffix] of [[cleanup.RESONANCE_HISTORY_SEEN_KEY, ''], [cleanup.ANALYSIS_KOKORO_SEEN_REVISIONS_KEY, ':week']]) {
    assert.equal(values.has(`${key}:A${suffix}`), false);
    assert.equal(values.has(`${key}:B${suffix}`), true);
  }
  assert.deepEqual(calls.filter(c => c[1] === key('A')), [['remove', key('A')]]);
});

test('local cleanup failures do not block completed account deletion', async () => {
  let clearedOwner;
  const cleanup = load('lib/accountLocalCleanup.js', {
    '@react-native-async-storage/async-storage': { __esModule: true, default: {
      removeItem: async () => { throw Error('storage failure'); },
      getAllKeys: async () => { throw Error('storage failure'); },
    } },
    './inputDraftStorage': { clearInputDraft: async owner => { clearedOwner = owner; throw Error('storage failure'); } },
  });
  await cleanup.clearDeletedAccountLocalState(' A ');
  assert.equal(clearedOwner, 'A');
  clearedOwner = null; await cleanup.clearDeletedAccountLocalState('');
  assert.equal(clearedOwner, null);
});
