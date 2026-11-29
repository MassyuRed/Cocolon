const listeners = new Set();

export function subscribeFollowRequestReadChanges(listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function publishFollowRequestReadChange(ownerId, generation) {
  for (const listener of listeners) listener(ownerId, generation);
}
