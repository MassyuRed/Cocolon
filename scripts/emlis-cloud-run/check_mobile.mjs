// Offline transport test. Execute the staged JS with native modules and fetch stubbed.
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import assert from 'node:assert/strict';

const api = process.env.EMLIS_MOBILE_API_ORIGIN;
const stale = 'https://retired.invalid';
const read = p => readFileSync(p, 'utf8');
async function exercise(os) {
  const requests = [];
  const old = ['API_BASE_URL','PIECE_API_URL','ANALYSIS_API_URL','MYMODEL_API_URL','MASHOS_URL','COCOLON_MONITORING_ENDPOINT'];
  const context = vm.createContext({
    process: {env: Object.fromEntries(old.map(k => ['EXPO_PUBLIC_' + k, stale]))},
    setTimeout, clearTimeout, AbortController, URLSearchParams,
    async fetch(url, opts) {
      requests.push([url, opts.method, opts.headers['X-Platform'], opts.headers.Authorization]);
      const data = {api_contract_version:'piece.api.v2', items:[], next_cursor:null};
      return {status:200, ok:true, json:async () => data, text:async () => JSON.stringify(data)};
    },
  });
  const modules = new Map();
  const mocks = {
    'react-native': 'export const Platform={OS:"' + os + '"},NativeModules={};',
    'react-native-iap': 'export {};',
    'lib/supabase.js': 'export const supabase={auth:{async getSession(){return {data:{session:{access_token:"synthetic",user:{id:"A"}}}}}}};',
  };
  function load(name) {
    if (!modules.has(name)) modules.set(name, new vm.SourceTextModule(mocks[name] ?? read(name), {identifier:name,context}));
    return modules.get(name);
  }
  async function module(name) {
    const m = load(name);
    if (m.status === 'unlinked') await m.link((specifier,parent) =>
      load(specifier.startsWith('.') ? join(dirname(parent.identifier),specifier+'.js') : specifier));
    if (m.status !== 'evaluated') await m.evaluate();
    return m.namespace;
  }
  const client = await module('lib/apiClient.js');
  const wire = await module('lib/compat/legacyWireContracts.js');
  const iap = await module('lib/iap/iapService.js');
  for (const value of [client.API_BASE_URL,wire.readRuntimeApiBaseUrl(stale),iap.RUNTIME_API_BASE_URL]) assert.equal(value,api);
  const opts = {expectedUserId:'A'};
  const expected = [];
  async function check(method,path,call) {
    await call();
    await new Promise(done=>setImmediate(done));
    expected.push([api+path,method,os,'Bearer synthetic']);
    assert.deepEqual(requests,expected);
  }
  const piece = await module('lib/api/home/emotionPieceApi.js');
  const library = await module('features/piece/pieceApi.js');
  const analysis = await module('screens/AnalysisEnsureClient.js');
  const subs = await module('lib/subscriptionApi.js');
  const monitor = await module('lib/monitoring.js');
  await check('POST','/emotion/piece/preview',()=>piece.previewEmotionPiece({},opts));
  await check('GET','/emotion/piece/history?limit=20',()=>library.requestPieceOwner('history',{cursor:null},opts));
  await check('POST','/analysis/reports/ensure',()=>analysis.ensureAnalysisReports());
  await check('POST','/subscription/update',()=>subs.postSubscriptionUpdate({},opts));
  const settings = read('screens/SettingsAppSettingsScreen.js');
  assert.ok(settings.includes('from "../lib/apiClient"'));
  const path = settings.match(/apiGet\("(\/emotion-notifications\/settings)", request\)/)[1];
  await check('GET',path,()=>client.apiGet(path,opts));
  const persist = settings.match(/const persistEmotionNotificationEnabled = ([\s\S]*?\n  \});/)[1];
  const save = vm.runInContext('(apiPost, EMOTION_NOTIFICATION_GLOBAL_OWNER_ID) => (' + persist + ')',context)(
    client.apiPost,wire.EMOTION_NOTIFICATION_WIRE.globalOwnerCompatId);
  await check('POST',path+'/__global_emotion_notifications__',()=>save(false,opts));
  await check('POST','/ops/client-events',()=>monitor.captureClientEvent('synthetic'));
  for(const val of [stale+'/test',api+'.invalid/test',api+'@foreign.invalid/path','//foreign.invalid/path']) {
    await assert.rejects(client.apiFetch(val),/origin mismatch/);
  }
  await assert.rejects(client.apiFetch('/test',{baseUrl:stale}),/origin mismatch/);
  await assert.rejects(client.apiFetch('/test',{expectedUserId:'B'}),{name:'AccountChangedError'});
  assert.deepEqual(requests,expected);
}
try {
  for (const os of ['android','ios']) await exercise(os);
  console.log('Offline iOS and Android JS transport checks passed.');
} catch (e) {
  console.error('Offline mobile routing failed.', e.name, e.stack?.match(/check_mobile\.mjs:(\d+)/)?.[1]);
  process.exitCode=1;
}
