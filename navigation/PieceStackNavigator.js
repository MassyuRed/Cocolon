import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import PieceEntryScreen from "../screens/PieceEntryScreen";
import TutorialFlowScreen from "../screens/TutorialFlowScreen";
import PieceOwnerHistoryScreen from "../screens/PieceOwnerHistoryScreen";
import PieceCreateScreen from "../screens/PieceCreateScreen";
import EmotionLogScreen from "../screens/EmotionLogScreen";
import AccountScreen from "../screens/AccountScreen";
import CocolonGuideScreen from "../screens/CocolonGuideScreen";
import SubscriptionSelectScreen from "../screens/SubscriptionSelectScreen";
import FollowListScreen from "../screens/FollowListScreen";

const PieceStack = createNativeStackNavigator();

export default function PieceStackNavigator({ onEmotionLogDisplayed, saveRecovery }) {
  return (
    <PieceStack.Navigator initialRouteName="Piece" screenOptions={{ headerShown: false }}>
      <PieceStack.Screen name="Piece">
        {(navProps) => (
          <PieceEntryScreen
            {...navProps}
          />
        )}
      </PieceStack.Screen>

      <PieceStack.Screen name="TutorialFlow" component={TutorialFlowScreen} />
      <PieceStack.Screen name="PieceOwnerHistory" component={PieceOwnerHistoryScreen} />
      <PieceStack.Screen name="PieceCreate">
        {navProps => <PieceCreateScreen {...navProps} saveRecovery={saveRecovery} />}
      </PieceStack.Screen>
      <PieceStack.Screen name="EmotionLog">
        {(navProps) => (
          <EmotionLogScreen
            {...navProps}
            screenMode="log"
            onEmotionLogDisplayed={onEmotionLogDisplayed}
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
