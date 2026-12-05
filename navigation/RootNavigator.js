import React, { useEffect, useLayoutEffect, useState } from "react";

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
import EmlisTutorialScreen from "../screens/EmlisTutorialScreen";
import MainTabs from "./MainTabs";

function AccountEntry({ session, authOwnerGeneration, tutorialResetToken, offerTutorial }) {
  // Acknowledging the intro does not dismiss the guided flow that is on screen.
  const [showTutorial, setShowTutorial] = useState(offerTutorial);
  useEffect(() => {
    if (showTutorial) return;
    const timer = setTimeout(tryOpenRouteIfPending, 0);
    return () => clearTimeout(timer);
  }, [showTutorial]);

  if (showTutorial) {
    return <EmlisTutorialScreen onFirstVisitExit={() => setShowTutorial(false)} />;
  }
  return (
    <UnreadProvider key={`${session.user.id}:${authOwnerGeneration}`}>
      <MainTabs key={`main-tabs-${session.user.id}-${tutorialResetToken || 0}`} />
    </UnreadProvider>
  );
}

export default function RootNavigator() {
  const { session, initializing, recoveryMode, checkingRecoveryLink, authOwnerGeneration } = useAuth();
  const authPending = initializing || checkingRecoveryLink;
  const { subscriptionBootstrapLoaded, tier, loading, ownerId: subscriptionOwnerId, refreshTier } = useSubscription();
  const { tutorialResetToken, tutorialFlagsLoaded, tutorialFlagsError,
    retryTutorialFlags, tutorialCompleted, tutorialSkipped } = useTutorial();
  const ownerId = session?.user?.id;
  const deepInsightTier = getDeepInsightTier(tier, loading, ownerId, subscriptionOwnerId);

  useLayoutEffect(() => {
    setNotificationNavigationOwner(session?.user?.id, !authPending && !recoveryMode);
    return () => setNotificationNavigationOwner(null, false);
  }, [authPending, recoveryMode, session?.user?.id, authOwnerGeneration]);

  useLayoutEffect(() => {
    setDeepInsightNotificationAccess(ownerId, deepInsightTier);
  }, [ownerId, deepInsightTier, initializing, recoveryMode, authOwnerGeneration]);

  useLayoutEffect(() => {
    if (!ownerId || authPending || recoveryMode || !subscriptionBootstrapLoaded) return;
    startIapPurchaseObserver({
      expectedUserId: ownerId,
      onVerifiedPurchase: (afterStoreVerification) => refreshTier({ force: true, afterStoreVerification }),
    }).catch((e) => {
      console.log("IAP observer start failed:", e?.message || e);
      captureClientError(e, { event_name: "iap_observer_start_failed", scope: "iap" });
    });
    return stopIapPurchaseObserver;
  }, [ownerId, authOwnerGeneration, authPending, recoveryMode, subscriptionBootstrapLoaded, refreshTier]);

  useEffect(() => {
    if (!session || authPending || recoveryMode) return;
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
  }, [session?.user?.id, authPending, recoveryMode]);

  if (authPending) {
    return <AppStartupLoadingView />;
  }

  if (recoveryMode) return <AuthScreen />;
  if (!session) return <AuthScreen />;
  if (!tutorialFlagsLoaded) {
    return <AppStartupLoadingView onRetry={tutorialFlagsError ? retryTutorialFlags : undefined} />;
  }

  return (
    <AccountEntry key={`${ownerId}:${authOwnerGeneration}`}
      session={session} authOwnerGeneration={authOwnerGeneration} tutorialResetToken={tutorialResetToken}
      offerTutorial={!tutorialCompleted && !tutorialSkipped} />
  );
}
