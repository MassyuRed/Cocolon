/** PCE-8 B10 review surface with a bounded RN image-layout prototype.
 * The host provides a freshly checked display view from readPiecePreviewDisplay.
 * Forwards an explicit initial save only when the host supplies canSave=true
 * and onSave. This surface never grants renderer admission, performs HTTP,
 * or creates a save key. The current host/admission supplier remains separate.
 */
import React from 'react';
import { AccessibilityInfo, Alert, KeyboardAvoidingView, Modal, Platform, View, Text, TextInput, ScrollView, Pressable, ActivityIndicator, findNodeHandle, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import PieceVisualCard from './PieceVisualCard';
import Button from '../CocolonButton';
import { useTheme } from '../../theme/ThemeContext';
import { PREMIUM_UI_ENABLED } from '../../lib/subscriptionUiAvailability';
import { makeUiTokens, MODAL_ORIENTATIONS } from '../../ui/uiTokens';
import { PIECE_THEME_COLORS, PIECE_THEME_LABELS, PIECE_THEME_IDS, PIECE_STYLE_THEME_IDS, normalizePieceHexColor, pieceAppearanceBackdrop, pieceCustomColorSelection, pieceDefaultTextAlignment, pieceLayoutEditSelection, pieceThemeVisualSelection, resolvePieceThemeColors } from '../../features/piece/piecePalette';

const element = React.createElement;
const formats = { short_essay: 'エッセイ', quote: '引用', declaration: '宣言' };
const plans = { free: 'Free', plus: 'Plus', premium: 'Premium' };
const branding = { required_small: 'あり', required_subtle: 'あり', off: 'なし' };
const themes = PIECE_THEME_LABELS;
const fontStyles = { system_readable: 'ゴシック', serif_readable: '明朝' };
const textColors = { null: 'テーマに合わせる', neutral_ink: 'ニュートラル' };
const alignments = { left: '左揃え', center: '中央揃え' };
const textSizes = { small: '小さめ', standard: '標準', large: '大きめ' };
const spacingLabels = { compact: '狭め', default: '標準', relaxed: '広め' };
const marginLabels = { narrow: '狭め', default: '標準', wide: '広め' };
const positionLabels = { top: '上寄せ', center: '中央', bottom: '下寄せ' };
const backgrounds = { solid: '単色', gradient: 'グラデーション', color_bands: '3色の帯',
  color_wash: '3色のぼかし', dot_pattern: 'ドット', stripe_pattern: '斜めストライプ' };
const frames = { none: '追加なし', line: '一重線', double_line: '二重線' };
const accents = { none: '追加なし', top_rule: '上部の飾り線', corner_marks: '四隅の飾り' };
const textSwatches = { '#111827': '墨色', '#FFFFFF': '白', '#334155': 'スレート', '#78350F': '琥珀',
  '#9D174D': 'ベリー', '#6B21A8': 'プラム', '#164E63': '青緑', '#14532D': '深緑' };
const backgroundSwatches = { '#FFFFFF': '白', '#FAF1DF': 'アイボリー', '#F8E4E8': 'ローズ',
  '#EFE6FF': 'ラベンダー', '#E3F0FA': 'ミストブルー', '#E6F1E2': 'セージ', '#182745': 'ネイビー', '#102821': '深緑' };

export default function PiecePreviewModal({ visible = false, retainDismiss = false, onDismiss, display, onClose, onRetry, onRefreshSource, onRestartExpired, onVisualChange, onFormatChange, onReturnToFormat, onCancel, onOpenSaved, onSave, onPost, onSaveImage, onSaveFitChange }) {
  const { colors, themeName } = useTheme();
  const ui = makeUiTokens(colors, themeName);
  const window = useWindowDimensions();
  const [pickerState, setPickerState] = React.useState(null);
  const [stageBounds, setStageBounds] = React.useState(null);
  const focusTarget = React.useRef(null);
  const [hexDraft, setHexDraft] = React.useState('');
  if (visible !== true || !display || display.phase === 'hidden') {
    // Keep the same native iOS Modal until its dismissal ACK, with no private
    // body or child tree after close. The host owns any body-free handoff.
    return retainDismiss === true ? element(Modal, { supportedOrientations: MODAL_ORIENTATIONS,
      visible: false, animationType: 'slide', presentationStyle: 'fullScreen',
      onRequestClose: onClose, onDismiss }) : null;
  }
  const received = display.phase === 'received' && display.hashVerified === true && display.preview;
  const baseDisplay = received ? display : display.visualEdit?.base;
  const preview = baseDisplay?.preview;
  const picture = display.visualEdit?.draftDisplay ?? baseDisplay;
  const recipe = picture?.preview?.visual_recipe;
  const caps = preview?.plan_capabilities;
  const activePicker = pickerState?.previewId === preview?.preview_id ? pickerState?.key : null;
  const openPicker = key => {
    focusTarget.current = { key: key ? 'return' : activePicker, handled: false };
    setHexDraft('');
    setPickerState(key ? { previewId: preview.preview_id, key } : null);
  };
  const focusControl = key => node => {
    const request = focusTarget.current;
    if (!node || request?.key !== key || request.handled) return;
    request.handled = true;
    AccessibilityInfo.isScreenReaderEnabled().then(enabled => {
      const handle = enabled && focusTarget.current === request ? findNodeHandle(node) : null;
      if (handle != null) AccessibilityInfo.setAccessibilityFocus(handle);
    }).catch(() => {});
  };
  const sideBySide = window.width >= 540 && window.width > window.height;
  const textScale = Math.max(1, window.fontScale || 1);
  const controlHeight = Math.max(44, Math.ceil(ui.typography.button.lineHeight * textScale + 16));
  const optionHeight = Math.max(82, Math.ceil((ui.typography.meta.lineHeight + 24) * textScale + 20),
    caps?.custom_colors === true ? controlHeight * 2 + 6 : 0);
  const ratio = recipe?.aspect_ratio === '9:16' ? 9 / 16 : 4 / 5;
  // Viewport size is independent of which picker is open. Resizing the mounted
  // drawing would invalidate its native verification even for a UI-only change.
  const previewWidth = stageBounds ? Math.max(1, Math.floor(Math.min(350, stageBounds.width - 16,
    (stageBounds.height - 26 - Math.ceil(24 * textScale)) * ratio))) : null;
  const updateStageBounds = ({ nativeEvent: { layout: { width, height } } }) => {
    setStageBounds(current => current?.width === width && current?.height === height ? current : { width, height });
  };
  const selection = preview ? { theme_id: recipe.theme.theme_id,
    aspect_ratio: recipe.aspect_ratio, branding_mode: recipe.branding.branding_mode,
    ...pieceThemeVisualSelection(recipe.theme, caps),
    ...pieceCustomColorSelection(recipe, caps),
    ...pieceLayoutEditSelection(recipe.font_style, caps),
    ...(caps.font_style_ids?.length ? { font_style_id: recipe.font_style.font_style_id } : {}),
    ...(caps.text_color_ids?.length ? { text_color_id: recipe.font_style.text_color_id ?? null } : {}),
    ...(caps.text_alignments?.length ? { text_alignment: recipe.font_style.text_alignment ??
      pieceDefaultTextAlignment(preview.format_type) } : {}),
    ...(caps.text_sizes?.length ? { text_size: recipe.font_style.text_size ?? 'standard' } : {}) } : null;
  const candidateIdentity = preview ? {
    preview_id: preview.preview_id, preview_revision: preview.preview_revision,
    visual_recipe_hash: preview.visual_recipe_hash,
  } : null;
  const freePlan = preview?.quota.subscription_tier === 'free';
  const showLockedSetting = () => Alert.alert(freePlan ? 'サブスク加入者限定です' : '画像設定を選択できません',
    freePlan ? 'サブスクに加入すると、すべてのカラー・画像の比率・Emlisロゴの有無を選べます。'
      : '現在、この画像設定は利用できません。時間をおいて、もう一度お試しください。');
  const changeVisual = (field, value) => {
    if (typeof onVisualChange === 'function') {
      onVisualChange({ ...selection, [field]: value }, candidateIdentity, baseDisplay.visualToken, { field, value });
      openPicker(null);
    }
  };
  const optionStyle = selected => ({ minHeight: 44, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 18, borderWidth: 1, borderColor: selected ? colors.ON_SURFACE_TONAL : colors.CARD_BORDER,
    backgroundColor: selected ? colors.SURFACE_TONAL : colors.FIELD_BG,
    justifyContent: 'center' });
  const formatPicker = PREMIUM_UI_ENABLED && preview?.plan_capabilities.format_selection === 'eligible_choice' &&
    preview.eligible_formats.length > 1 && typeof onFormatChange === 'function'
    ? element(ScrollView, { testID: 'piece-format-options', horizontal: true, style: { flex: 1 }, contentContainerStyle: { gap: 6, alignItems: 'center' } },
      ...preview.eligible_formats.map(format => {
        const selected = preview.format_type === format;
        const disabled = selected || !!display.visualEdit;
        return element(Pressable, { style: optionStyle(selected), key: format, accessibilityRole: 'button',
          accessibilityLabel: `形式：${formats[format]}`, accessibilityState: { selected, disabled },
          disabled, onPress: () => {
            openPicker(null);
            onFormatChange(format, candidateIdentity, display.visualToken);
          } },
          element(Text, { style: { ...ui.typography.button, color: selected ? colors.ON_SURFACE_TONAL : colors.TEXT_ON_LIGHT } },
            `${selected ? '✓ ' : ''}${formats[format]}`));
      })) : null;
  const choices = (label, field, values, allowed, labels, description) =>
    element(ScrollView, { key: field, testID: `piece-visual-${field}`, horizontal: true, style: { flex: 1 },
      accessibilityLabel: label, accessibilityHint: description, contentContainerStyle: { gap: 6, alignItems: 'center' } },
      ...values.map(value => {
        const selected = selection[field] === value;
        const locked = freePlan || !allowed.includes(value);
        const disabled = !locked && (selected || typeof onVisualChange !== 'function');
        return element(Pressable, { style: { ...optionStyle(selected && !locked),
          ...(locked ? { backgroundColor: colors.CARD_BORDER, opacity: 0.65 } : {}) }, key: String(value),
          testID: `piece-option-${field}-${value}`, accessibilityRole: 'button',
          accessibilityLabel: `${label}：${labels?.[value] || value}${locked ? '、変更できません' : ''}`,
          accessibilityHint: locked ? 'タップすると利用条件の案内を表示します。' : undefined,
          accessibilityState: { selected, disabled }, disabled,
          onPress: () => locked ? showLockedSetting() : changeVisual(field, value),
        }, element(Text, { style: { ...ui.typography.button,
          color: locked ? colors.TEXT_SUBTLE : selected ? colors.ON_SURFACE_TONAL : colors.TEXT_ON_LIGHT } },
          `${selected ? '✓ ' : ''}${labels?.[value] || value}`));
      }));
  const paletteOptions = caps?.theme_ids;
  const visibleThemes = caps?.font_style_ids ? PIECE_STYLE_THEME_IDS : PIECE_THEME_IDS;
  const palettePicker = preview
    ? element(ScrollView, { testID: 'piece-visual-theme_id', horizontal: true, style: { flex: 1 }, accessibilityLabel: '配色',
      contentContainerStyle: { gap: 8, alignItems: 'center' } },
      ...visibleThemes.map(value => {
          const { canvas, surface, text, border } = PIECE_THEME_COLORS[value];
          const selected = selection.theme_id === value;
          const locked = !paletteOptions.includes(value);
          const disabled = !locked && (selected || typeof onVisualChange !== 'function');
          return element(Pressable, { key: value, accessibilityRole: 'button',
            testID: `piece-theme-option-${value}`,
            accessibilityLabel: `テーマ：${themes[value]}${locked ? '、サブスク加入者限定' : ''}`,
            accessibilityHint: locked ? 'タップすると利用条件の案内を表示します。' : undefined,
            accessibilityState: { selected, disabled }, disabled,
            onPress: () => locked ? showLockedSetting() : changeVisual('theme_id', value),
            style: { minWidth: 64, minHeight: 44,
              padding: 4, borderRadius: 18, borderWidth: 2, opacity: locked ? 0.65 : 1,
              borderColor: selected ? colors.TITLE_GOLD : colors.FIELD_BG, backgroundColor: colors.FIELD_BG } },
            element(View, { testID: `piece-theme-swatch-${value}`, accessible: false,
              accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants',
              style: { paddingHorizontal: 4, backgroundColor: canvas, borderColor: border, borderWidth: 1,
                borderRadius: 17 } },
              element(Text, { allowFontScaling: false, style: { paddingVertical: 1, fontSize: 16, lineHeight: 22,
                textAlign: 'center', backgroundColor: surface, color: text } }, 'Aa')),
            element(Text, { style: { ...ui.typography.meta, marginTop: 6, textAlign: 'center',
              color: selected ? colors.ON_SURFACE_TONAL : colors.TEXT_SUBTLE } }, `${selected ? '✓ ' : ''}${themes[value]}`),
            locked ? element(Text, { testID: `piece-theme-lock-${value}`, accessible: false,
              style: { position: 'absolute', top: 2, right: 2, fontSize: 12, lineHeight: 20,
                paddingHorizontal: 3, borderRadius: 10, backgroundColor: colors.FIELD_BG } }, '🔒') : null);
        })) : null;
  const aspectPicker = preview ? choices('画像の比率', 'aspect_ratio', ['4:5', '9:16'],
    preview.plan_capabilities.aspect_ratios) : null;
  const brandingPicker = preview ? choices('Emlisロゴ', 'branding_mode',
    [selection.branding_mode === 'required_small' ? 'required_small' : 'required_subtle', 'off'],
    preview.plan_capabilities.branding_modes, branding) : null;
  const fontPicker = caps?.font_style_ids?.length ? choices('書体', 'font_style_id',
    caps.font_style_ids, caps.font_style_ids, fontStyles) : null;
  const legacyTextColorPicker = caps?.text_color_ids?.length && caps.custom_colors !== true ? choices('文字色', 'text_color_id',
    [null, ...caps.text_color_ids], [null, ...caps.text_color_ids], textColors) : null;
  const customColorPicker = (field, label, swatches) => {
    const selected = selection[field];
    const effective = field === 'text_color' ? resolvePieceThemeColors(recipe.theme, recipe.font_style).text
      : pieceAppearanceBackdrop(recipe.theme).colors[0];
    const hex = normalizePieceHexColor(hexDraft);
    const canEdit = typeof onVisualChange === 'function';
    const canApply = canEdit && hex !== null && hex !== selected;
    const applyHex = () => { if (canApply) changeVisual(field, hex); };
    const defaultOptions = field === 'text_color' && selected === null && caps.text_color_ids?.length
      ? [null, ...caps.text_color_ids].map(value => ({ field: 'text_color_id', value, label: textColors[value] }))
      : [{ field, value: null, label: selected === null ? '標準' : '標準に戻す' }];
    return element(View, { testID: `piece-visual-${field}`, style: { flex: 1, minWidth: 0, rowGap: 4 } },
      element(ScrollView, { horizontal: true, keyboardShouldPersistTaps: 'handled', accessibilityLabel: `${label}の色見本`,
        contentContainerStyle: { gap: 6, alignItems: 'center' } },
        ...defaultOptions.map(option => {
          const isSelected = selection[option.field] === option.value;
          return element(Pressable, { key: `${option.field}-${option.value}`, accessibilityRole: 'button',
            accessibilityLabel: `${label}：${option.label}`, testID: `piece-option-${option.field}-${option.value}`,
            accessibilityState: { selected: isSelected }, disabled: !canEdit || isSelected,
            onPress: () => changeVisual(option.field, option.value), style: optionStyle(isSelected) },
            element(Text, { style: { ...ui.typography.button, color: isSelected ? colors.ON_SURFACE_TONAL : colors.TEXT_ON_LIGHT } },
              `${isSelected ? '✓ ' : ''}${option.label}`));
        }),
        ...Object.entries(swatches).map(([color, name]) => element(Pressable, { key: color,
          testID: `piece-option-${field}-${color}`, accessibilityRole: 'button', accessibilityLabel: `${label}：${name}（${color}）`,
          accessibilityState: { selected: selected === color }, disabled: !canEdit || selected === color,
          onPress: () => changeVisual(field, color), style: { ...optionStyle(selected === color), padding: 8 } },
          element(View, { accessible: false, style: { width: 24, height: 24, borderRadius: 12,
            backgroundColor: color, borderWidth: 1, borderColor: colors.TEXT_SUBTLE } })))),
      element(View, { style: { flexDirection: 'row', gap: 6, alignItems: 'center' } },
        element(TextInput, { testID: `piece-hex-${field}`, accessibilityLabel: `${label}のカラーコード`,
          accessibilityHint: '16進数6桁を入力し、適用を押すと色が変わります。',
          value: hexDraft, editable: canEdit, onChangeText: setHexDraft, onSubmitEditing: applyHex,
          placeholder: effective, placeholderTextColor: colors.TEXT_SUBTLE, autoCapitalize: 'characters',
          autoCorrect: false, spellCheck: false, maxLength: 7, returnKeyType: 'done',
          style: { ...optionStyle(false), ...ui.typography.button, minWidth: 98, maxWidth: 172, flex: 1, color: colors.TEXT_ON_LIGHT } }),
        element(Pressable, { testID: `piece-hex-apply-${field}`, accessibilityRole: 'button', accessibilityLabel: `${label}のカラーコードを適用`,
          accessibilityState: { disabled: !canApply }, disabled: !canApply, onPress: applyHex, style: optionStyle(canApply) },
          element(Text, { style: { ...ui.typography.button, color: canApply ? colors.ON_SURFACE_TONAL : colors.TEXT_SUBTLE } }, '適用'))));
  };
  const alignmentPicker = caps?.text_alignments?.length ? choices('文字の配置', 'text_alignment',
    caps.text_alignments, caps.text_alignments, alignments) : null;
  const textSizePicker = caps?.text_sizes?.length ? choices('文字サイズ', 'text_size', caps.text_sizes, caps.text_sizes,
    textSizes, '本文が収まるように文字サイズを調整します。') : null;
  const layoutPicker = (label, field, names) => {
    const allowed = caps?.[`${field}_ids`];
    return [field, label, allowed?.length ? choices(label, field, allowed, allowed, names) : null];
  };
  const backgroundPicker = caps?.background_styles?.length ? choices('背景の表現', 'background_style',
    caps.background_styles, caps.background_styles, backgrounds) : null;
  const framePicker = caps?.frame_styles?.length ? choices('飾り枠', 'frame_style',
    caps.frame_styles, caps.frame_styles, frames) : null;
  const accentPicker = caps?.accent_styles?.length ? choices('ワンポイント', 'accent_style',
    caps.accent_styles, caps.accent_styles, accents) : null;
  const saving = display.loadingKind === 'save' || display.retryKind === 'save';
  // canSave is a host projection, not a conclusion from quota/hash/native
  // inspection. The controller must recheck current admission at the click.
  const canSave = !!received && !display.visualEdit && !saving && display.canSave === true &&
    !!display.visualToken && typeof onSave === 'function';
  const saveIdentity = canSave ? Object.freeze({ preview_id: preview.preview_id,
    preview_revision: preview.preview_revision, visual_recipe_hash: preview.visual_recipe_hash }) : null;
  const nextActions = canSave ? [
    { title: 'アプリ内に投稿する', label: '投稿', press: onPost },
    { title: '画像を保存', label: '画像保存', press: onSaveImage },
  ].filter(action => typeof action.press === 'function') : [];
  const saveToken = display.visualToken;
  const loading = display.loadingKind === 'save' ? 'Pieceを保存しています。' : display.loadingKind === 'cancel' ? '候補を取り消しています。' :
    display.loadingKind === 'visual' ? '画像設定を更新しています。' :
    display.loadingKind === 'format' ? '選んだ形式でPieceを作成しています。' :
    display.loadingKind === 'recover' ? '最新のプレビューを取得しています。' : 'Pieceを取得しています。';
  const retryLabel = display.retryKind === 'save'
    ? display.saveQuotaRejected === true ? '保存枠を確認して再試行' : '同じ保存要求で結果を確認'
    : display.retryKind === 'cancel' ? '同じ候補の取消を再試行' :
    display.retryKind === 'recover' ? '最新のプレビューを取得' : '同じ要求で再試行';
  const recoveryActions = [
    display.phase === 'saved' && typeof onOpenSaved === 'function' ? element(Button, { variant: 'secondary', style: { marginTop: 8, minHeight: 44, paddingVertical: 10 },
      title: '保存したPieceを確認', accessibilityLabel: '保存したPieceを確認', onPress: onOpenSaved }) : null,
    display.canRetry === true ? element(Button, { variant: 'secondary', style: { marginTop: 8, minHeight: 44, paddingVertical: 10 },
      title: retryLabel, onPress: onRetry, accessibilityLabel: retryLabel }) : null,
    display.sourceRefreshToken && typeof onRefreshSource === 'function' ? element(Button, { variant: 'secondary', style: { marginTop: 8, minHeight: 44, paddingVertical: 10 },
      title: '保存入力を確認し直す', accessibilityLabel: '保存入力を確認し直す',
      onPress: () => onRefreshSource(display.sourceRefreshToken),
    }) : null,
    display.previewRestartToken && typeof onRestartExpired === 'function' ? element(Button, { variant: 'secondary', style: { marginTop: 8, minHeight: 44, paddingVertical: 10 },
      title: '同じ記録から作り直す', accessibilityLabel: '同じ記録から作り直す',
      onPress: () => onRestartExpired(display.previewRestartToken),
    }) : null,
    display.formatRecoveryToken && typeof onReturnToFormat === 'function' ? element(Button, { variant: 'secondary', style: { marginTop: 8, minHeight: 44, paddingVertical: 10 },
      title: '前のプレビューに戻る', onPress: () => onReturnToFormat(display.formatRecoveryToken),
      accessibilityLabel: '前のプレビューに戻る',
    }) : null,
    received && typeof onCancel === 'function' ? element(Button, { variant: 'secondary', style: { marginTop: 8,
      minHeight: 44, paddingVertical: 10, borderWidth: 0, backgroundColor: colors.FIELD_BG, shadowOpacity: 0, elevation: 0 },
      title: '候補を取り消す', accessibilityLabel: 'このPiece候補を取り消す',
      onPress: () => onCancel({ preview_id: preview.preview_id,
        preview_revision: preview.preview_revision, visual_recipe_hash: preview.visual_recipe_hash }, display.visualToken),
    }) : null,
  ].filter(Boolean);
  const status = display.phase === 'loading' || display.visualUpdated === true || display.formatNotice ||
    display.phase === 'saved' || ['unavailable', 'cancelled'].includes(display.phase)
    ? element(View, { style: { padding: 12, borderRadius: 16, backgroundColor: colors.SURFACE_TONAL,
      gap: 4 } },
      display.phase === 'loading' ? element(ActivityIndicator, { accessibilityLabel: loading, color: colors.TITLE_GOLD }) : null,
      display.phase === 'loading' ? element(Text, { style: { ...ui.typography.description, color: colors.ON_SURFACE_TONAL }, accessibilityLiveRegion: 'polite' }, loading) : null,
      display.visualUpdated === true ? element(Text, { accessibilityRole: 'alert', accessibilityLiveRegion: 'polite',
        style: { ...ui.typography.description, color: colors.ON_SURFACE_TONAL } }, '画像設定を更新しました。') : null,
      display.formatNotice ? element(Text, { accessibilityLiveRegion: 'polite',
        style: { ...ui.typography.description, color: colors.ON_SURFACE_TONAL } }, display.formatNotice) : null,
      display.phase === 'saved' ? element(Text, { accessibilityLiveRegion: 'polite',
        style: { ...ui.typography.sectionTitle, color: colors.ON_SURFACE_TONAL } }, 'Pieceを保存しました。') : null,
      ['unavailable', 'cancelled'].includes(display.phase) ? element(Text, { accessibilityRole: 'alert',
        style: { ...ui.typography.body, color: colors.ON_SURFACE_TONAL } }, display.message) : null,
    ) : null;
  const recovery = recoveryActions.length ? element(View, { testID: 'piece-recovery-actions',
    style: recoveryActions.length > 1 ? { padding: 16, borderRadius: 24, backgroundColor: colors.FIELD_BG } : undefined },
    recoveryActions.length > 1 ? element(Text, { style: { ...ui.typography.description, color: colors.TEXT_SUBTLE } }, '候補と保存の操作') : null,
    ...recoveryActions) : null;
  const saveHint = canSave || saving || display.phase === 'saved' ? element(Text,
    { style: { ...ui.typography.meta, color: colors.TEXT_SUBTLE } },
    nextActions.length > 0 ? '投稿や画像保存を選ぶと、このピースを自分用に保存してから、選んだ操作に進みます。'
      : '画像の書き出し・共有は、保存したPieceの詳細画面から行えます。') : null;
  const details = preview ? element(ScrollView, { testID: 'piece-plan-details', style: { flex: 1, alignSelf: 'stretch' },
    contentContainerStyle: { gap: 8, paddingBottom: 8 } },
    element(Text, { style: { ...ui.typography.description, color: colors.TEXT_SUBTLE } },
      [
        PREMIUM_UI_ENABLED || preview.quota.subscription_tier !== 'premium'
          ? `${plans[preview.quota.subscription_tier]}プラン` : null,
        formats[preview.format_type], recipe.aspect_ratio,
      ].filter(Boolean).join(' · ')),
    element(Text, { style: { ...ui.typography.description, color: colors.TEXT_SUBTLE } },
      caps.format_selection === 'fixed' ? '形式：エッセイ（固定）' :
        caps.format_selection === 'automatic' || !PREMIUM_UI_ENABLED ? '形式：入力に合う形式を自動選択' :
          `選択できる形式：${preview.eligible_formats.map(format => formats[format]).join(' / ')}`),
    element(Text, { testID: 'piece-save-quota', style: { ...ui.typography.description, color: colors.TEXT_ON_LIGHT } },
      `${preview.quota.month_key}（日本時間）の保存枠：${preview.quota.remaining_count === null
        ? '回数制限なし' : `残り${preview.quota.remaining_count}回 / ${preview.quota.save_limit}回`}`),
    element(Text, { style: { ...ui.typography.meta, color: colors.TEXT_SUBTLE } },
      '取得時点の情報です。保存時に残り回数を確認します。'),
    saveHint, recovery,
    element(Text, { style: { ...ui.typography.description, color: colors.TEXT_SUBTLE } }, '本文（全文）'),
    element(Text, { testID: 'piece-canonical-text', selectable: true,
      style: { ...ui.typography.body, color: colors.TEXT_ON_LIGHT } }, preview.piece_text),
    preview.content_status === 'adjusted' ? element(Text, { style: { ...ui.typography.description,
      color: colors.TEXT_SUBTLE } }, '伝えたい内容を保ちながら、共有に向けた調整がされています。') : null) : null;
  const pickerItems = [
    ['theme_id', '配色', palettePicker],
    ...(PREMIUM_UI_ENABLED ? [
      ['text_color', '文字色', caps?.custom_colors === true ? customColorPicker('text_color', '文字色', textSwatches) : null],
      ['background_color', '背景色', caps?.custom_colors === true ? customColorPicker('background_color', '背景色', backgroundSwatches) : null],
      layoutPicker('行間', 'line_spacing', spacingLabels),
      preview?.content_payload.body_blocks.length > 1 ? layoutPicker('段落間隔', 'paragraph_spacing', spacingLabels) : null,
      layoutPicker('余白', 'content_margin', marginLabels),
      layoutPicker('上下位置', 'text_position', positionLabels),
      ['background_style', caps?.custom_colors === true ? '背景の表現' : '背景', backgroundPicker], ['frame_style', '枠', framePicker],
      ['accent_style', '飾り', accentPicker], ['font_style_id', '書体', fontPicker], ['text_color_id', '文字色', legacyTextColorPicker],
    ] : []),
    ['text_size', '文字サイズ', textSizePicker], ['text_alignment', '文字の配置', alignmentPicker],
    ['aspect_ratio', '比率', aspectPicker], ['branding_mode', 'ロゴ', brandingPicker], ['format', '文章の形式', formatPicker],
    ['details', '詳細', details],
  ].filter(item => item?.[2]);
  const currentPicker = pickerItems.find(([key]) => key === activePicker);
  const editorBody = caps?.custom_colors === true ? KeyboardAvoidingView : View;
  const keyboardAvoidance = caps?.custom_colors === true && Platform.OS === 'ios'
    ? { behavior: 'padding', enabled: ['text_color', 'background_color'].includes(activePicker) } : {};
  const actionSize = { minHeight: controlHeight, paddingHorizontal: 12, paddingVertical: 6, shadowOpacity: 0, elevation: 0 };
  // Each CocolonButton press target fills its parent. Bound its item in the
  // horizontal row so the close button and all save actions stay reachable.
  const actionItem = (label, child, width = Math.ceil(30 + Array.from(label).length * ui.typography.button.fontSize * textScale)) =>
    element(View, { key: label, style: { width: Math.max(44, width) } }, child);
  const close = element(Button, { variant: 'secondary', style: { ...actionSize, borderWidth: 0, backgroundColor: colors.BG_SILVER },
    title: '閉じる', onPress: () => { focusTarget.current = null; onClose?.(); }, accessibilityLabel: 'Pieceの画面を閉じる' },
    element(Text, { allowFontScaling: false, accessible: false,
      style: { fontSize: 26, lineHeight: 26, color: colors.TEXT_ON_LIGHT } }, '×'));
  const save = canSave ? element(Button, { variant: 'primary', style: actionSize,
    testID: 'piece-initial-save', title: 'Pieceを保存', accessibilityLabel: 'このPieceを自分用に保存',
    onPress: () => onSave(saveIdentity, saveToken), children: '保存' }) : null;
  return element(Modal, {
    supportedOrientations: MODAL_ORIENTATIONS,
    visible: true, animationType: 'slide', presentationStyle: 'fullScreen', onRequestClose: onClose, onDismiss,
  }, element(SafeAreaProvider, { style: { flex: 1, backgroundColor: colors.BG_SILVER } },
    element(SafeAreaView, { edges: ['top', 'right', 'bottom', 'left'], mode: 'padding',
      style: { flex: 1, backgroundColor: colors.BG_SILVER } },
    element(editorBody, { ...keyboardAvoidance, style: { flex: 1, padding: 12, width: '100%', maxWidth: 680, alignSelf: 'center' }, accessibilityViewIsModal: true },
      element(Text, { accessibilityRole: 'header', accessibilityLabel: saving ? 'Pieceの保存' : 'Pieceのプレビュー',
        style: { ...ui.typography.sectionTitle, color: colors.TEXT_ON_LIGHT, textAlign: 'center', marginBottom: 8 } },
        saving ? 'Pieceの保存' : 'Pieceのプレビュー'),
      preview ? element(View, { style: { flex: 1, minHeight: 0, flexDirection: sideBySide ? 'row' : 'column' } },
        element(View, { testID: 'piece-artwork-viewport', onLayout: updateStageBounds,
          style: { flex: 1, minHeight: 0, minWidth: 0, justifyContent: 'center', alignItems: 'center' } },
          previewWidth !== null ? element(View, { testID: 'piece-artwork-stage', style: { width: previewWidth } },
            element(PieceVisualCard, { display: picture, onSaveFitChange: picture === baseDisplay ? onSaveFitChange : null,
              colors, ui, showInspectionLabels: false })) : null),
        element(View, { testID: 'piece-editor-panel-slot',
          style: { minWidth: 0, height: optionHeight, maxHeight: '100%', ...(sideBySide ? { flex: 1 } : {}) } },
          element(View, { testID: 'piece-editor-controls', pointerEvents: currentPicker ? 'none' : 'auto',
            accessibilityElementsHidden: !!currentPicker, importantForAccessibility: currentPicker ? 'no-hide-descendants' : 'auto',
            style: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0,
              justifyContent: 'center', opacity: currentPicker ? 0 : 1 } },
            element(View, { style: { height: controlHeight + 4, maxHeight: '100%' } },
              element(ScrollView, { testID: 'piece-editor-toolbar', horizontal: true,
                accessibilityLabel: 'Pieceの画像設定', contentContainerStyle: { gap: 6, alignItems: 'center' } },
                ...pickerItems.map(([key, label]) => element(Pressable, { key,
                  ref: focusControl(key), testID: `piece-editor-tab-${key}`, accessibilityRole: 'button', accessibilityLabel: label,
                  accessibilityState: { expanded: currentPicker?.[0] === key }, style: optionStyle(false), onPress: () => openPicker(key) },
                  element(Text, { style: { ...ui.typography.button, color: colors.TEXT_ON_LIGHT } }, label))))),
            status ? element(ScrollView, { style: { flex: 1 }, contentContainerStyle: { paddingVertical: 4 } }, status) : null),
          currentPicker ? element(View, { testID: `piece-editor-panel-${currentPicker[0]}`,
            style: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 } },
            element(Pressable, { ref: focusControl('return'), testID: 'piece-editor-return', accessibilityRole: 'button',
              accessibilityLabel: `${currentPicker[1]}を閉じて設定一覧に戻る`,
              onPress: () => openPicker(null), style: optionStyle(false) },
              element(Text, { style: { ...ui.typography.button, color: colors.TEXT_ON_LIGHT } }, '‹')),
            currentPicker[2],
          ) : null,
        ),
      ) : element(ScrollView, { style: { flex: 1 }, contentContainerStyle: { paddingBottom: 24, gap: 8 } },
        status, saveHint, recovery),
      element(View, { style: { paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.CARD_BORDER,
        flexDirection: 'row', alignItems: 'center', gap: 6, height: controlHeight + 8 } },
        actionItem('閉じる', close, 50),
        preview ? element(ScrollView, { horizontal: true, style: { flex: 1 },
          contentContainerStyle: { gap: 8, alignItems: 'center' } },
          save ? actionItem('保存', save) : null,
          ...nextActions.map(({ title, label, press }) => actionItem(label, element(Button, { variant: 'secondary', style: actionSize,
            title, children: label, accessibilityLabel: title, onPress: () => press(saveIdentity, saveToken) })))) : null,
      ),
    ),
  )));
}
