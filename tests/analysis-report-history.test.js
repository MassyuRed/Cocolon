// Old notification links are still in circulation. Only pass the destination,
// never a saved text report, its identifier or any body from the notification.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const babel = require('@babel/core');

function load(file, dependencies = {}) {
  const { code } = babel.transformFileSync(path.resolve(__dirname, '..', file), {
    babelrc: false, configFile: false, plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
  });
  const exports = {};
  Function('exports', 'require', code)(exports, name => {
    assert.ok(Object.hasOwn(dependencies, name), 'Unexpected import ' + name);
    return dependencies[name];
  });
  return exports;
}

const wire = load('lib/compat/legacyWireContracts.js');
const { resolveNotificationTargetRoute } = load('navigation/notificationRouting.js', {
  '../lib/compat/legacyWireContracts': wire,
  './navigationRef': {},
});
const resolve = data => resolveNotificationTargetRoute({
  data: { report_id: 'obsolete', content_json: { summary: 'Old private text' }, ...data },
});

test('old report notification formats forward only a recognized period and a fresh request timestamp', () => {
  for (const source of [
    { type: 'report_distribution', open_mode: 'reportHistory' },
    { type: 'myweb_report' },
    { screen: 'MyWeb' },
    { screen: 'Analysis' },
  ]) {
    for (const period of ['daily', 'weekly', 'monthly']) {
      const before = Date.now();
      const route = resolve({ ...source, report_type: ' ' + period.toUpperCase() + ' ' });
      const at = route.params.openReportHistoryAt;
      assert.ok(at >= before && at <= Date.now());
      assert.deepEqual(route, {
        name: 'Analysis', params: { openReportHistory: true, openReportHistoryType: period, openReportHistoryAt: at },
      });
    }
  }
});

test('unknown periods and retired distribution settings open the graph home without reading saved reports', () => {
  for (const source of [
    { type: 'report_distribution', open_mode: 'reportHistory', report_type: 'yearly' },
    { type: 'report_distribution', open_mode: 'settings' },
    { type: 'myweb_report', report_type: '' },
    { type: 'report_distribution', open_mode: 'selfReportHistory', self_report_type: 'daily' },
  ]) {
    const route = resolve(source);
    assert.equal(typeof route.params.openDistributionHomeAt, 'number');
    assert.deepEqual(route, {
      name: 'Analysis', params: { openDistributionHome: true, openDistributionHomeAt: route.params.openDistributionHomeAt },
    });
  }
  assert.equal(resolve({ type: 'unknown', report_type: 'daily' }), null);
});

test('monthly map history and owner-bound latest map notifications keep distinct read paths', () => {
  const saved = resolve({ type: 'report_distribution', open_mode: 'selfReportHistory', self_report_type: 'monthly' });
  assert.equal(typeof saved.params.openSelfReportHistoryAt, 'number');
  assert.deepEqual(saved, {
    name: 'Analysis', params: { openSelfReportHistory: true, openSelfReportHistoryAt: saved.params.openSelfReportHistoryAt },
  });
  const latest = resolve({ type: 'watashi_map_updated', user_id: 'A', version_key: 'v1' });
  assert.equal(latest.expectedUserId, 'A');
  assert.equal(latest.params.openSelfReportLatest, true);
  assert.equal(resolve({ type: 'watashi_map_updated', version_key: 'v1' }), null);
  assert.equal(resolve({ type: 'watashi_map_updated', user_id: 'A' }), null);
  assert.equal(wire.buildSelfStructureReportHistoryPath({ reportType: 'monthly', limit: 10, offset: 0 }),
    '/self-structure/reports/history?report_type=monthly&limit=10&offset=0');
  assert.equal(wire.buildSelfStructureReportDetailPath('saved/map', '2026-10-01'),
    '/self-structure/reports/saved%2Fmap?month=2026-10-01');
});
