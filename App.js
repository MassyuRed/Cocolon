import React, { useEffect, useRef } from "react";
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
import { AuthenticatedConsent, useConsentNavigationReady } from "./features/healthConsent/HealthConsent";
import { appLinking } from "./navigation/linkingRuntime";
import { requestOpenRouteFromNotification } from "./navigation/notificationRouting";
import { navigationRef, tryOpenRouteIfPending } from "./navigation/navigationRef";
import { captureClientError, initProductionMonitoring } from "./lib/monitoring";

export { navigationRef } from "./navigation/navigationRef";


export default function App() {
  useEffect(() => {
    initProductionMonitoring();
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppRuntimeProvider>
          <AuthProvider>
            <SubscriptionProvider>
              <TutorialProvider>
                <UnreadProvider>
                  <AppRuntimeBootstrapGate>
                    <AuthenticatedConsent>
                      <AppNavigation />
                    </AuthenticatedConsent>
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

function useNotificationRouting(enabled) {
  const checkedInitial = useRef(false);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const unsubscribeOpened = messaging().onNotificationOpenedApp((remoteMessage) => {
      if (active) requestOpenRouteFromNotification(remoteMessage);
    });

    if (!checkedInitial.current) messaging().getInitialNotification().then((remoteMessage) => {
      if (active) checkedInitial.current = true;
      if (active && remoteMessage) requestOpenRouteFromNotification(remoteMessage);
    }).catch((e) => {
      console.log("[push] getInitialNotification failed:", e?.message || e);
      captureClientError(e, { event_name: "push_initial_notification_failed", scope: "push" });
    });

    return () => {
      active = false;
      try {
        if (typeof unsubscribeOpened === "function") unsubscribeOpened();
      } catch {}
    };
  }, [enabled]);
}

function AppNavigation() {
  const ready = useConsentNavigationReady();
  useNotificationRouting(ready);
  return (
    <NavigationContainer ref={navigationRef} linking={ready ? appLinking : undefined} onReady={() => ready && tryOpenRouteIfPending()}>
      <RootNavigator />
    </NavigationContainer>
  );
}
