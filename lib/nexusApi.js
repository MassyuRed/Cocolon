import { apiGet, apiJson, apiPost } from "./apiClient";
import { PIECE_WIRE, readShareCode } from "./compat/legacyWireContracts";

function buildQuery(params = {}) {
  const entries = Object.entries(params || {}).filter(([, value]) => value !== undefined && value !== null && value !== "");
  if (entries.length === 0) return "";
  return (
    "?" +
    entries
      .map(([key, value]) => `${encodeURIComponent(String(key))}=${encodeURIComponent(String(value))}`)
      .join("&")
  );
}

const NEXUS_SORT_BY_MODE = Object.freeze({
  newest: "latest",
  oldest: "oldest",
  views: "views",
  resonances: "resonance",
});

export function normalizeNexusPieceListItem(item = {}) {
  const owner = item?.owner && typeof item.owner === "object" ? item.owner : {};
  const question = item?.question && typeof item.question === "object" ? item.question : {};
  const metrics = item?.metrics && typeof item.metrics === "object" ? item.metrics : {};
  const viewerState =
    (item?.viewer_state && typeof item.viewer_state === "object" ? item.viewer_state : null) ||
    (item?.viewerState && typeof item.viewerState === "object" ? item.viewerState : null) ||
    {};

  return {
    q_instance_id: String(item?.q_instance_id || item?.qInstanceId || "").trim(),
    q_key: String(question?.q_key || question?.qKey || item?.q_key || item?.qKey || "").trim(),
    title: String(question?.title || item?.title || "").trim(),
    generated_at: item?.created_at || item?.createdAt || item?.generated_at || item?.generatedAt || null,
    views: Number(metrics?.views ?? item?.views ?? 0) || 0,
    resonances: Number(metrics?.resonances ?? item?.resonances ?? 0) || 0,
    is_new: !!(viewerState?.is_new ?? viewerState?.isNew ?? item?.is_new ?? item?.isNew ?? false),
    owner_user_id: String(owner?.user_id || owner?.userId || item?.owner_user_id || item?.ownerUserId || "").trim() || null,
    display_name: String(owner?.display_name || owner?.displayName || item?.display_name || item?.displayName || "").trim() || null,
    share_code: readShareCode(owner, readShareCode(item, null)),
    source_type: String(item?.source_type || item?.sourceType || "emotion_generated").trim() || "emotion_generated",
  };
}

export async function getNexusPieces(params = {}, options = {}) {
  return apiGet(`${PIECE_WIRE.routes.publicFeed}${buildQuery(params)}`, options);
}

export async function getNexusFollowingUsers(targetUserId, limit = 1000, options = {}) {
  const normalizedTargetUserId = String(targetUserId || "").trim();
  if (!normalizedTargetUserId) {
    throw new Error("targetUserId is required");
  }

  return apiGet(
    `/follow/list${buildQuery({
      target_user_id: normalizedTargetUserId,
      tab: "following",
      limit: Number.isFinite(Number(limit)) ? Number(limit) : 1000,
    })}`, options
  );
}

export async function getNexusPiecesAsQnaList({ targetUserId = null, mode = "newest", limit = 100 } = {}, options = {}) {
  const sort = NEXUS_SORT_BY_MODE[String(mode || "newest").trim()] || NEXUS_SORT_BY_MODE.newest;
  const json = await getNexusPieces({
    user_id: targetUserId ? String(targetUserId) : undefined,
    sort,
    limit: Number.isFinite(Number(limit)) ? Number(limit) : 100,
  }, options);
  const items = Array.isArray(json?.items) ? json.items.map(normalizeNexusPieceListItem) : [];
  const totalItems = Number(json?.total_items ?? json?.totalItems ?? items.length) || 0;
  return {
    status: String(json?.status || "ok"),
    items,
    meta: {
      source: "nexus",
      total_items: totalItems,
      has_more: !!json?.has_more,
      sort,
      target_user_id: targetUserId ? String(targetUserId) : null,
    },
  };
}

export async function getNexusPieceDetail(qInstanceId, options = {}) {
  const { markViewed, ...requestOptions } = options;
  return apiGet(
    `${PIECE_WIRE.routes.publicFeed}/${encodeURIComponent(String(qInstanceId || "").trim())}${buildQuery({
      mark_viewed: markViewed ? "true" : "false",
    })}`, requestOptions
  );
}

export async function getNexusPieceDetailQna(qInstanceId, options = {}) {
  return getNexusPieceDetail(qInstanceId, options);
}

export async function postNexusPieceResonance({ qInstanceId, qKey = null, resonated = true } = {}, options = {}) {
  const normalizedQInstanceId = String(qInstanceId || "").trim();
  if (!normalizedQInstanceId) {
    throw new Error("qInstanceId is required");
  }

  const payload = { q_instance_id: normalizedQInstanceId };
  const normalizedQKey = String(qKey || "").trim();
  if (normalizedQKey) {
    payload.q_key = normalizedQKey;
  }

  const route = resonated ? PIECE_WIRE.routes.publicResonance : PIECE_WIRE.routes.resonanceDelete;
  return apiPost(route, payload, options);
}

export async function setPublishedPieceResonance({ qInstanceId, resonated }, options = {}) {
  return apiJson(`${PIECE_WIRE.routes.publicFeed}/${encodeURIComponent(qInstanceId)}/resonance`, {
    ...options,
    method: "PUT",
    body: { resonated },
  });
}

export async function deleteNexusPiece({ qInstanceId } = {}, options = {}) {
  const normalizedQInstanceId = String(qInstanceId || "").trim();
  if (!normalizedQInstanceId) {
    throw new Error("qInstanceId is required");
  }

  return apiJson(
    `${PIECE_WIRE.routes.publicFeed}/${encodeURIComponent(normalizedQInstanceId)}`,
    { ...options, method: "DELETE" }
  );
}

export async function getNexusEmotionLog(limit = 20, options = {}) {
  return apiGet(`/nexus/emotion-log${buildQuery({ limit })}`, options);
}

export async function getNexusPiecesUnreadStatus(options = {}) {
  const { includePieceV2, ...requestOptions } = options;
  return apiGet(`${PIECE_WIRE.routes.publicUnreadStatus}${buildQuery({
    include_piece_v2: includePieceV2 === true ? true : undefined,
  })}`, requestOptions);
}

export async function markNexusPieceRead(qInstanceId, options = {}) {
  return apiJson(
    `${PIECE_WIRE.routes.publicFeed}/${encodeURIComponent(qInstanceId)}/read`,
    { ...options, method: "PUT" },
  );
}

export async function getNexusEmotionLogUnreadStatus(options = {}) {
  return apiGet("/emotion-log/unread-status", options);
}

export async function markNexusEmotionLogFeedRead(lastSeenCreatedAt = null, options = {}) {
  const normalized = String(lastSeenCreatedAt || "").trim();
  return apiPost(
    "/emotion-log/unread/read-feed",
    normalized ? { last_seen_created_at: normalized } : {}, options
  );
}

export async function getNexusResonancePieces(limit = 20, order = "newest", options = {}) {
  const { includePieceV2, statusOnly, ...requestOptions } = options;
  const normalizedOrder = String(order || "newest").trim().toLowerCase() === "oldest"
    ? "oldest"
    : "newest";
  return apiGet(`${PIECE_WIRE.routes.publicResonanceHistory}${buildQuery({
    limit,
    offset: 0,
    order: normalizedOrder,
    include_piece_v2: includePieceV2 === true ? true : undefined,
    status_only: statusOnly === true ? true : undefined,
  })}`, requestOptions);
}
