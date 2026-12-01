import { apiGet, apiPatch, apiPost } from "../client";

export function getDeepInsight(options) {
  return apiGet("/deep-insight", options);
}

export function getDeepInsightHistory(cursor, options) {
  return apiGet(`/deep-insight/history?limit=30&cursor=${encodeURIComponent(cursor)}`, options);
}

export function getDeepInsightQuestion(questionId, options) {
  return apiGet(`/deep-insight/questions/${encodeURIComponent(questionId)}`, options);
}

export function requestDeepInsightQuestion(lane, theme, options) {
  const payload = lane === "theme" ? { lane, theme } : { lane };
  return apiPost("/deep-insight/questions", payload, { ...options, timeoutMs: 140000 });
}

export function saveDeepInsightAnswer(questionId, answerText, options) {
  // Allow the answer write and an acknowledgement check, plus authentication.
  return apiPost("/deep-insight/answers", { question_id: questionId, answer_text: answerText },
    { ...options, timeoutMs: 30000 });
}

export function updateDeepInsightThemeNotification(enabled, options) {
  return apiPatch("/deep-insight/theme-notification", { enabled }, options);
}
