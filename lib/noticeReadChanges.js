const listeners = new Set();

export function subscribeNoticeReadChanges(listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function publishNoticeReadChange({ ownerId, generation, noticeIds, unreadCount, readAt }) {
  const change = { ownerId, generation, noticeIds, unreadCount, readAt };
  for (const listener of listeners) listener(change);
}
