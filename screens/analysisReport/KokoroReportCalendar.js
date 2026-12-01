import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import CocolonPressable from "../../components/CocolonPressable";

const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"];
const DAY_MS = 24 * 60 * 60 * 1000;

function monthDate(month, offset) {
  const date = new Date(`${month?.slice(0, 7) || ""}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date;
}

function calendarWeeks(first, following) {
  const daysInMonth = new Date(following.getTime() - DAY_MS).getUTCDate();
  const month = first.toISOString().slice(0, 7);
  const cells = Array((first.getUTCDay() + 6) % 7).fill(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(`${month}-${String(day).padStart(2, "0")}`);
  }
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

export default function KokoroReportCalendar({
  month, onMonthChange, startDate, endDate, minDate, maxDate, selecting, onDatePress, colors, ui,
}) {
  const styles = useMemo(() => makeStyles(colors, ui), [colors, ui]);
  const first = monthDate(month, 0);
  if (!Number.isFinite(first.getTime())) return null;

  const previous = monthDate(month, -1).toISOString().slice(0, 10);
  const following = monthDate(month, 1);
  const next = following.toISOString().slice(0, 10);
  const previousEnabled = Boolean(maxDate && (!minDate || previous.slice(0, 7) >= minDate.slice(0, 7)));
  const nextEnabled = Boolean(maxDate && next.slice(0, 7) <= maxDate.slice(0, 7));
  const year = first.getUTCFullYear();
  const monthNumber = first.getUTCMonth() + 1;
  const monthLabel = `${year}年${monthNumber}月`;

  function renderDay(date, column) {
    if (!date) return <View key={column} style={styles.slot} accessible={false} />;
    const day = Number(date.slice(8, 10));
    const disabled = !maxDate || (Boolean(minDate) && date < minDate) || date > maxDate;
    const start = date === startDate;
    const end = date === endDate;
    const endpoint = start || end;
    const inside = Boolean(startDate && endDate && startDate < date && date < endDate);
    const rangeLabel = start && end ? "開始日・終了日" : start ? "開始日" : end ? "終了日" : inside ? "期間内" : "";
    const label = [`${monthLabel}${day}日`, `${WEEKDAYS[column]}曜日`, rangeLabel].filter(Boolean).join("、");
    return <CocolonPressable key={date} testID={`kokoro-report-calendar-date-${date}`}
      containerStyle={styles.slot} style={[styles.day, inside && styles.inside, endpoint && styles.endpoint]}
      onPress={disabled ? undefined : () => onDatePress(date)} disabled={disabled}
      accessibilityLabel={label} accessibilityState={{ selected: endpoint }}
      accessibilityHint={disabled ? undefined : selecting === "end" ? "終了日として選択" : "開始日として選択"}>
      <Text style={[styles.dayText, endpoint && styles.endpointText, inside && styles.insideText, disabled && styles.muted]}
        adjustsFontSizeToFit minimumFontScale={0.7} numberOfLines={1}>{day}</Text>
    </CocolonPressable>;
  }

  return <View style={styles.calendar} testID="kokoro-report-calendar">
    <View style={styles.navigation}>
      <CocolonPressable style={styles.arrow} accessibilityLabel="カレンダーの前月" disabled={!previousEnabled}
        onPress={previousEnabled ? () => onMonthChange(previous) : undefined}>
        <Ionicons name="chevron-back" size={19} color={previousEnabled ? colors.TITLE_GOLD : colors.TEXT_SUBTLE} />
      </CocolonPressable>
      <Text style={styles.month} accessibilityLiveRegion="polite">{monthLabel}</Text>
      <CocolonPressable style={styles.arrow} accessibilityLabel="カレンダーの翌月" disabled={!nextEnabled}
        onPress={nextEnabled ? () => onMonthChange(next) : undefined}>
        <Ionicons name="chevron-forward" size={19} color={nextEnabled ? colors.TITLE_GOLD : colors.TEXT_SUBTLE} />
      </CocolonPressable>
    </View>
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {WEEKDAYS.map(label => <Text key={label} style={[styles.slot, styles.weekday]}>{label}</Text>)}
    </View>
    {calendarWeeks(first, following).map((week, index) => <View key={index} style={styles.row}>{week.map(renderDay)}</View>)}
  </View>;
}

function makeStyles(colors, ui) {
  return StyleSheet.create({
    calendar: { gap: 4 },
    navigation: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
    arrow: { minWidth: 44, minHeight: 44, justifyContent: "center", alignItems: "center" },
    month: { ...ui?.typography?.sectionTitle, flex: 1, textAlign: "center", color: colors.TEXT_ON_LIGHT },
    row: { flexDirection: "row", gap: 3 },
    slot: { flex: 1, minWidth: 0 },
    weekday: { ...ui?.typography?.meta, textAlign: "center", color: colors.TEXT_SUBTLE },
    day: { minHeight: 44, justifyContent: "center", alignItems: "center", borderRadius: ui?.radius?.sm ?? 8 },
    dayText: { ...ui?.typography?.button, color: colors.TEXT_ON_LIGHT },
    endpoint: { backgroundColor: colors.GOLD_BUTTON, borderColor: colors.GOLD_BUTTON_BORDER, borderWidth: 1 },
    endpointText: { color: colors.ACCENT_TEXT },
    inside: { backgroundColor: colors.SURFACE_TONAL },
    insideText: { color: colors.ON_SURFACE_TONAL },
    muted: { color: colors.TEXT_SUBTLE, opacity: 0.7 },
  });
}
