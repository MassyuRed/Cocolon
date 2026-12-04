import { guideTermsJa } from "./termsJa";
import { PREMIUM_UI_ENABLED } from "../lib/subscriptionUiAvailability";
import { WATASHI_MAP_PAID_NOTICE } from "../components/selfStructure/watashiMapAccessPolicy";
import { CATEGORY_OPTIONS } from "../screens/input/inputOptions";

const paidPlans = PREMIUM_UI_ENABLED ? "Plus・Premium" : "Plus";

export function normalizeGuideScreenId(raw) {
  const source = String(raw || "").trim();
  if (!source) return "unknown";

  const lower = source.toLowerCase();

  if (lower === "home" || lower === "input" || lower.includes("input")) {
    return "home";
  }
  if (lower === "analysis" || lower.includes("analysis")) {
    return "analysis";
  }
  if (
    lower === "piece" ||
    lower.includes("piece") ||
    lower === "nexus" ||
    lower.includes("nexus")
  ) {
    return "piece";
  }
  if (
    lower === "emotionlog" ||
    lower === "emotion_log" ||
    lower === "emotion-log" ||
    lower.includes("emotionlog") ||
    lower.includes("emotion_log") ||
    lower.includes("emotion-log")
  ) {
    return "emotionlog";
  }

  return lower;
}

export const guidesJa = Object.freeze({
  home: {
    title: "感情入力",
    blocks: [
      {
        type: "h2",
        text: "気持ちや出来事を記録する",
      },
      {
        type: "ul",
        items: [
          "ホームの [[term:emotion_input|感情入力]] では、「考えたこと・感じたこと」に自分の思いや受け取り方を書いて保存します。起きたことや自分がしたことも残したい場合は、「出来事・行動」に書き添えられます。",
          "喜び・悲しみ・怒り・不安・平穏から当てはまる感情を複数選べます。それぞれの強さは弱・中・強から選びます。自分についての気づきを残すときは [[term:self_insight_mode|自己理解]] を単独で選べます。",
          `[[term:content_category|内容カテゴリ]] は${CATEGORY_OPTIONS.join("・")}から1つ以上選びます。「この内容でOK」で保存します。「入力履歴」では、保存した記録を全期間見返せます。`,
        ],
      },
      {
        type: "h2",
        text: "Emlisからの応答と問い",
      },
      {
        type: "ul",
        items: [
          "Emlisは、保存した記録から読み取った気持ちや気づきに沿って言葉を返します。用意できた [[term:emlis_reply|Emlisからの応答]] は「入力履歴」からも読めます。",
          PREMIUM_UI_ENABLED
            ? "今回の記録について確認したいことがあるとき、Emlisから一問ずつ問いが届きます。1件の記録につきPlusは最大1問、Premiumは最大3問です。FreeではEmlisの応答のみを受け取れます。"
            : "Plusでは、今回の記録について確認したいことがあるとき、1件の記録につき最大1問が届きます。FreeではEmlisの応答のみを受け取れます。",
          "答えると、その言葉を踏まえた応答が届きます。「今回はスキップ」を選ぶと、答えずに応答を受け取れます。",
        ],
      },
    ],
  },
  analysis: {
    title: "分析",
    blocks: [
      {
        type: "h2",
        text: "こころグラフ",
      },
      {
        type: "p",
        text: "[[term:emotion_analysis|こころグラフ]] は「今日・週・月」で切り替えます。「今日の感情」で当日の内訳、週の点で感情を記録した日、月のカレンダーで感情の並びを見られます。日付をタップすると、記録した時刻と感情の強さが分かります。全プランで記録の全期間を見返せます。",
      },
      {
        type: "p",
        text: "日付の内訳から「こころグラフをPDF保存」を開き、開始日と終了日を選ぶと、その期間をPDFで保存できます。両方の日付を含め、31日間まで選べます。",
      },
      {
        type: "h2",
        text: "わたしマップ",
      },
      {
        type: "p",
        text: `${PREMIUM_UI_ENABLED ? "有料プラン" : "Plus"}の [[term:self_analysis|わたしマップ]] では、自分が何を大切にして場面ごとにどう選んできたかを、記録をもとに振り返れます。関連する図があるときは、本文の下に表示されます。図の項目や関係を押すと、詳しい説明が開きます。保存されたすべての月次マップを見返せます。`,
      },
      {
        type: "p",
        text: "「わたしマップをPDF保存」から、表示中のマップの本文と図を保存・共有できます。見比べる画面では「当時のマップのPDF」「現在のマップのPDF」をそれぞれ選べます。",
      },
      {
        type: "note",
        text: WATASHI_MAP_PAID_NOTICE,
      },
      ...(PREMIUM_UI_ENABLED ? [
        {
          type: "h2",
          text: "もしもルート",
        },
        {
          type: "p",
          text: "今のわたしマップの図で、考えたい項目や関係を開き、「この分岐を考える」を選びます。別の選択をした場合に考えられる条件を見比べ、気になる案は「この方向を保存」で残せます。",
        },
        {
          type: "note",
          text: "もしもルートはPremiumプラン限定です。",
        },
      ] : []),
    ],
  },
  piece: {
    title: "ピース",
    blocks: [
      {
        type: "h2",
        text: "ピースを作って行き先を選ぶ",
      },
      {
        type: "ul",
        items: [
          "Emlisからの応答画面で「ピースの作成」を押すと、保存した記録をもとにした [[term:piece|ピース]] の文章が開きます。",
          "PlusでEmlisの問いに答えたあとは、応答画面の「この回答を含めてピースを作成」から、回答も使ったピースを作れます。",
          "本文を確認し、Emlisで分け合うときは「Emlisに投稿」を選び、公開先を確認します。",
          "画像にするなら「画像化する」を選びます。新しく作る画像は縦長の9:16です。「画像編集」で配色などを整え、「共有」を押すと端末の共有画面が開きます。Freeでは「ソフトペーパー」「静かな夜」の2色から選べます。",
        ],
      },
      {
        type: "note",
        text: PREMIUM_UI_ENABLED
          ? "Plus・Premiumプランでは、選べる配色が増え、書体と文字の配置、ロゴの表示を変更できます。文字サイズは「標準」「小さい」から選べます。Plusでは、文字を左・中央・右に揃え、背景を単色・小さな水玉・細い斜めストライプ・小花から選べます。Premiumでは文字色や、グラデーションなどの背景表現、枠、飾りも変更できます。"
          : "Plusプランでは、選べる配色が増え、書体をゴシック・明朝から選べます。文字サイズは「標準」「小さい」から選べます。文字は左・中央・右に揃えられます。背景は単色・小さな水玉・細い斜めストライプ・小花から選べます。ロゴの表示も変更できます。",
      },
      {
        type: "h2",
        text: "投稿履歴を開く",
      },
      {
        type: "p",
        text: "ピース画面のタブを横にスライドし、右端の「履歴」を選ぶと、現在投稿しているピースを見返せます。「投稿」と「履歴」では、自分のピースの「▽」を押し、「画像化」で画像編集を開けます。「削除」を選ぶと、削除する前に確認が表示されます。",
      },
      {
        type: "note",
        text: `Freeでは画像化が月5件までで、毎月1日（日本時間）に利用件数がリセットされます。${paidPlans}では画像化の件数は無制限です。`,
      },
    ],
  },
  emotionlog: {
    title: "フォロー機能",
    blocks: [
      {
        type: "h2",
        text: "フォローする",
      },
      {
        type: "ul",
        items: [
          "設定の「アカウント」にある「ID検索」に、相手から共有されたユーザーIDを入力します。検索結果から相手のアカウントを開き、「フォローする」を押します。",
          "相手が [[term:private_account|フォロー申請]] を「申請必要」にしている場合は、相手の承認後にフォローできます。自分の承認設定は、設定の「アカウント」で「フォロー申請」から変更できます。",
          "自分のフォローリストは、設定の「アカウント」で「フォロー数」か「フォロワー数」を押すと開けます。",
        ],
      },
      {
        type: "h2",
        text: "ピースの投稿を見る・投稿する",
      },
      {
        type: "ul",
        items: [
          "ピース画面の「投稿」では、自分が投稿したピースと、フォロー中の人があなたに公開したピースを読めます。",
          "ピースの本文を確認した画面で「Emlisに投稿」を押し、公開先を確認します。自分と、投稿の公開を許可したフォロワーが読めます。ピース画面の「履歴」から詳細を開くと、公開を取り消せます。",
        ],
      },
      {
        type: "h2",
        text: "感情通知を受け取る・送る",
      },
      {
        type: "ul",
        items: [
          "フォロー中の人から感情通知が届くと、ピース画面の「[[term:emotion_log|感情通知]]」で感情・強さ・時刻を確認できます。メモ本文は本人の記録に残ります。",
          "自分の感情通知は、公開を許可し、受け取る設定もオンにしているフォロワーに届きます。その記録だけ止めたいときは、ホームで「[[term:emotion_notifications|今回だけ感情通知を送らない]]」をオンにします。",
        ],
      },
      {
        type: "h2",
        text: "相手ごとの設定",
      },
      {
        type: "ul",
        items: [
          "フォローリストの「フォロー中」で相手の歯車を押すと、「感情通知を受け取る」をオン・オフにできます。",
          "「フォロワー」で相手の歯車を押すと、自分のピース投稿と感情通知をその相手に公開するか、それぞれ設定できます。",
        ],
      },
      {
        type: "h2",
        text: "通報・ブロック",
      },
      {
        type: "ul",
        items: [
          "ピース画面の「投稿」で相手の投稿にある「投稿を通報」、または相手のアカウント画面の「ユーザーを通報」から、理由を選んで送信できます。",
          "相手の投稿やアカウント画面で「ブロックする」を選び、確定すると、フォロー関係が解除され、お互いの投稿や感情通知が表示されなくなります。",
          "ブロックを解除するには、設定の「その他」にある「ブロックしたユーザー」を開きます。",
        ],
      },
    ],
  },
  unknown: {
    title: "ガイド",
    blocks: [
      {
        type: "p",
        text:
          "この画面のガイドはまだ準備中です。今後のアップデートで内容を追加します。",
      },
    ],
  },
});

export function getGuideContent(screenIdRaw) {
  const screenId = normalizeGuideScreenId(screenIdRaw);
  return guidesJa[screenId] || guidesJa.unknown;
}

export function getKnownGuideTermIds() {
  return Object.keys(guideTermsJa);
}
