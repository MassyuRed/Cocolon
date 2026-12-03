/**
 * Development-only Piece v2 preview and owner transport (PCE-8 RN owner).
 * Importing this module performs no network operation. No legacy fallback.
 *
 * Capabilities/quota are closed display snapshots, not save admission.
 * Save transport does not establish native fit or expose a save/export action.
 * No default entitlement, expiry, renderer, safety verdict or key is invented.
 */
import { apiFetch, getAccessToken } from "../../lib/apiClient";
import { NativeModules, Platform } from 'react-native';
import { PIECE_ACCENT_STYLES, PIECE_APPEARANCE_BACKGROUND_STYLES, PIECE_BACKGROUND_STYLES, PIECE_CUSTOM_COLOR_FIELDS, PIECE_FONT_STYLE_IDS, PIECE_FRAME_STYLES, PIECE_LAYOUT_EDIT_DEFAULTS, PIECE_LAYOUT_EDIT_IDS, PIECE_LEGACY_THEME_IDS, PIECE_PLUS_BACKGROUND_STYLES, PIECE_PLUS_TEXT_ALIGNMENTS, PIECE_PLUS_TEXT_SIZES, PIECE_PLUS_THEME_IDS, PIECE_STYLE_THEME_IDS, PIECE_TEXT_ALIGNMENTS, PIECE_TEXT_COLOR_IDS, PIECE_TEXT_SIZES, PIECE_THEME_APPEARANCE_DEFAULTS, PIECE_THEME_IDS, PIECE_VISUAL_CATALOG_V1, isPieceExpandedAppearance, normalizePieceHexColor, pieceDefaultTextAlignment } from './piecePalette';

export function supportsPieceVisualStyle() {
  if (typeof Platform === 'undefined' || typeof NativeModules === 'undefined') return false;
  const bridge = NativeModules?.PieceTextMetrics;
  const renderer = Platform?.OS === 'ios' ? 'piece.rn_bitmap_renderer.ios.v2'
    : Platform?.OS === 'android' ? 'piece.rn_bitmap_renderer.android.v1' : null;
  return renderer !== null && bridge?.bitmapRendererVersion === renderer &&
    bridge.visualStyleVersion === 'piece.visual_style.v1';
}

export function supportsPieceGradientBackdrop() {
  return supportsPieceVisualStyle() && NativeModules.PieceTextMetrics?.gradientBackdropVersion === 'piece.gradient_backdrop.v1';
}

export function supportsPieceAppearanceBackdrop() {
  return supportsPieceGradientBackdrop() &&
    NativeModules.PieceTextMetrics?.appearanceBackdropVersion === 'piece.appearance_backdrop.v1';
}

export function supportsPieceLayoutEdit() {
  return supportsPieceAppearanceBackdrop() &&
    NativeModules.PieceTextMetrics?.layoutEditVersion === 'piece.layout_edit.v1';
}

function supportsPiecePlusEditor() {
  return supportsPieceLayoutEdit() &&
    NativeModules.PieceTextMetrics?.plusEditorBackdropVersion === 'piece.plus_editor_backdrop.v1';
}

export function hasPiecePlusEditorOptions(capabilities) {
  return capabilities?.format_selection === 'automatic' && capabilities.background_styles?.includes('floral_pattern');
}

function paletteHeaders() {
  const version = supportsPieceGradientBackdrop() ? '7' : supportsPieceVisualStyle() ? '6' : '3';
  return { 'X-Piece-Palette': version, 'X-Piece-Image-Policy': '2',
    ...(supportsPieceAppearanceBackdrop() ? { 'X-Piece-Decoration-Palette': '8', 'X-Piece-Color-Palette': '9' } : {}),
    ...(supportsPieceLayoutEdit() ? { 'X-Piece-Layout-Edit': '10' } : {}),
    ...(supportsPiecePlusEditor() ? { 'X-Piece-Plus-Editor': '11' } : {}) };
}

// Only advertise the compiled bridge's explicit brand/renderer capability.
// No import from layout/renderer: those modules depend on this transport.
function rendererHeaders() {
  if (typeof Platform === 'undefined' || typeof NativeModules === 'undefined') return {};
  const version = NativeModules?.PieceTextMetrics?.bitmapRendererVersion;
  if (Platform?.OS === 'android' && version === 'piece.rn_bitmap_renderer.android.v1') {
    return { 'X-Piece-Renderer': 'piece.rn_bitmap_renderer.android.v1', ...paletteHeaders() };
  }
  return Platform?.OS === 'ios' && version === 'piece.rn_bitmap_renderer.ios.v2'
    ? { 'X-Piece-Renderer': 'piece.rn_bitmap_renderer.ios.v2', ...paletteHeaders() } : {};
}


const PATH = '/emotion/piece/preview';
const FORMATS = ['short_essay', 'quote', 'declaration'];
const SOURCE_FIELDS = [
  'source_input_id', 'source_input_version', 'source_input_bundle_commitment',
  'emlis_observation_stage', 'emlis_observation_result_identity',
  'question_need_decision_identity', 'supplemental_answer_identity',
];
const DEEP_INSIGHT_SOURCE_KIND = 'deep_insight_record_answer';
const DEEP_INSIGHT_SOURCE_FIELDS = ['source_kind', 'source_input_id', 'deep_insight_question_id', 'source_commitment'];
const PREVIEW_FIELDS = [
  'api_contract_version', 'piece_contract_version', 'preview_id',
  'preview_revision', 'row_version', 'expires_at', 'visibility_scope',
  'content_status', 'format_type', 'eligible_formats', 'content_payload',
  'content_payload_hash', 'piece_text', 'piece_text_hash', 'visual_recipe',
  'visual_recipe_hash', 'renderer_version', 'quota', 'plan_capabilities',
];
const PREVIEW_REQUEST_FIELDS = ['source_ref', 'requested_format', 'visual_selection'];
const FIT_FIELDS = ['preview_id', 'expected_preview_revision', 'expected_visual_recipe_hash', 'max_characters'];
const STATUS = Object.freeze({
  PIECE_REQUEST_INVALID: 400, PIECE_AUTH_REQUIRED: 401,
  PIECE_SOURCE_NOT_FOUND: 404, PIECE_NOT_FOUND: 404,
  PIECE_PREVIEW_STALE: 409, PIECE_PREVIEW_EXPIRED: 409,
  PIECE_CONFLICT: 409, PIECE_HASH_MISMATCH: 409, PIECE_QUOTA_EXHAUSTED: 409,
  PIECE_SOURCE_NOT_ELIGIBLE: 422, PIECE_FORMAT_NOT_ELIGIBLE: 422,
  PIECE_PUBLICATION_NOT_ALLOWED: 422,
  PIECE_VISUAL_SELECTION_NOT_ALLOWED: 422, PIECE_SAFETY_UNAVAILABLE: 422,
  PIECE_TEMPORARILY_UNAVAILABLE: 503, PIECE_FEATURE_DISABLED: 503,
});
const MESSAGES = Object.freeze({
  PIECE_FEATURE_DISABLED: 'Pieceは現在利用できません。',
  PIECE_REQUEST_INVALID: 'Pieceの要求を確認できませんでした。',
  PIECE_AUTH_REQUIRED: 'ログイン状態が変わった可能性があります。アカウントを確認してください。',
  PIECE_SOURCE_NOT_FOUND: 'この入力は現在利用できません。',
  PIECE_NOT_FOUND: 'このPieceは現在利用できません。',
  PIECE_PREVIEW_STALE: 'プレビューが更新されています。',
  PIECE_PREVIEW_EXPIRED: 'プレビューの有効期限が切れています。',
  PIECE_CONFLICT: '入力またはプレビューの状態が変わっています。',
  PIECE_HASH_MISMATCH: 'プレビューの内容を確認できませんでした。',
  PIECE_QUOTA_EXHAUSTED: '今月のピースの画像化回数が上限に達しました。日本時間の毎月1日に5件へ戻ります。',
  PIECE_SOURCE_NOT_ELIGIBLE: 'この入力からは現在Pieceを作成できません。',
  PIECE_PUBLICATION_NOT_ALLOWED: 'このピースはEmlisに投稿できません。',
  PIECE_FORMAT_NOT_ELIGIBLE: 'この形式は現在選択できません。',
  PIECE_VISUAL_SELECTION_NOT_ALLOWED: 'この画像設定は現在選択できません。',
  PIECE_SAFETY_UNAVAILABLE: '伝えたい内容を保ったPieceを作成できませんでした。',
  PIECE_TEMPORARILY_UNAVAILABLE: '結果を確認できませんでした。同じ要求で再試行できます。',
});

export class PieceApiError extends Error {
  constructor(code) {
    const safeCode = Object.prototype.hasOwnProperty.call(STATUS, code) ? code : 'PIECE_TEMPORARILY_UNAVAILABLE';
    super(MESSAGES[safeCode]);
    this.name = 'PieceApiError';
    this.code = safeCode;
    this.status = STATUS[safeCode];
  }
}

const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const exact = (value, keys) => object(value) && Object.keys(value).length === keys.length &&
  keys.every(key => Object.prototype.hasOwnProperty.call(value, key));
const optionalExact = (value, fields, optional) => exact(value, [...fields,
  ...optional.filter(key => Object.prototype.hasOwnProperty.call(value || {}, key))]);
const visualFields = ['theme_id', 'aspect_ratio', 'branding_mode'];
const recipeThemeIds = new Set([...PIECE_STYLE_THEME_IDS, ...PIECE_PLUS_THEME_IDS]);
const recipeTextAlignments = [...new Set([...PIECE_TEXT_ALIGNMENTS, ...PIECE_PLUS_TEXT_ALIGNMENTS])];
const recipeTextSizes = [...new Set([...PIECE_TEXT_SIZES, ...PIECE_PLUS_TEXT_SIZES])];
const appearanceFields = { background_style: [...new Set([...PIECE_APPEARANCE_BACKGROUND_STYLES, ...PIECE_PLUS_BACKGROUND_STYLES])],
  frame_style: PIECE_FRAME_STYLES, accent_style: PIECE_ACCENT_STYLES };
const styleFields = { font_style_id: PIECE_FONT_STYLE_IDS, text_color_id: PIECE_TEXT_COLOR_IDS,
  text_alignment: recipeTextAlignments, text_size: recipeTextSizes, ...appearanceFields, ...PIECE_LAYOUT_EDIT_IDS };
const layoutEditFields = Object.keys(PIECE_LAYOUT_EDIT_IDS);
const visualSelectionShape = value => optionalExact(value, visualFields, [...Object.keys(styleFields), ...PIECE_CUSTOM_COLOR_FIELDS]);
const validRecipeColor = value => typeof value === 'string' && normalizePieceHexColor(value) === value;
const validStyleSelection = value => Object.entries(styleFields).every(([key, values]) =>
  value[key] === undefined || value[key] === null || values.includes(value[key])) &&
  PIECE_CUSTOM_COLOR_FIELDS.every(key => value[key] == null || validRecipeColor(value[key]));
const text = value => typeof value === 'string' && value.trim().length > 0 &&
  !/[\uD800-\uDFFF]/u.test(value);
const hash = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
const positive = value => Number.isSafeInteger(value) && value > 0;
const reject = code => { throw new PieceApiError(code); };

function requestBody(value) {
  if (!optionalExact(value, PREVIEW_REQUEST_FIELDS, ['fit']) ||
      !(exact(value.source_ref, SOURCE_FIELDS) || exact(value.source_ref, DEEP_INSIGHT_SOURCE_FIELDS)) ||
      !visualSelectionShape(value.visual_selection)) {
    reject('PIECE_REQUEST_INVALID');
  }
  // Capture before the first await. Never retain mutable caller-owned fields.
  let snapshot;
  try { snapshot = JSON.parse(JSON.stringify(value)); }
  catch { reject('PIECE_REQUEST_INVALID'); }
  if (!optionalExact(snapshot, PREVIEW_REQUEST_FIELDS, ['fit']) ||
      !visualSelectionShape(snapshot.visual_selection)) {
    reject('PIECE_REQUEST_INVALID');
  }
  if (Object.prototype.hasOwnProperty.call(snapshot, 'fit') &&
      (!exact(snapshot.fit, FIT_FIELDS) || !pieceUuid(snapshot.fit.preview_id) ||
        !positive(snapshot.fit.expected_preview_revision) || !hash(snapshot.fit.expected_visual_recipe_hash) ||
        !positive(snapshot.fit.max_characters) || snapshot.fit.max_characters > 1024)) reject('PIECE_REQUEST_INVALID');
  const source = snapshot.source_ref;
  if (exact(source, DEEP_INSIGHT_SOURCE_FIELDS)) {
    if (source.source_kind !== DEEP_INSIGHT_SOURCE_KIND || !pieceUuid(source.source_input_id) ||
        !pieceUuid(source.deep_insight_question_id) || typeof source.source_commitment !== 'string' ||
        !/^sha256:[0-9a-f]{64}$/.test(source.source_commitment)) reject('PIECE_REQUEST_INVALID');
  } else {
    validateEmlisSourceRef(source);
  }
  if (snapshot.requested_format !== null && !FORMATS.includes(snapshot.requested_format)) {
    reject('PIECE_FORMAT_NOT_ELIGIBLE');
  }
  if (!Object.values(snapshot.visual_selection).every(value => value === null || text(value)) ||
      !validStyleSelection(snapshot.visual_selection)) {
    reject('PIECE_VISUAL_SELECTION_NOT_ALLOWED');
  }
  return JSON.stringify(snapshot);
}

function validateEmlisSourceRef(source) {
  if (!exact(source, SOURCE_FIELDS)) reject('PIECE_REQUEST_INVALID');
  if (!SOURCE_FIELDS.slice(0, 5).every(key => text(source[key])) ||
      !/^sha256:[0-9a-f]{64}$/.test(source.source_input_bundle_commitment) ||
      !['question_need_decision_identity', 'supplemental_answer_identity']
        .every(key => source[key] === null || text(source[key]))) {
    reject('PIECE_REQUEST_INVALID');
  }
  const originalSource = source.supplemental_answer_identity === null && (
    source.emlis_observation_stage === 'normal_observation' && source.question_need_decision_identity === null ||
    source.emlis_observation_stage === 'pre_question_observation' && text(source.question_need_decision_identity));
  const refinedSource = source.emlis_observation_stage === 'refined_observation' &&
    text(source.question_need_decision_identity) && pieceUuid(source.supplemental_answer_identity);
  const correctedSource = source.emlis_observation_stage === 'corrected_observation' &&
    (source.question_need_decision_identity === null && source.supplemental_answer_identity === null ||
      text(source.question_need_decision_identity) && pieceUuid(source.supplemental_answer_identity)) &&
    pieceUuid(source.emlis_observation_result_identity);
  if (source.source_input_version !== 'emlis.current_input_bundle.v1' ||
      !(originalSource || refinedSource || correctedSource)) reject('PIECE_SOURCE_NOT_ELIGIBLE');
}

function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

function allowedPlanCapabilities(tier, caps, format) {
  // Keep complete legacy snapshots readable during a staged API/app rollout.
  // The new policy is accepted only as its exact tier-specific combination;
  // a larger palette alone never grants ratio or logo selection.
  const legacy = {
    format_selection: { free: 'fixed', plus: 'automatic', premium: 'eligible_choice' }[tier],
    theme_ids: tier === 'free' ? ['soft_paper'] :
      caps?.theme_ids?.length === PIECE_THEME_IDS.length ? PIECE_THEME_IDS : PIECE_LEGACY_THEME_IDS,
    aspect_ratios: tier === 'premium' ? ['4:5', '9:16'] : ['4:5'],
    branding_modes: tier === 'free' ? ['required_small'] :
      tier === 'premium' ? ['required_subtle', 'off'] : ['required_subtle'],
  };
  const current = {
    format_selection: legacy.format_selection,
    theme_ids: tier === 'free' ? PIECE_LEGACY_THEME_IDS : PIECE_THEME_IDS,
    aspect_ratios: tier === 'free' ? ['4:5'] : ['4:5', '9:16'],
    branding_modes: tier === 'free' ? ['required_small'] : ['required_subtle', 'off'],
  };
  const style = { ...current, theme_ids: tier === 'free' ? PIECE_LEGACY_THEME_IDS : PIECE_STYLE_THEME_IDS,
    font_style_ids: tier === 'premium' ? PIECE_FONT_STYLE_IDS : [],
    text_color_ids: tier === 'premium' ? PIECE_TEXT_COLOR_IDS : [] };
  const layout = { ...style, text_alignments: tier === 'free' ? [] : PIECE_TEXT_ALIGNMENTS };
  const sizes = { ...layout, text_sizes: tier === 'free' ? [] : PIECE_TEXT_SIZES };
  const background = { ...sizes, background_styles: tier === 'premium' ? PIECE_BACKGROUND_STYLES : [] };
  const policies = [legacy, current, style, layout, sizes, background];
  if (supportsPieceAppearanceBackdrop()) {
    const decoration = { ...background,
      background_styles: tier === 'premium' ? PIECE_APPEARANCE_BACKGROUND_STYLES : [],
      frame_styles: tier === 'premium' ? PIECE_FRAME_STYLES : [],
      accent_styles: tier === 'premium' ? PIECE_ACCENT_STYLES : [] };
    const colors = { ...decoration, custom_colors: tier === 'premium' };
    policies.push(decoration, colors);
    if (supportsPieceLayoutEdit()) {
      const typography = { ...colors, ...Object.fromEntries(Object.entries(PIECE_LAYOUT_EDIT_IDS).map(([field, ids]) => [
        `${field}_ids`, tier === 'premium' && (field !== 'paragraph_spacing' || format === 'short_essay') ? ids : [],
      ])) };
      policies.push(typography);
      if (tier === 'plus' && supportsPiecePlusEditor()) {
        policies.push({ ...typography, theme_ids: PIECE_PLUS_THEME_IDS,
          font_style_ids: PIECE_FONT_STYLE_IDS, text_alignments: PIECE_PLUS_TEXT_ALIGNMENTS,
          text_sizes: PIECE_PLUS_TEXT_SIZES,
          background_styles: PIECE_PLUS_BACKGROUND_STYLES });
      }
    }
  }
  const currentImagePolicies = policies.map(policy => ({
    ...policy, aspect_ratios: ['9:16'],
    ...(policy.text_sizes ? { text_sizes: policy.text_sizes.filter(size => size === 'standard' ||
      size === 'small' || size === 'small_expanded') } : {}),
  }));
  return [...policies, ...currentImagePolicies].find(policy => exact(caps, Object.keys(policy)) &&
    Object.entries(policy).every(([key, expected]) => Array.isArray(expected)
      ? Array.isArray(caps[key]) && caps[key].length === expected.length && caps[key].every((item, i) => item === expected[i])
      : caps[key] === expected));
}

function validatePreviewPlan(value) {
  const quota = value.quota, caps = value.plan_capabilities, recipe = value.visual_recipe;
  if (!exact(quota, ['contract_version', 'subscription_tier', 'month_key',
    'save_limit', 'saved_count', 'remaining_count', 'can_save']) ||
      quota.contract_version !== 'piece.quota_consumption.v1' ||
      !['free', 'plus', 'premium'].includes(quota.subscription_tier) ||
      typeof quota.month_key !== 'string' || !/^[0-9]{4}-(?:0[1-9]|1[0-2])$/.test(quota.month_key) ||
      !Number.isSafeInteger(quota.saved_count) || quota.saved_count < 0) {
    reject('PIECE_TEMPORARILY_UNAVAILABLE');
  }
  const tier = quota.subscription_tier;
  const limit = quota.save_limit;
  // A server from before quota negotiation can still report a finite Plus
  // limit. Keep reading that snapshot during rollout; enforcement is server-side.
  const supportedLimit = tier === 'free' ? limit === 5 : limit === null || tier === 'plus' && limit === 30;
  const allowed = allowedPlanCapabilities(tier, caps, value.format_type);
  // An open preview can retain a ratio, color or size from its earlier policy.
  const plusEditor = hasPiecePlusEditorOptions(allowed);
  const fixedTallCanvas = allowed?.aspect_ratios.length === 1 && allowed.aspect_ratios[0] === '9:16';
  const themeAllowed = allowed?.theme_ids.includes(recipe.theme.theme_id) ||
    plusEditor && PIECE_STYLE_THEME_IDS.includes(recipe.theme.theme_id);
  const textSizeAllowed = recipe.font_style.text_size === undefined ||
    allowed?.text_sizes?.includes(recipe.font_style.text_size) ||
    (plusEditor || fixedTallCanvas && allowed?.text_sizes?.length) &&
      (plusEditor ? recipeTextSizes : PIECE_TEXT_SIZES).includes(recipe.font_style.text_size);
  if (!supportedLimit ||
      quota.remaining_count !== (limit === null ? null : Math.max(0, limit - quota.saved_count)) ||
      quota.can_save !== (limit === null || quota.saved_count < limit) ||
      !allowed ||
      (tier === 'free' && value.format_type !== 'short_essay') ||
      !themeAllowed ||
      !fixedTallCanvas && !allowed.aspect_ratios.includes(recipe.aspect_ratio) ||
      !allowed.branding_modes.includes(recipe.branding.branding_mode) ||
      Object.keys(appearanceFields).some(key => recipe.theme[key] !== undefined &&
        !allowed[`${key}s`]?.includes(recipe.theme[key])) ||
      (recipeHasCustomColors(recipe) && allowed.custom_colors !== true) ||
      layoutEditFields.some(field => recipe.font_style[field] !== undefined &&
        !allowed[`${field}_ids`]?.includes(recipe.font_style[field])) ||
      (recipe.font_style.font_style_id !== 'system_readable' && !allowed.font_style_ids?.includes(recipe.font_style.font_style_id)) ||
      (recipe.font_style.text_color_id !== undefined && !allowed.text_color_ids?.includes(recipe.font_style.text_color_id)) ||
      (recipe.font_style.text_alignment !== undefined && !allowed.text_alignments?.includes(recipe.font_style.text_alignment)) ||
      !textSizeAllowed) {
    reject('PIECE_TEMPORARILY_UNAVAILABLE');
  }
}

function recipeHasCustomColors(recipe) {
  return recipe.theme.background_color !== undefined || recipe.font_style.text_color !== undefined;
}

function recipeHasLayoutEdits(recipe) {
  return layoutEditFields.some(field => recipe.font_style[field] !== undefined);
}

function recipeHasPlusEditorFields(recipe) {
  return !PIECE_STYLE_THEME_IDS.includes(recipe.theme.theme_id) || recipe.theme.background_style === 'floral_pattern' ||
    recipe.font_style.text_alignment === 'right' ||
    (recipe.font_style.text_size !== undefined && !PIECE_TEXT_SIZES.includes(recipe.font_style.text_size));
}

function previewSnapshot(raw) {
  if (!optionalExact(raw, PREVIEW_FIELDS, ['layout_fit_supported'])) reject('PIECE_TEMPORARILY_UNAVAILABLE');
  const value = JSON.parse(JSON.stringify(raw));
  const formats = value.eligible_formats;
  if (value.api_contract_version !== 'piece.api.v2' ||
      value.piece_contract_version !== 'piece.record.v2' ||
      typeof value.preview_id !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value.preview_id) ||
      value.preview_id === '00000000-0000-0000-0000-000000000000' ||
      !positive(value.preview_revision) || !positive(value.row_version) ||
      typeof value.expires_at !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value.expires_at) ||
      value.visibility_scope !== 'private' || !['ready', 'adjusted'].includes(value.content_status) ||
      !FORMATS.includes(value.format_type) || !Array.isArray(formats) ||
      formats.length < 1 || formats.length > 3 || new Set(formats).size !== formats.length ||
      !formats.every(format => FORMATS.includes(format)) || !formats.includes(value.format_type) ||
      !text(value.renderer_version) || !/^[A-Za-z0-9_.:\-]{1,128}$/.test(value.renderer_version) ||
      !['piece_text_hash', 'content_payload_hash', 'visual_recipe_hash'].every(key => hash(value[key]))) {
    reject('PIECE_TEMPORARILY_UNAVAILABLE');
  }
  validatePieceArtifact(value);
  if (Object.prototype.hasOwnProperty.call(value, 'layout_fit_supported') &&
      (value.layout_fit_supported !== true || value.visual_recipe.aspect_ratio !== '9:16')) {
    reject('PIECE_TEMPORARILY_UNAVAILABLE');
  }
  validatePreviewPlan(value);
  // Only the supported v1 representation is read here. Entitlement decisions,
  // SHA recomputation, layout fit and native rendering remain separate.
  return freeze(value);
}

function validatePieceArtifact(value) {
  const payload = value.content_payload, recipe = value.visual_recipe;
  if (!exact(payload, ['schema_version', 'meaning_contract_version', 'safety_contract_version',
    'language', 'format_type', 'title', 'body_blocks']) ||
      payload.schema_version !== 'piece.content_payload.v1' ||
      payload.meaning_contract_version !== 'piece.content_meaning.v1' ||
      payload.safety_contract_version !== 'piece.public_safety_transformation.v1' ||
      !['ja', 'en', 'mixed'].includes(payload.language) || payload.format_type !== value.format_type ||
      payload.title !== null || !Array.isArray(payload.body_blocks) ||
      payload.body_blocks.length < 1 || payload.body_blocks.length > (value.format_type === 'quote' ? 1 : 3) ||
      !payload.body_blocks.every(block => text(block) && !block.includes('\r')) ||
      value.piece_text !== payload.body_blocks.join(value.format_type === 'short_essay' ? '\n\n' : '\n')) {
    reject('PIECE_TEMPORARILY_UNAVAILABLE');
  }
  if (!exact(recipe, ['visual_recipe_version', 'visual_catalog_version', 'format_type', 'template',
    'theme', 'font_style', 'aspect_ratio', 'branding', 'layout_policy_version', 'language']) ||
      recipe.visual_recipe_version !== 'piece.visual_recipe.v1' ||
      recipe.visual_catalog_version !== PIECE_VISUAL_CATALOG_V1 ||
      recipe.layout_policy_version !== 'piece.long_text_layout.v1' ||
      recipe.format_type !== value.format_type || recipe.language !== payload.language ||
      !['4:5', '9:16'].includes(recipe.aspect_ratio) ||
      !exact(recipe.template, ['template_id', 'template_version']) ||
      !optionalExact(recipe.theme, ['theme_id', 'theme_version'], [...Object.keys(appearanceFields), 'background_color']) ||
      !optionalExact(recipe.font_style, ['font_style_id', 'font_style_version'],
        ['text_color_id', 'text_alignment', 'text_size', 'text_color', ...layoutEditFields]) ||
      !exact(recipe.branding, ['branding_mode', 'branding_mark_id', 'branding_mark_version']) ||
      recipe.template.template_id !== { short_essay: 'essay_frame', quote: 'focus_frame', declaration: 'stance_frame' }[value.format_type] ||
      recipe.template.template_version !== 1 || !recipeThemeIds.has(recipe.theme.theme_id) ||
      recipe.theme.theme_version !== 1 || !PIECE_FONT_STYLE_IDS.includes(recipe.font_style.font_style_id) ||
      Object.entries(appearanceFields).some(([key, values]) => recipe.theme[key] !== undefined &&
        (!values.includes(recipe.theme[key]) || recipe.theme[key] === PIECE_THEME_APPEARANCE_DEFAULTS[key])) ||
      (isPieceExpandedAppearance(recipe.theme) && !supportsPieceAppearanceBackdrop()) ||
      (recipeHasCustomColors(recipe) && !supportsPieceAppearanceBackdrop()) ||
      (recipeHasLayoutEdits(recipe) && !supportsPieceLayoutEdit()) ||
      (recipeHasPlusEditorFields(recipe) && !supportsPiecePlusEditor()) ||
      (recipe.theme.background_color !== undefined && !validRecipeColor(recipe.theme.background_color)) ||
      (recipe.font_style.text_color !== undefined && !validRecipeColor(recipe.font_style.text_color)) ||
      recipe.font_style.font_style_version !== 1 ||
      (recipe.font_style.text_color_id !== undefined && !PIECE_TEXT_COLOR_IDS.includes(recipe.font_style.text_color_id)) ||
      (recipe.font_style.text_alignment !== undefined && (!recipeTextAlignments.includes(recipe.font_style.text_alignment) ||
        recipe.font_style.text_alignment === pieceDefaultTextAlignment(recipe.format_type))) ||
      (recipe.font_style.text_size !== undefined &&
        (!recipeTextSizes.includes(recipe.font_style.text_size) || recipe.font_style.text_size === 'standard')) ||
      layoutEditFields.some(field => recipe.font_style[field] !== undefined &&
        (!PIECE_LAYOUT_EDIT_IDS[field].includes(recipe.font_style[field]) ||
          recipe.font_style[field] === PIECE_LAYOUT_EDIT_DEFAULTS[field])) ||
      (recipe.font_style.paragraph_spacing !== undefined && recipe.format_type !== 'short_essay') ||
      !['required_small', 'required_subtle', 'off'].includes(recipe.branding.branding_mode) ||
      recipe.branding.branding_mark_id !== 'cocolon_text_mark' || recipe.branding.branding_mark_version !== 1 ||
      (recipe.branding.branding_mode === 'required_small' &&
        (!PIECE_LEGACY_THEME_IDS.includes(recipe.theme.theme_id) ||
          recipe.font_style.font_style_id !== 'system_readable' || recipe.font_style.text_color_id !== undefined ||
          recipe.font_style.text_alignment !== undefined || recipe.font_style.text_size !== undefined ||
          recipeHasCustomColors(recipe) || recipeHasLayoutEdits(recipe) ||
          Object.keys(appearanceFields).some(key => recipe.theme[key] !== undefined)))) {
    reject('PIECE_TEMPORARILY_UNAVAILABLE');
  }
  const styled = !PIECE_THEME_IDS.includes(recipe.theme.theme_id) ||
    recipe.font_style.font_style_id !== 'system_readable' || recipe.font_style.text_color_id !== undefined ||
    recipe.font_style.text_alignment !== undefined || recipe.font_style.text_size !== undefined ||
    recipeHasCustomColors(recipe) || recipeHasLayoutEdits(recipe) ||
    Object.keys(appearanceFields).some(key => recipe.theme[key] !== undefined);
  const capableRenderer = value.renderer_version === 'piece.rn_bitmap_renderer.ios.v2' ||
    value.renderer_version === 'piece.rn_bitmap_renderer.android.v1' && supportsPieceVisualStyle();
  if (styled && !capableRenderer) reject('PIECE_TEMPORARILY_UNAVAILABLE');
}

function checkAbort(signal) {
  if (signal?.aborted) {
    const error = new Error('Pieceの要求を中止しました。');
    error.name = 'AbortError';
    throw error;
  }
}

async function requireSession(expectedUserId) {
  try {
    if (!text(expectedUserId) || !await getAccessToken(expectedUserId)) reject('PIECE_AUTH_REQUIRED');
  } catch {
    reject('PIECE_AUTH_REQUIRED');
  }
}

export function preparePieceVisualChange(value) {
  if (!exact(value, ['preview_id', 'expected_preview_revision', 'visual_selection']) ||
      !visualSelectionShape(value.visual_selection)) reject('PIECE_REQUEST_INVALID');
  const input = JSON.parse(JSON.stringify(value));
  if (!pieceUuid(input.preview_id) || !positive(input.expected_preview_revision) ||
      !visualSelectionShape(input.visual_selection)) reject('PIECE_REQUEST_INVALID');
  if (!validStyleSelection(input.visual_selection)) reject('PIECE_VISUAL_SELECTION_NOT_ALLOWED');
  for (const [key, allowed] of Object.entries({ theme_id: [...recipeThemeIds],
    aspect_ratio: ['4:5', '9:16'], branding_mode: ['required_small', 'required_subtle', 'off'] })) {
    if (input.visual_selection[key] !== null && !allowed.includes(input.visual_selection[key])) reject('PIECE_VISUAL_SELECTION_NOT_ALLOWED');
  }
  return freeze(input);
}

async function requestPieceData(value, options = {}, savedInputId = null, visualChange = false) {
  let signal;
  try {
    if (!object(options)) reject('PIECE_REQUEST_INVALID');
    const { expectedUserId, idempotencyKey } = options;
    signal = options.signal;
    checkAbort(signal);
    const sourceRead = savedInputId !== null;
    const replayOnly = !sourceRead && !visualChange && options.replayOnly === true;
    const selectedObservation = Object.prototype.hasOwnProperty.call(options, 'expectedObservationIdentity');
    const selectedStage = Object.prototype.hasOwnProperty.call(options, 'expectedStage');
    const selectsDeepInsight = Object.prototype.hasOwnProperty.call(options, 'deepInsightQuestionId');
    const selectsAnswer = Object.prototype.hasOwnProperty.call(options, 'supplementalAnswerIdentity');
    const { deepInsightQuestionId } = options;
    const expectedObservationIdentity = options.expectedObservationIdentity;
    const expectedStage = options.expectedStage;
    // Bind the displayed corrected observation inside RN, before Auth/HTTP.
    // These expectations never become GET query or request body fields.
    if ((selectedObservation || selectedStage) && (!sourceRead || !selectedObservation || !selectedStage ||
        !pieceUuid(expectedObservationIdentity) || expectedStage !== 'corrected_observation')) reject('PIECE_REQUEST_INVALID');
    const selectedAnswer = sourceRead && selectsAnswer ? options.supplementalAnswerIdentity : null;
    if (sourceRead && selectsAnswer && !pieceUuid(selectedAnswer)) reject('PIECE_REQUEST_INVALID');
    if (selectsDeepInsight && (!sourceRead || selectsAnswer || selectedStage || selectedObservation ||
        !pieceUuid(deepInsightQuestionId))) reject('PIECE_REQUEST_INVALID');
    if (sourceRead && (typeof savedInputId !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(savedInputId) ||
        savedInputId === '00000000-0000-0000-0000-000000000000')) reject('PIECE_REQUEST_INVALID');
    const mutation = visualChange ? preparePieceVisualChange(value) : null;
    const body = sourceRead ? undefined : mutation ? JSON.stringify({
      expected_preview_revision: mutation.expected_preview_revision, visual_selection: mutation.visual_selection,
    }) : requestBody(value);
    if (!text(expectedUserId)) reject('PIECE_AUTH_REQUIRED');
    // Keys use an unchanged HTTP-visible representation. Reject values that
    // Fetch could trim/reject; never trim, replace or generate a retry key.
    if (mutation && Object.prototype.hasOwnProperty.call(options, 'idempotencyKey')) reject('PIECE_REQUEST_INVALID');
    if (!sourceRead && !mutation && (typeof idempotencyKey !== 'string' ||
        !/^[\x21-\x7e](?:[\x20-\x7e]*[\x21-\x7e])?$/.test(idempotencyKey))) reject('PIECE_REQUEST_INVALID');
    await requireSession(expectedUserId);
    checkAbort(signal);
    const query = selectsDeepInsight ? `?deep_insight_question_id=${encodeURIComponent(deepInsightQuestionId)}` :
      selectedAnswer === null ? '' : `?supplemental_answer_identity=${encodeURIComponent(selectedAnswer)}`;
    // Older APIs reject all query parameters on preview POST, so a recovery
    // call also fails closed when the server does not support replay-only mode.
    const endpoint = sourceRead ? `/emotion/piece/source-ref/${encodeURIComponent(savedInputId)}` + query :
      mutation ? `${PATH}/${mutation.preview_id}` : replayOnly ? `${PATH}?replay_only=1` : PATH;
    const response = await apiFetch(endpoint, {
      method: sourceRead ? 'GET' : mutation ? 'PATCH' : 'POST', auth: true, expectedUserId,
      headers: { ...rendererHeaders(),
        ...(!sourceRead ? { 'X-Piece-Image-Quota': '1', 'X-Piece-Layout-Fit': '1' } : {}),
        ...(sourceRead || mutation ? { 'Cache-Control': 'no-store' } : { 'Idempotency-Key': idempotencyKey }) },
      body, signal,
      // Shared 4B may wait for the existing GPU lock before generating. Only
      // potentially generating POST uses this deadline; existing-draft reads/PATCH keep the
      // API client's default and cancellation still uses the caller's signal.
      ...(!sourceRead && !mutation && !replayOnly ? { timeoutMs: 250000 } : {}),
    });
    checkAbort(signal);
    const result = await response.json();
    // An old in-flight result must not enter the next account's preview state.
    await requireSession(expectedUserId);
    checkAbort(signal);
    if (response.status !== 200) {
      const sourceCodes = ['PIECE_REQUEST_INVALID', 'PIECE_AUTH_REQUIRED', 'PIECE_SOURCE_NOT_FOUND',
        'PIECE_SOURCE_NOT_ELIGIBLE', 'PIECE_CONFLICT', 'PIECE_TEMPORARILY_UNAVAILABLE', 'PIECE_FEATURE_DISABLED'];
      reject(result?.code !== 'PIECE_QUOTA_EXHAUSTED' && (!sourceRead || sourceCodes.includes(result?.code)) && exact(result, ['code']) && Object.prototype.hasOwnProperty.call(STATUS, result.code) &&
        STATUS[result.code] === response.status ? result.code : 'PIECE_TEMPORARILY_UNAVAILABLE');
    }
    if (sourceRead) {
      // Reuse the closed preview reader and require the exact requested source.
      let request;
      try { request = JSON.parse(requestBody({ source_ref: result, requested_format: null,
        visual_selection: { theme_id: null, aspect_ratio: null, branding_mode: null } })); }
      catch { reject('PIECE_TEMPORARILY_UNAVAILABLE'); }
      const ref = request.source_ref;
      if (ref.source_input_id !== savedInputId || selectsDeepInsight !== (ref.source_kind === DEEP_INSIGHT_SOURCE_KIND)) {
        reject('PIECE_TEMPORARILY_UNAVAILABLE');
      }
      if (selectsDeepInsight) {
        if (ref.deep_insight_question_id !== deepInsightQuestionId) reject('PIECE_TEMPORARILY_UNAVAILABLE');
      } else if (selectedObservation
        ? ref.emlis_observation_stage !== expectedStage || ref.emlis_observation_result_identity !== expectedObservationIdentity ||
          ref.supplemental_answer_identity !== selectedAnswer
        : selectedAnswer === null
          ? ref.supplemental_answer_identity !== null || !['normal_observation', 'pre_question_observation'].includes(ref.emlis_observation_stage)
          : ref.emlis_observation_stage !== 'refined_observation' || ref.supplemental_answer_identity !== selectedAnswer) {
        reject('PIECE_TEMPORARILY_UNAVAILABLE');
      }
      return freeze(ref);
    }
    const preview = previewSnapshot(result);
    if (mutation && (preview.preview_id !== mutation.preview_id ||
        preview.preview_revision !== mutation.expected_preview_revision + 1)) reject('PIECE_TEMPORARILY_UNAVAILABLE');
    return preview;
  } catch (error) {
    checkAbort(signal);
    if (error instanceof PieceApiError) throw error;
    if (error?.name === 'AccountChangedError') reject('PIECE_AUTH_REQUIRED');
    // No body, cause, raw message, token, provider detail, logging or auto retry.
    reject('PIECE_TEMPORARILY_UNAVAILABLE');
  }
}

/** Existing POST contract; no automatic source read or changed retry key. */
export async function requestPiecePreview(value, options = {}) {
  return requestPieceData(value, options);
}

/** No PATCH retry. Unknown outcomes are recovered with the original POST/key. */
export async function requestPiecePreviewVisualChange(value, options = {}) {
  return requestPieceData(value, options, null, true);
}

/** Explicit save transport for a reviewed candidate. The host owns the
 * current display, the applicable save admission and the retry key.
 * No body, replacement recipe, local fit assertion or entitlement is sent.
 * An unknown outcome never starts another request or invents another key.
 */
export async function requestPieceSave(value, options = {}) {
  let signal;
  try {
    const fields = ['preview_id', 'expected_preview_revision', 'piece_text_hash',
      'content_payload_hash', 'visual_recipe_hash'];
    const validFields = input => exact(input, fields) || exact(input, [...fields, 'visibility_scope']) ||
      exact(input, [...fields, 'visibility_scope', 'defer_image_quota']) && input.defer_image_quota === true;
    if (!object(options) || !validFields(value)) {
      reject('PIECE_REQUEST_INVALID');
    }
    const input = JSON.parse(JSON.stringify(value));
    if (!validFields(input) ||
        !pieceUuid(input.preview_id) || !positive(input.expected_preview_revision) ||
        !fields.slice(2).every(key => hash(input[key]))) reject('PIECE_REQUEST_INVALID');
    if (input.visibility_scope === undefined || input.visibility_scope === null) input.visibility_scope = 'private';
    if (!['private', 'public'].includes(input.visibility_scope) ||
        input.defer_image_quota === true && input.visibility_scope !== 'private') reject('PIECE_REQUEST_INVALID');
    const { expectedUserId, idempotencyKey } = options;
    signal = options.signal;
    checkAbort(signal);
    if (!text(expectedUserId)) reject('PIECE_AUTH_REQUIRED');
    if (typeof idempotencyKey !== 'string' ||
        !/^[\x21-\x7e](?:[\x20-\x7e]*[\x21-\x7e])?$/.test(idempotencyKey)) reject('PIECE_REQUEST_INVALID');
    const body = JSON.stringify(input);
    await requireSession(expectedUserId);
    checkAbort(signal);
    const response = await apiFetch('/emotion/piece/save', {
      method: 'POST', auth: true, expectedUserId, signal,
      headers: { ...rendererHeaders(), 'Idempotency-Key': idempotencyKey, 'Cache-Control': 'no-store' }, body,
    });
    checkAbort(signal);
    const result = await response.json();
    await requireSession(expectedUserId);
    checkAbort(signal);
    if (response.status !== 200) {
      reject(exact(result, ['code']) && Object.prototype.hasOwnProperty.call(STATUS, result.code) &&
        STATUS[result.code] === response.status ? result.code : 'PIECE_TEMPORARILY_UNAVAILABLE');
    }
    if (!exact(result, ['piece_id', 'consumption_id', 'lifecycle_status', 'visibility_scope',
      'row_version', 'saved_at', 'idempotency_replayed']) || result.piece_id !== input.preview_id ||
        (input.defer_image_quota === true ? result.consumption_id !== null : !pieceUuid(result.consumption_id)) ||
        result.lifecycle_status !== 'saved' ||
        !['private', 'public'].includes(result.visibility_scope) ||
        (result.idempotency_replayed !== true && result.visibility_scope !== input.visibility_scope) ||
        !positive(result.row_version) ||
        typeof result.saved_at !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(result.saved_at) ||
        !Number.isFinite(Date.parse(result.saved_at)) || typeof result.idempotency_replayed !== 'boolean') {
      reject('PIECE_TEMPORARILY_UNAVAILABLE');
    }
    return freeze(JSON.parse(JSON.stringify(result)));
  } catch (error) {
    checkAbort(signal);
    if (error instanceof PieceApiError) throw error;
    if (error?.name === 'AccountChangedError') reject('PIECE_AUTH_REQUIRED');
    reject('PIECE_TEMPORARILY_UNAVAILABLE');
  }
}

/** Explicit owner cancellation. An unknown outcome permits only the same
 * ID/revision DELETE again; expiry must not block its terminal replay. */
export async function requestPiecePreviewCancellation(value, options = {}) {
  let signal;
  try {
    if (!object(options) || !exact(value, ['preview_id', 'expected_preview_revision']) ||
        !pieceUuid(value.preview_id) || !positive(value.expected_preview_revision) ||
        Object.prototype.hasOwnProperty.call(options, 'idempotencyKey')) reject('PIECE_REQUEST_INVALID');
    const { preview_id, expected_preview_revision } = value;
    const { expectedUserId } = options;
    signal = options.signal;
    checkAbort(signal);
    if (!text(expectedUserId)) reject('PIECE_AUTH_REQUIRED');
    await requireSession(expectedUserId);
    checkAbort(signal);
    const response = await apiFetch(`${PATH}/${preview_id}`, {
      method: 'DELETE', auth: true, expectedUserId, signal,
      headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify({ expected_preview_revision }),
    });
    checkAbort(signal);
    const result = await response.json();
    await requireSession(expectedUserId);
    checkAbort(signal);
    if (response.status !== 200) {
      const codes = ['PIECE_REQUEST_INVALID', 'PIECE_AUTH_REQUIRED', 'PIECE_NOT_FOUND',
        'PIECE_PREVIEW_STALE', 'PIECE_PREVIEW_EXPIRED', 'PIECE_CONFLICT', 'PIECE_TEMPORARILY_UNAVAILABLE'];
      reject(exact(result, ['code']) && codes.includes(result.code) && STATUS[result.code] === response.status
        ? result.code : 'PIECE_TEMPORARILY_UNAVAILABLE');
    }
    if (!exact(result, ['preview_id', 'preview_revision', 'row_version', 'lifecycle_status', 'idempotency_replayed']) ||
        result.preview_id !== preview_id || result.preview_revision !== expected_preview_revision ||
        !positive(result.row_version) || result.lifecycle_status !== 'cancelled' ||
        typeof result.idempotency_replayed !== 'boolean') reject('PIECE_TEMPORARILY_UNAVAILABLE');
    return freeze({ ...result });
  } catch (error) {
    checkAbort(signal);
    if (error instanceof PieceApiError) throw error;
    if (error?.name === 'AccountChangedError') reject('PIECE_AUTH_REQUIRED');
    reject('PIECE_TEMPORARILY_UNAVAILABLE');
  }
}

/** Saved-source transport. An optional exact answer is an explicit selection.
 * A source read is an explicit GET, not generation, saved-state authority,
 * feature activation or permission to reuse Emlis/Analysis text.
 */
export async function requestPieceSourceRef(savedInputId, options = {}) {
  if (savedInputId === null || savedInputId === undefined) reject('PIECE_REQUEST_INVALID');
  return requestPieceData(null, options, savedInputId);
}

// B10 state model uses the same closed wire readers as the transport.
// These snapshots are not authentication, hash verification or render approval.
export function preparePiecePreviewRequest(value, options = {}) {
  if (!object(options)) reject('PIECE_REQUEST_INVALID');
  const body = requestBody(value);
  const { expectedUserId, idempotencyKey } = options;
  if (!text(expectedUserId)) reject('PIECE_AUTH_REQUIRED');
  if (typeof idempotencyKey !== 'string' ||
      !/^[\x21-\x7e](?:[\x20-\x7e]*[\x21-\x7e])?$/.test(idempotencyKey)) reject('PIECE_REQUEST_INVALID');
  return freeze({ request: JSON.parse(body), expectedUserId, idempotencyKey });
}

export function readPiecePreviewSnapshot(value) {
  try { return previewSnapshot(value); }
  catch { reject('PIECE_TEMPORARILY_UNAVAILABLE'); }
}

const OWNER_FIELDS = ['api_contract_version', 'piece_contract_version', 'export_contract_version',
  'render_interface_version', 'render_reproducibility_version', 'format_type', 'piece_text',
  'piece_text_hash', 'content_payload', 'content_payload_hash', 'visual_recipe', 'visual_recipe_hash',
  'renderer_version', 'piece_id', 'public_id', 'lifecycle_status', 'visibility_scope',
  'row_version', 'saved_at', 'content_status'];
const pieceUuid = value => typeof value === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value) &&
  value !== '00000000-0000-0000-0000-000000000000';

export function readPieceOwnerSnapshot(raw) {
  try {
    if (!exact(raw, OWNER_FIELDS)) reject('PIECE_TEMPORARILY_UNAVAILABLE');
    const value = JSON.parse(JSON.stringify(raw));
    if (value.api_contract_version !== 'piece.api.v2' || value.piece_contract_version !== 'piece.record.v2' ||
        value.export_contract_version !== 'piece.export_contract.v1' ||
        value.render_interface_version !== 'piece.render_interface.v1' ||
        value.render_reproducibility_version !== 'piece.render_reproducibility.v1' ||
        !pieceUuid(value.piece_id) || value.public_id !== 'piece:' + value.piece_id ||
        value.lifecycle_status !== 'saved' || !['private', 'public'].includes(value.visibility_scope) ||
        !positive(value.row_version) || !FORMATS.includes(value.format_type) ||
        !['ready', 'adjusted'].includes(value.content_status) ||
        typeof value.saved_at !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value.saved_at) ||
        !Number.isFinite(Date.parse(value.saved_at)) ||
        !text(value.renderer_version) || !/^[A-Za-z0-9_.:\\-]{1,128}$/.test(value.renderer_version) ||
        !['piece_text_hash', 'content_payload_hash', 'visual_recipe_hash'].every(key => hash(value[key]))) {
      reject('PIECE_TEMPORARILY_UNAVAILABLE');
    }
    // Saved artifacts retain their catalog/recipe after a plan change. Do not
    // inject preview quota, entitlement, expiry or a new eligibility decision.
    validatePieceArtifact(value);
    return freeze(value);
  } catch { reject('PIECE_TEMPORARILY_UNAVAILABLE'); }
}

// PostgREST orders history by timestamp DESC, then UUID DESC. Preserve
// fractional precision beyond Date.parse's milliseconds at equal timestamps.
export function isPieceHistoryRecordOlder(record, boundary) {
  const millis = Date.parse(record.saved_at) - Date.parse(boundary.saved_at);
  if (millis !== 0) return millis < 0;
  const fraction = value => (value.saved_at.slice(19).match(/^\.(\d+)/)?.[1] || '').replace(/0+$/, '');
  const first = fraction(record), second = fraction(boundary);
  return first !== second ? first < second : record.piece_id < boundary.piece_id;
}

function ownerHistoryTransportUncertain() {
  return Object.assign(new PieceApiError('PIECE_TEMPORARILY_UNAVAILABLE'), { ownerHistoryTransportUncertain: true });
}

/** Owner-only v2 routes; never use Nexus, legacy aliases or persistent caches. */
const EXPORT_RECEIPT_FIXED = {
  receipt_version: 'piece.export_receipt.v1', visual_catalog_version: 'piece.visual_catalog.v1',
  layout_policy_version: 'piece.long_text_layout.v1', renderer_family: 'rn_native',
  export_contract_version: 'piece.export_contract.v1', mime_type: 'image/png',
  persistent_server_asset: false, body_free: true,
};
const EXPORT_RECEIPT_FIELDS = [...Object.keys(EXPORT_RECEIPT_FIXED), 'piece_id', 'expected_row_version',
  'piece_text_hash', 'visual_recipe_hash', 'renderer_version', 'output_profile', 'width', 'height',
  'asset_sha256', 'generated_at'];
function validExportReceiptInput(receipt, pieceId) {
  return exact(receipt, EXPORT_RECEIPT_FIELDS) && receipt.piece_id === 'piece:' + pieceId &&
    Object.entries(EXPORT_RECEIPT_FIXED).every(([key, value]) => receipt[key] === value) &&
    positive(receipt.expected_row_version) && receipt.width === 1080 && [1350, 1920].includes(receipt.height) &&
    receipt.output_profile === `png_1080x${receipt.height}_srgb_v1` &&
    ['piece.rn_bitmap_renderer.ios.v1', 'piece.rn_bitmap_renderer.ios.v2'].includes(receipt.renderer_version) &&
    ['piece_text_hash', 'visual_recipe_hash', 'asset_sha256'].every(key => hash(receipt[key])) &&
    typeof receipt.generated_at === 'string' &&
    /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/.test(receipt.generated_at);
}

export async function requestPieceOwner(action, value = {}, options = {}) {
  let signal;
  try {
    if (!object(options) || !object(value)) reject('PIECE_REQUEST_INVALID');
    const { expectedUserId, idempotencyKey } = options;
    signal = options.signal;
    checkAbort(signal);
    if (!text(expectedUserId)) reject('PIECE_AUTH_REQUIRED');
    const input = JSON.parse(JSON.stringify(value));
    const headers = { 'Cache-Control': 'no-store', ...paletteHeaders() };
    let endpoint, method = 'GET', body;
    const receiptHeader = 'X-Piece-Export-Receipt';
    if (action === 'history') {
      if (!exact(input, ['cursor']) || !(input.cursor === null ||
          typeof input.cursor === 'string' && /^[A-Za-z0-9_-]{1,512}$/.test(input.cursor))) reject('PIECE_REQUEST_INVALID');
      endpoint = '/emotion/piece/history?limit=20' + (options.postedOnly === true ? '&posted_only=1' : '') +
        (input.cursor === null ? '' : '&cursor=' + encodeURIComponent(input.cursor));
    } else {
      if (!pieceUuid(input.piece_id)) reject('PIECE_REQUEST_INVALID');
      endpoint = '/emotion/piece/' + input.piece_id;
      if (action === 'detail' || action === 'export') {
        if (!exact(input, ['piece_id'])) reject('PIECE_REQUEST_INVALID');
        if (action === 'export') {
          endpoint += '/export';
          if (typeof options.onExportReceiptSupport === 'function') headers[receiptHeader] = '1';
        }
      } else if (action === 'appearance' || action === 'changeAppearance') {
        endpoint += '/appearance';
        Object.assign(headers, rendererHeaders());
        if (action === 'appearance') {
          if (!exact(input, ['piece_id'])) reject('PIECE_REQUEST_INVALID');
        } else {
          if (!exact(input, ['piece_id', 'expected_row_version', 'visual_selection'])) reject('PIECE_REQUEST_INVALID');
          const checked = preparePieceVisualChange({ preview_id: input.piece_id,
            expected_preview_revision: input.expected_row_version, visual_selection: input.visual_selection });
          method = 'PATCH';
          body = JSON.stringify({ expected_row_version: input.expected_row_version, visual_selection: checked.visual_selection });
        }
      } else if (action === 'exportReceipt') {
        if (!exact(input, ['piece_id', 'receipt']) || !validExportReceiptInput(input.receipt, input.piece_id) ||
            typeof idempotencyKey !== 'string' || !/^[0-9a-f]{32}$/.test(idempotencyKey)) reject('PIECE_REQUEST_INVALID');
        method = 'POST'; endpoint += '/export-receipt';
        body = JSON.stringify(input.receipt);
        headers[receiptHeader] = '1';
        headers['Idempotency-Key'] = idempotencyKey;
      } else if (action === 'imageUse') {
        if (!exact(input, ['piece_id', 'expected_row_version', 'piece_text_hash', 'visual_recipe_hash']) ||
            !positive(input.expected_row_version) || !hash(input.piece_text_hash) || !hash(input.visual_recipe_hash)) {
          reject('PIECE_REQUEST_INVALID');
        }
        method = 'POST'; endpoint += '/image-use';
        Object.assign(headers, rendererHeaders());
        const { piece_id, ...confirmation } = input;
        body = JSON.stringify(confirmation);
      } else if (action === 'visibility') {
        if (!exact(input, ['piece_id', 'expected_row_version', 'visibility_scope']) ||
            !positive(input.expected_row_version) || !['private', 'public'].includes(input.visibility_scope)) reject('PIECE_REQUEST_INVALID');
        method = 'PATCH'; endpoint += '/visibility';
        headers['X-Piece-Publication'] = '1';
        body = JSON.stringify({ expected_row_version: input.expected_row_version, visibility_scope: input.visibility_scope });
      } else if (action === 'delete') {
        if (!exact(input, ['piece_id', 'expected_row_version']) || !positive(input.expected_row_version) ||
            typeof idempotencyKey !== 'string' || !/^[\x21-\x7e](?:[\x20-\x7e]*[\x21-\x7e])?$/.test(idempotencyKey)) reject('PIECE_REQUEST_INVALID');
        method = 'DELETE'; body = JSON.stringify({ expected_row_version: input.expected_row_version });
        headers['Idempotency-Key'] = idempotencyKey;
      } else reject('PIECE_REQUEST_INVALID');
    }
    await requireSession(expectedUserId);
    checkAbort(signal);
    const continuation = action === 'history' && input.cursor !== null;
    let response;
    try {
      response = await apiFetch(endpoint, { method, auth: true, expectedUserId, headers, body, signal });
    } catch (error) {
      checkAbort(signal);
      if (!continuation || error instanceof PieceApiError || error?.name === 'AccountChangedError' ||
          error?.name === 'AbortError') throw error;
      await requireSession(expectedUserId);
      checkAbort(signal);
      throw ownerHistoryTransportUncertain();
    }
    checkAbort(signal);
    let result;
    try {
      result = await response.json();
    } catch (error) {
      checkAbort(signal);
      // A successful continuation can lose its body after fetch resolves.
      // Keep only the already verified page; malformed JSON and known HTTP
      // failures still follow the ordinary closed-response path.
      if (!continuation || response.status !== 200 || error instanceof PieceApiError ||
          ['SyntaxError', 'AccountChangedError', 'AbortError'].includes(error?.name)) throw error;
      await requireSession(expectedUserId);
      checkAbort(signal);
      throw ownerHistoryTransportUncertain();
    }
    await requireSession(expectedUserId);
    checkAbort(signal);
    if (response.status !== 200) {
      if (continuation && response.status === 503 && exact(result, ['code']) &&
          result.code === 'PIECE_TEMPORARILY_UNAVAILABLE') throw ownerHistoryTransportUncertain();
      const codes = ['PIECE_REQUEST_INVALID', 'PIECE_AUTH_REQUIRED', 'PIECE_NOT_FOUND',
        'PIECE_TEMPORARILY_UNAVAILABLE', 'PIECE_FEATURE_DISABLED', ...(method === 'GET' ? [] : ['PIECE_CONFLICT'])];
      if (action === 'visibility' && input.visibility_scope === 'public') codes.push('PIECE_PUBLICATION_NOT_ALLOWED');
      if (action === 'changeAppearance') codes.push('PIECE_VISUAL_SELECTION_NOT_ALLOWED');
      if (action === 'imageUse') codes.push('PIECE_QUOTA_EXHAUSTED', 'PIECE_HASH_MISMATCH');
      reject(exact(result, ['code']) && codes.includes(result.code) && STATUS[result.code] === response.status
        ? result.code : 'PIECE_TEMPORARILY_UNAVAILABLE');
    }
    if (action === 'history') {
      if (!exact(result, ['api_contract_version', 'items', 'next_cursor']) || result.api_contract_version !== 'piece.api.v2' ||
          !Array.isArray(result.items) || result.items.length > 20 ||
          !(result.next_cursor === null || typeof result.next_cursor === 'string' && /^[A-Za-z0-9_-]{1,512}$/.test(result.next_cursor)) ||
          result.next_cursor !== null && (result.items.length !== 20 || result.next_cursor === input.cursor)) reject('PIECE_TEMPORARILY_UNAVAILABLE');
      const items = result.items.map(readPieceOwnerSnapshot);
      if (new Set(items.map(item => item.piece_id)).size !== items.length ||
          options.postedOnly === true && items.some(item => item.visibility_scope !== 'public') ||
          items.some((item, index) => index > 0 && !isPieceHistoryRecordOlder(item, items[index - 1]))) {
        reject('PIECE_TEMPORARILY_UNAVAILABLE');
      }
      return freeze({ items, next_cursor: result.next_cursor });
    }
    if (action === 'detail' || action === 'export') {
      const record = readPieceOwnerSnapshot(result);
      if (record.piece_id !== input.piece_id) reject('PIECE_TEMPORARILY_UNAVAILABLE');
      if (action === 'export' && typeof options.onExportReceiptSupport === 'function') {
        options.onExportReceiptSupport(response.headers?.get?.(receiptHeader) === '1');
      }
      return record;
    }
    if (action === 'appearance') {
      const caps = result?.plan_capabilities;
      const tier = new Map([['fixed', 'free'], ['automatic', 'plus'], ['eligible_choice', 'premium']]).get(caps?.format_selection);
      if (!exact(result, ['piece_id', 'row_version', 'plan_capabilities']) || result.piece_id !== input.piece_id ||
          !positive(result.row_version) || !tier || !FORMATS.some(format => allowedPlanCapabilities(tier, caps, format))) {
        reject('PIECE_TEMPORARILY_UNAVAILABLE');
      }
      return freeze(JSON.parse(JSON.stringify(result)));
    }
    if (action === 'changeAppearance') {
      if (!exact(result, ['piece_id', 'row_version', 'visual_recipe_hash']) || result.piece_id !== input.piece_id ||
          !positive(result.row_version) || result.row_version < input.expected_row_version || !hash(result.visual_recipe_hash)) {
        reject('PIECE_TEMPORARILY_UNAVAILABLE');
      }
      return freeze(JSON.parse(JSON.stringify(result)));
    }
    if (action === 'imageUse') {
      if (!exact(result, ['piece_id', 'consumption_id', 'idempotency_replayed']) || result.piece_id !== input.piece_id ||
          !pieceUuid(result.consumption_id) || typeof result.idempotency_replayed !== 'boolean') reject('PIECE_TEMPORARILY_UNAVAILABLE');
      return freeze(JSON.parse(JSON.stringify(result)));
    }
    if (action === 'exportReceipt') {
      const { expected_row_version, ...expected } = input.receipt;
      if (!exact(result, ['export_id', ...Object.keys(expected)]) || !pieceUuid(result.export_id) ||
          Object.keys(expected).some(key => result[key] !== expected[key])) reject('PIECE_TEMPORARILY_UNAVAILABLE');
      return freeze(result);
    }
    const fields = action === 'visibility' ? ['piece_id', 'visibility_scope', 'row_version']
      : ['piece_id', 'receipt_id', 'outcome', 'idempotency_replayed'];
    if (!exact(result, fields) || result.piece_id !== input.piece_id ||
        (action === 'visibility' ? result.visibility_scope !== input.visibility_scope || !positive(result.row_version) ||
          result.row_version < input.expected_row_version :
          !pieceUuid(result.receipt_id) || result.outcome !== 'succeeded' || typeof result.idempotency_replayed !== 'boolean')) {
      reject('PIECE_TEMPORARILY_UNAVAILABLE');
    }
    return freeze(JSON.parse(JSON.stringify(result)));
  } catch (error) {
    checkAbort(signal);
    if (error instanceof PieceApiError) throw error;
    if (error?.name === 'AccountChangedError') reject('PIECE_AUTH_REQUIRED');
    reject('PIECE_TEMPORARILY_UNAVAILABLE');
  }
}
