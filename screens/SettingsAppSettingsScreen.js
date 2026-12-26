import React, { useCallback, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";

import { useAuth } from "../AuthContext";
import CocolonPressable from "../components/CocolonPressable";
import CocolonSwitch from "../components/CocolonSwitch";
import { applyTypographyTokens } from "../ui/applyTypographyTokens";
import { apiGet, apiPatch } from "../lib/apiClient";
import { useOwnerRequestScope } from "../hooks/useOwnerRequestScope";
import {
  THEME_LABELS_JA,
  THEME_PALETTES,
  THEME_VARIANTS,
  useTheme,
} from "../theme/ThemeContext";
import {
  AnalysisMenuScroll,
  AnalysisSubHeader,
  useAnalysisMenuStyles,
} from "./AnalysisMenuCommon";

const PUSH_PREFERENCES = "/account/push-preferences";
const NOTIFICATION_TYPES = [
  { field: "emotion", label: "感情通知" },
  { field: "follow_request", label: "フォロー申請" },
  { field: "watashi_map", label: "わたしマップの更新" },
  { field: "theme", label: "わたしを知る問い", hint: "次のテーマの問いを受け取れるときに通知します。" },
];

function validPreferences(data, owner) {
  return data?.user_id === owner && typeof data.all === "boolean"
    && typeof data.emotion === "boolean" && typeof data.follow_request === "boolean"
    && (data.watashi_map === null || typeof data.watashi_map === "boolean")
    && (data.theme === null || typeof data.theme === "boolean");
}

function createLocalStyles(colors, ui) {
  return StyleSheet.create(applyTypographyTokens({
    sectionRow: {
      minHeight: 64,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: colors.FIELD_BG,
      borderWidth: 1,
      borderColor: colors.CARD_BORDER,
    },
    firstRow: { borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    lastRow: { borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
    sectionIcon: {
      width: 32,
      height: 32,
      flexShrink: 0,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.SURFACE_TONAL,
    },
    sectionContent: { flex: 1, minWidth: 0, gap: 2 },
    sectionLabel: { color: colors.TEXT_ON_LIGHT, flexShrink: 1 },
    sectionMeta: { color: colors.TEXT_SUBTLE, flexShrink: 1 },
    groupWrap: {
      marginTop: 3,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: colors.PANEL_BG,
    },
    optionRow: {
      marginLeft: 0,
      minHeight: 48,
      borderRadius: 10,
      backgroundColor: colors.PANEL_BG,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    themeChoice: { borderRadius: 20, backgroundColor: colors.BG_SILVER },
    optionRowSelected: {
      backgroundColor: colors.SURFACE_TONAL,
    },
    optionRowDisabled: {
      opacity: 0.6,
    },
    optionRowInner: {
      flexDirection: "row",
      alignItems: 'center',
      justifyContent: "space-between",
      minWidth: 0,
      flexWrap: 'wrap',
      columnGap: 12,
      rowGap: 8,
    },
    optionLabel: {
      paddingRight: 0,
      color: colors.TEXT_ON_LIGHT,
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 120,
      minWidth: 0,
    },
    optionMetaWrap: {
      flexDirection: "row",
      alignItems: "center",
      minWidth: 0,
      maxWidth: '100%',
      flexShrink: 1,
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      columnGap: 8,
      rowGap: 4,
    },
    optionMetaText: {
      color: colors.TEXT_SUBTLE,
      marginRight: 0,
      flexShrink: 1,
    },
    helperText: {
      marginTop: 8,
      marginHorizontal: 12,
      marginBottom: 4,
      color: colors.TEXT_SUBTLE,
    },
  }, ui, {"sectionLabel":"button","sectionMeta":"description","optionLabel":"button","optionMetaText":"meta","helperText":"description"}));
}

function SettingSectionRow({ icon, label, summary, expanded, onPress, position }) {
  const { colors, ui } = useAnalysisMenuStyles();
  const localStyles = useMemo(() => createLocalStyles(colors, ui), [colors, ui]);

  return (
    <CocolonPressable
      style={[localStyles.sectionRow, position === "first" && localStyles.firstRow, position === "last" && localStyles.lastRow]}
      onPress={onPress}
      accessibilityState={{ expanded }}
      accessibilityLabel={`${label}を${expanded ? "閉じる" : "開く"}`}
      accessibilityValue={{ text: summary }}
    >
      <View style={localStyles.sectionIcon} accessible={false} importantForAccessibility="no-hide-descendants">
        <Ionicons name={icon} size={18} color={colors.ON_SURFACE_TONAL} />
      </View>
      <View style={localStyles.sectionContent}>
        <Text style={localStyles.sectionLabel}>{label}</Text>
        <Text style={localStyles.sectionMeta}>{summary}</Text>
      </View>
      <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={16} color={colors.TEXT_SUBTLE} />
    </CocolonPressable>
  );
}

function SettingChoiceRow({
  themeKey,
  label,
  selected,
  onPress,
  rightText,
}) {
  const { colors, ui } = useAnalysisMenuStyles();
  const localStyles = useMemo(() => createLocalStyles(colors, ui), [colors, ui]);

  return (
    <CocolonPressable
      style={[localStyles.optionRow, localStyles.themeChoice, selected && localStyles.optionRowSelected]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label}${selected ? " 現在選択中" : ""}`}
    >
      <View style={localStyles.optionRowInner}>
        <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ width: 24, height: 24, flexShrink: 0, borderRadius: 12, borderWidth: 1, borderColor: THEME_PALETTES[themeKey].TITLE_GOLD, backgroundColor: THEME_PALETTES[themeKey].BG_SILVER, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: THEME_PALETTES[themeKey].GOLD_BUTTON }} />
        </View>
        <Text style={[localStyles.optionLabel, selected && { color: colors.ON_SURFACE_TONAL }]}>{label}</Text>
        <View style={localStyles.optionMetaWrap}>
          {rightText ? <Text style={[localStyles.optionMetaText, selected && { color: colors.ON_SURFACE_TONAL }]}>{rightText}</Text> : null}
          <Ionicons
            name={selected ? "checkmark-circle" : "ellipse-outline"}
            size={20}
            color={selected ? colors.ON_SURFACE_TONAL : colors.TEXT_SUBTLE}
          />
        </View>
      </View>
    </CocolonPressable>
  );
}

function SettingSwitchRow({
  label,
  value,
  onValueChange,
  hint,
  disabled = false,
}) {
  const { colors, ui } = useAnalysisMenuStyles();
  const localStyles = useMemo(() => createLocalStyles(colors, ui), [colors, ui]);

  const handleToggle = () => {
    if (disabled) return;
    onValueChange(!value);
  };

  return (
    <CocolonPressable
      style={[
        localStyles.optionRow,
        disabled && localStyles.optionRowDisabled,
      ]}
      onPress={handleToggle}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      accessibilityLabel={label}
      accessibilityHint={hint}
    >
      <View style={localStyles.optionRowInner}>
        <View style={localStyles.sectionContent}>
          <Text style={localStyles.sectionLabel}>{label}</Text>
          {hint ? <Text style={localStyles.sectionMeta}>{hint}</Text> : null}
        </View>
        <CocolonSwitch
          containerStyle={{ flexShrink: 0 }}
          accessible={false}
          iosRightInset={0}
          value={value}
          onValueChange={onValueChange}
          disabled={disabled}
        />
      </View>
    </CocolonPressable>
  );
}

export default function SettingsAppSettingsScreen({ navigation, embedded = false }) {
  const { colors, themeName, setThemeName } = useTheme();
  const { user, authLoading, authOwnerGeneration } = useAuth();
  const { scope, isCurrent } = useOwnerRequestScope(user?.id, authOwnerGeneration);
  const { ui } = useAnalysisMenuStyles();
  const localStyles = useMemo(() => createLocalStyles(colors, ui), [colors, ui]);
  const [expandedSection, setExpandedSection] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [retry, setRetry] = useState(0);
  const current = useRef(null);
  const preferences = snapshot?.scope === scope ? snapshot.preferences : null;
  const error = snapshot?.scope === scope ? snapshot.error : null;
  const saving = snapshot?.scope === scope && snapshot.saving === true;

  const themeOptions = [
    { key: THEME_VARIANTS.DEFAULT },
    { key: THEME_VARIANTS.LIGHT },
    { key: THEME_VARIANTS.DARK },
  ];

  // Re-read the same theme preference as the question screen on each focus.
  useFocusEffect(useCallback(() => {
    setSnapshot(null);
    if (authLoading || !isCurrent(scope)) return;
    const controller = new AbortController();
    const abort = () => controller.abort();
    scope.options.signal.addEventListener("abort", abort);
    const request = { scope, options: { ...scope.options, signal: controller.signal }, writing: false };
    current.current = request;
    apiGet(PUSH_PREFERENCES, request.options).then((data) => {
      if (controller.signal.aborted || !isCurrent(scope)) return;
      if (!validPreferences(data, scope.owner)) throw new Error("Invalid notification preferences");
      setSnapshot({ scope, preferences: data });
    }).catch(() => {
      if (!controller.signal.aborted && isCurrent(scope)) {
        setSnapshot({ scope, error: "通知設定を読み込めませんでした。" });
      }
    });
    return () => {
      scope.options.signal.removeEventListener("abort", abort);
      controller.abort();
      current.current = null;
    };
  }, [scope, isCurrent, authLoading, retry]));

  const updatePreference = async (field, next) => {
    const request = current.current;
    if (!isCurrent(scope) || request?.scope !== scope || request.writing || authLoading
        || typeof preferences?.[field] !== "boolean" || typeof next !== "boolean"
        || preferences[field] === next || (field !== "all" && !preferences.all)) return;
    request.writing = true;
    setSnapshot({ scope, preferences, saving: true });
    try {
      const data = await apiPatch(PUSH_PREFERENCES, { [field]: next }, request.options);
      if (current.current !== request || !isCurrent(scope)) return;
      if (!validPreferences(data, scope.owner) || data[field] !== next) {
        throw new Error("Unconfirmed notification preference");
      }
      setSnapshot({ scope, preferences: data });
    } catch {
      if (current.current === request && isCurrent(scope)) {
        setSnapshot({ scope, error: "通知設定の保存結果を確認できませんでした。" });
      }
    } finally {
      request.writing = false;
    }
  };

  const toggleSection = (key) => {
    setExpandedSection((value) => value === key ? null : key);
    setDetailsOpen(false);
  };

  const Container = embedded ? View : AnalysisMenuScroll;
  return (
    <Container>
      {!embedded ? <AnalysisSubHeader title="アプリ設定" onBack={() => navigation.goBack()} /> : null}

      <SettingSectionRow
        icon="color-palette-outline"
        label="カラーテーマ"
        summary={THEME_LABELS_JA[themeName] ?? themeName}
        expanded={expandedSection === "theme"}
        onPress={() => toggleSection("theme")}
        position="first"
      />

      {expandedSection === "theme" ? (
        <View style={localStyles.groupWrap}>
          {themeOptions.map((option, index) => (
            <View key={option.key} style={index > 0 ? { marginTop: 6 } : null}>
              <SettingChoiceRow
                themeKey={option.key}
                label={THEME_LABELS_JA[option.key] ?? option.key}
                selected={themeName === option.key}
                rightText={themeName === option.key ? "選択中" : undefined}
                onPress={() => setThemeName(option.key)}
              />
            </View>
          ))}
        </View>
      ) : null}

      <View style={{ marginTop: 3 }}>
        <SettingSectionRow
          icon="notifications-outline"
          label="通知設定"
          summary={error ? "通知設定を確認できません" : !preferences ? "読み込み中…" :
            saving ? "保存中…" : preferences.all ? "通知オン" : "通知オフ"}
          expanded={expandedSection === "notifications"}
          onPress={() => toggleSection("notifications")}
          position="last"
        />
      </View>

      {expandedSection === "notifications" ? (
        <View style={localStyles.groupWrap}>
          {error ? (
            <>
              <Text style={[localStyles.helperText, { color: colors.ERROR }]} accessibilityRole="alert">{error}</Text>
              <CocolonPressable style={localStyles.optionRow} accessibilityLabel="通知設定を読み直す" onPress={() => setRetry(value => value + 1)}>
                <Text style={localStyles.sectionLabel}>通知設定を読み直す</Text>
              </CocolonPressable>
            </>
          ) : !preferences ? (
            <Text style={localStyles.helperText} accessibilityLiveRegion="polite">通知設定を読み込んでいます…</Text>
          ) : (
            <>
              <SettingSwitchRow
                label="全ての通知"
                hint="オフにしても、アプリ内で確認できます。"
                value={preferences.all}
                onValueChange={next => updatePreference("all", next)}
                disabled={authLoading || saving}
              />
              <CocolonPressable
                style={localStyles.optionRow}
                accessibilityLabel="通知の詳細設定"
                accessibilityState={{ expanded: detailsOpen }}
                onPress={() => setDetailsOpen(value => !value)}
              >
                <View style={localStyles.optionRowInner}>
                  <Text style={localStyles.optionLabel}>通知の詳細設定</Text>
                  <Ionicons name={detailsOpen ? "chevron-up" : "chevron-down"} size={16} color={colors.TEXT_SUBTLE} />
                </View>
              </CocolonPressable>
              {detailsOpen && (
                <>
                  {!preferences.all ? (
                    <Text style={localStyles.helperText}>オンに戻すと、選んでいた通知が届きます。</Text>
                  ) : null}
                  {NOTIFICATION_TYPES.map(({ field, label, hint }) => preferences[field] === null ? null : (
                    <SettingSwitchRow
                      key={field}
                      label={label}
                      hint={hint}
                      value={preferences[field]}
                      onValueChange={next => updatePreference(field, next)}
                      disabled={authLoading || saving || !preferences.all}
                    />
                  ))}
                </>
              )}
            </>
          )}
        </View>
      ) : null}
    </Container>
  );
}
