import Ionicons from '@expo/vector-icons/Ionicons';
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
import type { AppIconName } from '@/utils/formatters';

export interface FeedbackMessageProps {
  message: string;
  title?: string;
  variant?: 'info' | 'warning' | 'success' | 'danger';
  icon?: React.ReactNode;
  onDismiss?: () => void;
  style?: StyleProp<ViewStyle>;
}

const VARIANT_ICONS: Record<
  NonNullable<FeedbackMessageProps['variant']>,
  AppIconName
> = {
  info: 'lock-closed-outline',
  warning: 'warning-outline',
  success: 'checkmark-circle',
  danger: 'alert-circle',
};

/**
 * Notice and feedback banner (docs/DESIGN.md Section 6.10).
 * Always pairs color with a centered vector icon.
 */
export function FeedbackMessage({
  message,
  title,
  variant = 'info',
  icon,
  onDismiss,
  style,
}: FeedbackMessageProps) {
  const { theme } = useTheme();

  const paletteMap = {
    info: {
      bg: theme.colors.warningBg,
      border: theme.colors.primary,
      iconColor: theme.isDark ? theme.colors.primary : theme.brand.navy900,
    },
    warning: {
      bg: theme.colors.warningBg,
      border: theme.colors.primary,
      iconColor: theme.isDark ? theme.colors.primary : theme.brand.navy900,
    },
    success: {
      bg: theme.colors.successBg,
      border: theme.colors.success,
      iconColor: theme.colors.success,
    },
    danger: {
      bg: theme.colors.dangerBg,
      border: theme.colors.danger,
      iconColor: theme.colors.dangerText,
    },
  }[variant];

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.container,
        {
          backgroundColor: paletteMap.bg,
          borderColor: paletteMap.border,
          borderRadius: theme.radius.md,
          padding: theme.spacing.md,
        },
        style,
      ]}
    >
      <View style={styles.iconWrap}>
        {icon ?? (
          <Ionicons
            name={VARIANT_ICONS[variant]}
            size={18}
            color={paletteMap.iconColor}
          />
        )}
      </View>

      <View style={styles.textWrap}>
        {title ? (
          <Text
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.caption, styles.title, { color: theme.colors.text }]}
          >
            {title}
          </Text>
        ) : null}
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.caption, { color: theme.colors.text }]}
        >
          {message}
        </Text>
      </View>

      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss message"
          onPress={onDismiss}
          style={styles.dismissButton}
        >
          <Ionicons name="close" size={16} color={theme.colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontWeight: '700',
    marginBottom: 2,
  },
  dismissButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
