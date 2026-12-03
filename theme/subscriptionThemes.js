function tintedPalette({ background, panel, field, accent, accentBorder, ink, muted, border,
  tonal, tonalInk, highlight, highlightInk }) {
  return Object.freeze({
    BG_SILVER: background,
    PANEL_BG: panel,
    FIELD_BG: field,
    BORDER_GOLD: accentBorder,
    GOLD_BUTTON: accent,
    GOLD_BUTTON_BORDER: accentBorder,
    SWITCH_TRACK_ON: accent,
    TITLE_GOLD: tonalInk,
    BRAND_GOLD: tonalInk,
    TEXT_ON_LIGHT: ink,
    TEXT_ON_DARK: "#F9FAFB",
    TEXT_SUBTLE: muted,
    CARD_BORDER: border,
    SECTION_BORDER: border,
    SURFACE_TONAL: tonal,
    ON_SURFACE_TONAL: tonalInk,
    SURFACE_HIGHLIGHT: highlight,
    ON_SURFACE_HIGHLIGHT: highlightInk,
    ERROR: "#A42822",
    ERROR_BG: "#F9DEDC",
    ACCENT_TEXT: "#FFFFFF",
  });
}

const themes = {
  light: {
    ja: "トープ＆ゴールド", en: "Taupe & Gold",
    background: "#DBCDC3", panel: "#FAF4EC", field: "#F6EBDB",
    accent: "#79570D", accentBorder: "#694B0B", ink: "#2C241D", muted: "#594C41",
    border: "#C1AE9B", tonal: "#D6C297", tonalInk: "#684A0B",
    highlight: "#F0DEC1", highlightInk: "#654614",
  },
  blue_mist: {
    ja: "ミストブルー＆インディゴ", en: "Mist Blue & Indigo",
    background: "#EDF4FC", panel: "#F9FCFF", field: "#F5FAFF",
    accent: "#345581", accentBorder: "#29476E", ink: "#18263C", muted: "#4E6079",
    border: "#C8D8EB", tonal: "#DBE9F9", tonalInk: "#2B456E",
    highlight: "#E4E8F8", highlightInk: "#3B4672",
  },
  orange_sand: {
    ja: "アプリコット＆テラコッタ", en: "Apricot & Terracotta",
    background: "#FAF0E7", panel: "#FFFBF7", field: "#FFF8F2",
    accent: "#8F452F", accentBorder: "#743522", ink: "#34231D", muted: "#705243",
    border: "#E7CBBA", tonal: "#F4DFD1", tonalInk: "#733A29",
    highlight: "#F9E3BE", highlightInk: "#624117",
  },
  green_fern: {
    ja: "セージ＆フォレスト", en: "Sage & Forest",
    background: "#EDF4ED", panel: "#FAFCF8", field: "#F5FAF4",
    accent: "#345E47", accentBorder: "#284D38", ink: "#1B2C23", muted: "#4C6255",
    border: "#CBDBCC", tonal: "#DCEADE", tonalInk: "#2B503B",
    highlight: "#E7EBCF", highlightInk: "#4B551F",
  },
  purple_lilac: {
    ja: "ライラック＆プラム", en: "Lilac & Plum",
    background: "#F7F1F8", panel: "#FFFAFF", field: "#FCF7FC",
    accent: "#694775", accentBorder: "#573563", ink: "#281E2F", muted: "#665570",
    border: "#E5D7E7", tonal: "#EADDF0", tonalInk: "#50345C",
    highlight: "#F7E2AF", highlightInk: "#614817",
  },
  pink_rose: {
    ja: "ブラッシュピンク＆ローズ", en: "Blush Pink & Rose",
    background: "#FAEFF3", panel: "#FFFAFC", field: "#FFF6FA",
    accent: "#823E5C", accentBorder: "#6D304C", ink: "#34232D", muted: "#705165",
    border: "#E7CDDA", tonal: "#F1DDE7", tonalInk: "#6E344E",
    highlight: "#F7E1D8", highlightInk: "#713F3B",
  },
};

const entries = Object.entries(themes);
export const SUBSCRIPTION_THEME_IDS = Object.freeze(Object.keys(themes));
export const SUBSCRIPTION_THEME_PALETTES = Object.freeze(
  Object.fromEntries(entries.map(([id, theme]) => [id, tintedPalette(theme)])),
);
export const SUBSCRIPTION_THEME_LABELS_JA = Object.freeze(
  Object.fromEntries(entries.map(([id, theme]) => [id, theme.ja])),
);
export const SUBSCRIPTION_THEME_LABELS_EN = Object.freeze(
  Object.fromEntries(entries.map(([id, theme]) => [id, theme.en])),
);

export function subscriptionThemeStorageKey(ownerId) {
  return `cocolon.themeName.subscription.${encodeURIComponent(ownerId)}`;
}
