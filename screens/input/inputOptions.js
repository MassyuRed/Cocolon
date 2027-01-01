export const SELF_INSIGHT = "自己理解";

export const VALID_STRENGTHS = new Set(["weak", "medium", "strong"]);

// 感情ボタンの順序（列数は表示幅と文字サイズに合わせる）
export const EMOTION_ROWS = Object.freeze([
  Object.freeze(["喜び", "悲しみ", "怒り"]),
  Object.freeze(["不安", "平穏", SELF_INSIGHT]),
]);

export const CATEGORY_OPTIONS = Object.freeze([
  "生活",
  "仕事",
  "趣味",
  "人間関係",
  "恋愛",
  "健康",
  "学習",
  "価値観",
  "人生",
]);

export const INPUT_TUTORIAL_STEP_START = 2;
export const INPUT_TUTORIAL_STEP_END = 7;

const MEMO_LIMITS = Object.freeze({ memo: 3000, memoAction: 300 });

// Match the Web editor and API without rewriting a restored draft or interrupting IME input.
export function memoUsage(field, value) {
  const limit = MEMO_LIMITS[field];
  const count = Array.from(value.replace(/\r\n?/g, "\n")).length;
  return { count, limit, excess: Math.max(0, count - limit) };
}
