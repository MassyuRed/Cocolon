import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import CocolonButton from "../../components/CocolonButton";
import CocolonSwitch from "../../components/CocolonSwitch";
import { apiGet, apiPatch } from "../../lib/apiClient";
import { FOLLOW_WIRE } from "../../lib/compat/legacyWireContracts";
import { MODAL_ORIENTATIONS } from "../../ui/uiTokens";

const sharingOptions = [
  { key: "can_view_pieces", label: "ピース投稿" },
  { key: "can_receive_emotion_notifications", label: "感情通知" },
];

const receptionOptions = [
  { key: "receive_piece_posts", label: "ピース投稿" },
  { key: "receive_emotion_notifications", label: "感情通知" },
];

function requireContentSettings(value, targetId, isFollowing) {
  const targetKey = isFollowing ? "owner_user_id" : "follower_user_id";
  const options = isFollowing ? receptionOptions : sharingOptions;
  if (value?.[targetKey] !== targetId || options.some(({ key }) => typeof value[key] !== "boolean")) {
    throw new Error("Follow settings unavailable");
  }
  return value;
}

export default function FollowerVisibilityMenu({
  follower, ownerRequest, isOwnerCurrent, onClose, isFollowing, allowVisibility, onReceptionChanged, onRemove, colors, ui,
}) {
  const showContentSettings = isFollowing || allowVisibility;
  const settingsLabel = isFollowing ? "受け取り設定" : "公開範囲";
  const [settings, setSettings] = useState(null);
  const [busy, setBusy] = useState(showContentSettings ? "load" : null);
  const [error, setError] = useState("");
  const [removeError, setRemoveError] = useState(false);
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  const activeRequest = useRef(null);
  const followerId = follower.id;
  const targetPath = isFollowing
    ? `${FOLLOW_WIRE.routes.following}/${encodeURIComponent(followerId)}/content-reception`
    : `${FOLLOW_WIRE.routes.followers}/${encodeURIComponent(followerId)}/content-visibility`;

  const loadSettings = useCallback(async () => {
    if (!showContentSettings || activeRequest.current || !isOwnerCurrent(ownerRequest)) return;
    const request = {};
    activeRequest.current = request;
    setBusy("load");
    setError("");
    setSettings(null);

    try {
      const url = isFollowing ? targetPath : FOLLOW_WIRE.routes.followerContentVisibility;
      const result = await apiGet(url, ownerRequest.options);
      if (activeRequest.current !== request || !isOwnerCurrent(ownerRequest)) return;
      const row = isFollowing ? result
        : Array.isArray(result?.items) && result.items.find(item => item?.follower_user_id === followerId);
      setSettings(requireContentSettings(row, followerId, isFollowing));
    } catch {
      if (activeRequest.current === request && isOwnerCurrent(ownerRequest)) {
        setError(`${settingsLabel}を取得できませんでした。`);
      }
    } finally {
      if (activeRequest.current === request) {
        activeRequest.current = null;
        if (isOwnerCurrent(ownerRequest)) setBusy(null);
      }
    }
  }, [followerId, isFollowing, isOwnerCurrent, ownerRequest, settingsLabel, showContentSettings, targetPath]);

  useEffect(() => {
    void loadSettings();
    return () => { activeRequest.current = null; };
  }, [loadSettings]);

  const setContentSetting = async (key, enabled) => {
    if (typeof enabled !== "boolean" || !settings || settings[key] === enabled || activeRequest.current || !isOwnerCurrent(ownerRequest)) return;
    const request = {};
    activeRequest.current = request;
    setBusy("save");
    setError("");

    try {
      const result = await apiPatch(targetPath, { [key]: enabled }, ownerRequest.options);
      const confirmed = requireContentSettings(result, followerId, isFollowing);
      if (confirmed[key] !== enabled) throw new Error("Follow settings not confirmed");
      if (isFollowing) onReceptionChanged(key);
      if (activeRequest.current !== request || !isOwnerCurrent(ownerRequest)) return;
      setSettings(confirmed);
    } catch {
      if (activeRequest.current === request && isOwnerCurrent(ownerRequest)) {
        setSettings(null);
        setError(`変更結果を確認できませんでした。${settingsLabel}を読み直してください。`);
      }
    } finally {
      if (activeRequest.current === request) {
        activeRequest.current = null;
        if (isOwnerCurrent(ownerRequest)) setBusy(null);
      }
    }
  };

  const remove = async () => {
    if (activeRequest.current || !isOwnerCurrent(ownerRequest)) return;
    const request = {};
    activeRequest.current = request;
    setBusy("delete");
    setRemoveError(false);
    try {
      const removed = await onRemove();
      if (activeRequest.current === request && isOwnerCurrent(ownerRequest)) {
        if (removed) onClose();
        else setRemoveError(true);
      }
    } finally {
      if (activeRequest.current === request) {
        activeRequest.current = null;
        if (isOwnerCurrent(ownerRequest)) setBusy(null);
      }
    }
  };

  const mutating = busy === "save" || busy === "delete";
  const close = () => {
    if (mutating) return;
    if (confirmingRemoval) {
      setConfirmingRemoval(false);
      setRemoveError(false);
    } else {
      onClose();
    }
  };
  const removeLabel = isFollowing ? "フォローを解除" : "フォロワーから削除";
  const confirmLabel = isFollowing ? "解除する" : "削除する";
  const removalQuestion = isFollowing
    ? `${follower.name}へのフォローを解除しますか？`
    : `${follower.name}をフォロワーから削除しますか？`;
  const showOptions = !confirmingRemoval && showContentSettings;
  const options = isFollowing ? receptionOptions : sharingOptions;
  const enabledLabel = isFollowing ? "受け取る" : "公開";
  const disabledLabel = isFollowing ? "受け取らない" : "非公開";
  return (
    <Modal visible transparent animationType="fade" onRequestClose={close} supportedOrientations={MODAL_ORIENTATIONS}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.backdrop}>
          <View style={[styles.card, { backgroundColor: colors.FIELD_BG, borderColor: colors.CARD_BORDER }]} accessibilityViewIsModal>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text
                accessibilityRole="header"
                style={[styles.title, ui?.typography?.sectionTitle, { color: colors.TEXT_ON_LIGHT }]}
              >
                {confirmingRemoval ? removalQuestion : `${follower.name}のフォロー設定`}
              </Text>
              {showOptions && settings ? options.map(({ key, label }) => (
                <View key={key} style={styles.option}>
                  <View style={styles.optionText}>
                    <Text style={[ui?.typography?.body, { color: colors.TEXT_ON_LIGHT }]}>{label}</Text>
                    <Text style={[ui?.typography?.meta, { color: colors.TEXT_SUBTLE }]}>
                      {settings[key] ? enabledLabel : disabledLabel}
                    </Text>
                  </View>
                  <CocolonSwitch
                    accessibilityLabel={label}
                    accessibilityHint={`オンで${enabledLabel}、オフで${disabledLabel}`}
                    disabled={!!busy}
                    value={settings[key]}
                    onValueChange={enabled => void setContentSetting(key, enabled)}
                  />
                </View>
              )) : null}
              {showOptions && (busy === "load" || busy === "save") ? (
                <ActivityIndicator color={colors.TITLE_GOLD} accessibilityLabel={`${settingsLabel}を${busy === "save" ? "保存中" : "確認中"}`} />
              ) : null}
              {showOptions && error ? (
                <>
                  <Text accessibilityRole="alert" style={[ui?.typography?.body, { color: colors.ERROR }]}>{error}</Text>
                  <CocolonButton variant="secondary" title={`${settingsLabel}を読み直す`} onPress={loadSettings} />
                </>
              ) : null}
              {removeError ? (
                <Text accessibilityRole="alert" style={[ui?.typography?.body, { color: colors.ERROR }]}>
                  フォロー関係を削除できませんでした。
                </Text>
              ) : null}
            </ScrollView>
            {confirmingRemoval ? (
              <CocolonButton variant="secondary" title="キャンセル" disabled={mutating} onPress={close} />
            ) : null}
            <CocolonButton
              key={confirmingRemoval ? "confirm-removal" : "request-removal"}
              variant="secondary"
              title={confirmingRemoval ? confirmLabel : removeLabel}
              accessibilityLabel={confirmingRemoval ? undefined : `${follower.name}：${removeLabel}`}
              disabled={!!busy}
              loading={busy === "delete"}
              onPress={confirmingRemoval ? remove : () => setConfirmingRemoval(true)}
              style={{ backgroundColor: colors.ERROR_BG, borderColor: colors.ERROR }}
              textStyle={{ color: colors.ERROR }}
            />
            {!confirmingRemoval ? (
              <CocolonButton variant="secondary" title="閉じる" disabled={mutating} onPress={close} />
            ) : null}
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1, justifyContent: "center", alignItems: "center",
    padding: 20, backgroundColor: "rgba(15, 23, 42, 0.38)",
  },
  card: {
    width: "100%", maxWidth: 480, maxHeight: "100%",
    padding: 20, borderRadius: 24, borderWidth: 1, gap: 12,
  },
  title: { marginBottom: 12 },
  option: {
    minHeight: 52, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12,
  },
  optionText: { flex: 1, minWidth: 0 },
});
