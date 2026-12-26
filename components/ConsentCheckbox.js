import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../theme/ThemeContext";
import { makeUiTokens } from "../ui/uiTokens";

export default function ConsentCheckbox({ label, checked, onChange, disabled = false }) {
  const { colors, themeName } = useTheme();
  const { typography } = makeUiTokens(colors, themeName);
  return (
    <Pressable accessibilityRole="checkbox" accessibilityLabel={label}
      accessibilityState={{ checked, disabled }} disabled={disabled}
      onPress={() => onChange(!checked)} style={styles.row}>
      <View style={[styles.box, { borderColor: colors.TITLE_GOLD,
        backgroundColor: checked ? colors.TITLE_GOLD : colors.FIELD_BG }]}>
        {checked && <View style={[styles.tick, { borderColor: colors.FIELD_BG }]} />}
      </View>
      <Text style={[typography.description, styles.label, { color: colors.TEXT_ON_LIGHT }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", minHeight: 48, gap: 12, paddingVertical: 6 },
  box: { height: 23, width: 23, borderRadius: 5, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  tick: { width: 7, height: 13, borderRightWidth: 2, borderBottomWidth: 2, marginBottom: 3, transform: [{ rotate: "45deg" }] },
  label: { flex: 1 },
});
