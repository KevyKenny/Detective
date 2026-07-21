import React from 'react';
import { View, StyleSheet, ScrollView, ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme';
import { Header } from './Header';

interface ScreenContainerProps extends ViewProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  scroll?: boolean;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}

export function ScreenContainer({
  title,
  showBack,
  onBack,
  scroll = true,
  rightAction,
  children,
  style,
}: ScreenContainerProps) {
  const content = scroll ? (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, style]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.flex, style]}>{children}</View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {title && (
        <Header title={title} showBack={showBack} onBack={onBack} rightAction={rightAction} />
      )}
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  flex: { flex: 1 },
});
