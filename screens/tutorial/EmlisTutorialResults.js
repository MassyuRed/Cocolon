import React, { useMemo } from "react";
import { Image, Platform, StyleSheet, Text, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { WebView } from "react-native-webview";

import CocolonButton from "../../components/CocolonButton";
import CocolonPressable from "../../components/CocolonPressable";
import CocolonSwitch from "../../components/CocolonSwitch";
import {
  buildKokoroGraphReport, buildKokoroGraphReportHtml, formatKokoroReportDate, isKokoroReportRange,
} from "../../features/analysis/kokoroGraphPdf";
import { useTheme } from "../../theme/ThemeContext";
import { makeUiTokens } from "../../ui/uiTokens";
import { EMOTION_COLORS as WEATHER_EMOTIONS } from "../../ui/emotionColors";
import KokoroReportCalendar from "../analysisReport/KokoroReportCalendar";
import KokoroWeatherTimeline from "../analysisReport/KokoroWeatherTimeline";
import NexusEmotionLogSection from "../nexus/NexusEmotionLogSection";
import NexusPieceCard from "../nexus/NexusPieceCard";

const FOLLOWED_POST_TEXT = "朝に窓を開けると、空気がひんやりしていました。少しだけ早く起きて、ゆっくりお茶を飲みました。";
const FOLLOWED_PERSON = "かれん";
const SOFT_PAPER_EXAMPLE_MAX_WIDTH = 248;
const SOFT_PAPER_EXAMPLE_RATIO = 9 / 16;
const OWN_POST = {
  source_type: "piece_v2",
  owner: { display_name: "自分" },
  body: "先に約束していた提出に間に合うよう、同僚の資料の確認だけ引き受けた。少しほっとした。",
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
  items: [
    { timeLabel: "11/26 08:10", items: [{ type: "平穏", strength: "medium" }] },
    { timeLabel: "11/25 18:30", items: [{ type: "喜び", strength: "strong" }, { type: "平穏", strength: "weak" }] },
    { timeLabel: "11/25 12:20", items: [{ type: "不安", strength: "medium" }] },
    { timeLabel: "11/24 17:45", items: [{ type: "悲しみ", strength: "weak" }, { type: "怒り", strength: "medium" }] },
    { timeLabel: "11/24 08:30", items: [{ type: "喜び", strength: "medium" }] },
  ].map((notice, index) => ({
    ...notice,
    id: `tutorial-followed-emotion-${index + 1}`,
    ownerName: FOLLOWED_PERSON,
  })),
};

const sampleDate = day => `2026-11-${String(day).padStart(2, "0")}`;
const SAMPLE_DATE = sampleDate(26);
const SAMPLE_WEEK_END = 29;
const SAMPLE_STRENGTH_WEIGHTS = { weak: 1, medium: 2, strong: 3 };

// An example month's history shared by the graph and report, with a few days left blank.
const SAMPLE_RECORDS_BY_DAY = {
  1: [["09:05", { calm: "medium" }], ["18:35", { joy: "weak" }]],
  2: [["08:25", { anxiety: "medium" }], ["13:10", { calm: "weak" }], ["21:40", { calm: "strong" }]],
  4: [["07:50", { anxiety: "strong" }], ["17:55", { joy: "medium", calm: "weak" }]],
  5: [["12:15", { anger: "weak" }], ["19:20", { sadness: "medium" }]],
  6: [["08:10", { sadness: "weak" }], ["20:30", { calm: "medium" }]],
  7: [["10:45", { joy: "strong" }], ["15:35", { joy: "medium" }]],
  9: [["08:40", { anxiety: "weak" }], ["18:10", { calm: "medium" }]],
  10: [["07:55", { anxiety: "medium" }], ["16:25", { anger: "medium" }], ["22:10", { calm: "weak" }]],
  11: [["12:05", { anxiety: "weak", joy: "medium" }], ["19:15", { calm: "strong" }]],
  12: [["09:25", { sadness: "medium" }]],
  13: [["09:30", { sadness: "weak", anxiety: "weak" }], ["20:50", { joy: "medium" }]],
  15: [["11:15", { calm: "medium" }], ["19:00", { joy: "strong" }]],
  16: [["08:55", { anxiety: "strong" }], ["14:35", { anxiety: "medium" }], ["20:15", { calm: "weak" }]],
  17: [["10:05", { anger: "strong" }], ["19:40", { sadness: "weak", calm: "weak" }]],
  18: [["08:20", { anger: "weak" }], ["17:50", { joy: "medium" }]],
  19: [["12:30", { joy: "medium" }], ["21:05", { calm: "strong" }]],
  21: [["10:25", { calm: "medium" }]],
  22: [["09:15", { calm: "strong" }], ["15:30", { joy: "medium" }]],
  23: [["08:40", { joy: "medium" }], ["14:10", { anxiety: "weak" }], ["20:55", { calm: "medium" }]],
  24: [["09:15", { sadness: "medium" }], ["18:35", { anger: "weak", sadness: "weak" }]],
  25: [["08:35", { anxiety: "strong" }], ["13:45", { calm: "medium" }], ["17:20", { anxiety: "medium", calm: "weak" }]],
  26: [["08:15", { anxiety: "medium" }], ["10:00", { calm: "weak" }], ["15:20", { joy: "strong" }], ["21:05", { calm: "medium" }]],
  27: [["09:10", { joy: "medium" }], ["19:45", { sadness: "weak", calm: "medium" }]],
  29: [["09:05", { calm: "medium" }], ["12:30", { joy: "medium", anxiety: "weak" }], ["16:50", { joy: "strong" }], ["20:10", { calm: "strong" }]],
};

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
    const date = sampleDate(day);
    const records = (SAMPLE_RECORDS_BY_DAY[day] || []).map(([time, selections]) => ({
      created_at: `${date}T${time}:00+09:00`,
      emotions: Object.entries(selections).map(([key, strength]) => ({
        key, strength, weight: SAMPLE_STRENGTH_WEIGHTS[strength],
      })),
    }));
    return { date, ...sampleChartAggregate(records) };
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

const SAMPLE_TODAY = sampleChartPeriod(SAMPLE_WEEK_END, SAMPLE_WEEK_END);
const SAMPLE_CHART = {
  today: {
    ...SAMPLE_TODAY,
    time_buckets: [
      { key: "early", label: "深夜", hours: "0:00–6:00" },
      { key: "morning", label: "朝", hours: "6:00–12:00" },
      { key: "afternoon", label: "昼", hours: "12:00–18:00" },
      { key: "night", label: "夜", hours: "18:00–24:00" },
    ].map((band, index) => {
      const records = SAMPLE_TODAY.summary.records.filter(record => {
        const hour = Number(record.created_at.slice(11, 13));
        return Math.floor(hour / 6) === index;
      });
      return { ...band, ...sampleChartAggregate(records) };
    }),
  },
  week: sampleChartPeriod(23, SAMPLE_WEEK_END),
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
    </View>
  );
}

function SharingSettingExample({ title, subtitle, enabled, home = false, testID, styles, colors }) {
  const label = home ? `ホーム。 ${title}、オン` : `${FOLLOWED_PERSON}のフォロー設定。 ${title}、${subtitle}`;

  return (
    <View testID={testID} accessible accessibilityRole="image" accessibilityLabel={label} pointerEvents="none">
      <View
        style={[styles.settingExample, home && styles.homeSettingExample]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {home && <Ionicons name="notifications-outline" size={18} color={colors.TEXT_SUBTLE} style={styles.settingIcon} />}
        <View style={styles.settingText}>
          <Text style={home ? styles.homeSettingTitle : styles.body}>{title}</Text>
          <Text style={home ? styles.homeSettingDescription : styles.settingDescription}>{subtitle}</Text>
        </View>
        <CocolonSwitch value={enabled} thumbColor={home && Platform.OS === "android" ? "#FFFFFF" : undefined} />
      </View>
    </View>
  );
}

function SharingSummary({ onAdvance, styles, colors }) {
  return (
    <View style={styles.stage}>
      <Text accessibilityRole="header" style={styles.title}>入力の公開範囲まとめ</Text>
      <Text style={styles.instruction}>
        ホームで書いた文章は、あなた自身の記録です。フォロワーに感情を届けるか、ピースにして文章を共有するかは、それぞれ自分で選べます。
      </Text>
      <View style={styles.sharingSection}>
        <Text accessibilityRole="header" style={styles.sharingSectionTitle}>１．誰にも見せない</Text>
        <Text style={styles.body}>
          ホームで「今回だけ感情通知を送らない」をオンにすると、その記録の感情通知は誰にも届きません。フォロワーがいないときも、入力は自分だけの記録として残ります。
        </Text>
        <SharingSettingExample title="今回だけ感情通知を送らない"
          subtitle="この記録の感情通知を、フォロワーにも送りません。" home enabled
          testID="emlis-tutorial-home-notification-example" styles={styles} colors={colors} />
      </View>
      <View style={[styles.sharingSection, styles.sharingSectionDivider]}>
        <Text accessibilityRole="header" style={styles.sharingSectionTitle}>２．感情だけ送る</Text>
        <Text style={styles.body}>
          「今回だけ感情通知を送らない」がオフのときは、フォロワーに選んだ感情とその強さだけが届きます。ホームで書いた文章は、送信されません。
        </Text>
        <Text style={styles.caption}>
          ※ フォローリストの「フォロワー」で相手の設定を開き、「感情通知」を「非公開」にすると、その人には通知が届きません。
        </Text>
        <SharingSettingExample title="感情通知" subtitle="非公開" enabled={false}
          testID="emlis-tutorial-follower-notification-example" styles={styles} colors={colors} />
      </View>
      <View style={[styles.sharingSection, styles.sharingSectionDivider]}>
        <Text accessibilityRole="header" style={styles.sharingSectionTitle}>３．文章を共有する</Text>
        <Text style={styles.body}>
          共有したい記録からピースを作り、内容を確認してEmlisに投稿すると、フォロワーが閲覧できます。ピースを画像にして、SNSで共有したり、メッセージで知り合いに送ったりすることもできます。
        </Text>
        <View testID="emlis-tutorial-sharing-post-example">
          <NexusPieceCard item={OWN_POST} />
        </View>
        <Image
          testID="emlis-tutorial-soft-paper-example"
          source={require("../../assets/tutorial/piece-soft-paper.png")}
          resizeMode="contain"
          style={styles.softPaperExample}
          accessible
          accessibilityLabel={OWN_POST.body}
        />
        <Text style={styles.caption}>
          ※ フォローリストの「フォロワー」で相手の設定を開き、「ピース投稿」を「非公開」にすると、その人にはEmlis内であなたのピース投稿が表示されません。
        </Text>
        <SharingSettingExample title="ピース投稿" subtitle="非公開" enabled={false}
          testID="emlis-tutorial-follower-post-example" styles={styles} colors={colors} />
      </View>
      <CocolonButton testID="emlis-tutorial-open-feature-list" onPress={onAdvance}>
        Emlisの機能一覧へ
      </CocolonButton>
    </View>
  );
}

export default function EmlisTutorialResults({ stage, onAdvance, report, setReport, chart, setChart,
  notificationPreview, setNotificationPreview }) {
  const { colors, themeName } = useTheme();
  const ui = useMemo(() => makeUiTokens(colors, themeName), [colors, themeName]);
  const styles = useMemo(() => makeStyles(colors, ui), [colors, ui]);
  const { period, selectedDay } = chart;
  const notificationsOpen = notificationPreview === "open";
  const weekOpen = period === "week";
  const sampleDayOpened = selectedDay === SAMPLE_DATE;
  const updateReport = changes => setReport(current => ({ ...current, ...changes }));

  if (stage === "sharingSummary") {
    return <SharingSummary onAdvance={onAdvance} styles={styles} colors={colors} />;
  }

  if (stage === "pieceCreate") {
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>ピースの作成</Text>
        <Text style={styles.instruction}>
          {"ホームで文章を入力したあと、「ピースの作成」を押すと、その文章をもとにピースを作れます。\n\n"}
          <Text style={{ fontWeight: "700" }}>あなたが誰かに見せたいと思った文章だけを、自分の欠片（ピース）としてEmlisに投稿したり、画像にして保存や共有したりできます。</Text>
          {"\n\n下に表示しているのは、先ほど入力した文章から作ったピースです。この画面では投稿の操作をご案内します。"}
        </Text>
        <View testID="emlis-tutorial-piece-body">
          <NexusPieceCard draft item={OWN_POST} />
        </View>
        <CocolonButton testID="emlis-tutorial-practice-post" onPress={() => {
          setNotificationPreview("unopened");
          onAdvance();
        }}>
          ピースとして投稿
        </CocolonButton>
      </View>
    );
  }

  if (stage === "notifications") {
    return (
      <View style={styles.stage}>
        <Text accessibilityRole="header" style={styles.title}>ピース</Text>
        {notificationPreview === "unopened" ? (
          <Text accessibilityLiveRegion="polite" style={styles.instruction}>
            {"ピース画面の「投稿」では、自分が投稿したピースと、自分がフォローしている人のピースを読めます。\n\n"}
            <Text style={{ fontWeight: "700" }}>あなたが投稿したピースを読めるのは、あなた自身と、あなたのフォロワーだけです。あなたをフォローしていない人には表示されません。</Text>
            {"\n\nこのチュートリアルでは、先ほど練習で投稿したピースと、架空のユーザー「かれん」の投稿を表示しています。\n\n次に「感情通知」を開いてみましょう。"}
          </Text>
        ) : notificationsOpen ? (
          <Text accessibilityLiveRegion="polite" style={styles.instruction}>
            {"あなたがフォローしている人がホームで文章を入力すると、"}
            <Text style={{ fontWeight: "700" }}>その人が選んだ感情とその強さだけが通知で届きます。</Text>
            {" 届いた内容は、この「感情通知」で確認できます。"}
          </Text>
        ) : (
          <Text accessibilityLiveRegion="polite" style={styles.instruction}>
            「投稿」に戻りました。自分の投稿と、かれんが公開したピースを読み返せます。
          </Text>
        )}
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
          </>
        ) : (
          <View testID="emlis-tutorial-post-feed">
            <NexusPieceCard item={OWN_POST} />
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
        updateReport={updateReport} onOpenPiece={onAdvance} />;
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
          period={period}
          onPeriodChange={(nextPeriod) => setChart({ period: nextPeriod, selectedDay: null })}
          selectedDate={selectedDay}
          onDateSelect={(date) => setChart((current) => ({ ...current, selectedDay: date }))}
          requireDateSelection
          sampleData={SAMPLE_CHART[period]}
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
    label: { ...ui.typography.button, color: colors.TEXT_ON_LIGHT, flexShrink: 1 },
    card: {
      gap: 12, padding: 16, borderWidth: 1, borderRadius: ui.radius.card,
      borderColor: colors.CARD_BORDER, backgroundColor: colors.FIELD_BG,
    },
    sharingSection: { gap: 12 },
    sharingSectionDivider: { paddingTop: 16, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.CARD_BORDER },
    sharingSectionTitle: { ...ui.typography.sectionTitle, color: colors.TEXT_ON_LIGHT },
    settingExample: {
      minHeight: 52, flexDirection: "row", alignItems: "center", gap: 12,
      paddingVertical: 8, paddingHorizontal: 16, borderRadius: ui.radius.md,
      borderWidth: 1, borderColor: colors.CARD_BORDER, backgroundColor: colors.FIELD_BG,
    },
    homeSettingExample: { ...ui.sectionFrame, backgroundColor: colors.BG_SILVER, borderRadius: 16, paddingHorizontal: 12 },
    settingIcon: { alignSelf: "flex-start", marginTop: 2 },
    settingText: { flex: 1, minWidth: 0 },
    settingDescription: { ...ui.typography.meta, color: colors.TEXT_SUBTLE },
    homeSettingTitle: { fontSize: 13, fontWeight: "700", color: colors.TEXT_ON_LIGHT },
    homeSettingDescription: { ...ui.typography.description, marginTop: 2, color: ui.text.description ?? colors.TEXT_SUBTLE },
    softPaperExample: {
      // Clear the bundled image's intrinsic height before fitting the preview.
      width: "100%", height: "auto", alignSelf: "center",
      maxWidth: SOFT_PAPER_EXAMPLE_MAX_WIDTH,
      maxHeight: SOFT_PAPER_EXAMPLE_MAX_WIDTH / SOFT_PAPER_EXAMPLE_RATIO,
      aspectRatio: SOFT_PAPER_EXAMPLE_RATIO,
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
    emotionLogRow: { gap: 10, paddingTop: 12, borderTopWidth: 1, borderColor: colors.CARD_BORDER },
    emotionLogName: { ...ui.typography.body, color: colors.TEXT_ON_LIGHT },
    emotionLogTime: { ...ui.typography.meta, color: colors.TEXT_SUBTLE },
    emotionLogBadgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
    emotionLogBadge: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: ui.radius.pill },
    emotionLogBadgeText: { ...ui.typography.description },
  });
}
