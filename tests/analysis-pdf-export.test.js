const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const fixture = require('./fixtures/analysis-semantic-map-v3-synthetic.json');
const root = path.resolve(__dirname, '..');

function loadModule(file, mocks = {}) {
  const filename = path.join(root, file);
  const source = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
    filename, babelrc: false, configFile: false, plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
  }).code;
  const module = { exports: {} };
  const requireLocal = name => {
    if (name in mocks) return mocks[name];
    if (name.startsWith('.')) {
      const resolved = path.resolve(path.dirname(filename), name + '.js');
      return /\/(?:semanticMapContract|cumulativeMapContract|watashiMapV2Contract)$/.test(name)
        ? require(resolved) : loadModule(path.relative(root, resolved), mocks);
    }
    return require(name);
  };
  Function('require', 'module', 'exports', source)(requireLocal, module, module.exports);
  return module.exports;
}

function loadBridge({ os, version = 36, onOpen, onConvert, permission = 'granted' }) {
  const calls = [];
  const bridge = loadModule('features/analysis/shareAnalysisPdf.js', {
    'react-native': {
      Platform: { OS: os, Version: version },
      PermissionsAndroid: {
        PERMISSIONS: { WRITE_EXTERNAL_STORAGE: 'storage' }, RESULTS: { GRANTED: 'granted' },
        request: async name => { calls.push(['permission', name]); return permission; },
      },
      NativeModules: {
        RNHTMLtoPDF: {
          convert: async options => {
            calls.push(['convert', options]);
            onConvert?.();
            return { filePath: `/private/cache/${options.fileName}.pdf` };
          },
        },
        RNShare: { open: async options => { calls.push(['open', options]); return onOpen?.() ?? { success: true }; } },
      },
    },
    'react-native-file-access': {
      FileSystem: {
        stat: async () => ({ size: 128 }),
        unlink: async uri => { calls.push(['unlink', uri]); },
        cpExternal: async (...args) => { calls.push(['copy', ...args]); },
      },
    },
  });
  const input = { html: '<html>同じ版</html>', fileName: 'Emlis-map', canShare: () => true };
  return { input, calls, ...bridge };
}

test('PDF saved to iOS Files is a copied PDF and cancelled picker does not report success', async () => {
  for (const cancelled of [false, true]) {
    const bridge = loadBridge({ os: 'ios', onOpen: () => {
      if (cancelled) throw Object.assign(new Error('cancelled'), { code: 'CANCELLED' });
      return { success: true };
    } });
    assert.equal(await bridge.saveAnalysisPdf(bridge.input), !cancelled);
    const [[, convert], [, open], [, removed]] = bridge.calls;
    assert.deepEqual(bridge.calls.map(([kind]) => kind), ['convert', 'open', 'unlink']);
    assert.equal(open.saveToFiles, true);
    assert.equal(open.type, 'application/pdf');
    assert.equal(open.urls[0], 'file://' + removed);
    assert.equal(convert.directory, undefined);
  }
});

test('the legacy Watashi Map exports the visible summary and relationship figures from its own saved view', () => {
  const { buildWatashiMapPdfDocument, hasWatashiMapPdfContent } = loadModule('components/selfStructure/watashiMapPdfDocument.js');
  const legacy = structuredClone(require('./fixtures/analysis-watashi-map-v2-synthetic.json').cases.find(c => c.projection.edges.length).projection);
  const [first, second] = legacy.nodes.map(node => node.node_ref);
  legacy.edges = [
    { edge_ref: 'e1', edge_kind: 'OBSERVED_ORDER', from_ref: first, to_ref: second, visible_label: '<記入と確認の順序>' },
    { edge_ref: 'e2', edge_kind: 'REPEATED_COOCCURRENCE', endpoint_refs: [first, second], visible_label: '別の記録にも現れた項目' },
  ];
  const row = { content_json: { watashiMap: legacy, map_context: { extra: '非表示の集計' } } };
  assert.equal(hasWatashiMapPdfContent(row), true);
  const html = buildWatashiMapPdfDocument(row, '2026年10月に保存したマップ');
  assert(html.includes('記録から見えるわたし'));
  assert(html.includes(legacy.nodes[0].visible_label));
  assert(html.includes(legacy.period_label));
  const figures = html.split('<figure').slice(1);
  assert.equal(figures.length, 2);
  assert.match(figures[0], /&lt;記入と確認の順序&gt;/);
  assert.match(figures[0], /↓/);
  assert.match(figures[1], /別の記録にも現れた項目/);
  assert.doesNotMatch(figures[1], /↓|→/);
  for (const figure of figures) {
    assert(figure.includes(legacy.nodes[0].visible_label));
    assert(figure.includes(legacy.nodes[1].visible_label));
  }
  assert.doesNotMatch(html, /非表示の集計|artifact:|<記入と確認の順序>/);
});

test('Android save writes a PDF into Downloads and share keeps the handed off cache file', async () => {
  const saving = loadBridge({ os: 'android' });
  assert.equal(await saving.saveAnalysisPdf(saving.input), true);
  assert.deepEqual(saving.calls.map(([kind]) => kind), ['convert', 'copy', 'unlink']);
  const [, cached, fileName, directory] = saving.calls[1];
  assert.equal(directory, 'downloads');
  assert.match(fileName, /^Emlis-map-\d+-\d+\.pdf$/);
  assert.equal(cached, saving.calls[2][1]);

  const sharing = loadBridge({ os: 'android' });
  assert.equal(await sharing.shareAnalysisPdf(sharing.input), true);
  assert.deepEqual(sharing.calls.map(([kind]) => kind), ['convert', 'open']);
  assert.equal(sharing.calls[1][1].type, 'application/pdf');
  assert.match(sharing.calls[1][1].url, /^file:\/\/\/private\/cache\/Emlis-map-/);

  const denied = loadBridge({ os: 'android', version: 28, permission: 'denied' });
  await assert.rejects(denied.saveAnalysisPdf(denied.input), /analysis_pdf_storage_permission/);
  assert.deepEqual(denied.calls.map(([kind]) => kind), ['convert', 'permission', 'unlink']);
});

test('an unsuccessful native share removes the temporary analysis PDF', async () => {
  for (const os of ['ios', 'android']) {
    const unavailable = new Error('share target unavailable');
    const failed = loadBridge({ os, onOpen: () => { throw unavailable; } });
    await assert.rejects(failed.shareAnalysisPdf(failed.input), error => error === unavailable);
    assert.deepEqual(failed.calls.map(([kind]) => kind), ['convert', 'open', 'unlink']);

    for (const outcome of [{ success: false }, {}]) {
      const cancelled = loadBridge({ os, onOpen: () => outcome });
      assert.equal(await cancelled.shareAnalysisPdf(cancelled.input), false);
      assert.deepEqual(cancelled.calls.map(([kind]) => kind), ['convert', 'open', 'unlink']);
    }
  }
});

test('a stale map after PDF conversion is deleted without saving or opening a share sheet', async () => {
  let current = true;
  const bridge = loadBridge({ os: 'android', onConvert: () => { current = false; } });
  assert.equal(await bridge.shareAnalysisPdf({ ...bridge.input, canShare: () => current }), false);
  assert.deepEqual(bridge.calls.map(([kind]) => kind), ['convert', 'unlink']);
});

test('Watashi Map PDF uses the visible prose and direction, omitting details, evidence and references', () => {
  const { buildWatashiMapPdfDocument } = loadModule('components/selfStructure/watashiMapPdfDocument.js');
  const map = JSON.parse(JSON.stringify(fixture));
  const condition = { ...map.nodes[0], title: '範囲を自分で決めてから返事をする',
    explanation: '隠れた原文', perspective: 'SELF' };
  const choice = { ...map.nodes[5], title: '初めの一面だけを引き受けた', perspective: 'SELF' };
  const relation = { ...map.edges[1], from_ref: condition.node_ref, to_ref: choice.node_ref, label: '範囲を選べる',
    relation_kind: 'CRITERION_EXPRESSION', explanation: '非表示の説明' };
  map.nodes = [condition, choice];
  map.edges = [relation];
  map.accessibility_linear_order = map.nodes.map(node => node.node_ref);
  map.overview.primary_structures = [{ title: '返事をする前に', description: '「外に公開 <script>」も本文です。\nもう一文。', scope: 'across_records',
    node_refs: map.accessibility_linear_order }];
  const row = { content_json: { watashiMap: map, map_context: { private: '個別の記録' } },
    map_plan_scoped: true, map_subscription_tier: 'plus' };
  const pdf = buildWatashiMapPdfDocument(row, '2026年11月に保存したマップ');
  for (const text of ['返事をする前に', '範囲を自分で決めてから返事をする', '初めの一面だけを引き受けた',
    '範囲を選べる', '2026年11月に保存したマップ', '&lt;script&gt;', 'もう一文。']) assert(pdf.includes(text));
  assert.match(pdf, /<path d="M [^"]+ M [^"]+ L [^"]+ L [^"]+"/);
  assert.doesNotMatch(pdf, /隠れた原文|非表示の説明|個別の記録|artifact:|<script>|evidence_badge/);
  assert.equal(buildWatashiMapPdfDocument({ ...row, map_subscription_tier: 'free' }), null);
  assert.equal(buildWatashiMapPdfDocument({ ...row, content_json: {} }), null);
});

test('a paid saved map PDF retains relations between sections and items outside the section figures', () => {
  const { buildWatashiMapPdfDocument } = loadModule('components/selfStructure/watashiMapPdfDocument.js');
  const map = structuredClone(fixture);
  const [first, second, bridge, branch] = map.edges;
  map.edges = [
    first,
    { ...second, from_ref: 'n4', to_ref: 'n6' },
    { ...bridge, from_ref: 'n1', to_ref: 'n6', relation_kind: 'CRITERION_EXPRESSION',
      label: '節をまたぐ選択', explanation: '表示用の線に含めない詳細' },
    { ...branch, from_ref: 'n1', to_ref: 'n3', label: '節外につながる線' },
  ];
  map.overview.primary_structures = [
    { title: '決める前に確かめること', description: '本人が先に範囲を伝えた場面です。',
      scope: 'across_records', node_refs: ['n1', 'n2'] },
    { title: '任された場面で選ぶこと', description: '本人の関わり方が分かれた場面です。',
      scope: 'across_records', node_refs: ['n4', 'n6'] },
  ];
  const row = { content_json: { watashiMap: map }, map_plan_scoped: true, map_subscription_tier: 'plus' };
  const html = buildWatashiMapPdfDocument(row);
  const firstFigure = html.indexOf(first.label);
  const secondFigure = html.indexOf(second.label);
  const appendix = html.indexOf('<h2>ほかの項目・関係</h2>');
  assert(html.indexOf(map.overview.primary_structures[0].description) < firstFigure);
  assert(firstFigure < html.indexOf(map.overview.primary_structures[1].description));
  assert(secondFigure < appendix, 'each conclusion still precedes its own figure and the remaining relationships');
  assert.match(html.slice(appendix), /節をまたぐ選択<strong>→<\/strong>/);
  assert.match(html.slice(appendix), /節外につながる線<strong>―<\/strong>/);
  for (const { title } of map.nodes) assert(html.includes(title), title);
  for (const { label } of map.edges) assert.equal(html.split(label).length - 1, 1, label);
  assert.doesNotMatch(html, /表示用の線に含めない詳細|artifact:|evidence_badge/);
  assert.equal(buildWatashiMapPdfDocument({ ...row, map_subscription_tier: 'free' }), null);
});

test('a fifth saved choice appears with the conclusion it continues in the PDF', () => {
  const { buildWatashiMapPdfDocument } = loadModule('components/selfStructure/watashiMapPdfDocument.js');
  const map = structuredClone(fixture);
  const [from, target] = ['n1', 'n5'].map(ref => map.nodes.find(node => node.node_ref === ref));
  from.node_kind = target.node_kind = 'CHOICE_OUTPUT';
  target.title = '同じ条件でも見送った場面';
  const edge = (number, from_ref, to_ref, label = `関係${number}`) => ({
    ...fixture.edges[0], edge_ref: `e${number}`, from_ref, to_ref, label, relation_kind: 'CONTEXT_CONTRAST',
  });
  const continuation = edge(4, 'n1', 'n5', '条件が変わったときの対比');
  map.edges = [edge(1, 'n1', 'n2'), edge(2, 'n1', 'n3'), edge(3, 'n1', 'n4'), continuation, edge(5, 'n6', 'n7')];
  map.overview.primary_structures = [
    { title: '確認してから選ぶ', description: '条件に応じて選び方が変わります。',
      scope: 'across_records', node_refs: ['n1', 'n2', 'n3', 'n4'] },
    { title: '別の構造', description: '別の判断を扱います。', scope: 'across_records', node_refs: ['n6', 'n7'] },
  ];
  const row = { content_json: { watashiMap: map }, map_plan_scoped: true, map_subscription_tier: 'plus' };
  const html = buildWatashiMapPdfDocument(row);
  const relation = html.indexOf(continuation.label);
  assert(relation > html.indexOf(map.overview.primary_structures[0].description));
  assert(html.indexOf(target.title) < html.indexOf('<h2>別の構造</h2>'));
  assert(relation < html.indexOf('<h2>別の構造</h2>'));
  assert.equal(html.split(continuation.label).length - 1, 1);
  assert(!html.includes('<h2>ほかの項目・関係</h2>'));
  assert.equal(buildWatashiMapPdfDocument({ ...row, map_subscription_tier: 'free' }), null);
});

test('pages of saved continuations print with their own structure exactly once', () => {
  const { buildWatashiMapPdfDocument } = loadModule('components/selfStructure/watashiMapPdfDocument.js');
  const map = structuredClone(fixture);
  const refs = ['n1', 'n2'];
  map.overview.primary_structures = [
    { title: '引き受ける条件', description: '場面を見比べた結論です。', scope: 'across_records', node_refs: refs },
    { title: '別の判断', description: '関連しない結論です。', scope: 'across_records', node_refs: ['n3', 'n4'] },
  ];
  map.edges = [{ ...fixture.edges[0], from_ref: 'n1', to_ref: 'n2' },
    { ...fixture.edges[0], edge_ref: 'e2', from_ref: 'n3', to_ref: 'n4' }];
  const continuations = Array.from({ length: 17 }, (_, index) => ({
    axis_node_refs: refs, from_ref: 'n1', to_ref: `b${index + 1}`,
    title: `その条件でも見送った場面【${index + 1}】`,
    label: `別の時間条件との対比【${index + 1}】`,
    description: `同じ道具でも、返却の時間を確かめられないときは貸し出しを見送りました。【人物の記録${index + 1}】\n`
      + '次なら引き受けられるとは決めず、予定が分かってから返事をすることにしました。',
  }));
  const wrong = { ...continuations[0], from_ref: 'n3', title: '別の構造への無関係な枝',
    label: '関連のない対比', description: '該当する構造のない本文' };
  const row = { content_json: { watashiMap: map }, map_plan_scoped: true, map_subscription_tier: 'plus' };
  const html = buildWatashiMapPdfDocument(row, '2026年11月', [...continuations, wrong]);
  const second = html.indexOf('<h2>別の判断</h2>');
  assert(second > 0);
  for (const item of continuations) {
    assert.equal(html.split(item.title).length - 1, 1);
    assert.equal(html.split(item.label).length - 1, 1);
    assert.equal(html.split(item.description).length - 1, 1);
    assert(html.indexOf(item.label) < second);
    assert(html.includes(`${item.label}<strong>―</strong>`));
    const labelsPage = html.slice(html.lastIndexOf('<section', html.indexOf(item.label)), html.indexOf('</section>', html.indexOf(item.label)));
    assert(labelsPage.includes(item.description), item.label);
  }
  assert.doesNotMatch(html, /無関係な枝|関連のない対比|該当する構造のない本文/);
  assert.match(html, /引き受ける条件（続き）/);
  assert.equal(buildWatashiMapPdfDocument({ ...row, map_subscription_tier: 'free' }, '', continuations), null);
  assert(!buildWatashiMapPdfDocument({ ...row, map_plan_scoped: false }, '', continuations)
    .includes(continuations[0].label));
});

test('even short Watashi Map structures start separate pages from the same first-page title', () => {
  const { buildWatashiMapPdfDocument } = loadModule('components/selfStructure/watashiMapPdfDocument.js');
  const map = { ...structuredClone(fixture), nodes: [], edges: [], accessibility_linear_order: [] };
  const titles = ['引き受ける範囲', '渡す前に確かめること', '買うときの条件'];
  map.overview.primary_structures = titles.map(title => ({
    title, description: `${title}を記録から見返しました。`, scope: 'across_records', node_refs: [],
  }));
  const html = buildWatashiMapPdfDocument({ content_json: { watashiMap: map },
    map_plan_scoped: true, map_subscription_tier: 'plus' }, '2026年11月');
  assert.match(html, /\.map-page \+ \.map-page \{ page-break-before: always; break-before: page;/);
  const [header, ...pages] = html.split('<section class="map-page">');
  assert.match(header, /<h1>わたしマップ<\/h1>/);
  assert.equal((header.match(/class="pdf-brand"/g) || []).length, 1);
  assert.equal(pages.length, 3);
  for (const [i, page] of pages.entries()) {
    assert.match(page, new RegExp(`<h2>${titles[i]}</h2>`));
    assert.equal((page.match(/class="pdf-brand"/g) || []).length, i === 0 ? 0 : 1);
    assert(page.includes(map.overview.primary_structures[i].description));
    assert.doesNotMatch(page, /続き|class="map-page-navigation"/);
  }
});

test('a long Watashi Map repeats the heading and keeps its entire reading and diagram', () => {
  const { buildWatashiMapPdfDocument } = loadModule('components/selfStructure/watashiMapPdfDocument.js');
  const map = structuredClone(fixture);
  const edge = map.edges[0];
  const refs = [edge.from_ref, edge.to_ref];
  map.nodes = map.nodes.filter(node => refs.includes(node.node_ref));
  map.edges = [edge];
  map.accessibility_linear_order = refs;
  const description = Array.from({ length: 54 }, (_, i) =>
    `${i + 1}件目は、どこまで引き受けられるかを本人が伝えてから返事をした記録です。`).join('\n');
  map.overview.primary_structures = [
    { title: '返事の前に確かめること', description, scope: 'across_records', node_refs: refs },
    { title: '選ぶ前に残した余白', description: 'いったん保留しました。', scope: 'self_report', node_refs: [] },
  ];
  const html = buildWatashiMapPdfDocument({ content_json: { watashiMap: map },
    map_plan_scoped: true, map_subscription_tier: 'plus' });
  const pages = [...html.matchAll(/<section class="map-page" id="map-section-1-page-(\d+)">([\s\S]*?)<\/section>/g)];
  assert(pages.length > 1);
  assert(pages[0][2].startsWith('<h2>返事の前に確かめること</h2>'));
  for (const [index, [, id, page]] of pages.entries()) {
    const number = index + 1;
    assert.equal(id, String(number));
    assert(page.includes(`この構造の ${number} / ${pages.length} ページ`));
    assert(page.includes('いくつかの場面に共通すること'));
    const targets = [...page.matchAll(/href="#map-section-(\d+)-page-(\d+)"/g)].map(([, section, target]) =>
      [Number(section), Number(target)]);
    assert.deepEqual(targets, [number - 1, number + 1].filter(target => target > 0 && target <= pages.length)
      .map(target => [1, target]));
    if (index) {
      assert.match(page, /<h2>返事の前に確かめること（続き）<\/h2>/);
      assert.equal((page.match(/class="pdf-brand"/g) || []).length, 1);
    }
  }
  const lastSection = html.split('<section class="map-page">')[1];
  assert.match(lastSection, /<h2>選ぶ前に残した余白<\/h2>/);
  assert.doesNotMatch(lastSection, /class="map-page-navigation"/);
  const copies = pages.flatMap(([, , page]) => [...page.matchAll(/<p class="map-copy">([\s\S]*?)<\/p>/g)]
    .map(([, copy]) => copy));
  assert.equal(copies.join(''), description);
  const graph = pages.map(([, , page]) => page).filter(page => page.includes('class="map-graph pdf-block"'));
  assert.equal(graph.length, 1);
  assert(graph[0].includes(edge.label));
});

test('an oversized saved Watashi Map keeps all 24 nodes and 48 directed relationships across pages', () => {
  const { buildWatashiMapPdfDocument } = loadModule('components/selfStructure/watashiMapPdfDocument.js');
  const map = structuredClone(fixture);
  const number = i => String(i + 1).padStart(2, '0');
  map.nodes = Array.from({ length: 24 }, (_, i) => ({
    ...fixture.nodes[0], node_ref: `n${i + 1}`, title: `本人が場面ごとに確かめたこと【項目${number(i)}】`,
    node_kind: i % 2 ? 'CHOICE_OUTPUT' : 'SELF_POSITION',
  }));
  map.accessibility_linear_order = map.nodes.map(node => node.node_ref);
  const pairs = Array.from({ length: 23 }, (_, i) => i % 2 ? [i + 1, i] : [i, i + 1]);
  for (let i = 0; i < 24 && pairs.length < 48; i += 2) {
    for (let j = 1; j < 24 && pairs.length < 48; j += 2) {
      if (Math.abs(i - j) !== 1) pairs.push([i, j]);
    }
  }
  map.edges = pairs.map(([from, to], i) => ({
    ...fixture.edges[0], edge_ref: `e${i + 1}`, from_ref: map.nodes[from].node_ref, to_ref: map.nodes[to].node_ref,
    relation_kind: 'CRITERION_EXPRESSION', label: `その場で選んだ理由【関係${number(i)}】`,
  }));
  const html = buildWatashiMapPdfDocument({ content_json: { watashiMap: map } }, '2026年11月');
  const pages = [...html.matchAll(/<section class="map-page" id="map-section-1-page-(\d+)">/g)];
  assert(pages.length > 2);
  const relationships = [...html.matchAll(/<div class="map-pair pdf-block"><span>(.*?)<\/span>\s*<div class="map-connector">(.*?)<strong>(.*?)<\/strong><\/div>\s*<span>(.*?)<\/span><\/div>/g)]
    .map(([, from, label, arrow, to]) => ({ from, label, arrow, to }));
  assert.equal(relationships.length, 48);
  assert.deepEqual(relationships, pairs.map(([from, to], i) => ({
    from: map.nodes[from].title, label: map.edges[i].label, arrow: '→', to: map.nodes[to].title,
  })));
});
