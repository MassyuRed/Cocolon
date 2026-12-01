import React, { useEffect, useMemo } from "react";
import { AppState } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import messaging from "@react-native-firebase/messaging";

import { ThemeProvider } from "./theme/ThemeContext";
import { AppRuntimeProvider } from "./AppRuntimeContext";
import { AuthProvider } from "./AuthContext";
import { SubscriptionProvider } from "./SubscriptionContext";
import { TutorialProvider } from "./TutorialContext";
import AppRuntimeBootstrapGate from "./runtime/AppRuntimeBootstrapGate";
import RootNavigator from "./navigation/RootNavigator";
import { appLinking } from "./navigation/linkingRuntime";
import { requestOpenRouteFromNotification } from "./navigation/notificationRouting";
import { navigationRef, tryOpenRouteIfPending } from "./navigation/navigationRef";
import { captureClientError, initProductionMonitoring } from "./lib/monitoring";
import { preparePieceExportCache } from "./features/piece/pieceExportCache";

export { navigationRef } from "./navigation/navigationRef";


export default function App({ initialSceneURL } = {}) {
  const linking = useMemo(() => initialSceneURL
    ? { ...appLinking, getInitialURL: () => appLinking.getInitialURL(initialSceneURL) }
    : appLinking, [initialSceneURL]);

  useEffect(() => {
    initProductionMonitoring();
  }, []);

  useEffect(() => {
    const cleanPieceCache = (state) => {
      if (state === "active") void preparePieceExportCache().catch(() => {});
    };
    cleanPieceCache(AppState.currentState);
    const subscription = AppState.addEventListener("change", cleanPieceCache);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const openedMessageIds = new Set();
    let active = true;
    const openNotification = (remoteMessage) => {
      if (!active || !remoteMessage) return;
      const { messageId } = remoteMessage;
      if (messageId) {
        if (openedMessageIds.has(messageId)) return;
        openedMessageIds.add(messageId);
      }
      requestOpenRouteFromNotification(remoteMessage);
    };
    const unsubscribeOpened = messaging().onNotificationOpenedApp(openNotification);

    messaging().getInitialNotification().then(openNotification).catch((e) => {
      console.log("[push] getInitialNotification failed:", e?.message || e);
      captureClientError(e, { event_name: "push_initial_notification_failed", scope: "push" });
    });

    return () => {
      active = false;
      try {
        if (typeof unsubscribeOpened === "function") unsubscribeOpened();
      } catch {}
    };
  }, []);

  return (
    <SafeAreaProvider>
      <AppRuntimeProvider>
        <AuthProvider initialSceneURL={initialSceneURL}>
          <SubscriptionProvider>
            <ThemeProvider>
              <TutorialProvider>
                <AppRuntimeBootstrapGate>
                  <NavigationContainer
                    ref={navigationRef}
                    linking={linking}
                    onReady={() => {
                      tryOpenRouteIfPending();
                    }}
                  >
                    <RootNavigator />
                  </NavigationContainer>
                </AppRuntimeBootstrapGate>
              </TutorialProvider>
            </ThemeProvider>
          </SubscriptionProvider>
        </AuthProvider>
      </AppRuntimeProvider>
    </SafeAreaProvider>
  );
}
