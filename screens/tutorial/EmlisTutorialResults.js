import React, { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { WebView } from "react-native-webview";

import CocolonButton from "../../components/CocolonButton";
import CocolonPressable from "../../components/CocolonPressable";
import CocolonSwitch from "../../components/CocolonSwitch";
import {
  buildKokoroGraphReport, buildKokoroGraphReportHtml, formatKokoroReportDate, isKokoroReportRange,
} from "../../features/analysis/kokoroGraphPdf";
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
const SAMPLE_RECORD = {
  created_at: `${SAMPLE_DATE}T10:00:00+09:00`,
  emotions: [{ key: "calm", strength: "weak", weight: 1 }],
};
const SAMPLE_CHART_RECORDS = [
  { created_at: "2026-11-23T08:40:00+09:00", emotions: [{ key: "joy", strength: "medium", weight: 2 }] },
  { created_at: "2026-11-25T17:20:00+09:00", emotions: [
    { key: "anxiety", strength: "medium", weight: 2 }, { key: "calm", strength: "weak", weight: 1 },
  ] },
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

const REPORT_PREVIEW_STYLE = `
  body { padding: 12px; }
  .pdf-page-header { padding-right: 75px; }
  h1 { font-size: 20px; }
  .kokoro-report .detail-page { margin-top: 18px; }
  .kokoro-report .choice { display: inline-block; }
`;

function sampleReportPreview(startDate, endDate) {
  const { minDate, maxDate } = SAMPLE_REPORT_AVAILABILITY;
  const report = buildKokoroGraphReport({
    ...sampleChartPeriod(Number(startDate.slice(8)), Number(endDate.slice(8))),
    version: "kokoro.weather.live.v1",
    period: "month",
    available_start_date: minDate,
    available_end_date: maxDate,
    history_start: `${startDate}T00:00:00+09:00`,
    read_at: `${maxDate}T23:59:59+09:00`,
  }, { startDate, endDate });
  return report && {
    hasRecords: report.inputCount > 0,
    html: buildKokoroGraphReportHtml(report).replace("</style>", `@media screen { ${REPORT_PREVIEW_STYLE} }</style>`),
  };
}

function ChartReportPractice({ colors, ui, styles, report, updateReport, onOpenPiece }) {
  const { step, startDate, endDate, selecting } = report;
  const canPreview = isKokoroReportRange(report, SAMPLE_REPORT_AVAILABILITY);
  const chooseDate = (date) => {
    if (selecting === "start") {
      updateReport({ startDate: date, endDate: null, selecting: "end" });
    } else if (isKokoroReportRange({ startDate, endDate: date }, SAMPLE_REPORT_AVAILABILITY)) {
      updateReport({ endDate: date });
    }
  };
  const preview = useMemo(() => step === "preview" && canPreview ? sampleReportPreview(startDate, endDate) : null,
    [step, canPreview, startDate, endDate]);

  return (
    <View style={styles.stage}>
      <Text accessibilityRole="header" style={styles.title}>こころグラフのレポート</Text>
      {preview ? (
        <>
          <Text style={styles.instruction}>{preview.hasRecords
            ? "選んだ期間が1つのレポートになりました。最初に感情の推移を、下にスクロールすると日ごとの記録を確認できます。"
            : "選んだ期間に記録がありません。26日を含む期間を選ぶと、練習で残した気持ちがレポートに入ります。"}</Text>
          <View style={styles.reportPreview} testID="emlis-tutorial-report-sample">
            <WebView source={{ html: preview.html }} style={styles.reportDocument}
              originWhitelist={["*"]} javaScriptEnabled={false} domStorageEnabled={false}
              allowFileAccess={false} nestedScrollEnabled
              onShouldStartLoadWithRequest={({ url }) => url === "about:blank" || url.startsWith("data:text/html")} />
          </View>
          <Text style={styles.caption}>これは練習用のPDF見本です。普段はPDFを端末に保存して、あとで見返したり共有したりできます。</Text>
          {!preview.hasRecords && <CocolonButton variant="secondary" onPress={() => updateReport({ step: "range", selecting: "start" })}>
            期間を選び直す
          </CocolonButton>}
          <CocolonButton testID="emlis-tutorial-open-piece" onPress={onOpenPiece}>ピースの作成</CocolonButton>
        </>
      ) : (
        <>
          <Text style={styles.instruction}>こころグラフをPDFにまとめて、あとで見返せます。練習の記録も入るよう、開始日に「23」、終了日に「26」を選んでみましょう。</Text>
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
  const [recipientSettingOpen, setRecipientSettingOpen] = useState(false);
  const [recipientAllowed, setRecipientAllowed] = useState(null);
  const updateReport = changes => setReport(current => ({ ...current, ...changes }));

  if (stage === "pieceImage" && imageStep) {
    const imageInstructions = {
      edit: differentTheme
        ? `画像が「${PIECE_THEME_LABELS[pieceTheme]}」の配色になりました。「共有」を押して、この見た目で共有画面へ進みましょう。`
        : "ピースが画像の見本になりました。「配色」を開くと、色を変えられます。",
      destination: "「共有」を押すと、端末の共有画面が開きます。普段はここから画像を渡すアプリや、端末で利用できる保存先を選びます。",
      savedPhoto: "写真に残す操作を試せました。普段は保存すると、端末の写真から画像を見返せます。",
      readyToShare: "画像を渡すアプリを選ぶ練習ができました。",
    };
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>{imageStep === "edit" ? "画像の見た目" : "共有画面の例"}</Text>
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
          <CocolonButton testID="emlis-tutorial-open-image-share" onPress={() => setImageStep("destination")}>
            共有
          </CocolonButton>
        ) : imageStep === "destination" ? (
          <View style={styles.card} testID="emlis-tutorial-image-share-options">
            <CocolonButton testID="emlis-tutorial-share-image" onPress={() => setImageStep("readyToShare")}>
              共有先のアプリを選ぶ
            </CocolonButton>
            <CocolonButton variant="secondary" testID="emlis-tutorial-save-image" onPress={() => setImageStep("savedPhoto")}>
              写真に保存
            </CocolonButton>
          </View>
        ) : null}
        {imageStep === "savedPhoto" || imageStep === "readyToShare" ? (
          <CocolonButton testID="emlis-tutorial-finish-image" onPress={onAdvance}>投稿の説明へ</CocolonButton>
        ) : null}
        <CocolonButton variant="secondary" testID="emlis-tutorial-back-to-piece-text" onPress={() => setImageStep(null)}>
          ピースの文章に戻る
        </CocolonButton>
      </View>
    );
  }

  if (stage === "pieceImage" || (stage === "piecePost" && !historyScreen)) {
    const isImagePractice = stage === "pieceImage";
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>{isImagePractice ? "ピースの作成" : "ピースの文章"}</Text>
        {isImagePractice ? (
          <Text style={styles.instruction}>
            {"ホームで文章を入力したあと、「ピースの作成」を押すと、その文章をもとにピースを作れます。\n\n"}
            <Text style={{ fontWeight: "700" }}>あなたが誰かに見せたいと思った文章だけを、自分の欠片（ピース）としてEmlisに投稿したり、画像にして保存や共有したりできます。</Text>
            {"\n\n下に表示しているのは、先ほど入力した文章から作ったピースです。まずは、ピースを画像にする方法をご案内します。"}
          </Text>
        ) : (
          <Text style={styles.instruction}>Emlisに投稿すると、アプリの中でピースを分け合えます。同じピースで、どこに載るか確かめましょう。</Text>
        )}
        <View testID="emlis-tutorial-piece-body">
          <NexusPieceCard draft item={{ ...OWN_POST, body: pieceText }} />
        </View>
        {isImagePractice ? (
          <>
            <CocolonButton testID="emlis-tutorial-open-image" onPress={() => {
              setPaletteOpen(false);
              setImageStep("edit");
            }}>
              画像化
            </CocolonButton>
            <CocolonButton variant="secondary" testID="emlis-tutorial-skip-image-practice" onPress={onAdvance}>
              投稿の説明へ進む
            </CocolonButton>
          </>
        ) : postConfirmationOpen ? (
          <View style={styles.card} testID="emlis-tutorial-post-confirmation">
            <Text accessibilityRole="header" style={styles.heading}>Emlisに投稿しますか？</Text>
            <Text style={styles.body}>投稿先はEmlisのピース画面です。自分と、ピースの公開を許可したフォロワーが読めます。</Text>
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
      </View>
    );
  }

  if (stage === "piecePost" && historyScreen) {
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>投稿したピース</Text>
        {historyScreen === "entry" ? (
          <>
            <Text style={styles.instruction}>練習で投稿したピースは、自分の「履歴」で読み返せます。ピース画面では、タブを横にスライドすると右端に「履歴」があります。</Text>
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
        <CocolonButton testID="emlis-tutorial-finish-post" onPress={onAdvance}>投稿と感情通知を見る</CocolonButton>
      </View>
    );
  }

  if (stage === "notifications") {
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>ピース</Text>
        <Text accessibilityLiveRegion="polite" style={styles.instruction}>
          {notificationsOpen
            ? "かれんがあなたへの公開を許可し、あなたも受け取りをオンにしているので、かれんの感情通知が届きました。"
            : notificationPreview === "unopened"
              ? "「投稿」には、練習で投稿したピースと、フォロー中のかれんが公開したピースが並びます。次に「感情通知」を開いてみましょう。"
              : "「投稿」に戻りました。自分の投稿と、かれんが公開したピースを読み返せます。"}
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
            <Text style={styles.body}>通知で届くのは、感情とその強さ、記録した時刻です。書いた文章は、本人だけが読み返せます。</Text>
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
            {postedText ? <NexusPieceCard item={{ ...OWN_POST, body: postedText }} /> : null}
            <NexusPieceCard item={FOLLOWED_POST} />
          </View>
        )}
        <CocolonButton
          testID="emlis-tutorial-open-summary"
          disabled={notificationPreview === "unopened"}
          onPress={notificationPreview === "unopened" ? undefined : onAdvance}
        >
          まとめを見る
        </CocolonButton>
      </View>
    );
  }

  if (stage === "chart") {
    if (report.step) {
      return <ChartReportPractice colors={colors} ui={ui} styles={styles} report={report}
        updateReport={updateReport} onOpenPiece={() => {
          setImageStep(null);
          onAdvance();
        }} />;
    }
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>こころグラフ</Text>
        <Text accessibilityLiveRegion="polite" style={styles.instruction}>
          {weekOpen
            ? sampleDayOpened
              ? "26日の内訳に、練習で選んだ「平穏・弱」が出ました。「こころグラフをPDF保存」から、振り返りたい期間を選びましょう。"
              : "点は、その日に記録した感情です。「26」を押して、練習で選んだ気持ちとその強さを確認しましょう。"
            : "こころグラフは、日々の気持ちを日付に沿って振り返る画面です。「週」を押して、一週間の記録を見てみましょう。"}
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
    reportPreview: {
      height: 490, overflow: "hidden", borderWidth: 1, borderColor: colors.CARD_BORDER, borderRadius: ui.radius.md,
    },
    reportDocument: { backgroundColor: "#FFFFFF" },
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
