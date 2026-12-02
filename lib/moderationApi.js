import { apiGet, apiJson, apiPost } from "./apiClient";
import { publishFollowChange } from "../screens/account/followChanges";

const BLOCKS_PATH = "/moderation/blocks";

export function getModerationBlocks(options) {
  return apiGet(BLOCKS_PATH, options);
}

export async function submitModerationReport({ targetType, targetId, reason, details }, options) {
  const result = await apiPost("/moderation/reports", {
    target_type: targetType,
    target_id: String(targetId),
    reason,
    ...(details ? { details } : {}),
  }, options);
  if (result?.ok !== true) throw new Error("moderation_report_unconfirmed");
}

export async function setModerationBlock(targetId, blocked, options) {
  try {
    const result = await apiJson(`${BLOCKS_PATH}/${encodeURIComponent(targetId)}`, {
      ...options,
      method: blocked ? "PUT" : "DELETE",
    });
    if (result?.ok !== true) throw new Error("moderation_block_unconfirmed");
  } catch (error) {
    if (!options?.expectedUserId || options.signal?.aborted ||
        error?.name === "AbortError" || error?.name === "AccountChangedError" ||
        (error?.status >= 400 && error.status < 500)) throw error;

    // A lost response can follow a committed change. Check the same owner's saved state.
    const state = await getModerationBlocks(options).catch(() => null);
    if (options.signal?.aborted || !Array.isArray(state?.items) ||
        !state.items.every(item => typeof item?.user_id === "string" && item.user_id.length > 0) ||
        state.items.some(item => item.user_id === targetId) !== blocked) throw error;
  }
}

export function publishModerationBlockChange(scope, targetId, blocked) {
  // A block also clears either direction's follow relationship. Refresh the
  // same owner-scoped profile, lists, feed, emotion log and resonance reads.
  publishFollowChange({ owner: scope.owner, generation: scope.generation, target: targetId, kind: "moderation", blocked });
}
