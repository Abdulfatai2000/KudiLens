import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/hooks/useTheme';

export interface SecondaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'default' | 'danger';
  leftIcon?: React.ReactNode;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Outlined secondary action button (transparent fill, 1px gold or danger border).
 */
export function SecondaryButton({
  label,
  onPress,
  disabled = false,
  variant = 'default',
  leftIcon,
  fullWidth = true,
  style,
  accessibilityLabel,
}: SecondaryButtonProps) {
  const { theme } = useTheme();
  const isDanger = variant === 'danger';
  const borderColor = isDanger ? theme.colors.danger : theme.colors.primary;
  const textColor = isDanger ? theme.colors.dangerText : theme.colors.text;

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
          borderColor,
          borderRadius: theme.radius.md,
          backgroundColor: pressed && !disabled ? theme.colors.soft : 'transparent',
          opacity: disabled ? 0.4 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          paddingHorizontal: theme.spacing.lg,
        },
        style,
      ]}
    >
      <View style={styles.content}>
        {leftIcon}
        <Text maxFontSizeMultiplier={1.3} style={[styles.label, { color: textColor }]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 48,
    minHeight: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
});
