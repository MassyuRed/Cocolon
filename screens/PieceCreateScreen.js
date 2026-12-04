import React, { useLayoutEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { useAuth } from '../AuthContext';
import { useAppRuntime } from '../AppRuntimeContext';
import { useTutorial } from '../TutorialContext';
import { useTheme } from '../theme/ThemeContext';
import { makeUiTokens } from '../ui/uiTokens';
import CocolonBackButton from '../components/CocolonBackButton';
import InputPieceActionArea from './input/InputPieceActionArea';

// Navigation contains only the saved ID, expected owner and opaque request key.
// The saved-source API remains authoritative; no response text is Piece input.
export default function PieceCreateScreen({ route, navigation, saveRecovery }) {
  const { session, accountDisplayName } = useAuth();
  const { colors, themeName } = useTheme();
  const ui = makeUiTokens(colors, themeName);
  const { isTutorialMode } = useTutorial();
  const { isFeatureEnabled } = useAppRuntime();
  const focused = useIsFocused();
  const host = useRef(null);
  const consumed = useRef(new Set());
  const savedInput = route?.params?.savedInput;
  const owner = session?.user?.id || '';
  const bound = !isTutorialMode && !!owner && savedInput?.expectedUserId === owner;
  const active = bound && focused && isFeatureEnabled('piece_v2_preview_enabled', false) === true;

  useLayoutEffect(() => {
    if (!savedInput || !active || !host.current || consumed.current.has(savedInput.idempotencyKey)) return;
    // Consume the explicit navigation request before starting any IO. A return
    // to the tab, runtime refresh or account change never repeats creation.
    consumed.current.add(savedInput.idempotencyKey);
    void host.current.createFromSavedInput();
  }, [savedInput, active]);

  return <SafeAreaView edges={['left', 'right']} style={[styles.page, { backgroundColor: colors.BG_SILVER }]}>
    <View style={styles.header}>
      <CocolonBackButton onPress={() => navigation.goBack()} accessibilityLabel="前の画面に戻る" style={styles.headerSide} />
      <Text accessibilityRole="header" style={[ui.typography.screenTitle, styles.title, { color: colors.TITLE_GOLD }]}>ピースの文章</Text>
      <View style={styles.headerSide} />
    </View>
    <View style={styles.content}>
      {/* Keep same-request save/cancel recovery through runtime/focus changes. */}
      {bound ? <InputPieceActionArea colors={colors} ui={ui} ref={host} savedInput={savedInput}
        navigation={navigation} active={active} creationMode textFirst displayName={accountDisplayName}
        onCloseScreen={() => navigation.goBack()} saveRecovery={saveRecovery} /> : null}
      {focused && !active ? <Text accessibilityRole="alert" style={{ ...ui.typography.body, color: colors.TEXT_ON_LIGHT }}>
          現在、この記録からピースを作成できません。
        </Text> : null}
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8,
    paddingHorizontal: 20, paddingTop: 16, marginBottom: 16, width: '100%', maxWidth: 680, alignSelf: 'center' },
  headerSide: { width: 44 },
  title: { flex: 1, minWidth: 0, flexShrink: 1, textAlign: 'center' },
  content: { flex: 1, paddingHorizontal: 20, paddingBottom: 16, width: '100%', maxWidth: 680, alignSelf: 'center' },
});
