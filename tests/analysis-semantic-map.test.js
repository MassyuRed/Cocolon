const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const Renderer = require('react-test-renderer');
const babel = require('@babel/core');
const { act } = Renderer;
const root = path.resolve(__dirname, '..');
const fixture = require('./fixtures/analysis-semantic-map-v3-synthetic.json');
const { readSemanticMapProjection, buildSemanticMapLayout } = require('../components/selfStructure/semanticMapContract');
const { checkedCurrentResult } = require('../components/selfStructure/cumulativeMapContract');
const copy = value => JSON.parse(JSON.stringify(value));

function loadRenderer(platform = 'android') {
  const modules = new Map();
  function load(file) {
    const filename = path.resolve(root, file);
    if (modules.has(filename)) return modules.get(filename).exports;
    const source = babel.transformSync(fs.readFileSync(filename, 'utf8'), { filename,
      babelrc: false, configFile: false, presets: [require.resolve('@babel/preset-react')],
      plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')] }).code;
    const module = { exports: {} }; modules.set(filename, module);
    const localRequire = name => {
      if (name === 'react') return React;
      if (name === 'react-native') return { View: 'View', Text: 'Text', ScrollView: 'ScrollView', Platform: { OS: platform },
        TouchableOpacity: 'TouchableOpacity', Modal: props => props.visible
          ? React.createElement('ModalContent', props, props.children) : null,
        StyleSheet: { create: styles => styles, absoluteFill: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 } } };
      if (name === 'react-native-svg') return { __esModule: true, default: 'Svg', Path: 'Path' };
      if (name === 'react-native-safe-area-context') return { SafeAreaProvider: 'SafeAreaProvider', SafeAreaView: 'SafeAreaView' };
      if (name.endsWith('/uiTokens')) return { MODAL_ORIENTATIONS: ['portrait', 'landscape'] };
      if (name.startsWith('.')) return load(path.relative(root, path.resolve(path.dirname(filename), name + (name.endsWith('.js') ? '' : '.js'))));
      return require(name);
    };
    Function('require', 'module', 'exports', source)(localRequire, module, module.exports);
    return module.exports;
  }
  return load('components/selfStructure/WatashiMapV2Renderer.js').default;
}

test('semantic admission is closed and rejects fabricated graph references', () => {
  assert.deepEqual(readSemanticMapProjection({ watashiMap: fixture }), fixture);
  const bad = [];
  let p = copy(fixture); p.nodes[0].debug = 'private'; bad.push(p);
  p = copy(fixture); p.edges[0].to_ref = 'n99'; bad.push(p);
  p = copy(fixture); p.edges[0].relation_kind = 'CAUSE'; bad.push(p);
  p = copy(fixture); p.nodes[0].perspective = 'OTHER_PERSON_MIND'; bad.push(p);
  p = copy(fixture); p.nodes[0].evidence_badge_count = 0; bad.push(p);
  p = copy(fixture); p.accessibility_linear_order = ['n1', 'n2', 'n2', 'n4']; bad.push(p);
  for (const item of bad) assert.equal(readSemanticMapProjection(item), null);
  const coverage = { profile: 'cumulative.v1', source_count: 10, processed_count: 10,
    mapped_count: 4, unparsed_count: 0, excluded_count: 0, stale_supplement_count: 0 };
  assert.equal(checkedCurrentResult({ status: 'ok', has_visible_content: true, source_profile: 'cumulative.v1',
    report_id: '00000000-0000-0000-0000-000000000065', meta: fixture, map_context: coverage }).content_json.watashiMap.wire_kind, 'watashi.map.v3');
});

test('narrow graph keeps distinct node and relationship targets inside the canvas', () => {
  const crowded = copy(fixture);
  crowded.nodes = Array.from({length:12}, (_,i) => ({...fixture.nodes[i % 4], node_ref:`n${i+1}`}));
  crowded.accessibility_linear_order=crowded.nodes.map(n=>n.node_ref);
  crowded.edges=Array.from({length:11},(_,i)=>({...fixture.edges[i%3],edge_ref:`e${i+1}`,from_ref:'n1',to_ref:`n${i+2}`}));
  crowded.edges.push({...fixture.edges[0],edge_ref:'e12',from_ref:'n3',to_ref:'n10'});
  const disconnected=copy(crowded);disconnected.edges=[];
  for (const candidate of [fixture,crowded,disconnected]) for (const width of [280, 320, 350, 600]) {
    const layout = buildSemanticMapLayout(candidate, width);
    const targets = [...layout.nodes.map(n => n.box), ...layout.edges.map(e => e.labelBox)];
    for (const box of targets) {
      assert(box.width >= 44 && box.height >= 44);
      assert(box.x >= 0 && box.x + box.width <= layout.width);
      assert(box.y >= 0 && box.y + box.height <= layout.height);
    }
    for (let i = 0; i < targets.length; i += 1) for (let j = i + 1; j < targets.length; j += 1) {
      const a = targets[i], b = targets[j];
      assert(!(a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y), `overlap at width ${width}`);
    }
    assert.equal(layout.nodes.length, candidate.nodes.length);
    assert.equal(layout.edges.length, candidate.edges.length);
    assert(layout.edges.every(e => e.path.startsWith('M ') && e.path.includes(' L ')));
  }
});

test('legacy semantic map opens explanations without a link to original records', async () => {
  const Map = loadRenderer();
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: fixture })); });
  let body = JSON.stringify(view.toJSON());
  assert(body.includes(fixture.overview.summary));
  assert(body.includes('semantic-map-graph'));
  assert(!body.includes(fixture.nodes[0].explanation));
  assert(!body.includes('evidence_badge_count'));
  const renderedNode=view.root.findByProps({testID:'semantic-node-n1'});
  const renderedStyle=Object.assign({},...renderedNode.props.style.filter(Boolean));
  const expectedBox=buildSemanticMapLayout(fixture,340).nodes.find(n=>n.node_ref==='n1').box;
  assert.equal(renderedStyle.left,expectedBox.x);assert.equal(renderedStyle.top,expectedBox.y);
  assert.equal(renderedStyle.position,'absolute');assert.equal(renderedStyle.x,undefined);
  await act(async () => view.root.findByProps({ testID: 'semantic-node-n1' }).props.onPress());
  body = JSON.stringify(view.toJSON());
  assert(body.includes(fixture.nodes[0].explanation));
  assert(body.includes(fixture.nodes[0].unknowns[0]));
  assert(!body.includes('根拠の記録を見る'));
  await act(async () => view.root.findByType('ModalContent').props.onRequestClose());
  assert.equal(view.root.findAllByType('ModalContent').length, 0);
  await act(async () => view.root.findByProps({ testID: 'semantic-edge-e1' }).props.onPress());
  assert(JSON.stringify(view.toJSON()).includes(fixture.edges[0].explanation));
  await act(async () => view.unmount());
});

test('a different artifact cannot keep the previous node explanation open', async () => {
  const Map = loadRenderer(); let view;
  await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: fixture })); });
  await act(async () => view.root.findByProps({ testID: 'semantic-node-n1' }).props.onPress());
  const next = copy(fixture); next.projection_of = 'artifact:00000000000000000000000000000066@1';
  next.nodes[0].explanation = 'NEXT_ARTIFACT_EXPLANATION';
  await act(async () => view.update(React.createElement(Map, { contentJson: next })));
  assert.equal(view.root.findAllByType('ModalContent').length, 0);
  assert(!JSON.stringify(view.toJSON()).includes(fixture.nodes[0].explanation));
  await act(async () => view.unmount());
});

test('a long overview stays three lines above the graph and opens fully in the same detail modal', async () => {
  const Map=loadRenderer('android'),p=copy(fixture);
  p.overview.summary='長い全体の読みを省略せずに保存します。'.repeat(60);
  let view;await act(async()=>{view=Renderer.create(React.createElement(Map,{contentJson:p}));});
  const initialSummary=view.root.findAllByType('Text').find(n=>n.props.children===p.overview.summary);
  assert.equal(initialSummary.props.numberOfLines,3,'the graph must not follow an unrestricted text wall');
  assert(view.root.findByProps({testID:'semantic-map-graph'}));
  await act(async()=>view.root.findByProps({testID:'semantic-overview-open'}).props.onPress());
  let modal=view.root.findByType('ModalContent');
  const fullSummary=modal.findAllByType('Text').find(n=>n.props.children===p.overview.summary);
  assert.equal(fullSummary.props.numberOfLines,undefined,'expanded overview retains all information');
  const chooseNode=modal.findByProps({testID:'semantic-overview-node-n1'});
  await act(async()=>chooseNode.props.onPress());
  assert.equal(view.root.findAllByType('ModalContent').length,1,'overview and item share one native modal');
  modal=view.root.findByType('ModalContent');
  assert(JSON.stringify(modal.toJSON ? modal.toJSON() : view.toJSON()).includes(p.nodes[0].explanation));
  assert(!JSON.stringify(view.toJSON()).includes('根拠の記録を見る'));
  await act(async()=>view.unmount());
});

test('primary structures show the analysis and expand only the selected, explicitly related map items', async () => {
  const map = copy(fixture);
  const edge = map.edges[0];
  map.overview.primary_structures = [
    { title: '自分で決める余地', description: '自分の意見が入るかどうかを重く見ています。',
      scope: 'across_records', node_refs: [edge.from_ref, edge.to_ref] },
    { title: '残しておきたいもの', description: '風景を自分の目で選べたことが嬉しかったのですね。',
      scope: 'in_this_record', node_refs: ['n3'] },
  ];
  const Map = loadRenderer();
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: map })); });
  const headings = view.root.findAllByType('Text').filter(node => node.props.accessibilityRole === 'header');
  assert.deepEqual(headings.map(node => node.props.children), [...map.overview.primary_structures.map(s => s.title), map.overview.title]);
  const overview = view.root.findAllByType('Text').find(node => node.props.children === map.overview.summary);
  assert.equal(overview.props.numberOfLines, 3);
  for (const structure of map.overview.primary_structures) {
    assert(JSON.stringify(view.toJSON()).includes(structure.title));
    assert(JSON.stringify(view.toJSON()).includes(structure.description));
  }
  assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 0);
  await act(async () => view.root.findByProps({ testID: 'semantic-structure-toggle-0' }).props.onPress());
  assert(view.root.findByProps({ testID: `semantic-edge-${edge.edge_ref}` }));
  assert.equal(view.root.findAllByProps({ testID: 'semantic-node-n4' }).length, 0);
  await act(async () => view.root.findByProps({ testID: 'semantic-structure-toggle-1' }).props.onPress());
  assert(view.root.findByProps({ testID: 'semantic-node-n3' }));
  assert.equal(view.root.findAllByProps({ testID: `semantic-edge-${edge.edge_ref}` }).length, 0);
  const thin = copy(map);
  thin.projection_of = 'artifact:00000000000000000000000000000066@1';
  thin.overview.primary_structures = [];
  await act(async () => view.update(React.createElement(Map, { contentJson: thin })));
  assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 0);
  assert(JSON.stringify(view.toJSON()).includes(thin.overview.summary));
  await act(async () => view.unmount());
});

test('a primary structure belongs to the saved map and has a known scope and an explicit node set', () => {
  const structure = { title: '自分の言葉で決める', description: '本人の説明を受けています。',
    node_refs: ['n1'], scope: 'self_report' };
  const read = structures => readSemanticMapProjection({ ...fixture, overview: { ...fixture.overview, primary_structures: structures } });
  assert(read([structure]));
  assert(read([]));
  for (const invalid of [[structure, structure], [{ ...structure, node_refs: [] }], [{ ...structure, node_refs: ['n42'] }],
    [{ ...structure, node_refs: ['n1', 'n1'] }], [{ ...structure, node_refs: ['n1', 'n2', 'n3', 'n4', 'n5'] }],
    [{ ...structure, scope: 'personality' }], [{ ...structure, raw_record: 'private' }], null]) {
    assert.equal(read(invalid), null);
  }
});


test('map buttons read a reason once without repeating punctuation or the heading', async () => {
  for (const platform of ['ios', 'android']) {
    const Map = loadRenderer(platform);
    const data = copy(fixture);
    data.nodes[0].summary = '一回目は工具の数を確認したかった。二回目の理由は書かれていません。';
    data.nodes[1].summary = data.nodes[1].title + '。';
    data.edges[0].label = '用件は同じですか？';
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: data })); });
    const label = id => view.root.findByProps({ testID: id }).props.accessibilityLabel;
    assert.equal(label('semantic-node-' + data.nodes[0].node_ref),
      data.nodes[0].title + '。' + data.nodes[0].summary + '詳しい説明を開く');
    assert.equal(label('semantic-node-' + data.nodes[1].node_ref),
      data.nodes[1].title + '。詳しい説明を開く');
    assert.ok(label('semantic-edge-' + data.edges[0].edge_ref).endsWith('用件は同じですか？関係の説明を開く'));
    await act(async () => view.unmount());
  }
});

function twoChoices() {
  const value = copy(fixture);
  value.nodes = value.nodes.slice(0, 2).map((node, i) => {
    const reason = i ? '一度やってみたかった' : '時間がなかった';
    const title = i ? '発表を引き受けた' : '発表を断った';
    return { ...node, title, perspective: 'SELF', node_kind: 'CHOICE_OUTPUT', context: ['選んだ理由', reason],
      summary: title + '。', explanation: reason + 'ので、' + title + '。' };
  });
  value.accessibility_linear_order = ['n1', 'n2'];
  value.edges = [{ edge_ref: 'e1', from_ref: 'n1', to_ref: 'n2', relation_kind: 'CONTEXT_CONTRAST',
    label: '発表を頼まれたときの返事', explanation: '発表の依頼に対する返事が分かれました。' }];
  value.overview.primary_structures = [{ title: '同僚からの依頼', scope: 'across_records',
    description: '発表を断った日と引き受けた日がありました。', node_refs: ['n1', 'n2'] }];
  value.overview.summary = value.overview.primary_structures[0].description;
  return value;
}

test('map list and details show repeated headings once and preserve distinct summaries and evidence', async () => {
  for (const os of ['ios', 'android']) {
    const Map = loadRenderer(os);
    for (const tier of ['plus', 'premium']) {
      const data = twoChoices();
      const [first, second] = data.nodes;
      first.summary = first.title + (tier === 'premium' ? '。' : '');
      first.explanation = '時間がなかったからです。';
      first.unknowns = ['ほかに理由があったかどうか'];
      second.summary = second.title + 'のは、以前から関心があったからです。';
      const original = copy(data);
      let view;
      await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: data, mapSubscriptionTier: tier })); });
      const text = element => element.findAllByType('Text').map(n => n.props.children);
      const row = title => view.root.findAllByType('Text').find(n => n.props.children === title).parent;
      await act(async () => row('項目を一覧で読む').props.onPress());
      for (const node of [first, second]) {
        const item = row(node.title);
        assert.deepEqual(text(item), node === first ? [first.title] : [second.title, second.summary]);
        await act(async () => item.props.onPress());
        const dialog = view.root.findByType('ModalContent');
        const labels = text(dialog);
        assert.equal(labels.filter(label => label === node.title || label === node.summary).length, node === first ? 1 : 2);
        assert(labels.includes(node.title));
        if (node === second) assert(labels.includes(second.summary));
        assert(labels.includes(node.explanation));
        for (const unknown of node.unknowns) assert(labels.includes(unknown));
        await act(async () => dialog.props.onRequestClose());
      }
      assert.deepEqual(data, original);
      await act(async () => view.unmount());
    }
  }
});

test('Premium shows both reasons only when they are in the two explanations and keeps details accessible', async () => {
  for (const os of ['ios', 'android']) {
    const Map = loadRenderer(os);
    for (const tier of ['plus', 'premium']) {
      const p = twoChoices();
      p.nodes[0].summary = '時間がなかったので、発表を断りました。';
      const ui = contentJson => React.createElement(Map, { contentJson, mapSubscriptionTier: tier });
      let view;
      await act(async () => { view = Renderer.create(ui(p)); });
      assert.equal(JSON.stringify(view.toJSON()).split(p.overview.summary).length - 1, 1);
      await act(async () => view.root.findByProps({ testID: 'semantic-structure-toggle-0' }).props.onPress());
      const flowCount = () => view.root.findAllByProps({ testID: 'semantic-choice-flow' }).length;
      assert.equal(flowCount(), tier === 'premium' ? 1 : 0);
      const node = view.root.findByProps({ testID: 'semantic-node-n1' });
      if (tier === 'premium') {
        assert.equal(node.props.accessibilityLabel, '場面1。選んだ理由。時間がなかった。取った行動。発表を断った。詳しい説明を開く');
        assert(JSON.stringify(view.toJSON()).includes('一度やってみたかった'));
      }
      await act(async () => node.props.onPress());
      assert(JSON.stringify(view.toJSON()).includes(p.nodes[0].explanation));
      await act(async () => view.root.findByType('ModalContent').props.onRequestClose());
      await act(async () => view.root.findByProps({ testID: 'semantic-edge-e1' }).props.onPress());
      assert(JSON.stringify(view.toJSON()).includes(p.edges[0].explanation));
      await act(async () => view.root.findByType('ModalContent').props.onRequestClose());
      const unsupported = copy(p);
      unsupported.nodes[0].context[1] = '根拠のない理由';
      await act(async () => view.update(ui(unsupported)));
      assert.equal(flowCount(), 0);
      assert(view.root.findByProps({ testID: 'semantic-map-graph' }));
      assert(!JSON.stringify(view.toJSON()).includes('根拠のない理由'));
      await act(async () => view.unmount());
    }
  }
});

test('a measured long label and title remain complete and do not overlap after a width change', async () => {
  const Map = loadRenderer(), p = twoChoices();
  p.nodes[0].title = '先輩の依頼は引き受け、同僚の依頼は断った理由を自分の言葉で伝えた';
  p.edges[0].label = 'どちらの依頼を引き受けるかを決めるときに考えたこと';
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: p, mapSubscriptionTier: 'plus' })); });
  const by = testID => view.root.findByProps({ testID });
  const box = testID => Object.assign({}, ...by(testID).props.style);
  await act(async () => by('semantic-structure-toggle-0').props.onPress());
  for (const [width, nodeHeight, edgeHeight] of [[280, 205, 110], [420, 120, 62], [200, 310, 142]]) {
    await act(async () => by('semantic-map-graph').props.onLayout({ nativeEvent: { layout: { width } } }));
    const title = by('semantic-node-n1').findAllByType('Text').find(t => t.props.children === p.nodes[0].title);
    const edge = by('semantic-edge-e1').findByType('Text');
    assert.equal(title.props.numberOfLines, undefined);
    assert.equal(edge.props.numberOfLines, undefined);
    assert.equal(edge.props.children, p.edges[0].label);
    await act(async () => {
      title.parent.props.onLayout({ nativeEvent: { layout: { height: nodeHeight } } });
      edge.props.onLayout({ nativeEvent: { layout: { height: edgeHeight } } });
    });
    const a = box('semantic-node-n1'), relation = box('semantic-edge-e1'), b = box('semantic-node-n2');
    assert(a.height >= nodeHeight && relation.height >= edgeHeight);
    assert(a.top + a.height < relation.top && relation.top + relation.height < b.top);
    for (const item of [a, relation, b]) assert(item.left >= 0 && item.left + item.width <= width);
    assert(view.root.findAllByType('Svg').every(svg => svg.props.height <= 512));
  }
  await act(async () => view.unmount());
});
