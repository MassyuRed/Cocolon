// A previously consenting user can manage existing records and their account
// without entering the normal workspace. Never mount MainTabs, InputScreen,
// generation routes, following feeds, push handlers or unread polling here.
import React, { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../AuthContext";
import { useTheme } from "../theme/ThemeContext";
import { makeUiTokens } from "../ui/uiTokens";
import CocolonButton from "../components/CocolonButton";
import { SettingsConsent } from "../features/healthConsent/HealthConsent";
import AnalysisHistoryScreen from "../screens/AnalysisHistoryScreen";
import PieceOwnerHistoryScreen from "../screens/PieceOwnerHistoryScreen";
import SubscriptionSelectScreen from "../screens/SubscriptionSelectScreen";
import SettingsOtherScreen from "../screens/SettingsOtherScreen";

const Stack = createNativeStackNavigator();

function ManagementHome({ navigation }) {
  const { session, authOwnerGeneration } = useAuth();
  const { colors, themeName } = useTheme();
  const ui = makeUiTokens(colors, themeName);
  const [consentOpen, setConsentOpen] = useState(false);
  return <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
    <Text accessibilityRole="header" style={[ui.typography.modalTitle, { color: colors.TITLE_GOLD }]}>感情入力</Text>
    <Text style={[ui.typography.description, { color: colors.TEXT_ON_LIGHT }]}>
      健康情報の取り扱いへの同意を撤回しています。現在、新たな文章入力やAIによる生成はできません。
    </Text>
    <CocolonButton title="送信" disabled accessibilityLabel="感情入力の送信" />
    <View style={{ gap: 12, paddingTop: 12 }}>
      <Text accessibilityRole="header" style={[ui.typography.modalTitle, { color: colors.TITLE_GOLD }]}>記録と契約の管理</Text>
      <CocolonButton title="感情入力履歴" variant="secondary" onPress={() => navigation.navigate("WithdrawnHistory")} />
      <CocolonButton title="保存済みピース" variant="secondary" onPress={() => navigation.navigate("WithdrawnPieces")} />
      <CocolonButton title="プランと契約の管理" variant="secondary" onPress={() => navigation.navigate("WithdrawnSubscriptions")} />
      <CocolonButton title="健康情報の取り扱い" variant="secondary" onPress={() => setConsentOpen(true)} />
      <CocolonButton title="アカウントの管理" variant="secondary" onPress={() => navigation.navigate("WithdrawnAccount")} />
    </View>
    {consentOpen && <SettingsConsent owner={session?.user?.id} generation={authOwnerGeneration}
      onClose={() => setConsentOpen(false)} />}
  </ScrollView>;
}

const History = ({ navigation }) =>
  <AnalysisHistoryScreen withdrawnManagement navigation={navigation} onBack={() => navigation.goBack()} />;
const Pieces = ({ navigation }) =>
  <PieceOwnerHistoryScreen withdrawnManagement navigation={navigation} />;
const Account = ({ navigation }) =>
  <SettingsOtherScreen withdrawnManagement navigation={navigation} />;

export default function WithdrawnConsentNavigator() {
  const { colors } = useTheme();
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.BG_SILVER }}>
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.BG_SILVER } }}>
      <Stack.Screen name="WithdrawnHome" component={ManagementHome} />
      <Stack.Screen name="WithdrawnHistory" component={History} />
      <Stack.Screen name="WithdrawnPieces" component={Pieces} />
      <Stack.Screen name="WithdrawnSubscriptions" component={SubscriptionSelectScreen} />
      <Stack.Screen name="WithdrawnAccount" component={Account} />
    </Stack.Navigator>
  </SafeAreaView>;
}
