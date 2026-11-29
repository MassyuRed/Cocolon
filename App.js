import React, { useEffect, useMemo } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import messaging from "@react-native-firebase/messaging";

import { ThemeProvider } from "./theme/ThemeContext";
import { AppRuntimeProvider } from "./AppRuntimeContext";
import { AuthProvider } from "./AuthContext";
import { SubscriptionProvider } from "./SubscriptionContext";
import { TutorialProvider } from "./TutorialContext";
import { UnreadProvider } from "./UnreadContext";
import AppRuntimeBootstrapGate from "./runtime/AppRuntimeBootstrapGate";
import RootNavigator from "./navigation/RootNavigator";
import { appLinking } from "./navigation/linkingRuntime";
import { requestOpenRouteFromNotification } from "./navigation/notificationRouting";
import { navigationRef, tryOpenRouteIfPending } from "./navigation/navigationRef";
import { captureClientError, initProductionMonitoring } from "./lib/monitoring";

export { navigationRef } from "./navigation/navigationRef";


export default function App({ initialSceneURL } = {}) {
  const linking = useMemo(() => initialSceneURL
    ? { ...appLinking, getInitialURL: () => appLinking.getInitialURL(initialSceneURL) }
    : appLinking, [initialSceneURL]);

  useEffect(() => {
    initProductionMonitoring();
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
      <ThemeProvider>
        <AppRuntimeProvider>
          <AuthProvider initialSceneURL={initialSceneURL}>
            <SubscriptionProvider>
              <TutorialProvider>
                <UnreadProvider>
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
                </UnreadProvider>
              </TutorialProvider>
            </SubscriptionProvider>
          </AuthProvider>
        </AppRuntimeProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
