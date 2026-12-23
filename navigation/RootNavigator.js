import React, { useEffect, useLayoutEffect } from "react";
import { View } from "react-native";

import { useAuth } from "../AuthContext";
import AuthScreen from "../AuthScreen";
import { useTutorial } from "../TutorialContext";
import { startPushTokenSync, syncPushTokenOnce } from "../lib/pushToken";
import { captureClientError } from "../lib/monitoring";
import { setNotificationNavigationOwner, tryOpenRouteIfPending } from "./navigationRef";
import AppStartupLoadingView from "../runtime/AppStartupLoadingView";
import MainTabs from "./MainTabs";

export default function RootNavigator() {
  const { session, initializing, recoveryMode, authOwnerGeneration } = useAuth();
  const { tutorialResetToken } = useTutorial();

  useLayoutEffect(() => {
    setNotificationNavigationOwner(session?.user?.id, !initializing && !recoveryMode);
    return () => setNotificationNavigationOwner(null, false);
  }, [initializing, recoveryMode, session?.user?.id, authOwnerGeneration]);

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
  return <MainTabs key={`main-tabs-${session.user.id}-${tutorialResetToken || 0}`} />;
}
