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
  for (const invalid of [[structure, structure], [{ ...structure, node_refs: null }], [{ ...structure, node_refs: ['n42'] }],
    [{ ...structure, node_refs: ['n1', 'n1'] }], [{ ...structure, node_refs: ['n1', 'n2', 'n3', 'n4', 'n5'] }],
    [{ ...structure, scope: 'personality' }], [{ ...structure, raw_record: 'private' }], null]) {
    assert.equal(read(invalid), null);
  }
});

test('semantic relation indices refer only to the primary structures of this saved version', () => {
  const map = copy(fixture);
  map.overview.primary_structures = [
    { title: '提出期限', description: '間に合うかを考えた。', scope: 'across_records', node_refs: [] },
    { title: '手伝いの時間', description: '手伝う時間を確保したかった。', scope: 'across_records', node_refs: [] },
  ];
  map.nodes = []; map.edges = []; map.accessibility_linear_order = [];
  const relation = { kind: 'PRIORITY', first_index: 0, second_index: 1,
    description: '私は、手伝いの時間より提出期限を優先しました。' };
  map.overview.structure_relations = [relation];
  assert.deepEqual(readSemanticMapProjection(map), map);
  for (const bad of [ { ...relation, first_index: 1 }, { ...relation, second_index: 2 },
    { ...relation, second_index: '1' }, { ...relation, kind: 'CAUSE' }, { ...relation, description: ' ' },
    { ...relation, source_envelope_id: 'private' } ]) {
    assert.equal(readSemanticMapProjection({ ...map, overview: { ...map.overview, structure_relations: [bad] } }), null);
  }
  const old = { ...map, overview: { title: '関係のない旧版', summary: '本文' } };
  assert.equal(readSemanticMapProjection(old), null);
});

test('Premium structure diagrams show which structure was prioritized and when two coexisted', async () => {
  const map = copy(fixture);
  map.overview.primary_structures = [
    { title: '提出期限', description: '間に合うかを考えた。', scope: 'across_records', node_refs: [] },
    { title: '手伝いの時間', description: '手伝う時間を確保したかった。', scope: 'across_records', node_refs: [] },
  ];
  map.nodes = []; map.edges = []; map.accessibility_linear_order = [];
  const priority = '私は、手伝いの時間より提出期限を優先しました。';
  const coexistence = '私は、提出期限と手伝いの時間を両立できました。';
  map.overview.structure_relations = [
    { kind: 'PRIORITY', first_index: 0, second_index: 1, description: priority },
    { kind: 'COEXISTENCE', first_index: 0, second_index: 1, description: coexistence },
  ];
  const Map = loadRenderer(); let view;
  await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: map, showStructureRelations: true })); });
  const diagram = index => view.root.findByProps({testID: `semantic-structure-relation-diagram-${index}`});
  const labels = index => diagram(index).findAllByType('Text').map(node => node.props.children);
  assert.deepEqual(labels(0), ['手伝いの時間', '優先 →', '提出期限']);
  assert.deepEqual(labels(1), ['提出期限', '─ 両立 ─', '手伝いの時間']);
  assert(diagram(0).props.accessibilityLabel.includes('「提出期限」を「手伝いの時間」より優先'));
  for (const text of [priority, coexistence]) assert(view.root.findAllByType('Text').some(node => node.props.children === text));
  assert.equal(view.root.findAllByProps({testID: 'semantic-structure-toggle-0'}).length, 0);
  await act(async () => view.update(React.createElement(Map, { contentJson: map })));
  assert.equal(view.root.findAllByProps({testID: 'semantic-structure-relation-diagram-0'}).length, 0);
  await act(async () => view.unmount());
});
