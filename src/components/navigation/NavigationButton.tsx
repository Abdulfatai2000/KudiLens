import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/hooks/useTheme';

export interface NavigationButtonProps {
  icon?: React.ReactNode;
  glyph?: string;
  label?: string;
  accessibilityLabel: string;
  onPress: () => void;
  variant?: 'soft' | 'ghost' | 'primary';
  style?: StyleProp<ViewStyle>;
}

/**
 * Accessible 44x44+ navigation/header action button.
 */
export function NavigationButton({
  icon,
  glyph,
  label,
  accessibilityLabel,
  onPress,
  variant = 'soft',
  style,
}: NavigationButtonProps) {
  const { theme } = useTheme();

  const backgroundColor =
    variant === 'primary'
      ? theme.colors.primary
      : variant === 'soft'
        ? theme.colors.soft
        : 'transparent';

  const contentColor =
    variant === 'primary' ? theme.colors.onPrimary : theme.colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          borderRadius: theme.radius.pill,
          paddingHorizontal: label ? theme.spacing.md : 0,
          opacity: pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      {icon ??
        (glyph ? (
          <Text style={[styles.glyph, { color: contentColor }]}>{glyph}</Text>
        ) : null)}
      {label ? (
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.caption, styles.label, { color: contentColor }]}
        >
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 44,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  glyph: {
    fontSize: 18,
    fontWeight: '700',
  },
  label: {
    fontWeight: '700',
  },
});
