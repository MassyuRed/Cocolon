import React, { useEffect, useLayoutEffect } from "react";
import { View } from "react-native";

import { useAuth } from "../AuthContext";
import AuthScreen from "../AuthScreen";
import { useSubscription } from "../SubscriptionContext";
import { useTutorial } from "../TutorialContext";
import { UnreadProvider } from "../UnreadContext";
import { startIapPurchaseObserver, stopIapPurchaseObserver } from "../lib/iap/iapService";
import { startPushTokenSync, syncPushTokenOnce } from "../lib/pushToken";
import { captureClientError } from "../lib/monitoring";
import { setDeepInsightNotificationAccess, setNotificationNavigationOwner, tryOpenRouteIfPending } from "./navigationRef";
import { getDeepInsightTier } from "../features/home/deepInsightAccess";
import AppStartupLoadingView from "../runtime/AppStartupLoadingView";
import MainTabs from "./MainTabs";

export default function RootNavigator() {
  const { session, initializing, recoveryMode, authOwnerGeneration } = useAuth();
  const { subscriptionBootstrapLoaded, tier, loading, ownerId: subscriptionOwnerId } = useSubscription();
  const { tutorialResetToken } = useTutorial();
  const ownerId = session?.user?.id;
  const deepInsightTier = getDeepInsightTier(tier, loading, ownerId, subscriptionOwnerId);

  useLayoutEffect(() => {
    setNotificationNavigationOwner(session?.user?.id, !initializing && !recoveryMode);
    return () => setNotificationNavigationOwner(null, false);
  }, [initializing, recoveryMode, session?.user?.id, authOwnerGeneration]);

  useLayoutEffect(() => {
    setDeepInsightNotificationAccess(ownerId, deepInsightTier);
  }, [ownerId, deepInsightTier, initializing, recoveryMode, authOwnerGeneration]);

  useEffect(() => {
    if (!session || recoveryMode || !subscriptionBootstrapLoaded) {
      stopIapPurchaseObserver();
      return;
    }
    startIapPurchaseObserver().catch((e) => {
      console.log("IAP observer start failed:", e?.message || e);
      captureClientError(e, { event_name: "iap_observer_start_failed", scope: "iap" });
    });
    return () => {
      stopIapPurchaseObserver();
    };
  }, [!!session, recoveryMode, subscriptionBootstrapLoaded]);

  useEffect(() => {
    if (!session || recoveryMode) return;
    const userId = session?.user?.id;
    if (!userId) return;
    syncPushTokenOnce({ userId }).catch((e) => {
      console.log("[push] syncPushTokenOnce failed:", e?.message || e);
      captureClientError(e, { event_name: "push_token_sync_once_failed", scope: "push" });
    });
    let unsubscribe = null;
    try {
      unsubscribe = startPushTokenSync({ userId });
    } catch (e) {
      console.log("[push] startPushTokenSync failed:", e?.message || e);
      captureClientError(e, { event_name: "push_token_sync_start_failed", scope: "push" });
    }
    return () => {
      try {
        if (typeof unsubscribe === "function") unsubscribe();
      } catch {}
    };
  }, [session?.user?.id, recoveryMode]);

  useEffect(() => {
    if (!session || recoveryMode) return;
    const t = setTimeout(() => {
      tryOpenRouteIfPending();
    }, 0);
    return () => { clearTimeout(t); };
  }, [!!session, recoveryMode]);

  if (initializing) {
    return <AppStartupLoadingView />;
  }

  if (recoveryMode) return <AuthScreen />;
  if (!session) return <AuthScreen />;
  return (
    <UnreadProvider key={`${session.user.id}:${authOwnerGeneration}`}>
      <MainTabs key={`main-tabs-${session.user.id}-${tutorialResetToken || 0}`} />
    </UnreadProvider>
  );
}
