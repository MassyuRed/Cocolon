export const PANEL_MIN_HEIGHT = 690;

export const SELF_STRUCTURE_HISTORY_FETCH_LIMIT = 200;

export const ROUTE_HOME = "home";
export const ROUTE_SELF_STRUCTURE = "selfStructure";
export const ROUTE_INPUT_HISTORY = "inputHistory";
export const ROUTE_SELF_REPORT_HISTORY = "selfReportHistory";
export const ROUTE_SELF_REPORT_VIEW = "selfReportView";
export const ROUTE_SELF_REPORT_GENERATE = "selfReportGenerate";

// Older notifications still name the daily, weekly and monthly reports.
export function isAnalysisReportType(type) {
  return ["daily", "weekly", "monthly"].includes(String(type || "").trim().toLowerCase());
}

export function parseLooseIsoDate(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;

  let normalized = raw;
  if (/^\d{4}-\d{2}-\d{2} \d/.test(normalized)) {
    normalized = normalized.replace(" ", "T");
  }
  if (!(/[zZ]$/.test(normalized) || /[+-]\d{2}:\d{2}$/.test(normalized))) {
    normalized = `${normalized}Z`;
  }

  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

export function resolveSelfStructureUpdatedAt(item) {
  if (!item || typeof item !== "object") return null;
  return item.generated_at || item.updated_at || item.period_end || item.created_at || null;
}

export function formatLatestUpdateLabel(value) {
  const date = parseLooseIsoDate(value);
  if (!date) return "最新更新日：--";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `最新更新日：${year}/${month}/${day}`;
}

export function normalizeSelfStructureMode(mode) {
  const value = String(mode || "").trim().toLowerCase();
  if (value === "light") return "light";
  if (value === "deep" || value === "structural") return "deep";
  return "standard";
}

export function isAnalysisMenuRoute(route) {
  return (
    route === ROUTE_HOME ||
    route === ROUTE_SELF_STRUCTURE ||
    route === ROUTE_INPUT_HISTORY
  );
}
