'use strict';
// Actual RN prototype source with synthetic native measurements/lifecycle.
// This does not run React, a font engine, Hermes, capture or a physical device.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const NOW = Date.parse('2026-10-08T10:00:00Z');
const copy = value => JSON.parse(JSON.stringify(value));
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])])) : value;
const hash = value => crypto.createHash('sha256').update(value).digest('hex');

// Recorded fictional AR-04 output: actual SQL preview/detail canonical fields,
// synthetic public preview envelope only. Native pixels are checked separately
// by the existing UIKit and full RN simulator hosts, not this JS double suite.
const ar04Recordings = [
  ['piece-ar04-adopted-native.json', 'ar04_recorded_viewpoint'],
  ['piece-rn-canvas-current-wire.json', 'ar04_current_wire_activity'],
];
for (const [filename, baseName] of ar04Recordings) {
  test(`AR04 ${baseName} full Card fixtures retain recorded canonical preview, saved and export values`, () => {
    const recorded = require(`./native/${filename}`);
    const fixtures = require('./native/piece-rn-canvas-fixtures.cjs');
    const preview = fixtures.admitted.find(c => c.name === `admitted_preview_${baseName}`);
    const saved = fixtures.admitted.find(c => c.name === `admitted_saved_${baseName}`);
    const exported = fixtures.export.find(c => c.name === `export_saved_${baseName}`);
  assert.equal(fixtures.admitted.length, 29);
  assert.equal(fixtures.export.length, 20);
    assert.equal(preview.props.display.preview.expires_at, '2099-12-31T23:59:59Z');
    for (const field of ['format_type', 'piece_text', 'piece_text_hash', 'content_payload',
      'content_payload_hash', 'visual_recipe', 'visual_recipe_hash', 'renderer_version']) {
      assert.deepEqual(preview.props.display.preview[field], recorded.preview[field], field);
      assert.deepEqual(saved.props.savedRecord[field], recorded.detail[field], field);
      assert.deepEqual(exported.props.savedRecord[field], recorded.detail[field], field);
    }
    assert.deepEqual(saved.props.savedRecord, recorded.detail);
    assert.deepEqual(exported.props.savedRecord, recorded.detail);
    assert.equal(exported.props.exportCanvas, true);
  });
  test(`AR04 ${baseName} actual 4B preview and saved detail preserve the same adopted bitmap input`, async () => {
    const fixture = require(`./native/${filename}`);
    const { preview, detail } = fixture;
    const fields = ['format_type', 'piece_text', 'piece_text_hash', 'content_payload',
      'content_payload_hash', 'visual_recipe', 'visual_recipe_hash', 'renderer_version'];
    for (const field of fields) assert.deepEqual(preview[field], detail[field], field);
    if (filename === 'piece-ar04-adopted-native.json') {
      assert.equal(fixture.native_rows.join(''), detail.piece_text);
    }
    assert.equal(detail.content_payload.body_blocks.join('\n\n'), detail.piece_text);
    assert.equal(hash(detail.piece_text), detail.piece_text_hash);
    assert.equal(hash(JSON.stringify(canonical(detail.content_payload))), detail.content_payload_hash);
    assert.equal(hash(JSON.stringify(canonical(detail.visual_recipe))), detail.visual_recipe_hash);
    const packet = sample(detail.format_type);
    packet.quota = { ...packet.quota, subscription_tier: 'free', save_limit: 5, saved_count: 2, remaining_count: 3 };
    packet.plan_capabilities = { format_selection: 'fixed', theme_ids: ['soft_paper'], aspect_ratios: ['4:5'], branding_modes: ['required_small'] };
    for (const field of fields) packet[field] = copy(preview[field]);
    // Service-level preview lacks the existing HTTP envelope. Reuse that test
    // envelope without replacing any recorded body, recipe, hash or renderer.
    for (const field of ['preview_id', 'preview_revision', 'row_version', 'expires_at', 'eligible_formats']) packet[field] = copy(preview[field]);
    const h = bitmapHarness(value => value, { packet, version: detail.renderer_version });
    const drawing = h.input(), saved = h.preparePieceNativeSavedDisplay(detail);
    assert.ok(drawing); assert.ok(saved);
    const withoutKey = input => { const value = copy(input); delete value.key; return value; };
    assert.deepEqual(withoutKey(drawing), withoutKey(saved));
    assert.deepEqual(copy(h.preparePieceNativeCard({ savedRecord: detail, exportCanvas: true })), copy(saved));
    assert.equal(drawing.rendererVersion, 'piece.rn_bitmap_renderer.ios.v2');
    assert.equal(drawing.brandingText, 'Emlis');
    assert.equal(drawing.colors.text, '#111827');
    assert.equal(drawing.colors.branding, '#800020');
    assert.deepEqual(copy(drawing.blocks), detail.content_payload.body_blocks);
    await finishBitmap(h);
    assert.equal(h.card.state.measurement.phase, 'native_checked');
    const rows = h.bitmapCalls[0].rows;
    assert.deepEqual(rows.filter(row => row.kind === 'body').map(row => row.text),
      h.card.state.measurement.plan.groups.flat());
    assert.equal(h.card.state.measurement.plan.groups.map(group => group.join('')).join('\n\n'), detail.piece_text);
    assert.equal(rows.at(-1).text, 'Emlis');
    assert.equal(h.fit().isCurrent(packet, h.token), true);
    h.card.componentWillUnmount();
  });
}
// Real fictional 344a SQL outputs. Only the existing synthetic HTTP envelope
// supplies quota/capabilities; recorded body/recipe/hash/renderer values stay
// untouched. These native doubles establish JS flow, not native pixel fit.
const ar04Multiblock = require('./fixtures/piece-ar04-344a-multiblock.json');
const ar04CanonicalFields = ['format_type', 'piece_text', 'piece_text_hash', 'content_payload',
  'content_payload_hash', 'visual_recipe', 'visual_recipe_hash', 'renderer_version'];
function ar04RecordedPacket(recorded, tier) {
  assert.equal(tier, 'premium');
  const packet = sample(recorded.format_type);
  packet.quota = { ...packet.quota, subscription_tier: tier, save_limit: null, remaining_count: null };
  packet.plan_capabilities = { format_selection: 'eligible_choice', theme_ids: ['soft_paper', 'quiet_night'],
    aspect_ratios: ['4:5', '9:16'], branding_modes: ['required_subtle', 'off'] };
  for (const field of [...ar04CanonicalFields, 'preview_id', 'preview_revision', 'row_version',
    'expires_at', 'eligible_formats', 'visibility_scope']) packet[field] = copy(recorded[field]);
  packet.content_status = recorded.safety_state;
  return packet;
}
function ar04CheckParagraphs(h, call, expected) {
  const groups = copy(h.card.state.measurement.plan.groups);
  assert.deepEqual(groups.map(rows => rows.join('')), expected.content_payload.body_blocks);
  assert.equal(groups.map(rows => rows.join('')).join('\n\n'), expected.piece_text);
  const rows = call.rows.filter(row => row.kind === 'body');
  assert.deepEqual(copy(rows.map(row => row.text)), groups.flat());
  let cursor = 0;
  groups.forEach((group, index) => group.forEach((_, row) => {
    assert.equal(rows[cursor++].gap_after, row === group.length - 1 && index < groups.length - 1
      ? h.card.state.measurement.plan.gap : 0);
  }));
  assert.equal(rows.length, cursor);
}
for (const recorded of ar04Multiblock.cases) {
  test(`AR04 344a ${recorded.source_case_id} recorded multiblock preview saved and export retain exact artifacts`, async () => {
    const selected = recorded.selected_preview || recorded.preview, detail = recorded.detail;
    assert.equal(detail.content_payload.body_blocks.length, recorded.expected_block_count);
    for (const field of ar04CanonicalFields) assert.deepEqual(selected[field], detail[field], field);
    for (const value of [recorded.preview, selected, detail]) {
      assert.equal(value.content_payload.body_blocks.join('\n\n'), value.piece_text);
      assert.equal(hash(value.piece_text), value.piece_text_hash);
      assert.equal(hash(JSON.stringify(canonical(value.content_payload))), value.content_payload_hash);
      assert.equal(hash(JSON.stringify(canonical(value.visual_recipe))), value.visual_recipe_hash);
    }
    const packet = ar04RecordedPacket(selected, recorded.tier);
    const h = bitmapHarness(value => value, { packet, version: detail.renderer_version });
    const withoutKey = value => { const result = copy(value); delete result.key; return result; };
    try {
      const saved = h.preparePieceNativeSavedDisplay(detail);
      assert.ok(h.input()); assert.ok(saved);
      assert.deepEqual(withoutKey(h.input()), withoutKey(saved));
      assert.deepEqual(copy(h.preparePieceNativeCard({ savedRecord: detail, exportCanvas: true })), copy(saved));
      await finishBitmap(h);
      assert.equal(h.card.state.measurement.phase, 'native_checked');
      ar04CheckParagraphs(h, h.bitmapCalls.at(-1), detail);
      assert.equal(h.fit().isCurrent(packet, h.token), true);
      assert.equal(h.card.getCaptureTarget(), null, 'a preview is never the export canvas');
      const exported = rawHarness(copy(detail), undefined, true, undefined, NOW, true);
      const calls = [];
      exported.context.NativeModules.PieceTextMetrics.renderBitmapCanvas = async request => {
        calls.push(request); return bitmapReply(request);
      };
      exported.context.NativeModules.PieceTextMetrics.releaseBitmapCanvas = () => {};
      try {
        await finishBitmap(exported);
        assert.equal(exported.card.state.measurement.phase, 'native_checked');
        ar04CheckParagraphs(exported, calls.at(-1), detail);
        const target = exported.card.getCaptureTarget();
        assert.ok(target); assert.equal(target.isCurrent(), true);
        assert.equal(target.key, saved.key);
        assert.equal(target.bitmapToken, exported.card.bitmapArtifact.token);
        assert.equal(target.bitmapBinding, exported.card.inspection.bindingToken);
        assert.equal(exported.card.saveFit, null, 'saved rendering does not create preview save authority');
        exported.card.componentWillUnmount();
        assert.equal(target.isCurrent(), false);
      } finally { exported.card.componentWillUnmount(); }
    } finally { h.card.componentWillUnmount(); }
  });
  if (recorded.selected_preview) test(`AR04 344a ${recorded.source_case_id} recorded visual change revokes the old fit without changing paragraphs`, async () => {
    const original = ar04RecordedPacket(recorded.preview, recorded.tier);
    const selected = ar04RecordedPacket(recorded.selected_preview, recorded.tier);
    for (const field of ['piece_text', 'piece_text_hash', 'content_payload', 'content_payload_hash'])
      assert.deepEqual(original[field], selected[field], field);
    assert.notEqual(original.visual_recipe_hash, selected.visual_recipe_hash);
    assert.equal(selected.preview_revision, original.preview_revision + 1);
    const h = bitmapHarness(value => value, { packet: original, version: original.renderer_version });
    try {
      await finishBitmap(h); const oldFit = h.fit(), oldKey = h.input().key, oldToken = h.token;
      assert.equal(oldFit.isCurrent(original, oldToken), true);
      h.replace(selected); const selectedToken = Object.freeze({}); h.bind(selectedToken);
      assert.notEqual(h.input().key, oldKey);
      assert.equal(oldFit.isCurrent(original, oldToken), false);
      assert.equal(oldFit.isCurrent(selected, selectedToken), false);
      assert.equal(h.fit(), undefined);
      h.render();
      assert.equal(h.card.state.measurement.phase, 'planning', h.card.state.measurement.reason);
      await finishBitmap(h);
      assert.equal(h.fit().isCurrent(selected, selectedToken), true);
      assert.equal(oldFit.isCurrent(selected, selectedToken), false);
      ar04CheckParagraphs(h, h.bitmapCalls.at(-1), recorded.detail);
      assert.equal(h.bitmapReleases.length > 0, true);
    } finally { h.card.componentWillUnmount(); }
  });
}
test('AR04 344a bitmap refs retain identical nodes and reject current-binding node loss or replacement', async () => {
  const recorded = ar04Multiblock.cases.find(value => value.source_case_id === 'B53-051');
  for (const replacement of [null, { tag: 10003 }]) {
    const packet = ar04RecordedPacket(recorded.preview, recorded.tier);
    const h = bitmapHarness(value => value, { packet, version: packet.renderer_version });
    try {
      await finishBitmap(h); const fit = h.fit(), node = h.card.bitmapNode;
      const callback = h.card.bitmapRefFor(h.card.state.binding);
      assert.equal(callback, h.card.bitmapRefFor(h.card.state.binding));
      callback(node);
      assert.equal(h.card.state.measurement.phase, 'native_checked');
      assert.equal(fit.isCurrent(packet, h.token), true);
      callback(replacement);
      assert.equal(h.card.state.measurement.phase, 'unavailable');
      assert.equal(fit.isCurrent(packet, h.token), false);
      assert.equal(h.card.bitmapArtifact, null);
      callback(node);
      assert.equal(fit.isCurrent(packet, h.token), false, 'reattaching the old node cannot revive its proof');
    } finally { h.card.componentWillUnmount(); }
  }
});
test('AR04 344a bitmap refs ignore stale callbacks and old fits across recorded visual A B A changes', async () => {
  const recorded = ar04Multiblock.cases.find(value => value.source_case_id === 'B53-007');
  const original = ar04RecordedPacket(recorded.preview, recorded.tier);
  const selected = ar04RecordedPacket(recorded.selected_preview, recorded.tier);
  const h = bitmapHarness(value => value, { packet: original, version: original.renderer_version });
  try {
    await finishBitmap(h);
    const first = { binding: h.card.state.binding, callback: h.card.bitmapRefFor(h.card.state.binding),
      node: h.card.bitmapNode, fit: h.fit(), token: h.token };
    for (const [packet, token] of [[selected, Object.freeze({})], [original, first.token]]) {
      const old = { binding: h.card.state.binding, callback: h.card.bitmapRefFor(h.card.state.binding),
        node: h.card.bitmapNode, fit: h.fit(), token: h.card.props.display.visualToken };
      h.replace(packet); h.bind(token);
      assert.notEqual(h.card.state.binding, first.binding);
      old.callback(null); // React detaches the old keyed subtree before attaching the new one.
      h.render(); const current = h.card.bitmapNode;
      assert.notEqual(current, old.node);
      for (const stale of [old, first]) {
        stale.callback(stale.node); stale.callback(null);
        h.card.setBitmapNode(stale.node, stale.binding);
      }
      assert.equal(h.card.bitmapNode, current);
      assert.equal(h.card.state.measurement.phase, 'planning');
      assert.equal(first.fit.isCurrent(original, first.token), false);
      assert.equal(old.fit.isCurrent(packet, token), false);
      await finishBitmap(h);
      assert.equal(h.fit().isCurrent(packet, token), true);
      assert.equal(first.fit.isCurrent(original, first.token), false);
    }
    const callback = h.card.bitmapRefFor(h.card.state.binding), node = h.card.bitmapNode, fit = h.fit();
    h.card.componentWillUnmount(); callback(node);
    assert.equal(fit.isCurrent(original, first.token), false);
    assert.equal(h.card.bitmapArtifact, null);
  } finally { h.card.componentWillUnmount(); }
});
test('AR04 selected quiet-night fixture declares the complete Free palette for preview admission', () => {
  const fixtures = require('./native/piece-rn-canvas-fixtures.cjs');
  const recorded = require('./native/piece-rn-canvas-passive-role.json').cases
    .find(c => c.source_case_id === 'FRESH15');
  const fixture = fixtures.admitted.find(c => c.name === 'admitted_preview_ar04_passive_fresh15');
  const packet = copy(fixture.props.display.preview);
  assert.deepEqual(packet.plan_capabilities.theme_ids, ['soft_paper', 'quiet_night']);
  assert.equal(packet.preview_revision, 2);
  assert.deepEqual(packet.visual_recipe, recorded.preview.visual_recipe);
  const h = bitmapHarness(value => value, { packet, version: recorded.detail.renderer_version });
  try {
    const preview = h.preparePieceNativePreview(fixture.props.display);
    const saved = h.preparePieceNativeSavedDisplay(recorded.detail);
    assert.ok(preview); assert.ok(saved);
    const withoutKey = value => { const result = copy(value); delete result.key; return result; };
    assert.deepEqual(withoutKey(preview), withoutKey(saved));
    assert.deepEqual(copy(preview.blocks), recorded.detail.content_payload.body_blocks);
    const incomplete = copy(fixture.props.display);
    incomplete.preview.plan_capabilities.theme_ids = ['quiet_night'];
    assert.equal(h.preparePieceNativePreview(incomplete), null);
  } finally { h.card.componentWillUnmount(); }
});
function sample(format = 'short_essay', ratio = '4:5', theme = 'soft_paper', brand = 'required_subtle') {
  const prefix = fs.readFileSync(path.join(__dirname, 'piece-v2-preview-display.test.js'), 'utf8').split('function deferredPieceResponse')[0];
  const context = vm.createContext({ require, __dirname });
  vm.runInContext(prefix + `\nglobalThis.sample = response(${JSON.stringify(format)});`, context);
  const p = copy(context.sample);
  p.visual_recipe.aspect_ratio = ratio; p.visual_recipe.theme.theme_id = theme; p.visual_recipe.branding.branding_mode = brand;
  p.visual_recipe_hash = hash(JSON.stringify(canonical(p.visual_recipe)));
  p.quota = { ...p.quota, subscription_tier: 'premium', save_limit: null, remaining_count: null };
  p.plan_capabilities = { format_selection: 'eligible_choice', theme_ids: ['soft_paper', 'quiet_night'],
    aspect_ratios: ['4:5', '9:16'], branding_modes: ['required_subtle', 'off'] };
  return p;
}
const display = p => ({ phase: 'received', preview: p, hashVerified: true,
  ...(p?.renderer_version === 'piece.rn_bitmap_renderer.android.v1' ? { visualToken: Object.freeze({}) } : {}) });
function rawHarness(p = sample(), nativeInspect, saved = false, nativeCandidates, initialNow = NOW, exportCanvas = false, os = 'ios', previewProps = {}) {
  let now = initialNow, serial = 0, monotonic = 0;
  const frames = new Map(), timers = new Map(), nativeCalls = [], candidateCalls = [], mountedNodes = new Map();
  let card;
  const React = { Component: class {
    constructor(props) { this.props = props; this.state = {}; this.updates = 0; }
    setState(v, callback) { const change = typeof v === 'function' ? v(this.state) : v;
      if (change) { this.state = { ...this.state, ...change }; this.updates++; this.componentDidUpdate?.(); } callback?.(); }
  }, createElement: (type, props, ...children) => ({ type, props: props || {}, children }) };
  const context = vm.createContext({ React, View: 'View', Text: 'Text',
    Platform: { OS: os }, findNodeHandle: node => node?.tag,
    Dirs: { CacheDir: '/cache' }, FileSystem: {},
    require: name => {
      assert.equal(name, 'react-native-file-access');
      return { Dirs: context.Dirs, FileSystem: context.FileSystem };
    },
    UIManager: { getViewManagerConfig: name => ['PieceBitmapCanvas', 'PieceGradientBackdrop'].includes(name) ? {} : null },
    requireNativeComponent: name => name,
    NativeModules: { PieceTextMetrics: { measureCandidates: async (tag, text, fontSize) => {
      const result = { ...candidateTable(text, fontSize), platform: os }; candidateCalls.push({ tag, text, fontSize });
      return nativeCandidates ? nativeCandidates(result, candidateCalls.length) : result;
    }, measureCandidatesForWidth: async (tag, text, fontSize, contentWidth) => {
      const result = widthCandidates(candidateTable(text, fontSize), contentWidth);
      candidateCalls.push({ tag, text, fontSize, contentWidth, method: 'measureCandidatesForWidth' });
      return nativeCandidates ? nativeCandidates(result, candidateCalls.length) : result;
    }, measureExplorationCandidates: async (tag, text, fontSize) => {
      const result = explorationCandidates(candidateTable(text, fontSize));
      candidateCalls.push({ tag, text, fontSize, method: 'measureExplorationCandidates' });
      return nativeCandidates ? nativeCandidates(result, candidateCalls.length) : result;
    }, inspectSelectedLine: async (tag, text, fontSize) => {
      nativeCalls.push({ tag, text, fontSize, method: 'inspectSelectedLine' });
      const block = card.state.measurement.blocks[tag - 1];
      const result = { version: 'piece.native_selected_line.v1', platform: 'ios', font_size: fontSize,
        width: block.box.width, height: block.box.height, utf16_length: text.length,
        boundaries: [0, ...[...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(text)].map(s => s.index + s.segment.length)],
        line_ends: block.lines.map(l => l.end), ink: [0, 0, block.box.width - 1, block.box.height], glyph_check: 'no_missing_observed',
        independent_metrics_f64le: selectedBytes([block.lines[0].width, 0, -fontSize * .8, block.lines[0].width, fontSize * .2]) };
      return nativeInspect ? nativeInspect(result, nativeCalls.length) : result;
    }, inspectSelectedLineV2: async (tag, text, fontSize, request) => {
      nativeCalls.push({ tag, text, fontSize, method: 'inspectSelectedLineV2', request });
      const block = card.state.measurement.blocks[tag - 1], input = card.drawingInput(context.preparePieceNativeCard(card.props));
      const body = tag - 1 < input.blocks.length, margin = body ? input.margin : 0;
      // Derive the observed frame from rendered ancestor styles, independently
      // of the product's expected-frame helper.
      const rendered = card.render(), flatten = node => !node || typeof node !== 'object' ? []
        : [node, ...node.children.flat(Infinity).flatMap(flatten)];
      const all = flatten(rendered), style = id => all.find(n => n.props.testID === id).props.style;
      const translation = (value, axis) => (value.transform ?? []).reduce((sum, transform) => sum + (transform[axis] ?? 0), 0);
      const textStyle = style(`piece-visual-block-${tag - 1}`), composition = style('piece-body-composition');
      let rowY = 0;
      for (let i = 0; i < tag - 1 && body; i++) { const row = style(`piece-logical-row-${i}`); rowY += row.height + row.marginBottom; }
      const row = body ? style(`piece-logical-row-${tag - 1}`) : {};
      const canvasFrame = [body ? composition.left + translation(composition, 'translateX') + translation(row, 'translateX') + textStyle.left : textStyle.left,
        body ? composition.top + translation(composition, 'translateY') + rowY + translation(row, 'translateY') + textStyle.top : textStyle.top,
        block.box.width, block.box.height];
      const inkWidth = body ? 500 : 100;
      const result = { version: 'piece.native_selected_line.v2', platform: 'ios', font_size: fontSize,
        width: block.box.width, height: block.box.height, utf16_length: text.length,
        boundaries: [0, ...[...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(text)].map(s => s.index + s.segment.length)],
        line_ends: block.lines.map(l => l.end), ink: [margin, 10, margin + inkWidth, body ? 60 : 30], glyph_check: 'no_missing_observed',
        independent_metrics_f64le: selectedBytes([inkWidth, 0, -fontSize * .8, inkWidth, fontSize * .2]),
        stage: request.stage, tag, canvas_tag: request.canvas_tag, canvas_frame: canvasFrame,
        content_frame: [margin, 0, body ? input.contentWidth : block.box.width, block.box.height], raster_scale: 1,
        snapshot_token: request.snapshot_token ?? `snapshot-${tag}` };
      return nativeInspect ? nativeInspect(result, nativeCalls.length) : result;
    }, inspectSelectedLineV3: async (tag, text, fontSize, request) => {
      nativeCalls.push({ tag, text, fontSize, method: 'inspectSelectedLineV3', request });
      const block = card.state.measurement.blocks[tag - 1], input = card.drawingInput(context.preparePieceNativeCard(card.props));
      const body = tag - 1 < input.blocks.length, margin = body ? input.margin : 0;
      // Derive the observed frame from rendered ancestor styles, independently
      // of the product's expected-frame helper.
      const rendered = card.render(), flatten = node => !node || typeof node !== 'object' ? []
        : [node, ...node.children.flat(Infinity).flatMap(flatten)];
      const all = flatten(rendered), style = id => all.find(n => n.props.testID === id).props.style;
      const translation = (value, axis) => (value.transform ?? []).reduce((sum, transform) => sum + (transform[axis] ?? 0), 0);
      const textStyle = style(`piece-visual-block-${tag - 1}`), composition = style('piece-body-composition');
      let rowY = 0;
      for (let i = 0; i < tag - 1 && body; i++) { const row = style(`piece-logical-row-${i}`); rowY += row.height + row.marginBottom; }
      const row = body ? style(`piece-logical-row-${tag - 1}`) : {};
      const canvasFrame = [body ? composition.left + translation(composition, 'translateX') + translation(row, 'translateX') + textStyle.left : textStyle.left,
        body ? composition.top + translation(composition, 'translateY') + rowY + translation(row, 'translateY') + textStyle.top : textStyle.top,
        block.box.width, block.box.height];
      const inkWidth = body ? 500 : 100;
      const result = { version: 'piece.native_selected_line.v3', platform: 'ios', font_size: fontSize,
        width: block.box.width, height: block.box.height, utf16_length: text.length,
        boundaries: [0, ...[...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(text)].map(s => s.index + s.segment.length)],
        line_ends: block.lines.map(l => l.end), ink: [margin, 10, margin + inkWidth, body ? 60 : 30], glyph_check: 'no_missing_observed',
        independent_metrics_f64le: selectedBytes([inkWidth, 0, -fontSize * .8, inkWidth, fontSize * .2]),
        stage: request.stage, tag, canvas_tag: request.canvas_tag, canvas_frame: canvasFrame,
        content_frame: [margin, 0, body ? input.contentWidth : block.box.width, block.box.height], raster_scale: 1,
        snapshot_token: request.snapshot_token ?? `snapshot-${tag}` };
      result.native_raster_scale = 3;
      result.component_inks = Object.fromEntries(['direct', 'native', 'layer'].map(key => [key, [...result.ink]]));
      return nativeInspect ? nativeInspect(result, nativeCalls.length) : result;
    }, inspectSelectedLineV4: async (tag, text, fontSize, request) => {
      nativeCalls.push({ tag, text, fontSize, method: 'inspectSelectedLineV4', request });
      const block = card.state.measurement.blocks[tag - 1], input = card.drawingInput(context.preparePieceNativeCard(card.props));
      const body = tag - 1 < input.blocks.length, margin = body ? input.margin : 0;
      // Derive the observed frame from rendered ancestor styles, independently
      // of the product's expected-frame helper.
      const rendered = card.render(), flatten = node => !node || typeof node !== 'object' ? []
        : [node, ...node.children.flat(Infinity).flatMap(flatten)];
      const all = flatten(rendered), style = id => all.find(n => n.props.testID === id).props.style;
      const translation = (value, axis) => (value.transform ?? []).reduce((sum, transform) => sum + (transform[axis] ?? 0), 0);
      const textStyle = style(`piece-visual-block-${tag - 1}`), composition = style('piece-body-composition');
      let rowY = 0;
      for (let i = 0; i < tag - 1 && body; i++) { const row = style(`piece-logical-row-${i}`); rowY += row.height + row.marginBottom; }
      const row = body ? style(`piece-logical-row-${tag - 1}`) : {};
      const canvasFrame = [body ? composition.left + translation(composition, 'translateX') + translation(row, 'translateX') + textStyle.left : textStyle.left,
        body ? composition.top + translation(composition, 'translateY') + rowY + translation(row, 'translateY') + textStyle.top : textStyle.top,
        block.box.width, block.box.height];
      const inkWidth = body ? 500 : 100;
      const result = { version: 'piece.native_selected_line.v4', platform: 'ios', font_size: fontSize,
        width: block.box.width, height: block.box.height, utf16_length: text.length,
        boundaries: [0, ...[...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(text)].map(s => s.index + s.segment.length)],
        line_ends: block.lines.map(l => l.end), ink: [margin, 10, margin + inkWidth, body ? 60 : 30], glyph_check: 'no_missing_observed',
        independent_metrics_f64le: selectedBytes([inkWidth, 0, -fontSize * .8, inkWidth, fontSize * .2]),
        stage: request.stage, tag, canvas_tag: request.canvas_tag, canvas_frame: canvasFrame,
        content_frame: [margin, 0, body ? input.contentWidth : block.box.width, block.box.height], raster_scale: 1,
        snapshot_token: request.snapshot_token ?? `v4-snapshot-${tag}` };
      result.native_raster_scale = 3;
      result.component_inks = Object.fromEntries(['direct', 'native', 'layer'].map(key => [key, [...result.ink]]));
      return nativeInspect ? nativeInspect(result, nativeCalls.length) : result;
    }, inspect: async (tag, text, fontSize) => {
      nativeCalls.push({ tag, text, fontSize });
      const block = card.state.measurement.blocks[tag - 1];
      const result = { version: 'piece.native_text.v1', platform: os, font_size: fontSize,
        width: block.box.width, height: block.box.height, utf16_length: text.length,
        boundaries: [0, ...[...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(text)].map(s => s.index + s.segment.length)],
        line_ends: block.lines.map(l => l.end), ink: [0, 0, block.box.width - 1, block.box.height], glyph_check: 'no_missing_observed' };
      return nativeInspect ? nativeInspect(result, nativeCalls.length) : result;
    } } },
    setTimeout: callback => { const id = ++serial; timers.set(id, callback); return id; },
    clearTimeout: id => timers.delete(id),
    requestAnimationFrame: callback => { const id = ++serial; frames.set(id, callback); return id; },
    cancelAnimationFrame: id => frames.delete(id),
    performance: { now: () => monotonic },
    Date: class extends Date { static now() { return now; } } });
  const modules = [
    ['features/piece/piecePalette.js', ['PIECE_THEME_COLORS', 'PIECE_LEGACY_THEME_IDS', 'PIECE_THEME_IDS', 'PIECE_STYLE_THEME_IDS', 'PIECE_BACKGROUND_STYLES', 'PIECE_APPEARANCE_BACKGROUND_STYLES', 'PIECE_THEME_APPEARANCE_DEFAULTS', 'PIECE_FRAME_STYLES', 'PIECE_ACCENT_STYLES', 'PIECE_CUSTOM_COLOR_FIELDS', 'PIECE_LAYOUT_EDIT_IDS', 'PIECE_LAYOUT_EDIT_DEFAULTS', 'isPieceExpandedAppearance', 'pieceAppearanceBackdrop', 'PIECE_FONT_STYLE_IDS', 'PIECE_TEXT_ALIGNMENTS', 'PIECE_TEXT_COLOR_IDS', 'PIECE_TEXT_SIZES', 'PIECE_SERIF_FONT', 'pieceBackgroundGradient', 'pieceDefaultTextAlignment', 'pieceNeutralInk', 'PIECE_VISUAL_CATALOG_V1',
      'PIECE_PLUS_THEME_IDS', 'PIECE_PLUS_BACKGROUND_STYLES', 'PIECE_PLUS_TEXT_SIZES', 'PIECE_PLUS_TEXT_ALIGNMENTS']],
    ['features/piece/pieceApi.js', ['PieceApiError', 'readPiecePreviewSnapshot', 'readPieceOwnerSnapshot', 'supportsPieceVisualStyle', 'supportsPieceGradientBackdrop', 'supportsPieceAppearanceBackdrop', 'supportsPieceLayoutEdit']],
    ['features/piece/piecePreviewModel.js', ['readPiecePreviewDisplay', 'verifyPieceArtifactHashes']],
    ['features/piece/pieceOwnerModel.js', ['readPieceOwnerDisplay']],
    ['features/piece/pieceLayout.js', ['PIECE_BITMAP_RENDERER_VERSION', 'PIECE_BITMAP_RENDERER_V2_VERSION', 'PIECE_ANDROID_BITMAP_RENDERER_VERSION', 'PIECE_BITMAP_PREVIEW_VERSION', 'PIECE_ANDROID_BITMAP_PREVIEW_VERSION', 'PIECE_NATIVE_PREVIEW_VERSION', 'PIECE_NATIVE_PREVIEW_V4_VERSION', 'PIECE_NATIVE_PREVIEW_V5_VERSION', 'PIECE_NATIVE_PREVIEW_V6_VERSION', 'PIECE_NATIVE_PREVIEW_V7_VERSION', 'PIECE_NATIVE_PREVIEW_V8_VERSION', 'PIECE_NATIVE_PREVIEW_V9_VERSION', 'PIECE_NATIVE_PREVIEW_CONTAINMENT_V1_VERSION', 'PIECE_NATIVE_PREVIEW_CONTAINMENT_V2_VERSION', 'preparePieceNativeSavedDisplay', 'preparePieceNativeCard', 'preparePieceNativePreview', 'createPieceNativeMeasurement', 'pieceNativeAlignmentOffset', 'pieceNativeTypography', 'recordPieceNativeMeasurement', 'supportsPieceSavedImage']],
    ['features/piece/pieceRenderer.js', ['supportsPieceBitmapCreation', 'canRenderPieceSavedImage', 'isPieceBitmapSaveAdmitted', 'pieceBitmapNativeView', 'pieceGradientNativeView', 'pieceBitmapDeadlineCurrent', 'renderPieceBitmapCanvas', 'releasePieceBitmapCanvas', 'readPieceBitmapCanvas', 'pieceAndroidBitmapNativeView', 'readPieceAndroidBitmapCanvas',
      'renderPieceAndroidBitmapCanvas', 'releasePieceAndroidBitmapCanvas', 'capturePieceAndroidBitmapCanvas', 'inspectPieceText', 'readPieceTextInspection', 'inspectPieceSelectedLine', 'readPieceSelectedLineInspection', 'readPieceSelectedLineV2Inspection', 'inspectPieceSelectedLineV2', 'readPieceSelectedLineV3Inspection', 'inspectPieceSelectedLineV3', 'readPieceSelectedLineV4Inspection', 'inspectPieceSelectedLineV4', 'pieceContainmentV2DeadlineCurrent', 'measurePieceCandidates']],
    ['features/piece/pieceMeasuredWrap.js', ['planPieceMeasuredRows']],
    ['components/piece/PieceVisualCard.js', ['PieceVisualCard']],
  ];
  for (const [file, names] of modules) {
    const source = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/^import .*;$/gm, '')
      .replace(/^export default /gm, '').replace(/^export /gm, '');
    vm.runInContext(`{\n${source}\n${names.map(n => `globalThis.${n} = ${n};`).join('\n')}\n}`, context, { filename: file });
  }
  card = new context.PieceVisualCard(saved ? { savedRecord: p, exportCanvas } : { display: display(p), ...previewProps }); card.componentDidMount();
  const render = () => {
    const tree = card.render();
    for (const node of nodes(tree)) if (typeof node.props.ref === 'function') {
      // React retains a mounted native node when only the callback identity
      // changes; a replacement canvas binding remounts all descendants.
      const key = card.state.bindingSerial + ':' + node.props.testID + ':' + (node.props.key ?? '');
      if (!mountedNodes.has(key)) mountedNodes.set(key, { tag: node.props.testID === 'piece-logical-canvas' ? 10001 : node.props.testID === 'piece-bitmap-canvas' ? 10002 : ['piece-gradient-backdrop', 'piece-appearance-backdrop'].includes(node.props.testID) ? 10003 : Number(node.props.testID.split('-').pop()) + 1 });
      node.props.ref(mountedNodes.get(key));
    }
    return tree;
  };
  const nodes = node => !node || typeof node !== 'object' ? [] : [node, ...node.children.flat(Infinity).flatMap(nodes)];
  const find = id => nodes(render()).find(n => n.props.testID === id);
  const resize = width => find('piece-visual-preview').props.onLayout({ nativeEvent: { layout: { width } } });
  resize(324);
  return { ...context, context, card, nodes, find, resize, render, timers, frames,
    flushFrame: () => { const next = [...frames.values()]; frames.clear(); next.forEach(callback => callback()); }, nativeCalls, candidateCalls, now: value => { now = value; }, monotonic: value => { monotonic = value; },
    input: () => context.preparePieceNativeCard(card.props),
    drawing: () => card.drawingInput(context.preparePieceNativeCard(card.props)),
    replace: packet => { card.props = saved ? { savedRecord: packet, exportCanvas } : { display: display(packet), ...previewProps };
      card.setState(context.PieceVisualCard.getDerivedStateFromProps(card.props, card.state)); },
  };
}
function sendBlock(h, index, { height, width, lines, x, y } = {}) {
  height ??= index === h.drawing().blocks.length ? 40 : h.pieceNativeTypography(h.input(), h.card.state.measurement.sizeIndex).lineHeight;
  const node = h.find(`piece-visual-block-${index}`), expected = node.children.join('');
  const w = width ?? h.input().contentWidth;
  node.props.onLayout({ nativeEvent: { layout: { width: w, height, ...(x === undefined ? {} : { x }), ...(y === undefined ? {} : { y }) } } });
  node.props.onTextLayout({ nativeEvent: { lines: lines || [{ text: expected, x: 0, y: 0, width: w - 1, height }] } });
  return node;
}
function candidateTable(text, fontSize, unit = 4) {
  const boundaries = [0, ...[...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(text)].map(s => s.index + s.segment.length)];
  const rows = [];
  for (let start = 0; start < boundaries.length - 1; start++) for (let end = start + 1; end < boundaries.length; end++) {
    rows.push([start, end, unit * (end - start), 0, -fontSize * .8, unit * (end - start), fontSize * .2]);
  }
  return { version:'piece.native_candidates.v1', platform:'ios', font_size:fontSize,
    utf16_length:text.length, boundaries, rows, glyph_check:'no_missing_observed' };
}
function packedCandidates(table) {
  const { rows, ...metadata } = table;
  const bytes = Buffer.alloc(rows.length * 56);
  rows.forEach((row, i) => row.forEach((number, j) => bytes.writeDoubleLE(number, (i * 7 + j) * 8)));
  return { ...metadata, version: 'piece.native_candidates.v2', rows_f64le: bytes.toString('base64') };
}
function indexedCandidates(table) {
  const { rows, ...metadata } = table, unique = [], keys = new Map(), indices = Buffer.alloc(rows.length * 4);
  rows.forEach((row, i) => {
    const bytes = Buffer.alloc(40);
    row.slice(2).forEach((number, j) => bytes.writeDoubleLE(number, j * 8));
    const key = bytes.toString('hex');
    if (!keys.has(key)) { keys.set(key, unique.length); unique.push(bytes); }
    indices.writeUInt32LE(keys.get(key), i * 4);
  });
  return { ...metadata, version: 'piece.native_candidates.v3', metric_count: unique.length,
    metrics_f64le: Buffer.concat(unique).toString('base64'), row_indices_u32le: indices.toString('base64') };
}
function widthCandidates(table, width) {
  const { rows, ...metadata } = table, unique = [], keys = new Map(), indices = Buffer.alloc(rows.length * 4);
  let full = 0;
  rows.forEach((row, i) => {
    const overflow = row[2] > width, bytes = Buffer.alloc(overflow ? 9 : 41);
    bytes[0] = overflow ? 1 : 0;
    row.slice(2, overflow ? 3 : 7).forEach((number, j) => bytes.writeDoubleLE(number, 1 + j * 8));
    const key = bytes.toString('hex');
    if (!keys.has(key)) { keys.set(key, unique.length); unique.push(bytes); if (!overflow) full++; }
    indices.writeUInt32LE(keys.get(key), i * 4);
  });
  return { ...metadata, version: 'piece.native_candidates.v4', content_width: width,
    metric_count: unique.length, full_metric_count: full, metric_records_le: Buffer.concat(unique).toString('base64'),
    row_indices_u32le: indices.toString('base64') };
}
const v4Profile = 'piece.rn_native_preview.prototype.v4';
const v4Options = width => ({ candidateProfile: v4Profile, contentWidth: width });
const v4Sample = () => ({ ...sample(), renderer_version: v4Profile });

test('v4 tagged representatives retain all ranges and exact advance/full bits without fabricated ink', async () => {
  const h = rawHarness();
  let expected, wire;
  h.NativeModules.PieceTextMetrics.measureCandidatesForWidth = async (tag, text, font, width) => {
    expected = candidateTable(text, font);
    expected.rows.forEach(row => {
      const advance = Math.PI * (row[1] - row[0]);
      row.splice(2, 5, advance, -0, -Number.MIN_VALUE, advance, Number.MIN_VALUE);
    });
    return wire = widthCandidates(expected, width);
  };
  for (const text of ['a', 'ab', 'abc', 'abcd']) for (const width of [Number.MIN_VALUE, Math.PI, 100]) {
    const actual = await h.measurePieceCandidates({ tag: 1 }, text, 48, v4Options(width));
    assert.equal(actual.version, 'piece.native_candidates.v4'); assert.equal(actual.contentWidth, width);
    assert.deepEqual(copy(actual.boundaries), expected.boundaries); assert.equal(actual.rows.length, expected.rows.length);
    actual.rows.forEach((row, i) => {
      const original = expected.rows[i], overflow = original[2] > width;
      assert.equal(row.length, overflow ? 4 : 7);
      for (let j = 0; j < (overflow ? 3 : 7); j++) assert.ok(Object.is(row[j], original[j]));
      if (overflow) assert.equal(row[3], 'width_overflow');
    });
    assert.equal(Buffer.from(wire.metric_records_le, 'base64').length, 9 * wire.metric_count + 32 * wire.full_metric_count);
    if (text.length > 1) assert.ok(wire.metric_count < expected.rows.length);
  }
});

test('v4 wire rejects malformed tags, counts, bytes, references, metrics and width binding', async () => {
  const change = (r, field, edit) => { const bytes = Buffer.from(r[field], 'base64'); edit(bytes);
    return { ...r, [field]: bytes.toString('base64') }; };
  for (const mutate of [
    r => ({ ...r, content_width: 4 + Number.EPSILON * 4 }), r => ({ ...r, content_width: '4' }),
    r => ({ ...r, version: 'piece.native_candidates.v3' }), r => ({ ...r, platform: 'android' }),
    r => ({ ...r, rows: [] }), r => ({ ...r, metric_count: 0 }), r => ({ ...r, metric_count: 4 }),
    r => ({ ...r, metric_count: 0.5 }), r => ({ ...r, full_metric_count: -1 }),
    r => ({ ...r, full_metric_count: 0.5 }), r => ({ ...r, full_metric_count: 3 }),
    r => ({ ...r, full_metric_count: 0 }), r => ({ ...r, full_metric_count: 2 }),
    r => ({ ...r, metric_records_le: null }), r => ({ ...r, metric_records_le: r.metric_records_le.slice(4) }),
    r => ({ ...r, metric_records_le: r.metric_records_le + 'AAAA' }),
    r => ({ ...r, row_indices_u32le: r.row_indices_u32le.slice(4) }),
    r => change(r, 'metric_records_le', b => { b[0] = 2; }),
    r => change(r, 'metric_records_le', b => { b[41] = 0; }),
    r => change(r, 'metric_records_le', b => b.writeDoubleLE(8, 1)),
    r => change(r, 'metric_records_le', b => b.writeDoubleLE(4, 42)),
    ...[NaN, Infinity, -Infinity, -1].map(value => r => change(r, 'metric_records_le', b => b.writeDoubleLE(value, 42))),
    ...[NaN, Infinity, -Infinity].map(value => r => change(r, 'metric_records_le', b => b.writeDoubleLE(value, 9))),
    r => change(r, 'metric_records_le', b => b.writeDoubleLE(-1, 25)),
    r => change(r, 'metric_records_le', b => b.writeDoubleLE(-100, 33)),
    r => change(r, 'row_indices_u32le', b => b.writeUInt32LE(r.metric_count, 0)),
    r => change(r, 'row_indices_u32le', b => b.fill(0)),
    r => ({ ...r, boundaries: new Array(422).fill(0) }),
  ]) {
    const h = rawHarness(undefined, undefined, false, mutate);
    await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'ab', 48, v4Options(4)), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  }
  for (const field of ['metric_records_le', 'row_indices_u32le']) for (const invalid of ['=', '!', '\u0080', '\ud800']) {
    const h = rawHarness(undefined, undefined, false, r => ({ ...r, [field]: invalid + r[field].slice(1) }));
    await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'ab', 48, v4Options(4)), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  }
  for (const [field, text] of [['metric_records_le', 'ab'], ['row_indices_u32le', 'a']]) {
    const h = rawHarness(undefined, undefined, false, r => ({ ...r, [field]: r[field].slice(0, -3) + 'B==' }));
    await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, text, 48, v4Options(4)), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  }
});

test('v4 requires explicit iOS profile and width method without fallback or double execution', async () => {
  const h = rawHarness();
  for (const options of [null, {}, v4Options(0), v4Options(-1), v4Options(NaN), v4Options(Infinity),
    v4Options('888'), { ...v4Options(888), extra: true }, { ...v4Options(888), candidateProfile: h.PIECE_NATIVE_PREVIEW_VERSION }]) {
    await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48, options), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  }
  h.Platform.OS = 'android';
  await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48, v4Options(888)), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  h.Platform.OS = 'ios'; delete h.NativeModules.PieceTextMetrics.measureCandidatesForWidth;
  await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48, v4Options(888)), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  assert.equal(h.candidateCalls.length, 0);
  await h.measurePieceCandidates({ tag: 1 }, 'a', 48); assert.equal(h.candidateCalls.length, 1);
  h.NativeModules.PieceTextMetrics.measureCandidatesForWidth = async () => indexedCandidates(candidateTable('a', 48));
  await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48, v4Options(888)), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  h.NativeModules.PieceTextMetrics.measureCandidates = async () => widthCandidates(candidateTable('a', 48), 888);
  await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
});

test('old v1 v2 v3 still reject invalid ink in an unselected width-overflow range', async () => {
  for (const encode of [x => x, packedCandidates, indexedCandidates]) for (const invalid of [NaN, Infinity, -1]) {
    const h = await harness(sample(), undefined, false, table => {
      const row = table.rows.find(r => r[0] === 0 && r[1] === table.boundaries.length - 1);
      row[2] = 9999; row[3] = 0; row[5] = invalid;
      return encode(table);
    });
    assert.equal(h.card.state.measurement.phase, 'unavailable');
    assert.equal(h.card.state.measurement.reason, 'native_candidates_unavailable');
    assert.equal(h.nativeCalls.length, 0);
  }
});

test('v4 routing preserves old constants, saved export and Android while rejecting v4 outside iOS preview', async () => {
  const h = rawHarness(), v4 = v4Sample();
  assert.equal(h.PIECE_NATIVE_PREVIEW_VERSION, 'piece.rn_native_preview.prototype.v3');
  const oldInput = h.preparePieceNativePreview(display(sample())), newInput = h.preparePieceNativePreview(display(v4));
  assert.equal(newInput.candidateProfile, v4Profile); assert.notEqual(oldInput.key, newInput.key);
  assert.equal(newInput.renderer_version, undefined);
  assert.equal(h.preparePieceNativeCard({ display: display(v4), exportCanvas: true }), null);
  assert.equal(h.preparePieceNativeSavedDisplay({ ...savedSample(), renderer_version: v4Profile }), null);
  assert.equal(h.preparePieceNativeCard({ savedRecord: savedSample(), exportCanvas: true }).candidateProfile, h.PIECE_NATIVE_PREVIEW_VERSION);
  h.Platform.OS = 'android';
  assert.equal(h.preparePieceNativePreview(display(v4)), null);
  assert.equal(h.preparePieceNativePreview(display(sample())).key, oldInput.key);
  h.NativeModules.PieceTextMetrics.measureCandidates = async () => ({ ...candidateTable('a', 48), platform: 'android' });
  const android = await h.measurePieceCandidates({ tag: 1 }, 'a', 48);
  assert.equal(android.rows.length, 1); assert.equal(android.version, undefined);
});

test('v4 local fit requires final inspection and is revoked across v3 v4 replacements', async () => {
  const h = fitHarness({ version: v4Profile });
  await prepare(h); assert.equal(h.fit(), undefined);
  await finish(h);
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
  assert.ok(h.candidateCalls.every(c => c.method === 'measureCandidatesForWidth' && c.contentWidth === h.input().contentWidth));
  const first = h.fit(), packet = h.card.props.display.preview;
  assert.deepEqual(Object.keys(first), ['isCurrent']); assert.equal(first.isCurrent(packet, h.token), true);
  assert.equal(first.isCurrent(packet, {}), false);
  const changeVersion = version => {
    h.card.props = { ...h.card.props, display: { ...h.card.props.display, preview: { ...packet, renderer_version: version } } };
    h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
  };
  changeVersion(h.PIECE_NATIVE_PREVIEW_VERSION); assert.equal(first.isCurrent(packet, h.token), false);
  assert.equal(h.fit(), undefined); await finish(h); const old = h.fit();
  assert.equal(old.isCurrent(h.card.props.display.preview, h.token), true);
  assert.ok(h.candidateCalls.some(c => c.method === undefined));
  changeVersion(v4Profile); assert.equal(old.isCurrent(h.card.props.display.preview, h.token), false);
  assert.equal(first.isCurrent(packet, h.token), false); await finish(h);
  assert.equal(h.fit().isCurrent(packet, h.token), true);
});

test('v4 current and prefetched fonts keep exact width, font order and the original deadline', async () => {
  const pending = [], packet = v4Sample();
  const h = rawHarness(packet, undefined, false, r => new Promise(resolve => pending.push({ r, resolve })));
  primeNextFont(h); await prepare(h);
  const deadline = h.card.deadline;
  assert.equal(deadline.expiresAt, NOW + 8000);
  assert.deepEqual(h.candidateCalls.map(c => c.fontSize), [48, 48, 44, 44]);
  assert.deepEqual(h.candidateCalls.map(c => c.text), [...h.input().blocks, ...h.input().blocks]);
  assert.ok(h.candidateCalls.every(c => c.method === 'measureCandidatesForWidth' && c.contentWidth === h.input().contentWidth));
  for (const p of pending.filter(p => p.r.font_size === 44)) p.resolve(p.r);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.sizeIndex, 0);
  for (const p of pending.filter(p => p.r.font_size === 48)) {
    const table = candidateTable(packet.content_payload.body_blocks[pending.indexOf(p)], 48);
    table.rows.forEach(row => { row[2] = 9999; row[5] = 9999; });
    p.resolve(widthCandidates(table, h.input().contentWidth));
  }
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.sizeIndex, 1); assert.equal(h.card.deadline, deadline);
  await finish(h); assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.equal(h.candidateCalls.length, 4);
  assert.deepEqual(copy(h.card.state.measurement.plan.groups.map(rows => rows.join(''))), packet.content_payload.body_blocks);
});

test('v4 pending results cannot survive timeout or a v4 v3 v4 binding replacement', async () => {
  for (const expire of [false, true]) {
    const packet = { ...v4Sample(), expires_at: '2026-10-08T10:01:00Z' };
    const pending = [], h = rawHarness(packet, undefined, false, r => new Promise(resolve => pending.push({ r, resolve })));
    primeNextFont(h); await prepare(h); const original = h.card.candidates;
    if (expire) { h.now(NOW + 8001); [...h.timers.values()][0](); }
    else { h.replace({ ...packet, renderer_version: h.PIECE_NATIVE_PREVIEW_VERSION }); h.replace(packet); }
    const state = h.card.state.measurement;
    for (const p of pending) p.resolve(p.r);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(h.card.state.measurement, state); assert.equal(h.card.saveFit, null);
    if (!expire) assert.notEqual(h.card.candidates, original);
    else assert.equal(state.reason, 'measurement_timeout');
  }
});
test('indexed native rows preserve every range and exact double bits with shared metrics', async () => {
  let expected, wire;
  const h = rawHarness(sample(), undefined, false, value => {
    expected = value;
    for (const row of value.rows) if (row[1] - row[0] === 1) {
      row.splice(2, 5, Math.PI, -0, -Number.MIN_VALUE, Math.PI, Number.MIN_VALUE);
    }
    wire = indexedCandidates(value); return wire;
  });
  const actual = await h.measurePieceCandidates({ tag: 1 }, 'abc', 48);
  assert.ok(wire.metric_count < expected.rows.length);
  assert.deepEqual(copy(actual.boundaries), expected.boundaries);
  actual.rows.forEach((row, i) => row.forEach((number, j) => assert.ok(Object.is(number, expected.rows[i][j]))));
});
test('indexed transport keeps the legacy planner result and actual inspection requirements', async () => {
  const old = await harness(), indexed = await harness(sample(), undefined, false, indexedCandidates);
  assert.deepEqual(copy(indexed.card.state.measurement.plan), copy(old.card.state.measurement.plan));
  await finish(indexed);
  assert.equal(indexed.card.state.measurement.phase, 'native_checked');
  assert.equal(indexed.card.state.measurement.canSave, false);
  assert.equal(indexed.card.state.measurement.canExport, false);
});
test('packed and indexed decoding preserve bits for every valid padding length', async () => {
  for (const encode of [packedCandidates, indexedCandidates]) {
    let expected;
    const h = rawHarness(sample(), undefined, false, value => {
      expected = value;
      for (const row of value.rows) row.splice(2, 5, Math.PI, -0, -Number.MIN_VALUE, Math.PI, Number.MIN_VALUE);
      return encode(value);
    });
    for (const text of ['a', 'ab', 'abc', 'abcd']) {
      const actual = await h.measurePieceCandidates({ tag: 1 }, text, 48);
      assert.equal(actual.rows.length, expected.rows.length);
      actual.rows.forEach((row, i) => row.forEach((number, j) => assert.ok(Object.is(number, expected.rows[i][j]))));
    }
  }
});
test('every position of an interior base64 quartet rejects padding and non-alphabet code units', async () => {
  for (const [encode, fields] of [[packedCandidates, ['rows_f64le']],
    [indexedCandidates, ['metrics_f64le', 'row_indices_u32le']]]) {
    let mutation;
    const h = rawHarness(sample(), undefined, false, value => mutation(encode(value)));
    for (const field of fields) for (const quartet of [0, 4]) for (let position = 0; position < 4; position++) {
      for (const invalid of ['=', '!', '\u0080', '\u0100', '\ud800']) {
        mutation = value => {
          const at = quartet + position, encoded = value[field];
          assert.ok(quartet < encoded.length - 4, 'must exercise the non-tail decoder');
          return { ...value, [field]: encoded.slice(0, at) + invalid + encoded.slice(at + 1) };
        };
        await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'abcd', 48), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
      }
    }
  }
});
test('indexed transport rejects malformed, unreferenced, out-of-range and invalid metrics', async () => {
  for (const mutate of [
    r => ({ ...r, metric_count: 0 }),
    r => ({ ...r, metric_count: 0.5 }),
    r => ({ ...r, metric_count: 88411 }),
    r => ({ ...r, rows: [] }),
    r => ({ ...r, metrics_f64le: null }),
    r => ({ ...r, metrics_f64le: r.metrics_f64le.slice(4) }),
    r => ({ ...r, row_indices_u32le: r.row_indices_u32le.slice(4) }),
    r => ({ ...r, row_indices_u32le: '!' + r.row_indices_u32le.slice(1) }),
    r => ({ ...r, boundaries: new Array(422).fill(0) }),
    r => {
      const bytes = Buffer.from(r.row_indices_u32le, 'base64'); bytes.writeUInt32LE(r.metric_count, 0);
      return { ...r, row_indices_u32le: bytes.toString('base64') };
    },
    r => {
      const bytes = Buffer.from(r.metrics_f64le, 'base64'); bytes.writeDoubleLE(NaN, 0);
      return { ...r, metrics_f64le: bytes.toString('base64') };
    },
    r => ({ ...r, metric_count: r.metric_count + 1,
      metrics_f64le: Buffer.concat([Buffer.from(r.metrics_f64le, 'base64'), Buffer.alloc(40)]).toString('base64') }),
  ]) {
    const h = await harness(sample(), undefined, false, value => mutate(indexedCandidates(value)));
    assert.equal(h.card.state.measurement.phase, 'unavailable');
    assert.equal(h.card.state.measurement.reason, 'native_candidates_unavailable');
    assert.equal(h.nativeCalls.length, 0);
  }
  for (const field of ['metrics_f64le', 'row_indices_u32le']) {
    const h = rawHarness(sample(), undefined, false, value => {
      const packed = indexedCandidates(value);
      return { ...packed, [field]: packed[field].slice(0, -3) + 'B==' };
    });
    await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  }
});
test('packed native rows preserve every double bit, including signed zero and subnormal values', async () => {
  let expected;
  const h = rawHarness(sample(), undefined, false, value => {
    expected = value;
    value.rows[0].splice(2, 5, Math.PI, -0, -Number.MIN_VALUE, Math.PI, Number.MIN_VALUE);
    return packedCandidates(value);
  });
  const actual = await h.measurePieceCandidates({ tag: 1 }, 'ab', 48);
  assert.deepEqual(copy(actual.boundaries), expected.boundaries);
  actual.rows.forEach((row, i) => row.forEach((number, j) => assert.ok(Object.is(number, expected.rows[i][j]))));
});
test('packed native transport reaches the same actual planner and inspected canvas as legacy rows', async () => {
  const old = await harness();
  const packed = await harness(sample(), undefined, false, packedCandidates);
  assert.deepEqual(copy(packed.card.state.measurement.plan), copy(old.card.state.measurement.plan));
  await finish(packed);
  assert.equal(packed.card.state.measurement.phase, 'native_checked');
  assert.equal(packed.card.state.measurement.canSave, false);
  assert.equal(packed.card.state.measurement.canExport, false);
});
test('Android packed transport preserves all 420-grapheme range values and the saved Piece plan', async () => {
  const fixture = require('./native/piece-rn-canvas-fixtures.cjs').find(value => value.name === 'essay_max420');
  const record = savedSample(fixture.props.display.preview);
  const h = rawHarness(record, undefined, true, undefined, NOW, true, 'android');
  const input = h.input(), sizeIndex = input.sizes.length - 1;
  const text = input.blocks[0], fontSize = input.sizes[sizeIndex], density = 2.625;
  const legacy = { ...candidateTable(text, fontSize), platform: 'android' };
  for (const row of legacy.rows) {
    const pixelAdvance = Math.fround((row[1] - row[0]) * 33.7 * density);
    // Android widens the result of float division for advance, but divides
    // each integer ink coordinate at double precision.
    row.splice(2, 5, Math.fround(pixelAdvance / density), -1 / density, -75 / density,
      (Math.ceil(pixelAdvance) - 1) / density, 20 / density);
  }
  assert.equal(legacy.boundaries.length, 421);
  assert.equal(legacy.rows.length, 88410);
  const packed = packedCandidates(legacy);
  assert.equal(Buffer.byteLength(packed.rows_f64le, 'base64'), 4950960);
  h.NativeModules.PieceTextMetrics.measureCandidates = async () => legacy;
  const before = await h.measurePieceCandidates({ tag: 1 }, text, fontSize);
  h.NativeModules.PieceTextMetrics.measureCandidates = async () => packed;
  const after = await h.measurePieceCandidates({ tag: 1 }, text, fontSize);
  assert.deepEqual(copy(after.boundaries), legacy.boundaries);
  assert.equal(after.rows.length, before.rows.length);
  for (let i = 0; i < after.rows.length; i++) {
    assert.ok(after.rows[i].every((number, j) => Object.is(number, before.rows[i][j])), `range ${i}`);
  }
  const beforePlan = h.planPieceMeasuredRows(input, sizeIndex, [before]);
  const afterPlan = h.planPieceMeasuredRows(input, sizeIndex, [after]);
  assert.ok(beforePlan);
  assert.deepEqual(copy(afterPlan), copy(beforePlan));
  assert.equal(afterPlan.groups[0].join(''), text);
  h.card.componentWillUnmount();
});
test('packed transport rejects malformed bytes and preserves full candidate validation', async () => {
  for (const mutate of [
    r => ({ ...r, rows_f64le: null }),
    r => ({ ...r, rows_f64le: r.rows_f64le.slice(4) }),
    r => ({ ...r, rows_f64le: '!' + r.rows_f64le.slice(1) }),
    r => ({ ...r, rows_f64le: 'é' + r.rows_f64le.slice(1) }),
    r => ({ ...r, rows_f64le: '=' + r.rows_f64le.slice(1) }),
    r => ({ ...r, rows: [] }),
    r => ({ ...r, boundaries: new Array(422).fill(0) }),
    r => {
      const bytes = Buffer.from(r.rows_f64le, 'base64'); bytes.writeDoubleLE(NaN, 16);
      return { ...r, rows_f64le: bytes.toString('base64') };
    },
    r => {
      const bytes = Buffer.from(r.rows_f64le, 'base64'); bytes.copy(bytes, 56, 0, 56);
      return { ...r, rows_f64le: bytes.toString('base64') };
    },
  ]) {
    const h = await harness(sample(), undefined, false, value => mutate(packedCandidates(value)));
    assert.equal(h.card.state.measurement.phase, 'unavailable');
    assert.equal(h.card.state.measurement.reason, 'native_candidates_unavailable');
    assert.equal(h.nativeCalls.length, 0);
  }
  const h = rawHarness(sample(), undefined, false, value => {
    const packed = packedCandidates(value);
    // One row is 56 bytes: one '=' is required; discarded bits must be zero.
    return { ...packed, rows_f64le: packed.rows_f64le.slice(0, -2) + 'B=' };
  });
  await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
});
async function prepare(h) {
  if (h.card.state.measurement.phase !== 'planning') return h;
  for (let i = 0; i < h.input().blocks.length; i++) {
    h.find(`piece-probe-block-${i}`).props.onLayout({ nativeEvent: { layout: { width: h.input().contentWidth, height: 100 } } });
  }
  await new Promise(resolve => setImmediate(resolve));
  return h;
}
async function harness(...args) { return prepare(rawHarness(...args)); }
function fitHarness({ inspect, candidates, onFit, packet: suppliedPacket, version = 'piece.rn_native_preview.prototype.v3' } = {}) {
  const packet = suppliedPacket ?? sample(); packet.renderer_version = version;
  const h = rawHarness(packet, inspect, false, candidates), notifications = [];
  const listener = (next, previous) => { notifications.push([next, previous]); onFit?.(next, previous); };
  const bind = token => {
    h.card.props = { ...h.card.props, display: { ...h.card.props.display, visualToken: token }, onSaveFitChange: listener };
    h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
  };
  const token = Object.freeze({}); bind(token);
  return { ...h, token, bind, notifications, fit: () => h.card.saveFit?.handle };
}

test('local save fit appears only after every final native inspection and has a read-only body-free interface', async () => {
  const pending = [];
  const h = fitHarness({ inspect: result => new Promise(resolve => pending.push({ result, resolve })) });
  assert.equal(h.fit(), undefined); await prepare(h);
  assert.equal(h.card.state.measurement.phase, 'measuring'); assert.equal(h.fit(), undefined);
  await finish(h); assert.equal(h.card.state.measurement.phase, 'geometry_checked');
  assert.equal(h.fit(), undefined); assert.equal(h.notifications.length, 0);
  for (let i = pending.length - 1; i > 0; i--) pending[i].resolve(pending[i].result);
  await new Promise(resolve => setImmediate(resolve)); assert.equal(h.fit(), undefined);
  pending[0].resolve(pending[0].result); await new Promise(resolve => setImmediate(resolve));
  const handle = h.fit(), preview = h.card.props.display.preview;
  assert.ok(Object.isFrozen(handle)); assert.deepEqual(Object.keys(handle), ['isCurrent']);
  assert.equal(h.timers.size, 0); assert.equal(h.notifications.length, 1);
  const before = [h.nativeCalls.length, h.candidateCalls.length, h.card.updates, h.notifications.length];
  for (let i = 0; i < 3; i++) assert.equal(handle.isCurrent(copy(preview), h.token), true);
  assert.deepEqual([h.nativeCalls.length, h.candidateCalls.length, h.card.updates, h.notifications.length], before);
  assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
});
test('local save fit never revives across token A to B to A and remounts the logical canvas', async () => {
  const h = fitHarness(); await finish(h);
  const old = h.fit(), key = h.card.state.measurement.key, canvasKey = h.find('piece-logical-canvas').props.key;
  h.bind(Object.freeze({}));
  assert.equal(h.card.state.measurement.key, key);
  assert.notEqual(h.find('piece-logical-canvas').props.key, canvasKey);
  const batch = h.card.candidates, deadline = h.card.deadline;
  h.bind(h.token);
  assert.notEqual(h.card.candidates, batch); assert.notEqual(h.card.deadline, deadline);
  assert.equal(old.isCurrent(h.card.props.display.preview, h.token), false);
  await finish(h);
  assert.equal(h.card.state.measurement.phase, 'native_checked'); assert.notEqual(h.fit(), old);
  assert.equal(h.fit().isCurrent(h.card.props.display.preview, h.token), true);
  assert.equal(old.isCurrent(h.card.props.display.preview, h.token), false);
});
test('token replacement during planning remounts probes and ignores the previous native promises', async () => {
  const pending = [];
  const h = fitHarness({ candidates: result => new Promise(resolve => pending.push({ result, resolve })) });
  await prepare(h); const oldPending = pending.slice(), oldCanvas = h.find('piece-logical-canvas').props.key;
  const nextToken = Object.freeze({}); h.bind(nextToken);
  assert.notEqual(h.find('piece-logical-canvas').props.key, oldCanvas, 'unchanged geometry must still emit fresh native layouts');
  const replacement = h.card.state.measurement;
  for (const item of oldPending) item.resolve(item.result);
  await new Promise(resolve => setImmediate(resolve)); assert.equal(h.card.state.measurement, replacement);
  await prepare(h); assert.ok(pending.length > oldPending.length);
  for (const item of pending.slice(oldPending.length)) item.resolve(item.result);
  await new Promise(resolve => setImmediate(resolve)); await finish(h);
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.equal(h.fit().isCurrent(h.card.props.display.preview, nextToken), true);
});
test('a diagnostic renderer version can be drawn without receiving prototype save-fit evidence', async () => {
  const h = fitHarness({ version: 'rn_renderer.v1' }); await finish(h);
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.equal(h.fit(), undefined); assert.equal(h.notifications.length, 0);
});
for (const change of ['expiry', 'body', 'generation', 'plan', 'inspection', 'rowNode', 'canvasNode', 'listener', 'unmount']) {
  test(`local save fit rejects changed ${change} without additional native work`, async () => {
    const h = fitHarness(); await finish(h);
    const handle = h.fit(), preview = copy(h.card.props.display.preview), before = h.nativeCalls.length;
    assert.equal(handle.isCurrent(preview, h.token), true);
    if (change === 'expiry') h.now(NOW + 1123);
    if (change === 'body') preview.piece_text += '変更';
    if (change === 'generation') h.card.state.measurement.generation = Object.freeze({});
    if (change === 'plan') h.card.state.measurement.plan = { ...h.card.state.measurement.plan };
    if (change === 'inspection') h.card.state.measurement.inspection = [...h.card.state.measurement.inspection];
    if (change === 'rowNode') h.card.textNodes.set(0, { ...h.card.textNodes.get(0), value: {} });
    if (change === 'canvasNode') h.card.canvasNode = {};
    if (change === 'listener') h.card.props = { ...h.card.props, onSaveFitChange() {} };
    if (change === 'unmount') h.card.componentWillUnmount();
    assert.equal(handle.isCurrent(preview, h.token), false); assert.equal(h.nativeCalls.length, before);
    if (change === 'unmount') assert.deepEqual(h.notifications.at(-1), [null, handle]);
  });
}
test('fit revocation cannot publish to a listener superseded by a reentrant parent callback', async () => {
  let h; const callsB = [], callsC = [], listenerC = (...args) => callsC.push(args);
  h = fitHarness({ onFit: (next, previous) => {
    if (next === null && previous) h.card.props = { ...h.card.props, onSaveFitChange: listenerC };
  } });
  await finish(h); const old = h.fit();
  h.card.props = { ...h.card.props, onSaveFitChange: (...args) => callsB.push(args) };
  assert.equal(old.isCurrent(h.card.props.display.preview, h.token), false);
  h.card.componentDidUpdate(); assert.equal(callsB.length, 0); assert.equal(h.fit(), undefined);
  h.card.componentDidUpdate(); assert.equal(callsC.length, 1); assert.notEqual(h.fit(), old);
  assert.equal(h.fit().isCurrent(h.card.props.display.preview, h.token), true);
});
test('remeasured mounted rows revoke the previous fit and publish a new handle only after reinspection', async () => {
  const h = fitHarness(); await finish(h); const old = h.fit();
  sendBlock(h, 0, { lines: [{ text: h.drawing().blocks[0], x: 0, y: 0, width: 200, height: 75 }] });
  assert.equal(old.isCurrent(h.card.props.display.preview, h.token), false);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.phase, 'native_checked'); assert.notEqual(h.fit(), old);
  assert.equal(h.fit().isCurrent(h.card.props.display.preview, h.token), true);
  assert.equal(old.isCurrent(h.card.props.display.preview, h.token), false);
});
test('failed final native inspection cannot publish fit after other late successes', async () => {
  const pending = [];
  const h = fitHarness({ inspect: result => new Promise((resolve, reject) => pending.push({ result, resolve, reject })) });
  await finish(h); pending[0].reject(Error('PRIVATE'));
  await new Promise(resolve => setImmediate(resolve));
  for (const item of pending.slice(1)) item.resolve(item.result);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.phase, 'unavailable');
  assert.equal(h.fit(), undefined); assert.equal(h.notifications.length, 0);
});
function primeNextFont(h) {
  const size = h.card.state.measurement.sizeIndex + 1;
  for (let i = 0; i < h.input().blocks.length; i++) {
    h.find(`piece-prefetch-${size}-block-${i}`).props.onLayout();
  }
}

test('next-font work overlaps pending current work but selection and paragraph order stay unchanged', async () => {
  const pending = [];
  const h = rawHarness(sample(), undefined, false, r => new Promise(resolve => pending.push({ r, resolve })));
  primeNextFont(h);
  assert.equal(h.candidateCalls.length, 0, 'next layout alone must not overtake current font');
  await prepare(h);
  assert.deepEqual(h.candidateCalls.map(c => c.fontSize), [48, 48, 44, 44]);
  assert.deepEqual(h.candidateCalls.map(c => c.text), [...h.input().blocks, ...h.input().blocks]);
  const deadline = h.card.deadline;
  for (const p of pending.filter(p => p.r.font_size === 44)) p.resolve(p.r);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.phase, 'planning');
  assert.equal(h.card.state.measurement.sizeIndex, 0, 'early next result cannot skip current B9');
  for (const p of pending.filter(p => p.r.font_size === 48)) {
    p.resolve({ ...p.r, rows: p.r.rows.map(row => [row[0], row[1], 9999, 0, -30, 9999, 10]) });
  }
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.sizeIndex, 1);
  await finish(h);
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.equal(h.candidateCalls.length, 4, 'adoption must reuse the exact next-font measurements');
  assert.deepEqual(copy(h.card.state.measurement.plan.groups.map(g => g.join(''))), copy(h.input().blocks));
  assert.equal(deadline.expiresAt, NOW + 8000);
  assert.equal(h.card.state.measurement.canSave, false);
});

test('speculative rejection is harmless for a fitting current font and fails closed on adoption', async () => {
  for (const currentFits of [true, false]) {
    const pending = [];
    const h = rawHarness(sample(), undefined, false, r => r.font_size === 44
      ? Promise.reject(new Error('unavailable')) : new Promise(resolve => pending.push({ r, resolve })));
    await prepare(h); primeNextFont(h);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(h.card.state.measurement.phase, 'planning');
    for (const p of pending) p.resolve(currentFits ? p.r
      : { ...p.r, rows: p.r.rows.map(row => [row[0], row[1], 9999, 0, -30, 9999, 10]) });
    await new Promise(resolve => setImmediate(resolve));
    await finish(h);
    assert.equal(h.card.state.measurement.phase, currentFits ? 'native_checked' : 'unavailable');
    if (!currentFits) assert.equal(h.card.state.measurement.reason, 'native_candidates_unavailable');
  }
});

test('prefetch results cannot cross unmount, timeout, expiry or an A-B-A input generation', async () => {
  for (const action of ['unmount', 'timeout', 'expired', 'replace']) {
    const pending = [];
    const h = rawHarness(sample(), undefined, false, r => new Promise(resolve => pending.push({ r, resolve })));
    await prepare(h); primeNextFont(h);
    const oldProbe = h.find('piece-prefetch-1-block-0'), oldBatch = h.card.candidates;
    if (action === 'unmount') h.card.componentWillUnmount();
    if (action === 'timeout') [...h.timers.values()][0]();
    if (action === 'expired') h.now(NOW + 8001);
    if (action === 'replace') { const next = sample(); next.preview_revision++; h.replace(next); h.replace(sample()); }
    const state = h.card.state.measurement;
    for (const p of pending) p.resolve(p.r);
    oldProbe.props.onLayout();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(h.card.state.measurement, state);
    assert.equal(h.candidateCalls.length, 4);
    if (action === 'replace') assert.notEqual(h.card.candidates, oldBatch);
  }
});

test('fixed export canvas mounts its next-font probes before any resize event', async () => {
  const pending = [];
  const h = rawHarness(savedSample(), undefined, true, r => new Promise(resolve => pending.push({ r, resolve })), NOW, true);
  primeNextFont(h); await prepare(h);
  assert.deepEqual(h.candidateCalls.map(c => c.fontSize), [48, 48, 44, 44]);
  h.card.componentWillUnmount();
  for (const p of pending) p.resolve(p.r);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.getCaptureTarget(), null);
});

async function finish(h, height) {
  await prepare(h);
  if (h.card.state.measurement.phase === 'unavailable') return;
  const input = h.drawing();
  for (let index = 0; index < input.blocks.length; index++) sendBlock(h, index, { height });
  if (input.brandingMode !== 'off') sendBlock(h, input.blocks.length, { height: 40 });
  await new Promise(resolve => setImmediate(resolve));
}

test('B9 selects measured exact rows before the mounted row inspection can expose an image', async () => {
  const p = sample();
  const h = await harness(p, undefined, false, (r, call) => candidateTable(p.content_payload.body_blocks[call - 1], r.font_size, 80));
  assert.equal(h.card.state.measurement.phase, 'measuring');
  assert.ok(h.drawing().blocks.length > p.content_payload.body_blocks.length);
  assert.deepEqual(copy(h.card.state.measurement.plan.groups.map(g => g.join(''))), p.content_payload.body_blocks);
  assert.equal(h.find('piece-logical-canvas').props.style.opacity, 0);
  await finish(h);
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.equal(h.find('piece-logical-canvas').props.style.opacity, 1);
  assert.deepEqual(copy(h.card.props.display.preview), p);
  assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
});
test('candidate measurement waits for all original paragraphs and refuses malformed or missing metrics', async () => {
  const pending = rawHarness();
  pending.find('piece-probe-block-0').props.onLayout({nativeEvent:{layout:{width:888,height:100}}});
  assert.equal(pending.candidateCalls.length, 0);
  for (const mutate of [r => ({...r,version:'other'}), r => ({...r,platform:'android'}), r => ({...r,glyph_check:'unknown'}),
    r => ({...r,font_size:1}), r => ({...r,utf16_length:1}), r => ({...r,rows:r.rows.slice(1)}),
    r => ({...r,body:'PRIVATE'}), () => {throw Error('PRIVATE');}]) {
    const h = await harness(sample(), undefined, false, mutate);
    assert.equal(h.card.state.measurement.phase,'unavailable'); assert.equal(h.card.state.measurement.reason,'native_candidates_unavailable');
    assert.equal(h.nativeCalls.length,0); assert.equal(JSON.stringify(h.card.state).includes('PRIVATE'),false);
  }
  const absent = rawHarness(); delete absent.NativeModules.PieceTextMetrics.measureCandidates; await prepare(absent);
  assert.equal(absent.card.state.measurement.reason,'native_candidates_unavailable');
});
test('late candidate measurements cannot revive timeout, unmount or a replacement artifact', async () => {
  for (const action of ['timeout','unmount','replace','expired']) {
    let release;
    const h = rawHarness(sample(), undefined, false, r => new Promise(resolve => {release=()=>resolve(r);}));
    await prepare(h);
    const old = h.find('piece-probe-block-0');
    if(action==='timeout') [...h.timers.values()][0]();
    if(action==='unmount') h.card.componentWillUnmount();
    if(action==='replace'){const p=sample();p.preview_revision++;h.replace(p);}
    if(action==='expired')h.now(NOW+9000);
    const state=h.card.state.measurement;
    release();await new Promise(resolve=>setImmediate(resolve));
    old.props.onLayout({nativeEvent:{layout:{width:888,height:100}}});
    assert.equal(h.card.state.measurement,state);assert.notEqual(state.phase,'native_checked');
  }
});
test('unfittable measured candidates use only catalog sizes and never renew the original deadline', async () => {
  const h = rawHarness(sample(), undefined, false, r => ({...r,rows:r.rows.map(row=>[row[0],row[1],9999,0,-30,9999,10])}));
  const deadline=h.card.deadline;
  for (const size of [48,44,40,36]) {
    assert.equal(h.find('piece-probe-block-0').props.style.fontSize,size); await prepare(h);
    if(h.card.state.measurement.phase!=='unavailable')assert.equal(h.card.deadline,deadline);
  }
  assert.equal(h.card.state.measurement.reason,'font_floor_overflow');assert.equal(h.nativeCalls.length,0);assert.equal(h.timers.size,0);
});
test('a selected row that native wraps again is unavailable without splitting or changing the source', async () => {
  const h=await harness(), body=h.drawing().blocks[0], end=body.indexOf('、');
  sendBlock(h,0,{lines:[{text:body.slice(0,end),x:0,y:0,width:200,height:30},{text:body.slice(end),x:0,y:30,width:200,height:30}]});
  assert.equal(h.card.state.measurement.reason,'native_rewrap');assert.equal(h.find('piece-logical-canvas'),undefined);
  assert.equal(h.card.state.measurement.sizeIndex,0);
});

test('immutable v1 geometry, colors and discrete type scales cover all formats/ratios', async () => {
  const scales = { short_essay: [[48,44,40,36],[52,48,44,40]], quote: [[72,64,56],[80,72,64]], declaration: [[64,56,48],[72,64,56]] };
  for (const format of Object.keys(scales)) for (const [ri, ratio] of ['4:5', '9:16'].entries()) {
    const h = await harness(sample(format, ratio, ri ? 'quiet_night' : 'soft_paper')), input = h.input();
    assert.deepEqual(copy(input.sizes), scales[format][ri]);
    assert.deepEqual([input.width,input.height,input.margin,input.brandingZone,input.contentWidth,input.contentHeight],
      ri ? [1080,1920,108,84,864,1620] : [1080,1350,96,72,888,1086]);
    assert.equal(input.alignment, format === 'quote' ? 'center' : 'left');
    assert.equal(input.colors.canvas, ri ? '#0B1120' : '#F6F1E8');
    assert.ok(Object.isFrozen(input.blocks)); assert.ok(Object.isFrozen(input.colors));
    assert.equal(input.quota, undefined); assert.equal(input.renderer_version, undefined);
  }
});
test('actual modal integration only accepts save fit for the checked display and retains selectable canonical text', async () => {
  const source = fs.readFileSync(path.join(ROOT, 'components/piece/PiecePreviewModal.js'), 'utf8');
  assert.match(source, /element\(PieceVisualCard, \{ display: picture, onSaveFitChange: picture === baseDisplay \? onSaveFitChange : null,/);
  assert.match(source, /testID: 'piece-canonical-text', selectable: true/);
});
test('same native Text instances stay hidden until every paragraph and branding supplies both events', async () => {
  const h = await harness(), canvas = () => h.find('piece-logical-canvas');
  assert.equal(canvas().props.style.opacity, 0);
  sendBlock(h, 0); sendBlock(h, 1);
  assert.equal(h.card.state.measurement.phase, 'measuring'); assert.equal(canvas().props.style.opacity, 0);
  const brand = h.find('piece-visual-block-2');
  brand.props.onLayout({ nativeEvent: { layout: { width: 888, height: 40 } } });
  assert.equal(canvas().props.style.opacity, 0);
  brand.props.onTextLayout({ nativeEvent: { lines: [{ text: 'Cocolon', x: 0, y: 0, width: 100, height: 40 }] } });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(canvas().props.style.opacity, 1);
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
  assert.equal(h.card.state.measurement.missing_glyph, undefined); assert.equal(h.card.state.measurement.layout_state, undefined);
});
test('canvas is measured at 1080 logical width; resize changes only the uniform transform', async () => {
  const h = await harness(); await finish(h); const before = h.card.state.measurement;
  h.resize(216);
  const canvas = h.find('piece-logical-canvas').props.style, text = h.find('piece-visual-block-0').props;
  assert.equal(canvas.width, 1080); assert.equal(canvas.height, 1350); assert.equal(canvas.transform[0].scale, 0.2);
  assert.equal(canvas.left + canvas.width * (1 - 0.2) / 2, 0);
  assert.equal(canvas.top + canvas.height * (1 - 0.2) / 2, 0);
  assert.equal(text.style.width, 888); assert.equal(text.style.fontSize, 48); assert.equal(text.style.lineHeight, 75);
  assert.equal(h.drawing().rowGaps[0], 48.75); assert.equal(text.allowFontScaling, false);
  assert.equal(text.adjustsFontSizeToFit, false); assert.equal(text.numberOfLines, undefined);
  assert.equal(text.ellipsizeMode, undefined); assert.equal(text.style.overflow, undefined);
  assert.equal(h.card.state.measurement, before);
});
test('vertical overflow tries only descending catalog sizes and floor failure removes the canvas', async () => {
  const h = await harness();
  for (const expected of [48,44,40,36]) {
    await prepare(h);
    assert.equal(h.find('piece-visual-block-0').props.style.fontSize, expected); await finish(h, 900);
  }
  assert.equal(h.card.state.measurement.phase, 'unavailable'); assert.equal(h.card.state.measurement.reason, 'font_floor_overflow');
  assert.equal(h.find('piece-logical-canvas'), undefined);
  assert.equal(h.card.state.measurement.canSave, false);
});
test('successful smaller candidate retains full body and font floor; old-size events cannot revive larger candidate', async () => {
  const h = await harness(), old = h.find('piece-visual-block-0'); await finish(h, 900);
  assert.equal(h.card.state.measurement.sizeIndex, 1);
  old.props.onLayout({ nativeEvent: { layout: { width: 888, height: 1 } } });
  assert.deepEqual(copy(h.card.state.measurement.blocks), {});
  await finish(h); assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.equal(h.find('piece-visual-block-0').children.join(''), h.input().blocks[0]);
  assert.equal(h.find('piece-visual-block-0').props.style.fontSize, 44);
});
test('line text loss, trimming, insertion and invalid numbers never expose a geometry-checked canvas', async () => {
  for (const mutate of [line => { line.text = line.text.trim(); }, line => { line.text += 'x'; },
    line => { line.width = NaN; }, line => { line.height = Infinity; }, line => { line.text = ''; }]) {
    const h = await harness(), line = { text: h.input().blocks[0], x: 0, y: 0, width: 100, height: 100 }; mutate(line);
    sendBlock(h, 0, { lines: [line] });
    assert.equal(h.card.state.measurement.phase, 'unavailable'); assert.equal(h.find('piece-logical-canvas'), undefined);
  }
});
test('horizontal, negative, overlapping and out-of-box line metrics cannot pass', async () => {
  for (const lines of [body => [{ text: body, x: 0, y: 0, width: 889, height: 100 }],
    body => [{ text: body, x: -1, y: 0, width: 100, height: 100 }],
    body => [{ text: body, x: 0, y: 20, width: 100, height: 100 }],
    body => [{ text: body.slice(0, 2), x: 0, y: 0, width: 100, height: 60 },
      { text: body.slice(2), x: 0, y: 50, width: 100, height: 50 }]]) {
    const h = await harness(); sendBlock(h, 0, { lines: lines(h.input().blocks[0]) });
    if(h.card.state.measurement.phase === 'unavailable'){assert.equal(h.card.state.measurement.reason,'native_rewrap');continue;}
    sendBlock(h, 1); sendBlock(h, 2, { height: 40 });
    assert.equal(h.card.state.measurement.sizeIndex, 1); assert.equal(h.card.state.measurement.phase, 'planning');
    assert.equal(h.find('piece-logical-canvas').props.style.opacity, 0);
  }
});
test('branding off keeps the same reserved content zone and paragraph positions', async () => {
  const on = await harness(sample()), off = await harness(sample('short_essay','4:5','soft_paper','off'));
  await finish(on); await finish(off);
  assert.equal(off.find('piece-visual-block-2'), undefined);
  assert.equal(off.input().contentHeight, on.input().contentHeight);
  assert.equal(off.card.state.measurement.compositionHeight, on.card.state.measurement.compositionHeight);
  assert.equal(off.find('piece-visual-block-0').props.style.fontSize, on.find('piece-visual-block-0').props.style.fontSize);
});
test('duplicates are inert; changed native metrics revoke a previously checked image immediately', async () => {
  const h = await harness(); await finish(h); const updates = h.card.updates;
  sendBlock(h, 0); assert.equal(h.card.updates, updates);
  sendBlock(h, 0, { height: 1800 });
  assert.equal(h.card.state.measurement.sizeIndex, 1); assert.equal(h.find('piece-logical-canvas').props.style.opacity, 0);
  assert.equal(h.card.state.measurement.rowOffsets, undefined);
});
test('reinspection hides a checked quote without moving its current row placement', async () => {
  const h = await harness(sample('quote', '9:16')); await finish(h);
  const before = h.card.state.measurement, calls = h.nativeCalls.length;
  const placement = () => {
    const row = h.find('piece-visual-block-0').props.style;
    const composition = h.find('piece-logical-canvas').children[1].props.style;
    return { left: row.left, top: row.top, compositionTop: composition.top };
  };
  const positioned = placement(); assert.ok(positioned.left > 0);
  const { end, ...line } = before.blocks[0].lines[0];
  const lines = [{ ...line, text: h.drawing().blocks[0], width: line.width - 0.00001 }];
  h.find('piece-visual-block-0').props.onTextLayout({ nativeEvent: { lines } });
  assert.equal(h.card.state.measurement.phase, 'geometry_checked');
  assert.equal(h.card.state.measurement.inspection, null);
  assert.equal(h.find('piece-logical-canvas').props.style.opacity, 0);
  assert.deepEqual(placement(), positioned);
  await new Promise(resolve => setImmediate(resolve));
  const checked = h.card.state.measurement;
  assert.equal(checked.phase, 'native_checked'); assert.ok(h.nativeCalls.length > calls);
  assert.notEqual(checked.inspection, before.inspection);
  assert.deepEqual(placement(), positioned);
  h.find('piece-visual-block-0').props.onTextLayout({ nativeEvent: { lines } });
  assert.equal(h.card.state.measurement, checked);
  assert.equal(checked.canSave, false); assert.equal(checked.canExport, false);
});
test('revision, recipe, renderer and preview identity changes reset measurement and reject late events', async () => {
  for (const mutate of [p => { p.preview_revision++; }, p => { p.row_version++; },
    p => { p.preview_id = '30000000-0000-4000-8000-000000000099'; }, p => { p.renderer_version = 'different-profile'; },
    p => { p.visual_recipe.theme.theme_id = 'quiet_night'; p.visual_recipe_hash = hash(JSON.stringify(canonical(p.visual_recipe))); }]) {
    const h = await harness(), old = h.find('piece-visual-block-0'); await finish(h);
    const p = sample(); mutate(p); h.card.props = { display: display(p) };
    assert.equal(h.render(), null, 'old geometry is hidden before lifecycle reconciliation');
    h.replace(p); old.props.onLayout({ nativeEvent: { layout: { width: 888, height: 100 } } });
    assert.deepEqual(copy(h.card.state.measurement.blocks), {});
    assert.equal(h.card.state.measurement.phase, 'planning');
    assert.equal(h.card.state.measurement.rowOffsets, undefined);
  }
});
test('expiry, hidden display and hash mismatch hide canvas before late measurement can be accepted', async () => {
  for (const mutate of [h => h.now(NOW + 1123), h => { h.card.props = { display: { phase: 'hidden' } }; },
    h => { const p = sample(); p.piece_text_hash = '0'.repeat(64); h.card.props = { display: display(p) }; }]) {
    const h = await harness(), old = h.find('piece-visual-block-0'); await finish(h); const before = h.card.state.measurement;
    mutate(h); assert.equal(h.render(), null);
    old.props.onLayout({ nativeEvent: { layout: { width: 888, height: 100 } } });
    assert.equal(h.card.state.measurement, before);
  }
});
test('unmounted canvas rejects late events and has no network/storage/capture side effect', async () => {
  const h = await harness(), old = h.find('piece-visual-block-0'), before = h.card.updates;
  h.card.componentWillUnmount(); old.props.onLayout({ nativeEvent: { layout: { width: 888, height: 100 } } });
  assert.equal(h.card.updates, before);
  assert.equal(h.timers.size, 0);
  for (const file of ['features/piece/pieceLayout.js','components/piece/PieceVisualCard.js']) {
    assert.doesNotMatch(fs.readFileSync(path.join(ROOT, file), 'utf8'), /console\.|apiFetch\(|AsyncStorage|captureRef\(|Share\.share/);
  }
});
test('missing native callbacks time out locally, late events cannot revive them, and completed measurements clear the timer', async () => {
  const h = await harness(), old = h.find('piece-visual-block-0');
  assert.equal(h.timers.size, 1); const callback = [...h.timers.values()][0]; h.timers.clear(); callback();
  assert.equal(h.card.state.measurement.reason, 'measurement_timeout'); assert.equal(h.find('piece-logical-canvas'), undefined);
  old.props.onTextLayout({ nativeEvent: { lines: [{ text: h.input().blocks[0], x: 0, y: 0, width: 100, height: 100 }] } });
  assert.equal(h.card.state.measurement.phase, 'unavailable'); assert.equal(h.timers.size, 0);
  const complete = await harness(); await finish(complete); assert.equal(complete.timers.size, 0);
});
test('a queued timeout from an old candidate cannot discard the replacement', async () => {
  const h = await harness(), callback = [...h.timers.values()][0], next = sample(); next.preview_revision++;
  h.replace(next); const deadline = h.card.deadline; callback();
  assert.equal(h.card.deadline, deadline); assert.equal(h.timers.size, 1);
  await finish(h); callback();
  assert.equal(h.card.state.measurement.phase, 'native_checked'); assert.equal(h.timers.size, 0);
});
test('returning to the same artifact still rejects measurements from its previous mounted generation', async () => {
  const h = await harness(), old = h.find('piece-visual-block-0'), next = sample(); next.preview_revision++;
  h.replace(next); h.replace(sample());
  old.props.onLayout({ nativeEvent: { layout: { width: 888, height: 100 } } });
  assert.deepEqual(copy(h.card.state.measurement.blocks), {});
  await finish(h); assert.equal(h.card.state.measurement.phase, 'native_checked');
});
test('controlled rows preserve whitespace, punctuation, mixed scripts and emoji without normalization', async () => {
  const p = sample(), first = '  私は、静かな時間を大切にします。 Café e\u0301 / 👩‍👩‍👧‍👦  ';
  p.content_payload.body_blocks = [first, '他の人の話にも、耳を傾けたいと思います。'];
  p.piece_text = p.content_payload.body_blocks.join('\n\n');p.piece_text_hash=hash(p.piece_text);
  p.content_payload_hash=hash(JSON.stringify(canonical(p.content_payload)));
  const h=await harness(p,undefined,false,(r,call)=>candidateTable(p.content_payload.body_blocks[call-1],r.font_size,75));
  await finish(h);assert.equal(h.card.state.measurement.phase,'native_checked');
  assert.deepEqual(copy(h.card.state.measurement.plan.groups.map(g=>g.join(''))),p.content_payload.body_blocks);
  assert.ok(h.drawing().blocks.some(row=>row.includes('👩‍👩‍👧‍👦')));
});
test('Free and Premium branding use the fixed theme token with legible subtle contrast', async () => {
  const expected = {
    soft_paper: { canvas:'#F6F1E8',surface:'#FFFDF8',text:'#111827',secondary:'#4B5563',accent:'#800020',border:'#D7D2C9',branding:'#800020',vector_end:'#FFFFFF' },
    quiet_night: { canvas:'#0B1120',surface:'#111827',text:'#F9FAFB',secondary:'#CBD5E1',accent:'#D4AF37',border:'#334155',branding:'#D4AF37',vector_end:'#1E293B' },
  };
  const rgb = hex => [1,3,5].map(start => parseInt(hex.slice(start,start + 2),16) / 255);
  const luminance = channels => channels.map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    .reduce((total,c,index) => total + c * [0.2126,0.7152,0.0722][index],0);
  for (const theme of ['soft_paper','quiet_night']) {
    const h = await harness(sample('short_essay','4:5',theme)), input = h.input();
    assert.deepEqual(copy(input.colors), expected[theme]); await finish(h);
    const style = h.find('piece-visual-block-2').props.style;
    assert.equal(style.color, expected[theme].branding); assert.equal(style.opacity,0.8);
    const background = rgb(input.colors.surface), foreground = rgb(style.color).map((c,i) => c * 0.8 + background[i] * 0.2);
    const values = [luminance(background),luminance(foreground)].sort((a,b) => a-b);
    assert.ok((values[1] + 0.05) / (values[0] + 0.05) >= 3);
  }
  const free = sample(); free.visual_recipe.branding.branding_mode = 'required_small';
  free.visual_recipe_hash = hash(JSON.stringify(canonical(free.visual_recipe)));
  free.quota = { ...free.quota, subscription_tier: 'free', save_limit: 5, remaining_count: 3 };
  free.plan_capabilities = { format_selection:'fixed',theme_ids:['soft_paper'],aspect_ratios:['4:5'],branding_modes:['required_small'] };
  const h = await harness(free); await finish(h);
  assert.equal(h.card.state.measurement.phase,'native_checked');
  assert.equal(h.find('piece-visual-block-2').props.style.color,'#800020');
  assert.equal(h.find('piece-visual-block-2').props.style.opacity,1);
});

test('line geometry alone stays hidden until the actual native inspection finishes', async () => {
  let release;
  const h = await harness(sample(), (result, call) => call === 1 ? new Promise(resolve => { release = () => resolve(result); }) : result);
  await finish(h);
  assert.equal(h.card.state.measurement.phase, 'geometry_checked');
  assert.equal(h.find('piece-logical-canvas').props.style.opacity, 0); assert.equal(h.timers.size, 1);
  release(); await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.phase, 'native_checked'); assert.equal(h.nativeCalls.length, 3);
  assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
});
test('all mounted rows are inspected without waiting for earlier bridge results, retaining row order', async () => {
  const pending = [];
  const h = await harness(sample(), (result, call) => new Promise(resolve => {
    pending.push({ result: { ...result, ink: [0, call, result.width - call, result.height] }, resolve });
  }));
  await finish(h);
  assert.equal(pending.length, h.drawing().blocks.length + 1, 'all body rows and branding must be dispatched before any result');
  assert.equal(h.card.state.measurement.phase, 'geometry_checked');
  assert.equal(h.find('piece-logical-canvas').props.style.opacity, 0);
  for (let i = pending.length - 1; i > 0; i--) pending[i].resolve(pending[i].result);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.phase, 'geometry_checked');
  pending[0].resolve(pending[0].result);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.deepEqual(copy(h.card.state.measurement.inspection.map(value => value.ink)), pending.map(value => value.result.ink));
  assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
});
test('a later row failure rejects the whole image even while an earlier inspection is pending', async () => {
  const pending = [];
  const h = await harness(sample(), result => new Promise((resolve, reject) => pending.push({ result, resolve, reject })));
  await finish(h);
  assert.equal(pending.length, h.drawing().blocks.length + 1);
  pending[pending.length - 1].reject(new Error('PRIVATE NATIVE BODY'));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.phase, 'unavailable');
  assert.equal(h.card.state.measurement.reason, 'native_measurement_unavailable');
  const stopped = h.card.state.measurement;
  for (const item of pending) item.resolve(item.result);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement, stopped);
  assert.equal(h.find('piece-logical-canvas'), undefined);
  assert.equal(JSON.stringify(h.card.state).includes('PRIVATE'), false);
});
test('unsupported native module, failed glyph checks and malformed responses remove the image without exposing native error text', async () => {
  for (const native of [() => { throw new Error('PRIVATE NATIVE BODY'); }, r => ({ ...r, glyph_check: 'unknown' }),
    r => ({ ...r, version: 'other' }), r => ({ ...r, platform: 'android' }), r => ({ ...r, text: 'PRIVATE' }),
    r => ({ ...r, font_size: r.font_size + 2 }), r => ({ ...r, width: 1 }), r => ({ ...r, ink: [0,0,NaN,20] })]) {
    const h = await harness(sample(), native); await finish(h);
    assert.equal(h.card.state.measurement.phase, 'unavailable'); assert.equal(h.find('piece-logical-canvas'), undefined);
    assert.equal(JSON.stringify(h.card.state).includes('PRIVATE'), false);
  }
  const h = await harness(); h.NativeModules.PieceTextMetrics = null; await finish(h);
  assert.equal(h.card.state.measurement.reason, 'native_measurement_unavailable');
});
test('native ink outside the actual text view retries discrete sizes then fails at the floor', async () => {
  const h = await harness(sample(), r => ({ ...r, ink: [-1, 0, r.width, r.height] }));
  for (const size of [48,44,40,36]) {
    await prepare(h);
    assert.equal(h.find('piece-visual-block-0').props.style.fontSize, size); await finish(h);
  }
  assert.equal(h.card.state.measurement.reason, 'native_ink_overflow');
  assert.equal(h.find('piece-logical-canvas'), undefined);
});
test('native line ends must exactly match the measured body and platform grapheme boundaries', async () => {
  for (const mutate of [r => { r.line_ends = [1, r.utf16_length]; }, r => { r.boundaries = [0, 1]; },
    r => { r.boundaries = [0,0,r.utf16_length]; }, r => { r.utf16_length--; }]) {
    const h = await harness(sample(), r => { mutate(r); return r; }); await finish(h);
    assert.equal(h.card.state.measurement.phase,'unavailable');
  }
  const h = await harness(), text = 'A👩‍👩‍👧‍👦B', expected = { text, fontSize:48, box:{width:888,height:150}, lineEnds:[3,text.length], platform:'ios' };
  assert.throws(() => h.readPieceTextInspection({version:'piece.native_text.v1', platform:'ios',font_size:48,width:888,height:150,
    utf16_length:text.length,boundaries:[0,1,text.length-1,text.length],line_ends:expected.lineEnds,ink:[0,0,800,140],glyph_check:'no_missing_observed'},expected));
});
test('kinsoku classifies line-start punctuation and a line-end opening bracket for remeasurement', async () => {
  const h = await harness();
  for (const [text, end] of [['考えます。',4],['私は「考えます」',3]]) {
    const expected={text,fontSize:48,box:{width:888,height:150},lineEnds:[end,text.length],platform:'ios'};
    const inspected = h.readPieceTextInspection({version:'piece.native_text.v1',platform:'ios',font_size:48,width:888,height:150,
      utf16_length:text.length,boundaries:[...Array(text.length+1).keys()],line_ends:expected.lineEnds,ink:[0,0,800,140],glyph_check:'no_missing_observed'},expected);
    assert.equal(inspected.wrapViolation, true);
    assert.equal(inspected.overflow, false);
  }
});
test('late native promises cannot revive timeout, unmount, replacement, or a changed metric snapshot', async () => {
  for (const change of ['timeout','unmount','replacement','metrics']) {
    let release;
    const h=await harness(sample(),(r,call)=>call===1?new Promise(resolve=>{release=()=>resolve(r);}):r); await finish(h);
    if(change==='timeout'){const callback=[...h.timers.values()][0];h.timers.clear();callback();}
    if(change==='unmount')h.card.componentWillUnmount();
    if(change==='replacement'){const p=sample();p.preview_revision++;h.replace(p);}
    if(change==='metrics')sendBlock(h,0,{height:1800});
    const state=h.card.state.measurement;release();await new Promise(resolve=>setImmediate(resolve));
    assert.equal(h.card.state.measurement,state);assert.notEqual(state.phase,'native_checked');
  }
});

test('batched changed metrics cannot be overwritten by an earlier native result or rejection', async () => {
  for (const rejects of [false, true]) {
    let release;
    const h = await harness(sample(), (r, call) => call === 3 ? new Promise((resolve, reject) => {
      release = () => rejects ? reject(new Error('unavailable')) : resolve(r);
    }) : r);
    await finish(h);
    const queue = [], apply = h.card.setState.bind(h.card);
    h.card.setState = update => queue.push(update);
    sendBlock(h, 0, { height: 1800 });
    release(); await new Promise(resolve => setImmediate(resolve));
    assert.equal(queue.length, 3);
    h.card.setState = apply;
    for (const update of queue) apply(update);
    assert.equal(h.card.state.measurement.sizeIndex, 1);
    assert.equal(h.card.state.measurement.phase, 'planning');
    assert.equal(h.find('piece-logical-canvas').props.style.opacity, 0);
  }
});

test('a batched fired timeout cannot discard a new generation of the same artifact', async () => {
  const h = await harness(), queue = [], apply = h.card.setState.bind(h.card);
  h.card.setState = update => queue.push(update);
  [...h.timers.values()][0]();
  h.card.setState = apply;
  const next = sample(); next.preview_revision++;
  h.replace(next); h.replace(sample());
  const fresh = h.card.state.measurement;
  for (const update of queue) apply(update);
  assert.equal(h.card.state.measurement, fresh);
  await finish(h); assert.equal(h.card.state.measurement.phase, 'native_checked');
});

function savedSample(p = sample()) {
  const value = copy(p);
  for (const k of ['preview_id', 'preview_revision', 'expires_at', 'eligible_formats', 'quota', 'plan_capabilities']) delete value[k];
  const id = '30000000-0000-4000-8000-000000000003';
  return { ...value, piece_id: id, public_id: 'piece:' + id, row_version: 2,
    lifecycle_status: 'saved', saved_at: '2026-01-01T00:00:00Z',
    export_contract_version: 'piece.export_contract.v1', render_interface_version: 'piece.render_interface.v1',
    render_reproducibility_version: 'piece.render_reproducibility.v1',
    renderer_version: 'piece.rn_native_preview.prototype.v3' };
}
test('saved detail uses the same canvas with immutable recipe, all formats and no preview/tier admission', async () => {
  for (const format of ['short_essay', 'quote', 'declaration']) for (const ratio of ['4:5', '9:16']) {
    const p = sample(format, ratio, 'quiet_night', 'off');
    const preview = await harness(p), saved = await harness(savedSample(p), undefined, true, undefined, Date.parse('2031-01-01T00:00:00Z'));
    const withoutKey = input => { const out = copy(input); delete out.key; return out; };
    assert.deepEqual(withoutKey(saved.input()), withoutKey(preview.input()));
    assert.notEqual(saved.input().key, preview.input().key);
    assert.ok(!('quota' in saved.input()));
    await finish(saved);
    assert.equal(saved.card.state.measurement.phase, 'native_checked');
    assert.equal(saved.find('piece-logical-canvas').props.style.opacity, 1);
    assert.equal(saved.card.state.measurement.canSave, false);
    assert.equal(saved.card.state.measurement.canExport, false);
    assert.equal(saved.card.state.measurement.layout_state, undefined);
  }
});
test('saved rendering validates all hashes, lifecycle and pinned renderer without substituting preview data', async () => {
  const h = await harness();
  for (const mutate of [r => { r.piece_text_hash = 'a'.repeat(64); },
    r => { r.content_payload_hash = 'a'.repeat(64); }, r => { r.visual_recipe_hash = 'a'.repeat(64); },
    r => { r.lifecycle_status = 'deleted'; }, r => { r.renderer_version = 'piece.rn_renderer.v1'; },
    r => { r.renderer_version = 'piece.rn_native_preview.prototype.v1'; },
    r => { r.renderer_version = 'piece.rn_native_preview.prototype.v2'; },
    r => { r.renderer_version = 'unknown'; }, r => { r.quota = {}; }]) {
    const r = savedSample(); mutate(r);
    assert.equal(h.preparePieceNativeSavedDisplay(r), null);
  }
  assert.equal(h.preparePieceNativeCard({ savedRecord: savedSample(), display: display(sample()) }), null);
  assert.equal(h.preparePieceNativeCard({}), null);
});
test('legacy Android saved export waits for Android text inspection and revokes a replaced canvas', async () => {
  for (const encode of [undefined, packedCandidates]) for (const [ratio, height] of [['4:5', 1350], ['9:16', 1920]]) {
    const record = savedSample(sample('short_essay', ratio, 'quiet_night'));
    const h = rawHarness(record, undefined, true, encode, NOW, true, 'android');
    assert.equal(h.card.getCaptureTarget(), null);
    await prepare(h);
    assert.equal(h.card.getCaptureTarget(), null);
    await finish(h);
    const target = h.card.getCaptureTarget();
    assert.ok(target);
    assert.deepEqual([target.key, target.width, target.height], [h.input().key, 1080, height]);
    assert.equal(target.bitmapToken, undefined);
    assert.equal(target.isCurrent(), true);
    assert.ok(h.card.state.measurement.inspection.every(row => row.platform === 'android'));
    const inspectedText = h.find('piece-visual-block-0');
    inspectedText.props.ref({ tag: 901 });
    assert.equal(target.isCurrent(), false, 'a different mounted Text was never inspected');
    assert.equal(h.card.getCaptureTarget(), null);
    h.replace({ ...record, row_version: record.row_version + 1 });
    assert.equal(target.isCurrent(), false);
    assert.equal(h.card.getCaptureTarget(), null);
    h.card.componentWillUnmount();
  }
});
test('saved row-version/detail replacement cannot reuse pending native success or old measurement events', async () => {
  let release;
  const h = await harness(savedSample(), result => new Promise(resolve => { release = () => resolve(result); }), true);
  const originalKey = h.input().key;
  for (let i = 0; i <= h.input().blocks.length; i++) sendBlock(h, i);
  const stale = h.find('piece-visual-block-0');
  h.replace({ ...savedSample(), row_version: 3 });
  assert.notEqual(h.input().key, originalKey);
  stale.props.onLayout({ nativeEvent: { layout: { width: 888, height: 1 } } });
  release(); await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.phase, 'planning');
  assert.deepEqual(copy(h.card.state.measurement.blocks), {});
  assert.equal(h.find('piece-logical-canvas').props.style.opacity, 0);
  const id = '40000000-0000-4000-8000-000000000004';
  h.replace({ ...savedSample(), piece_id: id, public_id: 'piece:' + id });
  assert.notEqual(h.input().key, originalKey);
  h.card.componentWillUnmount();
  assert.equal(h.timers.size, 0); assert.equal(h.card.textNodes.size, 0);
});

test('actual row ink determines bearing and vertical placement inside the unchanged content zone', async () => {
  for (const format of ['short_essay','quote']) {
    const h = await harness(sample(format), (r, call) => call <= h.drawing().blocks.length ? {...r,ink:[5,12,500,52]} : r);
    const count=h.drawing().blocks.length;
    for(let i=0;i<count;i++)sendBlock(h,i,{lines:[{text:h.drawing().blocks[i],x:0,y:0,width:500,height:h.card.state.measurement.plan.lineHeight}]});
    sendBlock(h,count,{height:40});await new Promise(resolve=>setImmediate(resolve));
    assert.equal(h.card.state.measurement.phase,'native_checked');
    const row=h.find('piece-visual-block-0'), lineHeight=h.card.state.measurement.plan.lineHeight;
    const x=format==='quote'?(h.input().contentWidth-500)/2:0;
    assert.equal(row.props.style.left,x);assert.equal(row.props.style.top,(lineHeight-40)/2-12);
    assert.ok(x+5>=0);assert.ok(x+500<=h.input().contentWidth);
    assert.equal(h.card.state.measurement.compositionHeight,h.card.state.measurement.plan.totalHeight);
  }
});
test('a queued plan result cannot replace the new artifact or expose its previous rows', async () => {
  let release;
  const h=rawHarness(sample(),undefined,false,(r,call)=>call===2?new Promise(resolve=>{release=()=>resolve(r);}):r);
  await prepare(h);
  const queue=[],apply=h.card.setState.bind(h.card);h.card.setState=update=>queue.push(update);
  release();await new Promise(resolve=>setImmediate(resolve));assert.equal(queue.length,1);
  h.card.setState=apply;const next=sample();next.preview_revision++;h.replace(next);
  const fresh=h.card.state.measurement;for(const update of queue)apply(update);
  assert.equal(h.card.state.measurement,fresh);assert.equal(fresh.phase,'planning');assert.equal(fresh.plan,null);
  await finish(h);assert.equal(h.card.state.measurement.phase,'native_checked');
});
test('actual row ink overflow starts fresh candidate measurement at the next catalog size', async () => {
  const h=await harness(sample(),(r,call)=>call===1?{...r,ink:[0,0,r.width+20,r.height]}:r);
  const first=h.candidateCalls.length, deadline=h.card.deadline;
  await finish(h);assert.equal(h.card.state.measurement.phase,'planning');assert.equal(h.card.state.measurement.sizeIndex,1);
  assert.equal(h.card.deadline,deadline);
  await finish(h);assert.equal(h.card.state.measurement.phase,'native_checked');
  assert.equal(h.candidateCalls.length,first+h.input().blocks.length);
  assert.equal(h.candidateCalls.at(-1).fontSize,44);
});

test('translation cannot repair ink already outside the native Text view', async () => {
  const h=await harness(sample(),r=>({...r,ink:[-5,12,500,52]}));
  await finish(h);assert.equal(h.card.state.measurement.phase,'planning');assert.equal(h.card.state.measurement.sizeIndex,1);
  assert.equal(h.find('piece-logical-canvas').props.style.opacity,0);
});
test('saved final inspection cannot pass an elapsed deadline before the timer callback runs', async () => {
  let release;
  const h=await harness(savedSample(),(r,call)=>call===1?new Promise(resolve=>{release=()=>resolve(r);}):r,true);
  await finish(h);const before=h.card.state.measurement;assert.equal(before.phase,'geometry_checked');
  h.now(NOW+8001);release();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(h.card.state.measurement,before);assert.notEqual(h.card.state.measurement.phase,'native_checked');
  [...h.timers.values()][0]();assert.equal(h.card.state.measurement.reason,'measurement_timeout');
});


test('export canvas measures at fixed size and exposes only a current saved inner target', async () => {
  const h = await harness(savedSample(), undefined, true, undefined, NOW, true);
  assert.equal(h.card.getCaptureTarget(), null);
  await finish(h);
  const canvas = h.find('piece-logical-canvas');
  assert.equal(canvas.props.collapsable, false);
  assert.equal(canvas.props.style.transform[0].scale, 1);
  h.resize(180);
  assert.equal(h.card.state.width, 1080);
  const target = h.card.getCaptureTarget();
  assert.deepEqual([target.width, target.height], [1080,1350]);
  assert.equal(target.isCurrent(), true);
  h.replace({...savedSample(), row_version: 3});
  assert.equal(target.isCurrent(), false);
  assert.equal(h.card.getCaptureTarget(), null);
  await finish(h); h.render();
  const next = h.card.getCaptureTarget();
  h.card.componentWillUnmount();
  assert.equal(next.isCurrent(), false);
  assert.equal(h.card.getCaptureTarget(), null);
  const preview = await harness(); await finish(preview);
  assert.equal(preview.card.getCaptureTarget(), null);
});


// v5 keeps the old cases above unchanged. Synthetic bridge data only; the
// native/UIKit and actual React Native cases establish separate evidence.
const v5Profile = 'piece.rn_native_preview.prototype.v5';
const v5Options = () => ({ candidateProfile: v5Profile });
const v5Sample = () => ({ ...sample(), renderer_version: v5Profile });
function explorationCandidates(table) { return { ...indexedCandidates(table), version: 'piece.native_candidates.v5' }; }
function selectedBytes(values) {
  const bytes = Buffer.alloc(values.length * 8);
  values.forEach((value, index) => bytes.writeDoubleLE(value, index * 8));
  return bytes.toString('base64');
}
const selectedExpected = () => ({ text: 'ab', fontSize: 48, box: { width: 888, height: 75 }, lineEnds: [2], platform: 'ios' });
const selectedWire = () => ({ version: 'piece.native_selected_line.v1', platform: 'ios', font_size: 48,
  width: 888, height: 75, utf16_length: 2, boundaries: [0, 1, 2], line_ends: [2], ink: [0, 0, 20, 40],
  glyph_check: 'no_missing_observed', independent_metrics_f64le: selectedBytes([20, -0, -40, 20, 10]) });
const nextDouble = value => { const bytes = Buffer.alloc(8); bytes.writeDoubleLE(value);
  bytes.writeBigUInt64LE(bytes.readBigUInt64LE() + 1n); return bytes.readDoubleLE(); };

test('v5 full indexed transport preserves all ranges and all five double bits with an explicit version', async () => {
  const h = rawHarness(); let expected;
  h.NativeModules.PieceTextMetrics.measureExplorationCandidates = async (tag, text, font) => {
    expected = candidateTable(text, font);
    expected.rows.forEach(row => row.splice(2, 5, Math.PI * (row[1] - row[0]), -0, -Number.MIN_VALUE,
      Math.PI * (row[1] - row[0]), Number.MIN_VALUE));
    return explorationCandidates(expected);
  };
  for (const text of ['a', 'ab', 'abc', 'abcd', 'が👩‍👩‍👧‍👦']) {
    const actual = await h.measurePieceCandidates({ tag: 1 }, text, 48, v5Options());
    assert.equal(actual.version, 'piece.native_candidates.v5'); assert.equal(actual.contentWidth, undefined);
    assert.deepEqual(copy(actual.boundaries), expected.boundaries); assert.equal(actual.rows.length, expected.rows.length);
    actual.rows.forEach((row, i) => row.forEach((value, j) => assert.ok(Object.is(value, expected.rows[i][j]))));
  }
});

test('v5 requires exact iOS options and never uses the legacy independent methods', async () => {
  const h = rawHarness();
  for (const options of [{ ...v5Options(), contentWidth: 0 }, { ...v5Options(), contentWidth: '888' }, { ...v5Options(), extra: true }]) {
    await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48, options), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  }
  h.Platform.OS = 'android';
  await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48, v5Options()), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  h.Platform.OS = 'ios'; delete h.NativeModules.PieceTextMetrics.measureExplorationCandidates;
  await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48, v5Options()), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  assert.equal(h.candidateCalls.length, 0);
  for (const old of [candidateTable('a', 48), packedCandidates(candidateTable('a', 48)), indexedCandidates(candidateTable('a', 48)), widthCandidates(candidateTable('a', 48), 888)]) {
    h.NativeModules.PieceTextMetrics.measureExplorationCandidates = async () => old;
    await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48, v5Options()), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  }
  const wire = explorationCandidates(candidateTable('a', 48));
  h.NativeModules.PieceTextMetrics.measureCandidates = async () => wire;
  h.NativeModules.PieceTextMetrics.measureCandidatesForWidth = async () => wire;
  await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'a', 48, v4Options(888)), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
});

test('bounded exploration binds the same width, preserves advances, and reads old iOS bridges', async () => {
  const h = rawHarness(), metrics = candidateTable('abc', 48, 16), width = 32;
  const module = h.NativeModules.PieceTextMetrics, options = { ...v5Options(), contentWidth: width };
  module.measureExplorationCandidates = async () => explorationCandidates(metrics);
  const old = await h.measurePieceCandidates({ tag: 1 }, 'abc', 48, options);
  assert.equal(old.version, 'piece.native_candidates.v5');
  assert.deepEqual(copy(old.rows), metrics.rows);

  const wire = { ...widthCandidates(metrics, width), version: 'piece.native_candidates.v6' };
  module.measureExplorationCandidatesForWidth = async (tag, text, font, contentWidth) => {
    assert.deepEqual([tag, text, font, contentWidth], [1, 'abc', 48, width]);
    return wire;
  };
  const bounded = await h.measurePieceCandidates({ tag: 1 }, 'abc', 48, options);
  assert.equal(bounded.version, wire.version);
  assert.equal(bounded.contentWidth, width);
  assert.ok(bounded.rows.some(row => row[3] === 'width_overflow'));
  assert.deepEqual(copy(bounded.rows), metrics.rows.map(row => row[2] > width
    ? [row[0], row[1], row[2], 'width_overflow'] : row));

  for (const bad of [{ ...wire, content_width: width + 1 }, { ...wire, version: 'piece.native_candidates.v4' }]) {
    module.measureExplorationCandidatesForWidth = async () => bad;
    await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'abc', 48, options), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  }
});

test('v5 rejects broken exact9 records and references before B9', async () => {
  for (const mutate of [r => ({ ...r, content_width: 888 }), r => ({ ...r, platform: 'android' }),
    r => ({ ...r, metric_count: 0 }), r => ({ ...r, metric_count: 1.5 }), r => ({ ...r, metric_count: 4 }),
    r => ({ ...r, metrics_f64le: r.metrics_f64le.slice(4) }), r => ({ ...r, metrics_f64le: r.metrics_f64le + 'AAAA' }),
    r => ({ ...r, metrics_f64le: '!' + r.metrics_f64le.slice(1) }),
    r => ({ ...r, row_indices_u32le: Buffer.alloc(12).toString('base64') }),
    r => ({ ...r, row_indices_u32le: Buffer.alloc(12, 255).toString('base64') }),
    r => ({ ...r, row_indices_u32le: r.row_indices_u32le.slice(4) }),
    r => { delete r.metrics_f64le; return r; }]) {
    const h = rawHarness(undefined, undefined, false, mutate);
    await assert.rejects(() => h.measurePieceCandidates({ tag: 1 }, 'ab', 48, v5Options()), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  }
});

test('v5 rejects nonfinite or reversed metrics even in an unselected range; search failure is not impossibility', async () => {
  for (const [slot, value] of [[0, -1], [1, NaN], [2, Infinity], [3, -1], [4, -100]]) {
    const h = await harness(v5Sample(), undefined, false, wire => {
      const bytes = Buffer.from(wire.metrics_f64le, 'base64'); bytes.writeDoubleLE(value, slot * 8);
      return { ...wire, metrics_f64le: bytes.toString('base64') };
    });
    assert.equal(h.card.state.measurement.reason, 'native_candidates_unavailable'); assert.equal(h.nativeCalls.length, 0);
  }
  const h = rawHarness(v5Sample(), undefined, false, wire => {
    const table = candidateTable('x'.repeat(wire.utf16_length), wire.font_size);
    table.rows.forEach(row => { row[2] = row[5] = 9999; }); return explorationCandidates(table);
  });
  for (let i = 0; i < 4; i++) await prepare(h);
  assert.equal(h.card.state.measurement.reason, 'layout_search_unavailable'); assert.equal(h.nativeCalls.length, 0);
  assert.deepEqual([...new Set(h.candidateCalls.map(call => call.fontSize))], [48, 44, 40, 36]);
});

test('a current draft requests a smaller text budget for measured height overflow at the font floor', async () => {
  const packet = sample('quote', '9:16');
  packet.renderer_version = 'piece.rn_bitmap_renderer.ios.v2';
  packet.layout_fit_supported = true;
  packet.piece_text = 'あ'.repeat(60);
  packet.content_payload.body_blocks = [packet.piece_text];
  packet.piece_text_hash = hash(packet.piece_text);
  packet.content_payload_hash = hash(JSON.stringify(canonical(packet.content_payload)));
  for (const unit of [700, 9999]) {
    const token = Object.freeze({}), requests = [];
    const h = rawHarness(packet, undefined, false, wire =>
      explorationCandidates(candidateTable(packet.piece_text, wire.font_size, unit)),
    NOW, false, 'ios', { display: { ...display(packet), visualToken: token }, onTextOverflow: (...args) => requests.push(args) });
    try {
      for (const _font of h.input().sizes) await prepare(h);
      assert.equal(h.card.state.measurement.phase, 'unavailable');
      assert.equal(h.card.state.measurement.reason, 'layout_search_unavailable');
      h.card.componentDidUpdate();
      if (unit > 700) {
        assert.deepEqual(requests, [], 'no request when the native table did not produce a finite height');
      } else {
        assert.equal(requests.length, 1, 'only one request can be issued for a mounted draft');
        const [identity, selected, maxCharacters] = requests[0];
        assert.equal(identity.preview_id, packet.preview_id);
        assert.equal(identity.preview_revision, packet.preview_revision);
        assert.equal(identity.visual_recipe_hash, packet.visual_recipe_hash);
        assert.equal(selected, token);
        assert.ok(maxCharacters > 0 && maxCharacters < [...packet.piece_text].length);
      }
    } finally { h.card.componentWillUnmount(); }
  }
});

test('v5 selected-line reader preserves independent bits and TextKit coordinates separately', () => {
  const h = rawHarness(), expected = selectedExpected();
  const metrics = [Math.PI, -0, -Number.MIN_VALUE, Math.PI, Number.MIN_VALUE];
  const actual = h.readPieceSelectedLineInspection({ ...selectedWire(), independent_metrics_f64le: selectedBytes(metrics) }, expected);
  assert.deepEqual(copy(actual.ink), [0, 0, 20, 40]); assert.equal(actual.version, 'piece.native_selected_line.v1');
  actual.independentMetrics.forEach((value, index) => assert.ok(Object.is(value, metrics[index])));
  assert.ok(Object.isFrozen(actual) && Object.isFrozen(actual.independentMetrics));
});

test('v5 selected-line reader rejects wrong versions, fields, line identity, byte length and noncanonical base64', () => {
  const h = rawHarness(), expected = selectedExpected();
  for (const mutate of [r => ({ ...r, version: 'piece.native_text.v1' }), r => ({ ...r, extra: true }),
    r => ({ ...r, platform: 'android' }), r => ({ ...r, line_ends: [1, 2] }), r => ({ ...r, line_ends: [1] }),
    r => ({ ...r, glyph_check: 'unknown' }), r => ({ ...r, utf16_length: 3 }),
    r => ({ ...r, boundaries: [0, 0, 2] }), r => { delete r.independent_metrics_f64le; return r; },
    ...[39, 41, 80].map(length => r => ({ ...r, independent_metrics_f64le: Buffer.alloc(length).toString('base64') })),
    r => ({ ...r, independent_metrics_f64le: r.independent_metrics_f64le.slice(0, -3) + 'B==' }),
    ...['=', '!', '\u0080', '\ud800'].map(char => r => ({ ...r, independent_metrics_f64le: char + r.independent_metrics_f64le.slice(1) }))]) {
    assert.throws(() => h.readPieceSelectedLineInspection(mutate(selectedWire()), expected), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  }
  for (const changed of [{ ...expected, platform: 'android' }, { ...expected, lineEnds: [1, 2] }]) {
    assert.throws(() => h.readPieceSelectedLineInspection(selectedWire(), changed), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  }
  assert.throws(() => h.readPieceTextInspection(selectedWire(), expected), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
});

test('v5 invalid independent metrics or bridge failure makes the whole image unavailable without trying a smaller font', async () => {
  const invalid = [];
  for (let index = 0; index < 5; index++) for (const value of [NaN, Infinity, -Infinity]) {
    const values = [20, 0, -40, 20, 10]; values[index] = value; invalid.push(values);
  }
  invalid.push([-1, 0, -40, 20, 10], [20, 21, -40, 20, 10], [20, 0, 11, 20, 10]);
  for (const values of invalid) {
    const h = await harness(v5Sample(), result => ({ ...result, independent_metrics_f64le: selectedBytes(values) }));
    await finish(h);
    assert.equal(h.card.state.measurement.reason, 'native_measurement_unavailable');
    assert.equal(h.card.state.measurement.sizeIndex, 0); assert.equal(h.card.saveFit, null);
  }
  const h = await harness(v5Sample()); delete h.NativeModules.PieceTextMetrics.inspectSelectedLine;
  await finish(h); assert.equal(h.card.state.measurement.reason, 'native_measurement_unavailable');
  assert.equal(h.nativeCalls.length, 0);
});

test('v5 exploration fit followed by valid independent overflow advances once to the next catalog font', async () => {
  for (const values of [[nextDouble(888), 0, -40, 888, 10], [888, -Number.EPSILON * 888, -40, 888, 10],
    [20, 0, 0, 20, nextDouble(75)]]) {
    const h = fitHarness({ version: v5Profile, inspect: result => result.font_size === 48
      ? { ...result, independent_metrics_f64le: selectedBytes(values) } : result });
    await finish(h); const deadline = h.card.deadline;
    assert.equal(h.card.state.measurement.sizeIndex, 1); assert.equal(h.card.state.measurement.phase, 'planning');
    assert.equal(h.fit(), undefined);
    assert.equal(h.candidateCalls.filter(call => call.fontSize === 48).length, h.input().blocks.length);
    assert.equal(h.card.deadline, deadline);
    await finish(h); assert.equal(h.card.state.measurement.phase, 'native_checked'); assert.equal(h.card.deadline, null);
    assert.equal(h.fit().isCurrent(h.card.props.display.preview, h.token), true);
    assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
    assert.ok(h.candidateCalls.every(call => call.method === 'measureExplorationCandidates' && call.contentWidth === undefined));
  }
});

test('v5 permits exact independent width and height but keeps branding at its own 40 point limit', async () => {
  const exact = await harness(v5Sample(), result => ({ ...result, independent_metrics_f64le: selectedBytes(
    [888, 0, 0, 888, result.font_size === 28 ? 40 : 75]) }));
  await finish(exact); assert.equal(exact.card.state.measurement.phase, 'native_checked');
  const brand = await harness(v5Sample(), result => result.font_size === 28
    ? { ...result, independent_metrics_f64le: selectedBytes([100, 0, 0, 100, nextDouble(40)]) } : result);
  await finish(brand); assert.equal(brand.card.state.measurement.sizeIndex, 1);
  assert.equal(brand.card.state.measurement.phase, 'planning');
});

test('v5 positions with TextKit ink and onTextLayout width, never independent baseline coordinates', async () => {
  const h = await harness(v5Sample(), result => result.font_size === 28 ? result : ({ ...result,
    ink: [5, 12, 500, 52], independent_metrics_f64le: selectedBytes([500, -7, -40, 490, 10]) }));
  for (let i = 0; i < h.drawing().blocks.length; i++) sendBlock(h, i, { lines: [{ text: h.drawing().blocks[i], x: 0, y: 0, width: 500, height: 75 }] });
  sendBlock(h, h.drawing().blocks.length, { height: 40 }); await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.deepEqual(copy(h.card.state.measurement.rowOffsets[0]), { x: 0, y: 5.5, width: 500, height: 40 });
  const clipped = await harness(v5Sample(), result => ({ ...result, ink: [-1, 0, 100, 30] }));
  await finish(clipped); assert.equal(clipped.card.state.measurement.sizeIndex, 1);
});

test('v5 stays iOS preview only and local fit is bound to the same version, token and mounted nodes', async () => {
  const h = fitHarness({ version: v5Profile }); await finish(h);
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.ok(h.nativeCalls.every(call => call.method === 'inspectSelectedLine'));
  const packet = h.card.props.display.preview, handle = h.fit();
  assert.equal(handle.isCurrent(packet, h.token), true); assert.equal(handle.isCurrent(packet, {}), false);
  assert.equal(h.preparePieceNativeCard({ display: display(packet), exportCanvas: true }), null);
  assert.equal(h.preparePieceNativeSavedDisplay({ ...savedSample(), renderer_version: v5Profile }), null);
  h.Platform.OS = 'android'; assert.equal(h.preparePieceNativePreview(display(packet)), null); h.Platform.OS = 'ios';
  h.card.props = { ...h.card.props, display: { ...h.card.props.display, preview: { ...packet, renderer_version: v4Profile } } };
  h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
  assert.equal(handle.isCurrent(packet, h.token), false); assert.equal(h.fit(), undefined);
  await finish(h); assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.ok(h.nativeCalls.some(call => call.method === undefined));
});

test('v5 stale selected-line results cannot survive timeout, version return, token change, unmount or node replacement', async () => {
  for (const change of ['timeout', 'version', 'token', 'unmount', 'node']) {
    const pending = [], h = fitHarness({ version: v5Profile, inspect: result => new Promise(resolve => pending.push({ result, resolve })) });
    await finish(h); assert.equal(h.card.state.measurement.phase, 'geometry_checked');
    if (change === 'timeout') { h.now(NOW + 8001); [...h.timers.values()][0](); }
    if (change === 'version') {
      const packet = h.card.props.display.preview;
      for (const renderer_version of [v4Profile, v5Profile]) {
        h.card.props = { ...h.card.props, display: { ...h.card.props.display, preview: { ...packet, renderer_version } } };
        h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
      }
    }
    if (change === 'token') h.bind(Object.freeze({}));
    if (change === 'unmount') h.card.componentWillUnmount();
    if (change === 'node') { const node = h.card.textNodes.get(0); h.card.textNodes.set(0, { ...node, value: { tag: 99 } }); }
    const state = h.card.state.measurement;
    pending.forEach(item => item.resolve(item.result)); await new Promise(resolve => setImmediate(resolve));
    assert.equal(h.card.state.measurement, state); assert.equal(h.fit(), undefined);
    assert.notEqual(h.card.state.measurement.phase, 'native_checked');
  }
});

test('v5 queued selected-line state adoption rechecks the exact mounted nodes', async () => {
  const pending = [], h = fitHarness({ version: v5Profile, inspect: result => new Promise(resolve => pending.push({ result, resolve })) });
  await finish(h); const queue = [], apply = h.card.setState.bind(h.card);
  h.card.setState = update => queue.push(update);
  pending.forEach(item => item.resolve(item.result)); await new Promise(resolve => setImmediate(resolve));
  assert.equal(queue.length, 1);
  const node = h.card.textNodes.get(0); h.card.textNodes.set(0, { ...node, value: { tag: 99 } });
  queue.forEach(update => apply(update)); h.card.setState = apply;
  assert.equal(h.card.state.measurement.phase, 'geometry_checked'); assert.equal(h.fit(), undefined);
});

test('v5 retains the original deadline and ignores pending candidate tables after replacement', async () => {
  const pending = [], packet = v5Sample(), h = rawHarness(packet, undefined, false, result => new Promise(resolve => pending.push({ result, resolve })));
  primeNextFont(h); await prepare(h);
  assert.equal(h.card.deadline.expiresAt, NOW + 8000);
  assert.deepEqual(h.candidateCalls.map(call => call.fontSize), [48, 48, 44, 44]);
  h.replace({ ...packet, renderer_version: v4Profile }); h.replace(packet);
  const state = h.card.state.measurement;
  pending.forEach(item => item.resolve(item.result)); await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.card.state.measurement, state); assert.equal(h.card.saveFit, null);
});


const v6Profile = 'piece.rn_native_preview.prototype.v6';
const v6Sample = (...args) => ({ ...sample(...args), renderer_version: v6Profile });
const v6Ink = result => result.font_size === 28 ? result : { ...result,
  ink: [(1080 - 888) / 2, 0, (1080 - 888) / 2 + 500, result.height] };
async function finishV6(h, { lineWidth = 500, boxWidth } = {}) {
  await prepare(h);
  for (let i = 0; i < h.drawing().blocks.length; i++) {
    const height = h.pieceNativeTypography(h.input(), h.card.state.measurement.sizeIndex).lineHeight;
    sendBlock(h, i, { width: boxWidth ?? h.input().width,
      lines: [{ text: h.drawing().blocks[i], x: 0, y: 0, width: lineWidth, height }] });
  }
  if (h.input().brandingMode !== 'off') sendBlock(h, h.drawing().blocks.length, { height: 40 });
  await new Promise(resolve => setImmediate(resolve));
}

test('v6 is an explicit iOS preview with distinct binding, without saved or export admission', () => {
  const h = rawHarness(v6Sample());
  assert.equal(h.input().candidateProfile, v6Profile);
  assert.equal(h.preparePieceNativeCard({ display: display(v6Sample()), exportCanvas: true }), null);
  assert.equal(h.preparePieceNativeSavedDisplay({ ...savedSample(), renderer_version: v6Profile }), null);
  for (const version of [h.PIECE_NATIVE_PREVIEW_VERSION, v4Profile, v5Profile]) {
    const input = h.preparePieceNativePreview(display({ ...sample(), renderer_version: version }));
    assert.equal(input.candidateProfile, version); assert.notEqual(input.key, h.input().key);
  }
  h.Platform.OS = 'android'; assert.equal(h.preparePieceNativePreview(display(v6Sample())), null);
});

test('v6 preserves v5 candidate calls, probes, prefetch and B9 selection while insetting only selected body rows', async () => {
  const old = rawHarness(v5Sample()), h = rawHarness(v6Sample());
  primeNextFont(old); primeNextFont(h);
  const probes = h.nodes(h.render()).filter(node => /^piece-(probe-block-|prefetch-\d+-block-)/.test(node.props.testID));
  assert.ok(probes.some(node => node.props.testID.startsWith('piece-prefetch-')));
  for (const node of probes) {
    assert.equal(node.props.style.width, 888); assert.equal(node.props.style.paddingHorizontal, undefined);
  }
  await prepare(old); await prepare(h);
  assert.deepEqual(copy(h.card.state.measurement.plan), copy(old.card.state.measurement.plan));
  assert.deepEqual(h.candidateCalls, old.candidateCalls);
  assert.ok(h.candidateCalls.every(call => call.method === 'measureExplorationCandidates' && call.contentWidth === undefined));
  const body = h.find('piece-visual-block-0').props.style;
  assert.equal(body.width, 1080); assert.equal(body.paddingHorizontal, 96); assert.equal(body.left, -96);
  assert.equal(body.width - 2 * body.paddingHorizontal, 888);
  const brand = h.find(`piece-visual-block-${h.drawing().blocks.length}`).props.style;
  assert.equal(brand.width, 888); assert.equal(brand.paddingHorizontal, undefined);
});

test('v6 contained RTL ink uses original content coordinates and margins for both alignments and ratios', async () => {
  for (const format of ['short_essay', 'quote']) for (const ratio of ['4:5', '9:16']) {
    const p = ratio === '4:5' ? 96 : 108, contentLeft = -22.4765625, contentRight = 345.6796875;
    const h = await harness(v6Sample(format, ratio), result => result.font_size === 28 ? result : { ...result,
      ink: [p + contentLeft, 0, p + contentRight, result.height],
      independent_metrics_f64le: selectedBytes([300, -23, -40, 346, 10]) });
    await finishV6(h, { lineWidth: 300 });
    assert.equal(h.card.state.measurement.phase, 'native_checked');
    const m = h.card.state.measurement, row = m.rowOffsets[0], style = h.find('piece-visual-block-0').props.style;
    assert.equal(row.width, contentRight - contentLeft);
    assert.equal(row.x, -contentLeft + (format === 'quote' ? (h.input().contentWidth - row.width) / 2 : 0));
    assert.equal(style.left, row.x - p); assert.equal(style.width, 1080); assert.equal(style.paddingHorizontal, p);
    assert.equal(m.blocks[0].box.width, 1080); assert.equal(m.blocks[0].lines[0].width, 300);
    assert.deepEqual(copy(m.inspection[0].ink), [p + contentLeft, 0, p + contentRight, style.height]);
    const canvasLeft = p + style.left + m.inspection[0].ink[0], canvasRight = p + style.left + m.inspection[0].ink[2];
    assert.ok(canvasLeft >= p && canvasRight <= 1080 - p);
    if (format === 'short_essay') assert.equal(canvasLeft, p);
    assert.equal(m.canSave, false); assert.equal(m.canExport, false);
  }
});

test('v6 rejects an unpadded measured view instead of inventing a larger native box', async () => {
  const h = await harness(v6Sample(), v6Ink); await finishV6(h, { boxWidth: 888 });
  assert.equal(h.card.state.measurement.phase, 'planning'); assert.equal(h.card.state.measurement.sizeIndex, 1);
  assert.equal(h.nativeCalls.length, 0);
});

test('v6 retains raw own-view and original content footprint rejection despite transparent gutters', async () => {
  for (const ink of [[-Number.MIN_VALUE, 0, 500, 30], [96, 0, nextDouble(1080), 30],
    [95, 0, 984, 30], [96, -Number.MIN_VALUE, 596, 30], [96, 0, 596, nextDouble(75)]]) {
    const h = fitHarness({ version: v6Profile, inspect: result => result.font_size === 28 ? result : { ...v6Ink(result), ink } });
    const deadline = h.card.deadline; await finishV6(h);
    assert.equal(h.card.state.measurement.phase, 'planning'); assert.equal(h.card.state.measurement.sizeIndex, 1);
    assert.equal(h.card.deadline, deadline); assert.equal(h.fit(), undefined);
  }
});

test('v6 keeps independent exact width and height limits separate from the outer view', async () => {
  for (const values of [[nextDouble(888), 0, -40, 888, 10], [888, -Number.EPSILON * 888, -40, 888, 10],
    [500, 0, 0, 500, nextDouble(75)]]) {
    const h = fitHarness({ version: v6Profile, inspect: result => result.font_size === 28 ? result : { ...v6Ink(result),
      independent_metrics_f64le: selectedBytes(values) } });
    await finishV6(h); assert.equal(h.card.state.measurement.phase, 'planning'); assert.equal(h.fit(), undefined);
  }
  const exact = fitHarness({ version: v6Profile, inspect: result => ({ ...v6Ink(result),
    independent_metrics_f64le: selectedBytes([888, 0, 0, 888, result.font_size === 28 ? 40 : 75]) }) });
  await finishV6(exact); assert.equal(exact.card.state.measurement.phase, 'native_checked');
  assert.equal(exact.fit().isCurrent(exact.card.props.display.preview, exact.token), true);
  const brand = fitHarness({ version: v6Profile, inspect: result => result.font_size !== 28 ? v6Ink(result) : { ...result,
    independent_metrics_f64le: selectedBytes([100, 0, 0, 100, nextDouble(40)]) } });
  await finishV6(brand); assert.equal(brand.card.state.measurement.phase, 'planning');
});

test('v6 does not accept old candidate wires or a selected-line glyph failure', async () => {
  const wrong = await harness(v6Sample(), v6Ink, false, wire => ({ ...wire, version: 'piece.native_candidates.v3' }));
  assert.equal(wrong.card.state.measurement.reason, 'native_candidates_unavailable');
  const glyph = await harness(v6Sample(), result => ({ ...v6Ink(result), glyph_check: 'missing' }));
  await finishV6(glyph); assert.equal(glyph.card.state.measurement.reason, 'native_measurement_unavailable');
});

test('v6 padded inspections remain bound to the current node, token, generation and original deadline', async () => {
  for (const change of ['timeout', 'version', 'token', 'unmount', 'node']) {
    const pending = [], h = fitHarness({ version: v6Profile, inspect: result => new Promise(resolve => pending.push({ result: v6Ink(result), resolve })) });
    await finishV6(h); assert.equal(h.card.state.measurement.phase, 'geometry_checked');
    assert.equal(h.card.deadline.expiresAt, NOW + 8000);
    if (change === 'timeout') { h.now(NOW + 8001); [...h.timers.values()][0](); }
    if (change === 'version') {
      const packet = h.card.props.display.preview;
      for (const renderer_version of [v5Profile, v6Profile]) {
        h.card.props = { ...h.card.props, display: { ...h.card.props.display, preview: { ...packet, renderer_version } } };
        h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
      }
    }
    if (change === 'token') h.bind(Object.freeze({}));
    if (change === 'unmount') h.card.componentWillUnmount();
    if (change === 'node') { const node = h.card.textNodes.get(0); h.card.textNodes.set(0, { ...node, value: { tag: 99 } }); }
    const state = h.card.state.measurement;
    pending.forEach(item => item.resolve(item.result)); await new Promise(resolve => setImmediate(resolve));
    assert.equal(h.card.state.measurement, state); assert.equal(h.fit(), undefined);
    assert.notEqual(h.card.state.measurement.phase, 'native_checked');
  }
});

const v7Profile = 'piece.rn_native_preview.prototype.v7';
const v8Profile = 'piece.rn_native_preview.prototype.v8';
const v7Sample = (...args) => ({ ...sample(...args), renderer_version: v7Profile });
const v7Ink = (result, margin = 96, lineRatio = 1.55) => result.font_size === 28 ? result : { ...result,
  ink: [margin, 0, margin + 500, Math.ceil(result.font_size * lineRatio)] };
async function finishV7(h, { boxDelta = 1 / 3, lineWidth = 500, boxWidth } = {}) {
  await prepare(h);
  const height = h.pieceNativeTypography(h.input(), h.card.state.measurement.sizeIndex).lineHeight;
  for (let i = 0; i < h.drawing().blocks.length; i++) sendBlock(h, i, {
    width: boxWidth ?? h.input().width, height: height + boxDelta,
    lines: [{ text: h.drawing().blocks[i], x: 0, y: 0, width: lineWidth, height }] });
  if (h.input().brandingMode !== 'off') sendBlock(h, h.drawing().blocks.length, { height: 40 });
  await new Promise(resolve => setImmediate(resolve));
}

test('v7 has a distinct iOS preview binding and cannot silently become saved, export or Android rendering', () => {
  const h = rawHarness(v7Sample());
  assert.equal(h.input().candidateProfile, v7Profile);
  assert.equal(h.preparePieceNativeCard({ display: display(v7Sample()), exportCanvas: true }), null);
  assert.equal(h.preparePieceNativeSavedDisplay({ ...savedSample(), renderer_version: v7Profile }), null);
  for (const version of [h.PIECE_NATIVE_PREVIEW_VERSION, v4Profile, v5Profile, v6Profile]) {
    const input = h.preparePieceNativePreview(display({ ...sample(), renderer_version: version }));
    assert.equal(input.candidateProfile, version); assert.notEqual(input.key, h.input().key);
  }
  h.Platform.OS = 'android'; assert.equal(h.preparePieceNativePreview(display(v7Sample())), null);
});

test('v7 restores natural selected Text height while retaining v6 fixed height, parent rows, probes and candidate calls', async () => {
  for (const ratio of ['4:5', '9:16']) {
    const previous = rawHarness(v6Sample('short_essay', ratio)), h = rawHarness(v7Sample('short_essay', ratio));
    primeNextFont(previous); primeNextFont(h);
    const probes = h.nodes(h.render()).filter(node => /^piece-(probe-block-|prefetch-\d+-block-)/.test(node.props.testID));
    assert.ok(probes.some(node => node.props.testID.startsWith('piece-prefetch-')));
    for (const probe of probes) {
      assert.equal(probe.props.style.width, h.input().contentWidth);
      assert.equal(probe.props.style.height, undefined); assert.equal(probe.props.style.paddingHorizontal, undefined);
    }
    await prepare(previous); await prepare(h);
    assert.deepEqual(copy(h.card.state.measurement.plan), copy(previous.card.state.measurement.plan));
    assert.deepEqual(h.candidateCalls, previous.candidateCalls);
    const height = h.card.state.measurement.plan.lineHeight, body = h.find('piece-visual-block-0').props.style;
    assert.equal(body.height, undefined); assert.equal(body.lineHeight, height);
    assert.equal(previous.find('piece-visual-block-0').props.style.height, height);
    assert.equal(body.width, 1080); assert.equal(body.paddingHorizontal, h.input().margin);
    assert.equal(body.width - 2 * body.paddingHorizontal, h.input().contentWidth);
    assert.equal(h.nodes(h.render()).find(node => node.props.key === 'row:0').props.style.height, height);
    assert.deepEqual(copy(h.find(`piece-visual-block-${h.drawing().blocks.length}`).props.style),
      copy(previous.find(`piece-visual-block-${previous.drawing().blocks.length}`).props.style));
  }
});

test('v7 distinguishes natural box height from logical ink height and preserves RTL content placement in both ratios', async () => {
  for (const format of ['short_essay', 'quote', 'declaration']) for (const ratio of ['4:5', '9:16']) {
    const p = ratio === '4:5' ? 96 : 108, lineRatio = { short_essay: 1.55, quote: 1.35, declaration: 1.42 }[format];
    const h = await harness(v7Sample(format, ratio), result => result.font_size === 28 ? result : {
      ...v7Ink(result, p, lineRatio), ink: [p - 22.4765625, 0, p + 345.6796875, Math.ceil(result.font_size * lineRatio)] });
    await finishV7(h, { lineWidth: 300 });
    const m = h.card.state.measurement, logical = m.plan.lineHeight;
    assert.equal(m.phase, 'native_checked'); assert.equal(m.blocks[0].box.height, logical + 1 / 3);
    assert.equal(m.blocks[0].lines[0].height, logical); assert.equal(m.inspection[0].ink[3], logical);
    assert.equal(m.rowOffsets[0].height, logical); assert.equal(m.rowOffsets[0].y, 0);
    const style = h.find('piece-visual-block-0').props.style;
    assert.equal(style.height, undefined); assert.equal(style.left, m.rowOffsets[0].x - p);
    assert.ok(p + style.left + m.inspection[0].ink[0] >= p);
    assert.ok(p + style.left + m.inspection[0].ink[2] <= 1080 - p);
    assert.equal(m.canSave, false); assert.equal(m.canExport, false);
  }
  const fit = fitHarness({ version: v7Profile, inspect: result => v7Ink(result) }); await finishV7(fit);
  assert.equal(fit.fit().isCurrent(fit.card.props.display.preview, fit.token), true);
  assert.equal(fit.fit().isCurrent(fit.card.props.display.preview, Object.freeze({})), false);
});

test('v7 retains strict own-view rejection for the recorded tiny height deficits without rounding the snapshot', () => {
  const h = rawHarness(v7Sample());
  for (const [height, bottom] of [[55.99998474121094, 56], [55.999996185302734, 56],
    [55.99999237060547, 56], [55.999969482421875, 56], [86.99998474121094, 87], [75.99998474121094, 76]]) {
    const expected = { ...selectedExpected(), box: { width: 1080, height } };
    const value = { ...selectedWire(), width: 1080, height, ink: [96, 0, 596, bottom] };
    const read = h.readPieceSelectedLineInspection(value, expected);
    assert.equal(read.overflow, true); assert.equal(read.ink[3], bottom); assert.equal(expected.box.height, height);
    assert.throws(() => h.readPieceSelectedLineInspection({ ...value, height: height + 0.501 }, expected));
  }
});

test('v7 rejects logical TextKit row overflow even when it lies inside the natural Text view', async () => {
  const h = fitHarness({ version: v7Profile, inspect: result => result.font_size === 28 ? result : {
    ...v7Ink(result), ink: [96, 0, 596, nextDouble(75)] } });
  const deadline = h.card.deadline; await finishV7(h);
  assert.equal(h.card.inspection.evidence[0].overflow, false, 'the larger view does contain this ink');
  assert.equal(h.card.state.measurement.phase, 'planning'); assert.equal(h.card.state.measurement.sizeIndex, 1);
  assert.equal(h.card.deadline, deadline); assert.equal(h.fit(), undefined);
  const arabic = await harness(v7Sample('quote'), result => result.font_size === 28 ? result : {
    ...v7Ink(result, 96, 1.35), ink: [83.12109375, 0, 421.5358552932739, 84.51171875] });
  arabic.card.state.measurement = { ...arabic.createPieceNativeMeasurement(arabic.input()), sizeIndex: 2 };
  await finishV7(arabic);
  assert.equal(arabic.card.state.measurement.reason, 'native_ink_overflow');
  assert.equal(arabic.card.state.measurement.plan.lineHeight, 76);
});

test('v7 retains independent dimensions, glyph and original content-width rejection', async () => {
  for (const change of [result => ({ ...result, independent_metrics_f64le: selectedBytes([nextDouble(888), 0, -40, 888, 10]) }),
    result => ({ ...result, independent_metrics_f64le: selectedBytes([500, 0, 0, 500, nextDouble(75)]) }),
    result => ({ ...result, ink: [95, 0, 984, 75] }), result => ({ ...result, glyph_check: 'missing' })]) {
    const h = fitHarness({ version: v7Profile, inspect: result => result.font_size === 28 ? result : change(v7Ink(result)) });
    await finishV7(h); assert.notEqual(h.card.state.measurement.phase, 'native_checked'); assert.equal(h.fit(), undefined);
  }
});

test('v7 natural sizing still rejects a different container width or more than the existing half-point box discrepancy', async () => {
  for (const measured of [{ boxWidth: 888 }, { boxDelta: 0.501 }, { boxDelta: -0.501 }]) {
    const h = await harness(v7Sample(), result => v7Ink(result)); await finishV7(h, measured);
    assert.equal(h.card.state.measurement.phase, 'planning'); assert.equal(h.card.state.measurement.sizeIndex, 1);
    assert.equal(h.nativeCalls.length, 0);
  }
});

test('v7 selected results cannot outlive a version, token, node, generation or original deadline change', async () => {
  for (const change of ['version', 'token', 'node', 'generation', 'timeout', 'unmount']) {
    const pending = [], h = fitHarness({ version: v7Profile, inspect: result => new Promise(resolve => pending.push({ result: v7Ink(result), resolve })) });
    await finishV7(h); assert.equal(h.card.state.measurement.phase, 'geometry_checked');
    assert.equal(h.card.deadline.expiresAt, NOW + 8000);
    if (change === 'version') {
      const packet = h.card.props.display.preview;
      for (const renderer_version of [v6Profile, v7Profile]) {
        h.card.props = { ...h.card.props, display: { ...h.card.props.display, preview: { ...packet, renderer_version } } };
        h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
      }
    }
    if (change === 'token') h.bind(Object.freeze({}));
    if (change === 'node') { const node = h.card.textNodes.get(0); h.card.textNodes.set(0, { ...node, value: { tag: 99 } }); }
    if (change === 'generation') h.card.state.measurement = { ...h.card.state.measurement, generation: Object.freeze({}) };
    if (change === 'timeout') { h.now(NOW + 8001); [...h.timers.values()][0](); }
    if (change === 'unmount') h.card.componentWillUnmount();
    const state = h.card.state.measurement;
    pending.forEach(item => item.resolve(item.result)); await new Promise(resolve => setImmediate(resolve));
    assert.equal(h.card.state.measurement, state); assert.equal(h.fit(), undefined);
    assert.notEqual(h.card.state.measurement.phase, 'native_checked');
  }
});

test('v8 has its own iOS preview identity while keeping saved, export and Android unavailable', () => {
  const packet = { ...sample(), renderer_version: v8Profile }, h = rawHarness(packet);
  assert.equal(h.input().candidateProfile, v8Profile);
  assert.equal(h.preparePieceNativeCard({ display: display(packet), exportCanvas: true }), null);
  assert.equal(h.preparePieceNativeSavedDisplay({ ...savedSample(), renderer_version: v8Profile }), null);
  for (const version of [h.PIECE_NATIVE_PREVIEW_VERSION, v4Profile, v5Profile, v6Profile, v7Profile]) {
    const old = h.preparePieceNativePreview(display({ ...packet, renderer_version: version }));
    assert.equal(old.candidateProfile, version); assert.notEqual(old.key, h.input().key);
  }
  h.Platform.OS = 'android'; assert.equal(h.preparePieceNativePreview(display(packet)), null);
});

test('v8 preserves v7 plans, candidate order, natural geometry and final local fit without admission', async () => {
  for (const ratio of ['4:5', '9:16']) {
    const margin = ratio === '4:5' ? 96 : 108, inspect = result => v7Ink(result, margin);
    const previous = rawHarness(v7Sample('short_essay', ratio), inspect);
    const h = rawHarness({ ...sample('short_essay', ratio), renderer_version: v8Profile }, inspect);
    primeNextFont(previous); primeNextFont(h);
    await finishV7(previous); await finishV7(h);
    assert.equal(h.card.state.measurement.phase, 'native_checked');
    assert.deepEqual(copy(h.card.state.measurement.plan), copy(previous.card.state.measurement.plan));
    assert.deepEqual(copy(h.card.state.measurement.rowOffsets), copy(previous.card.state.measurement.rowOffsets));
    assert.deepEqual(h.candidateCalls, previous.candidateCalls); assert.deepEqual(h.nativeCalls, previous.nativeCalls);
    const body = h.find('piece-visual-block-0').props.style;
    assert.deepEqual(copy(body), copy(previous.find('piece-visual-block-0').props.style));
    assert.equal(body.height, undefined); assert.equal(body.width, 1080);
    assert.equal(body.paddingHorizontal, margin); assert.equal(body.width - 2 * margin, h.input().contentWidth);
    assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
  }
  const pending = [], h = fitHarness({ version: v8Profile,
    inspect: result => new Promise(resolve => pending.push({ result: v7Ink(result), resolve })) });
  await finishV7(h); assert.equal(h.fit(), undefined);
  assert.equal(h.card.state.measurement.phase, 'geometry_checked');
  assert.equal(h.card.deadline.expiresAt, NOW + 8000);
  for (let i = pending.length - 1; i > 0; i--) pending[i].resolve(pending[i].result);
  await new Promise(resolve => setImmediate(resolve)); assert.equal(h.fit(), undefined);
  pending[0].resolve(pending[0].result); await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.fit().isCurrent(h.card.props.display.preview, h.token), true);
  assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
});

test('v8 pending selected results cannot revive after v8-v7-v8, token replacement or the original deadline', async () => {
  for (const change of ['version', 'token', 'timeout']) {
    const pending = [], h = fitHarness({ version: v8Profile,
      inspect: result => new Promise(resolve => pending.push({ result: v7Ink(result), resolve })) });
    await finishV7(h); assert.equal(h.card.state.measurement.phase, 'geometry_checked');
    if (change === 'version') {
      for (const renderer_version of [v7Profile, v8Profile]) {
        h.card.props = { ...h.card.props, display: { ...h.card.props.display,
          preview: { ...h.card.props.display.preview, renderer_version } } };
        h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
      }
    }
    if (change === 'token') h.bind(Object.freeze({}));
    if (change === 'timeout') { h.now(NOW + 8001); [...h.timers.values()][0](); }
    const state = h.card.state.measurement;
    pending.forEach(item => item.resolve(item.result)); await new Promise(resolve => setImmediate(resolve));
    assert.equal(h.card.state.measurement, state); assert.equal(h.fit(), undefined);
    assert.notEqual(h.card.state.measurement.phase, 'native_checked');
  }
});

// v9 uses synthetic alpha evidence here. Pixel equality and storage identity
// are separately exercised by the native and real RN suites.
const v9Profile = 'piece.rn_native_preview.prototype.v9';
const v9Sample = (...args) => ({ ...sample(...args), renderer_version: v9Profile,
  expires_at: new Date(NOW + 60000).toISOString() });
const v9Harness = options => fitHarness({ ...options, version: v9Profile, packet: options?.packet ?? v9Sample() });
const tickV9 = () => new Promise(resolve => setImmediate(resolve));
function layoutV9(h) {
  const input = h.drawing(), m = h.card.state.measurement;
  const emit = (id, layout) => h.find(id).props.onLayout({ nativeEvent: { layout } });
  const canvas = h.find('piece-logical-canvas').props.style;
  emit('piece-logical-canvas', { x: canvas.left, y: canvas.top, width: input.width, height: input.height });
  const composition = h.find('piece-body-composition').props.style;
  emit('piece-body-composition', { x: composition.left, y: composition.top, width: input.contentWidth, height: m.plan.totalHeight });
  let rowY = 0;
  for (let i = 0; i < input.blocks.length; i++) {
    emit(`piece-logical-row-${i}`, { x: 0, y: rowY, width: input.contentWidth, height: m.plan.lineHeight });
    const style = h.find(`piece-visual-block-${i}`).props.style;
    sendBlock(h, i, { x: style.left, y: style.top, width: input.width, height: m.plan.lineHeight + 1 / 3,
      lines: [{ text: input.blocks[i], x: 0, y: 0, width: 500, height: m.plan.lineHeight }] });
    rowY += m.plan.lineHeight + input.rowGaps[i];
  }
  if (input.brandingMode !== 'off') sendBlock(h, input.blocks.length, { x: input.margin,
    y: input.height - input.margin - input.brandingZone, width: input.contentWidth, height: 40,
    lines: [{ text: 'Cocolon', x: 0, y: 0, width: 100, height: 40 }] });
}
async function localV9(h) { await prepare(h); layoutV9(h); await tickV9(); }
async function placedV9(h) {
  h.render(); layoutV9(h); h.flushFrame(); h.flushFrame(); await tickV9();
}
const v9Expected = () => ({ ...selectedExpected(), box: { width: 1080, height: 75 + 1 / 3 },
  stage: 'local', tag: 1, canvasTag: 10001 });
const v9Wire = () => ({ ...selectedWire(), version: 'piece.native_selected_line.v2', width: 1080, height: 75 + 1 / 3,
  ink: [96, 10, 596, 60], stage: 'local', tag: 1, canvas_tag: 10001, canvas_frame: [0, 96, 1080, 75 + 1 / 3],
  content_frame: [96, 0, 888, 75 + 1 / 3], raster_scale: 1, snapshot_token: 'local-snapshot' });

test('v9 has its own iOS preview binding and preserves candidate v5 with saved/export/Android closed', async () => {
  const h = v9Harness(), old = rawHarness({ ...v9Sample(), renderer_version: v8Profile });
  primeNextFont(h); primeNextFont(old); await prepare(h); await prepare(old);
  assert.equal(h.input().candidateProfile, v9Profile);
  assert.deepEqual(copy(h.card.state.measurement.plan), copy(old.card.state.measurement.plan));
  assert.deepEqual(h.candidateCalls, old.candidateCalls);
  assert.equal(h.preparePieceNativeCard({ display: display(v9Sample()), exportCanvas: true }), null);
  assert.equal(h.preparePieceNativeSavedDisplay({ ...savedSample(), renderer_version: v9Profile }), null);
  assert.notEqual(h.preparePieceNativePreview(display({ ...v9Sample(), renderer_version: v8Profile })).key, h.input().key);
  h.Platform.OS = 'android'; assert.equal(h.preparePieceNativePreview(display(v9Sample())), null);
});

test('v9 closed decoder rejects mixed versions, malformed fields, coordinates, stage and identity', () => {
  const h = rawHarness(), expected = v9Expected();
  assert.equal(h.readPieceSelectedLineV2Inspection(v9Wire(), expected).stage, 'local');
  const mutations = [r => ({ ...r, version: 'piece.native_selected_line.v1' }), r => ({ ...r, extra: 0 }),
    r => ({ ...r, stage: 'placed' }), r => ({ ...r, tag: 2 }), r => ({ ...r, canvas_tag: 10002 }),
    r => ({ ...r, raster_scale: 3 }), r => ({ ...r, snapshot_token: '' }), r => ({ ...r, content_frame: [0, 0, 0, 75] }),
    r => ({ ...r, canvas_frame: [0, NaN, 1080, 75 + 1 / 3] }), r => ({ ...r, canvas_frame: [0, 96, 1079, 75 + 1 / 3] }),
    r => ({ ...r, ink: [0, 0, 0, 0] }), r => ({ ...r, independent_metrics_f64le: selectedBytes([500, 0, 0, 500, Infinity]) })];
  for (const mutate of mutations) assert.throws(() => h.readPieceSelectedLineV2Inspection(mutate(v9Wire()), expected), /UNAVAILABLE/);
  for (const field of Object.keys(v9Wire())) {
    const missing = v9Wire(); delete missing[field];
    assert.throws(() => h.readPieceSelectedLineV2Inspection(missing, expected), /UNAVAILABLE/, field);
  }
  assert.throws(() => h.readPieceSelectedLineInspection(v9Wire(), expected), /UNAVAILABLE/);
  assert.throws(() => h.readPieceSelectedLineV2Inspection(selectedWire(), expected), /UNAVAILABLE/);
});

test('v9 placed decoder accepts fractional alpha changes but binds actual frame, token, bounds and independent five values', () => {
  const h = rawHarness(), local = h.readPieceSelectedLineV2Inspection(v9Wire(), v9Expected());
  const frame = [0.25, 500.5, 1080, 75 + 1 / 3];
  const expected = { ...v9Expected(), stage: 'placed', local, canvasFrame: frame };
  const wire = { ...v9Wire(), stage: 'placed', canvas_frame: frame, ink: [95.75, 9.5, 596.75, 60.5] };
  assert.equal(h.readPieceSelectedLineV2Inspection(wire, expected).stage, 'placed');
  for (const mutate of [r => ({ ...r, snapshot_token: 'other' }), r => ({ ...r, canvas_frame: [1, 500.5, 1080, 75 + 1 / 3] }),
    r => ({ ...r, content_frame: [95, 0, 888, 75 + 1 / 3] }),
    r => ({ ...r, height: 75, canvas_frame: [0.25, 500.5, 1080, 75] }),
    r => ({ ...r, independent_metrics_f64le: selectedBytes([21, 0, -40, 20, 10]) })]) {
    assert.throws(() => h.readPieceSelectedLineV2Inspection(mutate(wire), expected), /UNAVAILABLE/);
  }
  assert.equal(h.readPieceSelectedLineV2Inspection({ ...wire, ink: [-Number.MIN_VALUE, 0, 50, 50] }, expected).overflow, true);
});

test('v9 local alpha remains hidden and fit-free; only all placed results authorize this mounted drawing', async () => {
  const pending = [], h = v9Harness({ inspect: result => result.stage === 'placed'
    ? new Promise(resolve => pending.push({ result, resolve })) : result });
  const deadline = h.card.deadline;
  await prepare(h);
  const textBefore = copy(h.find('piece-visual-block-0').props.style);
  layoutV9(h); await tickV9();
  assert.equal(h.card.state.measurement.phase, 'positioning'); assert.equal(h.fit(), undefined);
  assert.equal(h.find('piece-logical-canvas').props.style.opacity, 0);
  await placedV9(h);
  assert.equal(h.card.state.measurement.phase, 'positioning'); assert.equal(h.fit(), undefined);
  for (const item of pending.slice(1).reverse()) item.resolve(item.result);
  await tickV9(); assert.equal(h.fit(), undefined);
  pending[0].resolve(pending[0].result); await tickV9();
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.equal(h.fit().isCurrent(h.card.props.display.preview, h.token), true);
  assert.equal(h.fit().isCurrent(h.card.props.display.preview, {}), false);
  assert.equal(h.card.deadline, deadline); assert.equal(deadline.expiresAt, NOW + 8000);
  assert.deepEqual(copy(h.find('piece-visual-block-0').props.style), textBefore);
  assert.equal(textBefore.left, -96); assert.equal(textBefore.top, 0);
  assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
  assert.ok(h.nativeCalls.every(call => call.method === 'inspectSelectedLineV2'));
  const calls = h.nativeCalls.length; layoutV9(h); h.card.componentDidUpdate(); await tickV9();
  assert.equal(h.nativeCalls.length, calls); assert.equal(h.fit().isCurrent(h.card.props.display.preview, h.token), true);
});

test('v9 zero offsets still reach placed inspection without requiring a second layout event', async () => {
  const h = v9Harness({ inspect: r => r.font_size === 28 ? r : { ...r, ink: [96, 0, 596, 75] } });
  await localV9(h);
  assert.deepEqual(copy(h.card.state.measurement.rowOffsets[0]), { x: 0, y: 0, width: 500, height: 75 });
  h.render(); h.flushFrame(); h.flushFrame(); await tickV9();
  assert.equal(h.card.state.measurement.phase, 'native_checked'); assert.ok(h.fit());
  const n = h.drawing().blocks.length + 1;
  assert.equal(h.nativeCalls.filter(call => call.request.stage === 'local').length, n);
  assert.equal(h.nativeCalls.filter(call => call.request.stage === 'placed').length, n);
});

test('v9 refuses a missing pixel inspector without falling back to legacy measurement', async () => {
  const h = v9Harness(); delete h.NativeModules.PieceTextMetrics.inspectSelectedLineV2;
  await localV9(h);
  assert.equal(h.card.state.measurement.reason, 'native_measurement_unavailable');
  assert.equal(h.nativeCalls.length, 0); assert.equal(h.fit(), undefined);
});

test('v9 rejects local and placed strict own-view, line-height, independent width and canvas-margin overflow', async () => {
  for (const stage of ['local', 'placed']) for (const change of ['own', 'height', 'independent', 'canvas']) {
    if (stage === 'local' && change === 'canvas') continue;
    const h = v9Harness({ inspect: r => r.stage !== stage || r.font_size === 28 ? r : change === 'own'
      ? { ...r, ink: [-Number.MIN_VALUE, 10, 500, 60] } : change === 'height'
      ? { ...r, ink: [96, 0, 596, nextDouble(75)] } : change === 'independent'
      ? { ...r, independent_metrics_f64le: selectedBytes([889, 0, -40, 889, 10]) }
      : { ...r, ink: [95.49, 10, 595.49, 60] } });
    const deadline = h.card.deadline;
    await localV9(h); if (h.card.state.measurement.phase === 'positioning') await placedV9(h);
    assert.notEqual(h.card.state.measurement.phase, 'native_checked', `${stage}/${change}`);
    assert.equal(h.fit(), undefined); assert.equal(h.card.deadline, deadline);
    if (h.card.state.measurement.phase === 'planning') {
      assert.equal(h.card.state.measurement.sizeIndex, 1);
      await prepare(h); layoutV9(h); await tickV9();
      assert.notEqual(h.card.state.measurement.reason, 'native_placement_unstable');
    }
  }
});

test('v9 post-dispatch geometry changes revoke pending responses immediately without repositioning', async () => {
  for (const kind of ['text', 'lines', 'row', 'composition', 'canvas', 'width']) {
    const pending = [], h = v9Harness({ inspect: r => r.stage === 'placed' ? new Promise(resolve => pending.push({ r, resolve })) : r });
    await localV9(h); await placedV9(h);
    const m = h.card.state.measurement, ticket = { key: m.key, sizeIndex: m.sizeIndex, generation: m.generation };
    if (kind === 'text') h.card.measure(ticket, 0, 'box', { ...m.blocks[0].box, x: m.blocks[0].box.x + 1 });
    if (kind === 'lines') h.card.measure(ticket, 0, 'lines', [{ text: h.drawing().blocks[0], x: 1, y: 0, width: 500, height: m.plan.lineHeight }]);
    if (['row', 'composition', 'canvas'].includes(kind)) {
      const key = kind === 'row' ? 'row:0' : kind, value = h.card.placementLayouts.get(key).rect;
      h.card.notePlacement(ticket, key, { x: value[0] + 1, y: value[1], width: value[2], height: value[3] });
    }
    if (kind === 'width') h.resize(360);
    assert.equal(h.card.state.measurement.reason, 'native_placement_unstable', kind);
    pending.forEach(p => p.resolve(p.r)); await tickV9();
    assert.equal(h.card.state.measurement.phase, 'unavailable'); assert.equal(h.fit(), undefined);
  }
});

test('v9 existing fit is synchronously revoked even when geometry state updates are batched', async () => {
  for (const kind of ['box', 'lines', 'parent']) {
    const h = v9Harness(); await localV9(h); await placedV9(h); const fit = h.fit(); assert.ok(fit);
    const m = h.card.state.measurement, ticket = { key: m.key, sizeIndex: m.sizeIndex, generation: m.generation };
    const updates = [], apply = h.card.setState.bind(h.card); h.card.setState = v => updates.push(v);
    if (kind === 'box') h.card.measure(ticket, 0, 'box', { ...m.blocks[0].box, y: 1 });
    if (kind === 'lines') h.card.measure(ticket, 0, 'lines', [{ text: h.drawing().blocks[0], x: 0, y: 1, width: 500, height: 74 }]);
    if (kind === 'parent') h.card.notePlacement(ticket, 'composition', { x: 96, y: 97, width: 888, height: m.plan.totalHeight });
    assert.equal(fit.isCurrent(h.card.props.display.preview, h.token), false, kind);
    h.card.setState = apply; updates.forEach(update => apply(update)); assert.equal(h.card.state.measurement.phase, 'unavailable');
  }
});

test('v9 both stages reject stale binding, token, node, generation, canvas and unmount responses', async () => {
  for (const stage of ['local', 'placed']) for (const change of ['version', 'token', 'node', 'generation', 'canvas', 'unmount']) {
    const pending = [], h = v9Harness({ inspect: r => r.stage === stage ? new Promise(resolve => pending.push({ r, resolve })) : r });
    await localV9(h); if (stage === 'placed') await placedV9(h);
    assert.ok(pending.length);
    if (change === 'version') {
      for (const renderer_version of [v8Profile, v9Profile]) {
        h.card.props = { ...h.card.props, display: { ...h.card.props.display, preview: { ...h.card.props.display.preview, renderer_version } } };
        h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
      }
    }
    if (change === 'token') { h.bind({}); h.bind(h.token); }
    if (change === 'node') { const value = h.card.textNodes.get(0); h.card.textNodes.set(0, { ...value, value: { tag: 99 } }); }
    if (change === 'generation') h.card.state.measurement = { ...h.card.state.measurement, generation: Object.freeze({}) };
    if (change === 'canvas') h.card.canvasNode = { tag: 90002 };
    if (change === 'unmount') h.card.componentWillUnmount();
    const state = h.card.state.measurement;
    pending.forEach(p => p.resolve(p.r)); await tickV9();
    assert.equal(h.card.state.measurement, state, `${stage}/${change}`); assert.equal(h.fit(), undefined);
    assert.notEqual(h.card.state.measurement.phase, 'native_checked');
  }
});

test('v9 local, frame-wait, placed and queued adoption all use the original eight-second deadline', async () => {
  for (const boundary of ['local', 'frames', 'placed', 'queued']) {
    const pending = [], stage = boundary === 'local' ? 'local' : 'placed';
    const h = v9Harness({ inspect: r => r.stage === stage && boundary !== 'frames'
      ? new Promise(resolve => pending.push({ r, resolve })) : r });
    await localV9(h);
    if (boundary !== 'local' && boundary !== 'frames') await placedV9(h);
    let apply, updates;
    if (boundary === 'queued') {
      updates = []; apply = h.card.setState.bind(h.card); h.card.setState = v => updates.push(v);
      pending.forEach(p => p.resolve(p.r)); await tickV9(); assert.equal(updates.length, 1);
    }
    h.now(NOW + 8000);
    if (boundary === 'frames') { h.flushFrame(); h.flushFrame(); }
    else if (boundary !== 'queued') pending.forEach(p => p.resolve(p.r));
    else { h.card.setState = apply; updates.forEach(update => apply(update)); }
    await tickV9();
    for (const timer of [...h.timers.values()]) timer();
    assert.equal(h.fit(), undefined); assert.notEqual(h.card.state.measurement.phase, 'native_checked');
    assert.equal(h.card.deadline.expiresAt, NOW + 8000);
  }
});

test('v9 completed fit retains the deadline and a later layout cannot acquire another budget', async () => {
  const h = v9Harness(); await localV9(h); await placedV9(h);
  const fit = h.fit(), deadline = h.card.deadline; h.now(NOW + 9000);
  assert.equal(fit.isCurrent(h.card.props.display.preview, h.token), true);
  h.resize(360); assert.equal(fit.isCurrent(h.card.props.display.preview, h.token), false);
  assert.equal(h.card.deadline, deadline); assert.equal(deadline.expiresAt, NOW + 8000);
  assert.equal(h.card.state.measurement.phase, 'unavailable');
});

test('v9 reentrant fit revocation cannot invalidate the replacement preview', async () => {
  let h, replace = false;
  h = v9Harness({ onFit: (next, previous) => { if (!next && previous && replace) h.bind({}); } });
  await localV9(h); await placedV9(h); assert.ok(h.fit()); replace = true;
  h.card.invalidatePlacement();
  assert.equal(h.card.state.measurement.phase, 'planning'); assert.equal(h.fit(), undefined);
});


test('v9 refuses fit publication when final preview integrity checks cross the original deadline', async () => {
  const h = v9Harness(); await localV9(h);
  const prepareCard = h.context.preparePieceNativeCard;
  h.context.preparePieceNativeCard = props => {
    const value = prepareCard(props);
    if (h.card.state.measurement.phase === 'native_checked' && props.display && props.display !== h.card.props.display) h.now(NOW + 8000);
    return value;
  };
  await placedV9(h);
  assert.equal(h.fit(), undefined); assert.equal(h.card.state.measurement.reason, 'measurement_timeout');
  assert.equal(h.card.deadline.expiresAt, NOW + 8000);
});

// The containment contract carries three independently named footprints.
// These bridge doubles test selection/lifecycle; native/RN suites test paint fidelity.
const containmentProfile = 'piece.rn_native_preview.containment.prototype.v1';
const containmentSample = (...args) => ({ ...v9Sample(...args), renderer_version: containmentProfile });
const containmentHarness = options => fitHarness({ ...options, version: containmentProfile,
  packet: options?.packet ?? containmentSample() });
const unionComponents = components => [Math.min(...Object.values(components).map(rect => rect[0])),
  Math.min(...Object.values(components).map(rect => rect[1])), Math.max(...Object.values(components).map(rect => rect[2])),
  Math.max(...Object.values(components).map(rect => rect[3]))];
const withComponent = (wire, component, rect) => {
  const component_inks = { ...wire.component_inks, [component]: rect };
  return { ...wire, component_inks, ink: unionComponents(component_inks) };
};
const containmentWire = () => {
  const component_inks = { direct: [96, 10, 596, 60], native: [95, 9, 597, 61], layer: [96, 8, 598, 62] };
  return { ...v9Wire(), version: 'piece.native_selected_line.v3', native_raster_scale: 3,
    component_inks, ink: unionComponents(component_inks) };
};
async function localContainment(h) {
  await prepare(h); layoutV9(h); await tickV9(); h.flushFrame(); h.flushFrame(); await tickV9();
}
async function placedContainment(h) { await placedV9(h); }

test('containment profile preserves B9 v5 and closes saved, export and Android without replacing v9', async () => {
  const h = containmentHarness(), old = v9Harness();
  primeNextFont(h); primeNextFont(old); await prepare(h); await prepare(old);
  assert.equal(h.PIECE_NATIVE_PREVIEW_CONTAINMENT_V1_VERSION, containmentProfile);
  assert.equal(h.input().candidateProfile, containmentProfile);
  assert.deepEqual(copy(h.card.state.measurement.plan), copy(old.card.state.measurement.plan));
  assert.deepEqual(h.candidateCalls, old.candidateCalls);
  assert.notEqual(h.input().key, old.input().key);
  assert.equal(h.preparePieceNativeCard({ display: display(containmentSample()), exportCanvas: true }), null);
  assert.equal(h.preparePieceNativeSavedDisplay({ ...savedSample(), renderer_version: containmentProfile }), null);
  assert.equal(h.readPieceSelectedLineV2Inspection(v9Wire(), v9Expected()).version, 'piece.native_selected_line.v2');
  assert.throws(() => h.readPieceSelectedLineV2Inspection(containmentWire(), v9Expected()), /UNAVAILABLE/);
  assert.throws(() => h.readPieceSelectedLineV3Inspection(v9Wire(), v9Expected()), /UNAVAILABLE/);
  h.Platform.OS = 'android'; assert.equal(h.preparePieceNativePreview(display(containmentSample())), null);
});

test('containment decoder requires all twenty closed fields and the original identity and geometry checks', () => {
  const h = rawHarness(), expected = v9Expected(), wire = containmentWire();
  assert.equal(Object.keys(wire).length, 20);
  assert.equal(h.readPieceSelectedLineV3Inspection(wire, expected).version, 'piece.native_selected_line.v3');
  for (const key of Object.keys(wire)) {
    const missing = containmentWire(); delete missing[key];
    assert.throws(() => h.readPieceSelectedLineV3Inspection(missing, expected), /UNAVAILABLE/, key);
  }
  for (const mutate of [r => ({ ...r, extra: true }), r => ({ ...r, version: 'piece.native_selected_line.v2' }),
    r => ({ ...r, platform: 'android' }), r => ({ ...r, stage: 'placed' }), r => ({ ...r, tag: 99 }),
    r => ({ ...r, canvas_tag: 999 }), r => ({ ...r, raster_scale: 3 }), r => ({ ...r, snapshot_token: '' }),
    r => ({ ...r, canvas_frame: [0, 96, 1079, r.height] }), r => ({ ...r, content_frame: [0, 0, 0, 75] }),
    r => ({ ...r, independent_metrics_f64le: selectedBytes([500, 0, 0, 500, Infinity]) })]) {
    assert.throws(() => h.readPieceSelectedLineV3Inspection(mutate(containmentWire()), expected), /UNAVAILABLE/);
  }
});

test('containment decoder validates each component and finite positive native scale without treating it as logical scale', () => {
  const h = rawHarness(), expected = v9Expected();
  for (const scale of [1, 2, 3]) assert.equal(h.readPieceSelectedLineV3Inspection(
    { ...containmentWire(), native_raster_scale: scale }, expected).nativeRasterScale, scale);
  for (const scale of [0, -1, NaN, Infinity, -Infinity, null, '3']) assert.throws(() =>
    h.readPieceSelectedLineV3Inspection({ ...containmentWire(), native_raster_scale: scale }, expected), /UNAVAILABLE/);
  for (const component of ['direct', 'native', 'layer']) {
    const missing = containmentWire(); delete missing.component_inks[component];
    assert.throws(() => h.readPieceSelectedLineV3Inspection(missing, expected), /UNAVAILABLE/);
    for (const rect of [null, [], [0, 0, 1], [0, 0, 1, 1, 2], [0, 0, 0, 1], [1, 0, 0, 1],
      [0, 0, 1, 0], [0, NaN, 1, 1], [0, 0, Infinity, 1], [0, 0, '1', 1]]) {
      const wire = containmentWire(); wire.component_inks[component] = rect;
      assert.throws(() => h.readPieceSelectedLineV3Inspection(wire, expected), /UNAVAILABLE/, component);
    }
  }
  for (const components of [null, [], { ...containmentWire().component_inks, extra: [0, 0, 1, 1] }]) {
    assert.throws(() => h.readPieceSelectedLineV3Inspection({ ...containmentWire(), component_inks: components }, expected), /UNAVAILABLE/);
  }
});

test('containment union rejects omitted overhang and even a one-ULP forged edge in either direction', () => {
  const h = rawHarness(), expected = v9Expected(), wire = containmentWire();
  assert.deepEqual(copy(h.readPieceSelectedLineV3Inspection(wire, expected).ink), [95, 8, 598, 62]);
  for (let edge = 0; edge < 4; edge++) for (const delta of [-1, 1]) {
    const forged = containmentWire(), bits = Buffer.alloc(8); bits.writeDoubleLE(forged.ink[edge]);
    bits.writeBigUInt64LE(bits.readBigUInt64LE() + BigInt(delta)); forged.ink[edge] = bits.readDoubleLE();
    assert.throws(() => h.readPieceSelectedLineV3Inspection(forged, expected), /UNAVAILABLE/, `${edge}/${delta}`);
  }
  for (const component of ['direct', 'native', 'layer']) {
    const forged = containmentWire(); forged.component_inks[component][2] = 599;
    assert.throws(() => h.readPieceSelectedLineV3Inspection(forged, expected), /UNAVAILABLE/, component);
  }
});

test('containment evidence owns frozen component copies instead of retaining mutable bridge arrays', () => {
  const h = rawHarness(), wire = containmentWire(), result = h.readPieceSelectedLineV3Inspection(wire, v9Expected());
  assert.ok(Object.isFrozen(result)); assert.ok(Object.isFrozen(result.componentInks)); assert.ok(Object.isFrozen(result.ink));
  for (const key of ['direct', 'native', 'layer']) {
    assert.ok(Object.isFrozen(result.componentInks[key]));
    const before = [...result.componentInks[key]]; wire.component_inks[key][0] = 999;
    assert.deepEqual(copy(result.componentInks[key]), before);
  }
});

test('containment placed evidence binds native scale, v3 local snapshot, node, canvas, token and independent values', () => {
  const h = rawHarness(), local = h.readPieceSelectedLineV3Inspection(containmentWire(), v9Expected());
  const frame = [-0.25, 500.5, 1080, 75 + 1 / 3], expected = { ...v9Expected(), stage: 'placed', local, canvasFrame: frame };
  const wire = { ...containmentWire(), stage: 'placed', canvas_frame: frame };
  assert.equal(h.readPieceSelectedLineV3Inspection(wire, expected).stage, 'placed');
  // A final subpixel-phase footprint may change; the local component values are not a stale raster proxy.
  assert.equal(h.readPieceSelectedLineV3Inspection(withComponent(wire, 'layer', [94.25, 7.5, 598.25, 62.5]), expected).stage, 'placed');
  for (const mutate of [r => ({ ...r, native_raster_scale: 2 }), r => ({ ...r, snapshot_token: 'other' }),
    r => ({ ...r, tag: 2 }), r => ({ ...r, canvas_tag: 10002 }),
    r => ({ ...r, canvas_frame: [0.5, 500.5, 1080, 75 + 1 / 3] }), r => ({ ...r, content_frame: [95, 0, 888, 75 + 1 / 3] }),
    r => ({ ...r, independent_metrics_f64le: selectedBytes([21, 0, -40, 20, 10]) })]) {
    assert.throws(() => h.readPieceSelectedLineV3Inspection(mutate(wire), expected), /UNAVAILABLE/);
  }
  for (const localChange of [{ ...local, version: 'piece.native_selected_line.v2' }, { ...local, stage: 'placed' },
    h.readPieceSelectedLineV2Inspection(v9Wire(), v9Expected()), undefined]) {
    assert.throws(() => h.readPieceSelectedLineV3Inspection(wire, { ...expected, local: localChange }), /UNAVAILABLE/);
  }
});

test('containment bridge sends exactly four fields and refuses expiry before dispatch or after a native reply', async () => {
  const h = rawHarness(), calls = [], expected = { ...v9Expected(), canvasNode: { tag: 10001 }, expiresAt: NOW + 8000 };
  h.NativeModules.PieceTextMetrics.inspectSelectedLineV3 = async (tag, text, size, request) => {
    calls.push({ tag, text, size, request }); return containmentWire();
  };
  const local = await h.inspectPieceSelectedLineV3({ tag: 1 }, expected);
  assert.deepEqual(Object.keys(calls[0].request).sort(), ['canvas_tag', 'expires_at_ms', 'snapshot_token', 'stage']);
  assert.equal(calls[0].request.snapshot_token, null); assert.equal(calls[0].request.expires_at_ms, NOW + 8000);
  const frame = [0.25, 500.5, 1080, 75 + 1 / 3];
  h.NativeModules.PieceTextMetrics.inspectSelectedLineV3 = async (tag, text, size, request) => {
    calls.push({ tag, text, size, request }); return { ...containmentWire(), stage: 'placed', canvas_frame: frame };
  };
  await h.inspectPieceSelectedLineV3({ tag: 1 }, { ...expected, stage: 'placed', local, canvasFrame: frame });
  assert.equal(calls[1].request.snapshot_token, local.snapshotToken);
  h.now(NOW + 8000); const count = calls.length;
  await assert.rejects(() => h.inspectPieceSelectedLineV3({ tag: 1 }, expected), /UNAVAILABLE/);
  assert.equal(calls.length, count);
  h.now(NOW); h.NativeModules.PieceTextMetrics.inspectSelectedLineV3 = async () => { h.now(NOW + 8000); return containmentWire(); };
  await assert.rejects(() => h.inspectPieceSelectedLineV3({ tag: 1 }, expected), /UNAVAILABLE/);
});

test('containment waits two frames at each stage and publishes fit only after every placed result', async () => {
  const pending = [], h = containmentHarness({ inspect: r => r.stage === 'placed'
    ? new Promise(resolve => pending.push({ r, resolve })) : r });
  const deadline = h.card.deadline; await prepare(h); layoutV9(h); await tickV9();
  assert.equal(h.nativeCalls.length, 0); assert.equal(h.fit(), undefined);
  h.flushFrame(); await tickV9(); assert.equal(h.nativeCalls.length, 0);
  h.flushFrame(); await tickV9(); assert.equal(h.card.state.measurement.phase, 'positioning');
  assert.equal(h.find('piece-logical-canvas').props.style.opacity, 0); assert.equal(h.fit(), undefined);
  const localCalls = h.nativeCalls.length; h.render(); layoutV9(h);
  h.flushFrame(); await tickV9(); assert.equal(h.nativeCalls.length, localCalls);
  h.flushFrame(); await tickV9(); assert.equal(pending.length, h.drawing().blocks.length + 1);
  pending.slice(1).reverse().forEach(p => p.resolve(p.r)); await tickV9(); assert.equal(h.fit(), undefined);
  pending[0].resolve(pending[0].r); await tickV9();
  assert.equal(h.card.state.measurement.phase, 'native_checked'); assert.ok(h.fit());
  assert.equal(h.fit().isCurrent(h.card.props.display.preview, h.token), true);
  assert.equal(h.fit().isCurrent(h.card.props.display.preview, {}), false);
  assert.ok(h.nativeCalls.every(call => call.method === 'inspectSelectedLineV3'));
  assert.equal(h.card.deadline, deadline); assert.equal(deadline.expiresAt, NOW + 8000);
  assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
});

test('containment local placement uses native/layer overhang while retaining unchanged Text and branding styles', async () => {
  const h = containmentHarness({ packet: containmentSample('quote'), inspect: r => r.font_size === 28 ? r
    : withComponent(withComponent(r, 'native', [96, 9, 597, 60]), 'layer', [96, 9, 597, 60]) });
  await prepare(h); const before = copy(h.find('piece-visual-block-0').props.style);
  await localContainment(h);
  const offset = h.card.state.measurement.rowOffsets[0], lineHeight = h.card.state.measurement.plan.lineHeight;
  assert.deepEqual(copy(offset), { x: (h.input().contentWidth - 501) / 2, y: (lineHeight - 51) / 2 - 9, width: 501, height: 51 });
  await placedContainment(h); assert.equal(h.card.state.measurement.phase, 'native_checked'); assert.ok(h.fit());
  assert.deepEqual(copy(h.find('piece-visual-block-0').props.style), before);
  const branding = h.find(`piece-visual-block-${h.drawing().blocks.length}`).props.style;
  assert.equal(branding.fontSize, 28); assert.equal(branding.lineHeight, 40); assert.equal(branding.opacity, 0.8);
});

test('verified containment body overflow advances the original catalog and the next font can fit without a new deadline', async () => {
  for (const failure of ['own-view', 'line-height', 'placed-margin']) {
    const h = containmentHarness({ inspect: r => r.font_size !== 48 ? r : failure === 'own-view'
      ? withComponent(r, 'native', [-Number.MIN_VALUE, 10, 596, 60]) : failure === 'line-height'
      ? withComponent(r, 'native', [96, 0, 596, nextDouble(75)]) : r.stage === 'placed'
      ? withComponent(r, 'layer', [95.49, 10, 596, 60]) : r });
    const deadline = h.card.deadline; await localContainment(h);
    if (h.card.state.measurement.phase === 'positioning') await placedContainment(h);
    assert.equal(h.card.state.measurement.phase, 'planning', failure); assert.equal(h.card.state.measurement.sizeIndex, 1);
    assert.equal(h.card.deadline, deadline); assert.equal(h.fit(), undefined);
    await localContainment(h); await placedContainment(h);
    assert.equal(h.card.state.measurement.phase, 'native_checked', failure); assert.equal(h.card.state.measurement.sizeIndex, 1);
    assert.equal(h.candidateCalls.at(-1).fontSize, 44); assert.ok(h.fit()); assert.equal(h.card.deadline, deadline);
    assert.deepEqual(h.card.props.display.preview.content_payload.body_blocks, containmentSample().content_payload.body_blocks);
  }
});

test('branding containment overflow exhausts body candidates without shrinking branding or renewing the budget', async () => {
  const h = containmentHarness({ inspect: r => r.font_size === 28 ? withComponent(r, 'layer', [0, 0, 100, nextDouble(40)]) : r });
  const deadline = h.card.deadline, sizes = [...h.input().sizes];
  for (let i = 0; i < sizes.length; i++) {
    assert.equal(h.card.state.measurement.sizeIndex, i); await localContainment(h);
    assert.equal(h.card.deadline, deadline); assert.equal(h.fit(), undefined);
    assert.notEqual(h.card.state.measurement.phase, 'native_checked');
    assert.ok(h.nativeCalls.filter(call => call.text === 'Cocolon').every(call => call.fontSize === 28));
  }
  assert.equal(h.card.state.measurement.phase, 'unavailable'); assert.equal(h.card.state.measurement.reason, 'native_ink_overflow');
  assert.deepEqual([...new Set(h.candidateCalls.map(call => call.fontSize))], sizes);
  assert.equal(deadline.expiresAt, NOW + 8000);
});

test('containment missing inspector, native rejection and malformed component never fall back or request a smaller font', async () => {
  for (const failure of ['missing', 'rejected', 'malformed']) {
    const h = containmentHarness({ inspect: r => failure === 'rejected' ? Promise.reject(new Error('PRIVATE_NATIVE_FAILURE'))
      : failure === 'malformed' ? { ...r, component_inks: { ...r.component_inks, layer: [0, 0, 0, 0] } } : r });
    if (failure === 'missing') delete h.NativeModules.PieceTextMetrics.inspectSelectedLineV3;
    await localContainment(h);
    assert.equal(h.card.state.measurement.phase, 'unavailable', failure);
    assert.equal(h.card.state.measurement.reason, 'native_measurement_unavailable'); assert.equal(h.card.state.measurement.sizeIndex, 0);
    assert.equal(h.fit(), undefined); assert.equal(JSON.stringify(h.card.state).includes('PRIVATE'), false);
    assert.ok(h.nativeCalls.every(call => call.method === 'inspectSelectedLineV3'));
    assert.ok(h.candidateCalls.every(call => call.fontSize === 48));
  }
});

test('containment pending evidence cannot survive token, node, generation, canvas, version or unmount replacement', async () => {
  for (const stage of ['local', 'placed']) for (const change of ['token', 'node', 'generation', 'canvas', 'version', 'unmount']) {
    const pending = [], h = containmentHarness({ inspect: r => r.stage === stage
      ? new Promise(resolve => pending.push({ r, resolve })) : r });
    await localContainment(h); if (stage === 'placed') await placedContainment(h); assert.ok(pending.length);
    if (change === 'token') { h.bind({}); h.bind(h.token); }
    if (change === 'node') { const value = h.card.textNodes.get(0); h.card.textNodes.set(0, { ...value, value: { tag: 99 } }); }
    if (change === 'generation') h.card.state.measurement = { ...h.card.state.measurement, generation: Object.freeze({}) };
    if (change === 'canvas') h.card.canvasNode = { tag: 90002 };
    if (change === 'version') {
      h.card.props = { ...h.card.props, display: { ...h.card.props.display, preview: { ...h.card.props.display.preview, renderer_version: v9Profile } } };
      h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
    }
    if (change === 'unmount') h.card.componentWillUnmount();
    const state = h.card.state.measurement; pending.forEach(p => p.resolve(p.r)); await tickV9();
    assert.equal(h.card.state.measurement, state, `${stage}/${change}`); assert.equal(h.fit(), undefined);
    assert.notEqual(state.phase, 'native_checked');
  }
});

test('containment frame waits, native replies and queued adoption share the original eight-second expiry', async () => {
  for (const boundary of ['local-frames', 'local-reply', 'placed-frames', 'placed-reply', 'queued']) {
    const stage = boundary.startsWith('local') ? 'local' : 'placed', pending = [];
    const h = containmentHarness({ inspect: r => r.stage === stage && !boundary.endsWith('frames')
      ? new Promise(resolve => pending.push({ r, resolve })) : r });
    const deadline = h.card.deadline; await prepare(h); layoutV9(h); await tickV9();
    if (boundary !== 'local-frames') { h.flushFrame(); h.flushFrame(); await tickV9(); }
    if (boundary.startsWith('placed') || boundary === 'queued') {
      h.render(); layoutV9(h);
      if (boundary !== 'placed-frames') { h.flushFrame(); h.flushFrame(); await tickV9(); }
    }
    let apply, updates;
    if (boundary === 'queued') {
      updates = []; apply = h.card.setState.bind(h.card); h.card.setState = value => updates.push(value);
      pending.forEach(p => p.resolve(p.r)); await tickV9(); assert.equal(updates.length, 1);
    }
    h.now(NOW + 8000);
    if (boundary.endsWith('frames')) { h.flushFrame(); h.flushFrame(); }
    else if (boundary === 'queued') { h.card.setState = apply; updates.forEach(update => apply(update)); }
    else pending.forEach(p => p.resolve(p.r));
    await tickV9(); for (const timer of [...h.timers.values()]) timer();
    assert.equal(h.fit(), undefined, boundary); assert.notEqual(h.card.state.measurement.phase, 'native_checked');
    assert.equal(h.card.deadline, deadline); assert.equal(deadline.expiresAt, NOW + 8000);
  }
});

test('containment final fit is synchronously revoked by changed placement and cannot acquire another budget', async () => {
  const h = containmentHarness(); await localContainment(h); await placedContainment(h);
  const fit = h.fit(), deadline = h.card.deadline; assert.ok(fit);
  const m = h.card.state.measurement, ticket = { key: m.key, sizeIndex: m.sizeIndex, generation: m.generation };
  const updates = [], apply = h.card.setState.bind(h.card); h.card.setState = value => updates.push(value);
  h.card.notePlacement(ticket, 'composition', { x: 96, y: 97, width: 888, height: m.plan.totalHeight });
  assert.equal(fit.isCurrent(h.card.props.display.preview, h.token), false);
  h.card.setState = apply; updates.forEach(update => apply(update));
  assert.equal(h.card.state.measurement.phase, 'unavailable'); assert.equal(h.card.deadline, deadline);
  h.now(NOW + 9000); h.resize(360); assert.equal(h.card.deadline, deadline); assert.equal(deadline.expiresAt, NOW + 8000);
});

test('containment current-fit reads reject the exact original expiry and a replacement deadline object', async () => {
  for (const change of ['expired', 'deadline-replaced']) {
    const h = containmentHarness(); await localContainment(h); await placedContainment(h);
    const fit = h.fit(), preview = h.card.props.display.preview, deadline = h.card.deadline;
    assert.ok(fit); assert.equal(fit.isCurrent(preview, h.token), true);
    h.now(NOW + 7999); assert.equal(fit.isCurrent(preview, h.token), true);
    const calls = h.nativeCalls.length;
    if (change === 'expired') h.now(NOW + 8000);
    else h.card.deadline = { ...deadline };
    assert.equal(fit.isCurrent(preview, h.token), false, change);
    assert.equal(h.nativeCalls.length, calls, 'reading the handle performs no new inspection');
    assert.equal(deadline.expiresAt, NOW + 8000);
  }
});


// The v2 containment profile is distinct from the unadopted v1/native-v3.
// Native doubles exercise the JS boundary only; they do not prove paint fidelity.
const outputContainmentProfile = 'piece.rn_native_preview.containment.prototype.v2';
const outputContainmentSample = (...args) => ({ ...v9Sample(...args), renderer_version: outputContainmentProfile });
const outputContainmentHarness = options => fitHarness({ ...options, version: outputContainmentProfile,
  packet: options?.packet ?? outputContainmentSample() });
const outputContainmentWire = () => ({ ...containmentWire(), version: 'piece.native_selected_line.v4', snapshot_token: 'v4-snapshot-1' });
const outputDeadline = (start = 0) => ({ profile: outputContainmentProfile, startedAt: NOW,
  expiresAt: NOW + 8000, monotonicStartedAt: start });

const bitmapProfile = 'piece.rn_bitmap_preview.prototype.v1';
const androidBitmapProfile = 'piece.rn_android_bitmap_preview.prototype.v1';
function bitmapBodyTop(request) {
  const slack = request.content_height - request.total_height;
  const offset = { top: 0, bottom: slack }[request.text_position] ?? slack / 2;
  return request.margin + offset;
}

function bitmapReply(request) {
  let top = bitmapBodyTop(request);
  return { version: 'piece.native_bitmap_canvas.v1', profile: bitmapProfile, platform: 'ios',
    canvas_tag: request.canvas_tag, preview_key: request.preview_key, binding_token: request.binding_token,
    width: request.width, height: request.height, raster_scale: 1, checked: true, overflow: false,
    artifact_token: `bitmap-${request.binding_token}`, rows: request.rows.map(row => {
      const brand = row.kind === 'branding', l = brand ? 100 : request.margin + 2, t = 10, r = l + 200, b = brand ? 30 : 50;
      const width = Math.max(row.line_width, r - (brand ? 0 : request.margin)) - Math.min(0, l - (brand ? 0 : request.margin));
      const p = brand ? [request.margin, request.height - request.margin - request.branding_zone]
        : [request.alignment === 'right' ? request.content_width - width
          : request.alignment === 'center' ? (request.content_width - width) / 2 : 0,
        top + (request.line_height - (b - t)) / 2 - t];
      if (!brand) top += request.line_height + row.gap_after;
      return { tag: row.tag, font_size: row.font_size, width: row.width, height: row.height,
        utf16_length: row.text.length, boundaries: [0, ...[...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(row.text)].map(s => s.index + s.segment.length)],
        line_ends: [row.text.length], glyph_check: 'no_missing_observed', independent_metrics_f64le: selectedBytes([row.line_width, 0, -40, row.line_width, 10]),
        local_ink: [l, t, r, b], origin: p, ink: [l + p[0], Math.ceil(t + p[1]), r + p[0], Math.floor(b + p[1])], kind: row.kind };
    }) };
}
function bitmapHarness(reply = value => value, options = {}) {
  const h = fitHarness({ version: bitmapProfile, ...options }), calls = [], releases = [];
  h.context.NativeModules.PieceTextMetrics.renderBitmapCanvas = async request => {
    calls.push(request); return reply(bitmapReply(request), request);
  };
  h.context.NativeModules.PieceTextMetrics.releaseBitmapCanvas = (tag, token) => releases.push({ tag, token });
  return { ...h, bitmapCalls: calls, bitmapReleases: releases };
}

test('explicit iOS bitmap identity shares preview/saved/export drawing while preserving old readers', async () => {
  const version = 'piece.rn_bitmap_renderer.ios.v1';
  for (const format of ['short_essay', 'quote', 'declaration']) for (const ratio of ['4:5', '9:16']) {
    const p = { ...sample(format, ratio), renderer_version: version }, h = bitmapHarness(v => v, { packet: copy(p), version });
    const saved = { ...savedSample(p), renderer_version: version };
    const input = h.preparePieceNativeSavedDisplay(saved), previewInput = h.input();
    const body = v => { const x = copy(v); delete x.key; return x; };
    assert.deepEqual(body(input), body(previewInput)); assert.notEqual(input.key, previewInput.key);
    assert.equal(input.candidateProfile, bitmapProfile); assert.equal(input.rendererVersion, version);
    assert.deepEqual(copy(h.preparePieceNativeCard({ savedRecord: saved, exportCanvas: true })),copy(input));
    assert.equal(h.preparePieceNativeSavedDisplay({ ...saved, renderer_version: bitmapProfile }), null);
    h.context.Platform.OS = 'android'; assert.equal(h.preparePieceNativeSavedDisplay(saved), null);
    assert.equal(h.preparePieceNativePreview(display(p)), null);
    assert.equal(h.isPieceBitmapSaveAdmitted(p, h.token), false); h.card.componentWillUnmount();
  }
});
test('a saved Piece uses the same gradient, typography, and placement in preview, detail and export drawing', async () => {
  const version = 'piece.rn_bitmap_renderer.ios.v2';
  const h = bitmapHarness(v => v, { version });
  const p = sample('short_essay', '4:5', 'sage_paper');
  p.renderer_version = version;
  p.plan_capabilities.theme_ids = copy(h.context.PIECE_STYLE_THEME_IDS);
  p.plan_capabilities.font_style_ids = ['system_readable', 'serif_readable'];
  p.plan_capabilities.text_color_ids = ['neutral_ink'];
  p.plan_capabilities.text_alignments = ['left', 'center'];
  p.plan_capabilities.text_sizes = ['small', 'standard', 'large'];
  p.plan_capabilities.background_styles = ['solid', 'gradient'];
  p.visual_recipe.theme.background_style = 'gradient';
  p.visual_recipe.font_style = { font_style_id: 'serif_readable', font_style_version: 1,
    text_color_id: 'neutral_ink', text_alignment: 'center', text_size: 'large' };
  p.visual_recipe_hash = hash(JSON.stringify(canonical(p.visual_recipe)));
  const saved = { ...savedSample(p), renderer_version: version };
  const bridge = h.context.NativeModules.PieceTextMetrics;
  try {
    assert.equal(h.preparePieceNativeSavedDisplay(saved), null, 'a bridge without Mincho cannot substitute a system font');
    bridge.bitmapRendererVersion = version;
    bridge.visualStyleVersion = 'piece.visual_style.v1';
    assert.equal(h.preparePieceNativeSavedDisplay(saved), null, 'an older bridge cannot substitute a solid backdrop');
    bridge.gradientBackdropVersion = 'piece.gradient_backdrop.v1';
    const input = h.preparePieceNativePreview(display(p));
    const detail = h.preparePieceNativeSavedDisplay(saved);
    const exported = h.preparePieceNativeCard({ savedRecord: saved, exportCanvas: true });
    assert.equal(input.fontFamily, 'HiraMinProN-W3');
    assert.equal(input.colors.canvas, '#E5EEE0');
    assert.equal(input.colors.text, '#334155');
    assert.equal(input.alignment, 'center');
    assert.deepEqual(copy(input.backgroundGradient), { start: '#E5EEE0', end: '#F5F8F0' });
    assert.deepEqual(copy(input.sizes), [52, 48, 44, 40, 36]);
    const withoutKey = value => { const result = copy(value); delete result.key; return result; };
    assert.deepEqual(withoutKey(detail), withoutKey(input));
    assert.deepEqual(copy(exported), copy(detail));
    h.card.props = { ...h.card.props, display: display(p) };
    h.bind(h.token);
    await finishBitmap(h);
    assert.equal(h.card.state.measurement.phase, 'native_checked');
    assert.deepEqual(copy(h.bitmapCalls.at(-1).gradient_backdrop), { tag: 10003, start: '#E5EEE0', end: '#F5F8F0' });
    const rows = h.bitmapCalls.at(-1).rows;
    assert.equal(h.bitmapCalls.at(-1).alignment, 'center');
    assert.ok(rows.filter(row => row.kind === 'body').every(row => row.font_size === 52));
    assert.ok(rows.filter(row => row.kind === 'body').every(row => row.font_family === 'HiraMinProN-W3'));
    assert.equal(rows.at(-1).kind, 'branding');
    assert.ok(!Object.hasOwn(rows.at(-1), 'font_family'));
  } finally { h.card.componentWillUnmount(); }
});
test('the expanded appearance reaches the same native inputs for preview, saved detail and PNG export', async () => {
  const version = 'piece.rn_bitmap_renderer.ios.v2';
  const p = sample('short_essay', '9:16', 'sage_paper');
  p.renderer_version = version;
  const h = bitmapHarness(value => value, { version });
  Object.assign(p.plan_capabilities, { theme_ids: copy(h.context.PIECE_STYLE_THEME_IDS),
    font_style_ids: ['system_readable', 'serif_readable'], text_color_ids: ['neutral_ink'],
    text_alignments: ['left', 'center'], text_sizes: ['small', 'standard', 'large'],
    background_styles: ['solid', 'gradient', 'color_bands', 'color_wash', 'dot_pattern', 'stripe_pattern'],
    frame_styles: ['none', 'line', 'double_line'], accent_styles: ['none', 'top_rule', 'corner_marks'] });
  Object.assign(p.visual_recipe.theme, { background_style: 'dot_pattern', frame_style: 'double_line', accent_style: 'corner_marks' });
  p.visual_recipe_hash = hash(JSON.stringify(canonical(p.visual_recipe)));
  const saved = { ...savedSample(p), renderer_version: version };
  const bridge = h.context.NativeModules.PieceTextMetrics;
  Object.assign(bridge, { bitmapRendererVersion: version, visualStyleVersion: 'piece.visual_style.v1',
    gradientBackdropVersion: 'piece.gradient_backdrop.v1' });
  try {
    assert.equal(h.preparePieceNativePreview(display(p)), null, 'only the new native bridge can draw a patterned recipe');
    assert.equal(h.preparePieceNativeSavedDisplay(saved), null);
    bridge.appearanceBackdropVersion = 'piece.appearance_backdrop.v1';
    const preview = h.preparePieceNativePreview(display(p));
    const detail = h.preparePieceNativeSavedDisplay(saved);
    const exported = h.preparePieceNativeCard({ savedRecord: saved, exportCanvas: true });
    const withoutKey = value => { const result = copy(value); delete result.key; return result; };
    assert.deepEqual(withoutKey(preview), withoutKey(detail));
    assert.deepEqual(copy(detail), copy(exported));
    const appearance = { background_style: 'dot_pattern', colors: ['#E5EEE0', '#D2DCCE'],
      ink: '#4C674B', frame_style: 'double_line', accent_style: 'corner_marks' };
    assert.deepEqual(copy(preview.appearanceBackdrop), appearance);
    assert.equal(preview.backgroundGradient, undefined);
    h.card.props = { ...h.card.props, display: display(p) };
    h.bind(h.token);
    await finishBitmap(h);
    assert.equal(h.card.state.measurement.phase, 'native_checked');
    assert.deepEqual(copy(h.bitmapCalls.at(-1).appearance_backdrop), { tag: 10003, ...appearance });
    assert.equal(h.bitmapCalls.at(-1).gradient_backdrop, undefined);

    p.plan_capabilities.custom_colors = true;
    p.visual_recipe.theme.background_color = '#182745';
    p.visual_recipe.font_style.text_color = '#FAF1DF';
    p.visual_recipe_hash = hash(JSON.stringify(canonical(p.visual_recipe)));
    const customSaved = { ...savedSample(p), renderer_version: version };
    const customPreview = h.preparePieceNativePreview(display(p));
    const customExport = h.preparePieceNativeCard({ savedRecord: customSaved, exportCanvas: true });
    assert.deepEqual(withoutKey(customPreview), withoutKey(customExport));
    assert.equal(customPreview.colors.text, '#FAF1DF');
    assert.equal(customPreview.colors.canvas, '#182745');
    assert.equal(customPreview.colors.branding, '#F1F5F9');
    assert.equal(customPreview.colors.vector_end, '#142039');
    assert.deepEqual(copy(customPreview.appearanceBackdrop.colors), ['#182745', '#2E3C57']);
    for (const backgroundColor of ['#000000', '#FFFFFF', '#010002', '#FDFEFE']) {
      p.visual_recipe.theme.background_color = backgroundColor;
      for (const backgroundStyle of ['gradient', 'color_bands', 'color_wash', 'dot_pattern', 'stripe_pattern']) {
        p.visual_recipe.theme.background_style = backgroundStyle;
        p.visual_recipe_hash = hash(JSON.stringify(canonical(p.visual_recipe)));
        const prepared = h.preparePieceNativePreview(display(p));
        assert.equal(prepared.appearanceBackdrop.colors[0], backgroundColor);
        assert.equal(new Set(prepared.appearanceBackdrop.colors).size, prepared.appearanceBackdrop.colors.length);
      }
    }
  } finally { h.card.componentWillUnmount(); }
});
test('the selected Piece text sizes keep the existing fit floor for a 420-grapheme body', () => {
  const { preview } = require('./native/piece-rn-canvas-fixtures.cjs')
    .find(value => value.name === 'essay_max420').props.display;
  const body = preview.content_payload.body_blocks[0];
  assert.equal([...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(body)].length, 420);
  const version = 'piece.rn_bitmap_renderer.ios.v2';
  const h = bitmapHarness(value => value, { version });
  const styles = { small: [44, 40, 36], standard: [48, 44, 40, 36], large: [52, 48, 44, 40, 36] };
  const results = new Map();
  try {
    for (const [style, sizes] of Object.entries(styles)) {
      const record = { ...savedSample(preview), renderer_version: version };
      record.visual_recipe.branding.branding_mode = 'required_subtle';
      if (style !== 'standard') record.visual_recipe.font_style.text_size = style;
      record.visual_recipe_hash = hash(JSON.stringify(canonical(record.visual_recipe)));
      const input = h.preparePieceNativeSavedDisplay(record);
      assert.deepEqual(copy(input.sizes), sizes);
      for (const [index, points] of input.sizes.entries()) {
        if (!results.has(points)) {
          const metrics = { ...candidateTable(body, points, points * .95), version: 'piece.native_candidates.v5' };
          results.set(points, h.planPieceMeasuredRows(input, index, [metrics]));
        }
        const plan = results.get(points);
        if (points > 36) assert.equal(plan, null);
        else {
          assert.equal(plan.groups[0].join(''), body);
          assert.ok(plan.totalHeight <= input.contentHeight);
        }
      }
    }
  } finally { h.card.componentWillUnmount(); }
});
test('Plus Piece uses distinct palettes and the same flower, right alignment and wider sizes in preview, detail and export', async () => {
  const fontSizes = {
    small_expanded: [38, 35, 32, 29],
    standard: [48, 44, 40, 36],
    large_expanded: [60, 54, 48, 44, 40, 36],
  };
  for (const platform of ['ios', 'android']) {
    const p = sample('short_essay', '4:5', 'deep_teal', 'off');
    const version = platform === 'ios' ? 'piece.rn_bitmap_renderer.ios.v2' : 'piece.rn_bitmap_renderer.android.v1';
    p.renderer_version = version;
    const h = platform === 'ios' ? bitmapHarness(value => value, { version })
      : androidBitmapHarness(undefined, sample(), { product: true });
    const { NativeModules, PIECE_THEME_COLORS, PIECE_PLUS_THEME_IDS, PIECE_PLUS_BACKGROUND_STYLES,
      PIECE_PLUS_TEXT_SIZES, PIECE_PLUS_TEXT_ALIGNMENTS } = h.context;
    const bridge = NativeModules.PieceTextMetrics;
    Object.assign(bridge, { bitmapRendererVersion: version, visualStyleVersion: 'piece.visual_style.v1',
      gradientBackdropVersion: 'piece.gradient_backdrop.v1', appearanceBackdropVersion: 'piece.appearance_backdrop.v1',
      layoutEditVersion: 'piece.layout_edit.v1' });
    p.quota.subscription_tier = 'plus';
    Object.assign(p.plan_capabilities, { theme_ids: copy(PIECE_PLUS_THEME_IDS), format_selection: 'automatic',
      font_style_ids: ['system_readable', 'serif_readable'], text_color_ids: [],
      text_alignments: copy(PIECE_PLUS_TEXT_ALIGNMENTS), text_sizes: copy(PIECE_PLUS_TEXT_SIZES),
      background_styles: copy(PIECE_PLUS_BACKGROUND_STYLES), frame_styles: [], accent_styles: [],
      custom_colors: false, line_spacing_ids: [], paragraph_spacing_ids: [], content_margin_ids: [], text_position_ids: [] });
    try {
      assert.equal(PIECE_PLUS_THEME_IDS.length, 13);
      assert.equal(new Set(PIECE_PLUS_THEME_IDS.map(id => PIECE_THEME_COLORS[id].surface)).size, 13);
      p.visual_recipe.theme.background_style = 'floral_pattern';
      p.visual_recipe.font_style.font_style_id = 'serif_readable';
      p.visual_recipe.font_style.text_alignment = 'right';
      p.visual_recipe_hash = hash(JSON.stringify(canonical(p.visual_recipe)));
      assert.equal(h.preparePieceNativeSavedDisplay({ ...savedSample(p), renderer_version: version }), null);
      bridge.plusEditorBackdropVersion = 'piece.plus_editor_backdrop.v1';
      for (const [size, sizes] of Object.entries(fontSizes)) {
        if (size === 'standard') delete p.visual_recipe.font_style.text_size;
        else p.visual_recipe.font_style.text_size = size;
        p.visual_recipe_hash = hash(JSON.stringify(canonical(p.visual_recipe)));
        const preview = h.preparePieceNativePreview(display(p));
        const saved = { ...savedSample(p), renderer_version: version };
        const detail = h.preparePieceNativeSavedDisplay(saved);
        const exported = h.preparePieceNativeCard({ savedRecord: saved, exportCanvas: true });
        assert.deepEqual(copy(preview.sizes), sizes);
        assert.equal(preview.fontFamily, platform === 'ios' ? 'HiraMinProN-W3' : 'serif');
        assert.equal(preview.alignment, 'right');
        assert.deepEqual(copy(preview.appearanceBackdrop), {
          background_style: 'floral_pattern', colors: ['#206968', '#438581'], ink: '#BFE9DB',
          frame_style: 'none', accent_style: 'none',
        });
        const { key, ...appearance } = copy(preview);
        assert.deepEqual({ ...copy(detail), key }, { ...appearance, key });
        assert.deepEqual(copy(detail), copy(exported));
      }
      if (platform === 'ios') {
        h.card.props = { ...h.card.props, display: display(p) };
        h.bind(h.token);
      } else h.replace(p);
      await finishBitmap(h);
      const request = platform === 'ios' ? h.bitmapCalls.at(-1) : h.calls.at(-1);
      assert.equal(h.card.state.measurement.phase, 'native_checked');
      assert.equal(request.alignment, 'right');
      assert.equal(request.appearance_backdrop.background_style, 'floral_pattern');
    } finally { h.card.componentWillUnmount(); }
  }
});
test('explicit bitmap admission verifies current closed artifact and bridge without drawing or replacing live fit', async () => {
  const h = bitmapHarness(v => v, { version: 'piece.rn_bitmap_renderer.ios.v1' });
  const p = h.card.props.display.preview;
  assert.equal(h.context.NativeModules.PieceTextMetrics.bitmapRendererVersion, undefined);
  assert.equal(h.supportsPieceBitmapCreation(), true);
  assert.equal(h.canRenderPieceSavedImage(p.renderer_version), true);
  assert.equal(h.isPieceBitmapSaveAdmitted(p, h.token), true);
  assert.equal(h.fit(), undefined, 'renderer eligibility alone is not mounted fit');
  const counts = [h.bitmapCalls.length, h.bitmapReleases.length, h.candidateCalls.length];
  for (let i=0;i<3;i++) assert.equal(h.isPieceBitmapSaveAdmitted(p,h.token),true);
  assert.deepEqual([h.bitmapCalls.length,h.bitmapReleases.length,h.candidateCalls.length],counts);
  for (const mutate of [v=>{v.renderer_version=bitmapProfile;},v=>{v.renderer_version='unknown';},
    v=>{v.piece_text+='x';},v=>{v.visual_recipe.theme.theme_id='unknown';},v=>{v.expires_at='2000-01-01T00:00:00Z';},v=>{v.extra=1;}]) {
    const value=copy(p);mutate(value);assert.equal(h.isPieceBitmapSaveAdmitted(value,h.token),false);
  }
  for(const token of [null,undefined,1,'token',[]])assert.equal(h.isPieceBitmapSaveAdmitted(p,token),false);
  const module=h.context.NativeModules.PieceTextMetrics;
  for(const name of ['measureExplorationCandidates','renderBitmapCanvas','releaseBitmapCanvas']){const old=module[name];delete module[name];assert.equal(h.supportsPieceBitmapCreation(),false);assert.equal(h.isPieceBitmapSaveAdmitted(p,h.token),false);module[name]=old;}
  const manager=h.context.UIManager.getViewManagerConfig;
  h.context.UIManager.getViewManagerConfig=()=>null;
  assert.equal(h.supportsPieceBitmapCreation(),false);
  assert.equal(h.canRenderPieceSavedImage(p.renderer_version), false);
  assert.equal(h.canRenderPieceSavedImage('piece.rn_native_preview.prototype.v3'), true);
  h.context.UIManager.getViewManagerConfig=()=>{throw Error('PRIVATE');};
  assert.equal(h.supportsPieceBitmapCreation(),false);
  assert.equal(h.isPieceBitmapSaveAdmitted(p,h.token),false);h.context.UIManager.getViewManagerConfig=manager;
  await finishBitmap(h);const fit=h.fit();assert.ok(fit);assert.equal(fit.isCurrent(p,h.token),true);
  assert.equal(fit.isCurrent({...p,renderer_version:bitmapProfile},h.token),false);
  h.now(NOW+8000);assert.equal(fit.isCurrent(p,h.token),false);h.card.componentWillUnmount();
});
test('saved explicit bitmap uses a fresh render transaction, publishes no save fit and invalidates its actual image', async () => {
  const p={...savedSample(),renderer_version:'piece.rn_bitmap_renderer.ios.v1'},h=rawHarness(p,undefined,true);
  const calls=[],released=[];h.context.NativeModules.PieceTextMetrics.renderBitmapCanvas=async req=>{calls.push(req);return bitmapReply(req);};
  h.context.NativeModules.PieceTextMetrics.releaseBitmapCanvas=(tag,token)=>released.push({tag,token});
  await prepare(h);const queuedTimeout=[...h.timers.values()][0];
  await finishBitmap(h);assert.equal(h.card.state.measurement.phase,'native_checked');assert.equal(calls.length,1);
  assert.equal(h.card.saveFit,null);assert.equal(h.card.props.display,undefined);assert.equal(h.input().candidateProfile,bitmapProfile);
  assert.equal(h.input().key.includes(p.piece_id),true);assert.equal(h.input().key.includes(p.saved_at),true);
  assert.equal(h.card.deadline.expiresAt,NOW+8000);assert.equal(h.timers.size,0);
  const artifact=h.card.bitmapArtifact;h.now(NOW+9000);h.monotonic(9000);queuedTimeout();h.card.componentDidUpdate();
  assert.equal(h.card.state.measurement.phase,'native_checked');assert.equal(h.card.bitmapArtifact,artifact);
  assert.equal(h.card.deadline.expiresAt,NOW+8000);assert.equal(h.card.saveFit,null);
  const token=h.card.state.measurement.bitmapCanvas.bindingToken;
  h.card.bitmapInvalidated({nativeEvent:{binding_token:token}});assert.equal(h.card.state.measurement.phase,'unavailable');
  assert.equal(h.card.bitmapArtifact,null);assert.equal(released.length>0,true);h.card.componentWillUnmount();
});
test('completed product preview remains saveable after construction budget only within its original source lifetime', async () => {
  const p = {...sample(), renderer_version:'piece.rn_bitmap_renderer.ios.v1', expires_at:new Date(NOW+60000).toISOString()};
  const h=bitmapHarness(v=>v,{packet:p,version:p.renderer_version});
  await prepare(h);const queuedTimeout=[...h.timers.values()][0];
  await finishBitmap(h);const fit=h.fit(), artifact=h.card.bitmapArtifact, deadline=h.card.deadline;
  assert.ok(fit);assert.ok(artifact.completedPreview);assert.equal(h.timers.size,0);
  const calls=h.bitmapCalls.length;
  for(const elapsed of [8000,9000,59999]) {
    h.now(NOW+elapsed);h.monotonic(elapsed);h.card.componentDidUpdate();
    if(elapsed===9000)queuedTimeout();
    assert.equal(fit.isCurrent(p,h.token),true);assert.equal(h.card.bitmapArtifact,artifact);
    assert.equal(h.card.deadline,deadline);assert.equal(deadline.expiresAt,NOW+8000);
    assert.equal(h.bitmapCalls.length,calls);
  }
  h.now(NOW+60000);assert.equal(fit.isCurrent(p,h.token),false);h.card.componentWillUnmount();
});
test('completed product preview proof never survives a changed canvas, token, native node or generation', async () => {
  for(const mutation of ['canvas','token','node','generation','unmount']) {
    const p={...sample(),renderer_version:'piece.rn_bitmap_renderer.ios.v1',expires_at:new Date(NOW+60000).toISOString()};
    const h=bitmapHarness(v=>v,{packet:p,version:p.renderer_version});await finishBitmap(h);const fit=h.fit();
    h.now(NOW+9000);h.monotonic(9000);assert.equal(fit.isCurrent(p,h.token),true);
    if(mutation==='canvas')h.card.canvasNode={};
    if(mutation==='token')h.card.props={...h.card.props,display:{...h.card.props.display,visualToken:{}}};
    if(mutation==='node')h.card.bitmapNode={};
    if(mutation==='generation')h.card.state={...h.card.state,measurement:{...h.card.state.measurement,generation:999}};
    if(mutation==='unmount')h.card.componentWillUnmount();
    assert.equal(fit.isCurrent(p,h.token),false);if(mutation!=='unmount')h.card.componentWillUnmount();
  }
});
test('product bitmap first publication cannot cross eight seconds during its final key verification', async () => {
  const p={...sample(),renderer_version:'piece.rn_bitmap_renderer.ios.v1',expires_at:new Date(NOW+60000).toISOString()};
  const h=bitmapHarness(v=>v,{packet:p,version:p.renderer_version}), prepareCard=h.context.preparePieceNativeCard;
  h.context.preparePieceNativeCard=props=>{
    const value=prepareCard(props);
    if(h.card.state.measurement.phase==='native_checked' && props.display && props.display!==h.card.props.display) {
      h.now(NOW+8000);h.monotonic(8000);
    }
    return value;
  };
  await finishBitmap(h);assert.equal(h.fit(),undefined);
  assert.equal(h.card.bitmapArtifact?.completedPreview,undefined);h.card.componentWillUnmount();
});
test('actual bitmap fit and explicit supplier gate the existing private-save controller and same-owner reconstruction', async () => {
  const source=fs.readFileSync(path.join(__dirname,'piece-v2-initial-save-host.test.js'),'utf8');
  const body=source.slice(source.indexOf('function integrated('),source.indexOf("test('initial-save integration: actual"));
  const context=vm.createContext({vm,require,fs,path,ROOT,__dirname,AbortController,setImmediate,OWNER:'10000000-0000-4000-8000-000000000001',INPUT:'20000000-0000-4000-8000-000000000002',copy,tick:tickV9});
  const fitSource=source.slice(source.indexOf('function syntheticFit('),source.indexOf('function unit('));
  vm.runInContext(fitSource+body+'\nglobalThis.makeIntegration=integrated;',context);
  let h;const version='piece.rn_bitmap_renderer.ios.v1';
  const u=context.makeIntegration({rendererVersion:version,admission:(p,t)=>!!h&&h.isPieceBitmapSaveAdmitted(p,t)});
  await u.ready();const view=u.host.controller.getView();u.host.receiveSaveFit(null,u.host.saveFitHandle);
  h=bitmapHarness(v=>v,{packet:copy(view.preview),version});h.bind(view.visualToken);
  assert.equal(u.initial(),undefined);await finishBitmap(h);u.host.receiveSaveFit(h.fit(),null);
  const button=u.initial();assert.ok(button);button.props.onPress();await tickV9();
  assert.deepEqual(copy(u.counts()),{keyCalls:1,saveCalls:1});assert.equal(u.host.controller.getView().phase,'saved');
  const request=u.calls.find(([url])=>url==='/emotion/piece/save');assert.ok(request);
  assert.equal(Object.keys(JSON.parse(request[1].body)).includes('renderer_version'),false);
  const record={...savedSample(view.preview),renderer_version:view.preview.renderer_version};
  assert.equal(h.preparePieceNativeSavedDisplay(record).rendererVersion,version);
  h.card.componentWillUnmount();u.host.componentWillUnmount();
});
test('saved bitmap refuses a native completion outside its original eight-second transaction', async () => {
  const h=rawHarness({...savedSample(),renderer_version:'piece.rn_bitmap_renderer.ios.v1'},undefined,true);
  let complete,reply;const releases=[];
  h.context.NativeModules.PieceTextMetrics.renderBitmapCanvas=req=>{reply=bitmapReply(req);return new Promise(resolve=>{complete=resolve;});};
  h.context.NativeModules.PieceTextMetrics.releaseBitmapCanvas=(tag,token)=>releases.push(token);
  await finishBitmap(h);assert.equal(typeof complete,'function');const deadline=h.card.deadline;
  h.now(NOW+8001);h.monotonic(8001);for(const fn of [...h.timers.values()])fn();
  complete(reply);await tickV9();assert.equal(h.card.state.measurement.phase,'unavailable');
  assert.equal(h.card.bitmapArtifact,null);assert.equal(h.card.deadline,deadline);
  assert.equal(releases.includes(reply.artifact_token),true);h.card.componentWillUnmount();
});
async function finishBitmap(h) {
  await prepare(h);
  for (let i = 0; i < h.drawing().blocks.length + (h.input().brandingMode === 'off' ? 0 : 1); i++) {
    const brand = i === h.drawing().blocks.length;
    sendBlock(h, i, { width: brand || h.input().candidateProfile === androidBitmapProfile ? h.input().contentWidth : h.input().width,
      height: (brand ? 40 : h.card.state.measurement.plan.lineHeight) + 1 / 3,
      lines: [{ text: brand ? h.input().brandingText : h.drawing().blocks[i], x: 0, y: 0, width: 500, height: brand ? 40 : h.card.state.measurement.plan.lineHeight }] });
  }
  h.render(); h.flushFrame(); h.flushFrame(); await tickV9();
}
test('bitmap preview has its own native wholecanvas, hidden source Texts and local fit without save/export admission', async () => {
  const h = bitmapHarness(); await finishBitmap(h);
  assert.equal(h.card.state.measurement.phase, 'native_checked'); assert.equal(h.bitmapCalls.length, 1);
  assert.equal(h.nativeCalls.length, 0, 'old row inspectors are not the new bitmap renderer');
  const fit = h.fit(); assert.ok(fit); assert.equal(fit.isCurrent(h.card.props.display.preview, h.token), true);
  assert.equal(fit.isCurrent(h.card.props.display.preview, Object.freeze({})), false);
  assert.deepEqual(Object.keys(fit), ['isCurrent']);
  assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
  assert.equal(h.card.getCaptureTarget(), null);
  assert.equal(h.card.deadline.expiresAt, NOW + 8000); assert.equal(h.card.deadline.profile, bitmapProfile);
  assert.ok(h.find('piece-bitmap-canvas')); assert.equal(h.input().candidateProfile, bitmapProfile);
  assert.ok(h.nodes(h.render()).some(n => n.props.style?.left === h.input().margin &&
    n.props.style?.width === h.input().contentWidth && n.props.style?.opacity === 0));
});
test('an appearance-only iOS edit reuses line breaks and validates a fresh bitmap before saving', async () => {
  const version = 'piece.rn_bitmap_renderer.ios.v2';
  const before = { ...sample(), renderer_version: version };
  const h = bitmapHarness(v => v, { packet: copy(before), version });
  await finishBitmap(h);
  const oldFit = h.fit(), oldPlan = h.card.state.measurement.plan;
  const candidateCalls = h.candidateCalls.length, oldNative = h.bitmapCalls[0];
  const after = copy(before), nextToken = Object.freeze({});
  after.preview_revision++;
  after.row_version++;
  after.visual_recipe.theme.theme_id = 'quiet_night';
  after.visual_recipe_hash = hash(JSON.stringify(canonical(after.visual_recipe)));
  h.card.props = { ...h.card.props, display: { ...display(after), visualToken: nextToken } };
  h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
  assert.equal(h.card.state.measurement.phase, 'measuring');
  assert.equal(h.card.state.measurement.plan, oldPlan);
  assert.equal(h.fit(), undefined);
  assert.equal(oldFit.isCurrent(before, h.token), false);
  await finishBitmap(h);
  const newNative = h.bitmapCalls.at(-1);
  assert.equal(h.candidateCalls.length, candidateCalls);
  assert.equal(h.bitmapCalls.length, 2);
  assert.notEqual(newNative.preview_key, oldNative.preview_key);
  assert.notEqual(newNative.binding_token, oldNative.binding_token);
  assert.equal(h.fit().isCurrent(after, nextToken), true);
  assert.equal(h.fit().isCurrent(before, h.token), false);
  const fresh = bitmapHarness(v => v, { packet: copy(after), version });
  await finishBitmap(fresh);
  assert.deepEqual(copy(newNative.rows), copy(fresh.bitmapCalls[0].rows));
  assert.deepEqual(copy(h.input().colors), copy(fresh.input().colors));
  h.card.componentWillUnmount();
  fresh.card.componentWillUnmount();
});
test('a changed layout or rejected reused rows starts the ordinary candidate measurement', async () => {
  const version = 'piece.rn_bitmap_renderer.ios.v2';
  const replace = (h, packet, ratio) => {
    const latest = copy(packet);
    latest.preview_revision++;
    latest.row_version++;
    latest.visual_recipe.aspect_ratio = ratio;
    latest.visual_recipe.theme.theme_id = 'quiet_night';
    latest.visual_recipe_hash = hash(JSON.stringify(canonical(latest.visual_recipe)));
    h.card.props = { ...h.card.props, display: { ...display(latest), visualToken: Object.freeze({}) } };
    h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
  };
  for (const ratio of ['4:5', '9:16']) {
    const packet = { ...sample(), renderer_version: version };
    const h = bitmapHarness(v => v, { packet: copy(packet), version });
    await finishBitmap(h);
    replace(h, packet, ratio);
    if (ratio === '4:5') {
      assert.equal(h.card.state.measurement.phase, 'measuring');
      sendBlock(h, 0, { lines: [{ text: 'Wrong native row', x: 0, y: 0, width: 1, height: 1 }] });
    }
    assert.equal(h.card.state.measurement.phase, 'planning');
    assert.equal(h.fit(), undefined);
    const count = h.candidateCalls.length;
    await finishBitmap(h);
    assert.ok(h.candidateCalls.length > count);
    assert.ok(h.fit());
    h.card.componentWillUnmount();
  }
});
test('bitmap closed decoder rejects unknown, missing, nonfinite, wrong identity and fabricated overflow', async () => {
  for (const mutate of [v => ({ ...v, extra: 1 }), v => { delete v.checked; return v; },
    v => ({ ...v, width: NaN }), v => ({ ...v, canvas_tag: 3 }), v => ({ ...v, binding_token: 'old' }),
    v => ({ ...v, preview_key: 'old' }), v => ({ ...v, raster_scale: 3 }), v => ({ ...v, checked: false, overflow: true, artifact_token: null }),
    v => { v.rows[0].origin[1] += .5; return v; }, v => { v.rows[0].tag = 555; return v; },
    v => { v.rows[0].line_ends = [1]; return v; }, v => { v.rows[0].independent_metrics_f64le = ''; return v; }]) {
    const h = bitmapHarness(v => mutate(copy(v))); await finishBitmap(h);
    assert.equal(h.card.state.measurement.phase, 'unavailable'); assert.equal(h.fit(), undefined); assert.equal(h.bitmapCalls.length, 1);
  }
});
test('bitmap pending results cannot survive token, source node, canvas node, deadline, generation or unmount changes', async () => {
  for (const kind of ['token', 'source', 'canvas', 'bitmap', 'deadline', 'generation', 'unmount']) {
    let complete, value;
    const h = bitmapHarness(v => { value = v; return new Promise(resolve => { complete = resolve; }); }); await finishBitmap(h);
    assert.ok(complete, kind); assert.equal(h.fit(), undefined);
    if (kind === 'token') h.bind(Object.freeze({}));
    if (kind === 'source') h.card.textRef(0, h.card.state.measurement.generation)({ tag: 555 });
    if (kind === 'canvas') h.card.setCanvasNode({ tag: 999 });
    if (kind === 'bitmap') h.card.setBitmapNode({ tag: 999 });
    if (kind === 'deadline') h.monotonic(8000);
    if (kind === 'generation') h.card.state = { ...h.card.state, measurement: { ...h.card.state.measurement, generation: Object.freeze({}) } };
    if (kind === 'unmount') h.card.componentWillUnmount();
    complete(value); await tickV9();
    assert.notEqual(h.card.state.measurement.phase, 'native_checked', kind); assert.equal(h.fit(), undefined, kind);
    assert.equal(h.bitmapReleases.at(-1)?.token, value.artifact_token, kind);
  }
});
test('bitmap source/config invalidation revokes fit and image, and the original expiry cannot restart', async () => {
  for (const kind of ['source', 'canvas', 'native', 'expiry']) {
    const h = bitmapHarness(); await finishBitmap(h); const fit = h.fit(), artifact = h.card.bitmapArtifact, deadline = h.card.deadline;
    assert.ok(fit);
    if (kind === 'source') h.card.textRef(0, h.card.state.measurement.generation)(null);
    if (kind === 'canvas') h.card.setCanvasNode(null);
    if (kind === 'native') h.card.bitmapInvalidated({ nativeEvent: { artifact_token: artifact.token, binding_token: artifact.result.bindingToken } });
    if (kind === 'expiry') { h.monotonic(8000); h.now(NOW - 1); for (const fn of h.timers.values()) fn(); }
    assert.equal(fit.isCurrent(h.card.props.display.preview, h.token), false, kind);
    assert.equal(h.card.state.measurement.phase, 'unavailable', kind); assert.equal(h.card.bitmapArtifact, null, kind);
    h.resize(360); assert.equal(h.card.deadline, deadline); assert.equal(h.bitmapCalls.length, 1);
  }
});
test('bitmap manager remains lazy, rejects Android and contains native registration exceptions', () => {
  const h = bitmapHarness(); h.context.Platform.OS = 'android';
  assert.equal(h.pieceBitmapNativeView(), null); assert.equal(h.preparePieceNativeCard(h.card.props), null);
  h.context.Platform.OS = 'ios'; h.context.UIManager.getViewManagerConfig = () => { throw new Error('not registered'); };
  assert.equal(h.pieceBitmapNativeView(), null);
  assert.equal(h.preparePieceNativeSavedDisplay({ ...savedSample(), renderer_version: bitmapProfile }), null);
});
test('bitmap only validated geometric overflow advances font without renewing the Card deadline', async () => {
  const h = bitmapHarness((v, req) => {
    const row = v.rows[0], [l, t, r] = row.local_ink, height = req.line_height + 1;
    row.local_ink[3] = t + height;
    row.origin[1] = req.margin + (req.content_height - req.total_height) / 2 + (req.line_height - height) / 2 - t;
    row.ink = [l + row.origin[0], Math.floor(t + row.origin[1]), r + row.origin[0], Math.ceil(t + height + row.origin[1])];
    return { ...v, checked: false, overflow: true, artifact_token: null };
  });
  const deadline = h.card.deadline; await finishBitmap(h);
  assert.equal(h.card.state.measurement.phase, 'planning'); assert.equal(h.card.state.measurement.sizeIndex, 1);
  assert.equal(h.card.deadline, deadline); assert.equal(h.card.deadline.expiresAt, NOW + 8000);
  assert.equal(h.card.bitmapArtifact, undefined); assert.equal(h.fit(), undefined);
});

test('containment v2 keeps distinct profile identity and B9 while saved, export and Android remain unavailable', async () => {
  const h = outputContainmentHarness(), old = containmentHarness();
  primeNextFont(h); primeNextFont(old); await prepare(h); await prepare(old);
  assert.equal(h.PIECE_NATIVE_PREVIEW_CONTAINMENT_V2_VERSION, outputContainmentProfile);
  assert.equal(h.input().candidateProfile, outputContainmentProfile);
  assert.deepEqual(copy(h.card.state.measurement.plan), copy(old.card.state.measurement.plan));
  assert.deepEqual(h.candidateCalls, old.candidateCalls); assert.notEqual(h.input().key, old.input().key);
  assert.equal(h.preparePieceNativeCard({ display: display(outputContainmentSample()), exportCanvas: true }), null);
  assert.equal(h.preparePieceNativeSavedDisplay({ ...savedSample(), renderer_version: outputContainmentProfile }), null);
  h.Platform.OS = 'android'; assert.equal(h.preparePieceNativePreview(display(outputContainmentSample())), null);
});

test('v4 inspection requires twenty closed fields, every component and the exact recomputed union', () => {
  const h = rawHarness(), expected = v9Expected();
  const original = outputContainmentWire(), inspected = h.readPieceSelectedLineV4Inspection(original, expected);
  assert.equal(inspected.version, 'piece.native_selected_line.v4'); assert.equal(Object.keys(original).length, 20);
  assert.deepEqual(copy(inspected.ink), [95, 8, 598, 62]);
  for (const key of Object.keys(original)) {
    const bad = outputContainmentWire(); delete bad[key];
    assert.throws(() => h.readPieceSelectedLineV4Inspection(bad, expected), /UNAVAILABLE/, key);
  }
  assert.throws(() => h.readPieceSelectedLineV4Inspection({ ...original, extra: true }, expected), /UNAVAILABLE/);
  for (const component of ['direct', 'native', 'layer']) {
    const missing = outputContainmentWire(); delete missing.component_inks[component];
    assert.throws(() => h.readPieceSelectedLineV4Inspection(missing, expected), /UNAVAILABLE/);
    for (const rect of [null, [], [0, 0, 1], [0, 0, 0, 1], [0, 0, 1, 0], [0, NaN, 1, 1], [0, 0, Infinity, 1]]) {
      const bad = outputContainmentWire(); bad.component_inks[component] = rect;
      assert.throws(() => h.readPieceSelectedLineV4Inspection(bad, expected), /UNAVAILABLE/, component);
    }
    const bad = outputContainmentWire(); bad.component_inks[component][2] = 599;
    assert.throws(() => h.readPieceSelectedLineV4Inspection(bad, expected), /UNAVAILABLE/);
    assert.ok(Object.isFrozen(inspected.componentInks[component]));
    const saved = [...inspected.componentInks[component]]; original.component_inks[component][0] = 999;
    assert.deepEqual(copy(inspected.componentInks[component]), saved);
  }
  for (let edge = 0; edge < 4; edge++) for (const delta of [-1, 1]) {
    const bad = outputContainmentWire(), bits = Buffer.alloc(8); bits.writeDoubleLE(bad.ink[edge]);
    bits.writeBigUInt64LE(bits.readBigUInt64LE() + BigInt(delta)); bad.ink[edge] = bits.readDoubleLE();
    assert.throws(() => h.readPieceSelectedLineV4Inspection(bad, expected), /UNAVAILABLE/, `${edge}/${delta}`);
  }
  for (const scale of [0, -1, NaN, Infinity, null, '3']) assert.throws(() =>
    h.readPieceSelectedLineV4Inspection({ ...outputContainmentWire(), native_raster_scale: scale }, expected), /UNAVAILABLE/);
});

test('v4 decoder and placed identity reject old-v3 wire, old local tokens and altered node, scale, frame or independent metrics', () => {
  const h = rawHarness(), expected = v9Expected();
  const local = h.readPieceSelectedLineV4Inspection(outputContainmentWire(), expected);
  const old = h.readPieceSelectedLineV3Inspection(containmentWire(), expected);
  assert.throws(() => h.readPieceSelectedLineV4Inspection(containmentWire(), expected), /UNAVAILABLE/);
  assert.throws(() => h.readPieceSelectedLineV3Inspection(outputContainmentWire(), expected), /UNAVAILABLE/);
  const frame = [0.25, 500.5, 1080, 75 + 1 / 3];
  const placed = { ...outputContainmentWire(), stage: 'placed', canvas_frame: frame };
  const target = { ...expected, stage: 'placed', local, canvasFrame: frame };
  assert.equal(h.readPieceSelectedLineV4Inspection(placed, target).stage, 'placed');
  for (const localChange of [old, { ...local, stage: 'placed' }, undefined])
    assert.throws(() => h.readPieceSelectedLineV4Inspection(placed, { ...target, local: localChange }), /UNAVAILABLE/);
  for (const mutate of [r => ({ ...r, snapshot_token: old.snapshotToken }), r => ({ ...r, native_raster_scale: 2 }),
    r => ({ ...r, tag: 99 }), r => ({ ...r, canvas_tag: 999 }),
    r => ({ ...r, canvas_frame: [1, 500.5, 1080, r.height] }), r => ({ ...r, content_frame: [95, 0, 888, r.height] }),
    r => ({ ...r, independent_metrics_f64le: selectedBytes([21, 0, -40, 20, 10]) })])
    assert.throws(() => h.readPieceSelectedLineV4Inspection(mutate(placed), target), /UNAVAILABLE/);
});

test('v4 bridge uses only its own entry and four native fields with the same original dual-clock deadline', async () => {
  const h = rawHarness(), calls = [], deadline = outputDeadline();
  const expected = { ...v9Expected(), canvasNode: { tag: 10001 }, expiresAt: deadline.expiresAt, deadline };
  h.NativeModules.PieceTextMetrics.inspectSelectedLineV4 = async (tag, text, size, request) => {
    calls.push({ tag, text, size, request }); return outputContainmentWire();
  };
  const local = await h.inspectPieceSelectedLineV4({ tag: 1 }, expected);
  assert.deepEqual(Object.keys(calls[0].request).sort(), ['canvas_tag', 'expires_at_ms', 'snapshot_token', 'stage']);
  assert.equal(calls[0].request.snapshot_token, null); assert.equal(calls[0].request.expires_at_ms, NOW + 8000);
  const old = h.readPieceSelectedLineV3Inspection(containmentWire(), v9Expected());
  await assert.rejects(() => h.inspectPieceSelectedLineV4({ tag: 1 }, { ...expected, stage: 'placed', local: old }), /UNAVAILABLE/);
  assert.equal(calls.length, 1);
  const frame = [0.25, 500.5, 1080, 75 + 1 / 3];
  h.NativeModules.PieceTextMetrics.inspectSelectedLineV4 = async (tag, text, size, request) => {
    calls.push({ tag, text, size, request }); return { ...outputContainmentWire(), stage: 'placed', canvas_frame: frame };
  };
  await h.inspectPieceSelectedLineV4({ tag: 1 }, { ...expected, stage: 'placed', local, canvasFrame: frame });
  assert.equal(calls[1].request.snapshot_token, local.snapshotToken);
  const count = calls.length;
  for (const bad of [{ ...expected, deadline: undefined }, { ...expected, expiresAt: NOW + 9000 },
    { ...expected, deadline: { ...deadline, expiresAt: NOW + 9000 } },
    { ...expected, deadline: { ...deadline, profile: containmentProfile } }]) {
    await assert.rejects(() => h.inspectPieceSelectedLineV4({ tag: 1 }, bad), /UNAVAILABLE/);
  }
  h.now(NOW - 60000); h.monotonic(8000);
  await assert.rejects(() => h.inspectPieceSelectedLineV4({ tag: 1 }, expected), /UNAVAILABLE/);
  assert.equal(calls.length, count, 'expired monotonic budget refuses dispatch after wall rollback');
});

test('v4 bridge rejects replies crossing the original monotonic limit even when wall time moves backwards', async () => {
  const h = rawHarness(), deadline = outputDeadline();
  const expected = { ...v9Expected(), canvasNode: { tag: 10001 }, expiresAt: deadline.expiresAt, deadline };
  h.NativeModules.PieceTextMetrics.inspectSelectedLineV4 = async () => {
    h.now(NOW - 60000); h.monotonic(8000); return outputContainmentWire();
  };
  await assert.rejects(() => h.inspectPieceSelectedLineV4({ tag: 1 }, expected), /UNAVAILABLE/);
  h.now(NOW); h.monotonic(0); delete h.NativeModules.PieceTextMetrics.inspectSelectedLineV4;
  await assert.rejects(() => h.inspectPieceSelectedLineV4({ tag: 1 }, expected), /UNAVAILABLE/);
});

test('containment v2 waits two frames per stage and publishes fit only for the matching complete v4 drawing', async () => {
  const h = outputContainmentHarness(); const deadline = h.card.deadline;
  await prepare(h); layoutV9(h); await tickV9(); assert.equal(h.nativeCalls.length, 0);
  h.flushFrame(); await tickV9(); assert.equal(h.nativeCalls.length, 0);
  h.flushFrame(); await tickV9(); assert.equal(h.card.state.measurement.phase, 'positioning'); assert.equal(h.fit(), undefined);
  await placedContainment(h); assert.equal(h.card.state.measurement.phase, 'native_checked'); assert.ok(h.fit());
  assert.ok(h.nativeCalls.every(call => call.method === 'inspectSelectedLineV4'));
  assert.equal(h.fit().isCurrent(h.card.props.display.preview, h.token), true);
  assert.equal(h.fit().isCurrent(h.card.props.display.preview, {}), false);
  assert.equal(h.card.deadline, deadline); assert.equal(deadline.startedAt, NOW); assert.equal(deadline.monotonicStartedAt, 0);
  assert.equal(deadline.expiresAt, NOW + 8000); assert.equal(h.card.state.measurement.canSave, false); assert.equal(h.card.state.measurement.canExport, false);
  const branding = h.find(`piece-visual-block-${h.drawing().blocks.length}`).props.style;
  assert.equal(branding.fontSize, 28); assert.equal(branding.lineHeight, 40); assert.equal(branding.opacity, 0.8);
});

test('containment v2 rejects old-version native replies instead of falling back to the previous bridge', async () => {
  for (const failure of ['old-wire', 'missing', 'malformed', 'rejected']) {
    const h = outputContainmentHarness({ inspect: r => failure === 'old-wire' ? { ...r, version: 'piece.native_selected_line.v3' }
      : failure === 'malformed' ? { ...r, component_inks: { ...r.component_inks, layer: [0, 0, 0, 0] } }
      : failure === 'rejected' ? Promise.reject(new Error('PRIVATE_FAILURE')) : r });
    if (failure === 'missing') delete h.NativeModules.PieceTextMetrics.inspectSelectedLineV4;
    await localContainment(h);
    assert.equal(h.card.state.measurement.phase, 'unavailable', failure); assert.equal(h.card.state.measurement.sizeIndex, 0);
    assert.equal(h.fit(), undefined); assert.ok(h.nativeCalls.every(call => call.method === 'inspectSelectedLineV4'));
    assert.equal(JSON.stringify(h.card.state).includes('PRIVATE_FAILURE'), false);
  }
});

test('containment v2 body and branding overflows retain the catalog and the one original dual-clock budget', async () => {
  for (const target of ['body', 'branding']) {
    const h = outputContainmentHarness({ inspect: r => target === 'body' && r.font_size === 48
      ? withComponent(r, 'native', [96, 0, 596, nextDouble(75)])
      : target === 'branding' && r.font_size === 28 ? withComponent(r, 'layer', [0, 0, 100, nextDouble(40)]) : r });
    const deadline = h.card.deadline, sizes = [...h.input().sizes];
    await localContainment(h); assert.equal(h.card.state.measurement.sizeIndex, 1); assert.equal(h.card.deadline, deadline);
    if (target === 'body') {
      await localContainment(h); await placedContainment(h); assert.ok(h.fit());
      assert.equal(h.card.state.measurement.phase, 'native_checked');
    } else {
      for (let index = 1; index < sizes.length; index++) await localContainment(h);
      assert.equal(h.card.state.measurement.phase, 'unavailable'); assert.equal(h.fit(), undefined);
      assert.ok(h.nativeCalls.filter(call => call.text === 'Cocolon').every(call => call.fontSize === 28));
    }
    assert.equal(h.card.deadline, deadline); assert.equal(deadline.monotonicStartedAt, 0); assert.equal(deadline.expiresAt, NOW + 8000);
  }
});

test('containment v2 planning, frame waits, replies and queued adoption cannot outlive eight monotonic seconds after wall rollback', async () => {
  for (const boundary of ['planning', 'local-frames', 'local-reply', 'placed-frames', 'placed-reply', 'queued']) {
    const stage = boundary.startsWith('local') ? 'local' : 'placed', pending = [], candidates = [];
    const h = outputContainmentHarness({ candidates: r => boundary === 'planning'
      ? new Promise(resolve => candidates.push({ r, resolve })) : r,
      inspect: r => boundary !== 'planning' && r.stage === stage && !boundary.endsWith('frames')
        ? new Promise(resolve => pending.push({ r, resolve })) : r });
    const deadline = h.card.deadline; await prepare(h);
    if (boundary !== 'planning') {
      layoutV9(h); await tickV9();
      if (boundary !== 'local-frames') { h.flushFrame(); h.flushFrame(); await tickV9(); }
      if (boundary.startsWith('placed') || boundary === 'queued') {
        h.render(); layoutV9(h);
        if (boundary !== 'placed-frames') { h.flushFrame(); h.flushFrame(); await tickV9(); }
      }
    }
    let apply, updates;
    if (boundary === 'queued') {
      updates = []; apply = h.card.setState.bind(h.card); h.card.setState = value => updates.push(value);
      pending.forEach(p => p.resolve(p.r)); await tickV9(); assert.equal(updates.length, 1);
    }
    h.now(NOW - 60000); h.monotonic(8000);
    if (boundary === 'planning') candidates.forEach(p => p.resolve(p.r));
    else if (boundary.endsWith('frames')) { h.flushFrame(); h.flushFrame(); }
    else if (boundary === 'queued') { h.card.setState = apply; updates.forEach(update => apply(update)); }
    else pending.forEach(p => p.resolve(p.r));
    await tickV9(); for (const timer of [...h.timers.values()]) timer();
    assert.equal(h.fit(), undefined, boundary); assert.notEqual(h.card.state.measurement.phase, 'native_checked', boundary);
    assert.equal(h.card.deadline, deadline); assert.equal(deadline.expiresAt, NOW + 8000); assert.equal(deadline.monotonicStartedAt, 0);
  }
});

test('containment v2 current-fit reads check both clocks, immutable deadline identity and the exact monotonic boundary', async () => {
  for (const change of ['monotonic-expired-wall-back', 'wall-expired', 'deadline-replaced', 'monotonic-invalid']) {
    const h = outputContainmentHarness(); await localContainment(h); await placedContainment(h);
    const fit = h.fit(), deadline = h.card.deadline, preview = h.card.props.display.preview;
    assert.ok(fit); h.monotonic(7999.999); assert.equal(fit.isCurrent(preview, h.token), true);
    const calls = h.nativeCalls.length;
    if (change === 'monotonic-expired-wall-back') { h.now(NOW - 60000); h.monotonic(8000); }
    if (change === 'wall-expired') h.now(NOW + 8000);
    if (change === 'deadline-replaced') h.card.deadline = { ...deadline };
    if (change === 'monotonic-invalid') h.monotonic(NaN);
    assert.equal(fit.isCurrent(preview, h.token), false, change); assert.equal(h.nativeCalls.length, calls);
    assert.equal(deadline.monotonicStartedAt, 0); assert.equal(deadline.expiresAt, NOW + 8000);
  }
});

test('containment v2 final hash work cannot publish or validate fit after crossing the monotonic limit', async () => {
  const h = outputContainmentHarness(); await localContainment(h);
  const prepareCard = h.context.preparePieceNativeCard;
  h.context.preparePieceNativeCard = props => {
    const value = prepareCard(props);
    if (h.card.state.measurement.phase === 'native_checked' && props.display && props.display !== h.card.props.display) {
      h.now(NOW - 60000); h.monotonic(8000);
    }
    return value;
  };
  await placedContainment(h); assert.equal(h.fit(), undefined);
  assert.equal(h.card.deadline.expiresAt, NOW + 8000); assert.equal(h.card.deadline.monotonicStartedAt, 0);
});


test('containment v2 pending drawing cannot survive source, token, node, canvas, generation, old version or unmount changes', async () => {
  for (const stage of ['local', 'placed']) for (const change of ['source', 'token', 'node', 'canvas', 'generation', 'old-version', 'unmount']) {
    const pending = [], h = outputContainmentHarness({ inspect: r => r.stage === stage
      ? new Promise(resolve => pending.push({ r, resolve })) : r });
    await localContainment(h); if (stage === 'placed') await placedContainment(h); assert.ok(pending.length);
    if (change === 'source') {
      const packet = outputContainmentSample('quote'); h.replace(packet); h.bind(h.token);
    }
    if (change === 'token') { h.bind({}); h.bind(h.token); }
    if (change === 'node') { const old = h.card.textNodes.get(0); h.card.textNodes.set(0, { ...old, value: { tag: 99 } }); }
    if (change === 'canvas') h.card.canvasNode = { tag: 90002 };
    if (change === 'generation') h.card.state.measurement = { ...h.card.state.measurement, generation: Object.freeze({}) };
    if (change === 'old-version') {
      h.card.props = { ...h.card.props, display: { ...h.card.props.display, preview: {
        ...h.card.props.display.preview, renderer_version: containmentProfile } } };
      h.card.setState(h.PieceVisualCard.getDerivedStateFromProps(h.card.props, h.card.state));
    }
    if (change === 'unmount') h.card.componentWillUnmount();
    const state = h.card.state.measurement; pending.forEach(p => p.resolve(p.r)); await tickV9();
    assert.equal(h.card.state.measurement, state, `${stage}/${change}`); assert.equal(h.fit(), undefined);
    assert.notEqual(h.card.state.measurement.phase, 'native_checked');
  }
});

test('v4 deadline validation refuses unavailable, nonfinite or backwards monotonic observations without native work', async () => {
  const h = rawHarness(), deadline = outputDeadline(100);
  const expected = { ...v9Expected(), canvasNode: { tag: 10001 }, expiresAt: deadline.expiresAt, deadline };
  const calls = []; h.NativeModules.PieceTextMetrics.inspectSelectedLineV4 = async () => { calls.push(1); return outputContainmentWire(); };
  for (const mono of [99, NaN, Infinity, -Infinity]) {
    h.monotonic(mono); assert.equal(h.pieceContainmentV2DeadlineCurrent(deadline), false);
    await assert.rejects(() => h.inspectPieceSelectedLineV4({ tag: 1 }, expected), /UNAVAILABLE/);
  }
  h.monotonic(100); assert.equal(h.pieceContainmentV2DeadlineCurrent(deadline), true);
  const performance = h.context.performance; delete h.context.performance;
  assert.equal(h.pieceContainmentV2DeadlineCurrent(deadline), false);
  await assert.rejects(() => h.inspectPieceSelectedLineV4({ tag: 1 }, expected), /UNAVAILABLE/);
  h.context.performance = performance; assert.equal(calls.length, 0);
});

test('v4 adapter rechecks its monotonic deadline after decoding a native response', async () => {
  const h = rawHarness(), deadline = outputDeadline(), wire = outputContainmentWire(), ink = wire.ink;
  Object.defineProperty(wire, 'ink', { enumerable: true, get: () => { h.monotonic(8000); h.now(NOW - 60000); return ink; } });
  h.NativeModules.PieceTextMetrics.inspectSelectedLineV4 = async () => wire;
  await assert.rejects(() => h.inspectPieceSelectedLineV4({ tag: 1 }, {
    ...v9Expected(), canvasNode: { tag: 10001 }, expiresAt: deadline.expiresAt, deadline }), /UNAVAILABLE/);
});

test('saved bitmap export target binds full canvas and native artifact and survives only completed saved lifetime',async()=>{
  for(const boundary of ['none','node','bitmap','artifact','binding','generation','inspection','native','unmount']){
    const h=rawHarness({...savedSample(),renderer_version:'piece.rn_bitmap_renderer.ios.v1'},undefined,true,undefined,NOW,true);
    h.context.NativeModules.PieceTextMetrics.renderBitmapCanvas=async req=>bitmapReply(req);
    h.context.NativeModules.PieceTextMetrics.releaseBitmapCanvas=()=>{};
    await prepare(h);await finishBitmap(h);const target=h.card.getCaptureTarget();assert.ok(target,boundary);
    assert.equal(target.node,h.card.canvasNode);assert.notEqual(target.node,h.card.bitmapNode);
    assert.equal(target.bitmapToken,h.card.bitmapArtifact.token);assert.equal(target.bitmapBinding,h.card.inspection.bindingToken);
    h.now(NOW+9000);h.monotonic(9000);assert.equal(target.isCurrent(),true);
    if(boundary==='node')h.card.canvasNode={};if(boundary==='bitmap')h.card.bitmapNode={};
    if(boundary==='artifact')h.card.bitmapArtifact={...h.card.bitmapArtifact};
    if(boundary==='binding')h.card.state.binding={};
    if(boundary==='generation')h.card.state.measurement={...h.card.state.measurement,generation:{}};
    if(boundary==='inspection')h.card.inspection={...h.card.inspection};
    if(boundary==='native')h.card.bitmapInvalidated({nativeEvent:{binding_token:h.card.bitmapBindingFor(h.card.state.measurement.generation)}});
    if(boundary==='unmount')h.card.componentWillUnmount();
    assert.equal(target.isCurrent(),boundary==='none');if(boundary!=='unmount')h.card.componentWillUnmount();
  }
});

// Public renderer v2 keeps the same measured/retained bitmap path while its
// native source, layout checks and visible brand all use the saved version.
test('Emlis bitmap brand is measured and retained after eight seconds without rewriting old saved brands', async () => {
  const version = 'piece.rn_bitmap_renderer.ios.v2';
  const p = { ...sample(), renderer_version: version, expires_at: new Date(NOW + 600000).toISOString() };
  const h = bitmapHarness(v => v, { packet: p, version });
  assert.equal(h.input().brandingText, 'Emlis');
  const old = h.preparePieceNativeSavedDisplay({ ...savedSample(p), renderer_version: 'piece.rn_bitmap_renderer.ios.v1' });
  assert.equal(old.brandingText, 'Cocolon');
  await finishBitmap(h);
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.equal(h.bitmapCalls[0].rows.at(-1).text, 'Emlis');
  const fit = h.fit(), artifact = h.card.bitmapArtifact;
  h.now(NOW + 9000); h.monotonic(9000); h.card.componentDidUpdate();
  assert.equal(h.card.bitmapArtifact, artifact);
  assert.equal(fit.isCurrent(p, h.token), true);
  h.card.componentWillUnmount();
});

test('all expanded palettes keep readable colors through preview, saved detail and export drawing', async () => {
  const version = 'piece.rn_bitmap_renderer.ios.v2';
  const additions = ['rose_paper', 'rose_berry', 'sand_umber', 'sand_olive', 'mist_slate', 'mist_teal',
    'lavender_ink', 'lavender_plum', 'forest_mint', 'ocean_ice'];
  const themeIds = ['soft_paper', 'quiet_night', ...additions];
  const channels = hex => hex.slice(1).match(/../g).map(pair => parseInt(pair, 16) / 255);
  const luminance = rgb => rgb
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (foreground, background) => {
    const [low, high] = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
    return (high + 0.05) / (low + 0.05);
  };
  const pairs = new Set();
  for (const theme of themeIds) {
    const packet = sample('short_essay', '4:5', theme);
    packet.plan_capabilities.theme_ids = themeIds;
    const preview = bitmapHarness(value => value, { packet, version });
    const input = preview.input();
    assert.ok(input, theme);
    const colors = input.colors;
    for (const token of ['canvas', 'surface', 'text', 'secondary', 'accent', 'border', 'branding', 'vector_end']) {
      assert.match(colors[token], /^#[0-9A-F]{6}$/i, `${theme} ${token}`);
    }
    const surface = channels(colors.surface);
    assert.ok(contrast(channels(colors.text), surface) >= 4.5, `${theme} text contrast`);
    const subtleBrand = channels(colors.branding).map((value, i) => value * 0.8 + surface[i] * 0.2);
    assert.ok(contrast(subtleBrand, surface) >= 3, `${theme} branding contrast`);
    const pair = `${colors.surface}/${colors.text}`;
    assert.equal(pairs.has(pair), false, `${theme} duplicate palette`);
    pairs.add(pair);

    await finishBitmap(preview);
    assert.equal(preview.card.state.measurement.phase, 'native_checked', theme);
    assert.equal(preview.find('piece-logical-canvas').props.style.backgroundColor, colors.canvas);
    assert.equal(preview.find('piece-visual-block-0').props.style.color, colors.text);
    assert.equal(preview.fit().isCurrent(packet, preview.token), true);
    const record = { ...savedSample(packet), renderer_version: version };
    const saved = preview.preparePieceNativeSavedDisplay(record);
    const exported = preview.preparePieceNativeCard({ savedRecord: record, exportCanvas: true });
    assert.deepEqual(copy(saved.colors), copy(colors));
    assert.deepEqual(copy(exported), copy(saved));
    assert.notEqual(saved.key, input.key);
    preview.card.componentWillUnmount();
  }
});

function androidBitmapReply(request, rightAligned = false) {
  let top = bitmapBodyTop(request);
  return { version: 'piece.native_android_bitmap_canvas.v1', profile: androidBitmapProfile, platform: 'android',
    canvas_tag: request.canvas_tag, preview_key: request.preview_key, binding_token: request.binding_token,
    width: request.width, height: request.height, raster_scale: 1, checked: true, overflow: false,
    artifact_token: 'android-' + request.binding_token, rows: request.rows.map(row => {
      const brand = row.kind === 'branding';
      const lineLeft = brand ? 250 : rightAligned ? request.content_width - Math.max(row.line_width, 200) - 2 : 0;
      const local = brand ? [250, 6, 350, 26] : [lineLeft, 10, lineLeft + 200, 50];
      const remaining = request.content_width - Math.max(row.line_width, 200);
      const x = brand ? request.margin : request.margin - lineLeft +
        (request.alignment === 'right' ? remaining : request.alignment === 'center' ? remaining / 2 : 0);
      const y = brand ? request.height - request.margin - request.branding_zone
        : top + (request.line_height - (local[3] - local[1])) / 2 - local[1];
      if (!brand) top += request.line_height + row.gap_after;
      return { tag: row.tag, kind: row.kind, line_left: lineLeft, local_ink: local, origin: [x,y],
        ink: [Math.floor(x + local[0]), Math.floor(y + local[1]), Math.ceil(x + local[2]), Math.ceil(y + local[3])] };
    }) };
}

function androidBitmapHarness(reply = value => value, packet = sample(), { product = false, saved = false } = {}) {
  const renderer = 'piece.rn_bitmap_renderer.android.v1';
  packet.renderer_version = product ? renderer : androidBitmapProfile;
  packet.expires_at = new Date(NOW + 60000).toISOString();
  const fit = [], calls = [], releases = [], captures = [], removed = [];
  const h = rawHarness(saved ? { ...savedSample(packet), renderer_version: renderer } : packet, undefined, saved, undefined, NOW, saved, 'android',
    { androidRasterPrototype: !product, onSaveFitChange: (...args) => fit.push(args) });
  const module = h.context.NativeModules.PieceTextMetrics;
  if (product) module.bitmapRendererVersion = renderer;
  h.context.UIManager.getViewManagerConfig = name => name === 'PieceAndroidBitmapCanvas' ? {} : null;
  module.renderAndroidBitmapCanvas = async req => { calls.push(req); return reply(androidBitmapReply(req), req); };
  module.releaseAndroidBitmapCanvas = (...args) => releases.push(args);
  module.captureAndroidBitmapCanvas = async (...args) => {
    captures.push(args); return 'file:///cache/piece-capture/piece-1.png';
  };
  h.context.FileSystem.unlink = async path => removed.push(path);
  return { ...h, packet, module, fit, calls, releases, captures, removed };
}

test('Android ordinary Piece requires the compiled renderer and retains a valid native fit', async () => {
  const h = androidBitmapHarness(undefined, sample(), { product: true });
  const displayToken = h.card.props.display.visualToken;
  assert.equal(h.supportsPieceBitmapCreation(), true);
  assert.equal(h.isPieceBitmapSaveAdmitted(h.packet, displayToken), true);
  assert.equal(h.fit.length, 0);
  await finishBitmap(h);
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  const handle = h.fit.at(-1)?.[0];
  h.now(NOW + 8001); h.monotonic(8001);
  assert.equal(handle?.isCurrent(h.packet, displayToken), true);
  assert.equal(h.card.getAndroidRasterTarget(), null);
  delete h.module.bitmapRendererVersion;
  assert.equal(h.isPieceBitmapSaveAdmitted(h.packet, displayToken), false);
  assert.equal(h.canRenderPieceSavedImage(h.packet.renderer_version), true, 'saved images do not need a preview negotiation marker');
  delete h.module.captureAndroidBitmapCanvas;
  assert.equal(h.canRenderPieceSavedImage(h.packet.renderer_version), false);
  h.card.componentWillUnmount();
  assert.equal(handle.isCurrent(h.packet, displayToken), false);
});

test('Android Premium uses the saved text style and backdrop in preview, detail and PNG', async () => {
  const p = sample('short_essay', '4:5');
  const h = androidBitmapHarness(undefined, p, { product: true });
  const saved = androidBitmapHarness(undefined, copy(p), { product: true, saved: true });
  const settings = { theme_id: 'sage_paper', background_style: 'color_wash', frame_style: 'double_line', accent_style: 'corner_marks' };
  Object.assign(p.plan_capabilities, { theme_ids: copy(h.context.PIECE_STYLE_THEME_IDS),
    font_style_ids: ['system_readable', 'serif_readable'], text_color_ids: ['neutral_ink'],
    text_alignments: ['left', 'center'], text_sizes: ['small', 'standard', 'large'],
    background_styles: ['solid', 'gradient', 'color_bands', 'color_wash', 'dot_pattern', 'stripe_pattern'],
    frame_styles: ['none', 'line', 'double_line'], accent_styles: ['none', 'top_rule', 'corner_marks'] });
  Object.assign(p.visual_recipe.theme, settings);
  p.visual_recipe.font_style = { font_style_id: 'serif_readable', font_style_version: 1,
    text_color_id: 'neutral_ink', text_alignment: 'center', text_size: 'large' };
  p.visual_recipe_hash = hash(JSON.stringify(canonical(p.visual_recipe)));
  const savedRecord = { ...savedSample(p), renderer_version: p.renderer_version };
  assert.equal(h.preparePieceNativePreview(display(p)), null, 'styles need the native capability');
  for (const bridge of [h.module, saved.module]) Object.assign(bridge, {
    visualStyleVersion: 'piece.visual_style.v1', gradientBackdropVersion: 'piece.gradient_backdrop.v1',
    appearanceBackdropVersion: 'piece.appearance_backdrop.v1',
  });
  h.replace(p);
  saved.replace(savedRecord);
  try {
    assert.equal(h.input().fontFamily, 'serif');
    assert.equal(h.input().colors.text, '#334155');
    assert.deepEqual(copy(h.input().appearanceBackdrop), copy(saved.input().appearanceBackdrop));
    await finishBitmap(h);
    await finishBitmap(saved);
    assert.deepEqual(copy(h.calls.at(-1).appearance_backdrop), copy(saved.calls.at(-1).appearance_backdrop));
    assert.equal(h.calls.at(-1).alignment, 'center');
    assert.ok(h.calls.at(-1).rows.filter(row => row.kind === 'body').every(row => row.font_size === 52));
    assert.equal(await saved.card.getCaptureTarget().capture(), 'file:///cache/piece-capture/piece-1.png');
    const gradient = copy(p);
    gradient.visual_recipe.theme = { theme_id: 'sage_paper', theme_version: 1, background_style: 'gradient' };
    gradient.visual_recipe_hash = hash(JSON.stringify(canonical(gradient.visual_recipe)));
    assert.deepEqual(copy(h.preparePieceNativePreview(display(gradient)).appearanceBackdrop.colors), ['#E5EEE0', '#F5F8F0']);
    gradient.plan_capabilities.custom_colors = true;
    gradient.visual_recipe.theme.background_color = '#FFFFFF';
    gradient.visual_recipe.font_style.text_color = '#782346';
    gradient.visual_recipe_hash = hash(JSON.stringify(canonical(gradient.visual_recipe)));
    h.replace(gradient);
    await finishBitmap(h);
    assert.deepEqual(copy(h.calls.at(-1).appearance_backdrop.colors), ['#FFFFFF', '#D1D1D1']);
    assert.equal(h.calls.at(-1).colors.text, '#782346');
  } finally {
    h.card.componentWillUnmount();
    saved.card.componentWillUnmount();
  }
});

test('Android saved Piece export captures its current bitmap and revokes stale captures', async () => {
  const h = androidBitmapHarness(undefined, sample('quote', '9:16'), { product: true, saved: true });
  await finishBitmap(h);
  const target = h.card.getCaptureTarget();
  assert.ok(target?.isCurrent());
  assert.deepEqual([target.width, target.height], [1080, 1920]);
  assert.equal(await target.capture(), 'file:///cache/piece-capture/piece-1.png');
  assert.equal(h.captures.length, 1);
  h.card.componentWillUnmount();
  await assert.rejects(target.capture(), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
});

test('Premium spacing and placement reach both native preview and saved-export requests', async () => {
  for (const platform of ['ios', 'android']) {
    const android = platform === 'android';
    const version = android ? 'piece.rn_bitmap_renderer.android.v1' : 'piece.rn_bitmap_renderer.ios.v2';
    const packet = sample('short_essay', android ? '4:5' : '9:16');
    const preview = android ? androidBitmapHarness(undefined, packet, { product: true })
      : bitmapHarness(undefined, { packet, version });
    const legacyInput = preview.input();
    const savedHarness = android ? androidBitmapHarness(undefined, copy(packet), { product: true, saved: true })
      : rawHarness({ ...savedSample(packet), renderer_version: version }, undefined, true, undefined, NOW, true);
    const savedCalls = android ? savedHarness.calls : [];
    if (!android) {
      savedHarness.context.NativeModules.PieceTextMetrics.renderBitmapCanvas = async request => {
        savedCalls.push(request);
        return bitmapReply(request);
      };
    }
    try {
      await finishBitmap(preview);
      const previewCalls = android ? preview.calls : preview.bitmapCalls;
      assert.equal(previewCalls.at(-1).text_position, undefined);
      assert.equal(previewCalls.at(-1).margin, android ? 96 : 108);
      Object.assign(packet.plan_capabilities, {
        theme_ids: copy(preview.context.PIECE_STYLE_THEME_IDS),
        font_style_ids: ['system_readable', 'serif_readable'], text_color_ids: ['neutral_ink'],
        text_alignments: ['left', 'center'], text_sizes: ['small', 'standard', 'large'],
        background_styles: ['solid', 'gradient', 'color_bands', 'color_wash', 'dot_pattern', 'stripe_pattern'],
        frame_styles: ['none', 'line', 'double_line'], accent_styles: ['none', 'top_rule', 'corner_marks'],
        custom_colors: true,
        line_spacing_ids: ['compact', 'default', 'relaxed'],
        paragraph_spacing_ids: ['compact', 'default', 'relaxed'],
        content_margin_ids: ['narrow', 'default', 'wide'],
        text_position_ids: ['top', 'center', 'bottom'],
      });
      const selected = { line_spacing: android ? 'compact' : 'relaxed',
        paragraph_spacing: android ? 'relaxed' : 'compact', content_margin: android ? 'narrow' : 'wide',
        text_position: android ? 'top' : 'bottom' };
      Object.assign(packet.visual_recipe.font_style, selected);
      packet.visual_recipe_hash = hash(JSON.stringify(canonical(packet.visual_recipe)));
      const savedRecord = { ...savedSample(packet), renderer_version: version };
      assert.equal(preview.preparePieceNativePreview(display(packet)), null);
      assert.equal(savedHarness.preparePieceNativeSavedDisplay(savedRecord), null);
      for (const h of [preview, savedHarness]) Object.assign(h.context.NativeModules.PieceTextMetrics, {
        bitmapRendererVersion: version, visualStyleVersion: 'piece.visual_style.v1',
        gradientBackdropVersion: 'piece.gradient_backdrop.v1', appearanceBackdropVersion: 'piece.appearance_backdrop.v1',
        layoutEditVersion: 'piece.layout_edit.v1',
      });
      preview.replace(packet);
      savedHarness.replace(savedRecord);
      const comparable = value => { const r = copy(value); delete r.key; return r; };
      assert.deepEqual(comparable(preview.input()), comparable(savedHarness.input()));
      const input = preview.input();
      assert.equal(input.frameMargin, legacyInput.margin);
      assert.equal(input.margin, android ? 72 : 132);
      assert.equal(input.lineRatio, android ? 1.40 : 1.75);
      assert.equal(input.paragraphRatio, android ? 0.95 : 0.30);
      assert.equal(input.textPosition, selected.text_position);
      await finishBitmap(preview);
      await finishBitmap(savedHarness);
      assert.equal(preview.card.state.measurement.phase, 'native_checked');
      assert.equal(savedHarness.card.state.measurement.phase, 'native_checked');
      for (const request of [previewCalls.at(-1), savedCalls.at(-1)]) {
        assert.equal(request.margin, input.margin);
        assert.equal(request.content_width, 1080 - 2 * input.margin);
        assert.equal(request.line_height, Math.ceil(input.sizes[0] * input.lineRatio));
        assert.equal(request.rows.find(row => row.gap_after > 0).gap_after, request.line_height * input.paragraphRatio);
        assert.equal(request.text_position, selected.text_position);
      }
      assert.ok(savedHarness.card.getCaptureTarget()?.isCurrent());
    } finally {
      preview.card.componentWillUnmount();
      savedHarness.card.componentWillUnmount();
    }
  }
});

test('Android opt-in card mounts native bitmap from current rows and only exposes harness capture', async () => {
  const h = androidBitmapHarness(v => v, sample('quote', '9:16'));
  assert.equal(h.preparePieceNativePreview(display(h.packet)), null);
  assert.equal(h.preparePieceNativeCard({ display: display(h.packet) }), null);
  assert.equal(h.preparePieceNativeSavedDisplay({ ...savedSample(h.packet), renderer_version: androidBitmapProfile }), null);
  assert.equal(h.isPieceBitmapSaveAdmitted(h.packet, Object.freeze({})), false);
  assert.equal(h.supportsPieceBitmapCreation(), false);
  assert.equal(h.card.getAndroidRasterTarget(), null);
  assert.equal(h.find('piece-bitmap-canvas').type, 'PieceAndroidBitmapCanvas');
  await finishBitmap(h);
  assert.equal(h.card.state.measurement.phase, 'native_checked');
  assert.equal(h.calls.length, 1);
  const request = h.calls[0];
  assert.equal(request.version, 'piece.native_android_bitmap_canvas.v1');
  assert.equal(request.profile, androidBitmapProfile);
  assert.equal(request.raster_scale, undefined);
  assert.deepEqual(copy(request.colors), Object.fromEntries(['canvas','surface','border','text','branding']
    .map(name => [name, h.input().colors[name]])));
  assert.ok(request.rows.every(row => row.width === request.content_width));
  assert.equal(request.rows.at(-1).text, 'Emlis');
  assert.ok(h.candidateCalls.length > 0);
  assert.ok(h.candidateCalls.every(call => !call.method));
  assert.equal(h.fit.length, 0);
  assert.equal(h.card.getCaptureTarget(), null);
  const target = h.card.getAndroidRasterTarget();
  assert.ok(target?.isCurrent());
  assert.deepEqual([target.width,target.height],[1080,1920]);
  assert.equal(h.timers.size,0);
  h.now(NOW + 8001); h.monotonic(8001);
  assert.equal(await target.capture(), 'file:///cache/piece-capture/piece-1.png');
  assert.deepEqual(h.captures, [[request.canvas_tag, h.card.bitmapArtifact.token, request.binding_token]]);
  h.card.bitmapInvalidated({ nativeEvent: { binding_token: request.binding_token, artifact_token:'other-artifact' } });
  assert.equal(target.isCurrent(),true);
  h.card.bitmapInvalidated({ nativeEvent: { binding_token: request.binding_token, artifact_token:h.card.bitmapArtifact.token } });
  assert.equal(target.isCurrent(),false);
  await assert.rejects(target.capture(), /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  assert.equal(h.captures.length,1);
  assert.equal(h.releases.length,1);
  h.card.componentWillUnmount();
});

test('Android card rejects mismatched proof and releases only its reported native artifact', async () => {
  for (const mutate of [
    v => ({ ...v, platform:'ios' }), v => ({ ...v, preview_key:'different' }),
    v => ({ ...v, binding_token:'different' }), v => ({ ...v, raster_scale:2 }),
    v => ({ ...v, rows:[{ ...v.rows[0], tag:9 }, ...v.rows.slice(1)] }),
    v => ({ ...v, rows:[{ ...v.rows[0], line_left:1080 }, ...v.rows.slice(1)] }),
    v => ({ ...v, rows:[{ ...v.rows[0], origin:[-1,0] }, ...v.rows.slice(1)] }),
    v => ({ ...v, rows:[{ ...v.rows[0], ink:[-1,1,2,3] }, ...v.rows.slice(1)] }),
    v => ({ ...v, rows:v.rows.map(row => row.kind === 'branding'
      ? { ...row, ink:[...row.ink.slice(0,3), row.ink[1] + 41] } : row) }),
    v => ({ ...v, overflow:true, checked:false, rows:[] }),
  ]) {
    const h = androidBitmapHarness(v => mutate(copy(v)));
    await finishBitmap(h);
    assert.equal(h.card.state.measurement.phase, 'unavailable');
    assert.equal(h.card.getAndroidRasterTarget(), null);
    assert.deepEqual(h.releases, [[h.calls[0].canvas_tag, 'android-' + h.calls[0].binding_token]]);
    h.card.componentWillUnmount();
  }
});

test('Android quote centers the line when the mounted layout starts at the right', async () => {
  const h = androidBitmapHarness((_, request) => androidBitmapReply(request, true), sample('quote', '9:16'));
  await finishBitmap(h);
  const artifact = h.card.state.measurement.bitmapCanvas;
  const proof = artifact.rows[0], request = h.calls[0];
  assert.ok(proof.localInk[0] > 0);
  assert.equal(proof.ink[0], Math.floor(request.margin +
    (request.content_width - Math.max(request.rows[0].line_width, 200)) / 2));
  assert.ok(h.card.getAndroidRasterTarget()?.isCurrent());
  h.card.componentWillUnmount();
});

test('Android proof arriving after source replacement is released and stale capture files are removed by exact path', async () => {
  let deliver, reply;
  const first = androidBitmapHarness(v => { reply = v; return new Promise(resolve => { deliver = resolve; }); });
  await finishBitmap(first);
  first.replace({ ...first.packet, preview_revision:2 });
  deliver(reply); await tickV9();
  assert.equal(first.card.getAndroidRasterTarget(),null);
  assert.deepEqual(first.releases,[[reply.canvas_tag,reply.artifact_token]]);
  first.card.componentWillUnmount();

  const second = androidBitmapHarness();
  await finishBitmap(second);
  const target = second.card.getAndroidRasterTarget();
  second.module.captureAndroidBitmapCanvas = () => new Promise(resolve => { deliver = resolve; });
  const capture = target.capture();
  second.replace({ ...second.packet, preview_revision:2 });
  deliver('file:///cache/piece-capture/piece-123.png');
  await assert.rejects(capture, /PIECE_NATIVE_MEASUREMENT_UNAVAILABLE/);
  assert.deepEqual(second.removed, ['/cache/piece-capture/piece-123.png']);
  assert.equal(second.card.getAndroidRasterTarget(),null);
  second.card.componentWillUnmount();
});
