// Theme IDs and colors are persisted as recipes. Preserve existing definitions.
export const PIECE_VISUAL_CATALOG_V1 = 'piece.visual_catalog.v1';

function palette(canvas, surface, text, secondary, accent, border, vector_end) {
  return { canvas, surface, text, secondary, accent, border, branding: accent, vector_end };
}

export const PIECE_THEME_COLORS = Object.freeze({
  soft_paper: { canvas: '#F6F1E8', surface: '#FFFDF8', text: '#111827', secondary: '#4B5563',
    accent: '#800020', border: '#D7D2C9', branding: '#800020', vector_end: '#FFFFFF' },
  quiet_night: { canvas: '#0B1120', surface: '#111827', text: '#F9FAFB', secondary: '#CBD5E1',
    accent: '#D4AF37', border: '#334155', branding: '#D4AF37', vector_end: '#1E293B' },
  rose_paper: palette('#F5E5E7', '#FFF6F6', '#352629', '#625054', '#8D364D', '#D6B9BF', '#FDF1F1'),
  rose_berry: palette('#F5E5E7', '#FFF6F6', '#702942', '#74485A', '#832747', '#D6B9BF', '#FDF1F1'),
  sand_umber: palette('#EFE4CE', '#FFF8EA', '#4D3223', '#6A5548', '#774729', '#CDBA9A', '#FAF0D8'),
  sand_olive: palette('#EFE4CE', '#FFF8EA', '#384322', '#515B40', '#526027', '#CDBA9A', '#FAF0D8'),
  mist_slate: palette('#DDE8EE', '#F4FAFD', '#263949', '#4C606F', '#315D77', '#AFCCD9', '#EBF5F9'),
  mist_teal: palette('#DDE8EE', '#F4FAFD', '#174C48', '#43645F', '#25685C', '#AFCCD9', '#EBF5F9'),
  lavender_ink: palette('#E8E3F4', '#FAF6FF', '#31294B', '#5F5272', '#624683', '#CDC0DF', '#F4ECFF'),
  lavender_plum: palette('#E8E3F4', '#FAF6FF', '#632D58', '#70536D', '#7A3B6B', '#CDC0DF', '#F4ECFF'),
  forest_mint: palette('#102821', '#19372D', '#E3F7ED', '#B9D9C9', '#9ADBB8', '#3A6252', '#24463C'),
  ocean_ice: palette('#102336', '#182F47', '#E3F3FC', '#B9D4E6', '#9CD7F5', '#3A5973', '#23435E'),
  sage_paper: palette('#E5EEE0', '#E5EEE0', '#273727', '#4A5D48', '#4C674B', '#B4C6AC', '#E5EEE0'),
  peach_paper: palette('#F8E4D8', '#F8E4D8', '#462D27', '#654941', '#884834', '#D7B4A3', '#F8E4D8'),
  slate_paper: palette('#E3E7EF', '#E3E7EF', '#293447', '#4B586C', '#4C5F7A', '#B8C2D2', '#E3E7EF'),
  deep_teal: palette('#105A5B', '#206968', '#F8FFFC', '#D5EEE8', '#BFE9DB', '#45908B', '#287776'),
  warm_coral: palette('#F3A895', '#F7C0AE', '#421F19', '#61332B', '#843D35', '#B96A5B', '#FBD4C5'),
});
Object.values(PIECE_THEME_COLORS).forEach(Object.freeze);

export const PIECE_THEME_LABELS = Object.freeze({
  soft_paper: 'ソフトペーパー',
  quiet_night: '静かな夜',
  rose_paper: 'ローズ × 墨',
  rose_berry: 'ローズ × ベリー',
  sand_umber: 'サンド × 琥珀',
  sand_olive: 'サンド × オリーブ',
  mist_slate: 'ミスト × 藍',
  mist_teal: 'ミスト × 青緑',
  lavender_ink: 'ラベンダー × 墨紫',
  lavender_plum: 'ラベンダー × プラム',
  forest_mint: '深緑 × ミント',
  ocean_ice: '深海 × アイスブルー',
  sage_paper: 'セージペーパー',
  peach_paper: 'ピーチペーパー',
  slate_paper: 'スレートペーパー',
  deep_teal: '深い青緑',
  warm_coral: 'コーラル',
});

export const PIECE_LEGACY_THEME_IDS = Object.freeze(['soft_paper', 'quiet_night']);
const extraThemeIds = ['sage_paper', 'peach_paper', 'slate_paper'];
const plusNewThemeIds = ['deep_teal', 'warm_coral'];
const alternateInkThemeIds = ['rose_berry', 'sand_olive', 'mist_teal', 'lavender_plum'];
export const PIECE_THEME_IDS = Object.freeze(Object.keys(PIECE_THEME_COLORS)
  .filter(id => !extraThemeIds.includes(id) && !plusNewThemeIds.includes(id)));
export const PIECE_STYLE_THEME_IDS = Object.freeze([...PIECE_THEME_IDS, ...extraThemeIds]);
export const PIECE_PLUS_THEME_IDS = Object.freeze([
  ...PIECE_STYLE_THEME_IDS.filter(id => !alternateInkThemeIds.includes(id)),
  ...plusNewThemeIds,
]);
export const PIECE_FONT_STYLE_IDS = Object.freeze(['system_readable', 'serif_readable']);
export const PIECE_TEXT_COLOR_IDS = Object.freeze(['neutral_ink']);
export const PIECE_CUSTOM_COLOR_FIELDS = Object.freeze(['text_color', 'background_color']);
export const PIECE_TEXT_ALIGNMENTS = Object.freeze(['left', 'center']);
export const PIECE_PLUS_TEXT_ALIGNMENTS = Object.freeze([...PIECE_TEXT_ALIGNMENTS, 'right']);
export const PIECE_TEXT_SIZES = Object.freeze(['small', 'standard', 'large']);
export const PIECE_PLUS_TEXT_SIZES = Object.freeze(['small_expanded', 'standard', 'large_expanded']);
const spacing = Object.freeze(['compact', 'default', 'relaxed']);
export const PIECE_LAYOUT_EDIT_IDS = Object.freeze({
  line_spacing: spacing,
  paragraph_spacing: spacing,
  content_margin: Object.freeze(['narrow', 'default', 'wide']),
  text_position: Object.freeze(['top', 'center', 'bottom']),
});
export const PIECE_LAYOUT_EDIT_DEFAULTS = Object.freeze({
  line_spacing: 'default', paragraph_spacing: 'default', content_margin: 'default', text_position: 'center',
});
export const PIECE_BACKGROUND_STYLES = Object.freeze(['solid', 'gradient']);
export const PIECE_APPEARANCE_BACKGROUND_STYLES = Object.freeze([...PIECE_BACKGROUND_STYLES,
  'color_bands', 'color_wash', 'dot_pattern', 'stripe_pattern']);
export const PIECE_PLUS_BACKGROUND_STYLES = Object.freeze(['solid', 'dot_pattern', 'stripe_pattern', 'floral_pattern']);
export const PIECE_FRAME_STYLES = Object.freeze(['none', 'line', 'double_line']);
export const PIECE_ACCENT_STYLES = Object.freeze(['none', 'top_rule', 'corner_marks']);
export const PIECE_THEME_APPEARANCE_DEFAULTS = Object.freeze({ background_style: 'solid',
  frame_style: 'none', accent_style: 'none' });
export const PIECE_SERIF_FONT = 'HiraMinProN-W3';

const darkThemes = ['quiet_night', 'forest_mint', 'ocean_ice', 'deep_teal'];

export function pieceNeutralInk(themeId) {
  return darkThemes.includes(themeId) ? '#F1F5F9' : '#334155';
}

export function pieceDefaultTextAlignment(formatType) {
  return formatType === 'quote' ? 'center' : 'left';
}

const gradientEnds = { sage_paper: '#F5F8F0', peach_paper: '#FFF2EC', slate_paper: '#F3F5FA' };

export function normalizePieceHexColor(value) {
  if (typeof value !== 'string' || !/^#?[0-9a-f]{6}$/i.test(value)) return null;
  return `#${value.replace(/^#/, '').toUpperCase()}`;
}

function colorChannels(hex) {
  return [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16));
}

function mixColor(start, end, percent) {
  const channels = colorChannels(end);
  const mixed = colorChannels(start).map((channel, i) =>
    Math.round((channel * (100 - percent) + channels[i] * percent) / 100).toString(16).padStart(2, '0'));
  return '#' + mixed.join('').toUpperCase();
}

function customBackdrop(backgroundColor) {
  const [red, green, blue] = colorChannels(backgroundColor);
  const dark = 299 * red + 587 * green + 114 * blue < 150000;
  const tone = dark ? '#000000' : '#FFFFFF';
  let middle = mixColor(backgroundColor, tone, 8);
  let end = mixColor(backgroundColor, tone, 18);
  // Near black or white, rounding toward the nearest endpoint can collapse
  // two stops. The native backdrop needs distinct stops for every style.
  if (middle === backgroundColor || end === middle) {
    const opposite = dark ? '#FFFFFF' : '#000000';
    middle = mixColor(backgroundColor, opposite, 8);
    end = mixColor(backgroundColor, opposite, 18);
  }
  return { ink: dark ? '#F1F5F9' : '#334155', middle, end };
}

export function resolvePieceThemeColors(theme, fontStyle) {
  const backgroundColor = theme.background_color;
  const colors = { ...PIECE_THEME_COLORS[theme.theme_id] };
  if (backgroundColor) {
    const { ink, end } = customBackdrop(backgroundColor);
    Object.assign(colors, palette(backgroundColor, backgroundColor, ink, ink, ink,
      mixColor(backgroundColor, ink, 26), end));
  } else if (fontStyle?.text_color_id === 'neutral_ink') {
    colors.text = pieceNeutralInk(theme.theme_id);
  }
  if (fontStyle?.text_color) colors.text = fontStyle.text_color;
  return colors;
}

export function pieceBackgroundGradient(themeId, backgroundColor) {
  if (backgroundColor) {
    return { start: backgroundColor, end: customBackdrop(backgroundColor).end };
  }
  const theme = PIECE_THEME_COLORS[themeId];
  return { start: theme.surface, end: gradientEnds[themeId] ?? theme.vector_end };
}

export function isPieceExpandedAppearance(theme) {
  return theme.frame_style !== undefined || theme.accent_style !== undefined ||
    (theme.background_style !== undefined && !PIECE_BACKGROUND_STYLES.includes(theme.background_style));
}

export function pieceThemeVisualSelection(theme, capabilities) {
  return Object.fromEntries(Object.entries(PIECE_THEME_APPEARANCE_DEFAULTS)
    .filter(([key]) => capabilities?.[`${key}s`]?.length)
    .map(([key, fallback]) => [key, theme[key] ?? fallback]));
}

export function pieceCustomColorSelection(recipe, capabilities) {
  return capabilities?.custom_colors === true ? {
    text_color: recipe.font_style.text_color ?? null,
    background_color: recipe.theme.background_color ?? null,
  } : {};
}

export function pieceLayoutEditSelection(fontStyle, capabilities) {
  return Object.fromEntries(Object.entries(PIECE_LAYOUT_EDIT_DEFAULTS)
    .filter(([key]) => capabilities?.[`${key}_ids`]?.length)
    .map(([key, fallback]) => [key, fontStyle[key] ?? fallback]));
}

export function pieceRecipeWithSelection(old, selection) {
  const recipe = { ...old, aspect_ratio: selection.aspect_ratio,
    theme: { ...old.theme, theme_id: selection.theme_id }, font_style: { ...old.font_style },
    branding: { ...old.branding, branding_mode: selection.branding_mode } };
  for (const [field, fallback] of Object.entries({ ...PIECE_THEME_APPEARANCE_DEFAULTS, background_color: null })) {
    if (selection[field] === undefined) continue;
    delete recipe.theme[field];
    if (selection[field] != null && selection[field] !== fallback) recipe.theme[field] = selection[field];
  }
  if (selection.font_style_id !== undefined) recipe.font_style.font_style_id = selection.font_style_id ?? 'system_readable';
  for (const [field, fallback] of Object.entries({ text_color_id: null, text_color: null,
    text_alignment: pieceDefaultTextAlignment(old.format_type), text_size: 'standard', ...PIECE_LAYOUT_EDIT_DEFAULTS })) {
    if (selection[field] === undefined) continue;
    delete recipe.font_style[field];
    if (selection[field] != null && selection[field] !== fallback) recipe.font_style[field] = selection[field];
  }
  return recipe;
}

const multicolor = {
  color_bands: { light: ['#F8E7DB', '#E6F1EC', '#EEE8F7'], dark: ['#242A39', '#253836', '#35273E'] },
  color_wash: { light: ['#FFECE1', '#F1F3DB', '#DFF1F7'], dark: ['#34263E', '#1F3745', '#253B31'] },
};

export function pieceAppearanceBackdrop(theme) {
  const { theme_id: themeId, background_style: backgroundStyle = 'solid',
    frame_style: frameStyle = 'none', accent_style: accentStyle = 'none', background_color: backgroundColor } = theme;
  const themeColors = resolvePieceThemeColors(theme);
  let colors = [themeColors.surface];
  if (backgroundStyle === 'gradient') {
    const { start, end } = pieceBackgroundGradient(themeId, backgroundColor);
    colors = [start, end];
  } else if (multicolor[backgroundStyle]) {
    if (backgroundColor) {
      colors = [backgroundColor, customBackdrop(backgroundColor).middle, themeColors.vector_end];
    } else {
      colors = [...multicolor[backgroundStyle][darkThemes.includes(themeId) ? 'dark' : 'light']];
    }
  } else if (backgroundStyle === 'dot_pattern' || backgroundStyle === 'stripe_pattern') {
    colors = [themeColors.surface, mixColor(themeColors.surface, themeColors.text, 10)];
  } else if (backgroundStyle === 'floral_pattern') {
    colors = [themeColors.surface, mixColor(themeColors.surface, themeColors.accent, 22)];
  }
  return { background_style: backgroundStyle, colors, ink: themeColors.accent,
    frame_style: frameStyle, accent_style: accentStyle };
}
