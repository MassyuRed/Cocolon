import React, { createContext, useContext, useMemo, useState, useEffect, useCallback, useLayoutEffect, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../AuthContext";
import { useSubscription } from "../SubscriptionContext";
import {
  SUBSCRIPTION_THEME_IDS,
  SUBSCRIPTION_THEME_PALETTES,
  SUBSCRIPTION_THEME_LABELS_JA,
  SUBSCRIPTION_THEME_LABELS_EN,
  subscriptionThemeStorageKey,
} from "./subscriptionThemes";

/**
 * Cocolon / Emlis 用テーマコンテキスト
 *
 * Theme variants:
 * - default       : Mash バーガンディ／アイボリー（"Default"）
 * - light  (白系) : White & Gold / ホワイト＆ゴールド
 * - dark   (黒系) : Black & Navy / ブラック＆ネイビー
 */

export const THEME_VARIANTS = {
  DEFAULT: "default",
  LIGHT: "light", // White & Gold
  DARK: "dark",   // Black & Navy
};

const PALETTES = {
  [THEME_VARIANTS.DEFAULT]: {
    // Mashの既存ブランド色（バーガンディ／アイボリー）。面の役割だけを追加する。
    BG_SILVER: "#F6F1E8",
    PANEL_BG: "#F9F9F9",
    FIELD_BG: "#FFFFFF",
    BORDER_GOLD: "#800020",
    GOLD_BUTTON: "#5A1020",
    GOLD_BUTTON_BORDER: "#430814",
    SWITCH_TRACK_ON: "#5A1020",
    TITLE_GOLD: "#800020",
    BRAND_GOLD: "#800020",
    TEXT_ON_LIGHT: "#111827",
    TEXT_ON_DARK: "#F2F2F2",
    TEXT_SUBTLE: "#6B625C",
    CARD_BORDER: "#D7D2C9",
    SECTION_BORDER: "#D7D2C9",
    SURFACE_TONAL: "#EFE1DD",
    ON_SURFACE_TONAL: "#64172A",
    SURFACE_HIGHLIGHT: "#F0E5CF",
    ON_SURFACE_HIGHLIGHT: "#664A23",
    ERROR: "#B3261E",
    ERROR_BG: "#F9DEDC",
    ACCENT_TEXT: "#FFFFFF",
  },

  [THEME_VARIANTS.LIGHT]: {
    // White & Gold / ホワイト＆ゴールド テーマ
    // 背景：ホワイト
    BG_SILVER: "#FFFFFF",
    PANEL_BG: "#FFFFFF",
    FIELD_BG: "#FFFFFF",

    // 各画面内容の枠：ゴールド
    BORDER_GOLD: "#D4AF37", // ゴールド

    // ボタン系：暗いゴールド
    GOLD_BUTTON: "#87630D", // 白文字の可読性を確保するゴールド
    GOLD_BUTTON_BORDER: "#8B6914",
    SWITCH_TRACK_ON: "#87630D",

    // 枠の金色は維持し、文字は白背景で読める濃い金色にする。
    TITLE_GOLD: "#8A6D1D",
    BRAND_GOLD: "#8A6D1D",

    TEXT_ON_LIGHT: "#111827",
    TEXT_ON_DARK: "#F9FAFB",
    TEXT_SUBTLE: "#606774",
    CARD_BORDER: "#E5E7EB",
    SECTION_BORDER: "#927C4D",
    SURFACE_TONAL: "#F5EACD",
    ON_SURFACE_TONAL: "#76570B",
    SURFACE_HIGHLIGHT: "#F5EACD",
    ON_SURFACE_HIGHLIGHT: "#76570B",
    ERROR: "#B3261E",
    ERROR_BG: "#F9DEDC",

    // アクセント（ボタン・チップ）上の文字色
    ACCENT_TEXT: "#FFFFFF",
  },

  [THEME_VARIANTS.DARK]: {
    // Black & Navy / ブラック＆ネイビー テーマ
    // 背景：ブラック
    BG_SILVER: "#000000",
    PANEL_BG: "#000000",
    FIELD_BG: "#000000",

    // 各画面内容の枠：ネイビー
    BORDER_GOLD: "#1E3A8A", // ネイビー

    // ボタン系：暗いネイビー
    GOLD_BUTTON: "#0B1120",
    GOLD_BUTTON_BORDER: "#1E3A8A",

    // オンのトラックは黒背景と白いつまみの両方から識別できるブルー。
    SWITCH_TRACK_ON: "#7084AE",

    // 枠とボタンのネイビーは維持し、文字の明度を上げる。
    TITLE_GOLD: "#829AD6",
    BRAND_GOLD: "#829AD6",

    TEXT_ON_LIGHT: "#F9FAFB",
    TEXT_ON_DARK: "#111827",
    TEXT_SUBTLE: "#9CA3AF",
    CARD_BORDER: "#1F2937",
    SECTION_BORDER: "#7084AE",
    SURFACE_TONAL: "#15233F",
    ON_SURFACE_TONAL: "#B3C6F4",
    SURFACE_HIGHLIGHT: "#263752",
    ON_SURFACE_HIGHLIGHT: "#D8E2F8",
    ERROR: "#F2B8B5",
    ERROR_BG: "#601410",

    // アクセント（ボタン・チップ）上の文字色（＝白）
    ACCENT_TEXT: "#FFFFFF",
  },
};

const THEME_STORAGE_KEY = "cocolon.themeName";
const isBaseTheme = (name) => typeof name === "string" && Object.prototype.hasOwnProperty.call(PALETTES, name);
const isSubscriptionTheme = (name) => SUBSCRIPTION_THEME_IDS.includes(name);

export const THEME_PALETTES = { ...PALETTES, ...SUBSCRIPTION_THEME_PALETTES };

const ThemeContext = createContext({
  themeName: THEME_VARIANTS.DEFAULT,
  setThemeName: (_name) => {},
  canSelectTheme: isBaseTheme,
  colors: PALETTES[THEME_VARIANTS.DEFAULT],
});

export function ThemeProvider({ children }) {
  const { user, authLoading, authOwnerGeneration } = useAuth();
  const subscription = useSubscription();
  const ownerId = user?.id ?? null;
  const hasSubscriptionThemes = !authLoading && !!ownerId && subscription.ownerId === ownerId && subscription.isPaid;
  const [baseThemeName, setBaseThemeName] = useState(null);
  const [ownerTheme, setOwnerTheme] = useState(null);

  const scope = useMemo(() => ({ ownerId, hasSubscriptionThemes }), [ownerId, authOwnerGeneration, hasSubscriptionThemes]);
  const activeScope = useRef(null);
  useLayoutEffect(() => {
    activeScope.current = scope;
    return () => { activeScope.current = null; };
  }, [scope]);

  useEffect(() => {
    let cancelled = false;

    AsyncStorage.getItem(THEME_STORAGE_KEY).then((saved) => {
      if (!cancelled && isBaseTheme(saved)) {
        setBaseThemeName((current) => current ?? saved);
      }
    }).catch((error) => console.warn("ThemeProvider: load theme failed", error));

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ownerId) return;
    let cancelled = false;

    AsyncStorage.getItem(subscriptionThemeStorageKey(ownerId)).then((saved) => {
      if (!cancelled) {
        setOwnerTheme((current) => current?.ownerId === ownerId
          ? current
          : { ownerId, themeName: isSubscriptionTheme(saved) ? saved : null });
      }
    }).catch((error) => console.warn("ThemeProvider: load subscription theme failed", error));

    return () => {
      cancelled = true;
    };
  }, [ownerId, authOwnerGeneration]);

  const subscriptionTheme = hasSubscriptionThemes && ownerTheme?.ownerId === ownerId ? ownerTheme.themeName : null;
  const themeName = subscriptionTheme ?? baseThemeName ?? THEME_VARIANTS.DEFAULT;
  const canSelectTheme = useCallback((name) => (
    isBaseTheme(name) || (hasSubscriptionThemes && isSubscriptionTheme(name))
  ), [hasSubscriptionThemes]);

  const setThemeName = useCallback((next) => {
    if (activeScope.current !== scope) return;
    const name = typeof next === "function" ? next(themeName) : next;
    if (!canSelectTheme(name)) return;

    if (isSubscriptionTheme(name)) {
      setOwnerTheme({ ownerId, themeName: name });
      AsyncStorage.setItem(subscriptionThemeStorageKey(ownerId), name).catch(() => {});
      return;
    }

    setBaseThemeName(name);
    AsyncStorage.setItem(THEME_STORAGE_KEY, name).catch(() => {});
    if (hasSubscriptionThemes) {
      setOwnerTheme({ ownerId, themeName: null });
      AsyncStorage.removeItem(subscriptionThemeStorageKey(ownerId)).catch(() => {});
    }
  }, [scope, themeName, canSelectTheme, ownerId, hasSubscriptionThemes]);

  const value = useMemo(() => ({
    themeName,
    setThemeName,
    canSelectTheme,
    colors: THEME_PALETTES[themeName],
  }), [themeName, setThemeName, canSelectTheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

// UI 表示用ラベル（日本語）
export const THEME_LABELS_JA = {
  [THEME_VARIANTS.DEFAULT]: "デフォルト",
  [THEME_VARIANTS.LIGHT]: "ホワイト＆ゴールド",
  [THEME_VARIANTS.DARK]: "ブラック＆ネイビー",
  ...SUBSCRIPTION_THEME_LABELS_JA,
};

// UI 表示用ラベル（英語 / 将来の英語版UI向け）
export const THEME_LABELS_EN = {
  [THEME_VARIANTS.DEFAULT]: "Default",
  [THEME_VARIANTS.LIGHT]: "White & Gold",
  [THEME_VARIANTS.DARK]: "Black & Navy",
  ...SUBSCRIPTION_THEME_LABELS_EN,
};
