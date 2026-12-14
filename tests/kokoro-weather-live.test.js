// Real live-weather hook, owner scope and RN tree; synthetic authenticated transport.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const Renderer = require('react-test-renderer');
const babel = require('@babel/core');
const fixtures = require('./fixtures/kokoro-weather-live-v1.json');
const ROOT = path.resolve(__dirname, '..');
const compiled = new Map();
const tick = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
const clone = value => JSON.parse(JSON.stringify(value));
const CHART_ID = 'live-kokoro';
const periodQuery = call => new URL(call.url, 'https://synthetic.invalid').searchParams;
const datedReads = (h, period) => h.calls.filter(call => periodQuery(call).get('period') === period && periodQuery(call).has('anchor'));
function anchoredToday(date) {
  const sourceDate = fixtures.today.start_date;
  const data = clone(fixtures.today);
  data.start_date = date;
  data.end_date = date;
  data.items[0].date = date;
  for (const property of ['observed_through', 'read_at', 'history_start']) {
    data[property] = data[property].replace(sourceDate, date);
  }
  for (const bucket of data.time_buckets) {
    for (const record of bucket.records) record.created_at = record.created_at.replace(sourceDate, date);
  }
  return data;
}

const EMOTION_KEYS = ['joy', 'sadness', 'anger', 'anxiety', 'calm'];
function monthReportPayload({ startDate = '2026-11-03', endDate = '2026-11-08', partial = true, extraRows = {} } = {}) {
  const data = clone(fixtures.month);
  const partialDay = partial && startDate === '2026-11-03';
  data.start_date = startDate;
  data.end_date = endDate;
  data.history_start = `${startDate}T${partialDay ? '12:30' : '00:00'}:00+09:00`;
  data.partial_history = partialDay;
  data.previous_anchor = null;
  data.next_anchor = null;
  data.available_start_date = partial ? '2026-11-03' : '2026-10-01';
  data.available_end_date = '2026-11-08';
  const emotions = [
    [{ key: 'joy', weight: 1, strength: 'weak' }, { key: 'anxiety', weight: 3, strength: 'strong' }],
    [{ key: 'joy', weight: 3, strength: 'strong' }],
    [{ key: 'joy', weight: 2, strength: 'medium' }],
  ];
  const rows = {
    '2026-11-03': [{ created_at: '2026-11-03T14:15:00+09:00', emotions: emotions[0], memo: '本人だけの試験メモ <script>' }],
    '2026-11-08': [
      { created_at: '2026-11-08T08:02:00Z', emotions: emotions[1] },
      { created_at: '2026-11-08T06:01:00Z', emotions: emotions[2] },
    ],
    ...extraRows,
  };
  const aggregate = records => {
    const weights = Object.fromEntries(EMOTION_KEYS.map(key => [key, 0]));
    for (const record of records) for (const { key, weight } of record.emotions) weights[key] += weight;
    const sum = Object.values(weights).reduce((total, count) => total + count, 0);
    const share = Object.fromEntries(EMOTION_KEYS.map(key => [key, sum ? Math.floor(100 * weights[key] / sum) : 0]));
    if (sum) share.joy += 100 - Object.values(share).reduce((total, count) => total + count, 0);
    return { input_count: records.length, emotion_weights: weights, emotion_share_pct: share, description: 'PDFに含めない試験説明' };
  };
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  data.items = Array.from({ length: (end - start) / 86400000 + 1 }, (_, index) => {
    const date = new Date(start + index * 86400000).toISOString().slice(0, 10);
    const records = rows[date] ?? [];
    return { date, records, ...aggregate(records),
      status: records.length ? 'ok' : 'no_observation',
      partial_history: partialDay && index === 0 };
  });
  const recorded = data.items.filter(item => item.records.length);
  data.summary = { ...aggregate(recorded.flatMap(item => item.records)),
    status: recorded.length ? 'ok' : 'no_observation', recorded_days: recorded.length };
  return data;
}

async function mount(t, { hold = false, hookOnly = false, parent = false, analysisRoute = false, unread = false, themeName = 'light', tier = 'free',
  pdfCanReadPriorMonth = false } = {}) {
  const control = { owner: 'A', generation: 0, tier, focused: true, period: 'today', anchor: null, revision: 0, hold, pdfCanReadPriorMonth };
  const calls = [], listeners = new Set(), modules = new Map(), events = [], pdfSaves = [];
  const storage = new Map(), intervals = new Map();
  const native = Object.fromEntries(['View', 'Text', 'ActivityIndicator', 'Pressable', 'ScrollView', 'StatusBar', 'Modal'].map(name => [name, name]));
  const noop = async () => {};
  native.useWindowDimensions = () => ({ width: 390, height: 844, fontScale: 1 });
  const flatten = value => Array.isArray(value) ? Object.assign({}, ...value.map(flatten)) : value || {};
  const absoluteFill = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 };
  native.StyleSheet = { create: value => value, flatten, absoluteFill, absoluteFillObject: absoluteFill };
  native.Animated = { Value: class { constructor(value) { this.value = value; } }, View: 'AnimatedView', timing: () => ({ start() {} }) };
  native.AppState = { currentState: 'active', addEventListener: (_event, listener) => {
    listeners.add(listener); return { remove: () => listeners.delete(listener) };
  } };
  function load(relative) {
    if (modules.has(relative)) return modules.get(relative);
    const filename = path.join(ROOT, relative);
    if (!compiled.has(relative)) compiled.set(relative, babel.transformSync(fs.readFileSync(filename, 'utf8'), {
      filename, babelrc: false, configFile: false, presets: [require.resolve('@babel/preset-react')],
      plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
    }).code);
    const module = { exports: {} };
    const requireLocal = name => {
      if (name === 'react') return React;
      if (name === 'react-native') return native;
      if (name === 'react-native-svg') return { __esModule: true, default: 'Svg', Circle: 'Circle', G: 'G' };
      if (name === '@react-native-async-storage/async-storage') return {
        getItem: async key => storage.get(key) || null,
        setItem: async (key, value) => { storage.set(key, value); },
      };
      if (name === 'react-native-safe-area-context') return { SafeAreaView: 'SafeAreaView', useSafeAreaInsets: () => ({}) };
      if (name.includes('Ionicons')) return 'Icon';
      if (name === '@react-navigation/native') return { useIsFocused: () => control.focused };
      const target = path.relative(ROOT, path.resolve(path.dirname(filename), name)) + '.js';
      if (target === 'AuthContext.js') return { useAuth: () => {
        const user = control.owner ? { id: control.owner } : null;
        return { user, session: user ? { user } : null, authOwnerGeneration: control.generation };
      } };
      if (target === 'SubscriptionContext.js') return { useSubscription: () => ({
        tier: control.tier, ownerId: control.subscriptionOwnerId ?? control.owner,
        planCode: control.planCode, entitlementStatus: control.entitlementStatus, expiresAt: control.expiresAt,
      }) };
      if (target === 'TutorialContext.js') return { useTutorial: () => ({ isTutorialMode: false }) };
      if (target === 'screens/analysis/useAnalysisReportActions.js') return { useAnalysisReportActions: () => ({ entryMeta: {}, refreshHomeSummaries: noop }) };
      if (target === 'screens/analysis/useAnalysisTutorialOverlay.js') return { useAnalysisTutorialOverlay: () => ({}) };
      if (target === 'screens/SelfStructureReportHistoryScreen.js') return { __esModule: true, default: 'MapHistory' };
      if (target === 'screens/SelfStructureReportViewerScreen.js') return { __esModule: true, default: 'MapDetail' };
      if (['screens/AnalysisHistoryScreen.js', 'screens/AnalysisSelfStructureScreen.js', 'components/TutorialOverlay.js',
        'components/CocolonButton.js'].includes(target)) return { __esModule: true, default: 'OtherScreen' };
      if (target === 'tutorial/tutorialScenarioData.js') return {};
      if (target === 'theme/ThemeContext.js') return { useTheme: () => ({ colors, themeName }) };
      if (target === 'components/UnreadBadge.js') return { ScreenUnreadBadge: 'Badge' };
      if (target === 'screens/AnalysisMenuCommon.js') return { AnalysisMenuScroll: 'Scroll', useAnalysisMenuStyles: () => ({ colors, ui, themeName }) };
      if (['screens/SelfStructureReportGenerateScreen.js', 'components/selfStructure/WatashiMapRenderer.js'].includes(target)) return { __esModule: true, default: 'SavedViewer' };
      if (target === 'navigation/navigationRef.js') return { requestOpenRoute: route => events.push(route) };
      if (target === 'features/analysis/shareAnalysisPdf.js') return { saveAnalysisPdf: options => {
        pdfSaves.push(options);
        return control.holdSave ? new Promise(resolve => { options.resolve = resolve; }) : Promise.resolve(options.canShare());
      } };
      if (target === 'lib/apiClient.js') return { apiGet: (url, options) => {
        let resolve, reject;
        const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
        const call = { url, options, resolve, reject }; calls.push(call);
        if (!control.hold) {
          const query = periodQuery(call);
          const period = query.get('period');
          const anchor = query.get('anchor');
          const isPdf = query.get('include_records') === 'true';
          const payload = isPdf && !control.omitPdfRecords ? monthReportPayload({
            startDate: query.get('start_date'), endDate: query.get('end_date'), partial: !control.pdfCanReadPriorMonth,
          }) :
            period === 'today' && anchor ? anchoredToday(anchor) : clone(fixtures[period]);
          if (!isPdf && payload?.version === 'kokoro.weather.live.v1') {
            payload.available_start_date = control.pdfCanReadPriorMonth ? '2026-10-01' : '2026-11-03';
            payload.available_end_date = '2026-11-08';
          }
          if (!isPdf && period === 'month' && anchor === '2026-10-01') {
            payload.start_date = '2026-10-01'; payload.end_date = '2026-10-31';
            payload.items = Array.from({ length: 31 }, (_, index) => ({ ...clone(fixtures.month.items[0]), date: `2026-10-${String(index + 1).padStart(2, '0')}` }));
            payload.summary = { ...clone(fixtures.month.items[0]), recorded_days: 0 };
          }
          resolve(payload);
        }
        return promise;
      } };
      if (name.startsWith('.')) return load(target);
      throw new Error(name);
    };
    Function('require', 'module', 'exports', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', compiled.get(relative))(
      requireLocal, module, module.exports, () => 1, () => {},
      (fn, ms) => { intervals.set(fn, ms); return fn; }, fn => intervals.delete(fn));
    modules.set(relative, module.exports); return module.exports;
  }
  const colors = load('theme/ThemeContext.js').THEME_PALETTES[themeName];
  const ui = load('ui/uiTokens.js').makeUiTokens(colors, themeName);
  const { useKokoroWeather } = load('screens/analysis/useKokoroWeather.js');
  let output;
  function Host() { output = useKokoroWeather(control.period, control.anchor, control.revision); return null; }
  const Timeline = load('screens/analysisReport/KokoroWeatherTimeline.js').default;
  function UnreadHost() {
    const { useOwnerRequestScope } = load('hooks/useOwnerRequestScope.js');
    const { useAnalysisUnreadBadges } = load('screens/analysis/useAnalysisUnreadBadges.js');
    const { scope, isCurrent } = useOwnerRequestScope(control.owner, control.generation);
    output = useAnalysisUnreadBadges({ scope, isCurrent, active: true, tier: control.tier,
      subscriptionLoading: false, canReadWatashiMap: control.tier === 'plus', currentMapStatus: control.mapStatus });
    return control.open ? React.createElement(Timeline, { colors, ui,
      currentPeriodRevisions: output.graphPeriods, onPeriodSeen: output.markGraphSeen, periodUnread: output.graphUnread }) : null;
  }
  const Content = parent ? load('screens/AnalysisContentFirstScreen.js').default : null;
  const Analysis = analysisRoute ? load('screens/AnalysisScreen.js').default : null;
  const element = () => React.createElement(unread ? UnreadHost : analysisRoute ? Analysis : parent ? Content : hookOnly ? Host : Timeline, { colors, ui, period: control.timelinePeriod,
    testIDPrefix: CHART_ID,
    navigation: { navigate: name => events.push(name) },
    onPeriodChange: value => events.push(value), graphOpenRequest: control.graphOpenRequest,
    tabRoute: control.tabRoute,
    isTutorialMode: control.isTutorialMode, tutorialStep: control.tutorialStep, tutorialGraphData: fixtures });
  let root;
  await Renderer.act(async () => { root = Renderer.create(element()); await tick(); });
  t.after(async () => { await Renderer.act(async () => root.unmount()); });
  const h = { root, calls, control, events, colors, flatten, load, storage, pdfSaves, get output() { return output; },
    async update(values) { Object.assign(control, values); await Renderer.act(async () => { root.update(element()); await tick(); }); },
    async answer(index, data) { await Renderer.act(async () => { calls[index].resolve(clone(data)); await tick(); }); },
    async fail(index) { await Renderer.act(async () => { calls[index].reject(new Error('synthetic failure')); await tick(); }); },
    async press(label) { await Renderer.act(async () => { root.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === label).props.onPress(); await tick(); }); },
    calendarDay(date) { return root.root.findAllByType('Pressable').find(node => node.props.testID === `kokoro-report-calendar-date-${date}`); },
    async chooseDay(date) { await Renderer.act(async () => { this.calendarDay(date).props.onPress(); await tick(); }); },
    byId(suffix) { return root.root.findAllByProps({ testID: `${CHART_ID}-${suffix}` }).at(-1); },
    async pressId(suffix) { await this.press(this.byId(suffix).props.accessibilityLabel); },
    async background(state) { native.AppState.currentState = state; await Renderer.act(async () => { for (const listener of [...listeners]) listener(state); await tick(); }); },
    async pollGraph() { await Renderer.act(async () => { for (const [fn, ms] of intervals) if (ms === 30000) fn(); await tick(); }); },
    async recordsChanged(owner) { await Renderer.act(async () => { load('lib/emotionRecordChanges.js').notifyEmotionRecordsChanged(owner); await tick(); }); },
    text() { return root.root.findAllByType('Text').map(node => node.props.children).flat(Infinity).filter(value => value != null).join(''); },
  };
  return h;
}

test('today uses the same weighted donut and time-band records from the API', async t => {
  const h = await mount(t);
  assert.match(h.calls[0].url, /\/analysis\/kokoro-weather\?period=today$/);
  assert.equal(h.calls[0].options.expectedUserId, 'A');
  assert.ok(h.calls[0].options.signal instanceof AbortSignal);
  assert.match(h.text(), /今日の感情/);
  assert.equal(h.root.root.findAllByType("Icon").filter(node => node.props.name === "partly-sunny-outline").length, 0);
  assert.ok(h.root.root.findAllByType("Icon").some(node => node.props.name === "chevron-back"));
  assert.match(h.text(), /6件の入力/);
  assert.match(h.text(), /41%/);
  await h.press('朝、6:00–12:00、2件');
  assert.match(h.text(), /08:10/);
  assert.match(h.text(), /喜び・中　不安・弱/);
  assert.equal(h.calls.length, 1);
  assert.doesNotMatch(h.text(), /こころ温度|原因|性格|アドバイス/);
  assert.doesNotMatch(h.text(), /入力した感情の記録を表示しています。|記録のない時間・日は補っていません。/);
});

test('report confirms an exact range before saving one PDF without private text', async t => {
  const h = await mount(t);
  await h.press('こころグラフをPDF保存');
  assert.match(h.text(), /2026年11月3日 - 2026年11月8日（日本時間）/);
  assert.match(h.text(), /2026年11月3日 12:30 - 2026年11月8日 21:40/);
  assert.match(h.text(), /2日・3件の記録/);
  assert.deepEqual(h.calls.map(call => [...periodQuery(call).entries()]), [
    [['period', 'today']], [['period', 'month'], ['include_records', 'true'], ['start_date', '2026-11-03'], ['end_date', '2026-11-08']],
  ]);
  assert.equal(h.calendarDay('2026-11-02').props.disabled, true);
  assert.equal(h.calendarDay('2026-11-09').props.disabled, true);
  assert.equal(h.pdfSaves.length, 0);
  await h.press('この期間をPDFで保存');
  const [pdf] = h.pdfSaves;
  assert.equal(h.pdfSaves.length, 1);
  assert.equal(pdf.fileName, 'kokoro-graph-2026-11-03-to-2026-11-08');
  assert.match(pdf.html, /<h1>こころグラフ｜感情記録<\/h1>/);
  assert.match(pdf.html, /対象6日間・記録あり2日・3件/);
  assert.match(pdf.html, /Emlisのこころグラフに本人が記録した感情と強さをまとめています。/);
  assert.match(pdf.html, /期間の全体像/);
  assert.match(pdf.html, /一部/);
  assert.match(pdf.html, /記録なし/);
  assert.match(pdf.html, /感情を選んだ回数<br><span class="subtitle">弱 \/ 中 \/ 強<\/span>/);
  assert.match(pdf.html, /class="calendar-emotions">喜び・不安<\/div>/);
  assert.match(pdf.html, /<td>1 \/ 1 \/ 1<\/td>/);
  assert.match(pdf.html, /<time>15:01<\/time>.*<time>17:02<\/time>/s);
  assert.match(pdf.html, /「弱 \/ 中 \/ 強」/);
  assert.match(pdf.html, /喜び・弱.*喜び・中.*喜び・強/s);
  assert.match(pdf.html, /2026-11-08 喜び・強<\/title>/);
  assert.doesNotMatch(pdf.html, /2026-11-08 喜び・中<\/title>/);
  assert.match(pdf.html, /● 記録あり　○ 記録なし　× 閲覧範囲外/);
  assert.doesNotMatch(pdf.html, /受診|診察|強さ未記録|自己理解|試験メモ|試験説明|<script>/);
  assert.doesNotMatch(h.text(), /受診|診察/);
  assert.match(h.text(), /PDFを保存しました/);
});

test('clinical trend joins consecutive daily maxima and leaves unrecorded or unselected days open', async t => {
  const h = await mount(t);
  const { buildKokoroGraphReport, buildKokoroGraphReportHtml } = h.load('features/analysis/kokoroGraphPdf.js');
  const range = { startDate: '2026-11-03', endDate: '2026-11-08' };
  const report = buildKokoroGraphReport(monthReportPayload({ ...range, extraRows: {
    '2026-11-04': [{ created_at: '2026-11-04T10:00:00+09:00',
      emotions: [{ key: 'joy', weight: 2, strength: 'medium' }] }],
    '2026-11-05': [{ created_at: '2026-11-05T10:00:00+09:00',
      emotions: [{ key: 'anxiety', weight: 1, strength: 'weak' }] }],
  } }), range);
  const html = buildKokoroGraphReportHtml(report);
  const joy = html.match(/<g><text class="trend-emotion"[^>]*>喜び<\/text>(.+?)<\/g>/s)[1];
  assert.match(joy, /class="trend-line" d="M[\d.,]+ L[\d.,]+ +M[\d.,]+"/);
  assert.match(joy, /2026-11-03 喜び・弱/);
  assert.match(joy, /2026-11-04 喜び・中/);
  assert.match(joy, /2026-11-08 喜び・強/);
  assert.doesNotMatch(joy, /2026-11-0[567]/);
  assert.match(html, /2026-11-05 不安・弱<\/title>/);
  assert.match(html, /●の日に点がない感情は、その日の記録で選ばれていません。/);
});

test('dense single-date PDF records continue on labeled pages without losing entries', async t => {
  const h = await mount(t);
  const { buildKokoroGraphReport, buildKokoroGraphReportHtml } = h.load('features/analysis/kokoroGraphPdf.js');
  const range = { startDate: '2026-11-08', endDate: '2026-11-08' };
  const records = Array.from({ length: 70 }, (_, index) => ({
    created_at: new Date(Date.UTC(2026, 10, 7, 23, index)).toISOString(),
    emotions: EMOTION_KEYS.map(key => ({ key, weight: 3, strength: 'strong' })),
  }));
  const small = buildKokoroGraphReport(monthReportPayload({ ...range, partial: false,
    extraRows: { '2026-11-08': records.slice(0, 4) },
  }), range);
  const compact = buildKokoroGraphReportHtml(small);
  assert.doesNotMatch(compact, /<section class="detail-page">|class="calendar"/);
  assert.equal((compact.match(/<time>/g) || []).length, 4);
  const report = buildKokoroGraphReport(monthReportPayload({ ...range, partial: false,
    extraRows: { '2026-11-08': records },
  }), range);
  const html = buildKokoroGraphReportHtml(report);
  const [overview, ...detailPages] = html.split('<section class="detail-page">');
  assert.match(overview, /感情ごとの強さの推移/);
  assert.equal((overview.match(/class="pdf-brand"/g) || []).length, 1);
  assert.doesNotMatch(overview, /<time>/);
  assert.equal(detailPages.length, 3);
  for (const [index, page] of detailPages.entries()) {
    assert.match(page, /<p class="detail-title">こころグラフ｜感情記録<\/p>/);
    assert.equal((page.match(/class="pdf-brand"/g) || []).length, 1);
    assert.match(page, /対象期間 2026年11月8日 - 2026年11月8日（日本時間）/);
    assert.match(page, /このページの記録 2026年11月8日（日本時間）/);
    assert.equal(page.includes('日ごとの記録（続き）'), index > 0);
    assert.match(page, /<th scope="col">日付<\/th><th scope="col">時刻<\/th>/);
  }
  const times = [...html.matchAll(/<time>([^<]+)<\/time>/g)].map(match => match[1]);
  assert.deepEqual(times, records.map(({ created_at }) => new Date(Date.parse(created_at) + 9 * 3600000).toISOString().slice(11, 16)));
});

test('a six-week calendar leaves the period totals with the weekly detail on the same next page', async t => {
  const h = await mount(t);
  const { buildKokoroGraphReport, buildKokoroGraphReportHtml } = h.load('features/analysis/kokoroGraphPdf.js');
  const range = { startDate: '2026-10-04', endDate: '2026-11-03' };
  const extraRows = Object.fromEntries(Array.from({ length: 31 }, (_, index) => {
    const day = new Date(Date.UTC(2026, 9, index + 4)).toISOString().slice(0, 10);
    return [day, [{ created_at: `${day}T09:00:00+09:00`,
      emotions: EMOTION_KEYS.map(key => ({ key, weight: 2, strength: 'medium' })),
    }]];
  }));
  const report = buildKokoroGraphReport(monthReportPayload({ ...range, partial: false, extraRows }), range);
  const [overview, firstDetail, continuation] = buildKokoroGraphReportHtml(report).split('<section class="detail-page">');
  assert.match(overview, /class="calendar"/);
  assert.doesNotMatch(overview, /期間の合計/);
  assert.match(firstDetail, /期間の合計.*週ごとの感情と強さ/s);
  assert.doesNotMatch(continuation, /期間の合計|週ごとの感情と強さ/);
  assert.deepEqual([firstDetail, continuation].map(page => (page.match(/<time>/g) || []).length), [19, 12]);
});

test('missing monthly detail prevents the PDF save instead of treating days as empty', async t => {
  const h = await mount(t);
  await h.update({ omitPdfRecords: true });
  await h.press('こころグラフをPDF保存');
  assert.match(h.text(), /レポートの記録を読み込めませんでした/);
  const save = h.root.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === 'この期間をPDFで保存');
  assert.equal(save.props.disabled, true);
  assert.equal(h.pdfSaves.length, 0);
});

test('an older export without a stored strength cannot generate a misleading PDF', async t => {
  const h = await mount(t);
  await h.update({ hold: true });
  await h.press('こころグラフをPDF保存');
  const previousPayload = monthReportPayload();
  previousPayload.items.at(-1).records[1].emotions[0].strength = null;
  await h.answer(1, previousPayload);
  assert.match(h.text(), /レポートの記録を読み込めませんでした/);
  assert.match(h.text(), /もう一度読み込む/);
  const save = h.root.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === 'この期間をPDFで保存');
  assert.equal(save.props.disabled, true);
  assert.equal(h.pdfSaves.length, 0);
});

test('choosing days across two months fetches and saves exactly the range selected', async t => {
  const h = await mount(t, { pdfCanReadPriorMonth: true });
  await h.press('こころグラフをPDF保存');
  await h.press('カレンダーの前月');
  await h.chooseDay('2026-10-29');
  assert.equal(h.calls.filter(call => periodQuery(call).get('include_records') === 'true').length, 1);
  assert.match(h.text(), /日付を選択/);
  await h.press('カレンダーの翌月');
  await h.chooseDay('2026-11-04');
  assert.match(h.text(), /2026年10月29日 - 2026年11月4日（日本時間）/);
  assert.match(h.text(), /1日・1件の記録/);
  const rangeRequest = periodQuery(h.calls.at(-1));
  assert.equal(rangeRequest.get('start_date'), '2026-10-29');
  assert.equal(rangeRequest.get('end_date'), '2026-11-04');
  assert.equal(rangeRequest.has('anchor'), false);
  await h.press('この期間をPDFで保存');
  assert.equal(h.pdfSaves[0].fileName, 'kokoro-graph-2026-10-29-to-2026-11-04');
  assert.match(h.pdfSaves[0].html, /10\/29 - 11\/1/);
  assert.doesNotMatch(h.pdfSaves[0].html, /<time>17:02<\/time>/);
  await h.press('閉じる');
  assert.match(h.text(), /今日の感情/);
  assert.equal(h.calls.filter(call => periodQuery(call).get('include_records') === 'true').length, 2);
});

test('calendar allows the inclusive 31st day and blocks an overlapping 32nd day', async t => {
  const h = await mount(t, { pdfCanReadPriorMonth: true });
  await h.press('こころグラフをPDF保存');
  await h.press('カレンダーの前月');
  await h.chooseDay('2026-10-06');
  assert.equal(h.calendarDay('2026-10-05').props.disabled, true);
  await h.press('カレンダーの翌月');
  assert.equal(h.calendarDay('2026-11-05').props.disabled, false);
  assert.equal(h.calendarDay('2026-11-06').props.disabled, true);
  await h.chooseDay('2026-11-05');
  assert.equal(periodQuery(h.calls.at(-1)).get('end_date'), '2026-11-05');
});

test('an expired local Plus date does not block an owner’s Kokoro Graph PDF', async t => {
  const h = await mount(t, { tier: 'plus', pdfCanReadPriorMonth: true });
  await h.update({ entitlementStatus: 'active', expiresAt: new Date(Date.now() - 1000).toISOString() });
  await h.press('こころグラフをPDF保存');
  assert.match(h.text(), /2026年11月1日 - 2026年11月8日（日本時間）/);

  await h.press('この期間をPDFで保存');
  assert.equal(h.pdfSaves.length, 1);
  assert.equal(h.pdfSaves[0].fileName, 'kokoro-graph-2026-11-01-to-2026-11-08');
  assert.match(h.text(), /PDFを保存しました。/);
});

test('a record change or owner switch prevents an in-progress PDF from being saved', async t => {
  const h = await mount(t);
  await h.update({ holdSave: true });
  await h.press('こころグラフをPDF保存');
  await h.press('この期間をPDFで保存');
  assert.equal(h.pdfSaves[0].canShare(), true);
  await h.recordsChanged('A');
  assert.equal(h.pdfSaves[0].canShare(), false);
  await Renderer.act(async () => h.pdfSaves[0].resolve(false));
  await h.press('この期間をPDFで保存');
  assert.equal(h.pdfSaves[1].canShare(), true);
  await h.update({ owner: 'B', generation: 1 });
  assert.equal(h.pdfSaves[1].canShare(), false);
  assert.doesNotMatch(h.text(), /この期間をPDFで保存/);
  await Renderer.act(async () => h.pdfSaves[1].resolve(false));
});

test('a save event following a record change waits for the refreshed PDF data', async t => {
  const h = await mount(t);
  await h.press('こころグラフをPDF保存');
  const priorSave = h.root.root.findAllByType('Pressable')
    .find(node => node.props.accessibilityLabel === 'この期間をPDFで保存').props.onPress;
  assert.match(h.text(), /2日・3件の記録/);
  h.control.hold = true;

  await Renderer.act(async () => {
    h.load('lib/emotionRecordChanges.js').notifyEmotionRecordsChanged('A');
    priorSave();
    await tick();
  });
  assert.equal(h.pdfSaves.length, 0);
  const nextRead = h.calls.findLastIndex(call => periodQuery(call).get('include_records') === 'true');
  await h.answer(nextRead, monthReportPayload({ extraRows: { '2026-11-06': [
    { created_at: '2026-11-06T14:15:00+09:00', emotions: [{ key: 'joy', weight: 1, strength: 'weak' }] },
  ] } }));
  await h.press('この期間をPDFで保存');
  assert.equal(h.pdfSaves.length, 1);
  assert.match(h.pdfSaves[0].html, /記録あり3日・4件/);
});

test('a completed native PDF save identifies an earlier report after the saved record changes', async t => {
  const h = await mount(t);
  await h.update({ holdSave: true });
  await h.press('こころグラフをPDF保存');
  await h.press('この期間をPDFで保存');
  assert.equal(h.pdfSaves[0].canShare(), true);
  assert.match(h.text(), /2日・3件の記録/);

  await h.update({ hold: true });
  await h.recordsChanged('A');
  const read = h.calls.findLastIndex(call => periodQuery(call).get('include_records') === 'true');
  await h.answer(read, monthReportPayload({ extraRows: { '2026-11-06': [
    { created_at: '2026-11-06T14:15:00+09:00', emotions: [{ key: 'joy', weight: 1, strength: 'weak' }] },
  ] } }));
  assert.match(h.text(), /3日・4件の記録/);
  assert.equal(h.pdfSaves[0].canShare(), false);

  // Files or Downloads may have already accepted the earlier PDF before the records changed.
  await Renderer.act(async () => h.pdfSaves[0].resolve(true));
  assert.match(h.text(), /更新前の記録でPDFを保存しました。/);
  const success = h.root.root.findAllByType('Text').find(node => node.props.children === 'PDFを保存しました。');
  assert.equal(success, undefined);
});

test('returning from native PDF saving still confirms the same record version', async t => {
  const h = await mount(t);
  await h.update({ holdSave: true });
  await h.press('こころグラフをPDF保存');
  await h.press('この期間をPDFで保存');
  await h.background('inactive');
  assert.equal(h.pdfSaves[0].canShare(), false);
  await h.background('active');

  await Renderer.act(async () => h.pdfSaves[0].resolve(true));
  assert.match(h.text(), /2日・3件の記録.*PDFを保存しました。/);
  assert.doesNotMatch(h.text(), /更新前の記録/);
});

test('an overlapping graph revision refreshes an open PDF and invalidates its native save', async t => {
  const h = await mount(t, { hold: true, unread: true });
  const initial = 'a'.repeat(64), updated = 'b'.repeat(64);
  const statuses = (value, readAt) => ({
    version: 'kokoro.weather.revisions.v1', read_at: readAt,
    periods: Object.fromEntries(['today', 'week', 'month'].map(period => [period, {
      start_date: fixtures[period].start_date, revision: period === 'today' ? initial : value, has_records: true,
    }])),
  });
  const latestPoll = () => h.calls.findLastIndex(call => call.url.includes('revisions_only'));
  const reports = () => h.calls.filter(call => periodQuery(call).get('include_records') === 'true');
  const save = () => h.root.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === 'この期間をPDFで保存');
  await h.answer(latestPoll(), statuses(initial, fixtures.today.read_at));
  await h.update({ open: true, holdSave: true });
  const today = h.calls.findIndex(call => periodQuery(call).get('period') === 'today');
  await h.answer(today, { ...fixtures.today, revision: initial, available_start_date: '2026-10-01', available_end_date: '2026-11-08' });
  await h.press('こころグラフをPDF保存');
  await h.answer(h.calls.indexOf(reports().at(-1)), monthReportPayload({ startDate: '2026-11-01', partial: false }));
  await h.press('この期間をPDFで保存');
  assert.equal(h.pdfSaves[0].canShare(), true);
  const before = reports().length;
  await h.pollGraph();
  await h.answer(latestPoll(), statuses(updated, '2026-11-08T21:41:00+09:00'));
  assert.equal(reports().length, before + 1);
  assert.equal(h.pdfSaves[0].canShare(), false);
  await Renderer.act(async () => h.pdfSaves[0].resolve(true));
  assert.equal(save().props.disabled, true);
  const extraRows = { '2026-11-05': [{ created_at: '2026-11-05T12:00:00+09:00',
    emotions: [{ key: 'calm', weight: 2, strength: 'medium' }] }] };
  await h.answer(h.calls.indexOf(reports().at(-1)), monthReportPayload({ startDate: '2026-11-01', partial: false, extraRows }));
  assert.match(h.text(), /3日・4件の記録/);
  assert.match(h.text(), /更新前の記録でPDFを保存しました/);
  await h.update({ holdSave: false });
  await h.press('この期間をPDFで保存');
  assert.match(h.pdfSaves[1].html, /記録あり3日・4件/);

  await h.press('開始日 2026年11月1日');
  await h.press('カレンダーの前月');
  await h.chooseDay('2026-10-10');
  await h.chooseDay('2026-10-12');
  await h.answer(h.calls.indexOf(reports().at(-1)), monthReportPayload({
    startDate: '2026-10-10', endDate: '2026-10-12', partial: false,
  }));
  const historical = reports().length;
  await h.pollGraph();
  await h.answer(latestPoll(), statuses(initial, '2026-11-08T21:42:00+09:00'));
  assert.equal(reports().length, historical);
  assert.equal(save().props.disabled, false);
});

test('background Analysis finds unread graph and paid maps; only a displayed graph revision clears its period', async t => {
  const h = await mount(t, { hold: true, unread: true, tier: 'plus' });
  const seen = period => h.storage.get(`cocolon:kokoroGraphSeen:v1:A:${period}`);
  const statuses = (day, week, month) => ({
    version: 'kokoro.weather.revisions.v1', read_at: fixtures.today.read_at,
    periods: Object.fromEntries(Object.entries({ today: day, week, month }).map(([period, revision]) =>
      [period, { start_date: fixtures[period].start_date, revision, has_records: true }])),
  });
  const first = 'a'.repeat(64), next = 'b'.repeat(64);
  const revisionsIndex = h.calls.findIndex(call => call.url.includes('revisions_only'));
  const historyIndex = h.calls.findIndex(call => call.url.includes('/reports/history'));
  assert.notEqual(revisionsIndex, -1);
  assert.notEqual(historyIndex, -1);
  assert(!h.calls.some(call => call.url.includes('?period=')));
  await h.answer(revisionsIndex, statuses(first, first, first));
  await h.answer(historyIndex, { items: [{ id: 'snapshot-1' }], has_more: false });
  await h.answer(h.calls.findIndex(call => call.url.includes('report-reads/status')), { read_ids: [] });
  await h.update({ mapStatus: { hasContent: true, versionKey: 'map-1' } });
  assert.deepEqual(h.output.graphUnread, { today: true, week: true, month: true });
  assert.equal(h.output.selfStructureHistoryUnread, true);
  assert.equal(h.output.selfStructureLatestUnread, true);
  await Renderer.act(async () => { h.output.markSelfStructureHistorySeen('snapshot-1'); });
  assert.equal(h.output.selfStructureHistoryUnread, false);
  assert.equal(h.output.selfStructureLatestUnread, true);
  await Renderer.act(async () => { h.output.markSelfStructureLatestSeen('map-1'); });
  assert.equal(h.output.selfStructureLatestUnread, false);
  await h.update({ mapStatus: { hasContent: true, versionKey: 'map-2' } });
  assert.equal(h.output.selfStructureLatestUnread, true);

  await h.update({ open: true, focused: false });
  assert(!h.calls.some(call => call.url.includes('?period=')));
  await h.update({ focused: true });
  await h.answer(h.calls.findIndex(call => call.url.includes('?period=today')), { ...fixtures.today, revision: first });
  assert.deepEqual(h.output.graphUnread, { today: false, week: true, month: true });
  assert.equal(seen('today'), `${fixtures.today.start_date}:${first}`);
  await h.update({ focused: false });
  await h.recordsChanged('A');
  await h.answer(h.calls.findLastIndex(call => call.url.includes('revisions_only')), statuses(next, next, next));
  assert.equal(h.output.graphUnread.today, true);
  assert.equal(seen('today'), `${fixtures.today.start_date}:${first}`);
});

test('Free Analysis leaves the graph accessible and offers a plan instead of reading Watashi Map', async t => {
  const h = await mount(t, { analysisRoute: true });
  assert.match(h.text(), /今日の感情/);
  const mapDescription = '日々の記録をもとに、どんな場面で何を大切にし、どう選んできたかを、文章と図で振り返れます。';
  assert(!h.text().includes(mapDescription));
  await h.press('わたしマップ');
  assert(h.text().includes(`${mapDescription}わたしマップは、有料プランに加入するとご覧いただけます。`));
  assert.equal(h.root.root.findAllByType('SavedViewer').length, 0);
  assert.equal(h.root.root.findAllByType('MapHistory').length, 0);
  const planButton = h.root.root.findAllByType('OtherScreen').find(node => node.props.title === 'プランを見る');
  await Renderer.act(async () => { planButton.props.onPress(); });
  assert.equal(h.events.at(-1), 'SubscriptionSelect');
  assert.ok(h.calls.every(call => call.url.startsWith('/analysis/kokoro-weather?')));
  await h.press('こころグラフ');
  assert.match(h.text(), /今日の感情/);
});

test('the today donut is centered above a three-item and a two-item legend row', async t => {
  const h = await mount(t);
  const composition = h.root.root.findAllByType('View').find(node =>
    node.props.style?.backgroundColor === h.colors.SURFACE_TONAL && node.props.style.borderRadius === 22);
  const style = composition.props.style;
  assert.equal(style.flexDirection ?? 'column', 'column');
  assert.equal(style.alignItems, 'center');
  assert.ok(style.paddingHorizontal > 0);
  const rows = composition.findAllByType('View').filter(node => {
    const row = h.flatten(node.props.style);
    return row.flexDirection === 'row' && row.justifyContent === 'center';
  });
  assert.deepEqual(rows.map(row => row.children.map(item => item.findAllByType('Text')[0].props.children)),
    [['喜び', '悲しみ', '怒り'], ['不安', '平穏']]);
  assert.equal(h.flatten(rows[0].parent.props.style).alignSelf, 'stretch');
  assert.ok(rows.every(row => h.flatten(row.props.style).flexWrap === 'nowrap'));
});

test('day rings and week and month marks use the emotion notification colors', async t => {
  const h = await mount(t);
  const { EMOTION_COLORS, emotionTint } = h.load('ui/emotionColors.js');
  assert.deepEqual(EMOTION_COLORS.map(({ label, color }) => [label, color]), [
    ['喜び', 'rgb(16,185,129)'], ['悲しみ', 'rgb(99,102,241)'],
    ['怒り', 'rgb(239,68,68)'], ['不安', 'rgb(56,189,248)'], ['平穏', 'rgb(234,179,8)'],
  ]);
  for (const { key, label, color } of EMOTION_COLORS) {
    assert.equal(emotionTint(label).bg, color.replace('rgb(', 'rgba(').replace(')', ',0.12)'));
    assert.equal(h.root.root.findAllByType('Circle').some(({ props }) => props.stroke === color),
      fixtures.today.summary.emotion_weights[key] > 0, label);
  }
  for (const period of ['週', '月']) {
    await h.press(period);
    for (const { key, color } of EMOTION_COLORS.filter(({ key }) => key !== 'sadness')) {
      assert.equal(h.flatten(h.byId(`emotion-${key}-8`).props.style).backgroundColor, color);
    }
  }
});

function dayControls(grid) {
  return grid.findAllByType('Pressable')
    .filter(node => node.props.testID?.startsWith(`${CHART_ID}-day-`));
}

test('week shows seven dates and the five emotions as presence, retaining the selected-day detail', async t => {
  const h = await mount(t);
  await h.press('週');
  assert.equal(h.events.at(-1), 'week');
  const grid = h.byId('week-grid');
  assert.deepEqual(dayControls(grid).map(node => Number(node.props.testID.split('-').at(-1))), [2, 3, 4, 5, 6, 7, 8]);
  const headings = grid.findAllByType('Text').map(node => node.props.children);
  for (const name of ['喜び', '悲しみ', '怒り', '不安', '平穏']) assert.ok(headings.includes(name), name);
  assert.ok(!headings.includes('記録'));
  assert.doesNotMatch(headings.flat().join(''), /— 記録なし|… これから|／ 閲覧範囲外/);
  const scroller = grid.findByType('ScrollView');
  assert.equal(scroller.props.horizontal, true);
  const outline = scroller.parent.children.at(-1);
  assert.equal(scroller.parent.props.style.overflow, 'hidden');
  assert.equal(outline.props.pointerEvents, 'none');
  assert.deepEqual(outline.props.style, {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    borderWidth: 1, borderColor: h.colors.SECTION_BORDER, borderRadius: scroller.parent.props.style.borderRadius,
  });
  const selectedEdge = h.flatten(h.byId('day-8').findByType('AnimatedView').props.style);
  const gridFrame = scroller.parent.props.style;
  assert.equal(selectedEdge.borderColor, h.colors.TITLE_GOLD);
  assert.ok(gridFrame.padding > outline.props.style.borderWidth);
  assert.ok(selectedEdge.borderRadius + gridFrame.padding >= gridFrame.borderRadius);
  for (const key of ['joy', 'anger', 'anxiety', 'calm']) assert.ok(h.byId(`emotion-${key}-8`), key);
  assert.equal(h.byId('emotion-sadness-8'), undefined);
  assert.equal(h.byId('emotion-calm-7'), undefined);
  assert.equal(h.byId('day-8').props.accessibilityState.selected, true);
  assert.match(h.byId('day-8').props.accessibilityLabel, /11\/8、6件.*喜び.*怒り.*不安.*平穏/);
  assert.deepEqual(datedReads(h, 'today').map(call => periodQuery(call).get('anchor')), ['2026-11-08']);
  assert.match(h.text(), /11\/8の記録.*08:10.*喜び・中　不安・弱/);

  const requestCount = h.calls.length;
  await h.update({ focused: false });
  assert.doesNotMatch(h.text(), /08:10/);
  await h.update({ focused: true });
  assert.match(h.text(), /11\/8の記録.*08:10/);
  assert.equal(h.calls.length, requestCount, 'navigation retains the loaded day without a second read');

  await h.pressId('day-3');
  assert.equal(h.byId('day-3').props.accessibilityState.selected, true);
  assert.match(h.text(), /11\/3の記録.*記録なし/);
  assert.doesNotMatch(h.text(), /08:10/);
  assert.equal(datedReads(h, 'today').length, 1, 'an empty day does not retrieve record details');
  assert.doesNotMatch(h.text(), /入力した感情の記録を表示しています。|記録のない時間・日は補っていません。/);
});

test('month fills out a calendar, keeps markers when highlighting one emotion, and handles a 31-day month', async t => {
  const h = await mount(t);
  await h.press('月');
  assert.equal(h.events.at(-1), 'month');
  let days = dayControls(h.byId('month-grid'));
  assert.deepEqual(days.map(node => Number(node.props.testID.split('-').at(-1))), Array.from({ length: 30 }, (_, index) => index + 1));
  assert.equal(dayControls(h.byId('month-row-1')).length, 1, 'the month starts on Sunday');
  assert.equal(dayControls(h.byId('month-row-2')).length, 7);
  assert.equal(dayControls(h.byId('month-row-6')).length, 1);
  for (let row = 1; row <= 6; row++) assert.equal(h.byId(`month-row-${row}`).children.length, 7);
  assert.equal(h.byId('day-8').props.accessibilityState.selected, true);
  assert.match(h.byId('day-9').props.accessibilityLabel, /11\/9、これから/);
  assert.equal(h.byId('day-9').props.accessibilityState.disabled, true);
  assert.match(h.byId('day-7').props.accessibilityLabel, /11\/7、記録なし/);
  assert.equal(h.byId('day-7').props.accessibilityState.disabled, false);
  assert.match(h.text(), /— 記録なし.*これからの日は日付のみ.*／ 閲覧範囲外/);

  assert.equal(h.byId('month-filter-all').props.accessibilityState.selected, true);
  const markOpacity = key => h.flatten(h.byId(`emotion-${key}-8`).props.style).opacity ?? 1;
  assert.equal(markOpacity('joy'), markOpacity('calm'));
  const requestCount = h.calls.length;
  await h.pressId('month-filter-calm');
  assert.equal(h.byId('month-filter-calm').props.accessibilityState.selected, true);
  assert.equal(h.byId('month-filter-all').props.accessibilityState.selected, false);
  assert.equal(h.byId('day-8').props.accessibilityState.selected, true);
  assert.ok(markOpacity('calm') > markOpacity('joy'));
  assert.equal(h.calls.length, requestCount, 'a display filter does not refetch or change the selected date');
  await h.pressId('month-filter-all');
  assert.equal(markOpacity('joy'), markOpacity('calm'));

  await h.press('前の期間');
  assert.equal(periodQuery(datedReads(h, 'month').at(-1)).get('anchor'), '2026-10-01');
  days = dayControls(h.byId('month-grid'));
  assert.deepEqual(days.map(node => Number(node.props.testID.split('-').at(-1))), Array.from({ length: 31 }, (_, index) => index + 1));
  assert.equal(h.byId('day-31').props.accessibilityState.selected, true, 'without records, select the latest eligible day');
  assert.match(h.text(), /10\/31の記録.*記録なし/);
  assert.equal(datedReads(h, 'today').length, 1);
  assert.doesNotMatch(h.text(), /入力した感情の記録を表示しています。|記録のない時間・日は補っていません。/);
});

test('week distinguishes unavailable dates from empty dates and defaults to the latest actual recording', async t => {
  const h = await mount(t, { hold: true });
  await h.answer(0, fixtures.today);
  await h.press('週');
  const week = clone(fixtures.week);
  const empty = week.items[0];
  week.observed_through = '2026-11-07T21:40:00+09:00';
  week.read_at = week.observed_through;
  week.history_start = '2026-11-03T00:00:00+09:00';
  week.partial_history = true;
  week.items[0].status = 'outside_history';
  week.items[2] = { ...week.items[6], date: '2026-11-04',
    input_count: 101,
    emotion_weights: { ...empty.emotion_weights, joy: 300, anxiety: 1 },
    emotion_share_pct: { ...empty.emotion_share_pct, joy: 100 } };
  week.items[6] = { ...week.items[5], date: '2026-11-08', status: 'future' };
  week.summary = { ...week.items[2], recorded_days: 1 };
  await h.answer(1, week);

  assert.equal(h.byId('day-4').props.accessibilityState.selected, true);
  assert.ok(h.byId('emotion-joy-4'));
  assert.ok(h.byId('emotion-anxiety-4'), 'a positive weight still gets a mark when its share rounds to zero');
  assert.equal(h.byId('emotion-calm-4'), undefined);
  assert.match(h.byId('day-2').props.accessibilityLabel, /閲覧範囲外/);
  assert.match(h.byId('day-8').props.accessibilityLabel, /これから/);
  assert.ok(h.byId('day-2').findAllByType('Text').some(node => node.props.children === '範囲外'));
  assert.ok(h.byId('day-8').findAllByType('Text').some(node => node.props.children === '今後'));
  for (const day of [2, 8]) {
    assert.equal(h.byId(`day-${day}`).props.accessibilityState.disabled, true);
    assert.equal(h.byId(`day-${day}`).props.onPress, undefined);
  }
  assert.match(h.byId('day-7').props.accessibilityLabel, /記録なし/);
  assert.equal(h.byId('day-7').props.accessibilityState.disabled, false);
  assert.deepEqual(datedReads(h, 'today').map(call => periodQuery(call).get('anchor')), ['2026-11-04']);
});

test('selected-day reads reject late date and owner results and show records in timestamp order', async t => {
  const h = await mount(t, { hold: true });
  await h.answer(0, fixtures.today);
  await h.press('週');
  const week = clone(fixtures.week);
  week.items[5] = { ...week.items[6], date: '2026-11-07' };
  week.summary.input_count *= 2;
  week.summary.recorded_days = 2;
  for (const key of Object.keys(week.summary.emotion_weights)) week.summary.emotion_weights[key] *= 2;
  await h.answer(1, week);
  const lateDate = h.calls.indexOf(datedReads(h, 'today').at(-1));
  assert.equal(periodQuery(h.calls[lateDate]).get('anchor'), '2026-11-08');
  await h.pressId('day-7');
  const selectedDate = h.calls.indexOf(datedReads(h, 'today').at(-1));
  assert.equal(periodQuery(h.calls[selectedDate]).get('anchor'), '2026-11-07');
  await h.answer(lateDate, anchoredToday('2026-11-08'));
  assert.doesNotMatch(h.text(), /08:10/);

  const day = anchoredToday('2026-11-07');
  day.time_buckets[1].records[0].created_at = '2026-11-07T08:42:00+09:00';
  day.time_buckets.reverse();
  await h.answer(selectedDate, day);
  assert.match(h.text(), /11\/7の記録.*08:42.*喜び・中　不安・弱.*09:45.*12:30.*21:10/);
  assert.doesNotMatch(h.text(), /08:10/);

  await h.pressId('day-8');
  const oldOwner = h.calls.indexOf(datedReads(h, 'today').at(-1));
  assert.equal(h.calls[oldOwner].options.expectedUserId, 'A');
  assert.notEqual(oldOwner, lateDate);
  await h.update({ owner: 'B', generation: 1 });
  assert.equal(h.calls[oldOwner].options.signal.aborted, true);
  await h.answer(oldOwner, anchoredToday('2026-11-08'));
  assert.doesNotMatch(h.text(), /08:10|08:42/);
  const ownerWeek = h.calls.findIndex(call => call.options.expectedUserId === 'B' && periodQuery(call).get('period') === 'week');
  assert.notEqual(ownerWeek, -1);
  await h.answer(ownerWeek, fixtures.week);
  const newOwner = h.calls.indexOf(datedReads(h, 'today').at(-1));
  assert.equal(h.calls[newOwner].options.expectedUserId, 'B');
  assert.equal(periodQuery(h.calls[newOwner]).get('anchor'), '2026-11-08');
  await h.answer(newOwner, anchoredToday('2026-11-07'));
  assert.doesNotMatch(h.text(), /08:10|08:42/, 'valid data for a different date must not appear');
});

test('graph cards and unselected time tiles use separate surface colors and retain dark section borders', async t => {
  for (const themeName of ['default', 'light', 'dark']) {
    const h = await mount(t, { themeName });
    const borderWidth = themeName === 'dark' ? 1 : 0;
    const sectionColor = h.colors.SECTION_BORDER;
    const assertCardBorders = () => {
      const cards = h.root.root.findAllByType('View').map(node => node.props.style)
        .filter(style => style?.borderRadius === 26);
      assert.equal(cards.length, 2);
      for (const card of cards) {
        assert.equal(card.borderWidth, borderWidth, themeName);
        assert.equal(card.borderColor, sectionColor, themeName);
        if (!borderWidth) assert.notEqual(card.backgroundColor, h.colors.BG_SILVER, themeName);
      }
    };
    assertCardBorders();
    await h.press('朝、6:00–12:00、2件');
    const bands = h.root.root.findAllByType('Pressable')
      .filter(node => /、\d+:00–\d+:00、/.test(node.props.accessibilityLabel || ''));
    assert.equal(bands.length, 4);
    for (const band of bands) {
      const style = h.flatten(band.findByType('AnimatedView').props.style);
      assert.equal(style.borderWidth, 1, themeName);
      assert.equal(style.borderColor, band.props.accessibilityState.selected
        ? h.colors.TITLE_GOLD : borderWidth ? sectionColor : 'transparent', themeName);
    }
    await h.press('週');
    assertCardBorders();
    await h.press('月');
    assertCardBorders();
  }
});

test('a later period response wins when an earlier period completes last', async t => {
  const h = await mount(t, { hold: true, hookOnly: true });
  await h.update({ period: 'month' });
  await h.answer(1, fixtures.month);
  assert.equal(h.output.data.period, 'month');
  await h.answer(0, fixtures.today);
  assert.equal(h.output.data.period, 'month');
});

test('already visited graph periods and dates appear again without another read', async t => {
  const h = await mount(t, { hookOnly: true });
  await h.update({ period: 'week' });
  await h.update({ period: 'month' });
  await h.update({ anchor: '2026-10-01' });
  assert.equal(h.output.data.start_date, '2026-10-01');
  await h.update({ anchor: null });
  assert.equal(h.output.data.start_date, fixtures.month.start_date);
  await h.update({ period: 'week' });
  assert.equal(h.output.data.period, 'week');
  await h.update({ period: 'today' });
  assert.equal(h.output.data.period, 'today');
  await h.update({ period: 'month', anchor: '2026-10-01' });
  assert.equal(h.output.data.start_date, '2026-10-01');
  assert.equal(h.calls.length, 4);
});

test('a saved input and a same-tier entitlement change each invalidate other visited periods', async t => {
  const h = await mount(t, { hookOnly: true, hold: true });
  await h.answer(0, fixtures.today);
  await h.update({ period: 'week' });
  await h.answer(1, fixtures.week);
  await h.update({ focused: false });
  await h.recordsChanged('A');
  await h.update({ focused: true, period: 'today' });
  assert.equal(h.output.data, null);
  await h.answer(2, fixtures.today);
  await h.update({ period: 'week' });
  assert.equal(h.output.data, null);
  await h.answer(3, fixtures.week);

  await h.update({ entitlementStatus: 'expired' });
  assert.equal(h.output.data, null);
  await h.answer(4, fixtures.week);
  await h.update({ period: 'today' });
  assert.equal(h.output.data, null);
  await h.answer(5, fixtures.today);
  assert.equal(h.output.data.summary.input_count, 6);
});

test('account change and same-account auth generation hide old data and suppress late writes', async t => {
  const h = await mount(t, { hold: true, hookOnly: true });
  await h.answer(0, fixtures.today);
  assert.equal(h.output.data.summary.input_count, 6);
  await h.update({ owner: 'B', generation: 1 });
  assert.equal(h.output.data, null);
  assert.equal(h.calls[0].options.signal.aborted, true);
  assert.equal(h.calls[1].options.expectedUserId, 'B');
  await h.update({ generation: 2 });
  await h.answer(1, fixtures.today);
  assert.equal(h.output.data, null);
  await h.answer(2, fixtures.today);
  assert.equal(h.output.data.summary.input_count, 6);
  await h.update({ owner: null, generation: 3 });
  assert.equal(h.output.data, null);
});

test('unchanged focus reuses the chart, and a saved input or failed refresh invalidates it', async t => {
  const h = await mount(t, { hold: true, hookOnly: true });
  await h.answer(0, fixtures.today);
  await h.update({ focused: false });
  await h.update({ focused: true });
  assert.equal(h.calls.length, 1);
  assert.equal(h.output.data.summary.input_count, 6);
  await h.recordsChanged('B');
  assert.equal(h.calls.length, 1);
  await h.update({ focused: false });
  await h.recordsChanged('A');
  assert.equal(h.calls.length, 1);
  await h.update({ focused: true });
  assert.equal(h.calls.length, 2);
  assert.equal(h.output.data, null);
  const next = clone(fixtures.today); next.summary.input_count = 7;
  await h.answer(1, next);
  assert.equal(h.output.data.summary.input_count, 7);
  await h.update({ revision: 1 });
  await h.fail(2);
  assert.equal(h.output.error, true);
  assert.equal(h.output.data, null);
  await Renderer.act(async () => { h.output.retry(); await tick(); });
  await h.answer(3, { ...fixtures.today, version: 'old' });
  assert.equal(h.output.error, true);
});

test('subscription downgrade clears the validated chart across a hidden return', async t => {
  const h = await mount(t, { hold: true, hookOnly: true });
  await h.update({ tier: 'premium' });
  await h.answer(1, fixtures.today);
  await h.update({ focused: false, tier: 'free' });
  await h.update({ focused: true });
  assert.equal(h.output.data, null);
  assert.equal(h.calls.length, 3);
  await h.answer(2, fixtures.today);
  assert.equal(h.output.data.summary.input_count, 6);
});

test('backgrounding fences old response and foregrounding requests current data', async t => {
  const h = await mount(t, { hold: true, hookOnly: true });
  await h.background('background');
  await h.answer(0, fixtures.today);
  assert.equal(h.output.data, null);
  assert.equal(h.calls[0].options.signal.aborted, true);
  await h.background('active');
  assert.equal(h.calls.length, 2);
  await h.answer(1, fixtures.today);
  assert.equal(h.output.data.summary.input_count, 6);
});

test('month remains selected after the map tab and the chart exposes no legacy report links', async t => {
  const h = await mount(t, { parent: true });
  const intro = h.root.root.findAllByType('Text').slice(0, 3);
  assert.deepEqual(intro.map(node => node.props.children), [
    'あなたの記録から', 'わたしを、振り返る。', '気持ちと、日々の選択を少しずつ。',
  ]);
  assert.equal(intro[1].props.accessibilityRole, 'header');
  await h.press('月');
  await h.press('前の期間');
  const callCount = h.calls.length;
  await h.press('わたしマップ');
  assert.doesNotMatch(h.text(), /この月のこころグラフ/);
  await h.press('こころグラフ');
  assert.match(h.calls.at(-1).url, /period=month/);
  assert.equal(h.calls.length, callCount);
  assert.match(h.text(), /2026年10月/);
  assert.match(h.text(), /この月のこころグラフ/);
  assert.doesNotMatch(h.text(), /の履歴を見る|観測理由/);
  assert.ok(h.calls.every(({ url }) => url.startsWith('/analysis/kokoro-weather?')));
});

test('old daily, weekly and monthly notifications open only the selected live chart for the current owner', async t => {
  const h = await mount(t, { analysisRoute: true });
  const { requestOpenRouteFromNotification } = h.load('navigation/notificationRouting.js');
  for (const [reportType, period, title] of [
    ['weekly', 'week', /この週のこころグラフ/],
    ['monthly', 'month', /この月のこころグラフ/],
    ['daily', 'today', /今日の感情/],
  ]) {
    await h.press('わたしマップ');
    requestOpenRouteFromNotification({ data: {
      type: 'myweb_report', report_type: reportType, report_id: 'obsolete', body: '旧レポートの非公開本文',
    } });
    const tabRoute = h.events.pop();
    assert.equal(tabRoute.name, 'Analysis');
    await h.update({ tabRoute });
    assert.ok(h.calls.some(call => periodQuery(call).get('period') === period));
    assert.match(h.text(), title);
    assert.doesNotMatch(h.text(), /旧レポートの非公開本文|の履歴を見る|観測理由/);
    assert.ok(h.calls.every(({ url, options }) =>
      url.startsWith('/analysis/kokoro-weather?') && !url.includes('obsolete') && options.expectedUserId === 'A'));
  }
});

test('a saved text report returned instead of live observations fails closed and cannot be exported', async t => {
  const h = await mount(t, { hold: true, analysisRoute: true });
  await h.answer(0, {
    report_type: 'daily', title: '旧レポートの個人情報',
    content_json: { kokoroWeather: { version: 'kokoro.weather.v1', summary: { input_count: 9 } } },
    body: '旧レポートの非公開本文',
  });
  assert.match(h.text(), /こころグラフを読み込めませんでした。/);
  assert.doesNotMatch(h.text(), /旧レポート|9件の入力|こころグラフをPDF保存/);
  assert.deepEqual(h.calls.map(({ url }) => url), ['/analysis/kokoro-weather?period=today']);
});

test('a saved monthly map notification still opens map history instead of the monthly graph', async t => {
  const h = await mount(t, { analysisRoute: true, tier: 'plus' });
  const { requestOpenRouteFromNotification } = h.load('navigation/notificationRouting.js');
  const before = h.calls.length;
  requestOpenRouteFromNotification({ data: {
    type: 'report_distribution', open_mode: 'selfReportHistory', self_report_type: 'monthly',
  } });
  await h.update({ tabRoute: h.events.pop() });
  const history = h.root.root.findByType('MapHistory');
  const map = { id: 'saved-map', snapshot_month: '2026-10-01', source_profile: 'cumulative.v1' };
  await Renderer.act(async () => history.props.onOpenReport(map));
  assert.equal(h.root.root.findByType('MapDetail').props.report, map);
  assert.doesNotMatch(h.text(), /この月のこころグラフ/);
  assert.equal(h.calls.length, before);
});

test('reopening Analysis at the main graph from a historical period restores the cached Today chart', async t => {
  const h = await mount(t, { analysisRoute: true });
  await h.press('月');
  await h.press('前の期間');
  assert.match(h.text(), /2026年10月/);
  const count = h.calls.length;
  await h.update({ tabRoute: { params: { openDistributionHome: true, openDistributionHomeAt: 1 } } });
  assert.match(h.text(), /今日の感情/);
  assert.doesNotMatch(h.text(), /2026年10月/);
  assert.equal(h.calls.length, count);
});

test('weekly and monthly chart details reuse the same day after viewing Today', async t => {
  const h = await mount(t);
  await h.press('週');
  assert.match(h.text(), /11\/8の記録.*08:10/);
  await h.press('今日');
  await h.press('月');
  assert.match(h.text(), /11\/8の記録.*08:10/);
  await h.press('週');
  assert.match(h.text(), /11\/8の記録.*08:10/);
  assert.deepEqual(datedReads(h, 'today').map(call => periodQuery(call).get('anchor')), ['2026-11-08']);
});

test('returning through the Analysis routes from a map month preserves the visible graph and avoids a read', async t => {
  const h = await mount(t, { analysisRoute: true, tier: 'plus' });
  await h.press('月');
  await h.press('前の期間');
  assert.match(h.text(), /2026年10月/);
  const requestCount = h.calls.length;
  await h.press('わたしマップ');
  await h.press('わたしマップの履歴を見る');
  const map = { id: 'synthetic-month', snapshot_month: '2026-10-01', source_profile: 'cumulative.v1' };
  await Renderer.act(async () => { h.root.root.findByType('MapHistory').props.onOpenReport(map); });
  assert.equal(h.root.root.findByType('MapDetail').props.report, map);
  assert.doesNotMatch(h.text(), /この月のこころグラフ/);
  await Renderer.act(async () => { h.root.root.findByType('MapDetail').props.onBack(); });
  await Renderer.act(async () => { h.root.root.findByType('MapHistory').props.onBack(); });
  assert.match(h.text(), /2026年10月/);
  assert.equal(h.calls.length, requestCount);

  await h.press('わたしマップ');
  await h.press('わたしマップの履歴を見る');
  await h.recordsChanged('A');
  assert.equal(h.calls.length, requestCount);
  await Renderer.act(async () => { h.root.root.findByType('MapHistory').props.onBack(); });
  assert.match(h.text(), /2026年10月/);
  assert.equal(h.calls.length, requestCount + 1);
});

test('the tutorial renders the graph from samples without reading private rows', async t => {
  const h = await mount(t, { parent: true });
  const requestCount = h.calls.length;
  await h.update({ isTutorialMode: true, tutorialStep: 11 });
  assert.match(h.text(), /表示例.*この月のこころグラフ/);
  assert.equal(h.calls.length, requestCount);
  assert.doesNotMatch(h.text(), /の履歴を見る/);
});

test('same-version malformed payloads fail closed instead of reaching the chart renderer', async t => {
  const h = await mount(t, { hold: true, hookOnly: true });
  const bad = clone(fixtures.today); delete bad.items[0].emotion_share_pct;
  await h.answer(0, bad);
  assert.equal(h.output.error, true);
  assert.equal(h.output.data, null);
  await h.update({ revision: 1 });
  const badRecord = clone(fixtures.today); badRecord.time_buckets[1].records[0].emotions = null;
  await h.answer(1, badRecord);
  assert.equal(h.output.error, true);
});
