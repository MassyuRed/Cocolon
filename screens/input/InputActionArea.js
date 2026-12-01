import React from "react";
import { Platform, Text, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

import CocolonButton from "../../components/CocolonButton";
import CocolonSwitch from "../../components/CocolonSwitch";

export default function InputActionArea({
  notificationRef,
  pieceButtonRef,
  okButtonRef,
  doNotSendEmotionNotification,
  isSelfInsightSelected,
  isTutorialMode,
  registerInputInteraction,
  setSendEmotionNotification,
  handlePreviewPiece,
  canPreviewPiece,
  handleOk,
  canSubmit,
  submitting,
  styles,
  colors,
}) {
  return (
    <View style={styles.heroActionArea}>
      {!isSelfInsightSelected && (
        <View
          ref={notificationRef}
          collapsable={false}
          style={[styles.preferenceCard, styles.preferenceCardInActionArea]}
        >
          <View style={styles.preferenceRow}>
            <View style={styles.preferenceLeft}>
              <Ionicons
                name="notifications-outline"
                size={18}
                color={colors.TEXT_SUBTLE}
                style={styles.preferenceIcon}
              />
              <View style={styles.preferenceTextWrap}>
                <Text style={styles.preferenceTitle}>今回だけ感情通知を送らない</Text>
                <Text style={styles.preferenceDesc}>
                  この記録の感情通知を、公開を許可している相手にも送りません。
                </Text>
              </View>
            </View>
            <CocolonSwitch
              value={doNotSendEmotionNotification}
              onValueChange={(v) => {
                if (isTutorialMode) return;
                registerInputInteraction?.();
                setSendEmotionNotification(!v);
              }}
              thumbColor={
                Platform.OS === "android"
                  ? doNotSendEmotionNotification
                    ? "#FFFFFF"
                    : "#F9FAFB"
                  : undefined
              }
              disabled={isTutorialMode}
              accessibilityLabel="今回だけ感情通知を送らない"
            />
          </View>
        </View>
      )}

      {isTutorialMode ? <View ref={pieceButtonRef} collapsable={false} style={styles.buttonWrapper}>
        <CocolonButton
          variant="secondary"
          onPress={handlePreviewPiece}
          disabled={!canPreviewPiece}
          accessibilityLabel="ピースを生成する"
        >
          ピースを生成する
        </CocolonButton>
      </View> : null}

      <View ref={okButtonRef} collapsable={false} style={styles.buttonWrapper}>
        <CocolonButton
          variant="primary"
          onPress={handleOk}
          disabled={!canSubmit}
          loading={submitting}
          keepPrimaryColorsWhenDisabled
          accessibilityLabel="この内容でOK"
        >
          この内容でOK
        </CocolonButton>
      </View>
    </View>
  );
}
