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
function harness(get) {
  const auth={session:{user:{id:owner}}}, plan={tier:'free',loading:false}, calls=[];
  const modules=new Map(), focus={value:true}, appListeners=new Set();
  const appState={currentState:'active',addEventListener:(event,listener)=>{appListeners.add(listener);return {remove:()=>appListeners.delete(listener)};}};
  const native={AppState:appState,View:'View',Text:'Text',ScrollView:'ScrollView',TouchableOpacity:'TouchableOpacity',ActivityIndicator:'ActivityIndicator',SafeAreaView:'SafeAreaView',
    Modal: props=>props.visible ? React.createElement('ModalContent',props,props.children) : null,
    FlatList: props=>React.createElement('FlatList',props,props.data.map(item=>React.createElement(React.Fragment,{key:props.keyExtractor(item)},props.renderItem({item})))),
    StyleSheet:{create:x=>x},Alert:{alert(){}},NativeModules:{},Linking:{},Share:{},RefreshControl:'RefreshControl'};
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
      if(name==='@react-navigation/native')return {useIsFocused:()=>focus.value};
      if(name==='react-native-svg')return {__esModule:true,default:'Svg',Path:'Path'};
      if(name==='react-native-safe-area-context')return {SafeAreaView:'SafeAreaView',SafeAreaProvider:'SafeAreaProvider'};
      if(name.includes('react-native-vector-icons'))return ()=>null;
      if(name.startsWith('.')) {
        let target=path.resolve(path.dirname(f),name);if(!target.endsWith('.js'))target+='.js';
        if(target.endsWith('/AuthContext.js'))return {useAuth:()=>auth};
        if(target.endsWith('/SubscriptionContext.js'))return {useSubscription:()=>plan};
        if(target.endsWith('/theme/ThemeContext.js'))return {useTheme:()=>({colors:{},themeName:'light'})};
        if(target.endsWith('/lib/apiClient.js'))return api;
        if(target.endsWith('/ui/applyTypographyTokens.js'))return {applyTypographyTokens:x=>x};
        if(target.endsWith('/components/CocolonBackButton.js'))return ()=>null;
        if(target.endsWith('/components/CocolonButton.js'))return props=>React.createElement('TouchableOpacity',
          {...props,disabled:!!props.disabled||!!props.loading},React.createElement('Text',null,props.children??props.title));
        return load(path.relative(root,target));
      }
      return require(name);
    };
    Function('require','module','exports',code)(req,m,m.exports);return m.exports;
  }
  return {auth,plan,calls,load,focus,setAppState:next=>{appState.currentState=next;for(const listener of appListeners)listener(next);}};
}

test('cumulative admission binds profile, counts, artifact id and projection',()=>{
  assert.equal(contract.checkedCurrentResult(latest()).id,id(projection));
  for(const bad of [ {...latest(),source_profile:'period.v1'}, {...latest(),report_id:'bad'},
    {...latest(),map_context:{...counts,source_count:NaN}}, {...latest(),map_context:{...counts,source_count:4}} ]) {
    assert.throws(()=>contract.checkedCurrentResult(bad));
  }
});

test('Free reads the common full map and acknowledges only its displayed identity',async()=>{
  const h=harness(async()=>latest());const View=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;const seen=[];
  let view;await act(async()=>{view=Renderer.create(React.createElement(View,{onLatestSeenVersion:x=>seen.push(x),embedded:true,hideHeader:true}));});
  assert(JSON.stringify(view.toJSON()).includes('watashi-map-v2'));
  assert.equal(view.root.findAllByType('ScrollView').length,0,'embedded map delegates vertical scrolling to its parent');
  assert.deepEqual(seen,[projection.projection_of]);
  assert(h.calls.every(c=>c[2].expectedUserId===owner));
  await act(async()=>view.unmount());
});

test('Free explains a confirmed paid-plan requirement without prompting a network retry', async () => {
  for (const detail of ['watashi_map_paid_plan_required', 'unrelated_denial']) {
    const h = harness(async () => { throw Object.assign(new Error('denied'), { status: 403, body: { detail } }); });
    const View = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;
    await act(async () => { view = Renderer.create(React.createElement(View)); });
    const planRequired = detail === 'watashi_map_paid_plan_required';
    const rendered = JSON.stringify(view.toJSON());
    assert.equal(rendered.includes('わたしマップは有料プランでご利用いただけます。'), planRequired);
    assert.equal(rendered.includes('再取得'), !planRequired);
    assert.equal(rendered.includes('watashi-map-v2'), false);
    assert.equal(h.calls.length, 1);
    await act(async () => view.unmount());
  }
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
  assert(!button(view,'再取得'),'a successful comparison does not need a retry');
  assert(h.calls.every(c=>!c[1].includes('force=true')),'monthly comparison never forces a fresh analysis');
  assert.equal(JSON.stringify(stored),before);
  await act(async()=>view.unmount());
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
  h.auth.session.user.id=nextOwner;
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
  h.auth.session.user.id='00000000-0000-0000-0000-000000000002';h.plan.tier='plus';
  await act(async()=>view.update(React.createElement(View,props)));
  const obsolete=copy(projection);obsolete.nodes[0].visible_label='OBSOLETE_OWNER_VALUE';
  await act(async()=>pending.resolve(latest(obsolete)));
  assert(!JSON.stringify(view.toJSON()).includes('OBSOLETE_OWNER_VALUE'));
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

test('history opens only the most recently selected month',async()=>{
  const a=deferred(),b=deferred();const rows=[row('2026-10-01'),row('2026-09-01')];
  const h=harness(url=>url.includes('/history')?{items:rows,has_more:false}:url.includes('2026-10-01')?a.promise:b.promise);
  const History=h.load('screens/SelfStructureReportHistoryScreen.js').default;let view;const opened=[];
  await act(async()=>{view=Renderer.create(React.createElement(History,{onOpenReport:x=>opened.push(x)}));});
  await act(async()=>{button(view,'2026年10月').props.onPress();});
  await act(async()=>{button(view,'2026年9月').props.onPress();});
  await act(async()=>b.resolve({item:rows[1]}));await act(async()=>a.resolve({item:rows[0]}));
  assert.deepEqual(opened.map(x=>x.snapshot_month),['2026-09-01']);
  assert(h.calls.every(c=>c[2].expectedUserId===owner));
  await act(async()=>view.unmount());
});

test('Free monthly access does not unlock the existing paid PDF export',()=>{
  const h=harness(()=>({}));const policy=h.load('components/selfStructure/watashiMapAccessPolicy.js');
  assert.equal(policy.canViewWatashiMapHistory('free'),true);
  assert.equal(policy.getWatashiMapHistoryLimit('free'),2);assert.equal(policy.getWatashiMapHistoryLimit('plus'),12);
  assert.equal(policy.getWatashiMapHistoryLimit('premium'),null);
  assert.equal(policy.canExportWatashiMapPdf('free'),false);
});

test('semantic renderer is negotiated with owner binding and processing metadata starts collapsed',async()=>{
  const result={...latest(semantic),map_context:{...counts,processed_count:4,mapped_count:3,unparsed_count:1,excluded_count:1}};
  const h=harness(async()=>result);
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let guideOpens=0;
  let view;await act(async()=>{view=Renderer.create(React.createElement(Screen,{embedded:true,hideHeader:true,onOpenGuide:()=>guideOpens++}));});
  assert.equal(view.root.findAllByProps({testID:'watashi-map-v3'}).length,1);
  assert(JSON.stringify(view.toJSON()).includes(semantic.overview.title));
  assert(!JSON.stringify(view.toJSON()).includes('対象：感情入力の記録'));
  assert(!JSON.stringify(view.toJSON()).includes('根拠として結び付いた記録'));
  const latestCall=h.calls.find(c=>c[1].includes('/latest?ensure=true'));
  assert.equal(latestCall[2].headers['X-Watashi-Map-Renderer'],'semantic.v2');
  assert.equal(latestCall[2].timeoutMs,15000);
  assert(latestCall[1].includes('background=true'));
  assert.equal(latestCall[2].expectedUserId,owner);
  assert.equal(h.calls.length,1);
  assert(!button(view,'分析の使い方を見る'));
  await act(async()=>button(view,'分析について').props.onPress());
  const about=JSON.stringify(view.toJSON());
  assert(about.includes('対象の記録5件／根拠として結び付いた記録3件'));
  assert(about.includes('図に結び付けていない記録1件／分析に使っていない記録1件'));
  assert(!about.includes('構造に反映できた記録'));
  assert(!about.includes('未解析の範囲'));
  button(view,'分析の使い方を見る').props.onPress();
  assert.equal(guideOpens,1);
  await act(async()=>view.unmount());
});

test('an older renderer restores relationships by reading the same current report without another ensure',async()=>{
  const saved = downgrade(semantic);
  const h = harness(async (url, opts) => {
    if (requestedRenderer(opts) === 'semantic.v2') return latest(saved);
    assert(url.endsWith(`/reports/${id(saved)}`));
    // An ID can be both the latest and the month's snapshot. Keep latest metadata.
    return { item: row('2026-11-01', semantic) };
  });
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const seen = [];
  let view;
  await act(async()=>{view=Renderer.create(React.createElement(Screen,{onLatestSeenVersion:x=>seen.push(x)}));});
  assert.equal(view.root.findAllByProps({testID:'watashi-map-v3'}).length,1);
  assert(JSON.stringify(view.toJSON()).includes(semantic.edges[0].label));
  await act(async()=>button(view,'分析について').props.onPress());
  assert(!JSON.stringify(view.toJSON()).includes('月次保存日時'));
  assert.deepEqual(h.calls.map(c=>requestedRenderer(c[2])),['semantic.v2','semantic.v1']);
  assert.equal(h.calls.filter(c=>c[1].includes('ensure=true')).length,1);
  assert(h.calls.every(c=>c[2].expectedUserId===owner));
  assert.deepEqual(seen,[saved.projection_of]);
  await act(async()=>view.unmount());
});

test('semantic fallback keeps the selected history month separate from its current comparison',async()=>{
  const month = '2026-10-01';
  const archive = copy(semantic);
  archive.projection_of = 'artifact:00000000000000000000000000000066@1';
  archive.overview.title = '保存月の分析';
  const h = harness(async (url, opts) => {
    const old = requestedRenderer(opts) === 'semantic.v2';
    if (url.includes('/latest?')) return latest(downgrade(semantic));
    if (url.endsWith(`/reports/${id(archive)}?month=${month}`)) {
      return { item: row(month, old ? downgrade(archive) : archive) };
    }
    assert(url.endsWith(`/reports/${id(semantic)}`));
    assert(!old);
    return { item: row(null, semantic) };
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

test('semantic fallback keeps a transiently unavailable legacy map and rejects a different report',async()=>{
  for (const transient of [true,false]) {
    const h = harness(async (url, opts) => {
      if (requestedRenderer(opts)==='semantic.v2') return latest(downgrade(semantic));
      if (transient) throw Object.assign(new Error('temporarily unavailable'),{status:503});
      const different=copy(semantic);
      different.projection_of='artifact:00000000000000000000000000000066@1';
      return {item:row(null,different)};
    });
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;
    await act(async()=>{view=Renderer.create(React.createElement(Screen));});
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
    if (requestedRenderer(opts)==='semantic.v1') return pending.promise;
    return opts.expectedUserId===owner?latest(downgrade(semantic)):latest(next);
  });
  const Screen=h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  const seen=[];
  const element=()=>React.createElement(Screen,{onLatestSeenVersion:x=>seen.push(x)});
  let view;
  await act(async()=>{view=Renderer.create(element());});
  const previousFallback=h.calls.find(c=>requestedRenderer(c[2])==='semantic.v1')[2];
  assert.equal(previousFallback.signal.aborted,false);
  h.auth.session={user:{id:nextOwner}};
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
    assert.equal(h.calls[0][2].headers['X-Watashi-Map-Renderer'],'semantic.v2');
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
  assert.equal(h.calls[1][2].headers['X-Watashi-Map-Renderer'],'semantic.v2');
  assert(!button(view,'更新を再試行'));
  await act(async()=>view.unmount());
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

test('a retained map stays readable without current-map actions, including on the embedded analysis screen', async () => {
  for (const tier of ['plus', 'premium']) {
    const data = scopedReport(tier);
    let retained = true;
    const seen = [];
    const h = harness(async (_, options) => {
      if (!retained) return data;
      if (options.headers['X-Watashi-Map-Retained-Read'] === 'v1') {
        return { ...data, reason:'analysis_previous_map_retained', refresh_status:null };
      }
      return { ...data, report_id:null, meta:null, has_visible_content:false, reason:'no_visible_content' };
    });
    h.plan.tier = tier;
    const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    const embedded = tier === 'premium';
    const screen = () => React.createElement(Screen, { embedded, hideHeader:embedded, onLatestSeenVersion:key=>seen.push(key) });
    let view;
    await act(async () => { view = Renderer.create(screen()); });
    const body = () => JSON.stringify(view.toJSON());
    const map = () => view.root.findByType(h.load('components/selfStructure/SemanticWatashiMap.js').default);
    assert.equal(body().includes('前回保存したマップ'), !embedded);
    assert(body().includes('前回の分析を表示しています。'));
    assert(!body().includes('今のわたしマップ') && !body().includes('更新中です'));
    assert(body().includes(data.meta.overview.primary_structures[0].description));
    assert(!body().includes('semantic-overview-correction'));
    assert.deepEqual(seen, [], 'a previous map cannot replace the latest read receipt');
    assert.equal(map().props.onExploreIf, undefined);
    assert.equal(!!button(view, '保存した関心の方向'), tier === 'premium');
    h.focus.value = false;
    await act(async () => view.update(screen()));
    retained = false;
    h.focus.value = true;
    await act(async () => view.update(screen()));
    assert(!body().includes('前回の分析') && !body().includes('前回保存したマップ'));
    assert.equal(body().includes('今のわたしマップ'), !embedded);
    assert(body().includes('semantic-overview-correction'));
    assert.deepEqual(seen, [data.meta.projection_of]);
    assert.equal(typeof map().props.onExploreIf === 'function', tier === 'premium');
    assert.equal(h.calls.length, 2);
    await act(async () => view.unmount());
  }
});

test('status changes between current and retained reread the same map version without requesting generation', async t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const data = scopedReport('plus');
  let checks = 0;
  const h = harness(async url => {
    if (url.endsWith('/latest/status')) {
      checks++;
      return { status:'ok', version_key:data.meta.projection_of, has_visible_content:true,
        skip_reason:checks === 1 ? 'analysis_previous_map_retained' : null, refresh_status:checks === 1 ? 'running' : null };
    }
    return { ...data, reason:checks === 1 ? 'analysis_previous_map_retained' : 'up_to_date',
      refresh_status:['queued','running',null][checks] };
  });
  h.plan.tier = 'plus';
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen)); });
  const body = () => JSON.stringify(view.toJSON());
  assert(body().includes('semantic-overview-correction'));
  await act(async () => { t.mock.timers.tick(3000); });
  assert(body().includes('前回の分析を表示しています。') && body().includes('わたしマップを更新中です。'));
  assert(!body().includes('semantic-overview-correction') && !body().includes('保存したマップを先に表示'));
  await act(async () => { t.mock.timers.tick(3000); });
  assert(body().includes('今のわたしマップ') && body().includes('semantic-overview-correction'));
  assert(!body().includes('前回の分析') && !body().includes('更新中です'));
  assert.equal(h.calls.filter(c => c[1].includes('ensure=true')).length, 1);
  assert.equal(h.calls.filter(c => c[1].endsWith('?ensure=false&background=true')).length, 2);
  assert(h.calls.every(c => c[2].headers?.['X-Watashi-Map-Retained-Read'] === 'v1'));
  await act(async () => view.unmount());
});

test('a retained comparison is labeled separately from the monthly snapshot and the current map', async () => {
  const stored = row();
  const h = harness(async url => url.includes('/reports/') ? {item:stored}
    : { ...latest(semantic), reason:'analysis_previous_map_retained', refresh_status:'failed' });
  h.plan.tier = 'plus';
  const Screen = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen,{reportId:stored.id,month:stored.snapshot_month})); });
  await act(async () => button(view,'現在のマップと見比べる').props.onPress());
  const labels = view.root.findAllByType('Text').map(n => [].concat(n.props.children).join(''));
  assert(h.calls.filter(c => c[1].includes('/reports/')).every(c => !c[2].headers?.['X-Watashi-Map-Retained-Read']));
  assert.equal(h.calls.find(c => c[1].includes('/latest?'))[2].headers?.['X-Watashi-Map-Retained-Read'], 'v1');
  assert(labels.includes('当時：2026年10月') && !labels.includes('現在'));
  const previous = labels.indexOf('前回保存したマップ');
  assert(previous > labels.indexOf('当時：2026年10月'));
  assert.equal(labels[previous + 1], '前回の分析を表示しています。');
  assert(labels.includes(semantic.overview.title));
  assert(button(view,'再取得') && !button(view,'更新を再試行'));
  await act(async () => button(view,'当時のマップだけを見る').props.onPress());
  assert(!JSON.stringify(view.toJSON()).includes('前回の分析'));
  await act(async () => view.unmount());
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
  assert(JSON.stringify(view.toJSON()).includes('更新結果を取得できませんでした。'));
  assert(button(view,'更新を再試行'));
  await act(async()=>button(view,'更新を再試行').props.onPress());
  assert(h.calls.at(-1)[1].endsWith('?ensure=true&background=true&force=true'));
  await act(async()=>view.unmount());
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
  h.auth.session.user.id=nextOwner;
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

function scopedReport(tier) {
  const p = copy(semantic);
  p.nodes = []; p.edges = []; p.accessibility_linear_order = [];
  const primary_structures = ['自分で決めること', '予定を守ること', '相手に合わせること'].map((title, i) => ({
    title, scope: 'in_this_record', node_refs: [], description: ['自分で返事を決めました。', '先約を守りました。', '相談して都合を合わせました。'][i],
  }));
  p.overview.primary_structures = primary_structures;
  if (tier === 'premium') p.overview.structure_relations = [
    { kind: 'COEXISTENCE', first_index: 0, second_index: 1, description: '自分の意思で、先約を守ると答えました。' },
    { kind: 'PRIORITY', first_index: 1, second_index: 2, description: '誘われたときも、先約を優先しました。' },
  ];
  p.overview.summary = primary_structures.map(s => s.description).concat((p.overview.structure_relations || []).map(r => r.description)).join('\n');
  return { ...latest(p), map_plan_scoped: true, map_subscription_tier: tier };
}

test('paid maps ask for v3, keep written readings without diagrams, and only Premium requests structure relations', async () => {
  for (const tier of ['plus', 'premium']) {
    const data = scopedReport(tier);
    const h = harness(async () => data); h.plan.tier = tier;
    const View = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
    let view;
    await act(async () => { view = Renderer.create(React.createElement(View)); });
    assert.equal(h.calls.length, 1);
    assert.equal(requestedRenderer(h.calls[0][2]), 'semantic.v3');
    assert.equal(h.calls[0][2].headers['X-Watashi-Map-Structure-Relations'], tier === 'premium' ? 'v1' : undefined);
    const body = JSON.stringify(view.toJSON());
    for (const section of data.meta.overview.primary_structures) assert.equal(body.split(section.description).length - 1, 1);
    assert(!body.includes('semantic-structure-toggle-') && !body.includes('項目を一覧で読む'));
    assert.equal(body.includes('semantic-structure-relations'), tier === 'premium');
    if (tier === 'premium') {
      for (const r of data.meta.overview.structure_relations) assert.equal(body.split(r.description).length - 1, 1);
      assert(body.includes('自分で決めることと予定を守ることが両立した関係'));
      assert(body.includes('予定を守ることを相手に合わせることより優先した関係'));
      const { mapCorrectionTargets } = require('../components/selfStructure/mapCorrectionContract');
      assert.equal(mapCorrectionTargets(data.meta, 'overview', 'overview', tier)[0].text, data.meta.overview.title);
    }
    await act(async () => view.unmount());
  }
});

test('an authorized Free scoped reading missing from a v2 result is recovered without a second ensure', async () => {
  const data = scopedReport('free');
  const h = harness(async (_, options) => requestedRenderer(options) === 'semantic.v2' ? { ...data, meta: null } : data);
  const View = h.load('components/selfStructure/CumulativeWatashiMapView.js').default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(View)); });
  assert.deepEqual(h.calls.map(c => requestedRenderer(c[2])), ['semantic.v2', 'semantic.v3']);
  assert(h.calls[1][1].endsWith('?ensure=false&background=true'));
  assert.equal(h.calls[1][2].headers['X-Watashi-Map-Structure-Relations'], undefined);
  assert(JSON.stringify(view.toJSON()).includes(data.meta.overview.primary_structures[0].description));
  await act(async () => view.unmount());
});

test('scoped plans and Premium relation references bind to the displayed current or saved map', () => {
  const data = scopedReport('premium');
  const saved = row('2026-11-01', data.meta);
  assert.equal(contract.checkedMapRow(saved, data, 'premium').map_subscription_tier, 'premium');
  assert.throws(() => contract.checkedMapRow(saved, data, 'plus'));
  assert.throws(() => contract.checkedCurrentResult(data, 'free'));
  for (const mutation of [
    d => { d.map_subscription_tier = 'plus'; }, d => { d.map_subscription_tier = null; },
    d => { d.map_plan_scoped = false; }, d => { d.map_plan_scoped = 'true'; },
    d => { d.meta.overview.structure_relations[0].second_index = 0; },
    d => { d.meta.overview.structure_relations[0].first_index = 3; },
    d => { d.meta.overview.structure_relations[0].kind = 'CAUSE'; },
    d => { d.meta.overview.structure_relations[0].source_text = 'private'; },
  ]) {
    const bad = copy(data); mutation(bad);
    assert.throws(() => contract.checkedCurrentResult(bad));
  }
});
