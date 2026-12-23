import React, { useEffect, useRef } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import messaging from "@react-native-firebase/messaging";

import { ThemeProvider } from "./theme/ThemeContext";
import { AppRuntimeProvider } from "./AppRuntimeContext";
import { AuthProvider, useAuth } from "./AuthContext";
import { SubscriptionProvider, useSubscription } from "./SubscriptionContext";
import { TutorialProvider } from "./TutorialContext";
import { UnreadProvider } from "./UnreadContext";
import AppRuntimeBootstrapGate from "./runtime/AppRuntimeBootstrapGate";
import RootNavigator from "./navigation/RootNavigator";
import WithdrawnConsentNavigator from "./navigation/WithdrawnConsentNavigator";
import { AuthenticatedConsent, useConsentAccessMode, useConsentNavigationReady } from "./features/healthConsent/HealthConsent";
import { appLinking } from "./navigation/linkingRuntime";
import { requestOpenRouteFromNotification } from "./navigation/notificationRouting";
import { navigationRef, tryOpenRouteIfPending } from "./navigation/navigationRef";
import { startIapPurchaseObserver, stopIapPurchaseObserver } from "./lib/iap/iapService";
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

// Receipt/entitlement reconciliation is separate from health processing and
// remains available in withdrawn management, including store plan changes.
function useBillingObserver() {
  const { session, recoveryMode, authOwnerGeneration } = useAuth();
  const { subscriptionBootstrapLoaded } = useSubscription();
  useEffect(() => {
    if (!session?.user?.id || recoveryMode || !subscriptionBootstrapLoaded) {
      stopIapPurchaseObserver();
      return;
    }
    startIapPurchaseObserver().catch(e => {
      captureClientError(e, { event_name: "iap_observer_start_failed", scope: "iap" });
    });
    return () => stopIapPurchaseObserver();
  }, [session?.user?.id, recoveryMode, subscriptionBootstrapLoaded, authOwnerGeneration]);
}

function AppNavigation() {
  useBillingObserver();
  const ready = useConsentNavigationReady();
  const mode = useConsentAccessMode();
  useNotificationRouting(ready);
  if (mode === "withdrawn") {
    // No global navigation ref, links, notification listener, or normal tabs.
    // Changing modes destroys the old stack and any open input/generation UI.
    return <NavigationContainer key="withdrawn">
      <WithdrawnConsentNavigator />
    </NavigationContainer>;
  }
  return (
    <NavigationContainer key="granted" ref={navigationRef} linking={ready ? appLinking : undefined} onReady={() => ready && tryOpenRouteIfPending()}>
      <RootNavigator />
    </NavigationContainer>
  );
}
