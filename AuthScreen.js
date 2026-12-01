import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CocolonButton from "./components/CocolonButton";
import { useAuth } from "./AuthContext";
import { useSubscription } from "./SubscriptionContext";
import { resolveSubscriptionLinks } from "./lib/iap/iapRuntimeCatalog";
import { useTheme } from "./theme/ThemeContext";
import { makeUiTokens } from "./ui/uiTokens";

const DISPLAY_NAME_MAX_LENGTH = 15;
const MIN_PASSWORD_LENGTH = 6;

function normalizeDisplayName(value) {
  return String(value || "").trim();
}

async function openSignupDocument(url, label) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert("ページを開けませんでした", `${label}を開けませんでした。時間をおいてもう一度お試しください。`);
  }
}

function AuthField({ label, styles, editable, inputRef, ...inputProps }) {
  return (
    <View>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        ref={inputRef}
        style={styles.input}
        accessibilityLabel={label}
        placeholder={label}
        editable={editable}
        allowFontScaling
        autoCapitalize="none"
        autoCorrect={false}
        multiline={false}
        {...inputProps}
      />
    </View>
  );
}

function AuthActionLink({ label, onPress, disabled, styles, prominent = false }) {
  return (
    <TouchableOpacity
      style={prominent ? styles.secondaryAction : styles.actionLink}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      <Text style={[styles.linkText, prominent && styles.secondaryActionText]}>{label}</Text>
    </TouchableOpacity>
  );
}

function LoginForm({ emailField, passwordField, feedback, resend, submit, onForgot, onSignup, isBusy, styles }) {
  return (
    <>
      {emailField}
      {passwordField}
      {feedback}
      {submit}
      <AuthActionLink label="パスワードを忘れた方はこちら" onPress={onForgot} disabled={isBusy} styles={styles} />
      {resend}
      <View style={styles.accountActions}>
        <AuthActionLink label="アカウントを作成する" onPress={onSignup} disabled={isBusy} styles={styles} prominent />
      </View>
    </>
  );
}

function SignupForm({ nameField, emailField, passwordField, confirmationField, feedback, submit, onLogin, links, isBusy, styles }) {
  return (
    <>
      {nameField}
      {emailField}
      {passwordField}
      {confirmationField}
      <View style={styles.signupDocuments}>
        <Text style={styles.helpText}>登録前に、利用規約と個人情報・記録の取り扱いを確認できます。</Text>
        {[
          ["利用規約", links.terms_url],
          ["プライバシーポリシー", links.privacy_url],
        ].map(([label, url]) => (
          <TouchableOpacity
            key={label}
            style={styles.signupDocumentLink}
            accessibilityRole="link"
            accessibilityLabel={label}
            accessibilityHint="ブラウザで開きます"
            disabled={isBusy}
            onPress={() => openSignupDocument(url, label)}
          >
            <Text style={styles.linkText}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {feedback}
      {submit}
      <AuthActionLink label="ログインに戻る" onPress={onLogin} disabled={isBusy} styles={styles} />
    </>
  );
}

export default function AuthScreen() {
  const { colors, themeName } = useTheme();
  const ui = useMemo(() => makeUiTokens(colors, themeName), [colors, themeName]);
  const styles = useMemo(() => createStyles(colors, ui), [colors, ui]);
  const { subscriptionBootstrap } = useSubscription();
  const {
    signIn,
    signUp,
    resendSignupConfirmationEmail,
    authLoading,
    authError,
    clearAuthError,
    recoveryMode,
    sendPasswordResetEmail,
    completePasswordRecovery,
    cancelRecoveryMode,
  } = useAuth();

  // mode:
  // - signin: ログイン
  // - signup: 新規登録
  // - forgot: メール入力（パスワード再設定リンク送信）
  // - reset:  新しいパスワード設定（メールのリンクから起動したとき）
  const [mode, setMode] = useState(recoveryMode ? "reset" : "signin");
  const signupLinks = mode === "signup" ? resolveSubscriptionLinks(subscriptionBootstrap?.links) : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [displayName, setDisplayName] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [newPassword2, setNewPassword2] = useState("");

  const [info, setInfo] = useState("");
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [pendingAction, setPendingAction] = useState(false);
  const inFlight = useRef(false);
  const fields = useRef({});
  const isBusy = authLoading || pendingAction;
  const emailAddress = email.trim();
  const android = Platform.OS === "android";
  const commonFieldProps = {
    styles,
    editable: !isBusy,
    placeholderTextColor: ui.text.description,
    ...(android ? {
      selectionColor: colors.SURFACE_HIGHLIGHT,
      cursorColor: colors.TITLE_GOLD,
      selectionHandleColor: colors.TITLE_GOLD,
      underlineColorAndroid: "transparent",
    } : { selectionColor: colors.TITLE_GOLD, keyboardAppearance: themeName === "dark" ? "dark" : "light" }),
  };

  // recoveryMode が true になったら自動で reset 画面へ
  useEffect(() => {
    if (recoveryMode) {
      setMode("reset");
      setInfo("メールのリンクを確認しました。新しいパスワードを設定してください。");
      setPassword("");
      setPassword2("");
      clearAuthError?.();
    }
  }, [recoveryMode]);

  const switchTo = (nextMode) => {
    if (isBusy || inFlight.current) return;
    setMode(nextMode);
    setPassword("");
    setPassword2("");
    setInfo("");
    clearAuthError?.();
  };

  const runAuthAction = async (action) => {
    if (isBusy || inFlight.current) return;
    inFlight.current = true;
    setPendingAction(true);
    try {
      await action();
    } catch {
      // AuthContext exposes the message for the active flow.
    } finally {
      inFlight.current = false;
      setPendingAction(false);
    }
  };

  const cancelReset = () => runAuthAction(async () => {
    if (!await cancelRecoveryMode()) return;
    setMode("signin");
    setInfo("");
    setNewPassword("");
    setNewPassword2("");
    clearAuthError?.();
  });

  const showResendConfirm = useMemo(() => {
    if (!emailAddress || mode !== "signin") return false;
    if (emailAddress === confirmationEmail) return true;
    const text = `${authError || ""} ${info || ""}`.toLowerCase();
    return (
      text.includes("email not confirmed") ||
      text.includes("確認されていません") ||
      text.includes("メールを確認")
    );
  }, [emailAddress, mode, confirmationEmail, authError, info]);

  const handleResendConfirmation = () => runAuthAction(async () => {
    setInfo("");
    clearAuthError?.();
    await resendSignupConfirmationEmail({ email: emailAddress });
    setInfo("確認メールを再送しました。受信箱をご確認ください。");
  });

  const disabled = useMemo(() => {
    if (isBusy) return true;

    if (mode === "signin") {
      return !emailAddress || !password;
    }
    if (mode === "signup") {
      const nextDisplayName = normalizeDisplayName(displayName);
      if (!emailAddress || password.length < MIN_PASSWORD_LENGTH || !password2 || !nextDisplayName) return true;
      if (nextDisplayName.length > DISPLAY_NAME_MAX_LENGTH) return true;
      if (password !== password2) return true;
      return false;
    }
    if (mode === "forgot") {
      return !emailAddress;
    }
    if (mode === "reset") {
      if (!newPassword || !newPassword2) return true;
      if (newPassword.length < MIN_PASSWORD_LENGTH) return true;
      if (newPassword !== newPassword2) return true;
      return false;
    }

    return true;
  }, [isBusy, mode, emailAddress, password, password2, displayName, newPassword, newPassword2]);

  const primaryButtonLabel = useMemo(() => {
    switch (mode) {
      case "signin":
        return "ログイン";
      case "signup":
        return "アカウント作成";
      case "forgot":
        return "再設定リンクを送信";
      case "reset":
        return "新しいパスワードを設定";
      default:
        return "送信";
    }
  }, [mode]);

  const subtitle = useMemo(() => {
    switch (mode) {
      case "signin":
        return "ログイン";
      case "signup":
        return "アカウント作成";
      case "forgot":
        return "パスワード再設定";
      case "reset":
        return "新しいパスワード設定";
      default:
        return "";
    }
  }, [mode]);

  const handleSubmit = () => {
    if (disabled) return;
    return runAuthAction(async () => {
      setInfo("");
      clearAuthError?.();

      if (mode === "signin") {
        await signIn({ email: emailAddress, password });
        setPassword("");
        return;
      }

      if (mode === "signup") {
        const result = await signUp({ email: emailAddress, password, displayName: normalizeDisplayName(displayName) });
        setPassword("");
        setPassword2("");
        if (result?.needsConfirmation) {
          setConfirmationEmail(emailAddress);
          setInfo("確認メールを送りました。リンクでメールアドレスを確認したら、登録時のパスワードでログインできます。");
          setMode("signin");
        } else {
          setInfo("アカウントを作成しました。自動的にログインされます。");
        }
        return;
      }

      if (mode === "forgot") {
        await sendPasswordResetEmail({ email: emailAddress });
        setInfo(
          "このメールアドレスに対応するアカウントがある場合、再設定リンクが届きます。メールを確認してください。"
        );
        return;
      }

      if (mode === "reset") {
        await completePasswordRecovery({ newPassword });
        setNewPassword("");
        setNewPassword2("");
        setInfo("パスワードを更新しました。");
      }
    });
  };

  const feedback = (
    <>
      {!!authError && <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="assertive">{authError}</Text>}
      {!!info && <Text style={styles.info} accessibilityLiveRegion="polite">{info}</Text>}
    </>
  );
  const submit = (
    <CocolonButton style={styles.button} onPress={handleSubmit} disabled={disabled} loading={isBusy} title={primaryButtonLabel} />
  );
  const inputRef = name => node => { fields.current[name] = node; };
  const focusField = name => () => fields.current[name]?.focus();
  const emailField = (
    <AuthField {...commonFieldProps}
      label="メールアドレス"
      keyboardType="email-address"
      autoComplete={mode === "signin" ? "username" : "email"}
      importantForAutofill="yes"
      inputRef={inputRef("email")}
      returnKeyType={mode === "forgot" ? "send" : "next"}
      submitBehavior={mode === "forgot" ? "blurAndSubmit" : "submit"}
      onSubmitEditing={mode === "forgot" ? handleSubmit : focusField("password")}
      value={email}
      onChangeText={setEmail}
    />
  );
  const passwordField = (
    <AuthField {...commonFieldProps}
      label="パスワード"
      autoComplete={mode === "signup" ? "new-password" : "current-password"}
      importantForAutofill="yes"
      secureTextEntry
      inputRef={inputRef("password")}
      returnKeyType={mode === "signup" ? "next" : "go"}
      submitBehavior={mode === "signup" ? "submit" : "blurAndSubmit"}
      onSubmitEditing={mode === "signup" ? focusField("confirm") : handleSubmit}
      value={password}
      onChangeText={setPassword}
    />
  );
  const passwordMismatch = (first, second) => first && second && first !== second
    ? <Text style={styles.error} accessibilityLiveRegion="polite">パスワードが一致しません</Text> : null;

  return (
    <SafeAreaView edges={["top", "bottom", "left", "right"]} style={styles.safe}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.card} testID={`auth-${mode}`}>
            <Text style={styles.title}>Emlis</Text>
            <Text accessibilityRole="header" style={styles.subtitle}>{subtitle}</Text>
            {mode === "signin" && (
              <LoginForm styles={styles} emailField={emailField} passwordField={passwordField} feedback={feedback} submit={submit}
                isBusy={isBusy} onForgot={() => switchTo("forgot")} onSignup={() => switchTo("signup")}
                resend={showResendConfirm ? (
                  <AuthActionLink label="確認メールを再送する" onPress={handleResendConfirmation} disabled={isBusy} styles={styles} />
                ) : null}
              />
            )}
            {mode === "signup" && (
              <SignupForm styles={styles} emailField={emailField} passwordField={passwordField} links={signupLinks} submit={submit}
                isBusy={isBusy} onLogin={() => switchTo("signin")}
                nameField={(
                  <>
                    <AuthField {...commonFieldProps} label="ユーザー名" autoComplete="off" maxLength={DISPLAY_NAME_MAX_LENGTH}
                      returnKeyType="next" submitBehavior="submit" onSubmitEditing={focusField("email")}
                      value={displayName} onChangeText={setDisplayName}
                    />
                    <Text style={styles.noteText}>ユーザー名は、他のユーザーに表示されます。（{DISPLAY_NAME_MAX_LENGTH}文字まで）</Text>
                  </>
                )}
                confirmationField={(
                  <>
                    <AuthField {...commonFieldProps} label="パスワード（確認）" secureTextEntry autoComplete="off" importantForAutofill="no"
                      inputRef={inputRef("confirm")} returnKeyType="done" onSubmitEditing={handleSubmit}
                      value={password2} onChangeText={setPassword2}
                    />
                    <Text style={styles.noteText}>ログイン用のパスワードを{MIN_PASSWORD_LENGTH}文字以上で設定してください。</Text>
                  </>
                )}
                feedback={<>{passwordMismatch(password, password2)}{feedback}</>}
              />
            )}
            {mode === "forgot" && (
              <>
                <Text style={styles.helpText}>登録したメールアドレスに、パスワードを再設定するためのリンクを送ります。</Text>
                {emailField}
                {feedback}
                {submit}
                <AuthActionLink label="ログインに戻る" onPress={() => switchTo("signin")} disabled={isBusy} styles={styles} />
                <AuthActionLink label="アカウント作成へ" onPress={() => switchTo("signup")} disabled={isBusy} styles={styles} />
              </>
            )}
            {mode === "reset" && (
              <>
                <Text style={styles.helpText}>再設定後は「設定」→「その他」→「パスワード変更」から、好きなパスワードに変更できます。</Text>
                <AuthField {...commonFieldProps} label={`新しいパスワード（${MIN_PASSWORD_LENGTH}文字以上）`} secureTextEntry
                  autoComplete="new-password" importantForAutofill="yes"
                  returnKeyType="next" submitBehavior="submit" onSubmitEditing={focusField("resetConfirm")}
                  value={newPassword} onChangeText={setNewPassword}
                />
                <AuthField {...commonFieldProps} label="新しいパスワード（確認）" secureTextEntry autoComplete="off" importantForAutofill="no"
                  inputRef={inputRef("resetConfirm")} returnKeyType="done" onSubmitEditing={handleSubmit}
                  value={newPassword2} onChangeText={setNewPassword2}
                />
                {passwordMismatch(newPassword, newPassword2)}
                {feedback}
                {submit}
                <AuthActionLink label="キャンセルしてログインに戻る" onPress={cancelReset} disabled={isBusy} styles={styles} />
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(COLORS, ui) {
  const android = Platform.OS === "android";
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: COLORS.BG_SILVER },
    container: { flex: 1 },
    scroll: { flex: 1 },
    scrollContent: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 24 },
    card: {
      width: "100%", maxWidth: ui.layout.maxButtonWidth, alignSelf: "center",
      backgroundColor: COLORS.FIELD_BG, borderColor: COLORS.CARD_BORDER,
      borderWidth: 1, borderRadius: ui.radius.card, padding: 20,
      ...ui.shadow.float,
    },
    title: {
      fontFamily: "CormorantGaramond-Bold", fontSize: 38, textAlign: "center",
      marginBottom: 8, color: COLORS.BRAND_GOLD,
    },
    subtitle: { ...ui.typography.screenTitle, textAlign: "center", marginBottom: 24, color: COLORS.TITLE_GOLD },
    helpText: { ...ui.typography.description, marginBottom: 16, color: COLORS.TEXT_SUBTLE },
    fieldLabel: { ...ui.typography.description, color: COLORS.TEXT_ON_LIGHT, marginBottom: 6 },
    input: {
      fontSize: ui.typography.input.fontSize, fontWeight: "400", color: COLORS.TEXT_ON_LIGHT,
      borderWidth: 1, borderColor: COLORS.SECTION_BORDER, borderRadius: ui.radius.lg,
      paddingHorizontal: 16, paddingVertical: 10, marginBottom: 16, minHeight: 52,
      backgroundColor: COLORS.FIELD_BG,
      ...(android ? { textAlignVertical: "center", includeFontPadding: true } : {}),
    },
    button: { marginTop: 4 },
    accountActions: { borderTopWidth: 1, borderTopColor: COLORS.CARD_BORDER, marginTop: 12, paddingTop: 16 },
    actionLink: { minHeight: 44, paddingVertical: 6, justifyContent: "center", alignItems: "center" },
    secondaryAction: {
      minHeight: 48, paddingVertical: 8, paddingHorizontal: 12, justifyContent: "center", alignItems: "center",
      borderRadius: ui.radius.lg, borderWidth: 1, borderColor: COLORS.SECTION_BORDER, backgroundColor: COLORS.SURFACE_TONAL,
    },
    linkText: { ...ui.typography.button, color: COLORS.TITLE_GOLD, textAlign: "center", flexShrink: 1 },
    secondaryActionText: { color: COLORS.ON_SURFACE_TONAL },
    error: { ...ui.typography.description, color: COLORS.ERROR, backgroundColor: COLORS.ERROR_BG, padding: 12, borderRadius: 12, marginBottom: 12 },
    info: { ...ui.typography.description, color: COLORS.ON_SURFACE_TONAL, backgroundColor: COLORS.SURFACE_TONAL, padding: 12, borderRadius: 12, marginBottom: 12 },
    noteText: { ...ui.typography.description, color: COLORS.TEXT_SUBTLE, marginBottom: 12 },
    signupDocuments: { marginBottom: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.CARD_BORDER },
    signupDocumentLink: { minHeight: 44, alignItems: "flex-start", justifyContent: "center", paddingVertical: 6 },
  });
}
