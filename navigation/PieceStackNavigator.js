import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import PieceEntryScreen from "../screens/PieceEntryScreen";
import PieceLibraryScreen from "../screens/PieceLibraryScreen";
import TutorialFlowScreen from "../screens/TutorialFlowScreen";
import PieceHistoryMenuScreen from "../screens/PieceHistoryMenuScreen";
import { PieceSavedActionScreen } from "../screens/PieceOwnerHistoryScreen";
import PieceCreateScreen from "../screens/PieceCreateScreen";
import ResonanceHistoryListScreen from "../screens/ResonanceHistoryListScreen";
import ResonanceHistoryDetailScreen from "../screens/ResonanceHistoryDetailScreen";
import EmotionLogScreen from "../screens/EmotionLogScreen";
import AccountScreen from "../screens/AccountScreen";
import CocolonGuideScreen from "../screens/CocolonGuideScreen";
import SubscriptionSelectScreen from "../screens/SubscriptionSelectScreen";
import FollowListScreen from "../screens/FollowListScreen";

const PieceStack = createNativeStackNavigator();

export default function PieceStackNavigator({ linkPayload, onConsumeLinkPayload, onEmotionLogDisplayed, saveRecovery,
  pieceUnreadStatus, onPieceRead, emotionLogUnreadStatus, resonanceUnreadStatus, onResonanceHistoryRead,
  onResonanceChanged, preloadPieceLists }) {
  return (
    <PieceStack.Navigator initialRouteName="Piece" screenOptions={{ headerShown: false }}>
      <PieceStack.Screen name="Piece">
        {(navProps) => (
          <PieceEntryScreen
            {...navProps}
            preloadPieceLists={preloadPieceLists}
            linkPayload={linkPayload}
            onConsumeLinkPayload={onConsumeLinkPayload}
            pieceUnreadStatus={pieceUnreadStatus}
            onPieceRead={onPieceRead}
            emotionLogUnreadStatus={emotionLogUnreadStatus}
            onEmotionLogDisplayed={onEmotionLogDisplayed}
            resonanceUnreadStatus={resonanceUnreadStatus}
            onResonanceHistoryRead={onResonanceHistoryRead}
            onResonanceChanged={onResonanceChanged}
            onOpenSubscription={() => {
              try {
                navProps?.navigation?.navigate("SubscriptionSelect");
              } catch {}
            }}
          />
        )}
      </PieceStack.Screen>

      <PieceStack.Screen name="PieceLibrary">
        {navProps => <PieceLibraryScreen {...navProps} onResonanceChanged={onResonanceChanged} />}
      </PieceStack.Screen>
      <PieceStack.Screen name="TutorialFlow" component={TutorialFlowScreen} />
      <PieceStack.Screen name="PieceHistory">
        {navProps => <PieceHistoryMenuScreen {...navProps} onOpenPostedHistory={() => {
          onConsumeLinkPayload?.();
          navProps.navigation.popTo("Piece", { openPostedHistory: true });
        }} />}
      </PieceStack.Screen>
      <PieceStack.Screen name="PieceCreate">
        {navProps => <PieceCreateScreen {...navProps} saveRecovery={saveRecovery} />}
      </PieceStack.Screen>
      <PieceStack.Screen name="PieceSavedAction" component={PieceSavedActionScreen} />
      <PieceStack.Screen name="ResonanceHistoryList">
        {navProps => <ResonanceHistoryListScreen {...navProps} resonanceUnreadStatus={resonanceUnreadStatus}
          onResonanceHistoryRead={onResonanceHistoryRead} />}
      </PieceStack.Screen>
      <PieceStack.Screen name="ResonanceHistoryDetail" component={ResonanceHistoryDetailScreen} />
      <PieceStack.Screen name="EmotionLog">
        {(navProps) => (
          <EmotionLogScreen
            {...navProps}
            screenMode="log"
            onEmotionLogDisplayed={onEmotionLogDisplayed}
            emotionLogUnreadStatus={emotionLogUnreadStatus}
          />
        )}
      </PieceStack.Screen>
      <PieceStack.Screen name="Account" component={AccountScreen} />
      <PieceStack.Screen name="CocolonGuide" component={CocolonGuideScreen} />
      <PieceStack.Screen name="SubscriptionSelect" component={SubscriptionSelectScreen} />
      <PieceStack.Screen name="FollowListScreen" component={FollowListScreen} />
    </PieceStack.Navigator>
  );
}
