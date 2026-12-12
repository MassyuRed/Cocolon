const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const Renderer = require('react-test-renderer');
const babel = require('@babel/core');
const { act } = Renderer;
const root = path.resolve(__dirname, '..');
const projection = JSON.parse(JSON.stringify(require('./fixtures/analysis-watashi-map-v2-synthetic.json').cases.find(x => x.projection.nodes.length >= 2).projection));
projection.projection_of = 'artifact:00000000000000000000000000000065@1';
const semantic = require('./fixtures/analysis-semantic-map-v3-synthetic.json');
const contract = require('../components/selfStructure/cumulativeMapContract');
const copy = x => JSON.parse(JSON.stringify(x));
const owner = '00000000-0000-0000-0000-000000000001';
const id = p => { const s=p.projection_of.split(':')[1].split('@')[0]; return `${s.slice(0,8)}-${s.slice(8,12)}-${s.slice(12,16)}-${s.slice(16,20)}-${s.slice(20)}`; };
const counts = { profile:'cumulative.v1', source_count:5, processed_count:5, mapped_count:5, unparsed_count:0, excluded_count:0, stale_supplement_count:0 };
function latest(p=projection) { return { status:'ok', reason:'up_to_date', has_visible_content:true, source_profile:'cumulative.v1',
  report_id:id(p), generated_at:'2026-11-01T00:00:00Z', meta:p, map_context:counts }; }
function row(month='2026-10-01', p=projection) { return { id:id(p), snapshot_month:month, source_profile:'cumulative.v1',
  content_json:{watashiMap:p,map_context:counts}, generated_at:'2026-10-10T00:00:00Z',captured_at:'2026-10-10T00:00:00Z' }; }
function planMap(tier, withFigure = true) {
  const map = copy(semantic);
  const refs = withFigure ? ['n1', 'n3'] : [];
  map.overview.primary_structures = [{ title: '先に約束したこと',
    description: tier === 'free' ? '先に約束したことを守れる範囲を選びます。' : '提出が先の日は、資料の確認だけを引き受けました。',
    scope: 'in_this_record', node_refs: refs }];
  map.nodes = map.nodes.filter(node => refs.includes(node.node_ref));
  map.edges = map.edges.filter(edge => refs.includes(edge.from_ref) && refs.includes(edge.to_ref));
  map.accessibility_linear_order = refs;
  return map;
}
const scopedPlan = tier => ({ map_subscription_tier: tier, map_plan_scoped: true });
function downgrade(p) {
  return { ...copy(projection), projection_of:p.projection_of, period_label:p.period_label,
    period_comparison:{state:'NO_PREVIOUS',reason_codes:[],safe_change_kinds:[]},
    nodes:p.nodes.map(n=>({node_ref:n.node_ref,node_kind:'ATTENTION_OR_THOUGHT',
      visible_label:`読み取り：${n.title}\n${n.summary}\n${n.explanation}`,evidence_badge_count:n.evidence_badge_count})),
    edges:[],annotation_badges:[],unknown_gaps:[],conflict_badges:[],
    accessibility_linear_order:p.accessibility_linear_order };
}
const requestedRenderer = opts => opts.headers?.['X-Watashi-Map-Renderer'];
function deferred() { let resolve,reject; const promise=new Promise((r,j)=>{resolve=r;reject=j;}); return {promise,resolve,reject}; }
function button(render,label) { return render.root.findAllByType('TouchableOpacity').find(n=>n.findAllByType('Text').some(t=>String(t.props.children).includes(label))); }
function harness(get, premiumUiEnabled = true, pdfBridge = null, fileSystem = null) {
  const auth={session:{user:{id:owner}}}, plan={tier:'plus',loading:false,ownerId:owner}, calls=[];
  const alerts=[];
  const modules=new Map(), focus={value:true}, appListeners=new Set();
  const appState={currentState:'active',addEventListener:(event,listener)=>{appListeners.add(listener);return {remove:()=>appListeners.delete(listener)};}};
  const native={AppState:appState,Platform:{OS:'ios'},View:'View',Text:'Text',TextInput:'TextInput',ScrollView:'ScrollView',TouchableOpacity:'TouchableOpacity',ActivityIndicator:'ActivityIndicator',SafeAreaView:'SafeAreaView',
    useWindowDimensions: () => ({ width: 390, height: 800, fontScale: 1 }),
    Modal: props=>props.visible ? React.createElement('ModalContent',props,props.children) : null,
    FlatList: props=>React.createElement('FlatList',props,props.data.map(item=>React.createElement(React.Fragment,{key:props.keyExtractor(item)},props.renderItem({item})))),
    StyleSheet:{create:x=>x},Alert:{alert(...args){alerts.push(args);}},NativeModules:{},Linking:{},Share:{},RefreshControl:'RefreshControl'};
  const api={ apiGet:async(url,opts)=>{calls.push(['GET',url,opts]);return get(url,opts);},
    apiPost:async(url,body,opts)=>{calls.push(['POST',url,opts]);return {};}};
  function load(file) {
    const f=path.resolve(root,file); if(modules.has(f)) return modules.get(f).exports;
    const code=babel.transformSync(fs.readFileSync(f,'utf8'),{filename:f,babelrc:false,configFile:false,
      presets:[require.resolve('@babel/preset-react')],plugins:[require.resolve('@babel/plugin-transform-modules-commonjs')]}).code;
    const m={exports:{}};modules.set(f,m);
    const req=name=>{
      if(name==='react')return React;
      if(name==='react-native')return native;
      if(name==='react-native-file-access' && fileSystem)return {FileSystem:fileSystem};
      if(name==='@react-navigation/native')return {useIsFocused:()=>focus.value};
      if(name==='react-native-svg')return {__esModule:true,default:'Svg',Path:'Path'};
      if(name==='react-native-safe-area-context')return {SafeAreaView:'SafeAreaView',SafeAreaProvider:'SafeAreaProvider',useSafeAreaInsets:()=>({})};
      if(name.includes('react-native-vector-icons'))return ()=>null;
      if(name.startsWith('.')) {
        let target=path.resolve(path.dirname(f),name);if(!target.endsWith('.js'))target+='.js';
        if(target.endsWith('/AuthContext.js'))return {useAuth:()=>auth};
        if(target.endsWith('/SubscriptionContext.js'))return {useSubscription:()=>plan};
        if(target.endsWith('/lib/subscriptionUiAvailability.js'))return {PREMIUM_UI_ENABLED:premiumUiEnabled};
        if(target.endsWith('/theme/ThemeContext.js'))return {useTheme:()=>({colors:{},themeName:'light'})};
        if(target.endsWith('/lib/apiClient.js'))return api;
        if(pdfBridge && target.endsWith('/features/analysis/shareAnalysisPdf.js'))return pdfBridge;
        if(target.endsWith('/lib/supabase.js')||target.endsWith('/lib/user.js'))return {};
        if(target.endsWith('/ui/applyTypographyTokens.js'))return {applyTypographyTokens:x=>x};
        if(target.endsWith('/screens/analysisReport/KokoroWeatherTimeline.js'))return ()=>null;
        if(target.endsWith('/components/CocolonBackButton.js'))return ()=>null;
        if(target.endsWith('/components/CocolonPressable.js'))return 'Pressable';
        if(target.endsWith('/components/CocolonButton.js'))return props=>React.createElement('TouchableOpacity',
          {...props,disabled:!!props.disabled||!!props.loading},React.createElement('Text',null,props.children??props.title));
        return load(path.relative(root,target));
      }
      return require(name);
    };
    Function('require','module','exports',code)(req,m,m.exports);return m.exports;
  }
  return {auth,plan,calls,alerts,load,focus,native,setAppState:next=>{appState.currentState=next;for(const listener of appListeners)listener(next);}};
}

test('map comparison exports only the explicitly chosen saved version and stops on lost access', async () => {
  const archived = planMap('plus');
  const current = planMap('plus');
  archived.overview.primary_structures[0].description = '月次の本文';
  current.overview.primary_structures[0].description = '現在の本文';
  current.projection_of = 'artifact:00000000000000000000000000000066@1';
  const month = '2026-11-01';
  const asked = [], shared = [], pending = deferred();
  const h = harness(async url => url.includes('/reports/')
    ? { item: row(month, archived), ...scopedPlan('plus') }
    : { ...latest(current), ...scopedPlan('plus') }, false, {
    saveAnalysisPdf: async options => { asked.push(['save', options.html]); return options.canShare(); },
    shareAnalysisPdf: async options => {
      asked.push(['share', options.html]);
      await pending.promise;
      if (options.canShare()) shared.push(options.html);
      return !!shared.length;
    },
  });
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const props = { reportId: id(archived), month };
  const element = () => React.createElement(Screen, props);
  let view;
  await act(async () => { view = Renderer.create(element()); });
  await act(async () => button(view, '現在のマップと見比べる').props.onPress());
  await act(async () => button(view, '当時のマップのPDF').props.onPress());
  assert.deepEqual(asked, []);
  const buttons = () => h.alerts.at(-1)[2];
  await act(async () => buttons().find(option => option.text === 'PDFを保存').onPress());
  assert.equal(asked[0][0], 'save');
  assert.match(asked[0][1], /月次の本文/);
  assert.doesNotMatch(asked[0][1], /現在の本文/);
  await act(async () => button(view, '現在のマップのPDF').props.onPress());
  await act(async () => buttons().find(option => option.text === 'PDFで共有').onPress());
  assert.equal(asked[1][0], 'share');
  assert.match(asked[1][1], /現在の本文/);
  assert.doesNotMatch(asked[1][1], /月次の本文/);
  h.plan.tier = 'free';
  await act(async () => view.update(element()));
  await act(async () => pending.resolve());
  assert.deepEqual(shared, []);
  assert.equal(button(view, 'わたしマップをPDF保存'), undefined);
  await act(async () => view.unmount());
});

for (const [action, os] of [['PDFで共有', 'ios'], ['PDFを保存', 'android']]) {
  test(`${action} cannot hand off an old current map PDF after leaving and returning to the map`, async () => {
    const saved = planMap('plus');
    const converted = deferred();
    const calls = [];
    const h = harness(async () => ({ ...latest(saved), ...scopedPlan('plus') }), false, null, {
      stat: async () => ({ size: 128 }),
      unlink: async path => { calls.push(['unlink', path]); },
      cpExternal: async path => { calls.push(['copy', path]); },
    });
    h.native.Platform = { OS: os, Version: 35 };
    h.native.NativeModules = {
      RNHTMLtoPDF: { convert: async ({ html, fileName }) => {
        assert(html.includes(saved.overview.primary_structures[0].description));
        const filePath = `/private/cache/${fileName}.pdf`;
        calls.push(['convert', filePath]);
        await converted.promise;
        return { filePath };
      } },
      RNShare: { open: async ({ urls }) => { calls.push(['share', urls[0]]); return { success: true }; } },
    };
    const Map = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    const element = () => React.createElement(Map, { embedded: true });
    let view;
    await act(async () => { view = Renderer.create(element()); });
    const exportPdf = async () => {
      await act(async () => button(view, 'わたしマップをPDF保存').props.onPress());
      await act(async () => h.alerts.at(-1)[2].find(option => option.text === action).onPress());
    };
    await exportPdf();
    const [[, staleFile]] = calls;
    const reads = h.calls.length;
    h.focus.value = false;
    await act(async () => view.update(element()));
    assert.equal(button(view, 'わたしマップをPDF保存'), undefined);
    h.focus.value = true;
    await act(async () => view.update(element()));
    assert.equal(h.calls.length, reads, 'the same current saved map is reused');
    await act(async () => converted.resolve());
    assert.deepEqual(calls, [['convert', staleFile], ['unlink', staleFile]]);
    assert.equal(h.alerts.filter(([title]) => title === 'PDFを保存しました').length, 0);
    await exportPdf();
    assert.deepEqual(calls.slice(2).map(([kind]) => kind),
      ['convert', os === 'ios' ? 'share' : 'copy', 'unlink'], 'an explicit request after returning works');
    await act(async () => view.unmount());
  });
}

test('the monthly viewer exports the overview and saved relationships from an unscoped semantic map', async () => {
  const archived = copy(semantic);
  const stored = row('2026-10-01', archived);
  const exported = [];
  const h = harness(async (url, options) => {
    assert.equal(url, `/self-structure/reports/${stored.id}?month=${stored.snapshot_month}`);
    assert.equal(options.expectedUserId, owner);
    assert.equal(requestedRenderer(options), 'semantic.v3');
    return { item: stored, map_subscription_tier: 'plus', map_plan_scoped: false };
  }, false, {
    saveAnalysisPdf: async ({ html }) => { exported.push(html); return true; },
    shareAnalysisPdf: async ({ html }) => { exported.push(html); return true; },
  });
  const Viewer = h.load('screens/SelfStructureReportViewerScreen.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Viewer, { report: stored })); });
  await act(async () => view.root.findByProps({ testID: 'semantic-items-toggle' }).props.onPress());
  const shown = JSON.stringify(view.toJSON());
  for (const edge of archived.edges) assert(shown.includes(edge.label));
  for (const action of ['PDFを保存', 'PDFで共有']) {
    await act(async () => button(view, 'わたしマップをPDF保存').props.onPress());
    await act(async () => h.alerts.at(-1)[2].find(option => option.text === action).onPress());
  }
  assert.equal(exported.length, 2);
  for (const html of exported) {
    assert(html.includes(archived.overview.summary));
    assert.match(html, /class="map-(graph|pair) pdf-block"/);
    for (const node of archived.nodes) assert(html.includes(node.title));
    for (const edge of archived.edges) assert(html.includes(edge.label));
  }
  assert.equal(h.calls.filter(([method]) => method === 'GET').length, 1);
  await act(async () => view.unmount());
});

test('unscoped PDF preserves isolated saved items without shrinking a tall diagram', () => {
  const archived = { ...copy(semantic), edges: [], nodes: Array.from({ length: 24 }, (_, i) => ({
    ...semantic.nodes[0], node_ref: `n${i + 1}`, title: `保存した記録${i + 1}`,
  })) };
  archived.accessibility_linear_order = archived.nodes.map(node => node.node_ref);
  const h = harness(() => ({}));
  const { buildWatashiMapPdfDocument } = h.load('components/selfStructure/watashiMapPdfDocument.js');
  const html = buildWatashiMapPdfDocument(row('2026-10-01', archived));
  assert.doesNotMatch(html, /class="map-graph pdf-block"/);
  assert.equal((html.match(/class="map-relation pdf-block"/g) || []).length, archived.nodes.length);
  for (const node of archived.nodes) assert(html.includes(node.title));
});

test('dense saved maps keep unbroken relation labels inside printable columns', () => {
  const map = planMap('plus');
  map.nodes.push(copy(semantic.nodes.find(node => node.node_ref === 'n2')));
  map.accessibility_linear_order.push('n2');
  map.overview.primary_structures[0].node_refs = map.accessibility_linear_order;
  map.nodes.forEach((node, i) => { node.title = String(i + 1) + 'W'.repeat(79); });
  const label = 'W'.repeat(80);
  map.edges[0].label = label;
  map.edges.push({ ...map.edges[0], edge_ref: 'e99', from_ref: 'n3', to_ref: 'n2' });
  const h = harness(() => ({}));
  const { buildWatashiMapPdfDocument } = h.load('components/selfStructure/watashiMapPdfDocument.js');
  const html = buildWatashiMapPdfDocument({ ...row('2026-11-01', map), ...scopedPlan('plus') });
  assert.match(html, /<div class="map-pair pdf-block">/);
  assert.match(html, /\.map-pair \{[^}]*grid-template-columns: minmax\(0, 1fr\) minmax\(0, 0\.95fr\) minmax\(0, 1fr\)/);
  assert.match(html, /\.map-pair \{[^}]*overflow-wrap: break-word/);
  assert(html.includes(label));
  for (const node of map.nodes) assert(html.includes(node.title));
});

test('long Watashi Map PDFs keep readable complete diagrams for each group', () => {
  const h = harness(() => ({}));
  const { buildWatashiMapPdfDocument } = h.load('components/selfStructure/watashiMapPdfDocument.js');
  const map = { ...copy(semantic), nodes: [], edges: [], accessibility_linear_order: [] };
  const topics = ['手芸教室', '展示案内', '自転車講習'];
  const structures = topics.map(topic => {
    const node_refs = Array.from({ length: 3 }, (_, i) => {
      const ref = `n${map.nodes.length + 1}`;
      const title = `${topic}で返事をした記録${i + 1}`;
      map.nodes.push({ ...semantic.nodes[0], node_ref: ref, title });
      return ref;
    });
    for (let i = 0; i < 2; i += 1) {
      const label = `${topic}で担当範囲を聞いて返事をした場面の記録${i + 1}`;
      map.edges.push({ ...semantic.edges[0], edge_ref: `e${map.edges.length + 1}`,
        from_ref: node_refs[i], to_ref: node_refs[i + 1], label });
    }
    map.accessibility_linear_order.push(...node_refs);
    return { title: `${topic}の選び方`, description: `${topic}での返事を比べました。`,
      scope: 'across_records', node_refs };
  });
  for (const scoped of [false, true]) {
    if (scoped) map.overview.primary_structures = structures;
    const source = scoped ? { ...row('2026-11-01', map), ...scopedPlan('plus') } : row('2026-10-01', map);
    const html = buildWatashiMapPdfDocument(source);
    assert.match(html, /@page \{ size: A4; margin: [1-9]\d*mm;/);
    assert.equal((html.match(/class="map-graph pdf-block"/g) || []).length, 3);
    const figures = [...html.matchAll(/<svg class="map-lines"[^>]*>([\s\S]*?)<\/svg>/g)];
    assert.equal(figures.reduce((sum, [, figure]) => sum + (figure.match(/<path d=/g) || []).length, 0), 6);
    assert.doesNotMatch(html, /transform:scale|class="map-pair pdf-block"/);
    for (const item of [...map.nodes.map(node => node.title), ...map.edges.map(edge => edge.label)]) {
      assert(html.includes(item));
    }
    if (scoped) for (const structure of structures) assert(html.includes(structure.description));
  }
});

test('compact saved map PDF graphs wrap unbroken node titles and relation labels inside their boxes', () => {
  const map = planMap('plus');
  const title = 'M'.repeat(48);
  const label = 'W'.repeat(48);
  map.nodes[0].title = title;
  map.edges[0].label = label;
  const h = harness(() => ({}));
  const { buildWatashiMapPdfDocument } = h.load('components/selfStructure/watashiMapPdfDocument.js');
  const html = buildWatashiMapPdfDocument({ ...row('2026-11-01', map), ...scopedPlan('plus') });
  assert.match(html, /<figure class="map-graph pdf-block"/);
  assert.match(html, /\.map-node, \.map-edge \{[^}]*grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(html, /\.map-node, \.map-edge, \.map-pair \{[^}]*overflow-wrap: break-word/);
  assert(html.includes(title));
  assert(html.includes(label));
});

test('the current Plus Map PDF keeps each crowded relation label between its actual endpoints', async () => {
  const saved = planMap('plus');
  const names = ['返答前に作業時間を確かめる', '前日に連絡を引き受けた',
    '当日は連絡を断った', '別の日は資料確認だけにした'];
  const relationships = [
    [1, 2, '間に合うと判断した'], [1, 3, '時間を確保できなかった'],
    [2, 4, '時間が足りなければ役割を絞る'], [3, 4, '連絡をしなくても資料だけは確認する'],
  ];
  saved.nodes = names.map((title, i) => ({ ...semantic.nodes[0], node_ref: `n${i + 1}`,
    title, node_kind: i ? 'CHOICE_OUTPUT' : 'SELF_POSITION', perspective: 'SELF' }));
  saved.accessibility_linear_order = saved.nodes.map(node => node.node_ref);
  saved.overview.primary_structures[0] = { title: '引き受ける範囲', scope: 'across_records',
    description: '返答までに確かめられた時間に応じて、引き受ける範囲を変えていました。',
    node_refs: saved.accessibility_linear_order };
  saved.edges = relationships.map(([from, to, label], i) => ({ edge_ref: `e${i + 1}`,
    from_ref: `n${from}`, to_ref: `n${to}`, label, explanation: label,
    relation_kind: from === 1 ? 'CRITERION_EXPRESSION' : 'CONTEXT_CONTRAST' }));
  const exported = [];
  const h = harness(async () => ({ ...latest(saved), ...scopedPlan('plus') }), false, {
    saveAnalysisPdf: async ({ html }) => { exported.push(html); return true; },
  });
  const Map = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Map, { embedded: true })); });
  await act(async () => button(view, 'わたしマップをPDF保存').props.onPress());
  await act(async () => h.alerts.at(-1)[2].find(option => option.text === 'PDFを保存').onPress());
  assert.equal(exported.length, 1);
  const [html] = exported;
  const pairs = [...html.matchAll(/<div class="map-pair pdf-block">([\s\S]*?)<\/div>\s*<span>([^<]*)<\/span><\/div>/g)];
  assert.equal(pairs.length, relationships.length);
  for (const [i, [from, to, label]] of relationships.entries()) {
    const [, start, end] = pairs[i];
    assert(start.includes(`<span>${names[from - 1]}</span>`));
    assert(start.includes(`${label}<strong>${from === 1 ? '→' : '―'}</strong>`));
    assert.equal(end, names[to - 1]);
    assert.equal(html.split(label).length - 1, 1);
  }
  await act(async () => view.unmount());
});

test('cumulative admission binds profile, counts, artifact id and projection',()=>{
  assert.equal(contract.checkedCurrentResult(latest()).id,id(projection));
  for(const bad of [ {...latest(),source_profile:'period.v1'}, {...latest(),report_id:'bad'},
    {...latest(),map_context:{...counts,source_count:NaN}}, {...latest(),map_context:{...counts,source_count:4}} ]) {
    assert.throws(()=>contract.checkedCurrentResult(bad));
  }
  assert.equal(contract.checkedCurrentResult({ ...latest(), map_subscription_tier: null }).id, id(projection));
  assert.throws(() => contract.checkedCurrentResult({ ...latest(), map_subscription_tier: null, map_plan_scoped: true }));
});

test('Plus reads the common full map and acknowledges only its displayed identity',async()=>{
  const h=harness(async()=>latest());const View=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;const seen=[];
  let view;await act(async()=>{view=Renderer.create(React.createElement(View,{onLatestSeenVersion:x=>seen.push(x),embedded:true,hideHeader:true}));});
  assert(JSON.stringify(view.toJSON()).includes('watashi-map-v2'));
  assert.equal(view.root.findAllByType('ScrollView').length,0,'embedded map delegates vertical scrolling to its parent');
  assert.deepEqual(seen,[projection.projection_of]);
  assert(h.calls.every(c=>c[2].expectedUserId===owner));
  await act(async()=>view.unmount());
});

test('Free enters the same lock screen from current, monthly and history without loading or marking a saved map', async () => {
  const h = harness(async () => latest());
  h.plan.tier = 'free';
  const Map = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const History = h.load('screens/SelfStructureReportHistoryScreen.js').default;
  const saved = row();
  const plans = [], seen = [];
  for (const [Screen, props] of [[Map, { embedded: true, hideHeader: true }],
    [Map, { reportId: saved.id, month: saved.snapshot_month }], [History, {}]]) {
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Screen, { ...props,
      onOpenSubscription: () => plans.push('plans'), onLatestSeenVersion: version => seen.push(version),
    })); });
    const body = JSON.stringify(view.toJSON());
    assert(body.includes('わたしマップは、有料プランに加入するとご覧いただけます。'));
    assert(!body.includes(projection.nodes[0].visible_label));
    await act(async () => button(view, 'プランを見る').props.onPress());
    await act(async () => view.unmount());
  }
  assert.equal(plans.length, 3);
  assert.deepEqual(seen, []);
  assert.deepEqual(h.calls, []);
});

test('a Free projection from an older API cannot render during a stale Plus session', async () => {
  const free = planMap('free');
  const h = harness(async () => ({ ...latest(free), ...scopedPlan('free') }));
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen)); });
  const body = JSON.stringify(view.toJSON());
  assert(body.includes('わたしマップは、有料プランに加入するとご覧いただけます。'));
  assert(!body.includes(free.overview.primary_structures[0].description));
  assert.equal(h.calls.length, 1);
  await act(async () => view.unmount());
});

test('scoped paid maps show only bound analysis in node and relationship details', async () => {
  for (const tier of ['plus', 'premium']) {
    const map = planMap(tier);
    const [selected] = map.nodes;
    const rawNode = { summary: '11月4日の記録：原文の行動1。',
      explanation: '11月4日の記録：原文の行動1。\n11月8日の記録：原文の行動2。', unknowns: ['原文の未確認事項'] };
    const analyzedNode = { summary: '提出を守れる時間が判断の境目です。',
      explanation: '間に合う日は資料の確認まで引き受けました。\n先に提出を終えた日は連絡まで引き受けています。', unknowns: [] };
    map.overview.summary = '不要な全体要約';
    const structure = map.overview.primary_structures[0];
    structure.description = '先に約束した提出を守れる範囲を選んでいます。' + structure.description;
    const edge = map.edges[0];
    const analyticalEdge = '期限の余裕によって、引き受けた手伝いの範囲が変わっています。';
    const oldEdgeExplanation = '11月4日の記録：関係の原文1。\n11月8日の記録：関係の原文2。';
    const isolated = copy(semantic.nodes.find(node => node.node_ref === 'n4'));
    const related = copy(semantic.nodes.find(node => node.node_ref === 'n7'));
    map.nodes.push(isolated, related);
    map.edges.push(copy(semantic.edges.find(item => item.to_ref === related.node_ref)));
    map.accessibility_linear_order = [...map.accessibility_linear_order, isolated.node_ref, related.node_ref];
    structure.node_refs = [...structure.node_refs, isolated.node_ref, related.node_ref];
    const stored = row('2026-10-01', map);
    const h = harness(async url => url.includes('/reports/')
      ? { item: stored, ...scopedPlan(tier) } : { ...latest(map), ...scopedPlan(tier) });
    h.plan.tier = tier;
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    for (const props of [{}, { reportId: stored.id, month: stored.snapshot_month }]) {
      Object.assign(selected, props.reportId ? analyzedNode : rawNode);
      edge.explanation = props.reportId ? analyticalEdge : oldEdgeExplanation;
      let view;
      await act(async () => { view = Renderer.create(React.createElement(Screen, props)); });
      assert(view.root.findByProps({ testID: 'semantic-map-graph' }));
      const toggles = view.root.findAllByProps({ testID: 'semantic-structure-toggle-0' });
      assert.equal(toggles.length, tier === 'premium' ? 1 : 0);
      if (toggles.length) assert.equal(toggles[0].props.accessibilityState.expanded, true);
      assert.equal(view.root.findAllByProps({ testID: `semantic-node-${isolated.node_ref}` }).length, 0);
      assert(view.root.findByProps({ testID: `semantic-node-${related.node_ref}` }));
      const node = view.root.findByProps({ testID: 'semantic-node-n1' });
      assert.match(node.props.accessibilityLabel, /詳しい説明を開く/);
      assert.doesNotMatch(node.props.accessibilityLabel, /訂正/);
      assert.equal(node.props.onLongPress, undefined);
      await act(async () => node.props.onPress());
      const modal = view.root.findByType('ModalContent');
      const detail = modal.findAllByType('Text').map(node => node.props.children);
      assert.equal(detail.filter(value => value === (props.reportId ? analyzedNode.explanation : structure.description)).length, 1);
      if (props.reportId) {
        assert(detail.includes(analyzedNode.summary));
        assert(!detail.includes(structure.description));
      }
      const rendered = JSON.stringify(view.toJSON());
      for (const raw of [rawNode.summary, rawNode.unknowns[0], map.overview.summary]) {
        assert(!rendered.includes(raw));
      }
      assert.equal(view.root.findAllByProps({ testID: 'semantic-overview-open' }).length, 0);
      assert.equal(view.root.findAllByProps({ testID: 'semantic-correction-open' }).length, 0);
      assert.equal(view.root.findAllByProps({ testID: 'analysis-map-correction-dialog' }).length, 0);
      assert.equal(view.root.findAllByProps({ testID: 'semantic-if-open' }).length, tier === 'premium' && !props.reportId ? 1 : 0);
      await act(async () => modal.props.onRequestClose());
      await act(async () => view.root.findByProps({ testID: `semantic-edge-${edge.edge_ref}` }).props.onPress());
      const edgeDetail = view.root.findByType('ModalContent').findAllByType('Text').map(node => node.props.children);
      assert(edgeDetail.includes(props.reportId ? analyticalEdge : structure.description));
      assert(!edgeDetail.includes(oldEdgeExplanation));
      await act(async () => view.unmount());
    }
  }
});

test('scoped paid maps keep a single-scene conclusion without a graph or an isolated history entry', async () => {
  for (const tier of ['plus', 'premium']) {
    const map = planMap(tier);
    map.edges = [];
    const [first] = map.nodes;
    first.title = '会議の資料を調べた。';
    first.summary = first.explanation = '会議の資料を調べた。返事の予定を確認した。';
    map.overview.primary_structures[0].node_refs = [first.node_ref];
    map.overview.summary = first.explanation;
    const h = harness(async () => ({ ...latest(map), ...scopedPlan(tier) }));
    h.plan.tier = tier;
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Screen)); });
    const body = JSON.stringify(view.toJSON());
    assert(body.includes(map.overview.primary_structures[0].description));
    assert(!body.includes(first.title));
    for (const testID of ['semantic-structure-toggle-0', 'semantic-items-toggle', 'semantic-overview-open', 'semantic-map-graph']) {
      assert.equal(view.root.findAllByProps({ testID }).length, 0);
    }
    await act(async () => view.unmount());
  }
});

test('scoped current and monthly reads keep identity when no primary structure is supported', async () => {
  const message = '現時点の記録からは、選び方を支える条件をまだ確かめられていません。';
  const map = planMap('free', false);
  map.overview.primary_structures = [];
  map.overview.summary = message;
  const month = '2026-10-01';
  const stored = row(month, map);
  for (const tier of ['plus', 'premium']) {
    const current = { ...latest(map), ...scopedPlan(tier) };
    assert.equal(contract.checkedCurrentResult(current).id, stored.id);
    assert.throws(() => contract.checkedCurrentResult({ ...current, meta: { ...map,
      nodes: semantic.nodes, accessibility_linear_order: semantic.accessibility_linear_order } }));
    const h = harness(async url => url.includes('/reports/') ? { item: stored, ...scopedPlan(tier) } : current);
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Screen, { reportId: stored.id, month })); });
    assert(view.root.findAllByType('Text').some(node => node.props.children === message));
    await act(async () => button(view, '現在のマップと見比べる').props.onPress());
    assert.equal(view.root.findAllByType('Text').filter(node => node.props.children === message).length, 2);
    for (const testID of ['semantic-overview-open', 'semantic-overview-correction', 'semantic-map-graph', 'semantic-items-toggle']) {
      assert.equal(view.root.findAllByProps({ testID }).length, 0);
    }
    await act(async () => view.unmount());
  }
});

test('only Premium scope can open a grounded structure relationship in current and monthly maps', async () => {
  const map = planMap('premium');
  const first = map.overview.primary_structures[0].title;
  const second = '力を貸したいこと';
  const description = '資料の確認を引き受け、先に約束した提出を優先しました。';
  map.overview.primary_structures.push({ title: second, description: '資料の確認で力を貸しました。',
    scope: 'in_this_record', node_refs: ['n3'] });
  const relation = { kind: 'PRIORITY', first_index: 0, second_index: 1, description };
  map.overview.structure_relations = [relation];
  const current = { ...latest(map), ...scopedPlan('premium') };
  for (const tier of ['free', 'plus']) {
    assert.throws(() => contract.checkedCurrentResult({ ...current, ...scopedPlan(tier) }));
  }
  assert.throws(() => contract.checkedCurrentResult({ ...current, meta: { ...map,
    overview: { ...map.overview, structure_relations: [{ ...relation, second_index: 2 }] } } }));
  const month = '2026-10-01';
  const stored = row(month, map);
  const h = harness(async (url, options) => {
    assert.equal(options.headers['X-Watashi-Map-Structure-Relations'], 'v1');
    return url.includes('/reports/') ? { item: stored, ...scopedPlan('premium') } : current;
  });
  h.plan.tier = 'premium';
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen, { reportId: stored.id, month })); });
  const relations = view.root.findByProps({ testID: 'semantic-structure-relations' });
  assert(relations.findAllByType('Text').some(node => node.props.children === description));
  assert(relations.findByProps({ accessibilityLabel: `${first}を${second}より優先した関係` }));
  await act(async () => button(view, '現在のマップと見比べる').props.onPress());
  assert.equal(view.root.findAllByProps({ testID: 'semantic-structure-relations' }).length, 2);
  await act(async () => view.unmount());
});

test('verified Premium can use saved relationships and routes while plan selection remains disabled', async () => {
  const map = planMap('premium');
  map.overview.primary_structures.push({ title: '周りを手伝いたいこと',
    description: '資料を確かめました。', scope: 'in_this_record', node_refs: ['n3'] });
  map.overview.structure_relations = [{ kind: 'PRIORITY', first_index: 0, second_index: 1,
    description: '最初に提出を終えました。' }];
  const h = harness(async () => ({ ...latest(map), ...scopedPlan('premium') }), false);
  h.plan.tier = 'premium';
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen)); });
  assert(JSON.stringify(view.toJSON()).includes(map.overview.primary_structures[0].description));
  assert.equal(view.root.findAllByProps({ testID: 'semantic-structure-relations' }).length, 1);
  assert(view.root.findAllByProps({ testID: 'analysis-if-saved-open' }).length > 0);
  assert(h.calls.every(([, url]) => !url.includes('saved-route-intents')));
  await act(async () => view.unmount());
});

test('the same report id is reread when the server observes a downgrade during a pending refresh', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const premium = planMap('premium');
  const plus = planMap('plus', false);
  plus.overview.primary_structures[0].description = '同じ版をPlusの閲覧範囲で読み直しました。';
  const reread = deferred();
  const h = harness(async url => {
    if (url.endsWith('/latest/status')) return { status: 'ok', has_visible_content: true,
      version_key: plus.projection_of, refresh_status: 'running', map_subscription_tier: 'plus' };
    if (url.includes('ensure=false')) return reread.promise;
    return { ...latest(premium), ...scopedPlan('premium'), refresh_status: 'queued' };
  });
  h.plan.tier = 'premium';
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen)); });
  assert(JSON.stringify(view.toJSON()).includes(premium.overview.primary_structures[0].description));
  assert(view.root.findAllByProps({ testID: 'analysis-if-saved-open' }).length);
  await act(async () => { t.mock.timers.tick(3000); });
  assert(!JSON.stringify(view.toJSON()).includes(premium.overview.primary_structures[0].description));
  assert.equal(view.root.findAllByProps({ testID: 'analysis-if-saved-open' }).length, 0);
  await act(async () => reread.resolve({ ...latest(plus), ...scopedPlan('plus') }));
  assert.equal(id(premium), id(plus));
  assert(JSON.stringify(view.toJSON()).includes(plus.overview.primary_structures[0].description));
  await act(async () => view.unmount());
});

test('a monthly comparison can never display reports authorized at different tiers', async () => {
  const premium = planMap('premium');
  const free = planMap('free', false);
  const month = '2026-10-01';
  const stored = row(month, premium);
  const h = harness(async url => url.includes('/reports/')
    ? { item: stored, ...scopedPlan('premium') }
    : { ...latest(free), ...scopedPlan('free') });
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen, { reportId: stored.id, month })); });
  assert(JSON.stringify(view.toJSON()).includes(premium.overview.primary_structures[0].description));
  await act(async () => button(view,'現在のマップと見比べる').props.onPress());
  const displayed = JSON.stringify(view.toJSON());
  assert(!displayed.includes(premium.overview.primary_structures[0].description));
  assert(!displayed.includes(free.overview.primary_structures[0].description));
  assert(displayed.includes('わたしマップは、有料プランに加入するとご覧いただけます。'));
  await act(async () => view.unmount());
});

test('a scoped paid reading returns from the background under a fresh entitlement check', async () => {
  const plus = planMap('plus');
  const free = planMap('free', false);
  const reread = deferred();
  let reads = 0;
  const h = harness(async () => ++reads === 1 ? { ...latest(plus), ...scopedPlan('plus') } : reread.promise);
  h.plan.tier = 'plus';
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen)); });
  assert(JSON.stringify(view.toJSON()).includes(plus.overview.primary_structures[0].description));
  await act(async () => h.setAppState('background'));
  await act(async () => h.setAppState('active'));
  assert(!JSON.stringify(view.toJSON()).includes(plus.overview.primary_structures[0].description));
  await act(async () => reread.resolve({ ...latest(free), ...scopedPlan('free') }));
  assert(!JSON.stringify(view.toJSON()).includes(free.overview.primary_structures[0].description));
  assert(JSON.stringify(view.toJSON()).includes('わたしマップは、有料プランに加入するとご覧いただけます。'));
  await act(async () => view.unmount());
});

test('returning to a settled current map in the same foreground reuses the verified report', async () => {
  const plus = planMap('plus');
  const response = { ...latest(plus), ...scopedPlan('plus') };
  const h = harness(async () => response);
  h.plan.tier = 'plus';
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const snapshot = { current: null };
  const seen = [];
  const element = () => React.createElement(Screen, {
    mapReadSnapshot: snapshot, onLatestSeenVersion: version => seen.push(version),
  });
  let view;
  await act(async () => { view = Renderer.create(element()); });
  h.focus.value = false;
  await act(async () => view.update(element()));
  h.focus.value = true;
  await act(async () => view.update(element()));
  assert.equal(h.calls.length, 1);
  assert(JSON.stringify(view.toJSON()).includes(plus.overview.primary_structures[0].description));
  await act(async () => view.unmount());
  await act(async () => { view = Renderer.create(element()); });
  assert.equal(h.calls.length, 1, 'reopening after switching analysis sections keeps the same report');
  assert.deepEqual(seen, [plus.projection_of]);
  await act(async () => view.unmount());
});

test('a newer shared status or a confirmed edit invalidates a verified current map', async () => {
  const previous = copy(projection);
  const next = copy(projection);
  next.projection_of = 'artifact:00000000000000000000000000000066@1';
  next.nodes[0].visible_label = '更新後の表示';
  let response = latest(previous);
  const h = harness(async () => response);
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const snapshot = { current: null };
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen, { mapReadSnapshot: snapshot })); });
  response = latest(next);
  const currentMapStatus = { checkedAt: snapshot.current.startedAt + 1, versionKey: next.projection_of,
    hasContent: true, refreshStatus: null, skipReason: null };
  await act(async () => view.update(React.createElement(Screen, { mapReadSnapshot: snapshot, currentMapStatus })));
  assert.equal(h.calls.length, 2);
  assert(h.calls[1][1].includes('ensure=false'));
  assert(JSON.stringify(view.toJSON()).includes('更新後の表示'));
  response = { ...latest(), has_visible_content: false, report_id: null, meta: null, reason: 'insufficient_input' };
  await act(async () => h.load('lib/emotionRecordChanges.js').notifyEmotionRecordsChanged(owner));
  assert.equal(h.calls.length, 3);
  assert(!JSON.stringify(view.toJSON()).includes('更新後の表示'));
  assert(JSON.stringify(view.toJSON()).includes('分析に必要な情報が足りていません。'));
  await act(async () => h.load('lib/emotionRecordChanges.js').notifyEmotionRecordsChanged('other-owner'));
  assert.equal(h.calls.length, 3);
  await act(async () => view.unmount());
});

test('a map update received during a current read replaces the old result before acknowledging it', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const pending = deferred();
  const next = copy(projection);
  next.projection_of = 'artifact:00000000000000000000000000000066@1';
  next.nodes[0].visible_label = '通知後のマップ';
  const h = harness(async url => url.includes('ensure=true') ? pending.promise : latest(next));
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const snapshot = { current: null };
  const seen = [];
  const element = currentMapStatus => React.createElement(Screen, {
    mapReadSnapshot: snapshot, currentMapStatus, onLatestSeenVersion: version => seen.push(version),
  });
  let view;
  await act(async () => { view = Renderer.create(element()); });
  t.mock.timers.setTime(2000);
  const currentMapStatus = { checkedAt: Date.now(), versionKey: next.projection_of, hasContent: true };
  await act(async () => view.update(element(currentMapStatus)));
  assert.equal(h.calls.length, 1, 'the pending request has not completed');
  await act(async () => pending.resolve(latest(projection)));
  assert.equal(h.calls.length, 2);
  assert(h.calls[1][1].endsWith('?ensure=false&background=true'));
  assert(JSON.stringify(view.toJSON()).includes('通知後のマップ'));
  assert.deepEqual(seen, [next.projection_of]);
  await act(async () => view.unmount());
});

test('a newer access denial prevents a delayed current map from being displayed or marked read', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const pending = deferred();
  const h = harness(async url => {
    if (url.includes('ensure=true')) return pending.promise;
    throw Object.assign(new Error('forbidden'), { status: 403 });
  });
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const seen = [];
  const element = currentMapStatus => React.createElement(Screen, {
    currentMapStatus, onLatestSeenVersion: version => seen.push(version),
  });
  let view;
  await act(async () => { view = Renderer.create(element()); });
  t.mock.timers.setTime(2000);
  await act(async () => view.update(element({ checkedAt: Date.now(), accessDenied: true })));
  await act(async () => pending.resolve(latest(projection)));
  assert.equal(h.calls.length, 2);
  assert(h.calls[1][1].endsWith('?ensure=false&background=true'));
  const shown = JSON.stringify(view.toJSON());
  assert(!shown.includes(projection.nodes[0].visible_label));
  assert(shown.includes('現在の閲覧範囲を確認して、再取得してください。'));
  assert.deepEqual(seen, []);
  await act(async () => view.unmount());
});

test('month comparison fetches current separately and preserves the captured projection',async()=>{
  const stored=row();const before=JSON.stringify(stored);const h=harness(async url=>url.includes('/reports/')?{item:stored}:latest());
  const View=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;let view;
  await act(async()=>{view=Renderer.create(React.createElement(View,{reportId:stored.id,month:stored.snapshot_month}));});
  await act(async()=>button(view,'現在のマップと見比べる').props.onPress());
  const body=JSON.stringify(view.toJSON());assert(body.includes('当時：'));assert(body.includes('現在'));
  assert.equal(JSON.stringify(stored),before);
  assert(h.calls.some(c=>c[1].includes('month=2026-10-01')));
  assert(h.calls.some(c=>c[1].includes('/latest?ensure=true')));
  for (const [, url, options] of h.calls) {
    assert.equal(options?.headers?.['X-Watashi-Map-Retained-Read'], url.includes('/latest?') ? 'v1' : undefined);
  }
  assert(!button(view,'再取得'),'a successful comparison does not need a retry');
  assert(h.calls.every(c=>!c[1].includes('force=true')),'monthly comparison never forces a fresh analysis');
  assert.equal(JSON.stringify(stored),before);
  await act(async()=>view.unmount());
});

test('a month comparison keeps the captured map readable when the current analysis is unavailable', async () => {
  const stored = row();
  const empty = { ...latest(), report_id: null, has_visible_content: false, meta: null,
    content_text: null, map_context: null, refresh_status: 'failed', skip_reason: 'analysis_primary_structure_unavailable' };
  const h = harness(async url => url.includes('/reports/') ? { item: stored } : empty);
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen, { reportId: stored.id, month: stored.snapshot_month })); });
  await act(async () => button(view, '現在のマップと見比べる').props.onPress());
  const body = JSON.stringify(view.toJSON());
  assert(body.includes(projection.nodes[0].visible_label));
  assert(body.includes('分析に必要な情報が足りていません。'));
  assert(!button(view, '更新を再試行'));
  assert(h.calls.every(([, url]) => !url.includes('force=true')));
  await act(async () => view.unmount());
});

test('a newer confirmed current Map updates a monthly comparison without reading or regenerating the saved month', async () => {
  const past = copy(projection);
  past.nodes[0].visible_label = '前月の確定した分析';
  const first = copy(projection);
  first.projection_of = 'artifact:00000000000000000000000000000066@1';
  first.nodes[0].visible_label = '古い現在の分析';
  const next = copy(projection);
  next.projection_of = 'artifact:00000000000000000000000000000067@1';
  next.nodes[0].visible_label = '更新された現在の分析';
  const stored = row('2026-10-01', past);
  const h = harness(async url => {
    if (url.includes('/reports/')) return { item: stored };
    return latest(url.includes('ensure=false') ? next : first);
  });
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const month = { reportId: stored.id, month: stored.snapshot_month };
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen, month)); });
  await act(async () => button(view, '現在のマップと見比べる').props.onPress());
  assert(JSON.stringify(view.toJSON()).includes('古い現在の分析'));
  const before = h.calls.length;
  const status = { checkedAt: Date.now() + 1, hasContent: true, versionKey: next.projection_of };
  await act(async () => view.update(React.createElement(Screen, { ...month, currentMapStatus: status })));
  const visible = JSON.stringify(view.toJSON());
  assert(visible.includes('更新された現在の分析'));
  assert(visible.includes('前月の確定した分析'));
  assert(!visible.includes('古い現在の分析'));
  assert.deepEqual(h.calls.slice(before).map(([verb, url]) => [verb, url]), [
    ['GET', '/self-structure/latest?ensure=false&background=true'],
  ]);
  const reads = h.calls.length;
  const denied = { checkedAt: Date.now() + 1, accessDenied: true };
  await act(async () => view.update(React.createElement(Screen, { ...month, currentMapStatus: denied })));
  const deniedView = JSON.stringify(view.toJSON());
  assert(!deniedView.includes('更新された現在の分析'));
  assert(!deniedView.includes('前月の確定した分析'));
  assert(deniedView.includes('現在の閲覧範囲を確認して'));
  assert.equal(h.calls.length, reads);
  await act(async () => view.unmount());
});

test('a monthly comparison does not acknowledge an older read after the current Map changes', async t => {
  const past = planMap('plus');
  const older = planMap('plus');
  const next = planMap('plus');
  past.overview.primary_structures[0].description = '月次に保存した本文';
  older.overview.primary_structures[0].description = '前回の現在版の本文';
  next.overview.primary_structures[0].description = '更新された現在版の本文';
  past.nodes[0].title = '月次に保存した選択';
  older.nodes[0].title = '前回の現在版の選択';
  next.nodes[0].title = '更新された現在版の選択';
  older.projection_of = 'artifact:00000000000000000000000000000066@1';
  next.projection_of = 'artifact:00000000000000000000000000000067@1';
  const stored = row('2026-10-01', past);
  const initial = deferred(), confirmed = deferred();
  const seen = [], exports = [];
  const h = harness(async url => {
    if (url.includes('/reports/')) return { item: stored, ...scopedPlan('plus') };
    if (url.includes('ensure=false')) return confirmed.promise;
    return initial.promise;
  }, false, {
    saveAnalysisPdf: async ({ html, canShare }) => {
      if (!canShare()) return false;
      exports.push(html);
      return true;
    },
  });
  const Screen = h.load('screens/SelfStructureReportViewerScreen.js').default;
  const props = { report: stored, onLatestSeenVersion: version => seen.push(version) };
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen, props)); });
  t.after(async () => act(async () => view.unmount()));
  await act(async () => button(view, '現在のマップと見比べる').props.onPress());

  const status = { checkedAt: Date.now() + 1, hasContent: true, versionKey: next.projection_of, tier: 'plus' };
  await act(async () => view.update(React.createElement(Screen, { ...props, currentMapStatus: status })));
  await act(async () => initial.resolve({ ...latest(older), ...scopedPlan('plus') }));
  assert.deepEqual(seen, []);
  assert.match(JSON.stringify(view.toJSON()), /月次に保存した本文/);
  assert.doesNotMatch(JSON.stringify(view.toJSON()), /前回の現在版の本文/);
  assert.equal(button(view, '現在のマップのPDF'), undefined);

  await act(async () => confirmed.resolve({ ...latest(next), ...scopedPlan('plus') }));
  assert.deepEqual(seen, [next.projection_of]);
  const accepted = JSON.stringify(view.toJSON());
  assert.match(accepted, /月次に保存した本文/);
  assert.match(accepted, /更新された現在版の本文/);
  assert.doesNotMatch(accepted, /前回の現在版の本文/);
  assert.equal(h.calls.filter(([, url]) => url.includes('ensure=false')).length, 1);
  await act(async () => button(view, '現在のマップのPDF').props.onPress());
  await act(async () => h.alerts.at(-1)[2].find(option => option.text === 'PDFを保存').onPress());
  assert.equal(exports.length, 1);
  assert.match(exports[0], /更新された現在版の本文/);
  assert.match(exports[0], /更新された現在版の選択/);
  assert.doesNotMatch(exports[0], /月次に保存した|前回の現在版の/);
});

test('a monthly comparison follows refresh status changes for the same saved map', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const past = copy(projection);
  past.nodes[0].visible_label = '月次の確定した分析';
  const current = copy(projection);
  current.projection_of = 'artifact:00000000000000000000000000000066@1';
  current.nodes[0].visible_label = '現在の保存済みの分析';
  const stored = row('2026-10-01', past);
  let exported = '';
  const h = harness(async url => {
    if (url.includes('/reports/')) return { item: stored };
    if (url.endsWith('/latest/status')) return {
      status: 'ok', has_visible_content: true, version_key: current.projection_of,
    };
    return latest(current);
  }, false, { saveAnalysisPdf: async ({ html }) => { exported = html; return true; } });
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const month = { reportId: stored.id, month: stored.snapshot_month };
  const status = refreshStatus => ({ checkedAt: Date.now() + 1, hasContent: true,
    versionKey: current.projection_of, refreshStatus });
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen, month)); });
  t.after(async () => act(async () => view.unmount()));
  await act(async () => button(view, '現在のマップと見比べる').props.onPress());
  const before = h.calls.length;
  await act(async () => button(view, '現在のマップのPDF').props.onPress());
  const saveBeforeRefresh = h.alerts.at(-1)[2].find(option => option.text === 'PDFを保存').onPress;

  await act(async () => view.update(React.createElement(Screen, { ...month, currentMapStatus: status('queued') })));
  const notices = () => view.root.findAllByType('Text').map(node => [node.props.children].flat().join(''));
  let visible = JSON.stringify(view.toJSON());
  assert(notices().includes('現在のわたしマップを更新中です。保存したマップを先に表示しています。'));
  assert(visible.includes('月次の確定した分析') && visible.includes('現在の保存済みの分析'));
  assert.equal(h.calls.length, before);
  await act(async () => saveBeforeRefresh());
  assert.equal(exported, '');
  await act(async () => button(view, '現在のマップのPDF').props.onPress());
  assert.equal(h.alerts.at(-1)[1], '更新前に保存したマップ');
  await act(async () => h.alerts.at(-1)[2].find(option => option.text === 'PDFを保存').onPress());
  assert.match(exported, /更新前に保存したマップ/);
  assert.match(exported, /現在の保存済みの分析/);
  assert.doesNotMatch(exported, /月次の確定した分析/);

  await act(async () => { t.mock.timers.tick(3000); });
  visible = JSON.stringify(view.toJSON());
  assert(!visible.includes('更新中です。'));
  assert(visible.includes('月次の確定した分析') && visible.includes('現在の保存済みの分析'));
  await act(async () => { t.mock.timers.tick(3000); });
  assert.deepEqual(h.calls.slice(before).map(([verb, url]) => [verb, url]), [
    ['GET', '/self-structure/latest/status'],
  ]);

  await act(async () => view.update(React.createElement(Screen, { ...month, currentMapStatus: status('failed') })));
  visible = JSON.stringify(view.toJSON());
  assert(visible.includes('更新結果を取得できませんでした。再取得で確認できます。'));
  assert(visible.includes('月次の確定した分析') && visible.includes('現在の保存済みの分析'));
  assert.equal(h.calls.length, before + 1);
});

test('month comparison puts both saved readings before the comparison controls, metadata and update status', async t => {
  const past = copy(semantic);
  past.overview.primary_structures = [{ title: '当時の選び方', description: 'その頃は返事を急いでいました。',
    scope: 'in_this_record', node_refs: [past.nodes[0].node_ref] }];
  const current = copy(past);
  current.projection_of = 'artifact:00000000000000000000000000000066@1';
  current.overview.primary_structures[0].title = '今の選び方';
  current.overview.primary_structures[0].description = '今は時間をおいてから返事をしています。';
  const stored = row('2026-10-01', past);
  for (const hasCurrent of [true, false]) {
    const result = hasCurrent ? latest(current) : { status: 'ok', source_profile: 'cumulative.v1', has_visible_content: false };
    const h = harness(async url => url.includes('/reports/') ? { item: stored } : { ...result, refresh_status: 'queued' });
    const View = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;
    await act(async () => { view = Renderer.create(React.createElement(View, { reportId: stored.id, month: stored.snapshot_month })); });
    t.after(async () => act(async () => view.unmount()));
    await act(async () => button(view, '分析について').props.onPress());
    await act(async () => button(view, '現在のマップと見比べる').props.onPress());
    const nodes = view.root.findAllByType('Text');
    const messages = nodes.map(node => [node.props.children].flat().join(''));
    const [pastText, currentText] = [past, current].map(map => map.overview.primary_structures[0].description);
    const updateStatus = messages.findIndex(message => message.includes('更新中です。'));
    const compareControl = messages.indexOf('当時のマップだけを見る');
    const firstDate = messages.findIndex(message => message.startsWith('分析日時：'));
    assert(messages.indexOf(pastText) >= 0 && messages.indexOf(pastText) < compareControl);
    assert(compareControl < firstDate && firstDate < updateStatus);
    assert.equal(messages.includes(currentText), hasCurrent);
    assert.equal(messages.includes('現在の分析について'), hasCurrent);
    if (hasCurrent) {
      assert(messages.indexOf(pastText) < messages.indexOf(currentText));
      assert(messages.indexOf(currentText) < compareControl);
    }
    assert.equal(messages[updateStatus], `現在のわたしマップを更新中です。${hasCurrent
      ? '保存したマップを先に表示しています。' : '更新が終わると表示されます。'}`);
    assert.equal(messages.includes('2026年10月に保存した当時のマップ'), false);
  }
});

test('a temporary current comparison failure keeps the captured month and retries only on request',async()=>{
  const unavailable=[Object.assign(new Error('model unavailable'),{status:503}),
    Object.assign(new Error('model deadline'),{status:504}),
    Object.assign(new Error('request timed out'),{name:'TimeoutError'}),new TypeError('Network request failed')];
  for(const error of unavailable) {
    const stored=row(), before=JSON.stringify(stored);let currentCalls=0;
    const currentProjection=copy(projection);currentProjection.projection_of='artifact:00000000000000000000000000000066@1';
    currentProjection.nodes[0].visible_label='RETRIED_CURRENT_MAP';
    const h=harness(async url=>{
      if(url.includes('/reports/'))return {item:stored};
      currentCalls+=1;if(currentCalls===1)throw error;
      return latest(currentProjection);
    });
    const View=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;let view;
    await act(async()=>{view=Renderer.create(React.createElement(View,{reportId:stored.id,month:stored.snapshot_month}));});
    await act(async()=>button(view,'現在のマップと見比べる').props.onPress());
    const failedBody=JSON.stringify(view.toJSON());
    assert(failedBody.includes('当時：'));
    assert(failedBody.includes(projection.nodes[0].visible_label));
    assert(failedBody.includes('現在のマップを取得できませんでした。'));
    assert(!failedBody.includes('マップを取得できませんでした。通信状況や現在の閲覧範囲を確認して、再取得してください。'));
    assert.equal(view.root.findAllByProps({testID:'watashi-map-v2'}).length,1);
    await act(async()=>{});assert.equal(currentCalls,1);
    await act(async()=>button(view,'再取得').props.onPress());
    const retriedBody=JSON.stringify(view.toJSON());
    assert(retriedBody.includes('RETRIED_CURRENT_MAP'));
    assert(!retriedBody.includes('現在のマップを取得できませんでした。'));
    assert.equal(view.root.findAllByProps({testID:'watashi-map-v2'}).length,2);
    assert.equal(currentCalls,2);assert.equal(JSON.stringify(stored),before);
    assert(h.calls.every(c=>c[2].expectedUserId===owner));
    await act(async()=>view.unmount());
  }
});

test('comparison authorization failures and invalid current content do not retain the captured month',async()=>{
  for(const outcome of [Object.assign(new Error('unauthorized'),{status:401}),
    Object.assign(new Error('forbidden'),{status:403}),Object.assign(new Error('account changed'),{name:'AccountChangedError'}),
    {...latest(),report_id:'invalid'}]) {
    const stored=row();const h=harness(async url=>{
      if(url.includes('/reports/'))return {item:stored};
      if(outcome instanceof Error)throw outcome;
      return outcome;
    });
    const View=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;let view;
    await act(async()=>{view=Renderer.create(React.createElement(View,{reportId:stored.id,month:stored.snapshot_month}));});
    await act(async()=>button(view,'現在のマップと見比べる').props.onPress());
    const body=JSON.stringify(view.toJSON());
    assert(body.includes('現在の閲覧範囲を確認して、再取得してください。'));
    assert.equal(view.root.findAllByProps({testID:'watashi-map-v2'}).length,0);
    await act(async()=>view.unmount());
  }
});

test('an obsolete comparison failure cannot restore the previous owner month',async()=>{
  const pending=deferred(),stored=row();const nextOwner='00000000-0000-0000-0000-000000000002';
  const h=harness(async(url,opts)=>{
    if(opts.expectedUserId===nextOwner)throw Object.assign(new Error('new owner unavailable'),{status:401});
    return url.includes('/reports/')?{item:stored}:pending.promise;
  });
  const View=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;let view;
  const props={reportId:stored.id,month:stored.snapshot_month};
  await act(async()=>{view=Renderer.create(React.createElement(View,props));});
  await act(async()=>{button(view,'現在のマップと見比べる').props.onPress();});
  h.auth.session.user.id=nextOwner;h.plan.ownerId=nextOwner;
  await act(async()=>view.update(React.createElement(View,props)));
  await act(async()=>pending.reject(Object.assign(new Error('old model unavailable'),{status:503})));
  const body=JSON.stringify(view.toJSON());
  assert(!body.includes(projection.nodes[0].visible_label));
  assert(!body.includes('当時のマップは保存されています。再取得で確認できます。'));
  assert.equal(view.root.findAllByProps({testID:'watashi-map-v2'}).length,0);
  await act(async()=>view.unmount());
});

test('owner/tier change hides old map and rejects its delayed response',async()=>{
  const pending=deferred();let n=0;const h=harness(()=>++n===1?pending.promise:latest());
  const View=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;const seen=[];const props={onLatestSeenVersion:x=>seen.push(x)};let view;
  await act(async()=>{view=Renderer.create(React.createElement(View,props));});
  h.auth.session.user.id='00000000-0000-0000-0000-000000000002';
  await act(async()=>view.update(React.createElement(View,props)));
  const obsolete=copy(projection);obsolete.nodes[0].visible_label='OBSOLETE_OWNER_VALUE';
  await act(async()=>pending.resolve(latest(obsolete)));
  assert(!JSON.stringify(view.toJSON()).includes('OBSOLETE_OWNER_VALUE'));
  assert.deepEqual(seen,[]);
  assert.equal(h.calls.length, 1, 'the new owner must wait for that owner’s subscription');
  h.plan.ownerId=h.auth.session.user.id;
  await act(async()=>view.update(React.createElement(View,props)));
  assert.deepEqual(seen,[projection.projection_of]);
  await act(async()=>view.unmount());
});

test('current and monthly readers retain the saved analysis without an original-record entrance or fetch', async () => {
  for (const historical of [false, true]) {
    const stored = row();
    const h = harness(async url => url.includes('/reports/') ? { item: stored } : latest());
    const View = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    const props = historical ? { reportId: stored.id, month: stored.snapshot_month } : {};
    let view;
    await act(async () => { view = Renderer.create(React.createElement(View, props)); });
    assert(JSON.stringify(view.toJSON()).includes(projection.nodes[0].visible_label));
    assert.equal(button(view, '根拠の記録を見る'), undefined);
    assert(h.calls.every(call => !call[1].includes('/evidence')));
    await act(async () => view.unmount());
  }
});

test('legacy history opens only the most recently selected month',async()=>{
  const a=deferred(),b=deferred();
  const rows = [{ ...row('2026-10-01'), source_profile: 'legacy', title: '10月の保存版' },
    { ...row('2026-09-01'), source_profile: 'legacy', title: '9月の保存版' }];
  const h=harness(url=>url.includes('/history')?{items:rows,has_more:false}
    :url.includes('/report-reads/status')?{read_ids:[]}:url.includes('2026-10-01')?a.promise:b.promise);
  const History=h.load('screens/SelfStructureReportHistoryScreen.js').default;let view;const opened=[];
  await act(async()=>{view=Renderer.create(React.createElement(History,{onOpenReport:x=>opened.push(x)}));});
  await act(async()=>{button(view,'2026年10月').props.onPress();});
  await act(async()=>{button(view,'2026年9月').props.onPress();});
  await act(async()=>b.resolve({item:rows[1]}));await act(async()=>a.resolve({item:rows[0]}));
  assert.deepEqual(opened.map(x=>x.snapshot_month),['2026-09-01']);
  assert(h.calls.filter(([, url]) => url.includes('month=')).every(([, , options]) => options.expectedUserId === owner));
  await act(async()=>view.unmount());
});

test('opening cumulative history performs one owner-bound detail read in the viewer', async () => {
  const stored = row('2026-10-01');
  const h = harness(async url => url.includes('/history') ? { items: [stored], has_more: false }
    : url.includes('/report-reads/status') ? { read_ids: [] } : { item: stored });
  const History = h.load('screens/SelfStructureReportHistoryScreen.js').default;
  const Viewer = h.load('screens/SelfStructureReportViewerScreen.js').default;
  const { ScreenUnreadBadge } = h.load('components/UnreadBadge.js');
  const opened = [];
  const seen = [];
  function Host() {
    const [report, setReport] = React.useState(null);
    return report ? React.createElement(Viewer, { report, onReportSeen: id => seen.push(id) })
      : React.createElement(History, { onOpenReport: item => { opened.push(item); setReport(item); } });
  }
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Host)); });
  assert.equal(view.root.findByType(ScreenUnreadBadge).props.visible, true);
  assert(!h.calls.some(([, url]) => url === '/report-reads/mark'));
  await act(async () => button(view, '2026年10月').props.onPress());
  assert.deepEqual(opened, [{ id: stored.id, source_profile: 'cumulative.v1', snapshot_month: stored.snapshot_month }]);
  const detailReads = h.calls.filter(([method, url]) => method === 'GET' && url.includes('/reports/') && url.includes('month='));
  assert.equal(detailReads.length, 1);
  assert(detailReads[0][1].includes('month=2026-10-01'));
  assert.equal(detailReads[0][2].expectedUserId, owner);
  assert.equal(requestedRenderer(detailReads[0][2]), 'semantic.v3');
  assert(JSON.stringify(view.toJSON()).includes(projection.nodes[0].visible_label));
  assert.deepEqual(seen, [stored.id]);
  assert.equal(h.calls.filter(([method, url]) => method === 'POST' && url === '/report-reads/mark').length, 1);
  await act(async () => view.unmount());
});

test('history pagination replaces the list when the server changes membership tier', async () => {
  const before = row('2026-02-01');
  const after = row('2026-10-01');
  let originReads = 0;
  const h = harness(async url => {
    if (url.includes('/report-reads/status')) return { read_ids: [] };
    if (url.includes('offset=1')) return { items: [], has_more: false, subscription_tier: 'plus' };
    if (++originReads === 1) return { items: [before], has_more: true, next_offset: 1, subscription_tier: 'premium' };
    return { items: [after], has_more: false, subscription_tier: 'plus' };
  });
  h.plan.tier = 'premium';
  const History = h.load('screens/SelfStructureReportHistoryScreen.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(History)); });
  assert(button(view, '2026年2月'));
  const footer = view.root.findByType('FlatList').props.ListFooterComponent;
  await act(async () => footer.props.onPress());
  assert(!button(view, '2026年2月'));
  assert(button(view, '2026年10月'));
  assert.equal(originReads, 2);
  await act(async () => view.unmount());
});

test('returning from a monthly map keeps the verified history and already opened pages', async () => {
  const first = row('2026-10-01');
  const second = row('2024-09-01');
  const h = harness(async url => url.includes('/report-reads/status') ? { read_ids: [] } : url.includes('offset=1')
    ? { items: [second], has_more: false, subscription_tier: 'plus' }
    : { items: [first], has_more: true, next_offset: 1, subscription_tier: 'plus' });
  h.plan.tier = 'plus';
  const History = h.load('screens/SelfStructureReportHistoryScreen.js').default;
  const snapshot = { current: null };
  const element = status => React.createElement(History, { historyReadSnapshot: snapshot, currentMapStatus: status });
  const before = { tier: 'plus', versionKey: 'map-before' };
  let view;
  await act(async () => { view = Renderer.create(element(before)); });
  const footer = view.root.findByType('FlatList').props.ListFooterComponent;
  await act(async () => footer.props.onPress());
  assert(button(view, '2024年9月'));
  assert.equal(h.calls.length, 5);
  await act(async () => view.unmount());
  await act(async () => { view = Renderer.create(element(before)); });
  assert(button(view, '2026年10月'));
  assert(button(view, '2024年9月'));
  assert.equal(h.calls.length, 5);
  await act(async () => view.update(element({ ...before, versionKey: 'map-after' })));
  assert.equal(h.calls.length, 8);
  assert.equal(h.calls.filter(([method]) => method === 'POST').length, 2);
  assert(!button(view, '2024年9月'));
  await act(async () => h.load('lib/emotionRecordChanges.js').notifyEmotionRecordsChanged(owner));
  assert.equal(h.calls.length, 11);
  h.plan.tier = 'free';
  await act(async () => view.update(element({ ...before, versionKey: 'map-after' })));
  assert.equal(h.calls.length, 11);
  assert(JSON.stringify(view.toJSON()).includes('わたしマップは、有料プランに加入するとご覧いただけます。'));
  assert(!button(view, '2026年10月'));
  await act(async () => view.unmount());
});

test('monthly map access and PDF export require a paid plan',()=>{
  const h=harness(()=>({}));const policy=h.load('components/selfStructure/watashiMapAccessPolicy.js');
  assert.equal(policy.canViewWatashiMapHistory('free'),false);
  assert.equal(policy.getWatashiMapHistoryLimit('free'),0);assert.equal(policy.getWatashiMapHistoryLimit('plus'),null);
  assert.equal(policy.getWatashiMapHistoryLimit('premium'),null);
  assert.equal(policy.canExportWatashiMapPdf('free'),false);
});

test('the main map negotiates the owner-bound renderer without a guide button',async()=>{
  const result={...latest(semantic),map_context:{...counts,processed_count:4,mapped_count:3,unparsed_count:1,excluded_count:1}};
  const h=harness(async()=>result);
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;await act(async()=>{view=Renderer.create(React.createElement(Screen,{embedded:true,hideHeader:true}));});
  assert.equal(view.root.findAllByProps({testID:'watashi-map-v3'}).length,1);
  assert(JSON.stringify(view.toJSON()).includes(semantic.overview.title));
  assert(!JSON.stringify(view.toJSON()).includes('対象：感情入力の記録'));
  assert(!JSON.stringify(view.toJSON()).includes('根拠として結び付いた記録'));
  const latestCall=h.calls.find(c=>c[1].includes('/latest?ensure=true'));
  assert.equal(latestCall[2].headers['X-Watashi-Map-Renderer'],'semantic.v3');
  assert.equal(latestCall[2].timeoutMs,15000);
  assert(latestCall[1].includes('background=true'));
  assert.equal(latestCall[2].expectedUserId,owner);
  assert.equal(h.calls.length,1);
  assert(!button(view,'分析の使い方を見る'));
  assert(!button(view,'分析について'));
  await act(async()=>view.unmount());
});

test('current and monthly maps open with the saved structure text and keep supplementary details available', async () => {
  const map = copy(semantic);
  const [selected, supplemental] = map.nodes;
  map.overview.primary_structures = [{ title: '確かめる時間', description: '自分で一度確かめてから選んでいます。',
    scope: 'in_this_record', node_refs: [selected.node_ref] }];
  const structure = map.overview.primary_structures[0];
  for (const month of [null, '2026-10-01']) {
    const stored = row(month, map);
    const h = harness(async (url, opts) => {
      assert.equal(opts.expectedUserId, owner);
      assert.equal(requestedRenderer(opts), 'semantic.v3');
      if (month) {
        assert(url.endsWith(`/reports/${stored.id}?month=${month}`));
        return { item: stored };
      }
      assert(url.endsWith('/latest?ensure=true&background=true'));
      return { ...latest(map), refresh_status: 'failed' };
    });
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Screen, month ? { reportId: stored.id, month } : {})); });
    const visibleTexts = view.root.findAllByType('Text').map(node => node.props.children);
    assert(visibleTexts.indexOf(structure.title) >= 0);
    assert(visibleTexts.includes(structure.description));
    if (month) assert(visibleTexts.indexOf(structure.description) < visibleTexts.indexOf('現在のマップと見比べる'));
    else {
      const refreshError = visibleTexts.indexOf('更新結果を取得できませんでした。更新を再試行できます。');
      assert(refreshError > visibleTexts.indexOf(structure.description));
      assert(button(view, '更新を再試行'));
    }
    assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 0);
    await act(async () => view.root.findByProps({ testID: 'semantic-structure-toggle-0' }).props.onPress());
    const visibleGraph = view.root.findByProps({ testID: 'semantic-map-graph' });
    assert.deepEqual(visibleGraph.findAllByType('TouchableOpacity').map(node => node.props.testID),
      [`semantic-node-${selected.node_ref}`]);
    await act(async () => visibleGraph.findByProps({ testID: `semantic-node-${selected.node_ref}` }).props.onPress());
    const modal = view.root.findByType('ModalContent');
    assert(modal.findAllByType('Text').some(node => node.props.children === selected.explanation));
    await act(async () => modal.props.onRequestClose());
    assert(!view.root.findAllByProps({ testID: `semantic-node-${supplemental.node_ref}` }).length);
    await act(async () => view.root.findByProps({ testID: 'semantic-items-toggle' }).props.onPress());
    await act(async () => view.root.findByProps({ testID: `semantic-node-${supplemental.node_ref}` }).props.onPress());
    const supplementalDetail = view.root.findByType('ModalContent');
    assert(supplementalDetail.findAllByType('Text').some(node => node.props.children === supplemental.explanation));
    assert.equal(supplementalDetail.findAllByProps({ testID: 'semantic-correction-open' }).length, 0);
    assert(!JSON.stringify(view.toJSON()).includes('根拠の記録を見る'));
    assert.deepEqual(h.calls.map(([verb, url]) => [verb, url.includes('/evidence')]),
      month ? [['GET', false], ['POST', false]] : [['GET', false]]);
    await act(async () => view.unmount());
  }
});

test('an older renderer restores relationships by reading the same current report without another ensure',async()=>{
  const saved = downgrade(semantic);
  const h = harness(async (url, opts) => {
    if (requestedRenderer(opts) === 'semantic.v3') return latest(saved);
    assert(url.endsWith(`/reports/${id(saved)}`));
    // An ID can be both the latest and the month's snapshot. Keep latest metadata.
    return { item: row('2026-11-01', semantic) };
  });
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const seen = [];
  let view;
  await act(async()=>{view=Renderer.create(React.createElement(Screen,{onLatestSeenVersion:x=>seen.push(x)}));});
  assert.equal(view.root.findAllByProps({testID:'watashi-map-v3'}).length,1);
  assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 0);
  await act(async () => view.root.findByProps({ testID: 'semantic-items-toggle' }).props.onPress());
  assert(JSON.stringify(view.toJSON()).includes(semantic.edges[0].label));
  assert(!button(view,'分析について'));
  assert(!JSON.stringify(view.toJSON()).includes('月次保存日時'));
  assert.deepEqual(h.calls.map(c=>requestedRenderer(c[2])),['semantic.v3','semantic.v2']);
  assert.equal(h.calls.filter(c=>c[1].includes('ensure=true')).length,1);
  assert(h.calls.every(c=>c[2].expectedUserId===owner));
  assert.deepEqual(seen,[saved.projection_of]);
  await act(async()=>view.unmount());
});

test('current and monthly maps show a validated legacy body while the same saved report restores its graph', async () => {
  for (const month of [null, '2026-10-01']) {
    const pending = deferred();
    const legacy = downgrade(semantic);
    const stored = row(month, legacy);
    const h = harness(async (url, opts) => {
      assert.equal(opts.expectedUserId, owner);
      if (requestedRenderer(opts) === 'semantic.v1') {
        assert(url.endsWith(`/reports/${stored.id}${month ? `?month=${month}` : ''}`));
        return pending.promise;
      }
      return month || requestedRenderer(opts) === 'semantic.v2'
        ? { item: stored } : { ...latest(legacy), refresh_status: 'queued' };
    });
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    const seen = [];
    const props = month ? { reportId: stored.id, month } : { onLatestSeenVersion: version => seen.push(version) };
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Screen, props)); });
    assert.equal(view.root.findAllByProps({ testID: 'watashi-map-v2' }).length, 1);
    assert(JSON.stringify(view.toJSON()).includes(JSON.stringify(legacy.nodes[0].visible_label).slice(1, -1)));
    assert(!JSON.stringify(view.toJSON()).includes('semantic-map-graph'));
    assert.equal(view.root.findAllByType('ActivityIndicator').length, 0);
    assert.equal(h.calls.filter(([verb]) => verb === 'POST').length, 0);
    assert.deepEqual(seen, []);
    if (!month) assert(JSON.stringify(view.toJSON()).includes('保存したマップを先に表示しています。'));
    await act(async () => pending.resolve({ item: row(month, semantic) }));
    assert.equal(view.root.findAllByProps({ testID: 'watashi-map-v3' }).length, 1);
    assert.equal(view.root.findAllByProps({ testID: 'watashi-map-v2' }).length, 0);
    assert.equal(h.calls.filter(([verb]) => verb === 'GET').length, 3);
    assert.equal(h.calls.filter(([verb]) => verb === 'POST').length, month ? 1 : 0);
    assert.deepEqual(seen, month ? [] : [semantic.projection_of]);
    await act(async () => view.unmount());
  }
});

test('semantic fallback keeps the selected history month separate from its current comparison',async()=>{
  const month = '2026-10-01';
  const archive = copy(semantic);
  archive.projection_of = 'artifact:00000000000000000000000000000066@1';
  archive.overview.title = '保存月の分析';
  const h = harness(async (url, opts) => {
    const old = requestedRenderer(opts) !== 'semantic.v1';
    if (url.includes('/latest?')) return latest(downgrade(semantic));
    if (url.endsWith(`/reports/${id(archive)}?month=${month}`)) {
      return { item: row(month, old ? downgrade(archive) : archive) };
    }
    assert(url.endsWith(`/reports/${id(semantic)}`));
    return { item: row(null, old ? downgrade(semantic) : semantic) };
  });
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async()=>{view=Renderer.create(React.createElement(Screen,{reportId:id(archive),month}));});
  await act(async()=>button(view,'現在のマップと見比べる').props.onPress());
  const requests = h.calls.filter(c=>c[0]==='GET' && requestedRenderer(c[2])==='semantic.v1');
  assert.deepEqual(requests.map(c=>c[1].split('/reports/')[1]),
    [`${id(archive)}?month=${month}`,`${id(archive)}?month=${month}`,id(semantic)]);
  const displayed=JSON.stringify(view.toJSON());
  assert(displayed.includes(archive.overview.title) && displayed.includes(semantic.overview.title));
  assert(h.calls.filter(c=>c[0]==='GET').every(c=>!c[1].includes('force=true')));
  await act(async()=>view.unmount());
});

test('semantic fallback keeps a transiently unavailable legacy map and clears it on access or identity failure',async()=>{
  for (const failure of ['transient', 'unauthorized', 'identity']) {
    const pending = deferred();
    const h = harness(async (url, opts) => {
      if (requestedRenderer(opts)==='semantic.v3') return latest(downgrade(semantic));
      return pending.promise;
    });
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;
    await act(async()=>{view=Renderer.create(React.createElement(Screen));});
    assert.equal(view.root.findAllByProps({testID:'watashi-map-v2'}).length,1);
    const transient = failure === 'transient';
    if (failure === 'identity') {
      const different=copy(semantic);
      different.projection_of='artifact:00000000000000000000000000000066@1';
      await act(async () => pending.resolve({item:row(null,different)}));
    } else {
      const status = transient ? 503 : 403;
      await act(async () => pending.reject(Object.assign(new Error(failure), {status})));
    }
    assert.equal(h.calls.filter(c=>c[0]==='GET').length,2);
    assert.equal(view.root.findAllByProps({testID:'watashi-map-v3'}).length,0);
    assert.equal(view.root.findAllByProps({testID:'watashi-map-v2'}).length,transient?1:0);
    assert.equal(Boolean(button(view,'再取得')),!transient);
    await act(async()=>view.unmount());
  }
});

test('status polling negotiates an older renderer only when reading a newly saved version',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const next=copy(semantic);
  next.projection_of='artifact:00000000000000000000000000000066@1';
  next.overview.title='更新完了後の分析';
  let checks=0;
  const h=harness(async (url, opts)=>{
    if (url.endsWith('/latest/status')) {
      checks+=1;
      return {status:'ok',has_visible_content:true,version_key:(checks===1?semantic:next).projection_of,
        refresh_status:checks===1?'running':null};
    }
    if (requestedRenderer(opts)==='semantic.v1') {
      return {item:row(null,url.endsWith(id(next))?next:semantic)};
    }
    if (requestedRenderer(opts)==='semantic.v2') {
      return {item:row(null,downgrade(url.endsWith(id(next))?next:semantic))};
    }
    return url.endsWith('?ensure=false&background=true')?latest(downgrade(next)):
      {...latest(downgrade(semantic)),refresh_status:'queued'};
  });
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async()=>{view=Renderer.create(React.createElement(Screen));});
  await act(async()=>{t.mock.timers.tick(3000);});
  assert.equal(h.calls.filter(c=>requestedRenderer(c[2])==='semantic.v1').length,1);
  await act(async()=>{t.mock.timers.tick(3000);});
  assert.deepEqual(h.calls.filter(c=>requestedRenderer(c[2])==='semantic.v1').map(c=>c[1].split('/reports/')[1]),
    [id(semantic),id(next)]);
  assert.equal(h.calls.filter(c=>c[1].includes('ensure=true')).length,1);
  assert.equal(h.calls.filter(c=>c[1].endsWith('?ensure=false&background=true')).length,1);
  assert(JSON.stringify(view.toJSON()).includes(next.overview.title));
  await act(async()=>view.unmount());
});

test('an ownership change aborts the old renderer fallback and ignores its late result',async()=>{
  const pending=deferred();
  const nextOwner='00000000-0000-0000-0000-000000000008';
  const next=copy(semantic);
  next.projection_of='artifact:00000000000000000000000000000066@1';
  next.overview.title='新しい所有者の分析';
  const h=harness(async (url, opts)=>{
    if (requestedRenderer(opts)==='semantic.v2') return pending.promise;
    return opts.expectedUserId===owner?latest(downgrade(semantic)):latest(next);
  });
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const seen=[];
  const element=()=>React.createElement(Screen,{onLatestSeenVersion:x=>seen.push(x)});
  let view;
  await act(async()=>{view=Renderer.create(element());});
  assert.equal(view.root.findAllByProps({testID:'watashi-map-v2'}).length,1);
  assert.deepEqual(seen,[]);
  const previousFallback=h.calls.find(c=>requestedRenderer(c[2])==='semantic.v2')[2];
  assert.equal(previousFallback.signal.aborted,false);
  h.auth.session={user:{id:nextOwner}};h.plan.ownerId=nextOwner;
  await act(async()=>view.update(element()));
  assert.equal(previousFallback.signal.aborted,true);
  await act(async()=>pending.resolve({item:row(null,semantic)}));
  const displayed=JSON.stringify(view.toJSON());
  assert(displayed.includes(next.overview.title));
  assert(!displayed.includes(semantic.overview.title));
  assert.deepEqual(seen,[next.projection_of]);
  await act(async()=>view.unmount());
});

test('current analysis opens automatically and has no routine update button',async()=>{
  const empty={...latest(),report_id:null,has_visible_content:false,meta:null,map_context:null};
  for(const data of [latest(),empty]) {
    const h=harness(async()=>data);
    const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;await act(async()=>{view=Renderer.create(React.createElement(Screen,{embedded:true,hideHeader:true}));});
    assert(!button(view,'分析を更新'));
    assert(!button(view,'更新を再試行'));
    assert(!button(view,'再取得'));
    assert.equal(h.calls.length,1);
    assert(h.calls[0][1].endsWith('?ensure=true&background=true'));
    assert.equal(h.calls[0][2].expectedUserId,owner);
    assert.equal(h.calls[0][2].headers['X-Watashi-Map-Renderer'],'semantic.v3');
    await act(async()=>view.unmount());
  }
});

test('a failed update can be retried while a previously saved map remains visible',async()=>{
  let currentCalls=0;
  const h=harness(async()=>++currentCalls===1?{...latest(),refresh_status:'failed'}:latest());
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;await act(async()=>{view=Renderer.create(React.createElement(Screen));});
  assert(JSON.stringify(view.toJSON()).includes(projection.nodes[0].visible_label));
  await act(async()=>button(view,'更新を再試行').props.onPress());
  assert.equal(h.calls.length,2);
  assert(h.calls[1][1].endsWith('?ensure=true&background=true&force=true'));
  assert.equal(h.calls[1][2].expectedUserId,owner);
  assert.equal(h.calls[1][2].headers['X-Watashi-Map-Renderer'],'semantic.v3');
  assert(!button(view,'更新を再試行'));
  await act(async()=>view.unmount());
});

test('history capacity keeps a saved map readable and record changes resume ordinary refresh', async () => {
  for (const hasVisible of [false, true]) {
    const saved = hasVisible ? { ...latest(), reason: 'analysis_previous_map_retained',
      skip_reason: 'analysis_previous_map_retained' }
      : { ...latest(), report_id: null, has_visible_content: false, meta: null, content_text: null, map_context: null };
    let response = { ...saved, refresh_status: 'failed',
      refresh_failure_reason: 'analysis_semantic_history_capacity_exceeded' };
    const h = harness(async () => response);
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Screen)); });
    const texts = () => JSON.stringify(view.toJSON());
    assert(texts().includes('記録量が多いため、'));
    assert.equal(texts().includes(projection.nodes[0].visible_label), hasVisible);
    assert(!button(view, '更新を再試行'));
    assert.equal(h.calls.length, 1);

    response = { ...saved, refresh_status: 'queued' };
    await act(async () => h.load('lib/emotionRecordChanges.js').notifyEmotionRecordsChanged(owner));
    assert(texts().includes('わたしマップを更新中です。'));
    assert(!texts().includes('記録量が多いため、'));
    assert(h.calls.at(-1)[1].endsWith('?ensure=true&background=true'));
    await act(async () => view.unmount());
  }
});

test('a transport error can be retried without forcing an update',async()=>{
  let currentCalls=0;
  const h=harness(async()=>{
    if(++currentCalls===1)throw new TypeError('Network request failed');
    return latest();
  });
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;await act(async()=>{view=Renderer.create(React.createElement(Screen));});
  assert(!button(view,'更新を再試行'));
  await act(async()=>button(view,'再取得').props.onPress());
  assert.equal(h.calls.length,2);
  assert(h.calls[1][1].endsWith('?ensure=true&background=true'));
  assert(!button(view,'再取得'));
  await act(async()=>view.unmount());
});

test('a transport failure after a record changes offers recovery without exposing the old map', async () => {
  const updated = copy(projection);
  updated.projection_of = 'artifact:00000000000000000000000000000066@1';
  updated.nodes[0].visible_label = 'UPDATED_AFTER_RECORD_CHANGE';
  let reads = 0;
  const h = harness(async () => {
    reads += 1;
    if (reads === 1) return { ...latest(), refresh_status: 'queued' };
    if (reads === 2) throw new TypeError('Network request failed');
    return latest(updated);
  });
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen)); });
  assert(JSON.stringify(view.toJSON()).includes(projection.nodes[0].visible_label));
  assert(button(view, 'わたしマップをPDF保存'));

  await act(async () => h.load('lib/emotionRecordChanges.js').notifyEmotionRecordsChanged(owner));
  const failed = JSON.stringify(view.toJSON());
  assert(!failed.includes(projection.nodes[0].visible_label));
  assert(!button(view, 'わたしマップをPDF保存'));
  assert(failed.includes('マップを取得できませんでした。'));
  assert(!failed.includes('保存したマップを取得しています。'));
  assert(!button(view, '更新を再試行'));

  await act(async () => button(view, '再取得').props.onPress());
  assert(h.calls[2][1].endsWith('?ensure=true&background=true'));
  assert.equal(reads, 3);
  assert(JSON.stringify(view.toJSON()).includes('UPDATED_AFTER_RECORD_CHANGE'));
  assert(button(view, 'わたしマップをPDF保存'));
  await act(async () => view.unmount());
});

test('a queued update displays the saved map immediately and rereads only the completed saved version',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const next=copy(projection);next.projection_of='artifact:00000000000000000000000000000066@1';next.nodes[0].visible_label='BACKGROUND_COMPLETED_MAP';
  let checks=0;
  const h=harness(async url=>url.endsWith('/latest/status')
    ? {status:'ok',version_key:++checks===1?projection.projection_of:next.projection_of,has_visible_content:true,refresh_status:checks===1?'running':null}
    : url.endsWith('?ensure=false&background=true')?latest(next):{...latest(),refresh_status:'queued'});
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;let view;
  await act(async()=>{view=Renderer.create(React.createElement(Screen));});
  assert(JSON.stringify(view.toJSON()).includes(projection.nodes[0].visible_label));
  assert(JSON.stringify(view.toJSON()).includes('保存したマップを先に表示しています。'));
  assert.equal(view.root.findAllByType('ActivityIndicator').length,0);
  assert.equal(h.calls.filter(c=>c[1].includes('ensure=true')).length,1);
  assert(h.calls.find(c=>c[1].includes('ensure=true'))[1].includes('background=true'));
  await act(async()=>{t.mock.timers.tick(3000);});
  assert.equal(checks,1);assert(!JSON.stringify(view.toJSON()).includes('BACKGROUND_COMPLETED_MAP'));
  await act(async()=>{t.mock.timers.tick(3000);});
  assert(JSON.stringify(view.toJSON()).includes('BACKGROUND_COMPLETED_MAP'));
  assert(!JSON.stringify(view.toJSON()).includes('わたしマップを更新中です。'));
  assert.equal(h.calls.filter(c=>c[1].includes('ensure=true')).length,1,'polling must never start another model job');
  assert.equal(h.calls.filter(c=>c[1].endsWith('?ensure=false&background=true')).length,1);
  assert(h.calls.every(c=>c[2].expectedUserId===owner));
  await act(async()=>view.unmount());
});

test('an empty queued map waits without a blank-result error and offers explicit retry after failure',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const empty={...latest(),report_id:null,has_visible_content:false,meta:null,content_text:null,map_context:null,refresh_status:'queued'};
  const h=harness(async url=>url.endsWith('/latest/status')?{status:'ok',version_key:null,has_visible_content:false,refresh_status:'failed'}:empty);
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;let view;
  await act(async()=>{view=Renderer.create(React.createElement(Screen));});
  assert(JSON.stringify(view.toJSON()).includes('更新が終わると表示されます。'));
  assert(!JSON.stringify(view.toJSON()).includes('現在表示できるわたしマップはありません。'));
  await act(async()=>{t.mock.timers.tick(3000);});
  const failed = JSON.stringify(view.toJSON());
  assert(failed.includes('更新結果を取得できませんでした。'));
  assert(!failed.includes('分析に必要な情報が足りていません。'));
  assert(!failed.includes('現在表示できるわたしマップはありません。'));
  assert(button(view,'更新を再試行'));
  await act(async()=>button(view,'更新を再試行').props.onPress());
  assert(h.calls.at(-1)[1].endsWith('?ensure=true&background=true&force=true'));
  await act(async()=>view.unmount());
});

test('an empty current map offers a forced retry only for an unavailable analysis result', async () => {
  for (const [skip_reason, expected, retryable] of [
    ['analysis_primary_structure_unavailable', '分析に必要な情報が足りていません。', true],
    ['analysis_insufficient_input', '分析に必要な情報が足りていません。', false],
  ]) {
    const empty = { ...latest(), report_id: null, has_visible_content: false, meta: null, content_text: null,
      map_context: null, refresh_status: 'failed', skip_reason };
    const h = harness(async url => url.includes('force=true') ? { ...empty, refresh_status: 'queued' } : empty);
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;
    await act(async () => {
      view = Renderer.create(React.createElement(Screen, { embedded: true, hideHeader: true,
        renderLatestUpdateLabel: () => React.createElement('Text', null, '最新更新日：--') }));
    });
    const texts = view.root.findAllByType('Text').map(node => node.props.children);
    assert.deepEqual(texts, retryable ? [expected, '更新を再試行'] : [expected]);
    const retry = button(view, '更新を再試行');
    assert.equal(Boolean(retry), retryable);
    assert.equal(h.calls.length, 1);
    if (retry) {
      await act(async () => retry.props.onPress());
      assert(h.calls.at(-1)[1].endsWith('?ensure=true&background=true&force=true'));
      assert(JSON.stringify(view.toJSON()).includes('わたしマップを更新中です。'));
      assert(!button(view, '更新を再試行'));
    }
    await act(async () => view.unmount());
  }
});

test('polling offers a forced retry for an unavailable result and preserves a readable current map', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  for (const hasVisible of [false, true]) {
    const noReport = { ...latest(), report_id: null, has_visible_content: false, meta: null,
      content_text: null, map_context: null };
    const h = harness(async url => url.endsWith('/latest/status')
      ? { status: 'ok', version_key: hasVisible ? projection.projection_of : null, has_visible_content: hasVisible,
        refresh_status: 'failed', skip_reason: 'analysis_primary_structure_unavailable' }
      : { ...(hasVisible ? latest() : noReport), refresh_status: 'queued' });
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Screen)); });
    assert(JSON.stringify(view.toJSON()).includes('わたしマップを更新中です。'));
    await act(async () => t.mock.timers.tick(3000));
    const json = JSON.stringify(view.toJSON());
    assert.equal(json.includes(projection.nodes[0].visible_label), hasVisible);
    assert.equal(json.includes('分析に必要な情報が足りていません。'), !hasVisible);
    assert(!json.includes('表示できる分析結果をまとめられませんでした。'));
    assert(!json.includes('わたしマップを更新中です。'));
    assert(!json.includes('更新結果を取得できませんでした。'));
    const retry = button(view, '更新を再試行');
    assert.equal(Boolean(retry), !hasVisible);
    await act(async () => t.mock.timers.tick(6000));
    assert.equal(h.calls.length, 2);
    if (retry) {
      await act(async () => retry.props.onPress());
      assert(h.calls.at(-1)[1].endsWith('?ensure=true&background=true&force=true'));
    }
    await act(async () => view.unmount());
  }
});

test('Premium keeps the previous map readable without IF actions during a retained refresh', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const premium = planMap('premium');
  const result = { ...latest(premium), ...scopedPlan('premium') };
  const h = harness(async (url, options) => {
    assert.equal(options.headers['X-Watashi-Map-Retained-Read'], 'v1');
    assert.equal(options.headers['Cache-Control'], 'no-store');
    if (url.endsWith('/latest/status')) {
      return { status: 'ok', has_visible_content: true, version_key: premium.projection_of,
        refresh_status: 'failed', skip_reason: 'analysis_previous_map_retained', ...scopedPlan('premium') };
    }
    if (url.includes('ensure=false')) {
      return { ...result, reason: 'analysis_previous_map_retained', refresh_status: 'failed' };
    }
    return { ...result, refresh_status: 'queued' };
  });
  h.plan.tier = 'premium';
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen)); });
  await act(async () => t.mock.timers.tick(3000));
  assert.deepEqual(h.calls.map(([, url]) => url), [
    '/self-structure/latest?ensure=true&background=true',
    '/self-structure/latest/status',
    '/self-structure/latest?ensure=false&background=true',
  ]);
  assert(h.calls.every(([, , options]) => options.expectedUserId === owner));
  assert(JSON.stringify(view.toJSON()).includes('前回の分析を表示しています。'));
  await act(async () => view.root.findByProps({ testID: 'semantic-node-n1' }).props.onPress());
  assert.equal(view.root.findAllByProps({ testID: 'semantic-if-open' }).length, 0);
  await act(async () => view.unmount());
});

test('analysis tab displays the update date from its newly retrieved current map', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const map = copy(semantic);
  const reread = deferred();
  const empty = { ...latest(), report_id: null, has_visible_content: false, meta: null,
    content_text: null, map_context: null, refresh_status: 'queued' };
  const saved = { ...latest(map), generated_at: '2026-11-26T12:00:00Z' };
  const h = harness(async url => {
    if (url.endsWith('/latest/status')) {
      return { status: 'ok', version_key: map.projection_of, has_visible_content: true,
        generated_at: '2026-10-01T12:00:00Z', refresh_status: null };
    }
    return url.includes('ensure=false') ? reread.promise : empty;
  });
  const Screen = h.load('screens/AnalysisContentFirstScreen.js').default;
  const screen = () => React.createElement(Screen, { selfStructureUpdateLabel: '最新更新日：2026/10/01',
    mapAccess: h.plan.loading ? 'checking' : 'allowed' });
  let view;
  await act(async () => { view = Renderer.create(screen()); });
  await act(async () => view.root.findAllByType('Pressable')
    .find(node => node.props.accessibilityLabel === 'わたしマップ').props.onPress());
  const texts = () => view.root.findAllByType('Text').map(node => node.props.children);
  assert(texts().includes('最新更新日：--'));
  assert(!texts().includes('最新更新日：2026/10/01'));
  await act(async () => t.mock.timers.tick(3000));
  assert(texts().includes('最新更新日：--'));
  assert(!texts().includes(map.overview.summary));
  await act(async () => reread.resolve(saved));
  assert(texts().includes('最新更新日：2026/11/26'));
  assert(texts().includes(map.overview.summary));
  assert(!texts().includes('最新更新日：--'));
  h.plan.loading = true;
  await act(async () => view.update(screen()));
  assert(!texts().includes('最新更新日：--'));
  assert(view.root.findByProps({ accessibilityLabel: 'プラン情報を確認中' }));
  assert(!texts().includes('最新更新日：2026/11/26'));
  assert(!texts().includes(map.overview.summary));
  await act(async () => view.unmount());
});

test('refresh polling stops off-screen and in the background and checks saved state again on return',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const h=harness(async url=>url.endsWith('/latest/status')
    ?{status:'ok',version_key:projection.projection_of,has_visible_content:true,refresh_status:'running'}
    :{...latest(),refresh_status:'running'});
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;let view;
  await act(async()=>{view=Renderer.create(React.createElement(Screen));});
  await act(async()=>h.setAppState('background'));
  const before=h.calls.length;
  await act(async()=>{t.mock.timers.tick(9000);});
  assert.equal(h.calls.length,before);
  await act(async()=>h.setAppState('active'));
  assert.equal(h.calls.length,before+1,'returning foreground must revalidate the saved map');
  h.focus.value=false;
  await act(async()=>view.update(React.createElement(Screen)));
  const blurred=h.calls.length;
  await act(async()=>{t.mock.timers.tick(9000);});
  assert.equal(h.calls.length,blurred);
  h.focus.value=true;
  await act(async()=>view.update(React.createElement(Screen)));
  assert.equal(h.calls.length,blurred+1);
  await act(async()=>view.unmount());
});

test('an old owner status response cannot replace the next owner map or report its failure',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const pending=deferred(),nextOwner='00000000-0000-0000-0000-000000000002';
  const next=copy(projection);next.projection_of='artifact:00000000000000000000000000000066@1';next.nodes[0].visible_label='NEXT_OWNER_SAVED_MAP';
  const h=harness(async(url,opts)=>url.endsWith('/latest/status')?pending.promise
    :opts.expectedUserId===nextOwner?latest(next):{...latest(),refresh_status:'running'});
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;let view;
  await act(async()=>{view=Renderer.create(React.createElement(Screen));});
  await act(async()=>{t.mock.timers.tick(3000);});
  h.auth.session.user.id=nextOwner;h.plan.ownerId=nextOwner;
  await act(async()=>view.update(React.createElement(Screen)));
  await act(async()=>pending.resolve({status:'ok',version_key:projection.projection_of,has_visible_content:true,refresh_status:'failed'}));
  const body=JSON.stringify(view.toJSON());
  assert(body.includes('NEXT_OWNER_SAVED_MAP'));
  assert(!body.includes('更新結果を取得できませんでした。'));
  assert(!body.includes(projection.nodes[0].visible_label));
  await act(async()=>view.unmount());
});

test('an invalidated saved map clears immediately and keeps polling until its background replacement is saved',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const empty={...latest(),report_id:null,has_visible_content:false,meta:null,content_text:null,map_context:null,refresh_status:'running'};
  const next=copy(projection);next.projection_of='artifact:00000000000000000000000000000066@1';next.nodes[0].visible_label='SAVED_AFTER_INVALIDATION';
  let checks=0,reads=0;
  const h=harness(async url=>url.endsWith('/latest/status')
    ?++checks===1?{status:'ok',version_key:null,has_visible_content:false,refresh_status:'running'}
      :{status:'ok',version_key:next.projection_of,has_visible_content:true,refresh_status:null}
    :url.endsWith('?ensure=false&background=true')?++reads===1?empty:latest(next):{...latest(),refresh_status:'running'});
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;let view;
  await act(async()=>{view=Renderer.create(React.createElement(Screen));});
  assert(JSON.stringify(view.toJSON()).includes(projection.nodes[0].visible_label));
  await act(async()=>{t.mock.timers.tick(3000);});
  assert.equal(view.root.findAllByProps({testID:'watashi-map-v2'}).length,0);
  assert(JSON.stringify(view.toJSON()).includes('更新が終わると表示されます。'));
  assert.equal(reads,1);
  await act(async()=>{t.mock.timers.tick(3000);});
  assert.equal(checks,2);assert.equal(reads,2);
  assert(JSON.stringify(view.toJSON()).includes('SAVED_AFTER_INVALIDATION'));
  assert(!JSON.stringify(view.toJSON()).includes('わたしマップを更新中です。'));
  assert.equal(h.calls.filter(c=>c[1].includes('ensure=true')).length,1,'replacement polling cannot enqueue another job');
  await act(async()=>view.unmount());
});

function continuationFixture(map, offset, total) {
  const structure = map.overview.primary_structures[0];
  const items = Array.from({ length: Math.min(8, total - offset) }, (_, index) => {
    const item = offset + index + 1;
    return { axis_node_refs: structure.node_refs, from_ref: structure.node_refs[1], to_ref: `n${item + 4}`,
      title: `別の場面の項目${item}`, label: `選び方の違い${item}`, description: `約束がある場面との違い${item}` };
  });
  return { status: 'ok', report_id: id(map), projection_of: map.projection_of, items, offset,
    next_offset: offset + items.length < total ? offset + items.length : null };
}

test('map continuation flag must come from the authorized semantic wrapper', () => {
  const map = planMap('plus');
  const archived = row('2026-11-01', map);
  assert.equal(contract.checkedMapRow({ ...archived, map_has_overflow: true }, scopedPlan('plus')).map_has_overflow, false);
  assert.equal(contract.checkedMapRow(archived, { ...scopedPlan('plus'), map_has_overflow: true }).map_has_overflow, true);
  assert.equal(contract.checkedCurrentResult({ ...latest(map), ...scopedPlan('plus'), map_has_overflow: true }).map_has_overflow, true);
  assert.equal(contract.checkedMapRow({ ...archived, map_continuation_unconfirmed: true },
    scopedPlan('plus')).map_continuation_unconfirmed, false);
  assert.equal(contract.checkedCurrentResult({ ...latest(map), ...scopedPlan('plus'),
    map_continuation_unconfirmed: true }).map_continuation_unconfirmed, true);
  for (const bad of [
    { ...latest(map), ...scopedPlan('plus'), map_has_overflow: 'true' },
    { ...latest(map), ...scopedPlan('free'), map_has_overflow: true },
    { ...latest(), map_has_overflow: true },
    { ...latest(map), ...scopedPlan('plus'), map_continuation_unconfirmed: 'true' },
    { ...latest(map), ...scopedPlan('plus'), map_continuation_unconfirmed: true, map_has_overflow: true },
    { ...latest(map), ...scopedPlan('free'), map_continuation_unconfirmed: true },
  ]) assert.throws(() => contract.checkedCurrentResult(bad));
});

test('a saved month reads its bounded continuation on demand and ignores a late page after an owner change', async () => {
  const map = planMap('plus');
  map.nodes[1].node_kind = 'CHOICE_OUTPUT';
  const snapshotMonth = '2026-11-01';
  const next = deferred();
  const nextOwner = '00000000-0000-0000-0000-000000000002';
  let firstPageAttempts = 0;
  let secondPageAttempts = 0;
  const h = harness(async (url, options) => {
    assert.equal(options.headers['X-Watashi-Map-Continuation'], 'v1');
    assert.equal(options.headers['X-Watashi-Map-Continuation-Items'], 'v1');
    if (url.includes('/branches?')) {
      assert.equal(options.expectedUserId, owner);
      assert.equal(options.headers['X-Watashi-Map-Renderer'], 'semantic.v3');
      assert.match(url, new RegExp(`${id(map)}/branches\\?offset=\\d+&month=2026-11$`));
      if (url.includes('offset=8')) {
        const lastPage = continuationFixture(map, 8, 9);
        lastPage.items[0].to_ref = 'b1';
        return ++secondPageAttempts === 1 ? lastPage : next.promise;
      }
      const response = continuationFixture(map, 0, 9);
      if (++firstPageAttempts === 1) return { ...response, projection_of: 'artifact:00000000000000000000000000000099@1' };
      return response;
    }
    return { item: row(snapshotMonth, map), ...scopedPlan('plus'), map_has_overflow: options.expectedUserId === owner };
  });
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const screen = () => React.createElement(Screen, { reportId: id(map), month: snapshotMonth });
  let view;
  await act(async () => { view = Renderer.create(screen()); });
  const open = 'semantic-map-continuation-open';
  const control = testID => view.root.findByProps({ testID });
  const branchCalls = () => h.calls.filter(call => call[1].includes('/branches?'));
  assert.equal(branchCalls().length, 0);
  await act(async () => control(open).props.onPress());
  const displayed = () => JSON.stringify(view.toJSON());
  assert.match(displayed(), /図の続きの関係を取得できませんでした/);
  assert.doesNotMatch(displayed(), /別の場面の項目1/);
  await act(async () => button(view, '再取得').props.onPress());
  assert.match(displayed(), /先に約束したこと/);
  assert.match(displayed(), /自分の感覚を形に残す ／ 別の場面の項目1/);
  assert.match(displayed(), /約束がある場面との違い8/);
  assert.doesNotMatch(displayed(), /別の場面の項目9/);
  await act(async () => control('semantic-map-continuation-next').props.onPress());
  assert.match(displayed(), /別の場面の項目9/);
  assert.match(displayed(), /約束がある場面との違い9/);
  assert.doesNotMatch(displayed(), /別の場面の項目1/);
  assert.equal(view.root.findAllByProps({ testID: 'semantic-map-continuation-next' }).length, 0);
  await act(async () => control('semantic-map-continuation-previous').props.onPress());
  assert.match(displayed(), /別の場面の項目1/);
  await act(async () => control('semantic-map-continuation-next').props.onPress());
  assert.equal(branchCalls().length, 5);
  h.auth.session.user.id = nextOwner;
  h.plan.ownerId = nextOwner;
  await act(async () => view.update(screen()));
  assert.equal(branchCalls().at(-1)[2].signal.aborted, true);
  await act(async () => next.resolve(continuationFixture(map, 8, 9)));
  assert.equal(view.root.findAllByProps({ testID: open }).length, 0);
  assert.doesNotMatch(displayed(), /別の場面の項目[19]/);
  await act(async () => view.unmount());
});

test('PDF requires every continuation page from the selected report before calling the export bridge', async () => {
  const archived = planMap('plus');
  const current = planMap('plus');
  current.projection_of = 'artifact:00000000000000000000000000000066@1';
  const snapshotMonth = '2026-11-01';
  const exported = [];
  let breakFinalPage = true;
  const h = harness(async url => {
    if (url.includes('/branches?')) {
      assert.match(url, new RegExp(`${id(archived)}/branches\\?offset=\\d+&month=2026-11$`));
      const offset = Number(new URL(`https://example.com${url}`).searchParams.get('offset'));
      const response = continuationFixture(archived, offset, 27);
      if (offset === 24 && breakFinalPage) return { ...response, next_offset: offset };
      response.items.forEach((item, index) => { item.to_ref = `b${offset + index + 1}`; });
      return response;
    }
    if (url.includes('/reports/')) return { item: row(snapshotMonth, archived), ...scopedPlan('plus'), map_has_overflow: true };
    return { ...latest(current), ...scopedPlan('plus') };
  }, false, {
    saveAnalysisPdf: async options => { exported.push(options.html); return options.canShare(); },
  });
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen, { reportId: id(archived), month: snapshotMonth })); });
  await act(async () => button(view, '現在のマップと見比べる').props.onPress());
  const exportArchived = async () => {
    await act(async () => button(view, '当時のマップのPDF').props.onPress());
    await act(async () => h.alerts.at(-1)[2].find(option => option.text === 'PDFを保存').onPress());
  };
  await exportArchived();
  assert.equal(exported.length, 0);
  assert.match(h.alerts.at(-1)[1], /PDFに含める図の続きの関係を取得できませんでした/);
  breakFinalPage = false;
  await exportArchived();
  assert.equal(exported.length, 1);
  for (let item = 1; item <= 27; item++) {
    assert.equal(exported[0].split(`約束がある場面との違い${item}</p>`).length - 1, 1);
  }
  assert.deepEqual(h.calls.filter(call => call[1].includes('/branches?')).map(call => call[1].match(/offset=(\d+)/)[1]),
    ['0', '8', '16', '24', '0', '8', '16', '24']);
  await act(async () => view.unmount());
});

for (const archived of [false, true]) {
  test(`${archived ? 'archived' : 'current'} PDF waits for confirmation after the initial continuation check fails`, async () => {
    const base = planMap('plus');
    const restored = copy(base);
    restored.overview.primary_structures[0].description = '再取得で確かめた同じ保存版の説明です。';
    const snapshotMonth = '2026-11-01';
    const exports = [];
    let result = 'unknown';
    let reads = 0;
    const h = harness(async (url, options) => {
      assert.equal(options.expectedUserId, owner);
      assert.equal(options.headers['X-Watashi-Map-Continuation-Status'], 'v1');
      if (url.includes('/branches?')) {
        assert.equal(result, 'available');
        const response = continuationFixture(restored, 0, 1);
        response.items[0].to_ref = 'b1';
        return response;
      }
      if (reads++) {
        assert.equal(url, archived ? `/self-structure/reports/${id(base)}?month=${snapshotMonth}`
          : '/self-structure/latest?ensure=false');
      }
      const map = result === 'unknown' ? base : restored;
      const payload = archived ? { status: 'ok', item: row(snapshotMonth, map) } : latest(map);
      return { ...payload, ...scopedPlan('plus'),
        ...(result === 'unknown' ? { map_continuation_unconfirmed: true } : {}),
        ...(result === 'available' ? { map_has_overflow: true } : {}) };
    }, false, {
      saveAnalysisPdf: async options => { exports.push(options.html); return options.canShare(); },
      shareAnalysisPdf: async options => { exports.push(options.html); return options.canShare(); },
    });
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    const props = archived ? { reportId: id(base), month: snapshotMonth } : {};
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Screen, props)); });
    assert.match(JSON.stringify(view.toJSON()), /先に約束したこと/);
    const exportPdf = async action => {
      await act(async () => button(view, 'わたしマップをPDF保存').props.onPress());
      await act(async () => h.alerts.at(-1)[2].find(option => option.text === action).onPress());
    };
    await exportPdf('PDFを保存');
    assert.equal(exports.length, 0);
    assert.match(h.alerts.at(-1)[1], /PDFに含める図の続きの関係を取得できませんでした/);

    result = archived ? 'available' : 'none';
    await exportPdf('PDFで共有');
    assert.equal(exports.length, 1);
    assert.match(exports[0], /再取得で確かめた同じ保存版の説明です/);
    assert.equal(exports[0].includes('約束がある場面との違い1'), archived);
    await act(async () => view.unmount());
  });
}

test('the IF form distinguishes the two reasons for the same decision in a Premium map', async () => {
  const map = planMap('premium');
  map.overview.primary_structures[0].scope = 'across_records';
  const reasons = ['上司の力になりたくて', '仕事に興味があったため'];
  const title = '休日出勤を引き受けました';
  map.nodes.forEach((node, index) => Object.assign(node, { node_kind: 'CHOICE_OUTPUT', perspective: 'SELF',
    context: ['選んだ理由', reasons[index]], title, summary: title, explanation: reasons[index] + '、' + title + '。' }));
  const h = harness(async () => ({ ...latest(map), ...scopedPlan('premium') }), false);
  h.plan.tier = 'premium';
  h.native.Switch = 'Switch';
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen)); });
  for (const [index, node] of map.nodes.entries()) {
    const flow = view.root.findByProps({ testID: 'semantic-choice-flow' });
    await act(async () => flow.findByProps({ testID: 'semantic-node-' + node.node_ref }).props.onPress());
    const dismiss = view.root.findByType('ModalContent').props.onDismiss;
    await act(async () => view.root.findByProps({ testID: 'semantic-if-open' }).props.onPress());
    await act(async () => dismiss());
    const labels = view.root.findByProps({ testID: 'analysis-if-dialog' }).findAllByType('Text').map(t => t.props.children);
    assert(labels.includes(node.explanation));
    assert(!labels.some(text => String(text).includes(reasons[1 - index])));
    await act(async () => view.root.findByType('ModalContent').props.onRequestClose());
  }
  await act(async () => view.unmount());
});
