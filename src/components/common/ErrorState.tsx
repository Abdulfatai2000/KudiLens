import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { SecondaryButton } from './SecondaryButton';

export interface ErrorStateProps {
  title?: string;
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Safe error recovery block with non-color-only indicator and optional retry button.
 */
export function ErrorState({
  title = 'Something went wrong',
  message,
  retryLabel = 'Try again',
  onRetry,
  style,
}: ErrorStateProps) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.danger,
          borderRadius: theme.radius.card,
          padding: theme.spacing.xl,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.badge,
          { backgroundColor: theme.colors.dangerBg, borderRadius: theme.radius.pill },
        ]}
      >
        <Text style={[styles.badgeText, { color: theme.colors.dangerText }]}>!</Text>
      </View>

      <Text
        maxFontSizeMultiplier={1.3}
        style={[
          theme.typography.sectionTitle,
          styles.centered,
          { color: theme.colors.text, marginTop: theme.spacing.md },
        ]}
      >
        {title}
      </Text>

      <Text
        maxFontSizeMultiplier={1.3}
        style={[
          theme.typography.body,
          styles.centered,
          { color: theme.colors.textMuted, marginTop: theme.spacing.xs },
        ]}
      >
        {message}
      </Text>

      {onRetry ? (
        <View style={styles.retryWrap}>
          <SecondaryButton label={retryLabel} onPress={onRetry} fullWidth={false} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 20,
    fontWeight: '800',
  },
  centered: {
    textAlign: 'center',
  },
  retryWrap: {
    marginTop: 16,
  },
});
