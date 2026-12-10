import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

export interface FormErrorProps {
  message?: string | null;
  style?: StyleProp<ViewStyle>;
}

/**
 * Accessible inline validation error (pairs vector icon + danger text).
 */
export function FormError({ message, style }: FormErrorProps) {
  const { theme } = useTheme();

  if (!message) {
    return null;
  }

  return (
    <View accessibilityRole="alert" style={[styles.row, style]}>
      <Ionicons name="alert-circle" size={14} color={theme.colors.dangerText} />
      <Text
        maxFontSizeMultiplier={1.3}
        style={[theme.typography.caption, styles.text, { color: theme.colors.dangerText }]}
      >
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  text: {
    flex: 1,
  },
});
