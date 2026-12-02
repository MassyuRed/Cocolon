import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import SettingsScreen from "../screens/SettingsScreen";
import SettingsAppSettingsScreen from "../screens/SettingsAppSettingsScreen";
import SettingsOtherScreen from "../screens/SettingsOtherScreen";
import ChangePasswordScreen from "../screens/ChangePasswordScreen";
import BlockedUsersScreen from "../screens/BlockedUsersScreen";
import AccountScreen from "../screens/AccountScreen";
import NoticeHistoryScreen from "../screens/NoticeHistoryScreen";
import CocolonGuideScreen from "../screens/CocolonGuideScreen";
import SubscriptionSelectScreen from "../screens/SubscriptionSelectScreen";
import FollowListScreen from "../screens/FollowListScreen";
import { useTheme } from "../theme/ThemeContext";

const SettingsStack = createNativeStackNavigator();

export default function SettingsStackNavigator() {
  const { colors } = useTheme();
  return (
    <SettingsStack.Navigator
      initialRouteName="Settings"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.BG_SILVER },
      }}
    >
      <SettingsStack.Screen name="Settings" component={SettingsScreen} />
      <SettingsStack.Screen name="SettingsAppSettings" component={SettingsAppSettingsScreen} />
      <SettingsStack.Screen name="SettingsOther" component={SettingsOtherScreen} />
      <SettingsStack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <SettingsStack.Screen name="BlockedUsers" component={BlockedUsersScreen} />
      <SettingsStack.Screen name="Account" component={AccountScreen} />
      <SettingsStack.Screen name="NoticeHistory">
        {(props) => <NoticeHistoryScreen {...props} fromSettings />}
      </SettingsStack.Screen>
      <SettingsStack.Screen name="CocolonGuide" component={CocolonGuideScreen} />
      <SettingsStack.Screen name="SubscriptionSelect" component={SubscriptionSelectScreen} />
      <SettingsStack.Screen name="FollowListScreen" component={FollowListScreen} />
    </SettingsStack.Navigator>
  );
}
