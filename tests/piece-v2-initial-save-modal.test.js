'use strict';
/**
 * Bounded source tests for the initial-save presentation seam.
 * Run: node --test tests/piece-v2-initial-save-modal.test.js
 * Actual PiecePreviewModal module; React element creation/native components
 * and PieceVisualCard are test doubles. No renderer admission, HTTP, DB,
 * native drawing, full host flow, or device acceptance is asserted here.
 * PIECE_TEST_ROOT permits running the identical tests against a pinned baseline.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = process.env.PIECE_TEST_ROOT || path.resolve(__dirname, '..');
const alerts = [];
const source = fs.readFileSync(path.join(root, 'components/piece/PiecePreviewModal.js'), 'utf8');
// Follow the existing Piece source-test harness: strip only the known
// single-line imports and the default export. Do not need experimental VM
// modules, a new dependency, a runtime flag, or a replacement product module.
const renderPromise = Promise.resolve((() => {
  const imports = source.match(/^import .*;$/gm) || [];
  assert.deepEqual(imports, [
    "import React from 'react';",
    "import { Alert, KeyboardAvoidingView, Modal, Platform, View, Text, TextInput, ScrollView, Pressable, ActivityIndicator, useWindowDimensions } from 'react-native';",
    "import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';",
    "import PieceVisualCard from './PieceVisualCard';",
    "import NexusPieceCard from '../../screens/nexus/NexusPieceCard';",
    "import Button from '../CocolonButton';",
    "import { useTheme } from '../../theme/ThemeContext';",
    "import { PREMIUM_UI_ENABLED } from '../../lib/subscriptionUiAvailability';",
    "import { makeUiTokens, MODAL_ORIENTATIONS } from '../../ui/uiTokens';",
    "import { hasPiecePlusEditorOptions } from '../../features/piece/pieceApi';",
    "import { PIECE_THEME_COLORS, PIECE_THEME_LABELS, PIECE_THEME_IDS, PIECE_STYLE_THEME_IDS, normalizePieceHexColor, pieceAppearanceBackdrop, pieceCustomColorSelection, pieceDefaultTextAlignment, pieceLayoutEditSelection, pieceThemeVisualSelection, resolvePieceThemeColors } from '../../features/piece/piecePalette';",
  ]);
  const marker = name => ({ component: name });
  const context = vm.createContext({
    Alert: { alert: (...args) => alerts.push(args) },
    Platform: { OS: 'ios' },
    React: { createElement: (type, props, ...children) => ({ type, props: props || {}, children }) },
    ...Object.fromEntries(['KeyboardAvoidingView', 'Modal', 'View', 'Text', 'TextInput', 'ScrollView', 'Button', 'Pressable', 'ActivityIndicator',
      'SafeAreaProvider', 'SafeAreaView', 'PieceVisualCard', 'NexusPieceCard'].map(name => [name, marker(name)])),
  });
  const executable = source.replace(/^import .*;$/gm, '').replace(/^export default /gm, '');
  const palette = fs.readFileSync(path.join(root, 'features/piece/piecePalette.js'), 'utf8')
    .replace(/^export /gm, '');
  const pieceApi = fs.readFileSync(path.join(root, 'features/piece/pieceApi.js'), 'utf8')
    .replace(/^import .*;$/gm, '').replace(/^export /gm, '');
  const uiTokens = fs.readFileSync(path.join(root, 'ui/uiTokens.js'), 'utf8').replace(/^export /gm, '');
  vm.runInContext(uiTokens + '\n' + palette + `\n{${pieceApi}\nglobalThis.hasPiecePlusEditorOptions = hasPiecePlusEditorOptions;}` +
    '\n' + executable + '\nglobalThis.renderModal = PiecePreviewModal;', context,
    { filename: 'components/piece/PiecePreviewModal.js' });
  return context;
})());

function fixture(overrides = {}) {
  const preview = {
    preview_id: '11111111-1111-4111-8111-111111111111', preview_revision: 3,
    visual_recipe_hash: 'a'.repeat(64), piece_text_hash: 'b'.repeat(64), content_payload_hash: 'c'.repeat(64),
    format_type: 'short_essay', content_status: 'original', piece_text: 'テスト用の本文です。\n順番を変えずに保持します。',
    eligible_formats: ['short_essay'], content_payload: { body_blocks: ['テスト用の本文です。', '順番を変えずに保持します。'] },
    visual_recipe: { theme: { theme_id: 'soft_paper' }, aspect_ratio: '4:5', branding: { branding_mode: 'required_small' } },
    quota: { subscription_tier: 'free', month_key: '2026-10', remaining_count: 2, save_limit: 5 },
    plan_capabilities: { format_selection: 'fixed', theme_ids: ['soft_paper', 'quiet_night'],
      aspect_ratios: ['4:5'], branding_modes: ['required_small'] },
  };
  return { phase: 'received', hashVerified: true, preview, visualToken: Object.freeze({}),
    canSave: true, canRetry: false, ...overrides };
}
function nodes(tree) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...(tree.children || []).flatMap(nodes)];
}
function text(tree) {
  if (typeof tree === 'string') return tree;
  if (!tree || typeof tree !== 'object') return '';
  return (Array.isArray(tree) ? tree : tree.children || []).map(text).join('\n');
}
function initial(tree) { return nodes(tree).filter(node => node.props?.testID === 'piece-initial-save'); }
function button(tree, title) { return nodes(tree).find(node => node.type?.component === 'Button' && node.props.title === title); }
async function editor(display, props = {}, viewport = { width: 366, height: 420 }, window = { width: 390, height: 844, fontScale: 1 }) {
  const context = await renderPromise;
  const states = [];
  const { premiumUiEnabled = true, appBackground = '#F7F1F8', appTitleColor = '#800020', ...screenProps } = props;
  const componentProps = { visible: true, display, onSave() {}, ...screenProps };
  function draw() {
    let index = 0;
    context.PREMIUM_UI_ENABLED = premiumUiEnabled;
    context.useTheme = () => ({ colors: { BG_SILVER: appBackground, TITLE_GOLD: appTitleColor, TEXT_ON_LIGHT: '#312436', TEXT_SUBTLE: '#6B5D6E' } });
    context.useWindowDimensions = () => window;
    context.React.useState = initial => {
      const slot = index++;
      if (!(slot in states)) states[slot] = initial;
      return [states[slot], change => { states[slot] = typeof change === 'function' ? change(states[slot]) : change; }];
    };
    context.React.useRef = initial => {
      const slot = index++;
      if (!(slot in states)) states[slot] = { current: initial };
      return states[slot];
    };
    return context.renderModal(componentProps);
  }
  const lookup = (tree, id) => nodes(tree).find(node => node.props.testID === id);
  lookup(draw(), 'piece-artwork-viewport')?.props.onLayout({ nativeEvent: { layout: viewport } });
  function panel(key) {
    const section = key === 'details' ? 'details' :
      ['theme_id', 'background_color', 'text_color', 'text_color_id'].includes(key) ? 'colors' :
        ['branding_mode', 'content_margin', 'frame_style', 'accent_style'].includes(key) ? 'image' : 'text';
    const previous = draw();
    if (lookup(previous, `piece-editor-panel-${key}`)) return previous;
    lookup(previous, `piece-editor-section-${section}`)?.props.onPress();
    lookup(draw(), `piece-editor-tab-${key}`)?.props.onPress();
    return draw();
  }
  return { draw, panel, update: next => Object.assign(componentProps, next) };
}
async function render(display, props = {}, picker) {
  const surface = await editor(display, props);
  return picker ? surface.panel(picker) : surface.draw();
}

test('every visible state uses its own modal safe area for both the header and fixed close control', async () => {
  for (const phase of ['received', 'loading', 'unavailable', 'saved']) {
    const tree = await render(fixture({ phase, message: 'この入力からは現在Pieceを作成できません。' }));
    assert.equal(tree.type.component, 'Modal');
    assert.deepEqual(Array.from(tree.props.supportedOrientations), ['portrait', 'landscape-left', 'landscape-right']);
    const provider = tree.children[0];
    assert.equal(provider.type.component, 'SafeAreaProvider', 'measure the native modal, not its presenting screen');
    assert.equal(provider.props.initialMetrics, undefined, 'do not seed a remounting modal with stale window metrics');
    const safe = provider.children[0];
    assert.equal(safe.type.component, 'SafeAreaView');
    assert.deepEqual(Array.from(safe.props.edges).sort(), ['bottom', 'left', 'right', 'top']);
    assert.equal(safe.props.mode, 'padding');
    assert.equal(safe.props.style.flex, 1);
    const body = safe.children[0], scroll = body.children.find(n => n?.type?.component === 'ScrollView');
    if (phase === 'received') {
      assert.ok(nodes(body).some(n => n.props.testID === 'piece-artwork-viewport'));
      assert.ok(nodes(body).some(n => n.props.testID === 'piece-editor-toolbar' && n.props.accessibilityRole === 'tablist'));
    } else {
      assert.equal(scroll.props.style.flex, 1, 'long content scrolls within the available safe height');
    }
    assert.ok(body.children.some(n => n?.props?.accessibilityRole === 'header'));
    assert.ok(button(body, '閉じる'));
    assert.equal(button(scroll, '閉じる'), undefined, 'close remains outside the long scrolling content');
  }
});

test('text preview shows the authored paragraphs and two equally presented destinations without an image or a save step', async () => {
  const display = fixture(), actions = [];
  let closed = 0;
  const tree = await render(display, { textFirst: true, inline: true, displayName: 'テスト利用者',
    onSave: () => assert.fail(), onPost: (...args) => actions.push(['post', ...args]),
    onSaveImage: (...args) => actions.push(['image', ...args]), onCancel: () => assert.fail(),
    onClose: () => { closed++; } });
  const postCard = nodes(tree).find(node => node.type?.component === 'NexusPieceCard');
  assert.equal(postCard.props.draft, true);
  assert.equal(postCard.props.item.body, display.preview.piece_text);
  assert.equal(postCard.props.item.owner.display_name, 'テスト利用者');
  assert.ok(!nodes(tree).some(node => node.type?.component === 'Modal'));
  assert.ok(!nodes(tree).some(node => node.type?.component === 'PieceVisualCard'));
  assert.ok(!button(tree, 'アプリ内に投稿する'));
  assert.ok(!button(tree, '画像を保存'));
  assert.ok(!button(tree, '自分のピースに保存'));
  assert.equal(button(tree, '候補を取り消す'), undefined);
  button(tree, '閉じる').props.onPress();
  assert.equal(closed, 1);
  assert.equal(initial(tree).length, 0);
  for (const title of ['Emlisに投稿', '画像化する']) {
    const item = button(tree, title);
    assert.equal(item.props.variant, 'secondary');
    item.props.onPress();
  }
  assert.deepEqual(actions.map(([action]) => action), ['post', 'image']);
  assert.ok(actions.every(([, identity, token]) => identity.preview_id === display.preview.preview_id && token === display.visualToken));
});

test('text review explains an adjusted body and keeps a ready body free of adjustment notices', async () => {
  const notice = '伝えたい内容を保ちながら、共有に向けた調整がされています。';
  for (const status of ['ready', 'adjusted']) {
    const display = fixture();
    display.preview.content_status = status;
    const tree = await render(display, { textFirst: true, inline: true });
    const scroll = nodes(tree).find(node => node.type?.component === 'ScrollView');
    assert.equal(scroll.children.find(node => node?.type?.component === 'NexusPieceCard').props.item.body,
      display.preview.piece_text);
    assert.equal(scroll.children.filter(node => node?.children?.includes(notice)).length, status === 'adjusted' ? 1 : 0);
  }
});

test('a rejected creation explains the current input without claiming saving/export are globally disabled', async () => {
  const message = 'この入力からは現在Pieceを作成できません。';
  const tree = await render(fixture({ phase: 'unavailable', message, preview: null }));
  assert.ok(text(tree).includes(message));
  assert.ok(!text(tree).includes('まだ利用できません'));
  assert.equal(initial(tree).length, 0);
  assert.ok(button(tree, '閉じる'));
});

// Positive cases are explicit synthetic host projections, not proof that the
// current product host supplies true or that the prototype is admitted.
test('explicit admitted projection exposes one initial-save action without calling it on render', async () => {
  let calls = 0;
  const tree = await render(fixture(), { onSave() { calls++; } });
  assert.equal(initial(tree).length, 1);
  assert.equal(initial(tree)[0].props.title, 'Pieceを保存');
  assert.equal(initial(tree)[0].props.accessibilityLabel, 'このPieceを自分用に保存');
  assert.equal(calls, 0);
});
test('one press forwards only the exact preview identity and the same opaque display token', async () => {
  const display = fixture();
  const calls = [];
  const tree = await render(display, { onSave(...args) { calls.push(args); } });
  assert.equal(initial(tree).length, 1);
  initial(tree)[0].props.onPress();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].length, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(calls[0][0])), {
    preview_id: display.preview.preview_id, preview_revision: 3, visual_recipe_hash: 'a'.repeat(64),
  });
  assert.equal(Object.isFrozen(calls[0][0]), true);
  assert.equal(calls[0][1], display.visualToken);
});
test('the rendered save callback retains its original identity/token, not later mutations', async () => {
  const display = fixture(), token = display.visualToken, calls = [];
  const tree = await render(display, { onSave(...args) { calls.push(args); } });
  assert.equal(initial(tree).length, 1);
  display.preview.preview_id = '22222222-2222-4222-8222-222222222222';
  display.preview.preview_revision = 99;
  display.preview.visual_recipe_hash = 'd'.repeat(64);
  display.visualToken = Object.freeze({ replacement: true });
  initial(tree)[0].props.onPress();
  assert.equal(calls[0][0].preview_id, '11111111-1111-4111-8111-111111111111');
  assert.equal(calls[0][0].preview_revision, 3);
  assert.equal(calls[0][0].visual_recipe_hash, 'a'.repeat(64));
  assert.equal(calls[0][1], token);
  // Rejection of stale identities remains the controller/host's responsibility.
});
test('ready save presentation does not simultaneously say Piece saving is unavailable', async () => {
  const tree = await render(fixture(), {}, 'details');
  assert.equal(initial(tree).length, 1);
  assert.ok(text(tree).includes('画像の書き出し・共有は、保存したPieceの詳細画面から行えます。'));
  assert.ok(!text(tree).includes('Pieceの保存・画像の書き出し・共有は、まだ利用できません。'));
});

for (const [label, canSave] of [['missing', undefined], ['false', false], ['number', 1], ['string', 'true'],
  ['object', {}], ['array', []], ['null', null]]) {
  test(`no save action for non-strict canSave: ${label}`, async () => {
    assert.equal(initial(await render(fixture({ canSave }))).length, 0);
  });
}
for (const [label, onSave] of [['missing', undefined], ['null', null], ['true', true], ['string', 'save']]) {
  test(`no save action without a function handler: ${label}`, async () => {
    assert.equal(initial(await render(fixture(), { onSave })).length, 0);
  });
}
for (const phase of ['idle', 'hidden', 'loading', 'unavailable', 'cancelled', 'saved', 'unknown']) {
  test(`no initial save outside received phase: ${phase}`, async () => {
    assert.equal(initial(await render(fixture({ phase, message: 'test' }))).length, 0);
  });
}
for (const [label, hashVerified] of [['false', false], ['missing', undefined], ['string', 'true']]) {
  test(`no initial save without strict hash verification: ${label}`, async () => {
    assert.equal(initial(await render(fixture({ hashVerified }))).length, 0);
  });
}
for (const [label, visualToken] of [['missing', undefined], ['null', null], ['false', false], ['empty', '']]) {
  test(`no initial save without a display token: ${label}`, async () => {
    assert.equal(initial(await render(fixture({ visualToken }))).length, 0);
  });
}
for (const field of ['loadingKind', 'retryKind']) {
  test(`save-in-progress/recovery never creates an initial save even with contradictory received data: ${field}`, async () => {
    assert.equal(initial(await render(fixture({ [field]: 'save' }))).length, 0);
  });
}
test('no initial save without the preview', async () => {
  assert.equal(initial(await render(fixture({ preview: null }))).length, 0);
});
test('no initial save in a closed modal', async () => {
  assert.equal(await render(fixture(), { visible: false }), null);
});
test('native inspection and remaining quota cannot create canSave', async () => {
  const display = fixture({ canSave: undefined, native_checked: true, layout_state: 'fit' });
  display.preview.quota.remaining_count = null;
  assert.equal(initial(await render(display)).length, 0);
});
test('a candidate without save permission does not claim the whole Piece feature is unavailable', async () => {
  const tree = await render(fixture({ canSave: false }));
  assert.equal(initial(tree).length, 0);
  assert.ok(!text(tree).includes('Pieceの保存・画像の書き出し・共有は、まだ利用できません。'));
});

// Existing modal responsibilities are retained. No host/controller/renderer
// behavior is inferred from these element and callback checks.
test('canonical text and the existing visual-card input remain unchanged', async () => {
  const display = fixture(), tree = await render(display, {}, 'details');
  const canonical = nodes(tree).find(node => node.props?.testID === 'piece-canonical-text');
  const card = nodes(tree).find(node => node.type?.component === 'PieceVisualCard');
  assert.equal(canonical.children[0], display.preview.piece_text);
  assert.equal(canonical.props.selectable, true);
  assert.equal(card.props.display, display);
});
test('the modal forwards local fit evidence without turning it into save admission', async () => {
  const calls = [], onSaveFitChange = (...args) => calls.push(args);
  const tree = await render(fixture({ canSave: false }), { onSaveFitChange });
  const card = nodes(tree).find(node => node.type?.component === 'PieceVisualCard');
  assert.equal(card.props.onSaveFitChange, onSaveFitChange);
  assert.equal(calls.length, 0); assert.equal(initial(tree).length, 0);
  const handle = Object.freeze({ isCurrent: () => true });
  card.props.onSaveFitChange(handle, null);
  assert.deepEqual(calls, [[handle, null]]); assert.equal(initial(tree).length, 0);
});
test('cancel uses the existing identity/token callback without saving', async () => {
  const display = fixture(), calls = [];
  let saves = 0;
  const tree = await render(display, { onSave() { saves++; }, onCancel(...args) { calls.push(args); } }, 'details');
  button(tree, '候補を取り消す').props.onPress();
  assert.equal(saves, 0);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0].preview_id, display.preview.preview_id);
  assert.equal(calls[0][1], display.visualToken);
});
test('visual setting changes preserve the existing callback', async () => {
  const display = fixture(), calls = [];
  const tree = await render(display, { onVisualChange(...args) { calls.push(args); } }, 'theme_id');
  nodes(tree).find(node => node.type?.component === 'Pressable' &&
    node.props.accessibilityLabel === '配色：静かな夜').props.onPress();
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0].theme_id, 'quiet_night');
  assert.equal(calls[0][0].aspect_ratio, '4:5');
  assert.equal(calls[0][2], display.visualToken);
});
test('Free shows all twelve colors and locked controls without offering canvas or text size changes', async () => {
  const display = fixture(), original = JSON.stringify(display.preview), changes = [];
  const surface = await editor(display, { onVisualChange: (...args) => changes.push(args) });
  const all = nodes(surface.panel('theme_id'));
  assert.equal(all.filter(node => node.props.testID?.startsWith('piece-theme-option-')).length, 12);
  assert.equal(all.filter(node => node.props.testID?.startsWith('piece-theme-lock-')).length, 10);
  const night = all.find(node => node.props.testID === 'piece-theme-option-quiet_night');
  assert.equal(night.props.disabled, false);
  alerts.length = 0;
  const locked = ['piece-theme-option-rose_paper', 'piece-option-branding_mode-required_small', 'piece-option-branding_mode-off'];
  for (const id of locked) {
    const panel = id.includes('branding_mode') ? 'branding_mode' : 'theme_id';
    const option = nodes(surface.panel(panel)).find(node => node.props.testID === id);
    assert.equal(option.props.disabled, false, 'locked settings remain tappable for an explanation');
    option.props.onPress();
  }
  assert.equal(alerts.length, locked.length);
  assert.ok(alerts.every(args => args[0] === 'サブスク加入者限定です'));
  assert.ok(alerts.every(args => !args[1].includes('比率')));
  const imageOptions = nodes(surface.panel('branding_mode'));
  assert.equal(imageOptions.some(node => node.props.testID?.includes('aspect_ratio')), false);
  assert.equal(imageOptions.some(node => node.props.testID === 'piece-editor-tab-text_size'), false);
  assert.equal(changes.length, 0);
  assert.equal(JSON.stringify(display.preview), original);
});
for (const tier of ['plus', 'premium']) test(`${tier} can select paid colors and logo while keeping the tall canvas and source`, async () => {
  const display = fixture(), calls = [];
  display.preview.quota.subscription_tier = tier;
  display.preview.visual_recipe.aspect_ratio = '9:16';
  display.preview.visual_recipe.branding.branding_mode = 'required_subtle';
  display.preview.plan_capabilities = {
    format_selection: tier === 'plus' ? 'automatic' : 'eligible_choice',
    theme_ids: ['soft_paper', 'quiet_night', 'rose_paper', 'rose_berry', 'sand_umber', 'sand_olive',
      'mist_slate', 'mist_teal', 'lavender_ink', 'lavender_plum', 'forest_mint', 'ocean_ice'],
    aspect_ratios: ['9:16'], branding_modes: ['required_subtle', 'off'],
  };
  const original = JSON.stringify(display.preview);
  const surface = await editor(display, { onVisualChange: (...args) => calls.push(args) });
  assert.equal(nodes(surface.panel('theme_id')).filter(node => node.props.testID?.startsWith('piece-theme-lock-')).length, 0);
  alerts.length = 0;
  for (const id of ['piece-theme-option-ocean_ice', 'piece-option-branding_mode-off']) {
    const panel = id.includes('branding_mode') ? 'branding_mode' : 'theme_id';
    nodes(surface.panel(panel)).find(node => node.props.testID === id).props.onPress();
  }
  assert.equal(alerts.length, 0);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls.map(args => [args[0].theme_id, args[0].aspect_ratio, args[0].branding_mode]),
    [['ocean_ice', '9:16', 'required_subtle'], ['soft_paper', '9:16', 'off']]);
  assert.equal(nodes(surface.panel('branding_mode')).some(node => node.props.testID?.includes('aspect_ratio')), false);
  assert.ok(calls.every(args => args[2] === display.visualToken));
  assert.equal(JSON.stringify(display.preview), original);
});
test('negotiated Piece options keep Plus on background colors and bind Premium style changes to the visible preview', async () => {
  const display = fixture(), calls = [];
  const preview = display.preview;
  preview.quota.subscription_tier = 'plus';
  preview.visual_recipe.branding.branding_mode = 'required_subtle';
  preview.visual_recipe.font_style = { font_style_id: 'system_readable', font_style_version: 1 };
  preview.plan_capabilities.font_style_ids = [];
  preview.plan_capabilities.text_color_ids = [];
  preview.plan_capabilities.text_alignments = ['left', 'center'];
  preview.plan_capabilities.text_sizes = ['small', 'standard', 'large'];
  preview.plan_capabilities.background_styles = [];
  preview.plan_capabilities.theme_ids.push('sage_paper', 'peach_paper', 'slate_paper');
  const options = { onVisualChange: (...args) => calls.push(args) };
  const surface = await editor(display, options);
  const has = (tree, id) => nodes(tree).find(node => node.props.testID === id);
  const plus = surface.draw();
  assert.ok(!has(plus, 'piece-editor-tab-font_style_id'));
  assert.ok(!has(plus, 'piece-editor-tab-background_style'));
  const palette = surface.panel('theme_id');
  assert.equal(nodes(palette).filter(node => node.props.testID?.startsWith('piece-theme-option-')).length, 15);
  has(palette, 'piece-theme-option-sage_paper').props.onPress();
  assert.equal(calls[0][0].theme_id, 'sage_paper');
  assert.ok(!Object.hasOwn(calls[0][0], 'text_color_id'));
  has(surface.panel('text_alignment'), 'piece-option-text_alignment-center').props.onPress();
  assert.equal(calls[1][0].text_alignment, 'center');
  assert.equal(has(surface.panel('text_size'), 'piece-option-text_size-standard').props.accessibilityState.selected, true);
  assert.equal(has(surface.panel('text_size'), 'piece-option-text_size-large'), undefined);
  has(surface.panel('text_size'), 'piece-option-text_size-small').props.onPress();
  assert.equal(calls[2][0].text_size, 'small');
  preview.quota.subscription_tier = 'premium';
  preview.plan_capabilities.font_style_ids = ['system_readable', 'serif_readable'];
  preview.plan_capabilities.text_color_ids = ['neutral_ink'];
  preview.plan_capabilities.background_styles = ['solid', 'gradient'];
  has(surface.panel('font_style_id'), 'piece-option-font_style_id-serif_readable').props.onPress();
  has(surface.panel('text_color_id'), 'piece-option-text_color_id-neutral_ink').props.onPress();
  assert.deepEqual(calls.slice(3).map(args => [args[0].font_style_id, args[0].text_color_id]),
    [['serif_readable', null], ['system_readable', 'neutral_ink']]);
  assert.equal(has(surface.panel('theme_id'), 'piece-editor-tab-background_style'), undefined);
  assert.ok(calls.every(args => args[1].visual_recipe_hash === preview.visual_recipe_hash && args[2] === display.visualToken));
});
test('Plus shows the curated palette directly and retains the saved background while editing text', async () => {
  const display = fixture(), calls = [];
  const preview = display.preview;
  preview.quota.subscription_tier = 'plus';
  preview.visual_recipe.theme.theme_id = 'rose_berry';
  preview.visual_recipe.theme.background_style = 'floral_pattern';
  preview.visual_recipe.font_style = { font_style_id: 'system_readable' };
  preview.visual_recipe.branding.branding_mode = 'required_subtle';
  Object.assign(preview.plan_capabilities, {
    format_selection: 'automatic', theme_ids: ['soft_paper', 'deep_teal', 'warm_coral'],
    font_style_ids: ['system_readable', 'serif_readable'], text_alignments: ['left', 'center', 'right'],
    text_sizes: ['small_expanded', 'standard', 'large_expanded'],
    background_styles: ['solid', 'dot_pattern', 'stripe_pattern', 'floral_pattern'],
  });
  const surface = await editor(display, { premiumUiEnabled: false, onVisualChange: (...args) => calls.push(args) });
  const find = (tree, id) => nodes(tree).find(node => node.props.testID === id);
  const palette = surface.panel('theme_id');
  assert.deepEqual(nodes(palette).filter(node => node.props.testID?.startsWith('piece-theme-option-'))
    .map(node => node.props.testID), ['soft_paper', 'deep_teal', 'warm_coral', 'rose_berry'].map(id => `piece-theme-option-${id}`));
  assert.equal(find(palette, 'piece-theme-option-rose_berry').props.disabled, true);
  assert.equal(find(palette, 'piece-editor-properties'), undefined);
  assert.doesNotMatch(text(palette), /テーマ|背景の柄/);
  find(surface.panel('font_style_id'), 'piece-option-font_style_id-serif_readable').props.onPress();
  assert.equal(calls[0][0].font_style_id, 'serif_readable');
  assert.equal(calls[0][0].background_style, 'floral_pattern');
  assert.equal(calls[0][0].theme_id, 'rose_berry');
  assert.equal(calls[0][0].text_size, 'standard');
  const sizes = surface.panel('text_size');
  assert.deepEqual(nodes(sizes).filter(node => node.props.testID?.startsWith('piece-option-text_size-'))
    .map(node => node.props.accessibilityLabel), ['文字サイズ：標準', '文字サイズ：小さい']);
  find(sizes, 'piece-option-text_size-small_expanded').props.onPress();
  assert.equal(calls[1][0].text_size, 'small_expanded');
  const right = find(surface.panel('text_alignment'), 'piece-option-text_alignment-right');
  assert.equal(right.props.accessibilityLabel, '文字の配置：右揃え');
  right.props.onPress();
  assert.equal(calls[2][0].text_alignment, 'right');
  assert.equal(find(surface.panel('theme_id'), 'piece-editor-tab-background_color'), undefined);
});

test('Premium appearance choices keep the other selected styles and stay absent for Plus', async () => {
  const display = fixture(), calls = [];
  const { preview } = display;
  preview.quota.subscription_tier = 'premium';
  preview.visual_recipe.theme.background_style = 'dot_pattern';
  preview.visual_recipe.theme.frame_style = 'double_line';
  preview.visual_recipe.theme.accent_style = 'corner_marks';
  Object.assign(preview.plan_capabilities, { background_styles: ['solid', 'gradient', 'color_bands', 'color_wash',
    'dot_pattern', 'stripe_pattern'], frame_styles: ['none', 'line', 'double_line'],
  accent_styles: ['none', 'top_rule', 'corner_marks'] });
  const options = { onVisualChange: (...args) => calls.push(args) };
  const surface = await editor(display, options);
  const pick = (field, value) => nodes(surface.panel(field)).find(node => node.props.testID === `piece-option-${field}-${value}`);
  assert.equal(nodes(surface.panel('theme_id')).some(node => node.props.testID?.includes('background_style')), false);
  assert.equal(pick('frame_style', 'double_line').props.accessibilityState.selected, true);
  assert.equal(pick('accent_style', 'corner_marks').props.accessibilityState.selected, true);
  pick('frame_style', 'none').props.onPress();
  pick('accent_style', 'top_rule').props.onPress();
  assert.deepEqual(calls.map(([selection]) => [selection.background_style, selection.frame_style, selection.accent_style]),
    [['dot_pattern', 'none', 'corner_marks'], ['dot_pattern', 'double_line', 'top_rule']]);
  assert.ok(calls.every(([, identity, token]) => identity.visual_recipe_hash === preview.visual_recipe_hash && token === display.visualToken));
  preview.quota.subscription_tier = 'plus';
  Object.assign(preview.plan_capabilities, { background_styles: [], frame_styles: [], accent_styles: [] });
  assert.ok(nodes(await render(display, options)).every(node => !['background_style', 'frame_style', 'accent_style']
    .some(field => node.props.testID === `piece-editor-tab-${field}`)));
});

test('launch hides Premium editors and plan name without changing the saved preview or common controls', async () => {
  const display = fixture();
  const { preview } = display;
  preview.quota.subscription_tier = 'premium';
  preview.eligible_formats.push('quote');
  Object.assign(preview.plan_capabilities, { format_selection: 'eligible_choice',
    font_style_ids: ['system_readable', 'serif_readable'], text_color_ids: ['neutral_ink'],
    text_alignments: ['left', 'center'], text_sizes: ['small', 'standard', 'large'],
    background_styles: ['solid', 'gradient'], frame_styles: ['none', 'line'],
    accent_styles: ['none', 'top_rule'], custom_colors: true, line_spacing_ids: ['default', 'relaxed'] });
  preview.visual_recipe.font_style = { font_style_id: 'serif_readable', text_color: '#FFFFFF' };
  const original = JSON.stringify(preview);
  const surface = await editor(display, { premiumUiEnabled: false, onFormatChange() {} });
  const ids = [surface.draw(), surface.panel('text_alignment'), surface.panel('branding_mode')]
    .flatMap(nodes).map(node => node.props.testID);
  for (const field of ['format', 'font_style_id', 'text_color', 'background_color', 'line_spacing', 'background_style', 'frame_style', 'accent_style']) {
    assert(!ids.includes(`piece-editor-tab-${field}`));
  }
  assert(ids.includes('piece-editor-section-colors'));
  assert(ids.includes('piece-editor-tab-text_alignment'));
  assert(ids.includes('piece-initial-save'));
  assert.doesNotMatch(text(surface.panel('details')), /Premium|選択できる形式/);
  assert.equal(JSON.stringify(preview), original);
});
test('Premium text and background colors independently accept swatches, exact hex and reset', async () => {
  const display = fixture(), edits = [];
  const { preview } = display;
  preview.quota.subscription_tier = 'premium';
  preview.plan_capabilities.custom_colors = true;
  preview.visual_recipe.theme.background_color = '#182745';
  preview.visual_recipe.font_style = { text_color: '#FFFFFF' };
  const surface = await editor(display, { onVisualChange: (...args) => edits.push(args) });
  const lookup = (tree, id) => nodes(tree).find(node => node.props.testID === id);
  assert.equal(surface.draw().children[0].children[0].children[0].props.enabled, false);
  const panel = surface.panel('text_color');
  assert.equal(panel.children[0].children[0].children[0].props.enabled, true);
  lookup(panel, 'piece-hex-text_color').props.onChangeText('bad');
  assert.equal(lookup(surface.draw(), 'piece-hex-apply-text_color').props.disabled, true);
  lookup(surface.draw(), 'piece-hex-text_color').props.onChangeText('7a316f');
  lookup(surface.draw(), 'piece-hex-apply-text_color').props.onPress();
  assert.equal(lookup(surface.panel('text_color'), 'piece-hex-text_color').props.value, '');
  lookup(surface.panel('background_color'), 'piece-option-background_color-#FAF1DF').props.onPress();
  lookup(surface.panel('background_color'), 'piece-option-background_color-null').props.onPress();
  lookup(surface.panel('text_color'), 'piece-option-text_color-null').props.onPress();
  assert.deepEqual(edits.map(([choice, , , edit]) => [choice.text_color, choice.background_color, edit.field, edit.value]), [
    ['#7A316F', '#182745', 'text_color', '#7A316F'],
    ['#FFFFFF', '#FAF1DF', 'background_color', '#FAF1DF'],
    ['#FFFFFF', null, 'background_color', null],
    [null, '#182745', 'text_color', null],
  ]);
  preview.plan_capabilities.custom_colors = false;
  assert.equal(lookup(surface.draw(), 'piece-editor-tab-text_color'), undefined);
  assert.equal(lookup(surface.draw(), 'piece-editor-tab-background_color'), undefined);
});
test('visible color choices and persistent tabs keep the artwork and fit input stable on a compact screen', async () => {
  const display = fixture(), edits = [], onSaveFitChange = () => {};
  const surface = await editor(display, { onVisualChange: (...args) => edits.push(args), onSaveFitChange },
    { width: 296, height: 228 }, { width: 320, height: 568, fontScale: 2.2 });
  const lookup = (tree, id) => nodes(tree).find(node => node.props.testID === id);
  const artwork = tree => lookup(tree, 'piece-artwork-stage');
  const before = surface.draw(), canvasWidth = artwork(before).props.style.width;
  assert.ok(canvasWidth >= 90 && canvasWidth / (4 / 5) < 228);
  assert.equal(artwork(before).children[0].props.onSaveFitChange, onSaveFitChange);
  assert.ok(lookup(before, 'piece-editor-toolbar'));
  assert.ok(lookup(before, 'piece-visual-theme_id'));
  assert.equal(lookup(before, 'piece-editor-section-colors').props.accessibilityState.selected, true);
  lookup(before, 'piece-theme-option-quiet_night').props.onPress();
  assert.ok(lookup(surface.draw(), 'piece-visual-theme_id'), 'the palette stays open while trying colors');

  const open = surface.panel('branding_mode');
  assert.equal(artwork(open).props.style.width, canvasWidth);
  assert.equal(artwork(open).children[0].props.display, display);
  assert.equal(artwork(open).children[0].props.onSaveFitChange, onSaveFitChange);
  assert.equal(lookup(open, 'piece-editor-panel-slot').props.style.height,
    lookup(before, 'piece-editor-panel-slot').props.style.height);
  assert.equal(lookup(open, 'piece-editor-section-image').props.accessibilityState.selected, true);
  assert.ok(lookup(open, 'piece-editor-panel-branding_mode'));
  assert.equal(lookup(open, 'piece-visual-theme_id'), undefined);
  const backToColors = surface.panel('theme_id');
  assert.ok(lookup(backToColors, 'piece-editor-panel-theme_id'));
  assert.equal(artwork(backToColors).props.style.width, canvasWidth);
  assert.equal(edits.length, 1);
  assert.deepEqual(edits[0].slice(2, 3), [display.visualToken]);
});

test('new and saved image editors use the same neutral surround across app themes', async () => {
  const display = fixture();
  display.preview.visual_recipe.font_style = { font_style_id: 'system_readable' };
  display.preview.plan_capabilities.text_sizes = ['standard', 'small'];
  display.preview.plan_capabilities.text_alignments = ['left', 'center'];
  const record = { ...display.preview, preview_id: undefined, piece_id: display.preview.preview_id };
  const savedAppearance = { record, capabilities: display.preview.plan_capabilities };
  for (const [appBackground, appTitleColor] of [['#182237', '#829AD6'], ['#FAEFF3', '#800020']]) {
    const appearance = { appBackground, appTitleColor, premiumUiEnabled: false };
    const draft = await editor(display, appearance);
    const saved = await editor({ phase: 'received' }, { ...appearance, savedAppearance });
    const title = nodes(saved.draw()).find(node => node.props.accessibilityRole === 'header');
    assert.equal(title.props.accessibilityLabel, '画像編集');
    assert.equal(title.children[0], '画像編集');
    const { color, fontSize, lineHeight, fontWeight } = title.props.style;
    assert.deepEqual({ color, fontSize, lineHeight, fontWeight },
      { color: appTitleColor, fontSize: 26, lineHeight: 34, fontWeight: '600' });
    for (const [surface, sourceProp, artworkSource] of [
      [draft, 'display', display],
      [saved, 'savedRecord', record],
    ]) {
      const tree = surface.draw();
      const viewport = nodes(tree).find(node => node.props.testID === 'piece-artwork-viewport');
      const artwork = nodes(viewport).find(node => node.type?.component === 'PieceVisualCard');
      assert.equal(tree.children[0].props.style.backgroundColor, appBackground);
      assert.equal(viewport.props.style.backgroundColor, '#E8E8E8');
      assert.equal(artwork.props[sourceProp], artworkSource);
      const logoPanel = nodes(surface.panel('branding_mode'))
        .find(node => node.props.testID === 'piece-editor-panel-branding_mode');
      assert.match(text(logoPanel).trim(), /^ロゴ\n✓ あり\nなし$/);
      const logoTab = nodes(logoPanel).find(node => node.props.testID === 'piece-editor-tab-branding_mode');
      assert.equal(logoTab.props.accessibilityRole, 'tab');
      assert.equal(logoTab.props.accessibilityState.selected, true);
      for (const field of ['text_size', 'text_alignment']) {
        const textPanel = nodes(surface.panel(field));
        const textTab = textPanel.find(node => node.props.testID === `piece-editor-tab-${field}`);
        assert.deepEqual(logoTab.props.style, textTab.props.style);
      }
    }
  }
});

test('the small editor fits tall artwork and a new preview starts on the color palette', async () => {
  const display = fixture(), compact = { width: 272, height: 186 };
  display.preview.visual_recipe.aspect_ratio = '9:16';
  const surface = await editor(display, {}, compact, { width: 320, height: 568, fontScale: 2.4 });
  const lookup = (tree, id) => nodes(tree).find(node => node.props.testID === id);
  const width = lookup(surface.panel('branding_mode'), 'piece-artwork-stage').props.style.width;
  assert.ok(width > 40 && width / (9 / 16) < compact.height);
  const next = fixture();
  next.preview.preview_id = '22222222-2222-4222-8222-222222222222';
  surface.update({ display: next });
  const replaced = surface.draw();
  assert.equal(lookup(replaced, 'piece-editor-panel-branding_mode'), undefined);
  assert.ok(lookup(replaced, 'piece-editor-panel-theme_id'));
  lookup(replaced, 'piece-artwork-viewport').props.onLayout({ nativeEvent: { layout: { width: 510, height: 342 } } });
  assert.ok(lookup(surface.draw(), 'piece-artwork-stage').props.style.width > width);
});

test('accessible tabs stay available while a setting is selected', async () => {
  const surface = await editor(fixture(), { onVisualChange() {} });
  const lookup = (tree, id) => nodes(tree).find(node => node.props.testID === id);
  const opened = surface.panel('branding_mode');
  for (const id of ['colors', 'image', 'details']) {
    assert.equal(lookup(opened, `piece-editor-section-${id}`).props.accessibilityRole, 'tab');
  }
  assert.equal(lookup(opened, 'piece-editor-section-image').props.accessibilityState.selected, true);
  assert.ok(lookup(opened, 'piece-editor-panel-branding_mode'));
  assert.equal(lookup(opened, 'piece-editor-tab-aspect_ratio'), undefined);
});


test('saved image fit failure reports the displayed recipe and disables continuing when the host revokes export', async () => {
  const { preview } = fixture();
  const record = { ...preview, piece_id: '11111111-1111-4111-8111-111111111111' };
  const draft = { ...record, visual_recipe_hash: 'a'.repeat(64) };
  const failures = [];
  const appearance = { record, capabilities: preview.plan_capabilities, busy: false,
    onUnfitted: candidate => failures.push(candidate) };
  const surface = await editor({ phase: 'received' }, { savedAppearance: appearance, onSaveImage() {} });
  const initial = surface.draw();
  const share = button(initial, '共有');
  const widthSlot = nodes(initial).find(node => node.children.includes(share));
  const footer = nodes(initial).find(node => node.children.includes(widthSlot));
  assert.equal(widthSlot.props.style.flex, 1);
  assert.equal(widthSlot.props.style.minWidth, 0);
  assert.equal(footer.props.style.flexDirection, 'row');
  nodes(surface.draw()).find(node => node.type?.component === 'PieceVisualCard').props.onCaptureUnavailable();
  surface.update({ savedAppearance: { ...appearance, draft }, onSaveImage: null });
  nodes(surface.draw()).find(node => node.type?.component === 'PieceVisualCard').props.onCaptureUnavailable();
  assert.equal(failures[0], record);
  assert.equal(failures[1], draft);
  assert.equal(button(surface.draw(), '共有').props.disabled, true);
});

test('the visible image editor shares its button loading state with native presentation', async () => {
  const { preview } = fixture();
  const record = { ...preview, piece_id: '11111111-1111-4111-8111-111111111111' };
  const appearance = { record, capabilities: preview.plan_capabilities, busy: false, sharing: true, shareDispatched: false };
  const surface = await editor({ phase: 'received' }, { savedAppearance: appearance, onSaveImage() {} });
  assert.equal(button(surface.draw(), '共有').props.loading, true);
  assert.equal(button(surface.draw(), '共有').props.disabled, true);
  surface.update({ savedAppearance: { ...appearance, shareDispatched: true } });
  assert.equal(button(surface.draw(), '共有').props.loading, false);
  assert.equal(button(surface.draw(), '共有').props.disabled, true);
});

test('close remains independent of save and retry', async () => {
  let close = 0, save = 0, retry = 0;
  const tree = await render(fixture(), { onClose() { close++; }, onSave() { save++; }, onRetry() { retry++; } });
  button(tree, '閉じる').props.onPress();
  assert.deepEqual([close, save, retry], [1, 0, 0]);
});
test('uncertain save outcome offers only the existing same-request recovery', async () => {
  let retries = 0, saves = 0;
  const display = fixture({ phase: 'unavailable', retryKind: 'save', canRetry: true, preview: null, message: '結果不明' });
  const tree = await render(display, { onRetry() { retries++; }, onSave() { saves++; } });
  assert.equal(initial(tree).length, 0);
  button(tree, '同じ保存要求で結果を確認').props.onPress();
  assert.deepEqual([retries, saves], [1, 0]);
});
for (const textFirst of [false, true]) {
  test(`saved outcome has no generic saved-detail action (${textFirst ? 'text-first' : 'classic'})`, async () => {
    const tree = await render(fixture({ phase: 'saved', retryKind: 'save', preview: null }), { textFirst });
    assert.equal(initial(tree).length, 0);
    assert.equal(button(tree, '保存したPieceを確認'), undefined);
    assert.equal(button(tree, '保存したピースを確認'), undefined);
    assert.equal(text(tree).includes('Pieceを保存しました。'), !textFirst);
  });
}
test('saving spinner and message remain the existing save outcome UI', async () => {
  const tree = await render(fixture({ phase: 'loading', loadingKind: 'save', preview: null }));
  assert.equal(initial(tree).length, 0);
  assert.equal(nodes(tree).filter(node => node.type?.component === 'ActivityIndicator').length, 1);
  assert.ok(text(tree).includes('Pieceを保存しています。'));
});

// Keep the existing CI entry point; these additional cases exercise the host
// separately and include the existing actual controller with synthetic IO.
require('./piece-v2-initial-save-host.test.js');

