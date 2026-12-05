import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getAccountProfileMe,
  patchAccountProfileMe,
} from "./lib/api/account/profileApi";
import { useAuth } from "./AuthContext";
import {
  TUTORIAL_HAS_VALID_FIXTURES,
  TUTORIAL_PIECES,
} from "./tutorial/tutorialScenarioData";

const TutorialContext = createContext(undefined);

const TUTORIAL_INTRO_SEEN_STORAGE_PREFIX = "cocolon:tutorialIntroSeen";
const TUTORIAL_COMPLETED_STORAGE_PREFIX = "cocolon:tutorialCompleted";
const TUTORIAL_SKIPPED_STORAGE_PREFIX = "cocolon:tutorialSkipped";

function buildTutorialLocalFlagKey(prefix, userId) {
  const normalizedUserId = String(userId || "").trim();
  return normalizedUserId ? `${prefix}:${normalizedUserId}` : null;
}

async function readTutorialLocalFlag(prefix, userId) {
  const key = buildTutorialLocalFlagKey(prefix, userId);
  if (!key) return false;

  try {
    const raw = await AsyncStorage.getItem(key);
    return raw === "true";
  } catch (e) {
    console.warn("TutorialContext: failed to read local tutorial flag", e);
    return false;
  }
}

async function cacheTutorialIntroSeen(userId, seen) {
  const key = buildTutorialLocalFlagKey(TUTORIAL_INTRO_SEEN_STORAGE_PREFIX, userId);
  if (!key) return;
  try {
    if (seen) await AsyncStorage.setItem(key, "true");
    else await AsyncStorage.removeItem(key);
  } catch (e) {
    console.warn("TutorialContext: failed to cache tutorial intro acknowledgement", e);
  }
}

async function writeTutorialLocalFlags(userId, values = {}) {
  const completedKey = buildTutorialLocalFlagKey(
    TUTORIAL_COMPLETED_STORAGE_PREFIX,
    userId
  );
  const skippedKey = buildTutorialLocalFlagKey(
    TUTORIAL_SKIPPED_STORAGE_PREFIX,
    userId
  );
  try {
    const writes = [];
    if (completedKey && typeof values.completed === "boolean") {
      writes.push(AsyncStorage.setItem(completedKey, values.completed ? "true" : "false"));
    }
    if (skippedKey && typeof values.skipped === "boolean") {
      writes.push(AsyncStorage.setItem(skippedKey, values.skipped ? "true" : "false"));
    }
    if (!writes.length) return false;
    await Promise.all(writes);
    return true;
  } catch (e) {
    console.warn("TutorialContext: failed to write local tutorial flags", e);
    return false;
  }
}

const INITIAL_TUTORIAL_STATE = Object.freeze({
  isTutorialMode: false,
  tutorialIntroSeen: false,
  tutorialCompleted: false,
  tutorialSkipped: false,
  tutorialStep: 0,
  tutorialEmotions: [],
  tutorialPieces: [],
  tutorialEmotionLogFeed: [],
  tutorialResetToken: 0,
});

function cloneInitialArrays() {
  return {
    tutorialEmotions: [],
    tutorialPieces: [],
    tutorialEmotionLogFeed: [],
  };
}


function cloneTutorialPieceItem(payload) {
  return payload ? JSON.parse(JSON.stringify(payload)) : payload;
}

function cloneTutorialPieceItems(items = []) {
  return Array.isArray(items)
    ? items.filter(Boolean).map((item) => cloneTutorialPieceItem(item))
    : [];
}


export function TutorialProvider({ children }) {
  const { session, recoveryMode, authOwnerGeneration, validateStartupSession } = useAuth();
  const userId = session?.user?.id;
  const ownerKey = userId && !recoveryMode ? JSON.stringify([userId, authOwnerGeneration]) : null;
  const activeOwnerKeyRef = useRef(ownerKey);
  activeOwnerKeyRef.current = ownerKey;
  const ownerRequestRef = useRef(null);
  const [isTutorialMode, setIsTutorialMode] = useState(
    INITIAL_TUTORIAL_STATE.isTutorialMode
  );
  const [flagLookup, setFlagLookup] = useState(null);
  const [flagRetry, setFlagRetry] = useState(0);
  const tutorialFlagsLoaded = !!ownerKey && flagLookup?.ownerKey === ownerKey && flagLookup.status === "loaded";
  const tutorialFlagsError = !!ownerKey && flagLookup?.ownerKey === ownerKey && flagLookup.status === "error";
  const retryTutorialFlags = useCallback(() => {
    setFlagLookup(null);
    setFlagRetry((count) => count + 1);
  }, []);
  const [tutorialIntroSeen, setTutorialIntroSeen] = useState(
    INITIAL_TUTORIAL_STATE.tutorialIntroSeen
  );
  const [tutorialCompleted, setTutorialCompleted] = useState(
    INITIAL_TUTORIAL_STATE.tutorialCompleted
  );
  const [tutorialSkipped, setTutorialSkipped] = useState(
    INITIAL_TUTORIAL_STATE.tutorialSkipped
  );
  const [tutorialStep, setTutorialStep] = useState(
    INITIAL_TUTORIAL_STATE.tutorialStep
  );

  const [tutorialEmotions, setTutorialEmotions] = useState(
    cloneInitialArrays().tutorialEmotions
  );
  const [tutorialPieces, setTutorialPieces] = useState(
    cloneInitialArrays().tutorialPieces
  );
  const [tutorialEmotionLogFeed, setTutorialEmotionLogFeed] = useState(
    cloneInitialArrays().tutorialEmotionLogFeed
  );
  const [tutorialResetToken, setTutorialResetToken] = useState(
    INITIAL_TUTORIAL_STATE.tutorialResetToken
  );

  const isCurrentRequest = useCallback((request) => (
    !!request?.expectedUserId && request === ownerRequestRef.current &&
    request.ownerKey === activeOwnerKeyRef.current && !request.signal.aborted
  ), []);

  const syncTutorialFlagsToProfile = useCallback(async (patch, request) => {
    for (let attempt = 0; attempt < 2 && isCurrentRequest(request); attempt += 1) {
      try {
        const profile = await patchAccountProfileMe(patch, request);
        return isCurrentRequest(request) &&
          (patch.tutorial_intro_seen !== true || profile?.tutorial_intro_seen === true);
      } catch (e) {
        if (!isCurrentRequest(request)) return false;
        if (attempt === 1 || (e?.status >= 400 && e.status < 500 && e.status !== 429)) {
          console.warn("TutorialContext: failed to sync tutorial flags", e);
          return false;
        }
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
    return false;
  }, [isCurrentRequest]);

  useEffect(() => {
    const controller = new AbortController();
    const request = { expectedUserId: userId, signal: controller.signal, ownerKey };
    ownerRequestRef.current = request;
    setIsTutorialMode(false);
    setTutorialEmotions([]);
    setTutorialPieces([]);
    setTutorialEmotionLogFeed([]);
    setTutorialStep(0);
    setTutorialIntroSeen(false);
    setTutorialCompleted(false);
    setTutorialSkipped(false);
    setFlagLookup(null);

    if (ownerKey) void (async () => {
      const [cachedIntroSeen, localCompleted, localSkipped] = await Promise.all([
        readTutorialLocalFlag(TUTORIAL_INTRO_SEEN_STORAGE_PREFIX, userId),
        readTutorialLocalFlag(TUTORIAL_COMPLETED_STORAGE_PREFIX, userId),
        readTutorialLocalFlag(TUTORIAL_SKIPPED_STORAGE_PREFIX, userId),
      ]);
      if (!isCurrentRequest(request)) return;
      let remoteCompleted = false;
      let remoteSkipped = false;
      let remoteIntroSeen;
      let remoteLoaded = false;

      try {
        const json = await getAccountProfileMe(request).catch(async (error) => {
          if (error?.status !== 401 || !isCurrentRequest(request)) throw error;
          const isValid = await validateStartupSession({
            ...request, ownerGeneration: authOwnerGeneration,
          }).catch(() => false);
          if (!isValid || !isCurrentRequest(request)) throw error;
          return getAccountProfileMe(request);
        });
        remoteCompleted = json?.tutorial_completed === true;
        remoteSkipped = json?.tutorial_skipped === true;
        remoteIntroSeen = json?.tutorial_intro_seen;
        remoteLoaded = typeof remoteIntroSeen === "boolean";
      } catch (e) {
        if (!isCurrentRequest(request)) return;
        if (cachedIntroSeen && e?.name !== "AccountChangedError" && e?.name !== "AbortError" &&
            (e?.status == null || e.status >= 500)) remoteIntroSeen = true;
        console.warn("TutorialContext: failed to load tutorial flags", e);
      }
      if (!isCurrentRequest(request)) return;
      if (typeof remoteIntroSeen !== "boolean") {
        setFlagLookup({ ownerKey, status: "error" });
        return;
      }
      if (remoteLoaded && (!remoteIntroSeen || !cachedIntroSeen)) {
        await cacheTutorialIntroSeen(userId, remoteIntroSeen);
        if (!isCurrentRequest(request)) return;
      }

      const nextCompleted = localCompleted || remoteCompleted;
      const nextSkipped = !nextCompleted && (localSkipped || remoteSkipped);
      setTutorialIntroSeen(remoteIntroSeen);
      setTutorialCompleted(nextCompleted);
      setTutorialSkipped(nextSkipped);
      setFlagLookup({ ownerKey, status: "loaded" });

      if (remoteCompleted && !localCompleted) {
        await writeTutorialLocalFlags(userId, { completed: true, skipped: false });
      } else if (remoteSkipped && !localSkipped && !nextCompleted) {
        await writeTutorialLocalFlags(userId, { skipped: true });
      } else if (remoteLoaded && localCompleted && !remoteCompleted) {
        void syncTutorialFlagsToProfile({
          tutorial_completed: true,
          tutorial_skipped: false,
          tutorial_completed_at: new Date().toISOString(),
        }, request);
      } else if (remoteLoaded && localSkipped && !remoteSkipped && !nextCompleted) {
        void syncTutorialFlagsToProfile({ tutorial_skipped: true }, request);
      }
    })();

    return () => controller.abort();
  }, [authOwnerGeneration, flagRetry, isCurrentRequest, ownerKey, syncTutorialFlagsToProfile, userId, validateStartupSession]);

  const clearTutorialData = useCallback(() => {
    setTutorialEmotions([]);
    setTutorialPieces([]);
    setTutorialEmotionLogFeed([]);
    setTutorialStep(0);
  }, []);

  const startTutorial = useCallback(() => {
    if (!TUTORIAL_HAS_VALID_FIXTURES) {
      console.warn("TutorialContext: tutorial fixtures are not valid; tutorial start aborted");
      return false;
    }
    setIsTutorialMode(true);
    setTutorialSkipped(false);
    clearTutorialData();
    setTutorialPieces(cloneTutorialPieceItems(TUTORIAL_PIECES));
    return true;
  }, [clearTutorialData]);

  const endTutorial = useCallback(async () => {
    const request = ownerRequestRef.current;
    if (!isCurrentRequest(request)) return false;
    if (!tutorialCompleted) {
      const completedAt = new Date().toISOString();
      await writeTutorialLocalFlags(request.expectedUserId, { completed: true, skipped: false });
      if (!isCurrentRequest(request)) return false;
      setTutorialCompleted(true);
      setTutorialSkipped(false);
      void syncTutorialFlagsToProfile({
        tutorial_completed: true,
        tutorial_skipped: false,
        tutorial_completed_at: completedAt,
      }, request);
    }
    clearTutorialData();
    // Only the legacy flow uses shared screens for its sample data.
    if (isTutorialMode) setTutorialResetToken((prev) => prev + 1);
    setIsTutorialMode(false);

    return true;
  }, [clearTutorialData, isCurrentRequest, isTutorialMode, syncTutorialFlagsToProfile, tutorialCompleted]);

  const acknowledgeTutorialIntro = useCallback(async () => {
    const request = ownerRequestRef.current;
    if (!isCurrentRequest(request) || !tutorialFlagsLoaded) return false;
    if (tutorialIntroSeen) return true;
    if (!await syncTutorialFlagsToProfile({ tutorial_intro_seen: true }, request)) return false;
    if (!isCurrentRequest(request)) return false;
    await cacheTutorialIntroSeen(request.expectedUserId, true);
    if (!isCurrentRequest(request)) return false;
    setTutorialIntroSeen(true);
    return true;
  }, [isCurrentRequest, syncTutorialFlagsToProfile, tutorialFlagsLoaded, tutorialIntroSeen]);

  const skipTutorial = useCallback(async () => {
    const request = ownerRequestRef.current;
    if (!isCurrentRequest(request) || !tutorialFlagsLoaded) return false;
    if (!tutorialCompleted && !tutorialSkipped) {
      const localSaved = await writeTutorialLocalFlags(request.expectedUserId, { skipped: true });
      if (!isCurrentRequest(request)) return false;
      const remoteSave = syncTutorialFlagsToProfile({ tutorial_skipped: true }, request);
      if (!localSaved && !await remoteSave) return false;
      if (!isCurrentRequest(request)) return false;
      setTutorialSkipped(true);
    }
    setIsTutorialMode(false);
    clearTutorialData();
    if (isTutorialMode) setTutorialResetToken((prev) => prev + 1);
    return true;
  }, [clearTutorialData, isCurrentRequest, isTutorialMode, syncTutorialFlagsToProfile,
    tutorialCompleted, tutorialFlagsLoaded, tutorialSkipped]);

  const resetTutorial = useCallback(() => {
    setIsTutorialMode(INITIAL_TUTORIAL_STATE.isTutorialMode);
    clearTutorialData();
  }, [clearTutorialData]);

  const addTutorialEmotion = useCallback((payload) => {
    setTutorialEmotions((prev) => [...prev, payload]);
  }, []);

  const addTutorialPiece = useCallback((payload) => {
    setTutorialPieces((prev) => [...prev, payload]);
  }, []);

  const addTutorialEmotionLogFeedItem = useCallback((payload) => {
    setTutorialEmotionLogFeed((prev) => [payload, ...prev]);
  }, []);

  const ensureTutorialPiecesSeed = useCallback(() => {
    setTutorialPieces((prev) => {
      const safePrev = cloneTutorialPieceItems(prev);
      const nextItems = [...safePrev];
      let changed = false;

      cloneTutorialPieceItems(TUTORIAL_PIECES).forEach((seedItem) => {
        const seedId = String(seedItem?.q_instance_id || seedItem?.id || "").trim();
        const exists = nextItems.some((item) => {
          const itemId = String(item?.q_instance_id || item?.id || "").trim();
          return seedId && itemId === seedId;
        });
        if (!exists) {
          nextItems.push(seedItem);
          changed = true;
        }
      });

      return changed ? nextItems : prev;
    });
  }, []);

  const value = useMemo(
    () => ({
      isTutorialMode,
      tutorialFlagsLoaded,
      tutorialFlagsError,
      tutorialIntroSeen,
      tutorialCompleted,
      tutorialSkipped,
      tutorialStep,
      tutorialEmotions,
      tutorialPieces,
      tutorialEmotionLogFeed,
      tutorialResetToken,
      hasTutorialEmotionLog: tutorialEmotionLogFeed.length > 0,
      setIsTutorialMode,
      retryTutorialFlags,
      setTutorialCompleted,
      setTutorialSkipped,
      setTutorialStep,
      setTutorialEmotions,
      setTutorialPieces,
      setTutorialEmotionLogFeed,
      startTutorial,
      acknowledgeTutorialIntro,
      endTutorial,
      skipTutorial,
      resetTutorial,
      clearTutorialData,
      addTutorialEmotion,
      addTutorialPiece,
      addTutorialEmotionLogFeedItem,
      ensureTutorialPiecesSeed,
    }),
    [
      isTutorialMode,
      tutorialFlagsLoaded,
      tutorialFlagsError,
      tutorialIntroSeen,
      tutorialCompleted,
      tutorialSkipped,
      tutorialStep,
      tutorialEmotions,
      tutorialPieces,
      tutorialEmotionLogFeed,
      tutorialResetToken,
      retryTutorialFlags,
      startTutorial,
      acknowledgeTutorialIntro,
      endTutorial,
      skipTutorial,
      resetTutorial,
      clearTutorialData,
      addTutorialEmotion,
      addTutorialPiece,
      addTutorialEmotionLogFeedItem,
      ensureTutorialPiecesSeed,
    ]
  );

  return (
    <TutorialContext.Provider value={value}>
      {children}
    </TutorialContext.Provider>
  );
}

export function useTutorial() {
  const context = useContext(TutorialContext);

  if (context === undefined) {
    throw new Error("useTutorial must be used within a TutorialProvider");
  }

  return context;
}
