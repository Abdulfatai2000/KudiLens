import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { AppIconName } from '@/utils/formatters';

export interface NavigationButtonProps {
  icon?: React.ReactNode;
  iconName?: AppIconName;
  glyph?: string;
  label?: string;
  accessibilityLabel: string;
  onPress: () => void;
  variant?: 'soft' | 'ghost' | 'primary';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Accessible 44x44+ navigation/header action button with centered vector icon support.
 */
export function NavigationButton({
  icon,
  iconName,
  glyph,
  label,
  accessibilityLabel,
  onPress,
  variant = 'soft',
  disabled = false,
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
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          borderRadius: theme.radius.pill,
          paddingHorizontal: label ? theme.spacing.md : 0,
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      {icon ??
        (iconName ? (
          <Ionicons name={iconName} size={20} color={contentColor} />
        ) : glyph ? (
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
