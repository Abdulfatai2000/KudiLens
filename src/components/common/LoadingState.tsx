import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

export interface LoadingStateProps {
  message?: string;
  size?: 'small' | 'large';
  style?: StyleProp<ViewStyle>;
}

/**
 * Centered loading spinner with optional helper message.
 */
export function LoadingState({
  message = 'Loading...',
  size = 'large',
  style,
}: LoadingStateProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, style]} accessibilityLiveRegion="polite">
      <ActivityIndicator size={size} color={theme.colors.primary} />
      {message ? (
        <Text
          maxFontSizeMultiplier={1.3}
          style={[
            theme.typography.body,
            { color: theme.colors.textMuted, marginTop: theme.spacing.md },
          ]}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
});
