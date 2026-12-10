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

export interface FeedbackMessageProps {
  message: string;
  title?: string;
  variant?: 'info' | 'warning' | 'success' | 'danger';
  icon?: React.ReactNode;
  onDismiss?: () => void;
  style?: StyleProp<ViewStyle>;
}

const VARIANT_GLYPHS: Record<NonNullable<FeedbackMessageProps['variant']>, string> = {
  info: '🔒',
  warning: '⚠️',
  success: '✓',
  danger: '!',
};

/**
 * Notice and feedback banner (docs/DESIGN.md Section 6.10).
 * Always pairs color with a leading icon/symbol.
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
      iconColor: theme.colors.text,
    },
    warning: {
      bg: theme.colors.warningBg,
      border: theme.colors.primary,
      iconColor: theme.colors.text,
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
          <Text style={[styles.glyph, { color: paletteMap.iconColor }]}>
            {VARIANT_GLYPHS[variant]}
          </Text>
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
          <Text style={[styles.dismissText, { color: theme.colors.textMuted }]}>✕</Text>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    fontSize: 15,
    fontWeight: '700',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontWeight: '700',
    marginBottom: 2,
  },
  dismissButton: {
    minWidth: 32,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
