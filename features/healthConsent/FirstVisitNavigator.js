// This navigator is only for the tutorial. It has no shared navigation ref,
// deep-link configuration, notification handler or route to account data.
import React, { useEffect, useRef, useState } from "react";
import CocolonButton from "../../components/CocolonButton";
import { SafeAreaView } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTutorial } from "../../TutorialContext";
import AppStartupLoadingView from "../../runtime/AppStartupLoadingView";
import InputScreen from "../../screens/InputScreen";
import TutorialFlowScreen from "../../screens/TutorialFlowScreen";
import AnalysisScreen from "../../screens/AnalysisScreen";
import PieceEntryScreen from "../../screens/PieceEntryScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const options = { headerShown: false, gestureEnabled: false };

function InputTutorial() {
  const { tutorialStep } = useTutorial();
  return <Stack.Navigator screenOptions={options}>
    {tutorialStep === 1
      ? <Stack.Screen name="TutorialIntro" component={TutorialFlowScreen} />
      : <Stack.Screen name="Input" component={InputScreen} />}
  </Stack.Navigator>;
}

function AnalysisTutorial() {
  return <Stack.Navigator screenOptions={options}>
    <Stack.Screen name="Analysis" component={AnalysisScreen} />
  </Stack.Navigator>;
}

function PieceTutorial() {
  return <Stack.Navigator screenOptions={options}>
    <Stack.Screen name="Piece" component={PieceEntryScreen} />
    <Stack.Screen name="TutorialFlow" component={TutorialFlowScreen} />
  </Stack.Navigator>;
}

export default function FirstVisitNavigator() {
  const { isTutorialMode, startTutorial, setTutorialStep, skipTutorial } = useTutorial();
  const [unavailable, setUnavailable] = useState(false);
  const started = useRef(false);
  useEffect(() => {
    if (!isTutorialMode && !started.current) {
      started.current = true;
      if (startTutorial() !== false) setTutorialStep(1);
      else setUnavailable(true);
    }
  }, [isTutorialMode, startTutorial, setTutorialStep]);
  if (unavailable) return <SafeAreaView>
    <CocolonButton title="チュートリアルを閉じる" onPress={skipTutorial} />
  </SafeAreaView>;
  if (!isTutorialMode) return <AppStartupLoadingView />;
  return <NavigationContainer>
    <Tab.Navigator initialRouteName="Input" tabBar={() => null} backBehavior="none" screenOptions={options}>
      <Tab.Screen name="Input" component={InputTutorial} />
      <Tab.Screen name="Analysis" component={AnalysisTutorial} />
      <Tab.Screen name="Piece" component={PieceTutorial} />
    </Tab.Navigator>
  </NavigationContainer>;
}
