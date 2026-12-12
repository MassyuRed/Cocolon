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

function loadRenderer(platform = 'android', dimensions = { width: 390, height: 800, fontScale: 1 }) {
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
        TouchableOpacity: 'TouchableOpacity', useWindowDimensions: () => dimensions, Modal: props => props.visible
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
  for (const candidate of [fixture,crowded,disconnected]) for (const width of [136, 240, 280, 320, 350, 600]) {
    const layout = buildSemanticMapLayout(candidate, width);
    assert.equal(layout.width, width);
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

const pathPoints = path => path.match(/-?[\d.]+ -?[\d.]+/g).map(point => point.split(' ').map(Number));
function crossesLabel(start, end, box) {
  const [x, y] = start, [nextX, nextY] = end;
  if (x === nextX) return x > box.x && x < box.x + box.width
    && Math.max(y, nextY) > box.y && Math.min(y, nextY) < box.y + box.height;
  return y > box.y && y < box.y + box.height
    && Math.max(x, nextX) > box.x && Math.min(x, nextX) < box.x + box.width;
}

test('the two branches in the saved garden map avoid each other’s labels', () => {
  const garden = require('../Cocolon_前提資料/observation_learning/trials/2026-11-01-analysis-model-fields/semantic_map_budget512-H04_garden.projection.json');
  assert(readSemanticMapProjection(garden));
  for (const width of [136, 240, 280, 320, 440]) for (const textHeights of [{}, { n1: 144, e1: 84, e2: 100 }]) {
    const layout = buildSemanticMapLayout(garden, width, textHeights);
    for (const edge of layout.edges) {
      const other = layout.edges.find(candidate => candidate !== edge);
      const points = pathPoints(edge.path);
      assert(!points.slice(1).some((point, index) => crossesLabel(points[index], point, other.labelBox)),
        `${edge.edge_ref} crosses ${other.edge_ref} at width ${width}`);
      assert.equal(edge.arrowPath, '');
    }
  }
});

test('a later single-item row splits both ways without taking a neighboring item’s lane', () => {
  const map = copy(fixture);
  map.nodes = map.nodes.slice(0, 4);
  map.accessibility_linear_order = map.nodes.map(node => node.node_ref);
  map.overview.primary_structures = [{ title: '判断の分かれ目', description: '条件の違いを比べた同じ保存版。',
    scope: 'across_records', node_refs: map.accessibility_linear_order }];
  const layoutFor = (pairs, width, textHeights) => {
    map.edges = pairs.map(([from_ref, to_ref], i) => ({ ...fixture.edges[i], from_ref, to_ref,
      relation_kind: 'CONTEXT_CONTRAST' }));
    const projected = readSemanticMapProjection(map, 'plus');
    assert(projected);
    return buildSemanticMapLayout(projected, width, textHeights);
  };
  for (const width of [136, 240, 340, 440, 482]) for (const textHeights of [{}, { n2: 144, e2: 84, e3: 100 }]) {
    for (const [left, right] of [['n3', 'n4'], ['n4', 'n3']]) {
      const layout = layoutFor([['n1', 'n2'], ['n2', left], ['n2', right]], width, textHeights);
      const [, leftEdge, rightEdge] = layout.edges;
      for (const [edge, neighbor] of [[leftEdge, rightEdge], [rightEdge, leftEdge]]) {
        const points = pathPoints(edge.path);
        assert(!points.slice(1).some((point, index) => crossesLabel(points[index], point, neighbor.labelBox)),
          `${edge.edge_ref} crosses ${neighbor.edge_ref} at width ${width}`);
      }
    }
    for (const [branch, lane] of [['n2', 6], ['n3', width - 6]]) {
      const layout = layoutFor([['n1', 'n2'], ['n1', 'n3'], [branch, 'n4']], width, textHeights);
      assert.equal(pathPoints(layout.edges[2].path)[1][0], lane);
    }
  }
});

test('an arrow ends at the recorded choice only for a qualifying criterion relation', () => {
  const projected = copy(fixture);
  const criterion = { ...projected.nodes[0], title: '先に参加できる範囲を確かめる' };
  const choice = { ...projected.nodes[5], title: '最初の一面だけ見直すと引き受けた' };
  const edge = { ...projected.edges[1], from_ref: criterion.node_ref, to_ref: choice.node_ref };
  projected.nodes = [criterion, choice];
  for (const order of [[criterion.node_ref, choice.node_ref], [choice.node_ref, criterion.node_ref]]) {
    projected.accessibility_linear_order = order;
    projected.edges = [edge];
    const layout = buildSemanticMapLayout(projected, 240);
    const { x, y, width, height } = layout.nodes.find(node => node.node_ref === choice.node_ref).box;
    const tip = `${x + width / 2} ${order[0] === choice.node_ref ? y + height : y}`;
    assert(layout.edges[0].path.endsWith(` L ${tip}`));
    assert(layout.edges[0].arrowPath.includes(` L ${tip} L `));
  }
  for (const relation_kind of ['CONTEXT_CONTRAST', 'SHARED_MEANING', 'SELF_OUTSIDE_GAP']) {
    projected.edges = [{ ...edge, relation_kind }];
    assert.equal(buildSemanticMapLayout(projected, 240).edges[0].arrowPath, '');
  }
  projected.edges = [{ ...edge, from_ref: choice.node_ref, to_ref: criterion.node_ref }];
  assert.equal(buildSemanticMapLayout(projected, 240).edges[0].arrowPath, '');
  projected.edges = [edge];
  projected.nodes[1] = { ...choice, perspective: 'OBSERVED_INTERACTION' };
  assert.equal(buildSemanticMapLayout(projected, 240).edges[0].arrowPath, '');
});

test('Plus map grows around long labels and reads the same relationship in its detail', async () => {
  const Map = loadRenderer();
  const map = copy(fixture);
  const criterion = map.nodes[0];
  criterion.title = '先に参加できる範囲を確かめていないときは、引き受けたと伝えない';
  const choice = map.nodes[5];
  const edge = { ...map.edges[1], from_ref: criterion.node_ref, to_ref: choice.node_ref,
    label: 'できる範囲を先に確かめたことで、すべてを引き受けずに一部を選んだ' };
  map.overview.primary_structures = [{ title: '参加の範囲', description: edge.explanation,
    scope: 'across_records', node_refs: [criterion.node_ref, choice.node_ref] }];
  map.edges = [edge];
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: map, mapSubscriptionTier: 'plus' })); });
  await act(async () => view.root.findByProps({ testID: 'semantic-map-graph' }).props.onLayout({
    nativeEvent: { layout: { width: 240 } },
  }));
  const source = () => view.root.findByProps({ testID: `semantic-node-${criterion.node_ref}` });
  const relation = () => view.root.findByProps({ testID: `semantic-edge-${edge.edge_ref}` });
  const text = ref => ref.findAllByType('Text')[0];
  assert.equal(text(source()).props.children, criterion.title);
  assert.equal(text(source()).props.numberOfLines, undefined);
  assert.equal(text(relation()).props.children, edge.label);
  assert.equal(text(relation()).props.numberOfLines, undefined);
  const endpoints = `${criterion.title}から${choice.title}へのつながり`;
  assert(relation().props.accessibilityLabel.startsWith(endpoints));
  await act(async () => {
    source().findByType('View').props.onLayout({ nativeEvent: { layout: { height: 144 } } });
    text(relation()).props.onLayout({ nativeEvent: { layout: { height: 92 } } });
  });
  assert(source().props.style[1].height >= 144);
  assert(relation().props.style[1].height >= 92);
  await act(async () => relation().props.onPress());
  assert(view.root.findByType('ModalContent').findAllByType('Text').some(node => node.props.children === endpoints));
  await act(async () => view.unmount());
});

test('a semantic map without structures opens with an overview and lists explanations without source links', async () => {
  const Map = loadRenderer();
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: fixture })); });
  let body = JSON.stringify(view.toJSON());
  assert(body.includes(fixture.overview.summary));
  assert(!body.includes('semantic-map-graph'));
  assert(!body.includes(fixture.nodes[0].explanation));
  assert(!body.includes('evidence_badge_count'));
  assert.equal(view.root.findAllByProps({ testID: 'semantic-node-n1' }).length, 0);
  await act(async () => view.root.findByProps({ testID: 'semantic-items-toggle' }).props.onPress());
  assert(!JSON.stringify(view.toJSON()).includes('semantic-map-graph'));
  await act(async () => view.root.findByProps({ testID: 'semantic-node-n1' }).props.onPress());
  body = JSON.stringify(view.toJSON());
  assert(body.includes(fixture.nodes[0].explanation));
  assert(body.includes(fixture.nodes[0].unknowns[0]));
  assert(view.root.findByType('ModalContent').findAllByType('Text').some(node => node.props.children === fixture.nodes[0].summary));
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
  await act(async () => view.root.findByProps({ testID: 'semantic-items-toggle' }).props.onPress());
  await act(async () => view.root.findByProps({ testID: 'semantic-node-n1' }).props.onPress());
  const next = copy(fixture); next.projection_of = 'artifact:00000000000000000000000000000066@1';
  next.nodes[0].explanation = 'NEXT_ARTIFACT_EXPLANATION';
  await act(async () => view.update(React.createElement(Map, { contentJson: next })));
  assert.equal(view.root.findAllByType('ModalContent').length, 0);
  assert(!JSON.stringify(view.toJSON()).includes(fixture.nodes[0].explanation));
  await act(async () => view.unmount());
});

test('a long overview stays three lines and opens fully in the same detail modal', async () => {
  const Map=loadRenderer('android'),p=copy(fixture);
  p.overview.summary='長い全体の読みを省略せずに保存します。'.repeat(60);
  p.nodes[0].summary = p.nodes[0].explanation;
  let view;await act(async()=>{view=Renderer.create(React.createElement(Map,{contentJson:p}));});
  const initialSummary=view.root.findAllByType('Text').find(n=>n.props.children===p.overview.summary);
  assert.equal(initialSummary.props.numberOfLines,3,'the overview preview is limited to three lines');
  assert.equal(view.root.findAllByProps({testID:'semantic-map-graph'}).length,0);
  await act(async()=>view.root.findByProps({testID:'semantic-overview-open'}).props.onPress());
  let modal=view.root.findByType('ModalContent');
  const fullSummary=modal.findAllByType('Text').find(n=>n.props.children===p.overview.summary);
  assert.equal(fullSummary.props.numberOfLines,undefined,'expanded overview retains all information');
  const chooseNode=modal.findByProps({testID:'semantic-overview-node-n1'});
  await act(async()=>chooseNode.props.onPress());
  assert.equal(view.root.findAllByType('ModalContent').length,1,'overview and item share one native modal');
  modal=view.root.findByType('ModalContent');
  assert.equal(modal.findAllByType('Text').filter(node => node.props.children === p.nodes[0].explanation).length, 1);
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
    { title: '一人で考える時間', description: '返事を急がないときに、自分の考えを言葉にしやすいと感じています。',
      scope: 'self_report', node_refs: ['n4'] },
  ];
  const Map = loadRenderer();
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: map })); });
  const headings = view.root.findAllByType('Text').filter(node => node.props.accessibilityRole === 'header');
  assert.deepEqual(headings.map(node => node.props.children), map.overview.primary_structures.map(s => s.title));
  assert(!JSON.stringify(view.toJSON()).includes(map.overview.summary));
  const remainingToggle = view.root.findByProps({ testID: 'semantic-items-toggle' });
  const paragraphs = map.overview.primary_structures.map(structure => structure.description);
  const initialTexts = view.root.findAllByType('Text').map(node => node.props.children);
  assert(paragraphs.every(paragraph => initialTexts.indexOf(paragraph) < initialTexts.indexOf('ほかの項目・関係を読む')));
  assert.equal(remainingToggle.props.accessibilityState.expanded, false);
  assert.equal(view.root.findAllByProps({ testID: 'semantic-node-n5' }).length, 0);
  for (const [index, structure] of map.overview.primary_structures.entries()) {
    const toggle = view.root.findByProps({ testID: `semantic-structure-toggle-${index}` });
    const paragraph = view.root.findAllByType('Text').find(node => node.props.children === structure.description);
    assert.deepEqual(toggle.parent.children.slice(0, 2), [headings[index], paragraph]);
    for (const narrative of [headings[index], paragraph]) {
      assert(narrative.parent === toggle.parent, 'the prose is separate from the diagram button');
      assert(toggle.parent.children.indexOf(narrative) < toggle.parent.children.indexOf(toggle));
      assert.equal(narrative.props.onPress, undefined);
    }
    assert.equal(toggle.props.accessibilityRole, 'button');
    assert.equal(toggle.props.accessibilityState.expanded, false);
    assert.equal(toggle.props.accessibilityLabel, `関係する部分を図で見る。${structure.title}`);
    assert.deepEqual(toggle.findAllByType('Text').map(node => node.props.children), ['関係する部分を図で見る']);
  }
  assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 0);
  await act(async () => view.root.findByProps({ testID: 'semantic-structure-toggle-0' }).props.onPress());
  assert.equal(view.root.findByProps({ testID: 'semantic-structure-toggle-0' }).props.accessibilityState.expanded, true);
  assert.equal(view.root.findByProps({ testID: 'semantic-structure-toggle-0' }).props.accessibilityLabel,
    `図を閉じる。${map.overview.primary_structures[0].title}`);
  assert(view.root.findByProps({ testID: `semantic-edge-${edge.edge_ref}` }));
  const graph = view.root.findByProps({ testID: 'semantic-map-graph' });
  assert.equal(graph.props.style.maxWidth, 440);
  await act(async () => graph.props.onLayout({ nativeEvent: { layout: { width: 240.5 } } }));
  const [, , width] = graph.findByType('Svg').props.viewBox.split(' ');
  assert.equal(Number(width), 240);
  const renderedNode = graph.findByProps({ testID: `semantic-node-${edge.from_ref}` });
  const renderedStyle = Object.assign({}, ...renderedNode.props.style.filter(Boolean));
  assert.equal(renderedStyle.position, 'absolute');
  assert(Number.isFinite(renderedStyle.left) && Number.isFinite(renderedStyle.top));
  assert(renderedStyle.left + renderedStyle.width <= Number(width));
  assert.equal(renderedStyle.x, undefined);
  assert.equal(view.root.findAllByProps({ testID: 'semantic-node-n4' }).length, 0);
  await act(async () => view.root.findByProps({ testID: 'semantic-structure-toggle-1' }).props.onPress());
  assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 1);
  assert(view.root.findByProps({ testID: 'semantic-node-n3' }));
  assert.equal(view.root.findAllByProps({ testID: `semantic-edge-${edge.edge_ref}` }).length, 0);
  await act(async () => view.root.findByProps({ testID: 'semantic-structure-toggle-1' }).props.onPress());
  assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 0);
  await act(async () => remainingToggle.props.onPress());
  assert.equal(remainingToggle.props.accessibilityState.expanded, true);
  assert.equal(view.root.findAllByProps({ testID: 'semantic-node-n1' }).length, 0, 'nodes in a small graph are listed there');
  assert.equal(view.root.findAllByProps({ testID: 'semantic-edge-e1' }).length, 0, 'relationships in a small graph are listed there');
  assert(view.root.findByProps({ testID: 'semantic-node-n5' }));
  await act(async () => view.root.findByProps({ testID: 'semantic-edge-e2' }).props.onPress());
  const crossStructureEdge = map.edges[1];
  assert(view.root.findByType('ModalContent').findAllByType('Text')
    .some(node => node.props.children === crossStructureEdge.explanation));
  await act(async () => view.root.findByType('ModalContent').props.onRequestClose());
  await act(async () => remainingToggle.props.onPress());
  assert.equal(view.root.findAllByProps({ testID: 'semantic-node-n5' }).length, 0);
  await act(async () => view.root.findByProps({ testID: 'semantic-overview-open' }).props.onPress());
  const modal = view.root.findByType('ModalContent');
  assert(modal.findAllByType('Text').some(node => node.props.children === map.overview.summary));
  assert.equal(modal.findAllByType('TouchableOpacity').length, 1, 'overview only offers its close action');
  const thin = copy(map);
  thin.projection_of = 'artifact:00000000000000000000000000000066@1';
  thin.overview.primary_structures = [];
  await act(async () => view.update(React.createElement(Map, { contentJson: thin })));
  assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 0);
  assert.equal(view.root.findAllByType('ModalContent').length, 0);
  assert(JSON.stringify(view.toJSON()).includes(thin.overview.summary));
  assert(JSON.stringify(view.toJSON()).includes('項目を一覧で読む'));
  await act(async () => view.root.findByProps({ testID: 'semantic-items-toggle' }).props.onPress());
  assert(view.root.findByProps({ testID: 'semantic-node-n1' }));
  assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 0);
  await act(async () => view.unmount());
});

test('Plus renders one, two, or three groups with their own visible figures and dividers after the first group', async () => {
  const map = copy(fixture);
  const structures = [
    { title: '自分の意見を選択に入れたい', description: '集まりで望んだ立ち位置と、実際の決まり方に差がありました。',
      scope: 'in_this_record', node_refs: ['n1', 'n2'] },
    { title: '残す風景を自分で選ぶ', description: '自分で選びたいという基準が、残した風景にも表れています。',
      scope: 'across_records', node_refs: ['n1', 'n3'] },
    { title: '納得できる進め方を考える', description: '同じ基準で見ても、場面ごとに選ぶ方法が異なっています。\n自分で進め方を選べるときには、残したいものに時間をかけています。返事までに時間がないときには、先に手元の条件を確かめています。\nどちらにも自分で確かめてから決める姿勢が表れています。',
      scope: 'self_report', node_refs: ['n1', 'n7'] },
  ];
  map.nodes[0].explanation = '11月4日の記録：原文の行動1。\n11月8日の記録：原文の行動2。';
  const relatedEdges = ['e1', 'e2', 'e6'];
  const Map = loadRenderer();
  for (const count of [1, 2, 3]) {
    const contentJson = { ...map, overview: { ...map.overview, primary_structures: structures.slice(0, count) } };
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson, mapSubscriptionTier: 'plus' })); });
    const groups = view.root.findAllByType('Text').filter(node => node.props.accessibilityRole === 'header').map(node => node.parent);
    const graphs = view.root.findAllByProps({ testID: 'semantic-map-graph' });
    assert.equal(groups.length, count);
    assert.equal(graphs.length, count);
    for (const [index, group] of groups.entries()) {
      const { title, description, node_refs } = structures[index];
      const graph = graphs[index];
      assert.deepEqual(group.children.slice(0, 2).map(node => node.props.children), [title, description]);
      assert.equal(group.children[1].props.numberOfLines, undefined);
      assert.equal(group.findByProps({ testID: 'semantic-map-graph' }), graph);
      assert.deepEqual(graph.findAllByType('TouchableOpacity').map(node => node.props.testID).sort(),
        [...node_refs.map(ref => `semantic-node-${ref}`), `semantic-edge-${relatedEdges[index]}`].sort());
      assert.equal(Object.assign({}, ...group.props.style.filter(Boolean)).borderTopWidth, index === 0 ? undefined : 1);
      assert.equal(group.findAllByProps({ testID: `semantic-structure-toggle-${index}` }).length, 0);
    }
    await act(async () => graphs[count - 1].findByProps({ testID: 'semantic-node-n1' }).props.onPress());
    const modal = view.root.findByType('ModalContent');
    assert(modal.findAllByType('Text').some(node => node.props.children === structures[count - 1].description));
    await act(async () => modal.props.onRequestClose());
    assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, count);
    await act(async () => view.unmount());
  }
});

test('Premium saved map diagrams keep independent toggles', async () => {
  const map = copy(fixture);
  const first = { title: '選ぶ前に確かめること', description: '初めに条件がそろっているかを確認しました。',
    scope: 'across_records', node_refs: ['n1', 'n3'] };
  const second = { title: '条件で変わる判断', description: '残りの時間に合わせて引き受ける範囲を選びました。',
    scope: 'across_records', node_refs: ['n1', 'n7'] };
  const noRelation = { title: 'その場面での気づき', description: '考える時間が必要だと感じた場面です。',
    scope: 'self_report', node_refs: ['n4'] };
  map.overview.primary_structures = [first, second, noRelation];
  map.nodes[0].explanation = '11月4日の記録：原文の行動1。\n11月8日の記録：原文の行動2。';
  const Map = loadRenderer();
  const render = (contentJson, mapSubscriptionTier = 'premium') => React.createElement(Map, { contentJson, mapSubscriptionTier });
  let view;
  await act(async () => { view = Renderer.create(render(map)); });
  const graphs = () => view.root.findAllByProps({ testID: 'semantic-map-graph' });
  const toggle = index => view.root.findByProps({ testID: `semantic-structure-toggle-${index}` });
  assert.equal(graphs().length, 2);
  assert.equal(toggle(0).props.accessibilityState.expanded, true);
  assert.equal(toggle(1).props.accessibilityState.expanded, true);
  assert.equal(view.root.findAllByProps({ testID: 'semantic-structure-toggle-2' }).length, 0);
  await act(async () => graphs()[1].findByProps({ testID: 'semantic-node-n1' }).props.onPress());
  const modal = view.root.findByType('ModalContent');
  assert(modal.findAllByType('Text').some(node => node.props.children === second.description));
  await act(async () => modal.props.onRequestClose());
  await act(async () => toggle(0).props.onPress());
  assert.equal(graphs().length, 1);
  assert.equal(toggle(0).props.accessibilityState.expanded, false);
  assert.equal(toggle(1).props.accessibilityState.expanded, true);
  await act(async () => view.update(render(copy(map))));
  assert.equal(graphs().length, 1);
  await act(async () => toggle(0).props.onPress());
  assert.equal(graphs().length, 2);
  await act(async () => toggle(1).props.onPress());
  const refreshed = { ...copy(map), projection_of: 'artifact:00000000000000000000000000000066@1' };
  await act(async () => view.update(render(refreshed)));
  assert.equal(graphs().length, 2);
  await act(async () => toggle(0).props.onPress());
  await act(async () => view.update(render(refreshed, 'plus')));
  assert.equal(graphs().length, 2);
  assert.equal(view.root.findAllByProps({ testID: 'semantic-structure-toggle-0' }).length, 0);
  await act(async () => view.unmount());
});

test('a primary structure belongs to the saved map and has a known scope and an explicit node set', () => {
  const structure = { title: '自分の言葉で決める', description: '本人の説明を受けています。',
    node_refs: ['n1'], scope: 'self_report' };
  const read = structures => readSemanticMapProjection({ ...fixture, overview: { ...fixture.overview, primary_structures: structures } });
  assert(read([structure]));
  assert(read([]));
  for (const invalid of [[structure, structure], ['一', '二', '三', '四'].map(title => ({ ...structure, title })),
    [{ ...structure, node_refs: [] }], [{ ...structure, node_refs: ['n42'] }],
    [{ ...structure, node_refs: ['n1', 'n1'] }], [{ ...structure, node_refs: ['n1', 'n2', 'n3', 'n4', 'n5'] }],
    [{ ...structure, scope: 'personality' }], [{ ...structure, raw_record: 'private' }], null]) {
    assert.equal(read(invalid), null);
  }
});

test('dense figures disclose branches with the saved relation direction and a return path', async () => {
  const map = copy(fixture);
  map.overview.primary_structures = [
    { title: '返事をするための条件', description: '条件を確かめてから選んだ場面。',
      scope: 'across_records', node_refs: ['n1', 'n2', 'n3', 'n6'] },
    { title: '別の場面の読み取り', description: '別の場面でも比べたこと。',
      scope: 'in_this_record', node_refs: ['n4', 'n5'] },
  ];
  const edge = (number, from_ref, to_ref, relation_kind = 'CONTEXT_CONTRAST') => ({
    ...fixture.edges[0], edge_ref: `e${number}`, from_ref, to_ref, relation_kind, label: `関係${number}`,
  });
  map.edges = [
    edge(1, 'n1', 'n6', 'CRITERION_EXPRESSION'),
    edge(2, 'n1', 'n2'),
    edge(3, 'n2', 'n3'),
    edge(4, 'n3', 'n6'),
    edge(5, 'n2', 'n6'),
    edge(6, 'n1', 'n4'),
    edge(7, 'n4', 'n5'),
  ];
  map.nodes.find(node => node.node_ref === 'n4').explanation = '11月4日の記録：共有していない原文です。';
  const Map = loadRenderer();
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: map, mapSubscriptionTier: 'plus' })); });
  const item = testID => view.root.findByProps({ testID });
  const press = async testID => act(async () => item(testID).props.onPress());
  const branches = item('semantic-map-branches');
  assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 1);
  assert.equal(branches.findAllByType('TouchableOpacity').length, 4);
  assert.equal(item('semantic-branch-n1').props.accessibilityState.expanded, false);
  await press('semantic-branch-n1');
  const title = ref => map.nodes.find(node => node.node_ref === ref).title;
  assert.equal(item('semantic-branch-n1').props.accessibilityState.expanded, true);
  assert(item('semantic-branch-relation-e1').props.accessibilityLabel.startsWith(`${title('n1')}から${title('n6')}へのつながり`));
  assert(item('semantic-branch-relation-e6').props.accessibilityLabel.startsWith(`${title('n1')}と${title('n4')}`));
  await press('semantic-branch-destination-e6');
  assert(item('semantic-branch-detail-n4'));
  assert(item('semantic-branch-relation-e7'));
  assert.equal(item('semantic-branch-back').findByType('Text').props.children, `「${title('n1')}」に戻る`);
  await press('semantic-branch-detail-n4');
  const detail = view.root.findByType('ModalContent');
  const detailText = detail.findAllByType('Text').map(text => text.props.children);
  assert(detailText.includes(map.overview.primary_structures[1].description));
  assert(!detailText.includes(map.nodes.find(node => node.node_ref === 'n4').explanation));
  await act(async () => detail.props.onRequestClose());
  await press('semantic-branch-back');
  assert(item('semantic-branch-detail-n1'));
  assert.equal(view.root.findAllByProps({ testID: 'semantic-branch-relation-e7' }).length, 0);
  await press('semantic-branch-relation-e1');
  assert(view.root.findByType('ModalContent').findAllByType('Text')
    .some(text => text.props.children === `${title('n1')}から${title('n6')}へのつながり`));
  await act(async () => view.unmount());
});

test('a paid map opens a fifth saved choice from the same structure', async () => {
  const map = copy(fixture);
  const first = { title: '確認してから選ぶ', description: '条件に応じて選び方が変わります。',
    scope: 'across_records', node_refs: ['n1', 'n2', 'n3', 'n4'] };
  const second = { title: '別の構造', description: 'ここでは別の判断を扱います。',
    scope: 'across_records', node_refs: ['n6', 'n7'] };
  map.overview.primary_structures = [first, second];
  const [from, target] = ['n1', 'n5'].map(ref => map.nodes.find(node => node.node_ref === ref));
  from.node_kind = target.node_kind = 'CHOICE_OUTPUT';
  target.title = '同じ条件でも見送った場面';
  const edge = (number, from_ref, to_ref, label = `関係${number}`) => ({
    ...fixture.edges[0], edge_ref: `e${number}`, from_ref, to_ref, label, relation_kind: 'CONTEXT_CONTRAST',
  });
  const continuation = edge(4, 'n1', 'n5', '条件が変わったときの対比');
  map.edges = [edge(1, 'n1', 'n2'), edge(2, 'n1', 'n3'), edge(3, 'n1', 'n4'), continuation, edge(5, 'n6', 'n7')];

  const Map = loadRenderer();
  const render = (mapSubscriptionTier, contentJson = map) => React.createElement(Map, { contentJson, mapSubscriptionTier });
  let view;
  await act(async () => { view = Renderer.create(render('plus')); });
  const item = testID => view.root.findByProps({ testID });
  const press = async testID => act(async () => item(testID).props.onPress());
  const group = view.root.findAllByType('Text').find(node => node.props.children === first.title).parent;
  assert.equal(group.children[1].props.children, first.description);
  assert(group.findByProps({ testID: 'semantic-branch-n5' }));
  assert.equal(view.root.findAllByProps({ testID: 'semantic-branch-n6' }).length, 0);
  assert.deepEqual(map.overview.primary_structures[0].node_refs, ['n1', 'n2', 'n3', 'n4']);
  await press('semantic-branch-n1');
  assert(item('semantic-branch-relation-e4').props.accessibilityLabel.startsWith(`${from.title}と${target.title}`));
  await press('semantic-branch-destination-e4');
  assert(item('semantic-branch-detail-n5'));
  await press('semantic-branch-back');
  assert(item('semantic-branch-detail-n1'));

  const shared = copy(map);
  shared.overview.primary_structures[1].node_refs.push('n1');
  await act(async () => view.update(render('plus', shared)));
  assert.equal(view.root.findAllByProps({ testID: 'semantic-branch-n5' }).length, 0);
  await act(async () => view.update(render(null)));
  assert.equal(view.root.findAllByProps({ testID: 'semantic-branch-n5' }).length, 0);
  assert(item('semantic-full-map-open'));
  await act(async () => view.update(render('free')));
  assert.equal(view.toJSON(), null);
  await act(async () => view.unmount());
});

test('a saved 24-item, 48-relation map keeps its zoomed position when switching between the diagram and list', async () => {
  const map = copy(fixture);
  map.nodes = Array.from({ length: 24 }, (_, index) => ({
    ...fixture.nodes[0], node_ref: `n${index + 1}`, title: `記録の項目${index + 1}`,
    node_kind: index % 2 ? 'CHOICE_OUTPUT' : 'SELF_POSITION',
  }));
  map.accessibility_linear_order = map.nodes.map(node => node.node_ref);
  const routes = Array.from({ length: 23 }, (_, index) => index % 2 ? [index + 1, index] : [index, index + 1]);
  for (let from = 0; from < 24 && routes.length < 48; from += 2) {
    for (let to = 1; to < 24 && routes.length < 48; to += 2) {
      if (Math.abs(from - to) !== 1) routes.push([from, to]);
    }
  }
  map.edges = routes.map(([from, to], index) => ({ ...fixture.edges[0], edge_ref: `e${index + 1}`,
    from_ref: map.nodes[from].node_ref, to_ref: map.nodes[to].node_ref, relation_kind: 'CRITERION_EXPRESSION',
    label: `本人が選んだ理由${index + 1}`,
  }));
  map.overview.primary_structures = [{ title: '選択の条件', description: '条件と本人の選択を対応させます。',
    scope: 'across_records', node_refs: map.accessibility_linear_order.slice(0, 4) }];
  const Map = loadRenderer('android', { width: 320, height: 650, fontScale: 1.6 });
  const render = () => React.createElement(Map, { contentJson: map, mapSubscriptionTier: 'plus' });
  let view;
  const scrolls = [];
  await act(async () => {
    view = Renderer.create(render(), { createNodeMock(element) {
      return element.type === 'ScrollView' ? { scrollTo: offset => scrolls.push([element.props.testID, offset]) } : null;
    } });
  });
  await act(async () => view.root.findByProps({ testID: 'semantic-full-map-open' }).props.onPress());
  const modal = view.root.findByType('ModalContent');
  const host = id => modal.findAllByProps({ testID: id }).find(node => typeof node.type === 'string');
  const press = id => act(async () => host(id).props.onPress());
  const prefix = 'semantic-map-fullscreen-';
  await act(async () => host(prefix + 'viewport').props.onLayout({
    nativeEvent: { layout: { width: 300, height: 540 } },
  }));
  const graph = () => host('semantic-map-graph');
  const relationBands = () => graph().findAllByType('Svg');
  const dimensions = () => graph().props.style[1];
  assert.equal(host(prefix + 'fit').props.disabled, true);
  assert(dimensions().width < 300 && dimensions().height <= 541);
  assert.equal(graph().findAllByType('View').filter(node => node.props.testID?.startsWith('semantic-node-')).length, 24);
  assert.equal(graph().findAllByType('View').filter(node => node.props.testID?.startsWith('semantic-edge-')).length, 48);
  assert.deepEqual([...new Set(relationBands().flatMap(band => band.findAllByType('Path').map(path => path.props.d)))].sort(),
    buildSemanticMapLayout(map, 300).edges.map(edge => `${edge.path} ${edge.arrowPath}`).sort());

  await press(prefix + 'zoom-in');
  assert.equal(dimensions().width, 300);
  assert(dimensions().height > 1024);
  assert.equal(host(prefix + 'horizontal').props.horizontal, true);
  assert.equal(host(prefix + 'vertical').props.nestedScrollEnabled, true);
  const originalViewBoxes = relationBands().map(band => band.props.viewBox);
  await act(async () => host(prefix + 'vertical').props.onScroll({ nativeEvent: { contentOffset: { x: 0, y: 2300 } } }));
  assert(relationBands().every(band => band.props.height <= 512));
  assert(relationBands().length <= Math.ceil(540 / 512) + 3);
  assert(relationBands().some(band => !originalViewBoxes.includes(band.props.viewBox)),
    JSON.stringify({ before: originalViewBoxes, after: relationBands().map(band => band.props.viewBox) }));

  await press(prefix + 'zoom-in');
  assert(dimensions().width > 300);
  assert(scrolls.some(([id, offset]) => id === prefix + 'vertical' && offset.y > 2300));
  await act(async () => {
    host(prefix + 'horizontal').props.onScroll({ nativeEvent: { contentOffset: { x: 72, y: 0 } } });
    host(prefix + 'vertical').props.onScroll({ nativeEvent: { contentOffset: { x: 0, y: 2520 } } });
  });
  const zoomedDimensions = dimensions();
  const zoomedViewBoxes = relationBands().map(band => band.props.viewBox);

  await press(prefix + 'toggle-list');
  assert.deepEqual(modal.findAllByType('Text').filter(text => text.props.testID?.startsWith(prefix + 'list-node-'))
    .map(text => text.props.children), map.nodes.map(node => node.title));
  assert.deepEqual(modal.findAllByType('View').filter(row => row.props.testID?.startsWith(prefix + 'list-edge-'))
    .map(row => row.findAllByType('Text').map(text => text.props.children)), map.edges.map(edge => {
    const from = map.nodes.find(node => node.node_ref === edge.from_ref);
    const to = map.nodes.find(node => node.node_ref === edge.to_ref);
    return [`${from.title}から${to.title}へのつながり`, edge.label];
  }));
  await press(prefix + 'toggle-list');
  assert.deepEqual(host(prefix + 'horizontal').props.contentOffset, { x: 72, y: 0 });
  assert.deepEqual(host(prefix + 'vertical').props.contentOffset, { x: 0, y: 2520 });
  assert.deepEqual(dimensions(), zoomedDimensions);
  assert.deepEqual(relationBands().map(band => band.props.viewBox), zoomedViewBoxes);
  await press(prefix + 'fit');
  assert.equal(host(prefix + 'fit').props.disabled, true);
  assert(scrolls.some(([id, offset]) => id === prefix + 'vertical' && offset.y === 0));
  await press(prefix + 'close');
  assert.equal(view.root.findAllByType('ModalContent').length, 0);
  await act(async () => view.unmount());
});

test('an otherwise small section uses branches when measured text or width exceeds the screen', async () => {
  const map = copy(fixture);
  map.nodes = map.nodes.slice(0, 2);
  map.edges = map.edges.slice(0, 1);
  map.accessibility_linear_order = map.nodes.map(node => node.node_ref);
  map.overview.primary_structures = [{ title: '決める前に確かめたこと', description: '同じ保存内容を見ます。',
    scope: 'across_records', node_refs: map.accessibility_linear_order }];
  const Map = loadRenderer();
  for (const limitedBy of ['height', 'width']) {
    let view;
    await act(async () => { view = Renderer.create(React.createElement(Map, { contentJson: map, mapSubscriptionTier: 'plus' })); });
    assert.equal(view.root.findAllByProps({ testID: 'semantic-full-map-open' }).length, 0);
    const graph = view.root.findByProps({ testID: 'semantic-map-graph' });
    if (limitedBy === 'height') {
      await act(async () => graph.props.onLayout({ nativeEvent: { layout: { width: 240 } } }));
      const node = graph.findByProps({ testID: 'semantic-node-n1' });
      await act(async () => node.findByType('View').props.onLayout({ nativeEvent: { layout: { height: 800 } } }));
    } else {
      await act(async () => graph.props.onLayout({ nativeEvent: { layout: { width: 120 } } }));
    }
    assert(view.root.findByProps({ testID: 'semantic-map-branches' }));
    assert(view.root.findByProps({ testID: 'semantic-full-map-open' }));
    assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 0);
    await act(async () => view.unmount());
  }
});

test('the whole map can reveal a saved relation outside section figures and closes on report or plan change', async () => {
  const map = copy(fixture);
  map.nodes = map.nodes.slice(0, 3);
  map.edges = map.edges.slice(0, 2);
  map.accessibility_linear_order = map.nodes.map(node => node.node_ref);
  map.overview.primary_structures = [{ title: '選び方の記録', description: '場面の条件を読んだ内容。',
    scope: 'across_records', node_refs: ['n1', 'n2'] }];
  const Map = loadRenderer();
  const render = (contentJson, mapSubscriptionTier = 'plus') => React.createElement(Map, { contentJson, mapSubscriptionTier });
  let view;
  await act(async () => { view = Renderer.create(render(map)); });
  const open = async () => act(async () => view.root.findByProps({ testID: 'semantic-full-map-open' }).props.onPress());
  await open();
  const modal = view.root.findByType('ModalContent');
  await act(async () => modal.findAllByProps({ testID: 'semantic-map-fullscreen-toggle-list' })
    .find(button => button.type === 'TouchableOpacity').props.onPress());
  assert(modal.findByProps({ testID: 'semantic-map-fullscreen-list-edge-e2' }));
  assert(modal.findByProps({ testID: 'semantic-map-fullscreen-list-node-n3' }));
  const different = { ...copy(map), projection_of: 'artifact:00000000000000000000000000000066@1' };
  await act(async () => view.update(render(different)));
  assert.equal(view.root.findAllByType('ModalContent').length, 0);
  await open();
  await act(async () => view.update(render(different, 'premium')));
  assert.equal(view.root.findAllByType('ModalContent').length, 0);
  assert(view.root.findByProps({ testID: 'semantic-full-map-open' }));
  await act(async () => view.unmount());
});

test('Premium can trace both thoughts to their own actions without changing the Plus diagram', async () => {
  const map = copy(fixture);
  map.overview.primary_structures = [{ title: '進行役の捉え方と行動', description: '二つの役割の捉え方。',
    scope: 'across_records', node_refs: ['n1', 'n3'] }];
  for (const [ref, role, action] of [['n1', '順番を決める役', '順番を決めました'], ['n3', '意見を整理する役', '意見を整理しました']]) {
    Object.assign(map.nodes.find(n => n.node_ref === ref), { node_kind: 'CHOICE_OUTPUT', perspective: 'SELF',
      context: ['役割の捉え方', role], title: action, summary: action, explanation: role + 'と考え、' + action + '。' });
  }
  const Map = loadRenderer();
  const render = tier => React.createElement(Map, { contentJson: map, mapSubscriptionTier: tier });
  let view;
  await act(async () => { view = Renderer.create(render('premium')); });
  const flow = view.root.findByProps({ testID: 'semantic-choice-flow' });
  await act(async () => flow.findByProps({ testID: 'semantic-node-n3' }).props.onPress());
  assert(JSON.stringify(view.root.findByType('ModalContent').findAllByType('Text').map(t => t.props.children)).includes('意見を整理'));
  await act(async () => view.root.findByType('ModalContent').props.onRequestClose());
  await act(async () => view.update(render('plus')));
  assert.equal(view.root.findAllByProps({ testID: 'semantic-choice-flow' }).length, 0);
  assert.equal(view.root.findAllByProps({ testID: 'semantic-map-graph' }).length, 1);
  await act(async () => view.unmount());
});
