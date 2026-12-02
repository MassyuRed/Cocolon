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
  const result = await apiJson(`${BLOCKS_PATH}/${encodeURIComponent(targetId)}`, {
    ...options,
    method: blocked ? "PUT" : "DELETE",
  });
  if (result?.ok !== true) throw new Error("moderation_block_unconfirmed");
}

export function publishModerationBlockChange(scope, targetId, blocked) {
  // A block also clears either direction's follow relationship. Refresh the
  // same owner-scoped profile, lists, feed, emotion log and resonance reads.
  publishFollowChange({ owner: scope.owner, generation: scope.generation, target: targetId, kind: "moderation", blocked });
}
