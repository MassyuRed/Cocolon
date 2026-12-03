import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, BackHandler, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

import CocolonBackButton from "../components/CocolonBackButton";
import CocolonButton from "../components/CocolonButton";
import CocolonPressable from "../components/CocolonPressable";
import { useTheme } from "../theme/ThemeContext";
import { useTutorial } from "../TutorialContext";
import { makeUiTokens } from "../ui/uiTokens";
import InputCategorySection from "./input/InputCategorySection";
import InputEmotionSection from "./input/InputEmotionSection";
import { SELF_INSIGHT } from "./input/inputOptions";
import EmlisTutorialResults from "./tutorial/EmlisTutorialResults";

const STAGES = [
  "welcome", "record", "reply", "chart", "replyAfterChart", "pieceImage", "piecePost", "notifications", "summary",
];
const RECORD_FIELDS = [
  { id: "thought", label: "考えたこと・感じたこと", value: "少しほっとした。" },
  { id: "action", label: "出来事・行動", value: "先に約束していた提出に間に合うよう、同僚の資料の確認だけ引き受けた。" },
];
const SUMMARY = [
  ["感情入力とEmlisの応答", "ホームで気持ちを残すと、Emlisから応答が届きます。記録と応答は「入力履歴」で読み返せます。", "Freeプラン・Plusプラン"],
  ["こころグラフ", "分析で気持ちを振り返り、選んだ期間をPDFにまとめられます。", "Freeプラン・Plusプラン"],
  ["ピース", "記録から作ったピースを画像にして手元に残したり、Emlisに投稿したりできます。", "Freeプラン・Plusプラン"],
  ["フォローと感情通知", "フォローした人の投稿や感情通知を見たり、自分の気持ちを選んだ相手に届けたりできます。", "Freeプラン・Plusプラン"],
  ["Emlisからの確認の問い", "Emlisが記録について尋ねることがあります。答えるか、そのまま進むかを選べます。", "Plusプラン"],
  ["わたしを知る問い", "気になるテーマを選び、自分の言葉で考えを深められます。", "Plusプラン"],
  ["わたしマップ", "複数の記録から、自分が何を大切にして選んでいるかを振り返れます。", "Plusプラン"],
];

function TutorialRecord({ visible, onSave, colors, styles }) {
  const [field, setField] = useState(null);
  const [thoughtOpened, setThoughtOpened] = useState(false);
  const [emotions, setEmotions] = useState([]);
  const [categories, setCategories] = useState([]);
  const strengthRowRefs = useRef({});
  const selectedCalm = emotions.length === 1 && emotions[0].type === "平穏";
  const calmWeak = selectedCalm && emotions[0].strength === "weak";
  const ready = thoughtOpened && calmWeak && categories.length === 1 && categories.includes("仕事");

  if (!visible) return null;

  const toggleEmotion = (type) => setEmotions((current) => {
    if (current.some((entry) => entry.type === type)) return current.filter((entry) => entry.type !== type);
    if (type === SELF_INSIGHT) return [{ type, strength: "medium" }];
    return [...current, { type, strength: "medium" }];
  });
  const changeStrength = (type, strength) => setEmotions((current) => (
    current.map((entry) => entry.type === type ? { ...entry, strength } : entry)
  ));
  const toggleCategory = (category) => setCategories((current) => (
    current.includes(category) ? current.filter((item) => item !== category) : [...current, category]
  ));

  return (
    <>
      <Text accessibilityRole="header" style={styles.title}>ホームで記録する</Text>
      <Text style={styles.instruction}>
        ホームは、そのときの気持ちを言葉にして残す場所です。
        {!thoughtOpened && "今回は、同僚の資料の確認を引き受けたことと、少しほっとした気持ちを残します。「考えたこと・感じたこと」を開くと、書き方の見本が表示されます。"}
      </Text>
      <View style={styles.card}>
        <Text style={styles.label}>言葉にしてみる</Text>
        {RECORD_FIELDS.map(({ id, label, value }) => (
          <View key={id}>
            <CocolonPressable
              testID={`emlis-tutorial-record-${id}`}
              style={styles.field}
              accessibilityLabel={label}
              accessibilityState={{ expanded: field === id }}
              onPress={() => {
                setField((current) => current === id ? null : id);
                if (id === "thought") setThoughtOpened(true);
              }}
            >
              <Text style={[styles.body, styles.fieldLabel]}>{label}</Text>
              <Ionicons name={field === id ? "chevron-up" : "chevron-down"} size={18} color={colors.TITLE_GOLD} accessible={false} />
            </CocolonPressable>
            {field === id && <Text style={styles.example} accessibilityLiveRegion="polite">{value}</Text>}
          </View>
        ))}
        <Text style={styles.body}>「出来事・行動」には、きっかけや自分がしたことも添えられます。書いた文章は、自分だけが読み返せます。</Text>
      </View>
      {thoughtOpened && (
        <>
          <Text accessibilityLiveRegion="polite" style={styles.instruction}>
            {selectedCalm
              ? (calmWeak ? "「平穏・弱」を選べました。" : "少しほっとした場面なので、平穏の強さを「弱」にしましょう。")
              : "次に「今の気持ち」で、ほっとした気持ちに近い「平穏」を選びましょう。選んだ感情は、もう一度押すと外せます。"}
          </Text>
          <InputEmotionSection
            selectedEmotions={emotions}
            isSelfInsightSelected={emotions.some((entry) => entry.type === SELF_INSIGHT)}
            toggleEmotion={toggleEmotion}
            changeStrength={changeStrength}
            strengthRowRefs={strengthRowRefs}
            colors={colors}
            styles={styles}
          />
        </>
      )}
      {thoughtOpened && calmWeak && (
        <>
          <Text accessibilityLiveRegion="polite" style={styles.instruction}>
            {ready
              ? "場面に「仕事」が入りました。「この内容でOK」を押して、Emlisからの応答を読みましょう。"
              : "「どんな場面？」では気持ちを記録した場面を残せます。同僚の資料の話なので「仕事」を選びましょう。"}
          </Text>
          <InputCategorySection
            hasMemoInput
            hasSelectedCategories={categories.length > 0}
            selectedCategories={categories}
            toggleCategory={toggleCategory}
            styles={styles}
          />
        </>
      )}
      <CocolonButton testID="emlis-tutorial-confirm-record" title="この内容でOK" disabled={!ready} onPress={ready ? onSave : undefined} />
    </>
  );
}

export default function EmlisTutorialScreen({ navigation, route }) {
  const { colors, themeName } = useTheme();
  const { endTutorial, skipTutorial } = useTutorial();
  const styles = useMemo(
    () => createStyles(colors, makeUiTokens(colors, themeName)),
    [colors, themeName]
  );
  const firstVisit = route.params?.entry === "first";
  const [stageIndex, setStageIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const scrollRef = useRef(null);
  const transition = useRef(new Animated.Value(1)).current;
  const stage = STAGES[stageIndex];

  useEffect(() => {
    let current = true;
    let changed = false;
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", (enabled) => {
      changed = true;
      setReduceMotion(enabled);
    });
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (current && !changed) setReduceMotion(enabled);
    }).catch(() => {});
    return () => {
      current = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    if (reduceMotion || stageIndex === 0) {
      transition.setValue(1);
      return undefined;
    }
    transition.setValue(0);
    const animation = Animated.timing(transition, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, stageIndex, transition]);

  const advance = () => {
    setStageIndex((current) => current === stageIndex ? current + 1 : current);
  };

  const back = useCallback(() => {
    if (stageIndex === 0) return;
    setStageIndex((current) => current === stageIndex ? current - 1 : current);
  }, [stageIndex]);

  const exit = useCallback(async (completed, openGuide = false) => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    try {
      const result = firstVisit
        ? await (completed ? endTutorial() : skipTutorial())
        : undefined;
      if (result === false || !navigation.isFocused()) return;

      if (!firstVisit && !completed) {
        navigation.goBack();
        navigation.getParent()?.navigate("Settings");
      } else {
        const tabs = navigation.getParent();
        navigation.popToTop();
        if (openGuide) tabs?.navigate("Settings", { screen: "CocolonGuide", initial: false });
      }
    } finally {
      closingRef.current = false;
      setClosing(false);
    }
  }, [endTutorial, firstVisit, navigation, skipTutorial]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!navigation.isFocused()) return false;
      if (closingRef.current) return true;
      if (stageIndex > 0) back();
      else void exit(false);
      return true;
    });
    return () => subscription.remove();
  }, [back, exit, navigation, stageIndex]);

  const showProgress = stage !== "welcome";

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom", "left", "right"]}>
      {showProgress && (
        <View style={styles.toolbar}>
          <CocolonBackButton
            navigation={navigation}
            accessibilityLabel="前のステップに戻る"
            onPress={back}
            disabled={closing}
          />
          <View
            style={styles.progress}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="チュートリアルの進み具合"
            accessibilityValue={{ min: 0, max: STAGES.length - 1, now: stageIndex }}
          >
            <View style={[styles.progressFill, { width: `${(stageIndex / (STAGES.length - 1)) * 100}%` }]} />
          </View>
          <Text
            accessibilityRole="button"
            accessibilityState={{ disabled: closing }}
            onPress={closing ? undefined : () => exit(false)}
            style={styles.close}
          >
            {firstVisit ? "あとで" : "閉じる"}
          </Text>
        </View>
      )}

      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scroll, stage === "welcome" && styles.welcome]}
      >
        <Animated.View
          style={[
            styles.content,
            {
              opacity: transition.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }),
              transform: [{ translateY: transition.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
            },
          ]}
        >
          {stage === "welcome" && (
            <>
              <Text accessibilityRole="header" style={styles.title}>はじめに</Text>
              <Text style={styles.body}>Emlis（エムリス）では、日々の気持ちを言葉にして残し、あとから振り返れます。</Text>
              <Text style={styles.body}>仕事で少しほっとした日を例に、気持ちを残すところから試してみましょう。練習には架空の記録を使います。</Text>
              <CocolonButton title="はじめる" onPress={advance} disabled={closing} />
              <CocolonButton
                title={firstVisit ? "あとで" : "閉じる"}
                variant="secondary"
                onPress={() => exit(false)}
                disabled={closing}
              />
            </>
          )}

          <TutorialRecord visible={stage === "record"} onSave={advance} colors={colors} styles={styles} />

          {(stage === "reply" || stage === "replyAfterChart") && (
            <>
              <Text accessibilityRole="header" style={styles.title}>Emlisからの応答</Text>
              {stage === "reply" && (
                <Text style={styles.instruction}>気持ちを記録できました。ホームで記録を保存すると、内容に沿った応答がEmlisAIから届きます。</Text>
              )}
              <View style={styles.card}>
                <Text style={styles.body}>先に約束していた提出に間に合うよう、同僚の資料の確認だけ引き受けたんですね。</Text>
                <Text style={styles.body}>「少しほっとした」と聞かせてくださって、Emlisもうれしいです。</Text>
              </View>
              {stage === "reply" ? (
                <>
                  <Text style={styles.instruction}>記録を重ねると、こころグラフで感情の移り変わりを振り返れます。分析の画面を見てみましょう。</Text>
                  <CocolonButton title="こころグラフを見る" onPress={advance} />
                </>
              ) : (
                <>
                  <Text style={styles.instruction}>記録を残したあとの応答画面に戻りました。残しておきたい言葉は「ピース」という作品にまとめられます。ピースは画像にして手元に残したり、Emlisに投稿したりできます。「ピースの作成」で、今の記録から作ってみましょう。</Text>
                  <CocolonButton title="ピースの作成" onPress={advance} />
                </>
              )}
            </>
          )}

          <EmlisTutorialResults stage={stage} onAdvance={advance} />

          {stage === "summary" && (
            <>
              <Text accessibilityRole="header" style={styles.title}>Emlisの使い方</Text>
              <View style={styles.table}>
                {SUMMARY.map(([label, description, plan], index) => (
                  <View key={label} style={[styles.row, index > 0 && styles.rowDivider]}>
                    <View style={styles.rowName}>
                      <Text style={styles.rowLabel}>{label}</Text>
                      <Text style={styles.rowPlan}>{plan}</Text>
                    </View>
                    <Text style={styles.rowDescription}>{description}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.body}>詳しい内容は「アプリの使い方」をご覧ください。</Text>
              <CocolonButton title="アプリの使い方" variant="secondary" onPress={() => exit(true, true)} disabled={closing} />
              <CocolonButton title="自分の記録をはじめる" onPress={() => exit(true)} disabled={closing} />
            </>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors, ui) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.BG_SILVER },
    toolbar: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16 },
    progress: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.CARD_BORDER, overflow: "hidden" },
    progressFill: { height: "100%", backgroundColor: colors.TITLE_GOLD },
    close: { ...ui.typography.button, color: colors.TITLE_GOLD, padding: 12 },
    scroll: { flexGrow: 1, paddingHorizontal: 20, paddingVertical: 24 },
    welcome: { justifyContent: "center" },
    content: { width: "100%", maxWidth: 520, alignSelf: "center", gap: 16 },
    title: { ...ui.typography.screenTitle, color: colors.TITLE_GOLD },
    body: { ...ui.typography.body, color: ui.text.primary },
    label: { ...ui.typography.button, color: colors.TITLE_GOLD },
    instruction: {
      ...ui.typography.body, color: ui.text.primary, borderLeftWidth: 3,
      borderLeftColor: colors.TITLE_GOLD, paddingVertical: 6, paddingLeft: 12,
    },
    card: {
      padding: 16, gap: 12, borderRadius: ui.radius.card, borderWidth: 1,
      borderColor: colors.CARD_BORDER, backgroundColor: colors.PANEL_BG,
    },
    field: {
      minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8,
      borderRadius: ui.radius.lg, padding: 12, backgroundColor: colors.FIELD_BG, ...ui.sectionFrame,
    },
    fieldLabel: { flexShrink: 1 },
    example: { ...ui.typography.body, color: ui.text.primary, padding: 12 },
    heroFieldLabel: { ...ui.typography.sectionTitle, color: ui.text.primary },
    heroEmotionSection: { gap: 12, padding: 12, backgroundColor: colors.PANEL_BG, borderRadius: ui.radius.card, ...ui.sectionFrame },
    emotionSectionHeader: { flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", gap: 4 },
    emotionSectionMeta: { ...ui.typography.meta, color: colors.TEXT_SUBTLE },
    buttons: { gap: 6 },
    emotionRow: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
    emotionBlock: { alignItems: "stretch" },
    chip: { minHeight: 52, alignItems: "center", gap: 2, paddingVertical: 6, paddingHorizontal: 3 },
    chipText: { color: ui.text.primary, textAlign: "center" },
    chipTextOn: { color: colors.TITLE_GOLD },
    emotionIconSurface: { minWidth: 38, minHeight: 38, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: colors.FIELD_BG },
    emotionIconSurfaceOn: { backgroundColor: colors.GOLD_BUTTON },
    emotionFooter: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
    selfInsightCard: { justifyContent: "center", minHeight: 44, borderRadius: ui.radius.pill, backgroundColor: colors.FIELD_BG, paddingHorizontal: 10 },
    selfInsightCardOn: { backgroundColor: colors.SURFACE_TONAL },
    selfInsightRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    selfInsightText: { ...ui.typography.description, color: ui.text.primary },
    selfInsightTextOn: { color: colors.ON_SURFACE_TONAL },
    selfInsightHint: { ...ui.typography.meta, color: colors.TEXT_SUBTLE },
    strengthRow: { gap: 4 },
    strengthRowActive: { paddingTop: 6 },
    strengthLabel: { ...ui.typography.button, color: ui.text.primary },
    strengthOptions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    strengthChip: { minHeight: 44, minWidth: 52, alignItems: "center", justifyContent: "center", borderRadius: ui.radius.pill, backgroundColor: colors.FIELD_BG, ...ui.sectionFrame },
    strengthChipOn: { backgroundColor: colors.GOLD_BUTTON, borderColor: colors.GOLD_BUTTON_BORDER },
    strengthText: { ...ui.typography.button, color: ui.text.primary },
    strengthTextOn: { color: colors.ACCENT_TEXT },
    categorySection: { gap: 8 },
    categoryHeader: { flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", gap: 4 },
    categoryMetaText: { ...ui.typography.meta, color: colors.TEXT_SUBTLE },
    categoryHintText: { ...ui.typography.description, color: colors.TEXT_SUBTLE },
    categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
    categoryChip: { minHeight: 44, minWidth: 54, paddingHorizontal: 12, justifyContent: "center", alignItems: "center",
      borderRadius: ui.radius.pill, backgroundColor: colors.FIELD_BG, borderWidth: 1, borderColor: colors.CARD_BORDER },
    categoryChipOn: { backgroundColor: colors.GOLD_BUTTON, borderColor: colors.GOLD_BUTTON_BORDER },
    categoryChipText: { ...ui.typography.button, color: ui.text.primary },
    categoryChipTextOn: { color: colors.ACCENT_TEXT },
    categoryRequiredText: { ...ui.typography.description, color: colors.TEXT_SUBTLE },
    table: {
      borderRadius: ui.radius.lg, borderWidth: 1, borderColor: colors.CARD_BORDER,
      backgroundColor: colors.PANEL_BG,
    },
    row: { flexDirection: "row", gap: 12, padding: 12 },
    rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.CARD_BORDER },
    rowName: { flex: 2, gap: 4 },
    rowLabel: { ...ui.typography.button, color: colors.TITLE_GOLD },
    rowPlan: { ...ui.typography.meta, color: colors.TEXT_SUBTLE },
    rowDescription: { flex: 3, ...ui.typography.description, color: ui.text.primary },
  });
}
