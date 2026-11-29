import { useCallback } from "react";

import { markNoticePopupSeen, markNoticesRead } from "../../lib/api/home/noticeApi";
import { useOwnerRequestScope } from "../../hooks/useOwnerRequestScope";
import { publishNoticeReadChange } from "../../lib/noticeReadChanges";

export function useHomeActions({
  ownerId,
  authOwnerGeneration,
  noticePopup,
  rememberDismissedNotice,
  setNoticePopup,
}) {
  const { scope: ownerRequest, isCurrent: isOwnerCurrent } = useOwnerRequestScope(ownerId, authOwnerGeneration);
  const markCurrentNoticePopupSeen = useCallback(async () => {
    const noticeId = String(noticePopup?.notice_id || "").trim();
    if (!noticeId || !isOwnerCurrent(ownerRequest)) return;
    rememberDismissedNotice(noticeId);
    try {
      await markNoticePopupSeen({ notice_id: noticeId }, ownerRequest.options);
    } catch (e) {
      console.warn("InputScreen: markNoticePopupSeen failed", e);
    }
  }, [noticePopup?.notice_id, rememberDismissedNotice, isOwnerCurrent, ownerRequest]);

  const markCurrentNoticeRead = useCallback(async () => {
    const noticeId = String(noticePopup?.notice_id || "").trim();
    if (!noticeId || !isOwnerCurrent(ownerRequest)) return;
    try {
      const res = await markNoticesRead({ notice_ids: [noticeId] }, ownerRequest.options);
      if (!isOwnerCurrent(ownerRequest)) return;
      const readAt = new Date().toISOString();
      publishNoticeReadChange({
        ownerId: ownerRequest.owner,
        generation: ownerRequest.generation,
        noticeIds: [noticeId],
        unreadCount: res?.unread_count,
        readAt,
      });
      setNoticePopup((prev) => {
        if (String(prev?.notice_id || "").trim() !== noticeId) return prev;
        return {
          ...(prev || {}),
          is_read: true,
          read_at: prev?.read_at || readAt,
        };
      });
    } catch (e) {
      console.warn("InputScreen: markNoticesRead failed", e);
    }
  }, [noticePopup?.notice_id, setNoticePopup, isOwnerCurrent, ownerRequest]);

  return {
    markCurrentNoticePopupSeen,
    markCurrentNoticeRead,
  };
}

export default useHomeActions;
