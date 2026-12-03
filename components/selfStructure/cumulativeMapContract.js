const { readWatashiMapV2Projection } = require('./watashiMapV2Contract');
const { readSemanticMapProjection } = require('./semanticMapContract');

function checkedMapAccess(data) {
  const tier = data?.map_subscription_tier;
  const scoped = data?.map_plan_scoped;
  if ((tier != null && !['free', 'plus', 'premium'].includes(tier))
      || (scoped !== undefined && typeof scoped !== 'boolean') || (scoped && !tier)) {
    throw new Error('analysis_map_access_invalid');
  }
  return { tier: tier ?? null, scoped: scoped === true };
}

function checkCoverage(c) {
  if (!c || c.profile !== 'cumulative.v1') return false;
  const keys = ['source_count', 'processed_count', 'mapped_count', 'unparsed_count', 'excluded_count', 'stale_supplement_count'];
  return keys.every(k => Number.isSafeInteger(c[k]) && c[k] >= 0)
    && c.source_count === c.processed_count + c.excluded_count
    && c.mapped_count <= c.processed_count && c.unparsed_count <= c.processed_count;
}

function checkedMapRow(row, source = row) {
  const { tier, scoped } = checkedMapAccess(source);
  const projection = readSemanticMapProjection(row?.content_json, scoped ? tier : null)
    || (!scoped && readWatashiMapV2Projection(row?.content_json));
  const overflow = source?.map_has_overflow;
  const unconfirmed = source?.map_continuation_unconfirmed;
  if (row?.source_profile !== 'cumulative.v1' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(row.id || '')
    || !projection || projection.projection_of !== `artifact:${row.id.replace(/-/g, '')}@1`
    || !checkCoverage(row.content_json.map_context)
    || (overflow !== undefined && typeof overflow !== 'boolean')
    || (unconfirmed !== undefined && typeof unconfirmed !== 'boolean')
    || (overflow && unconfirmed)
    || ((overflow || unconfirmed) && (!scoped || !['plus', 'premium'].includes(tier) || projection.wire_kind !== 'watashi.map.v3'))) {
    throw new Error('analysis_saved_artifact_invalid');
  }
  const checked = { ...row, map_has_overflow: overflow === true, map_continuation_unconfirmed: unconfirmed === true };
  return tier ? { ...checked, map_subscription_tier: tier, map_plan_scoped: scoped } : checked;
}

function checkedCurrentResult(data) {
  checkedMapAccess(data);
  if (data?.status !== 'ok' || data.source_profile !== 'cumulative.v1' || typeof data.has_visible_content !== 'boolean') {
    throw new Error('analysis_saved_artifact_invalid');
  }
  if (!data.has_visible_content) {
    if (data.meta != null || data.content_text != null || (data.map_context != null && !checkCoverage(data.map_context))
      || (data.map_has_overflow !== undefined && data.map_has_overflow !== false)
      || (data.map_continuation_unconfirmed !== undefined && data.map_continuation_unconfirmed !== false)) {
      throw new Error('analysis_saved_artifact_invalid');
    }
    return null;
  }
  return checkedMapRow({ id: data.report_id, generated_at: data.generated_at,
    content_json: { watashiMap: data.meta, map_context: data.map_context },
    source_profile: data.source_profile, snapshot_month: null,
    retained_previous: data.reason === 'analysis_previous_map_retained' }, data);
}

function isLegacySemanticDowngrade(row) {
  const map = row?.content_json?.watashiMap;
  // The older server's renderer conversion flattens semantic maps into this legacy shape.
  return map?.wire_kind === 'watashi.map.v2'
    && map.period_comparison.state === 'NO_PREVIOUS' && !map.period_comparison.reason_codes.length
    && [map.edges, map.annotation_badges, map.unknown_gaps, map.conflict_badges].every(items => !items.length)
    && map.nodes.length > 0
    && map.nodes.every(node => node.node_kind === 'ATTENTION_OR_THOUGHT'
      && node.visible_label.startsWith('読み取り：') && node.visible_label.includes('\n'));
}

module.exports = { checkCoverage, checkedMapAccess, checkedMapRow, checkedCurrentResult, isLegacySemanticDowngrade };
