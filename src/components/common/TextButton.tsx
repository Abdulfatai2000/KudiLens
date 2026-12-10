import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/hooks/useTheme';

export interface TextButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'default' | 'muted' | 'danger' | 'accent';
  underline?: boolean;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

/**
 * Ghost/link text button with at least 44px touch height.
 */
export function TextButton({
  label,
  onPress,
  disabled = false,
  tone = 'default',
  underline = false,
  style,
  labelStyle,
  accessibilityLabel,
}: TextButtonProps) {
  const { theme } = useTheme();

  const colorMap: Record<NonNullable<TextButtonProps['tone']>, string> = {
    default: theme.colors.text,
    muted: theme.colors.textMuted,
    danger: theme.colors.dangerText,
    accent: theme.isDark ? theme.colors.primary : theme.brand.navy900,
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          opacity: disabled ? 0.4 : pressed ? 0.65 : 1,
        },
        style,
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.3}
        style={[
          styles.label,
          {
            color: colorMap[tone],
            textDecorationLine: underline ? 'underline' : 'none',
            textDecorationColor: theme.colors.primary,
          },
          labelStyle,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
});
