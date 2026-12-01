import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_PREFIX = "cocolon.deepInsightDraft.v1";
const pendingByOwner = new Map();

function ownerPrefix(ownerId) {
  const id = String(ownerId || "").trim();
  return id ? `${STORAGE_PREFIX}:${encodeURIComponent(id)}:` : null;
}

// A late keystroke write must finish before clearing a confirmed answer or a deleted account.
function forOwner(ownerId, operation) {
  const prefix = ownerPrefix(ownerId);
  if (!prefix) return Promise.resolve(null);
  const prior = pendingByOwner.get(prefix) ?? Promise.resolve();
  const pending = prior.catch(() => {}).then(() => operation(prefix));
  pendingByOwner.set(prefix, pending);
  const finish = () => {
    if (pendingByOwner.get(prefix) === pending) pendingByOwner.delete(prefix);
  };
  pending.then(finish, finish);
  return pending;
}

async function draftKeys(prefix) {
  return (await AsyncStorage.getAllKeys()).filter((key) => key.startsWith(prefix));
}

export function loadDeepInsightDrafts(ownerId) {
  return forOwner(ownerId, async (prefix) => {
    const keys = await draftKeys(prefix);
    if (!keys.length) return {};
    const entries = await AsyncStorage.multiGet(keys);
    return Object.fromEntries(entries.filter(([, text]) => typeof text === "string" && text.trim())
      .map(([key, text]) => [key.slice(prefix.length), text]));
  });
}

export function saveDeepInsightDraft(ownerId, questionId, text) {
  return forOwner(ownerId, (prefix) => {
    const key = prefix + questionId;
    return text.trim() ? AsyncStorage.setItem(key, text) : AsyncStorage.removeItem(key);
  });
}

export function clearDeepInsightDrafts(ownerId) {
  return forOwner(ownerId, async (prefix) => {
    const keys = await draftKeys(prefix);
    if (keys.length) await AsyncStorage.multiRemove(keys);
  });
}
