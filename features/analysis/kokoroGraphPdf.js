import { EMOTION_COLORS } from "../../ui/emotionColors";
import { buildAnalysisPdfDocument, escapePdfText, renderAnalysisPdfPageHeader } from "./analysisPdfDocument";

const DAY = 86400000;
const JST_OFFSET = 9 * 3600000;
const STRENGTHS = [
  { key: "weak", label: "弱", weight: 1 },
  { key: "medium", label: "中", weight: 2 },
  { key: "strong", label: "強", weight: 3 },
];
const STATUS_LABELS = { ok: "記録あり", no_observation: "記録なし", outside_history: "閲覧範囲外" };
const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"];
const asInstant = value => typeof value === "string" && /T.*(?:[+-]\d{2}:\d{2}|Z)$/.test(value)
  ? Date.parse(value) : NaN;
const asDate = instant => new Date(instant).toISOString().slice(0, 10);
const dateUtc = date => Date.parse(`${date}T00:00:00Z`);
const shortDate = date => `${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}`;
const jstTime = instant => new Date(instant + JST_OFFSET).toISOString().slice(11, 16);
const jstDate = instant => asDate(instant + JST_OFFSET);
const isDate = date => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  Number.isFinite(dateUtc(date)) && asDate(dateUtc(date)) === date;

export const kokoroReportMonth = date => isDate(date) ? `${date.slice(0, 7)}-01` : null;
export const formatKokoroReportDate = date => isDate(date)
  ? `${date.slice(0, 4)}年${Number(date.slice(5, 7))}月${Number(date.slice(8, 10))}日` : "";
export const lastKokoroReportDate = startDate => isDate(startDate) ? asDate(dateUtc(startDate) + 30 * DAY) : null;

export function kokoroReportAvailability(data) {
  const minDate = data?.available_start_date;
  const maxDate = data?.available_end_date;
  if (!isDate(maxDate) || (minDate !== null && (!isDate(minDate) || minDate > maxDate))) return null;
  return { minDate, maxDate };
}

// A date-range export has its own digest. Period digests identify changes in the
// server's observed windows, even when the phone has no local edit notification.
export function kokoroReportSourceRevision({ startDate, endDate }, periods) {
  if (!startDate || !endDate || !periods) return "";
  const overlapping = [];
  for (const period of ["today", "week", "month"]) {
    const current = periods[period];
    if (!current?.revision || !isDate(current.start_date)) continue;
    const first = current.start_date;
    const last = period === "month" ? asDate(Date.UTC(Number(first.slice(0, 4)), Number(first.slice(5, 7)), 0)) :
      period === "week" ? asDate(dateUtc(first) + 6 * DAY) : first;
    const key = `${period}:${first}:${current.revision}`;
    if (first <= startDate && endDate <= last) return key;
    if (first <= endDate && startDate <= last) overlapping.push(key);
  }
  return overlapping.join("|");
}

export function initialKokoroReportRange(date, { minDate, maxDate }) {
  const month = kokoroReportMonth(date);
  if (!month) return { startDate: null, endDate: null };
  const following = new Date(dateUtc(month));
  following.setUTCMonth(following.getUTCMonth() + 1);
  const lastDay = asDate(following.getTime() - DAY);
  return {
    startDate: minDate && minDate > month ? minDate : month,
    endDate: maxDate < lastDay ? maxDate : lastDay,
  };
}

export function isKokoroReportRange({ startDate, endDate }, { minDate, maxDate }) {
  return isDate(startDate) && isDate(endDate) && (!minDate || startDate >= minDate) &&
    endDate >= startDate && endDate <= maxDate && endDate <= lastKokoroReportDate(startDate);
}

const emptyCounts = () => EMOTION_COLORS.map(() => STRENGTHS.map(() => 0));

function buildDay(item, day, firstReadable, readAt) {
  const date = asDate(day);
  const status = day + DAY <= firstReadable ? "outside_history" : item?.input_count ? "ok" : "no_observation";
  const partial = day < firstReadable && firstReadable < day + DAY;
  if (item?.status !== status || !!item.partial_history !== partial || !Array.isArray(item.records) ||
      item.records.length !== item.input_count || (status !== "ok" && item.records.length !== 0)) return null;

  const records = [];
  const weights = EMOTION_COLORS.map(() => 0);
  for (const record of item.records) {
    const instant = asInstant(record?.created_at);
    if (!Number.isFinite(instant) || instant > readAt || jstDate(instant) !== date ||
        instant + JST_OFFSET < firstReadable || !Array.isArray(record.emotions) || !record.emotions.length) return null;
    const selections = EMOTION_COLORS.map(() => null);
    for (const selection of record.emotions) {
      const emotion = EMOTION_COLORS.findIndex(item => item.key === selection?.key);
      const strength = STRENGTHS.findIndex(item => item.key === selection?.strength);
      if (emotion < 0 || strength < 0 || selections[emotion] !== null || selection.weight !== STRENGTHS[strength].weight) return null;
      selections[emotion] = strength;
      weights[emotion] += selection.weight;
    }
    records.push({ instant, selections });
  }
  if (EMOTION_COLORS.some(({ key }, index) => item.emotion_weights?.[key] !== weights[index])) return null;
  records.sort((a, b) => a.instant - b.instant);
  return { date, status, partial, records };
}

function countSelections(days) {
  const counts = emptyCounts();
  for (const day of days) {
    for (const record of day.records) {
      record.selections.forEach((strength, emotion) => {
        if (strength !== null) counts[emotion][strength] += 1;
      });
    }
  }
  return counts;
}

export function buildKokoroGraphReport(data, range) {
  const availability = kokoroReportAvailability(data);
  const { startDate, endDate } = range;
  if (!availability || !isKokoroReportRange(range, availability) ||
      data.version !== "kokoro.weather.live.v1" || data.period !== "month" ||
      data.start_date !== startDate || data.end_date !== endDate || !Array.isArray(data.items) ||
      !data.items.every(item => isDate(item?.date))) return null;
  const start = dateUtc(startDate);
  const end = dateUtc(endDate);
  const readAt = asInstant(data.read_at);
  const historyStart = asInstant(data.history_start);
  if (!Number.isFinite(readAt) || !Number.isFinite(historyStart)) return null;
  const observedDate = dateUtc(jstDate(readAt));
  const firstReadable = historyStart + JST_OFFSET;
  if (availability.maxDate !== asDate(observedDate) || end > observedDate ||
      firstReadable < start || firstReadable >= end + DAY || historyStart > readAt) return null;

  const items = new Map(data.items.map(item => [item.date, item]));
  if (items.size !== data.items.length || items.size !== (end - start) / DAY + 1) return null;
  const days = [];
  for (let day = start; day <= end; day += DAY) {
    const modeled = buildDay(items.get(asDate(day)), day, firstReadable, readAt);
    if (!modeled) return null;
    days.push(modeled);
  }
  const inputCount = days.reduce((total, day) => total + day.records.length, 0);
  const recordedDays = days.filter(day => day.status === "ok").length;
  const counts = countSelections(days);
  if (data.summary?.input_count !== inputCount || data.summary?.recorded_days !== recordedDays ||
      EMOTION_COLORS.some(({ key }, index) => data.summary.emotion_weights?.[key] !==
        counts[index].reduce((total, count, strength) => total + count * STRENGTHS[strength].weight, 0))) return null;

  const startWeekday = (new Date(start).getUTCDay() + 6) % 7;
  const weeks = [];
  for (let index = 0; index < days.length;) {
    const week = days.slice(index, index + (index === 0 ? 7 - startWeekday : 7));
    weeks.push({ days: week, counts: countSelections(week) });
    index += week.length;
  }
  const coverage = `${formatKokoroReportDate(jstDate(historyStart))}${firstReadable % DAY ? ` ${jstTime(historyStart)}` : ""} - ` +
    `${formatKokoroReportDate(endDate)}${observedDate === end ? ` ${jstTime(readAt)}` : ""}`;
  return {
    startDate, endDate, days, weeks, startWeekday, counts, inputCount, recordedDays, coverage,
    range: `${formatKokoroReportDate(startDate)} - ${formatKokoroReportDate(endDate)}`,
    partialHistory: firstReadable > start,
  };
}

const REPORT_STYLE = `
  @page { margin: 13mm; }
  body { padding: 0; font-size: 12px; line-height: 1.45; }
  .pdf-header { padding-bottom: 9px; margin-bottom: 12px; }
  h1 { font-size: 25px; }
  .pdf-subtitle { font-size: 12px; }
  .kokoro-report h2 { font-size: 17px; margin-bottom: 6px; }
  .kokoro-report .totals { color: #173b33; font-weight: bold; margin: 0 0 9px; }
  .kokoro-report .trend { margin-bottom: 13px; }
  .kokoro-report .trend svg { display: block; width: 100%; height: auto; }
  .kokoro-report .trend-grid { stroke: #a8afab; stroke-width: 0.6; }
  .kokoro-report .trend-emotion { fill: #151917; font-size: 13px; font-weight: bold; }
  .kokoro-report .trend-label { fill: #303935; font-size: 11px; }
  .kokoro-report .trend-line { fill: none; stroke: #202824; stroke-width: 1.6; stroke-linejoin: round; }
  .kokoro-report .trend-point { fill: #151917; stroke: white; stroke-width: 0.8; }
  .kokoro-report table { width: 100%; border-collapse: collapse; margin: 6px 0 10px; font-size: 11px; table-layout: fixed; }
  .kokoro-report th, .kokoro-report td { border: 1px solid #d7e2dd; padding: 4px; vertical-align: top; }
  .kokoro-report tr { break-inside: avoid; page-break-inside: avoid; }
  .kokoro-report th { background: #edf5f1; color: #174f42; text-align: left; }
  .kokoro-report td, .kokoro-report th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .kokoro-report .calendar td { height: 26px; padding: 3px; line-height: 1.18; }
  .kokoro-report .calendar-emotions { font-size: 9px; margin-top: 2px; }
  .kokoro-report .outside_history { color: #53656a; background: #f4f6f6; }
  .kokoro-report .calendar .ok { background: #e7f5ef; color: #173b33; }
  .kokoro-report .status, .kokoro-report .subtitle { color: #435a55; font-size: 10px; margin-bottom: 5px; }
  .kokoro-report .weekly td { text-align: right; font-variant-numeric: tabular-nums; }
  .kokoro-report .weekly th:first-child { width: 20%; }
  .kokoro-report .weekly th { padding: 4px; }
  .kokoro-report .detail-page { page-break-before: always; break-before: page; }
  .kokoro-report .detail-header { padding-bottom: 7px; border-bottom: 1px solid #a8afab; margin-bottom: 11px; }
  .kokoro-report .detail-title { font-size: 17px; font-weight: bold; margin: 0 0 2px; }
  .kokoro-report .detail-header p:last-child { margin: 0; }
  .kokoro-report .chronology { margin-top: 12px; }
  .kokoro-report .day-entries { margin-top: 5px; font-size: 12px; }
  .kokoro-report .day-entries thead { display: table-header-group; }
  .kokoro-report .day-entries th:first-child { width: 23%; }
  .kokoro-report .day-entries th:nth-child(2) { width: 11%; }
  .kokoro-report .day-entries td { border-left: 0; border-right: 0; }
  .kokoro-report .choice { white-space: nowrap; padding-right: 10px; font-size: 11px; }
  .kokoro-report .dot { padding-right: 3px; font-size: 8px; }
`;

const emotionStyle = ({ color }) => `<span class="dot" style="color:${color}" aria-hidden="true">●</span>`;

function renderEmotionTrend(days) {
  const width = 650;
  const left = 75;
  const right = 638;
  const column = (right - left) / days.length;
  const lane = 53;
  const axis = EMOTION_COLORS.length * lane + 4;
  const x = day => (left + (day + 0.5) * column).toFixed(2);
  const y = (emotion, strength) => emotion * lane + 11 + (2 - strength) * 15;
  const last = days.length - 1;
  const timeLabels = days.map(({ date }, index) => (
    days.length <= 12 || index === 0 || index === last || (index % 7 === 0 && index < last - 2)
      ? `<text class="trend-label" x="${x(index)}" y="${axis + 24}" text-anchor="middle">${shortDate(date)}</text>` : ""
  )).join("");
  const recordMarks = days.map(({ status }, index) => {
    const position = x(index);
    return status === "outside_history"
      ? `<text class="trend-label" x="${position}" y="${axis + 4}" text-anchor="middle">×</text>`
      : `<circle cx="${position}" cy="${axis}" r="2.8" stroke="#303935" fill="${status === "ok" ? "#303935" : "white"}"/>`;
  }).join("");
  const emotions = EMOTION_COLORS.map(({ label }, emotion) => {
    const maximums = days.map(({ records }) => records.reduce(
      (strongest, record) => Math.max(strongest, record.selections[emotion] ?? -1), -1));
    const grid = STRENGTHS.map(({ label }, strength) => {
      const level = y(emotion, strength);
      return `<line class="trend-grid" x1="${left}" x2="${right}" y1="${level}" y2="${level}"/>
        <text class="trend-label" x="${left - 7}" y="${level + 4}" text-anchor="end">${label}</text>`;
    }).join("");
    const line = maximums.map((strength, index) => strength < 0 ? "" :
      `${maximums[index - 1] >= 0 ? "L" : "M"}${x(index)},${y(emotion, strength)}`).join(" ").trim();
    const points = maximums.map((strength, index) => strength < 0 ? "" :
      `<circle class="trend-point" cx="${x(index)}" cy="${y(emotion, strength)}" r="4.1">
        <title>${days[index].date} ${label}・${STRENGTHS[strength].label}</title></circle>`).join("");
    return `<g><text class="trend-emotion" x="1" y="${y(emotion, 1) + 4}">${label}</text>
      ${grid}${line ? `<path class="trend-line" d="${line}"/>` : ""}${points}</g>`;
  }).join("");
  return `<section class="trend pdf-block">
    <h2>感情ごとの強さの推移</h2>
    <p class="subtitle">点は、その日に本人が選んだ感情ごとの最も強い記録です。同じ感情の記録がある連続した日だけを線で結んでいます。</p>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${axis + 31}" role="img" aria-labelledby="trend-title">
      <title id="trend-title">本人が選んだ感情別の日ごとの強さ</title>
      ${emotions}<text class="trend-label" x="1" y="${axis + 4}">記録の有無</text>${recordMarks}${timeLabels}
    </svg>
    <p class="subtitle">● 記録あり　○ 記録なし　× 閲覧範囲外（日付は日本時間）。●の日に点がない感情は、その日の記録で選ばれていません。</p>
  </section>`;
}

const monthCells = days => days.map(day => {
  if (!day) return "<td></td>";
  const emotions = EMOTION_COLORS.filter((_emotion, index) => day.records.some(record => record.selections[index] !== null));
  const label = day.records.length ? `${day.records.length}件` : STATUS_LABELS[day.status];
  return `<td class="${day.status}"><b>${shortDate(day.date)}</b><br><span class="status">${label}${day.partial ? "（一部）" : ""}</span>`
    + (emotions.length ? `<div class="calendar-emotions">${emotions.map(emotion => emotion.label).join("・")}</div>` : "") + "</td>";
}).join("");

function renderDailyEntries(entries, continued) {
  const heading = `日ごとの記録${continued ? "（続き）" : ""}`;
  if (!entries.length) return `<div class="chronology"><h2>${heading}</h2><p>集計範囲内に感情の記録はありません。</p></div>`;
  const firstDate = entries[0].day.date;
  const lastDate = entries[entries.length - 1].day.date;
  const range = firstDate === lastDate ? formatKokoroReportDate(firstDate)
    : `${formatKokoroReportDate(firstDate)} - ${formatKokoroReportDate(lastDate)}`;
  const rows = entries.map(({ day, record }) => {
    const selections = EMOTION_COLORS.map((emotion, index) => {
      const value = record.selections[index];
      return value === null ? "" : `<span class="choice">${emotionStyle(emotion)}${emotion.label}・${STRENGTHS[value].label}</span>`;
    }).join("");
    return `<tr><td>${formatKokoroReportDate(day.date)}${day.partial ? "（一部）" : ""}</td>
      <td><time>${jstTime(record.instant)}</time></td><td>${selections}</td></tr>`;
  }).join("");
  return `<div class="chronology">
    <h2>${heading}</h2><p class="subtitle">このページの記録 ${range}（日本時間）</p>
    <table class="day-entries"><thead><tr>
      <th scope="col">日付</th><th scope="col">時刻</th><th scope="col">感情と強さ</th>
    </tr></thead><tbody>${rows}</tbody></table>
  </div>`;
}

export function buildKokoroGraphReportHtml(report) {
  const { range, coverage, weeks } = report;
  const title = "こころグラフ｜感情記録";
  const names = EMOTION_COLORS.map(emotion => `<th scope="col">${emotionStyle(emotion)}${emotion.label}</th>`).join("");
  const calendar = weeks.map((week, index) => {
    const prefix = index === 0 ? Array(report.startWeekday).fill(null) : [];
    const cells = [...prefix, ...week.days];
    return `<tr>${monthCells([...cells, ...Array(7 - cells.length).fill(null)])}</tr>`;
  }).join("");
  const weekly = weeks.map(week => {
    const first = shortDate(week.days[0].date);
    const range = week.days.length === 1 ? first : `${first} - ${shortDate(week.days[week.days.length - 1].date)}`;
    const available = week.days.some(day => day.status === "ok" || day.status === "no_observation");
    return `<tr><th scope="row">${range}</th>${week.counts.map(count => `<td>${available ? count.join(" / ") : "—"}</td>`).join("")}</tr>`;
  }).join("");
  const weeklyDetails = `<section class="pdf-block">
    <h2>週ごとの感情と強さ</h2>
    <p class="subtitle">各欄の順番は「弱 / 中 / 強」です。1件で複数選んだ感情は、それぞれ1回と数えています。</p>
    <table class="weekly"><thead><tr><th scope="col">期間（月曜始まり）</th>${names}</tr></thead><tbody>${weekly}</tbody></table>
    <p class="subtitle">記録なしは閲覧できる範囲で対象の記録がなかった日です。閲覧範囲外とこれからの日は集計していません。</p>
  </section>`;
  const totals = report.counts.map(count => `<td>${count.join(" / ")}</td>`).join("");
  const totalsTable = `<table class="weekly"><thead><tr><th scope="col">期間の合計</th>${names}</tr></thead>
    <tbody><tr><th scope="row">感情を選んだ回数<br><span class="subtitle">弱 / 中 / 強</span></th>${totals}</tr></tbody></table>`;
  const totalsOnDetailPage = weeks.length === 6 && report.inputCount > 0;
  const entries = report.days.flatMap(day => day.records.map(record => ({ day, record })));
  // Reserve room for the six-row calendar on the overview, and for any tables
  // preceding the first set of individual records. Continuations use the rest.
  const firstDetailPageSize = totalsOnDetailPage ? 19 : 22;
  const continuationPageSize = 32;
  const pages = [entries.slice(0, firstDetailPageSize)];
  for (let offset = firstDetailPageSize; offset < entries.length; offset += continuationPageSize) {
    pages.push(entries.slice(offset, offset + continuationPageSize));
  }
  const compact = entries.length === 0 || (report.days.length === 1 && entries.length <= 4);
  const details = pages.map((page, index) => {
    const weeklySection = index === 0 ? (totalsOnDetailPage ? totalsTable : "") + weeklyDetails : "";
    const chronology = renderDailyEntries(page, index !== 0);
    if (compact) return weeklySection + chronology;
    return `<section class="detail-page">
      ${renderAnalysisPdfPageHeader(`<p class="detail-title">${title}</p>
        <p class="subtitle">対象期間 ${range}（日本時間）</p>`, "detail-header")}
      ${weeklySection}${chronology}
    </section>`;
  }).join("");
  return buildAnalysisPdfDocument({ title, subtitle: `${range}（日本時間）`, contentStyles: REPORT_STYLE, contentHtml: `
    <div class="kokoro-report">
      <h2>期間の全体像</h2>
      <p class="totals">対象${report.days.length}日間・記録あり${report.recordedDays}日・${report.inputCount}件</p>
      <p class="subtitle">集計対象 ${escapePdfText(coverage)}（日本時間）</p>
      <p class="subtitle">Emlisのこころグラフに本人が記録した感情と強さをまとめています。</p>
      ${report.inputCount ? renderEmotionTrend(report.days) : ""}
      ${report.days.length > 1 ? `<table class="calendar"><thead><tr>${WEEKDAYS.map(value =>
        `<th scope="col">${value}</th>`).join("")}</tr></thead><tbody>${calendar}</tbody></table>` : ""}
      ${totalsOnDetailPage ? "" : totalsTable}
      ${details}
    </div>` });
}
