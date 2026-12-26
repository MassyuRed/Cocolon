import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Linking, Platform, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

import AuthScreen from "../../AuthScreen";
import AppStartupLoadingView from "../../runtime/AppStartupLoadingView";
import HomeScreenIntro from "../../screens/input/HomeScreenIntro";
import FirstVisitNavigator from "./FirstVisitNavigator";
import { useAuth } from "../../AuthContext";
import { useTutorial } from "../../TutorialContext";
import { useOwnerRequestScope } from "../../hooks/useOwnerRequestScope";
import ConsentCheckbox from "../../components/ConsentCheckbox";
import CocolonButton from "../../components/CocolonButton";
import { makeUiTokens, MODAL_ORIENTATIONS } from "../../ui/uiTokens";
import { useTheme } from "../../theme/ThemeContext";
import { healthConsentClient } from "./healthConsentStore";

const WithdrawConsent = createContext(null);
const NavigationReady = createContext(false);
const ConsentAccessMode = createContext(null);
export const useConsentAccessMode = () => useContext(ConsentAccessMode);
export const useConsentNavigationReady = () => useContext(NavigationReady);

// All signed-in screens, startup prompts, links and notification listeners are
// children of this guard. A dismissed native sheet cannot expose the workspace.
export function AuthenticatedConsent({ children }) {
  const { session, initializing, recoveryMode, authOwnerGeneration } = useAuth();
  const { tutorialFlagsLoaded, isTutorialMode, tutorialCompleted, tutorialSkipped,
    tutorialCompletionInProgress } = useTutorial();
  const owner = session?.user?.id;
  if (initializing) return <AppStartupLoadingView />;
  if (!owner || recoveryMode) return <AuthScreen />;
  if (!tutorialFlagsLoaded || tutorialCompletionInProgress) return <AppStartupLoadingView />;
  const identity = JSON.stringify([owner, authOwnerGeneration]);
  if (isTutorialMode || !(tutorialCompleted || tutorialSkipped)) {
    return <FirstVisitNavigator key={identity} />;
  }
  return <ConsentDialog key={identity} owner={owner} generation={authOwnerGeneration}>
    {children}
  </ConsentDialog>;
}

export function SettingsConsent({ owner, generation, onClose }) {
  const focused = useIsFocused();
  if (!focused || !owner) return null;
  return <ConsentDialog key={JSON.stringify([owner, generation])} owner={owner}
    generation={generation} onClose={onClose} />;
}

function ConsentDialog({ owner, generation, children, onClose }) {
  const withdraw = useContext(WithdrawConsent);
  const { signOut } = useAuth();
  const { scope, isCurrent } = useOwnerRequestScope(owner, generation);
  const { colors, themeName } = useTheme();
  const ui = makeUiTokens(colors, themeName);
  const { typography } = ui;
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(null);
  const [checks, setChecks] = useState(null);
  const [linkError, setLinkError] = useState(false);
  const [exitError, setExitError] = useState(false);
  const request = useRef(null);
  const settings = !!onClose;
  const current = result?.scope === scope ? result : null;
  const record = current?.record;
  // Bind the two choices to this exact read. A new account, foreground
  // session, retry, withdrawal or changed receipt starts with both unchecked.
  const health = !!record && checks?.source === current && checks.health === true;
  const overseas = !!record && checks?.source === current && checks.overseas === true;
  const granted = record?.decision === "granted";
  const withdrawn = record?.decision === "withdrawn";
  const busy = saving === scope;
  const title = [typography.modalTitle, { color: colors.TITLE_GOLD }];
  const text = [typography.description, { color: colors.TEXT_ON_LIGHT }];
  const link = [typography.description, styles.link, { color: colors.TITLE_GOLD }];

  const confirmRecord = useCallback(confirmed => {
    setResult(previous => {
      // A slower read must not restore an earlier consent revision that a
      // settings request has already superseded in this foreground scope.
      if (previous?.scope === scope && previous.record?.revision > confirmed.revision) return previous;
      return { scope, record: confirmed };
    });
  }, [scope]);

  const lockWorkspace = useCallback(confirmed => {
    if (!isCurrent(scope)) return;
    if (confirmed) confirmRecord(confirmed);
    else {
      setResult(null);
      setAttempt(n => n + 1);
    }
  }, [isCurrent, scope, confirmRecord]);

  useEffect(() => {
    if (!isCurrent(scope)) return;
    let active = true;
    request.current = null;
    healthConsentClient.read(scope.options).then(value => {
      if (!active || !isCurrent(scope)) return;
      // A settings read can detect a change made elsewhere; always reconcile
      // against the authoritative record, including when already withdrawn.
      confirmRecord(value);
      if (settings && withdraw) withdraw(value);
    }).catch(() => {
      if (!active || !isCurrent(scope)) return;
      if (settings && withdraw) withdraw(null);
      else setResult(previous => previous?.scope === scope && previous.record ? previous :
        { scope, error: "設定を確認できませんでした。" });
    });
    return () => { active = false; };
  }, [attempt, scope, isCurrent, settings, withdraw, confirmRecord]);

  function changeCheck(field, value) {
    if (!record || !isCurrent(scope) || request.current === scope) return;
    setChecks(previous => ({
      ...(previous?.source === current ? previous : { source: current }),
      [field]: value,
    }));
  }

  async function save(decision) {
    if (!record || !isCurrent(scope) || request.current === scope) return;
    const grant = decision === "granted";
    if (grant && !(health && overseas)) return;
    request.current = scope;
    setSaving(scope);
    try {
      const confirmed = await healthConsentClient.save(scope.options, record, decision,
        grant && health, grant && overseas);
      if (!isCurrent(scope)) return;
      confirmRecord(confirmed);
      if (settings && withdraw) withdraw(confirmed);
    } catch {
      if (!isCurrent(scope)) return;
      // Never keep a stale grant if the withdrawal might have reached the server.
      if (settings && withdraw) withdraw(null);
      else setResult({ scope, error: "変更結果を確認できませんでした。最新の設定を読み直してください。" });
    } finally {
      if (isCurrent(scope)) {
        request.current = null;
        setSaving(null);
      }
    }
  }

  async function decline() {
    if (!isCurrent(scope) || request.current === scope) return;
    request.current = scope;
    setSaving(scope);
    setExitError(false);
    setChecks(null);
    try {
      await signOut({ skipPushTokenClear: true, rethrow: true, expectedUserId: owner });
    } catch {
      if (isCurrent(scope)) setExitError(true);
    } finally {
      if (isCurrent(scope)) {
        request.current = null;
        setSaving(null);
      }
    }
  }

  function documentLink(label, page) {
    return <Pressable accessibilityRole="link" accessibilityLabel={label} disabled={busy}
      onPress={() => {
        setLinkError(false);
        Linking.openURL("https://emlis.app/" + page).catch(() => setLinkError(true));
      }} style={styles.target}><Text style={link}>{label}</Text></Pressable>;
  }

  // After a grant, retain the same mounted navigator and draft state on resume.
  // Cover it and suspend all incoming routes until this session is revalidated.
  // A new identity remounts the entire gate. A denial or error removes the tree.
  const previousMode = result?.record?.decision;
  const checkingAgain = !current && ["granted", "withdrawn"].includes(previousMode);
  const accessMode = granted ? "granted" : withdrawn ? "withdrawn" : checkingAgain ? previousMode : null;
  if (!settings && accessMode) {
    return <WithdrawConsent.Provider value={lockWorkspace}>
      <NavigationReady.Provider value={granted}>
        <ConsentAccessMode.Provider value={accessMode}>
          <View style={checkingAgain ? styles.hidden : styles.workspace}
            pointerEvents={checkingAgain ? "none" : "auto"} accessibilityElementsHidden={checkingAgain}
            importantForAccessibility={checkingAgain ? "no-hide-descendants" : "auto"}>
            {children}
          </View>
          {checkingAgain ? <Modal visible animationType="none" supportedOrientations={MODAL_ORIENTATIONS}
            onRequestClose={() => {}}><AppStartupLoadingView /></Modal> : null}
        </ConsentAccessMode.Provider>
      </NavigationReady.Provider>
    </WithdrawConsent.Provider>;
  }
  if (!settings && !current) return <AppStartupLoadingView />;

  return <>
    {!settings ? <SafeAreaView style={[styles.home, { backgroundColor: colors.BG_SILVER }]}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <HomeScreenIntro colors={colors} ui={ui} />
    </SafeAreaView> : null}
    <Modal visible transparent animationType="none" supportedOrientations={MODAL_ORIENTATIONS}
      onRequestClose={() => {
        if (busy) return;
        if (settings) onClose();
        else if (Platform.OS === "android") BackHandler.exitApp();
      }}>
    <SafeAreaView style={styles.backdrop}>
      <View style={[styles.card, { backgroundColor: colors.FIELD_BG }]} accessibilityViewIsModal>
        <ScrollView contentContainerStyle={styles.contents} bounces={false}>
          <Text accessibilityRole="header" style={title}>健康情報の取り扱い</Text>
          {!current ? <ActivityIndicator accessibilityLabel="設定を確認中" color={colors.TITLE_GOLD} /> : null}
          {current?.error ? <>
            <Text accessibilityRole="alert" style={text}>{current.error}</Text>
            <CocolonButton title="設定を読み直す" onPress={() => { setResult(null); setAttempt(n => n + 1); }} />
          </> : null}
          {record ? <>
            {settings ? <Text accessibilityLiveRegion="polite" style={text}>
              {granted ? "現在、同意しています。" : record.decision === "withdrawn" ? "同意を撤回しています。" : "現在、同意していません。"}
            </Text> : null}
            <Text style={text}>Emlisでは、ご自身の健康に関することも記録できます。健康情報の取り扱いについて、以下の内容をご確認ください。</Text>
            <Text style={text}>病歴、診断名、治療内容などが記録や回答に含まれると、その内容も保存されます。EmlisAIは、返事や問い、分析結果、ピースを作るために、関連する履歴を含めて必要な部分を原文のまま処理することがあります。</Text>
            <Text style={text}>健康情報を含まない通常の記録も、AI処理のため国外の委託先で取り扱います。</Text>
            <Text style={text}>AI処理を米国のRunpod Inc.に委託します。計算はスウェーデンで行います。保守やログ、バックアップには米国など他の国が関わることがあります。</Text>
            <View>
              <View style={styles.details}>
                <Text style={text}>スウェーデンでは、EUの一般データ保護規則（GDPR）が個人データの利用や本人の権利を定めています。米国では民間の全分野を一律に規律する連邦の個人情報保護法はなく、分野や州によって保護の内容が異なります。</Text>
                <Text style={text}>米国では、犯罪捜査や国家安全保障のため、法律に基づき政府機関が事業者に情報の提供を求める制度があります。適用される条件や手続きは法律によって異なります。</Text>
                <Text style={text}>EmlisはRunpodとのデータ処理契約に基づき、情報の取り扱いを委託しています。Runpodが公開している契約には、委託者の指示に従う処理、担当者の守秘、アクセス管理、再委託先への同等の保護義務が定められています。</Text>
                <Text style={text}>保守の担当拠点や再委託先は作業内容によって変わるため、すべての取扱国をあらかじめ特定することはできません。</Text>
                <Text style={text}>記録の本文はフォロワーに公開されません。通常の感情入力では、初期設定で許可した相手に名前、日時、感情と強さが通知されます。ピースの投稿や画像の共有は別の操作です。共有前に内容をご確認ください。</Text>
                <Text style={text}>未成年の方は保護者など法定代理人と一緒に確認し、その同意を得てください。</Text>
              </View>
              {documentLink("利用規約", "terms#health")}
              {documentLink("プライバシーポリシー", "privacy#health")}
              {documentLink("国外の制度と委託先の保護措置", "privacy#partners")}
              {linkError ? <Text accessibilityRole="alert" style={text}>ページを開けませんでした。もう一度お試しください。</Text> : null}
            </View>
            <Text style={text}>ほかの方を特定できる健康情報は書かないでください。</Text>
            {granted ? <>
              <Text style={text}>撤回した場合、新たな文章入力やAIによる生成ができなくなります。保存済みの記録の削除やプラン変更は引き続き行えます。有料プランは自動で解約されません。</Text>
              <CocolonButton title="同意を撤回する" variant="secondary" disabled={busy} onPress={() => save("withdrawn")} />
            </> : <>
              <Text style={text}>同意は設定から撤回できます。撤回後は新たな文章入力やAIによる生成ができなくなります。</Text>
              <Text style={text}>上記の健康情報の取得・保存、EmlisAIでの利用および国外の委託先への提供について、ご同意いただける場合は「同意する」を選択してください。</Text>
              <ConsentCheckbox label="健康情報の取得・保存およびEmlisAIによる利用に同意します。"
                checked={health} disabled={busy} onChange={value => changeCheck("health", value)} />
              <ConsentCheckbox label="AI処理に必要な情報を国外の委託先に提供することに同意します。"
                checked={overseas} disabled={busy} onChange={value => changeCheck("overseas", value)} />
              <CocolonButton title="同意する" disabled={busy || !health || !overseas} onPress={() => save("granted")} />
            </>}
            {busy ? <Text accessibilityLiveRegion="polite" style={text}>設定を保存しています…</Text> : null}
          </> : null}
          {!settings && !granted ? <CocolonButton title="同意しない" variant="secondary" disabled={busy} onPress={decline} /> : null}
          {exitError ? <Text accessibilityRole="alert" style={text}>ログアウトできませんでした。もう一度お試しください。</Text> : null}
          {settings ? <CocolonButton variant="secondary" title="閉じる" disabled={busy} onPress={onClose} /> : null}
        </ScrollView>
      </View>
    </SafeAreaView>
    </Modal>
  </>;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "center", alignItems: "center", padding: 12, backgroundColor: "rgba(0,0,0,0.44)" },
  card: { width: "100%", maxWidth: 520, maxHeight: "96%", borderRadius: 24, overflow: "hidden" },
  contents: { padding: 20, gap: 14 },
  details: { gap: 10, paddingVertical: 10 },
  link: { textDecorationLine: "underline" },
  target: { minHeight: 44, justifyContent: "center" },
  home: { flex: 1, padding: 20 },
  workspace: { flex: 1 },
  hidden: { display: "none" },
});
