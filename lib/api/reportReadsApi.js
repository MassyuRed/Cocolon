import { apiGet } from "../apiClient";

const REPORT_READ_STATUS_CHUNK_SIZE = 60;

export async function fetchMapReadIds(reportIds, options) {
  const ids = Array.from(new Set(reportIds.filter(Boolean)));
  const readIds = new Set();
  for (let i = 0; i < ids.length; i += REPORT_READ_STATUS_CHUNK_SIZE) {
    const query = ids.slice(i, i + REPORT_READ_STATUS_CHUNK_SIZE)
      .map(id => `report_ids=${encodeURIComponent(id)}`).join("&");
    const result = await apiGet(`/report-reads/status?${query}`, options);
    if (!Array.isArray(result?.read_ids)) throw new Error("Invalid Watashi Map read status");
    result.read_ids.forEach(id => readIds.add(String(id)));
  }
  return readIds;
}
