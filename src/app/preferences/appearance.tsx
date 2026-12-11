import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SummaryCard } from '@/components/common/SummaryCard';
import { ThemeSelector } from '@/components/settings/ThemeSelector';
import { useTheme } from '@/hooks/useTheme';

/**
 * Dedicated Appearance preferences route (FR-SE-02).
 */
export default function AppearancePreferencesScreen() {
  const { theme, mode, resolvedMode } = useTheme();

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <AppHeader
        title="Appearance"
        showBack
        onBackPress={() => router.back()}
      />

      <SummaryCard>
        <View style={styles.row}>
          <View
            style={[
              styles.iconChip,
              { backgroundColor: theme.colors.soft, borderRadius: theme.radius.sm },
            ]}
          >
            <Ionicons
              name={resolvedMode === 'dark' ? 'moon' : 'sunny'}
              size={20}
              color={theme.colors.primary}
            />
          </View>
          <View style={styles.meta}>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.sectionTitle, { color: theme.colors.text }]}
            >
              Theme Mode
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.caption, { color: theme.colors.textMuted }]}
            >
              Current: {mode.toUpperCase()} ({resolvedMode} active)
            </Text>
          </View>
        </View>

        <ThemeSelector style={{ marginTop: theme.spacing.lg }} />
      </SummaryCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 28,
    gap: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconChip: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
});
