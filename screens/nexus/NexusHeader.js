import React from "react";
import { Text, View } from "react-native";

import PieceScreenIntro from "../piece/PieceScreenIntro";
import CocolonPressable from "../../components/CocolonPressable";

export default function NexusHeader({
  titleRef,
  styles,
  colors,
  ui,
  canReadOwnPieces,
  handleOpenOwnerHistory,
}) {
  return (
    <View>
      <PieceScreenIntro titleRef={titleRef} colors={colors} ui={ui} />
      {canReadOwnPieces ? (
        <CocolonPressable
          style={styles.ownerHistoryButton}
          onPress={handleOpenOwnerHistory}
          accessibilityLabel="投稿履歴"
        >
          <Text style={styles.ownerHistoryButtonText}>投稿履歴</Text>
        </CocolonPressable>
      ) : null}
    </View>
  );
}
