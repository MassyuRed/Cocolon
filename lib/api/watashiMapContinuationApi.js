import { apiGet } from '../apiClient';
import { SELF_STRUCTURE_WIRE } from '../compat/legacyWireContracts';

export const WATASHI_MAP_CONTINUATION_HEADERS = {
  'X-Watashi-Map-Continuation': 'v1',
  'X-Watashi-Map-Continuation-Items': 'v1',
  'X-Watashi-Map-Continuation-Status': 'v1',
};
const PAGE_SIZE = 8;
// The report can contain both additional relations and additional scenes.
const MAX_CONTINUATION_ITEMS = 48;
const invalid = () => new Error('analysis_map_continuation_invalid');
const text = value => typeof value === 'string' && !!value.trim();

export async function readWatashiMapContinuationPage(row, offset, owner, signal) {
  if (!Number.isSafeInteger(offset) || offset < 0 || offset >= MAX_CONTINUATION_ITEMS
    || offset % PAGE_SIZE !== 0) throw invalid();
  const params = new URLSearchParams({ offset: String(offset) });
  if (row.snapshot_month) params.set('month', row.snapshot_month.slice(0, 7));
  const data = await apiGet(`${SELF_STRUCTURE_WIRE.routes.reportDetailBase}/${row.id}/branches?${params}`, {
    expectedUserId: owner, signal, timeoutMs: 15000,
    headers: { ...WATASHI_MAP_CONTINUATION_HEADERS, 'X-Watashi-Map-Renderer': 'semantic.v3', 'Cache-Control': 'no-store' },
  });
  const projection = row.content_json.watashiMap;
  const { status, report_id, projection_of, items, offset: receivedOffset, next_offset } = data || {};
  if (status !== 'ok' || report_id !== row.id || projection_of !== projection.projection_of || offset !== receivedOffset
    || !Array.isArray(items) || !items.length || items.length > PAGE_SIZE
    || (next_offset !== null && (next_offset >= MAX_CONTINUATION_ITEMS || items.length !== PAGE_SIZE
      || next_offset !== offset + items.length))) {
    throw invalid();
  }
  const matchingAxis = refs => Array.isArray(refs) && refs.length > 0 && projection.overview.primary_structures.filter(
    structure => structure.node_refs.length === refs.length && structure.node_refs.every((ref, index) => ref === refs[index]),
  ).length === 1;
  const seen = new Set();
  for (const item of items) {
    if (!item || !matchingAxis(item.axis_node_refs) || !item.axis_node_refs.includes(item.from_ref)
      || typeof item.to_ref !== 'string' || !/^[nb][1-9]\d*$/.test(item.to_ref)
      || item.from_ref === item.to_ref || !text(item.title) || !text(item.label) || !text(item.description)) throw invalid();
    const relation = `${item.from_ref}:${item.to_ref}`;
    if (seen.has(relation)) throw invalid();
    seen.add(relation);
  }
  return { items, offset, previousOffset: offset > 0 ? offset - PAGE_SIZE : null, nextOffset: next_offset };
}
