import React, { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

import CocolonButton from "../../components/CocolonButton";
import CocolonPressable from "../../components/CocolonPressable";
import CocolonSwitch from "../../components/CocolonSwitch";
import { formatKokoroReportDate, isKokoroReportRange } from "../../features/analysis/kokoroGraphPdf";
import {
  PIECE_LEGACY_THEME_IDS,
  PIECE_THEME_COLORS,
  PIECE_THEME_LABELS,
} from "../../features/piece/piecePalette";
import { useTheme } from "../../theme/ThemeContext";
import { makeUiTokens } from "../../ui/uiTokens";
import { EMOTION_COLORS as WEATHER_EMOTIONS } from "../../ui/emotionColors";
import KokoroReportCalendar from "../analysisReport/KokoroReportCalendar";
import KokoroWeatherTimeline from "../analysisReport/KokoroWeatherTimeline";
import NexusEmotionLogSection from "../nexus/NexusEmotionLogSection";
import NexusPieceCard from "../nexus/NexusPieceCard";

const DEFAULT_PIECE_THEME = PIECE_LEGACY_THEME_IDS[0];
const RECORD_PIECE_TEXT = "先に約束していた提出に間に合うよう、同僚の資料の確認だけ引き受けた。少しほっとした。";
const FOLLOWED_POST_TEXT = "朝に窓を開けると、空気がひんやりしていました。少しだけ早く起きて、ゆっくりお茶を飲みました。";
const FOLLOWED_PERSON = "かれん";
const SAMPLE_FOLLOW_ID = "KAREN-SAMPLE";
const PIECE_LABEL = "資料の確認だけを引き受けた日";
const OWN_POST = {
  source_type: "piece_v2",
  owner: { display_name: "自分" },
  created_at: "2026-11-26T10:00:00+09:00",
  metrics: { resonances: 0 },
};
const FOLLOWED_POST = {
  source_type: "piece_v2",
  owner: { display_name: FOLLOWED_PERSON },
  body: FOLLOWED_POST_TEXT,
  created_at: "2026-11-26T08:15:00+09:00",
  metrics: { resonances: 0 },
};
const TUTORIAL_FEED_TABS = [
  { id: "posts", label: "投稿" },
  { id: "notifications", label: "感情通知" },
];
const SAMPLE_EMOTION_LOG = {
  items: [{
    id: "tutorial-followed-emotion",
    ownerName: FOLLOWED_PERSON,
    timeLabel: "11/26 08:10",
    items: [{ type: "平穏", strength: "medium" }],
  }],
};

const SAMPLE_DATE = "2026-11-26";
const SAMPLE_RECORD = { created_at: `${SAMPLE_DATE}T10:00:00+09:00`, emotions: [{ key: "calm", weight: 1 }] };
const SAMPLE_CHART_RECORDS = [
  { created_at: "2026-11-23T08:40:00+09:00", emotions: [{ key: "joy", weight: 2 }] },
  { created_at: "2026-11-25T17:20:00+09:00", emotions: [{ key: "anxiety", weight: 2 }, { key: "calm", weight: 1 }] },
  SAMPLE_RECORD,
];

function sampleChartAggregate(records) {
  const weights = Object.fromEntries(WEATHER_EMOTIONS.map(({ key }) => [key, 0]));
  for (const record of records) {
    for (const { key, weight } of record.emotions) {
      weights[key] += weight;
    }
  }
  const totalWeight = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  return {
    input_count: records.length,
    records,
    emotion_weights: weights,
    emotion_share_pct: Object.fromEntries(
      Object.entries(weights).map(([key, weight]) => [key, totalWeight ? Math.round(weight * 100 / totalWeight) : 0])
    ),
    status: records.length ? "ok" : "no_observation",
  };
}

function sampleChartPeriod(firstDay, lastDay) {
  const items = Array.from({ length: lastDay - firstDay + 1 }, (_, offset) => {
    const day = firstDay + offset;
    const date = `2026-11-${String(day).padStart(2, "0")}`;
    return { date, ...sampleChartAggregate(SAMPLE_CHART_RECORDS.filter(record => record.created_at.startsWith(date))) };
  });
  return {
    start_date: items[0].date,
    end_date: items[items.length - 1].date,
    items,
    summary: {
      ...sampleChartAggregate(items.flatMap(item => item.records)),
      recorded_days: items.filter(item => item.input_count).length,
    },
  };
}

const SAMPLE_CHART = {
  today: {
    ...sampleChartPeriod(26, 26),
    time_buckets: [
      { key: "early", label: "深夜", hours: "0:00–6:00", ...sampleChartAggregate([]) },
      { key: "morning", label: "朝", hours: "6:00–12:00", ...sampleChartAggregate([SAMPLE_RECORD]) },
      { key: "afternoon", label: "昼", hours: "12:00–18:00", ...sampleChartAggregate([]) },
      { key: "night", label: "夜", hours: "18:00–24:00", ...sampleChartAggregate([]) },
    ],
  },
  week: sampleChartPeriod(23, 29),
  month: sampleChartPeriod(1, 30),
};

const SAMPLE_REPORT_AVAILABILITY = {
  minDate: SAMPLE_CHART.week.start_date,
  maxDate: SAMPLE_CHART.week.end_date,
};

function reportEmotionLabel({ key, weight }) {
  const emotion = WEATHER_EMOTIONS.find(item => item.key === key);
  return `${emotion.label}・${["弱", "中", "強"][weight - 1]}`;
}

function ChartReportPractice({ colors, ui, styles, report, updateReport, onAdvance }) {
  const { step, startDate, endDate, selecting } = report;
  const canPreview = isKokoroReportRange(report, SAMPLE_REPORT_AVAILABILITY);
  const chooseDate = (date) => {
    if (selecting === "start") {
      updateReport({ startDate: date, endDate: null, selecting: "end" });
    } else if (isKokoroReportRange({ startDate, endDate: date }, SAMPLE_REPORT_AVAILABILITY)) {
      updateReport({ endDate: date });
    }
  };
  const showingPreview = step === "preview" && canPreview;
  const reportDays = showingPreview
    ? SAMPLE_CHART.week.items.filter(({ date, records }) => date >= startDate && date <= endDate && records.length > 0)
    : [];
  const records = reportDays.flatMap(day => day.records);
  const emotionCounts = new Map();
  for (const record of records) {
    for (const emotion of record.emotions) {
      const label = reportEmotionLabel(emotion);
      emotionCounts.set(label, (emotionCounts.get(label) || 0) + 1);
    }
  }

  return (
    <View style={styles.stage}>
      <Text accessibilityRole="header" style={styles.title}>こころグラフのレポート</Text>
      {showingPreview ? (
        <>
          <View style={styles.card} testID="emlis-tutorial-report-sample">
            <Text style={styles.heading}>PDFの見本</Text>
            <Text style={styles.body}>{formatKokoroReportDate(startDate)}〜{formatKokoroReportDate(endDate)}</Text>
            <Text style={styles.label}>期間の全体像</Text>
            <Text style={styles.body}>{reportDays.length}日・{records.length}件の記録</Text>
            {records.length > 0 && (
              <>
                <Text style={styles.label}>週ごとの感情と強さ</Text>
                <Text style={styles.body}>{Array.from(emotionCounts, ([label, count]) => `${label} ${count}回`).join("、")}</Text>
              </>
            )}
            <Text style={styles.label}>日ごとの記録</Text>
            {records.map(record => (
              <Text key={record.created_at} style={styles.body}>
                {Number(record.created_at.slice(8, 10))}日 {record.created_at.slice(11, 16)}　{record.emotions.map(reportEmotionLabel).join("、")}
              </Text>
            ))}
            {records.length === 0 && <Text style={styles.body}>この期間には記録がありません。</Text>}
          </View>
          <Text style={styles.caption}>保存したPDFはあとから見返したり、共有したりできます。練習では端末に保存されません。</Text>
          <CocolonButton testID="emlis-tutorial-open-follow" onPress={onAdvance}>フォロー機能へ</CocolonButton>
        </>
      ) : (
        <>
          <Text style={styles.instruction}>カレンダーで開始日と終了日を選ぶと、その期間の記録をPDFで保存できます。</Text>
          <View style={styles.card}>
            <View style={styles.reportDateOptions}>
              {[["start", "開始日", startDate], ["end", "終了日", endDate]].map(([field, label, date]) => (
                <CocolonPressable key={field} containerStyle={styles.reportDateSlot}
                  style={[styles.reportDateButton, selecting === field && styles.reportDateSelected]}
                  accessibilityRole="button" accessibilityState={{ selected: selecting === field }}
                  accessibilityLabel={`${label} ${formatKokoroReportDate(date) || "未選択"}`}
                  disabled={field === "end" && !startDate} onPress={() => updateReport({ selecting: field })}>
                  <Text style={styles.caption}>{label}</Text>
                  <Text style={styles.label}>{formatKokoroReportDate(date) || "日付を選択"}</Text>
                </CocolonPressable>
              ))}
            </View>
            <KokoroReportCalendar month="2026-11-01" startDate={startDate} endDate={endDate}
              minDate={selecting === "end" ? startDate : SAMPLE_REPORT_AVAILABILITY.minDate}
              maxDate={SAMPLE_REPORT_AVAILABILITY.maxDate} selecting={selecting}
              onDatePress={chooseDate} colors={colors} ui={ui} />
            <Text style={styles.caption}>通常は、開始日と終了日を含めて31日間まで選べます。</Text>
          </View>
          <CocolonButton testID="emlis-tutorial-report-preview" disabled={!canPreview}
            onPress={canPreview ? () => updateReport({ step: "preview" }) : undefined}>
            この期間をPDFで保存
          </CocolonButton>
        </>
      )}
      <CocolonButton variant="secondary" testID="emlis-tutorial-close-report" onPress={() => updateReport({ step: null })}>グラフに戻る</CocolonButton>
    </View>
  );
}

function PieceImagePreview({ themeId, text, styles }) {
  const palette = PIECE_THEME_COLORS[themeId];
  return (
    <View
      testID="emlis-tutorial-piece-preview"
      style={[styles.pieceCanvas, { backgroundColor: palette.canvas, borderColor: palette.border }]}
    >
      <View style={[styles.pieceSheet, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Text style={[styles.pieceText, { color: palette.text }]}>{text}</Text>
        <Text style={[styles.pieceBrand, { color: palette.branding }]}>Emlis</Text>
      </View>
    </View>
  );
}

export default function EmlisTutorialResults({ stage, onAdvance }) {
  const { colors, themeName } = useTheme();
  const ui = useMemo(() => makeUiTokens(colors, themeName), [colors, themeName]);
  const styles = useMemo(() => makeStyles(colors, ui), [colors, ui]);
  const [pieceTheme, setPieceTheme] = useState(DEFAULT_PIECE_THEME);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [postedText, setPostedText] = useState(null);
  const [historyScreen, setHistoryScreen] = useState(null);
  const [imageStep, setImageStep] = useState(null);
  const [postConfirmationOpen, setPostConfirmationOpen] = useState(false);
  const [notificationPreview, setNotificationPreview] = useState("unopened");
  const [chartPeriod, setChartPeriod] = useState("today");
  const [selectedDay, setSelectedDay] = useState(null);
  const pieceText = RECORD_PIECE_TEXT;
  const differentTheme = pieceTheme !== DEFAULT_PIECE_THEME;
  const notificationsOpen = notificationPreview === "open";
  const weekOpen = chartPeriod === "week";
  const sampleDayOpened = selectedDay === SAMPLE_DATE;
  const [report, setReport] = useState({ step: null, startDate: null, endDate: null, selecting: "start" });
  const [followStep, setFollowStep] = useState("search");
  const [recipientSettingOpen, setRecipientSettingOpen] = useState(false);
  const [recipientAllowed, setRecipientAllowed] = useState(null);
  const updateReport = changes => setReport(current => ({ ...current, ...changes }));

  if (stage === "piece" && imageStep) {
    const imageInstructions = {
      edit: differentTheme
        ? `「${PIECE_THEME_LABELS[pieceTheme]}」に変わりました。「共有へ」から進みましょう。`
        : "「配色」で、画像の見た目を変えられます。",
      ready: "画像を確認して、「共有する」を押しましょう。",
      destination: "写真に残すか、共有メニューから渡すアプリを選べます。",
      complete: "画像化から行き先を選ぶまでの練習ができました。",
    };
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>画像化して共有する</Text>
        <Text accessibilityLiveRegion="polite" style={styles.instruction}>{imageInstructions[imageStep]}</Text>
        {imageStep === "edit" ? (
          <CocolonButton
            variant="secondary"
            onPress={() => setPaletteOpen(!paletteOpen)}
            accessibilityState={{ expanded: paletteOpen }}
            testID="emlis-tutorial-open-palette"
          >
            配色
          </CocolonButton>
        ) : null}
        {imageStep === "edit" && paletteOpen ? (
          <View style={styles.swatchRow}>
            {PIECE_LEGACY_THEME_IDS.map((themeId) => {
              const selected = pieceTheme === themeId;
              return (
                <CocolonPressable
                  key={themeId}
                  containerStyle={styles.swatchContainer}
                  style={[styles.swatch, selected && styles.selectedSwatch]}
                  accessibilityRole="radio"
                  accessibilityLabel={PIECE_THEME_LABELS[themeId]}
                  accessibilityState={{ checked: selected }}
                  onPress={() => setPieceTheme(themeId)}
                  testID={`emlis-tutorial-piece-theme-${themeId}`}
                >
                  <View style={[
                    styles.swatchDot,
                    { backgroundColor: PIECE_THEME_COLORS[themeId].surface, borderColor: colors.CARD_BORDER },
                  ]} />
                  <Text style={styles.label}>{PIECE_THEME_LABELS[themeId]}</Text>
                </CocolonPressable>
              );
            })}
          </View>
        ) : null}
        <PieceImagePreview themeId={pieceTheme} text={pieceText} styles={styles} />
        {imageStep === "edit" ? (
          <CocolonButton testID="emlis-tutorial-image-destination" onPress={() => setImageStep("ready")}>
            共有へ
          </CocolonButton>
        ) : imageStep === "ready" ? (
          <CocolonButton testID="emlis-tutorial-open-image-share" onPress={() => setImageStep("destination")}>
            共有する
          </CocolonButton>
        ) : imageStep === "destination" ? (
          <View style={styles.card} testID="emlis-tutorial-image-share-options">
            <Text accessibilityRole="header" style={styles.heading}>共有画面の例</Text>
            <CocolonButton testID="emlis-tutorial-share-image" onPress={() => setImageStep("complete")}>
              共有メニューを開く
            </CocolonButton>
            <CocolonButton variant="secondary" testID="emlis-tutorial-save-image" onPress={() => setImageStep("complete")}>
              写真に保存
            </CocolonButton>
          </View>
        ) : null}
        {imageStep === "complete" ? (
          <CocolonButton testID="emlis-tutorial-finish-image" onPress={() => {
            setImageStep(null);
            onAdvance();
          }}>こころグラフへ</CocolonButton>
        ) : null}
        <CocolonButton variant="secondary" testID="emlis-tutorial-back-to-piece-text" onPress={() => setImageStep(null)}>
          ピースの本文に戻る
        </CocolonButton>
      </View>
    );
  }

  if (stage === "piece" && !historyScreen) {
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>ピースの作成</Text>
        <Text style={styles.instruction}>記録がひとつのピースになりました。本文を読んで、投稿するか、画像にして残すかを選んでみましょう。</Text>
        <View style={styles.card} testID="emlis-tutorial-piece-body">
          <Text style={styles.body}>{pieceText}</Text>
        </View>
        {postConfirmationOpen ? (
          <View style={styles.card} testID="emlis-tutorial-post-confirmation">
            <Text accessibilityRole="header" style={styles.heading}>Emlisに投稿しますか？</Text>
            <Text style={styles.body}>実際に公開すると、自分と、ピースの公開を許可したフォロワーが見られます。</Text>
            <CocolonButton testID="emlis-tutorial-practice-post" onPress={() => {
              setPostedText(pieceText);
              setHistoryScreen("entry");
              setPostConfirmationOpen(false);
            }}>
              投稿する
            </CocolonButton>
            <CocolonButton variant="secondary" onPress={() => setPostConfirmationOpen(false)}>キャンセル</CocolonButton>
          </View>
        ) : (
          <CocolonButton testID="emlis-tutorial-open-post" onPress={() => setPostConfirmationOpen(true)}>
            Emlisに投稿
          </CocolonButton>
        )}
        {!postConfirmationOpen ? (
          <CocolonButton variant="secondary" testID="emlis-tutorial-open-image" onPress={() => {
            setPaletteOpen(false);
            setImageStep("edit");
          }}>
            画像化して共有する
          </CocolonButton>
        ) : null}
        {!postConfirmationOpen ? (
          <CocolonButton variant="secondary" testID="emlis-tutorial-skip-piece-sharing" onPress={onAdvance}>
            今はどちらもしない
          </CocolonButton>
        ) : null}
      </View>
    );
  }

  if (stage === "piece" && historyScreen) {
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>投稿したピース</Text>
        {historyScreen === "entry" ? (
          <>
            <Text style={styles.instruction}>練習の投稿ができました。ピース画面のタブを横にスライドし、右端の「履歴」を選ぶと投稿を読み返せます。</Text>
            <CocolonButton testID="emlis-tutorial-open-post-history" onPress={() => setHistoryScreen("list")}>
              履歴
            </CocolonButton>
          </>
        ) : historyScreen === "list" ? (
          <>
            <Text style={styles.instruction}>いま投稿したピースを開きましょう。</Text>
            <CocolonPressable
              style={styles.postHistoryRow}
              onPress={() => setHistoryScreen("detail")}
              testID="emlis-tutorial-open-posted-piece"
            >
              <Ionicons name="document-text-outline" size={24} color={colors.TITLE_GOLD} accessible={false} />
              <View style={styles.rowText}>
                <Text style={styles.heading}>{PIECE_LABEL}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.TITLE_GOLD} accessible={false} />
            </CocolonPressable>
          </>
        ) : (
          <>
            <View style={styles.card} testID="emlis-tutorial-posted-piece">
              <Text style={styles.body}>{postedText}</Text>
            </View>
            <Text style={styles.instruction}>「投稿を取り下げる」で公開を取り消すと、投稿履歴からも外れます。</Text>
          </>
        )}
        <CocolonButton testID="emlis-tutorial-finish-post" onPress={() => {
          setHistoryScreen(null);
          onAdvance();
        }}>こころグラフへ</CocolonButton>
      </View>
    );
  }

  if (stage === "follow" && followStep !== "feed") {
    const isSearch = followStep === "search" || followStep === "result";
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>フォローする</Text>
        {isSearch ? (
          <>
            <Text style={styles.instruction}>設定の「アカウント」にある「ID検索」で、相手から共有されたユーザーIDを検索します。練習では、かれんのIDが入っています。</Text>
            <View style={styles.card}>
              <Text style={styles.heading}>ID検索</Text>
              <TextInput accessibilityLabel="検索するユーザーID" editable={false} style={styles.sampleIdField}
                value={SAMPLE_FOLLOW_ID} />
              <CocolonButton testID="emlis-tutorial-search-id" onPress={() => setFollowStep("result")}>検索</CocolonButton>
              {followStep === "result" && (
                <CocolonPressable style={styles.postHistoryRow} testID="emlis-tutorial-open-follow-profile"
                  accessibilityLabel="かれんのアカウントを開く" onPress={() => setFollowStep("profile")}>
                  <Text style={styles.label}>{FOLLOWED_PERSON}</Text>
                  <Ionicons name="chevron-forward" size={20} color={colors.TITLE_GOLD} accessible={false} />
                </CocolonPressable>
              )}
            </View>
          </>
        ) : (
          <View style={styles.card}>
            <Text style={styles.heading}>{FOLLOWED_PERSON}</Text>
            {followStep === "profile" ? (
              <>
                <Text style={styles.body}>かれんは、フォローに承認が必要な練習用のアカウントです。</Text>
                <CocolonButton testID="emlis-tutorial-request-follow" onPress={() => setFollowStep("requested")}>
                  フォローする
                </CocolonButton>
              </>
            ) : followStep === "requested" ? (
              <>
                <Text style={styles.label} accessibilityLiveRegion="polite">申請中</Text>
                <Text style={styles.body}>相手が申請を承認すると「フォロー中」になります。</Text>
                <CocolonButton testID="emlis-tutorial-preview-approval" onPress={() => setFollowStep("following")}>
                  承認後を見る
                </CocolonButton>
              </>
            ) : (
              <>
                <Text style={styles.label} accessibilityLiveRegion="polite">フォロー中</Text>
                <Text style={styles.body}>かれんがあなたに公開している投稿や感情通知は、「ピース」で見られます。</Text>
                <CocolonButton testID="emlis-tutorial-open-follow-feed" onPress={() => setFollowStep("feed")}>
                  ピースを開く
                </CocolonButton>
              </>
            )}
          </View>
        )}
      </View>
    );
  }

  if (stage === "follow") {
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>ピース</Text>
        <Text accessibilityLiveRegion="polite" style={styles.instruction}>
          {notificationsOpen
            ? "フォローリストの「フォロー中」で、相手の歯車から「感情通知を受け取る」をオンにすると、相手があなたに公開した感情通知を受け取れます。"
            : notificationPreview === "unopened"
              ? "「投稿」にかれんのピースが届きました。次は「感情通知」を開きましょう。"
              : "「感情通知」では、相手から届いた通知を見返せます。"}
        </Text>
        <View style={styles.feedTabs}>
          {TUTORIAL_FEED_TABS.map(({ id, label }) => {
            const opensNotifications = id === "notifications";
            const selected = opensNotifications === notificationsOpen;
            return (
              <CocolonPressable
                key={id}
                containerStyle={styles.feedTabContainer}
                style={[styles.feedTab, selected && styles.feedTabSelected]}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                testID={`emlis-tutorial-tab-${id}`}
                onPress={() => setNotificationPreview((current) => (
                  opensNotifications ? "open" : current === "open" ? "seen" : current
                ))}
              >
                <Text style={[styles.label, styles.feedTabText, selected && styles.feedTabTextSelected]}>{label}</Text>
              </CocolonPressable>
            );
          })}
        </View>
        {notificationsOpen ? (
          <>
            <View style={styles.card} testID="emlis-tutorial-notification-feed">
              <NexusEmotionLogSection emotionLogState={SAMPLE_EMOTION_LOG} styles={styles} colors={colors} ui={ui} />
            </View>
            <Text style={styles.body}>届くのは感情・強さ・時刻です。メモ本文は本人の記録に残ります。</Text>
            <View style={styles.card}>
              <Text style={styles.heading}>自分の感情通知を届ける</Text>
              <Text style={styles.body}>自分の通知を誰に公開するかは、フォローリストの「フォロワー」で相手ごとに選べます。練習では、かれんもあなたをフォローしています。</Text>
              <CocolonPressable style={styles.postHistoryRow} testID="emlis-tutorial-open-recipient-setting"
                accessibilityLabel="かれんのフォロー設定" accessibilityState={{ expanded: recipientSettingOpen }}
                onPress={() => setRecipientSettingOpen(open => !open)}>
                <Text style={[styles.label, styles.rowText]}>{FOLLOWED_PERSON}</Text>
                <Ionicons name="settings-outline" size={20} color={colors.TITLE_GOLD} accessible={false} />
              </CocolonPressable>
              {recipientSettingOpen && (
                <View style={styles.recipientSetting}>
                  <View style={styles.rowText}>
                    <Text style={styles.label}>感情通知</Text>
                    <Text style={styles.caption}>{recipientAllowed ? "公開" : "非公開"}</Text>
                  </View>
                  <CocolonSwitch testID="emlis-tutorial-send-permission" value={recipientAllowed === true}
                    accessibilityLabel="かれんへの感情通知の公開" onValueChange={setRecipientAllowed} />
                </View>
              )}
              {recipientAllowed !== null && (
                <Text style={styles.caption} accessibilityLiveRegion="polite">
                  公開を許可し、受け取る設定もオンにしている相手に届きます。ホームの「今回だけ感情通知を送らない」で、その記録の通知を止められます。
                </Text>
              )}
            </View>
          </>
        ) : (
          <View testID="emlis-tutorial-post-feed">
            <Text style={[styles.caption, styles.feedExplanation]}>自分が投稿したピースと、フォロー中の人があなたに公開したピースを読めます。</Text>
            {postedText ? <NexusPieceCard item={{ ...OWN_POST, body: postedText }} /> : null}
            <NexusPieceCard item={FOLLOWED_POST} />
          </View>
        )}
        <CocolonButton
          testID="emlis-tutorial-open-summary"
          disabled={recipientAllowed === null}
          onPress={recipientAllowed === null ? undefined : onAdvance}
        >
          まとめを見る
        </CocolonButton>
      </View>
    );
  }

  if (stage === "chart") {
    if (report.step) {
      return <ChartReportPractice colors={colors} ui={ui} styles={styles} report={report}
        updateReport={updateReport} onAdvance={onAdvance} />;
    }
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>こころグラフ</Text>
        <Text accessibilityLiveRegion="polite" style={styles.instruction}>
          {weekOpen
            ? sampleDayOpened
              ? "練習で選んだ「平穏・弱」が見つかりました。次は「こころグラフをPDF保存」で、振り返りたい期間を選びましょう。"
              : "「26」を押して、「平穏」の点がついた日の内訳を見てみましょう。"
            : "「週」を押すと、どの感情をどの日に記録したか、点で見られます。"}
        </Text>
        <KokoroWeatherTimeline
          colors={colors}
          ui={ui}
          period={chartPeriod}
          onPeriodChange={(period) => {
            setChartPeriod(period);
            setSelectedDay(null);
          }}
          selectedDate={selectedDay}
          onDateSelect={setSelectedDay}
          requireDateSelection
          sampleData={SAMPLE_CHART[chartPeriod]}
          testIDPrefix="emlis-tutorial-chart"
        />
        <CocolonButton testID="emlis-tutorial-open-report" disabled={!weekOpen || !sampleDayOpened}
          onPress={weekOpen && sampleDayOpened ? () => updateReport({ step: "range" }) : undefined}>
          こころグラフをPDF保存
        </CocolonButton>
      </View>
    );
  }

  return null;
}

function makeStyles(colors, ui) {
  return StyleSheet.create({
    stage: { gap: 14 },
    title: { ...ui.typography.screenTitle, color: colors.TITLE_GOLD },
    body: { ...ui.typography.body, color: colors.TEXT_ON_LIGHT, flexShrink: 1 },
    instruction: {
      ...ui.typography.body, color: ui.text.primary, borderLeftWidth: 3,
      borderLeftColor: colors.TITLE_GOLD, paddingVertical: 6, paddingLeft: 12,
    },
    caption: { ...ui.typography.description, color: colors.TEXT_SUBTLE, flexShrink: 1 },
    heading: { ...ui.typography.sectionTitle, color: colors.TITLE_GOLD, flexShrink: 1 },
    label: { ...ui.typography.button, color: colors.TEXT_ON_LIGHT, flexShrink: 1 },
    card: {
      gap: 12, padding: 16, borderWidth: 1, borderRadius: ui.radius.card,
      borderColor: colors.CARD_BORDER, backgroundColor: colors.FIELD_BG,
    },
    pieceCanvas: { width: "100%", alignSelf: "center", maxWidth: 382, borderWidth: 1, borderRadius: 22, padding: 14 },
    pieceSheet: { minHeight: 180, justifyContent: "space-between", borderWidth: 1, borderRadius: 15, padding: 20, gap: 18 },
    pieceText: { ...ui.typography.body },
    pieceBrand: { ...ui.typography.sectionTitle },
    swatchRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    swatchContainer: { flexGrow: 1, flexBasis: 124 },
    swatch: {
      flexDirection: "row", alignItems: "center", gap: 8, minHeight: 48, padding: 8,
      borderWidth: 1, borderColor: colors.CARD_BORDER, borderRadius: ui.radius.md,
      backgroundColor: colors.FIELD_BG,
    },
    selectedSwatch: { borderColor: colors.TITLE_GOLD, backgroundColor: colors.SURFACE_TONAL },
    swatchDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1 },
    rowText: { flex: 1 },
    postHistoryRow: {
      flexDirection: "row", alignItems: "center", gap: 10, minHeight: 56, padding: 14,
      borderWidth: 1, borderColor: colors.CARD_BORDER, borderRadius: ui.radius.lg,
      backgroundColor: colors.FIELD_BG,
    },
    feedExplanation: { marginBottom: 12 },
    feedTabs: {
      flexDirection: "row", gap: 4, padding: 4, borderWidth: 1,
      borderColor: colors.CARD_BORDER, borderRadius: ui.radius.card, backgroundColor: colors.FIELD_BG,
    },
    feedTabContainer: { flex: 1, minWidth: 0 },
    feedTab: { alignItems: "center", justifyContent: "center", minHeight: 48, padding: 8, borderRadius: ui.radius.xl },
    feedTabSelected: { backgroundColor: colors.GOLD_BUTTON },
    feedTabText: { textAlign: "center" },
    feedTabTextSelected: { color: colors.ACCENT_TEXT },
    reportDateOptions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    reportDateSlot: { flexGrow: 1, flexBasis: 124, minWidth: 0 },
    reportDateButton: {
      gap: 4, minHeight: 48, padding: 8,
      borderWidth: 1, borderColor: colors.CARD_BORDER, borderRadius: ui.radius.md,
    },
    reportDateSelected: { borderColor: colors.TITLE_GOLD, backgroundColor: colors.SURFACE_TONAL },
    sampleIdField: {
      ...ui.typography.input, color: colors.TEXT_ON_LIGHT, padding: 12,
      borderWidth: 1, borderColor: colors.CARD_BORDER, borderRadius: ui.radius.md,
    },
    recipientSetting: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },
    emotionLogRow: { gap: 10, paddingTop: 12, borderTopWidth: 1, borderColor: colors.CARD_BORDER },
    emotionLogHeaderRow: { gap: 4 },
    emotionLogName: { ...ui.typography.body, color: colors.TEXT_ON_LIGHT },
    emotionLogTime: { ...ui.typography.meta, color: colors.TEXT_SUBTLE },
    emotionLogBadgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
    emotionLogBadge: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: ui.radius.pill },
    emotionLogBadgeText: { ...ui.typography.description },
  });
}
