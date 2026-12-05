import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";
import { supabase } from "./lib/supabase";
import {
  buildFallbackSubscriptionBootstrap,
  clearSubscriptionRuntimeCatalog,
  hydrateSubscriptionRuntimeCatalog,
} from "./lib/iap/iapRuntimeCatalog";
import {
  getSubscriptionBootstrap,
  getSubscriptionMe,
  postSubscriptionDowngradeToFree,
} from "./lib/subscriptionApi";
import { readAllowedSelfStructureModes } from "./lib/compat/legacyWireContracts";

const VALID_TIERS = new Set(["free", "plus", "premium"]);
const DEFAULT_TIER = "free";
const REFRESH_TTL_MS = 10 * 1000;
const BOOTSTRAP_REFRESH_TTL_MS = 30 * 1000;
const EXPIRY_RETRY_DELAY_MS = 15 * 1000;
const MAX_TIMER_DELAY_MS = 2_147_483_647;

function normalizeTier(raw) {
  const t = String(raw || "").trim().toLowerCase();
  return VALID_TIERS.has(t) ? t : DEFAULT_TIER;
}

function normalizeStringOrNull(raw) {
  const v = String(raw || "").trim();
  return v || null;
}

function normalizeBoolean(raw) {
  return !!raw;
}

function isDeadlineDue(deadline, now = Date.now()) {
  return deadline > 0 && deadline <= now;
}

const SubscriptionContext = createContext(null);

export function SubscriptionProvider({ children }) {
  const [tier, _setTier] = useState("unknown");
  const [allowedSelfStructureModes, setAllowedSelfStructureModes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [planCode, setPlanCode] = useState(null);
  const [entitlementStatus, setEntitlementStatus] = useState("none");
  const [expiresAt, setExpiresAt] = useState(null);
  const [autoRenew, setAutoRenew] = useState(false);
  const [store, setStore] = useState(null);
  const [productId, setProductId] = useState(null);
  const [canDowngradeToFree, setCanDowngradeToFree] = useState(false);
  const [subscriptionBootstrap, setSubscriptionBootstrap] = useState(() =>
    buildFallbackSubscriptionBootstrap()
  );
  const [subscriptionBootstrapLoading, setSubscriptionBootstrapLoading] = useState(false);
  const [subscriptionBootstrapLoaded, setSubscriptionBootstrapLoaded] = useState(false);
  const [subscriptionBootstrapError, setSubscriptionBootstrapError] = useState(null);

  const tierRef = useRef("unknown");
  const accessDeadlineRef = useRef(0);
  const lastFetchedAtRef = useRef(0);
  const inFlightRef = useRef(null);
  const lastBootstrapFetchedAtRef = useRef(0);
  const bootstrapInFlightRef = useRef(null);
  const bootstrapRef = useRef(buildFallbackSubscriptionBootstrap());
  const mountedRef = useRef(true);
  const ownerRef = useRef(undefined);
  const ownerEpochRef = useRef(0);
  const downgradeRef = useRef(null);

  const setTier = useCallback((next) => {
    const v = String(next || "unknown").trim().toLowerCase() || "unknown";
    tierRef.current = v;
    if (mountedRef.current) _setTier(v);
  }, []);

  const applyBootstrap = useCallback((payload) => {
    const normalized = hydrateSubscriptionRuntimeCatalog(payload || buildFallbackSubscriptionBootstrap());
    bootstrapRef.current = normalized;
    if (mountedRef.current) {
      setSubscriptionBootstrap(normalized);
      setSubscriptionBootstrapLoaded(true);
      setSubscriptionBootstrapError(null);
    }
    return normalized;
  }, []);

  const applySubscriptionState = useCallback((payload) => {
    if (!mountedRef.current) return;

    const nextExpiresAt = normalizeStringOrNull(payload?.expires_at);
    const isPaid = normalizeTier(payload?.subscription_tier) !== DEFAULT_TIER;
    accessDeadlineRef.current = isPaid ? Date.parse(nextExpiresAt) || 0 : 0;
    setPlanCode(normalizeStringOrNull(payload?.plan_code));
    setEntitlementStatus(normalizeStringOrNull(payload?.entitlement_status) || "none");
    setExpiresAt(nextExpiresAt);
    setAutoRenew(normalizeBoolean(payload?.auto_renew));
    setStore(normalizeStringOrNull(payload?.store));
    setProductId(normalizeStringOrNull(payload?.product_id));
    const directDowngrade = payload?.can_downgrade_to_free;
    setCanDowngradeToFree(directDowngrade === true || (
      directDowngrade === undefined && !payload?.store && payload?.entitlement_status === "legacy_profile_tier"
    ));
  }, []);

  const resetSubscriptionState = useCallback(() => {
    if (!mountedRef.current) return;

    accessDeadlineRef.current = 0;
    setPlanCode(null);
    setEntitlementStatus("none");
    setExpiresAt(null);
    setAutoRenew(false);
    setStore(null);
    setProductId(null);
    setCanDowngradeToFree(false);
  }, []);

  const selectOwner = useCallback((userId) => {
    const nextOwner = userId || null;
    if (ownerRef.current === nextOwner) return;
    downgradeRef.current?.abort();
    downgradeRef.current = null;
    ownerRef.current = nextOwner;
    ownerEpochRef.current += 1;
    inFlightRef.current = null;
    lastFetchedAtRef.current = 0;
    setTier(nextOwner ? "unknown" : DEFAULT_TIER);
    if (mountedRef.current) {
      setAllowedSelfStructureModes([]);
      setLoading(false);
    }
    resetSubscriptionState();
  }, [resetSubscriptionState, setTier]);

  useEffect(() => {
    mountedRef.current = true;
    applyBootstrap(buildFallbackSubscriptionBootstrap());
    return () => {
      mountedRef.current = false;
      downgradeRef.current?.abort();
      ownerEpochRef.current += 1;
      inFlightRef.current = null;
      clearSubscriptionRuntimeCatalog();
    };
  }, [applyBootstrap]);

  const refreshSubscriptionBootstrap = useCallback(
    async ({ force = false } = {}) => {
      const now = Date.now();
      const lastFetchedAt = lastBootstrapFetchedAtRef.current;
      if (
        !force &&
        lastFetchedAt > 0 &&
        now - lastFetchedAt < BOOTSTRAP_REFRESH_TTL_MS
      ) {
        return bootstrapRef.current;
      }

      if (bootstrapInFlightRef.current) {
        try {
          return await bootstrapInFlightRef.current;
        } catch {
          return bootstrapRef.current;
        }
      }

      const p = (async () => {
        if (mountedRef.current) setSubscriptionBootstrapLoading(true);
        try {
          const json = await getSubscriptionBootstrap();
          const normalized = applyBootstrap(json);
          lastBootstrapFetchedAtRef.current = Date.now();
          return normalized;
        } catch (err) {
          const fallback = applyBootstrap(buildFallbackSubscriptionBootstrap());
          if (mountedRef.current) {
            setSubscriptionBootstrapError(String(err?.message || err || "subscription bootstrap failed"));
          }
          lastBootstrapFetchedAtRef.current = Date.now();
          return fallback;
        } finally {
          if (mountedRef.current) setSubscriptionBootstrapLoading(false);
        }
      })();

      bootstrapInFlightRef.current = p;
      try {
        return await p;
      } finally {
        bootstrapInFlightRef.current = null;
      }
    },
    [applyBootstrap]
  );

  const refreshTierState = useCallback(
    async ({ force = false, afterStoreVerification } = {}) => {
      // Resolve the owner before consulting an owner-specific cache/promise.
      // An auth event during getSession invalidates this invocation as well.
      const startingEpoch = ownerEpochRef.current;
      const startingOwner = ownerRef.current;
      let session;
      try {
        const { data } = await supabase.auth.getSession();
        session = data?.session;
      } catch {
        if (mountedRef.current && ownerEpochRef.current === startingEpoch && tierRef.current === "unknown") {
          setTier(DEFAULT_TIER);
          setAllowedSelfStructureModes([]);
          resetSubscriptionState();
        }
        return { tier: DEFAULT_TIER, epoch: -1 };
      }
      const userId = session?.user?.id || null;
      if (afterStoreVerification && (afterStoreVerification.signal?.aborted ||
          userId !== afterStoreVerification.expectedUserId)) {
        return { tier: DEFAULT_TIER, epoch: -1 };
      }
      // Concurrent startup reads may discover the same initial owner. Any
      // later switch (including away and back) still invalidates this read.
      const sameInitialDiscovery = startingOwner === undefined &&
        ownerEpochRef.current === startingEpoch + 1 && ownerRef.current === userId;
      if (!mountedRef.current || (ownerEpochRef.current !== startingEpoch && !sameInitialDiscovery)) {
        return { tier: DEFAULT_TIER, epoch: -1 };
      }
      selectOwner(userId);
      const epoch = ownerEpochRef.current;
      const isCurrent = () => mountedRef.current && ownerEpochRef.current === epoch && ownerRef.current === userId;
      const resultFor = (value, confirmed = true) => ({ tier: value, epoch, confirmed });
      const stale = () => ({ tier: DEFAULT_TIER, epoch: -1 });
      if (!userId || !session?.access_token) {
        setTier(DEFAULT_TIER);
        setAllowedSelfStructureModes([]);
        resetSubscriptionState();
        return resultFor(DEFAULT_TIER);
      }
      const now = Date.now();
      const cur = tierRef.current;
      const deadline = accessDeadlineRef.current;
      const deadlineDue = isDeadlineDue(deadline, now);

      if (
        !force && !afterStoreVerification &&
        cur &&
        cur !== "unknown" &&
        !deadlineDue &&
        now - (Number(lastFetchedAtRef.current || 0) || 0) < REFRESH_TTL_MS
      ) {
        return resultFor(cur);
      }

      if (inFlightRef.current && !afterStoreVerification &&
          (!deadlineDue || inFlightRef.current.startedAt >= deadline)) {
        try {
          const result = await inFlightRef.current.promise;
          return isCurrent() ? result : stale();
        } catch {
          return isCurrent() ? resultFor(tierRef.current, false) : stale();
        }
      }

      // A read already in flight may describe the plan before verification or expiry.
      const flight = { promise: null, startedAt: now };
      inFlightRef.current = flight;
      const isLatestRead = () => isCurrent() && inFlightRef.current === flight;
      flight.promise = (async () => {
        if (mountedRef.current) setLoading(true);

        try {
          const json = await getSubscriptionMe({ expectedUserId: userId });
          if (!isLatestRead()) return stale();
          const nextTier = normalizeTier(json?.subscription_tier);
          setTier(nextTier);

          if (mountedRef.current) {
            setAllowedSelfStructureModes(readAllowedSelfStructureModes(json));
          }

          applySubscriptionState(json);
          lastFetchedAtRef.current = Date.now();
          return resultFor(nextTier);
        } catch {
          if (!isLatestRead()) return stale();
          const prev = tierRef.current;
          if (!prev || prev === "unknown") {
            setTier(DEFAULT_TIER);
            if (mountedRef.current) setAllowedSelfStructureModes([]);
            lastFetchedAtRef.current = Date.now();
            return resultFor(DEFAULT_TIER);
          }
          // Keep the current owner's last confirmed tier and its details together.
          return resultFor(prev, false);
        } finally {
          if (isLatestRead()) setLoading(false);
        }
      })();

      try {
        const result = await flight.promise;
        return isCurrent() ? result : stale();
      } finally {
        if (inFlightRef.current === flight) inFlightRef.current = null;
      }
    },
    [applySubscriptionState, resetSubscriptionState, selectOwner, setTier]
  );

  const refreshTier = useCallback(async (options) => {
    const result = await refreshTierState(options);
    return result.epoch === ownerEpochRef.current && mountedRef.current ? result.tier : DEFAULT_TIER;
  }, [refreshTierState]);

  const downgradeToFree = useCallback(async (expectedUserId) => {
    const epoch = ownerEpochRef.current;
    const isCurrent = () => mountedRef.current && expectedUserId
      && ownerRef.current === expectedUserId && ownerEpochRef.current === epoch;
    if (!isCurrent() || downgradeRef.current) return false;

    const controller = new AbortController();
    downgradeRef.current = controller;
    try {
      const snapshot = await postSubscriptionDowngradeToFree({ expectedUserId, signal: controller.signal });
      if (!isCurrent()) return false;
      if (snapshot?.user_id !== expectedUserId || snapshot?.subscription_tier !== DEFAULT_TIER) {
        throw new Error("Free plan was not confirmed");
      }

      // A read started before the change may return the previous plan.
      ownerEpochRef.current += 1;
      inFlightRef.current = null;
      setTier(DEFAULT_TIER);
      setAllowedSelfStructureModes(readAllowedSelfStructureModes(snapshot));
      applySubscriptionState(snapshot);
      lastFetchedAtRef.current = Date.now();
      setLoading(false);
      return true;
    } catch (error) {
      if (controller.signal.aborted || !isCurrent()) return false;
      throw error;
    } finally {
      if (downgradeRef.current === controller) downgradeRef.current = null;
    }
  }, [applySubscriptionState, setTier]);

  const ensureTierState = useCallback(async () => {
    const cur = tierRef.current;
    const deadlineDue = isDeadlineDue(accessDeadlineRef.current);
    if (cur && cur !== "unknown" && !deadlineDue) return { tier: cur, epoch: ownerEpochRef.current };
    const result = await refreshTierState({ force: true });
    // An unavailable status read can preserve the last display snapshot, but cannot extend access.
    return deadlineDue && result.confirmed === false ? { ...result, tier: DEFAULT_TIER } : result;
  }, [refreshTierState]);

  const ensureTier = useCallback(async () => {
    const result = await ensureTierState();
    return result.epoch === ownerEpochRef.current && mountedRef.current ? result.tier : DEFAULT_TIER;
  }, [ensureTierState]);

  const ensurePaid = useCallback(async () => {
    const result = await ensureTierState();
    return mountedRef.current && result.epoch === ownerEpochRef.current && (result.tier === "plus" || result.tier === "premium");
  }, [ensureTierState]);

  const ensurePremium = useCallback(async () => {
    const result = await ensureTierState();
    return mountedRef.current && result.epoch === ownerEpochRef.current && result.tier === "premium";
  }, [ensureTierState]);

  useEffect(() => {
    refreshSubscriptionBootstrap({ force: true }).catch(() => null);
    refreshTier({ force: true }).catch(() => null);
  }, [refreshSubscriptionBootstrap, refreshTier]);

  const accessDeadline = accessDeadlineRef.current;
  const ownerEpoch = ownerEpochRef.current;
  useEffect(() => {
    let timer = null;
    let retired = false;
    let foreground = AppState?.currentState == null || AppState.currentState === "active";
    const canCheck = () => !retired && foreground && mountedRef.current && accessDeadline > 0
      && ownerEpochRef.current === ownerEpoch && accessDeadlineRef.current === accessDeadline;

    const scheduleCheck = (delay, retry = false) => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        timer = null;
        if (!canCheck()) return;
        const remaining = accessDeadline - Date.now();
        if (remaining > 0) {
          scheduleCheck(remaining, retry);
          return;
        }
        // The server can find a renewal or a grace period that extends the last known date.
        await refreshTier({ force: true }).catch(() => null);
        if (!retry && timer == null && canCheck()) scheduleCheck(EXPIRY_RETRY_DELAY_MS, true);
      }, Math.min(delay, MAX_TIMER_DELAY_MS));
    };

    const scheduleDeadline = () => {
      if (canCheck()) scheduleCheck(Math.max(0, accessDeadline - Date.now()));
    };

    const handler = (state) => {
      foreground = state === "active";
      if (!foreground) {
        clearTimeout(timer);
        timer = null;
        return;
      }
      refreshSubscriptionBootstrap({ force: false }).catch(() => null);
      if (!canCheck() || !isDeadlineDue(accessDeadline)) refreshTier({ force: false }).catch(() => null);
      scheduleDeadline();
    };

    scheduleDeadline();
    const sub = AppState?.addEventListener ? AppState.addEventListener("change", handler) : null;
    return () => {
      retired = true;
      clearTimeout(timer);
      try {
        if (sub && typeof sub.remove === "function") sub.remove();
        else if (AppState?.removeEventListener) AppState.removeEventListener("change", handler);
      } catch {
        // noop
      }
    };
  }, [accessDeadline, ownerEpoch, refreshSubscriptionBootstrap, refreshTier]);

  useEffect(() => {
    let authSub = null;

    try {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        selectOwner(session?.user?.id || null);
        refreshSubscriptionBootstrap({ force: true }).catch(() => null);
        if (session?.access_token) {
          // Leave the auth callback before calling another Supabase auth API.
          setTimeout(() => refreshTier({ force: true }).catch(() => null), 0);
        } else {
          setTier(DEFAULT_TIER);
          setAllowedSelfStructureModes([]);
          resetSubscriptionState();
        }
      });
      authSub = data?.subscription || null;
    } catch {
      authSub = null;
    }

    return () => {
      try {
        authSub?.unsubscribe?.();
      } catch {
        // noop
      }
    };
  }, [refreshSubscriptionBootstrap, refreshTier, resetSubscriptionState, selectOwner, setTier]);

  const value = useMemo(() => {
    const norm = tier === "unknown" ? "unknown" : normalizeTier(tier);
    const isPlus = norm === "plus";
    const isPremium = norm === "premium";
    const isPaid = norm === "plus" || norm === "premium";
    const pieceEffectiveTier = isPaid ? "standard" : norm === "free" ? "light" : "";
    const pieceRangeLabel =
      pieceEffectiveTier === "standard"
        ? "Standard"
        : pieceEffectiveTier === "light"
        ? "Light"
        : "";

    return {
      tier: norm,
      ownerId: ownerRef.current ?? null,
      loading,
      allowedSelfStructureModes,
      planCode,
      entitlementStatus,
      expiresAt,
      autoRenew,
      store,
      productId,
      canDowngradeToFree,
      subscriptionBootstrap,
      subscriptionBootstrapLoading,
      subscriptionBootstrapLoaded,
      subscriptionBootstrapError,
      isPlus,
      isPremium,
      isPaid,
      pieceEffectiveTier,
      pieceRangeLabel,
      ensurePaid,
      ensurePremium,
      downgradeToFree,
      refreshTier,
      refreshSubscriptionBootstrap,
      ensureTier,
    };
  }, [
    allowedSelfStructureModes,
    autoRenew,
    canDowngradeToFree,
    downgradeToFree,
    ensurePaid,
    ensurePremium,
    ensureTier,
    entitlementStatus,
    expiresAt,
    loading,
    planCode,
    productId,
    refreshSubscriptionBootstrap,
    refreshTier,
    store,
    subscriptionBootstrap,
    subscriptionBootstrapError,
    subscriptionBootstrapLoaded,
    subscriptionBootstrapLoading,
    tier,
  ]);

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription() {
  const ctx = useContext(SubscriptionContext);

  if (!ctx) {
    const fallbackBootstrap = buildFallbackSubscriptionBootstrap();
    return {
      tier: "unknown",
      ownerId: null,
      loading: false,
      allowedSelfStructureModes: [],
      planCode: null,
      entitlementStatus: "none",
      expiresAt: null,
      autoRenew: false,
      store: null,
      productId: null,
      canDowngradeToFree: false,
      subscriptionBootstrap: fallbackBootstrap,
      subscriptionBootstrapLoading: false,
      subscriptionBootstrapLoaded: false,
      subscriptionBootstrapError: null,
      isPlus: false,
      isPremium: false,
      isPaid: false,
      downgradeToFree: async () => false,
      refreshTier: async () => "unknown",
      refreshSubscriptionBootstrap: async () => fallbackBootstrap,
      ensureTier: async () => "unknown",
      ensurePaid: async () => false,
      ensurePremium: async () => false,
      pieceEffectiveTier: "",
      pieceRangeLabel: "",
    };
  }

  return ctx;
}
