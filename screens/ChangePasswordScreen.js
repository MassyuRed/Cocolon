import React, { useEffect, useMemo, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";

import { useAuth } from "../AuthContext";
import CocolonButton from "../components/CocolonButton";
import { useOwnerRequestScope } from "../hooks/useOwnerRequestScope";
import { applyTypographyTokens } from "../ui/applyTypographyTokens";
import { AnalysisMenuScroll, AnalysisSubHeader, useAnalysisMenuStyles } from "./AnalysisMenuCommon";

const PASSWORD_MIN_LENGTH = 6;

function changeErrorMessage(error) {
  switch (error?.code) {
    case "invalid_credentials":
    case "current_password_mismatch":
      return "現在のパスワードが正しくありません。";
    case "reauthentication_not_valid":
    case "otp_expired":
      return "確認コードが正しくないか、有効期限が切れています。";
    case "same_password":
      return "現在と異なるパスワードを入力してください。";
    case "weak_password":
      return "このパスワードは設定できません。別のパスワードを入力してください。";
    case "email_unavailable":
      return "このアカウントにはログイン用のメールアドレスがありません。";
    case "account_changed":
    case "session_not_found":
    case "http_401":
      return "ログイン情報を確認できません。ログインし直してからお試しください。";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
    case "http_429":
      return "時間をおいてから、もう一度お試しください。";
    default:
      return "通信状況を確認して、もう一度お試しください。";
  }
}

export default function ChangePasswordScreen({ navigation }) {
  const { user, authOwnerGeneration, changePassword } = useAuth();
  const focused = useIsFocused();
  const { scope, isCurrent } = useOwnerRequestScope(focused ? user?.id : null, authOwnerGeneration);
  const { colors, ui } = useAnalysisMenuStyles();
  const styles = useMemo(() => createStyles(colors, ui), [colors, ui]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [nonce, setNonce] = useState("");
  const [status, setStatus] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [needsCode, setNeedsCode] = useState(false);
  const [changed, setChanged] = useState(false);
  const inFlight = useRef(null);

  useEffect(() => {
    inFlight.current = null;
    setCurrentPassword("");
    setNewPassword("");
    setConfirmation("");
    setNonce("");
    setStatus(null);
    setFeedback(null);
  }, [scope]);

  useEffect(() => {
    setNeedsCode(false);
    setChanged(false);
  }, [user?.id, authOwnerGeneration, focused]);

  const mismatch = !!confirmation && newPassword !== confirmation;
  const samePassword = !!newPassword && newPassword === currentPassword;
  const busy = status !== null;
  const canSubmit = !!user?.email && !!currentPassword && newPassword.length >= PASSWORD_MIN_LENGTH
    && newPassword === confirmation && !samePassword && (!needsCode || !!nonce.trim());

  async function run(requestCode = false) {
    if (inFlight.current || !isCurrent(scope) || (!requestCode && !canSubmit)) return;
    const request = {};
    inFlight.current = request;
    setStatus(requestCode ? "code" : "save");
    setFeedback(null);
    try {
      await changePassword({
        currentPassword, newPassword, nonce: nonce.trim(), requestCode,
        expectedUserId: scope.owner, signal: scope.options.signal,
      });
      if (!isCurrent(scope)) return;
      if (requestCode) {
        setFeedback({ text: "確認コードを送信しました。メールをご確認ください。" });
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmation("");
        setNonce("");
        setChanged(true);
      }
    } catch (error) {
      if (!isCurrent(scope)) return;
      if (error?.code === "reauthentication_needed") {
        setNeedsCode(true);
        setFeedback({ text: "確認コードをメールで受け取り、入力してください。" });
      } else {
        setFeedback({ error: true, text: changeErrorMessage(error) });
      }
    } finally {
      if (inFlight.current === request) {
        inFlight.current = null;
        if (isCurrent(scope)) setStatus(null);
      }
    }
  }

  const renderField = (label, value, onChangeText, autoComplete, textContentType) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        editable={!busy}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={Platform.OS === "android" ? autoComplete : undefined}
        textContentType={Platform.OS === "ios" ? textContentType : undefined}
        cursorColor={colors.TITLE_GOLD}
        selectionColor={colors.SURFACE_HIGHLIGHT}
        selectionHandleColor={colors.TITLE_GOLD}
        underlineColorAndroid="transparent"
        style={styles.input}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <AnalysisMenuScroll>
        <AnalysisSubHeader title="パスワード変更" onBack={() => navigation.goBack()} />
        {changed ? (
          <View style={styles.form}>
            <Text accessibilityLiveRegion="polite" style={styles.notice}>パスワードを変更しました。</Text>
            <CocolonButton title="設定へ戻る" onPress={() => navigation.goBack()} />
          </View>
        ) : (
          <View style={styles.form}>
            {renderField("現在のパスワード", currentPassword, setCurrentPassword, "current-password", "password")}
            {renderField("新しいパスワード（6文字以上）", newPassword, setNewPassword, "new-password", "newPassword")}
            {renderField("新しいパスワード（確認）", confirmation, setConfirmation, "new-password", "newPassword")}
            {mismatch || samePassword ? (
              <Text accessibilityLiveRegion="polite" style={styles.error}>
                {mismatch ? "新しいパスワードが一致しません。" : "現在と異なるパスワードを入力してください。"}
              </Text>
            ) : null}
            {needsCode ? (
              <View style={styles.field}>
                <CocolonButton variant="secondary" title="確認コードを送信" disabled={busy}
                  loading={status === "code"} onPress={() => run(true)} />
                <Text style={styles.label}>確認コード</Text>
                <TextInput accessibilityLabel="確認コード" value={nonce} onChangeText={setNonce} editable={!busy}
                  keyboardType="number-pad" autoComplete="one-time-code" autoCapitalize="none"
                  cursorColor={colors.TITLE_GOLD} selectionColor={colors.SURFACE_HIGHLIGHT}
                  selectionHandleColor={colors.TITLE_GOLD}
                  underlineColorAndroid="transparent" style={styles.input} />
              </View>
            ) : null}
            {feedback ? <Text accessibilityLiveRegion="polite" style={feedback.error ? styles.error : styles.notice}>{feedback.text}</Text> : null}
            {!user?.email ? <Text style={styles.notice}>ログイン用のメールアドレスを確認できません。</Text> : null}
            <CocolonButton title="変更する" onPress={() => run()} disabled={busy || !canSubmit} loading={status === "save"} />
          </View>
        )}
      </AnalysisMenuScroll>
    </KeyboardAvoidingView>
  );
}

function createStyles(colors, ui) {
  return StyleSheet.create(applyTypographyTokens({
    screen: { flex: 1, backgroundColor: colors.BG_SILVER },
    form: { alignSelf: "center", width: "100%", maxWidth: 520, paddingVertical: 20, gap: 16 },
    field: { gap: 6 },
    label: { color: colors.TEXT_ON_LIGHT },
    input: {
      minHeight: 52,
      borderWidth: 1,
      borderColor: colors.CARD_BORDER,
      borderRadius: ui.radius.md,
      color: colors.TEXT_ON_LIGHT,
      backgroundColor: colors.FIELD_BG,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    notice: { color: colors.TEXT_ON_LIGHT },
    error: { color: colors.ERROR },
  }, ui, { label: "button", input: "input", notice: "body", error: "description" }));
}
