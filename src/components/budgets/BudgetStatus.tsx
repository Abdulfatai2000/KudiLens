import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { calculateOverAmountKobo, getBudgetStatusLevel } from '@/utils/calculations';
import { formatNaira } from '@/utils/currency';
import type { AppIconName } from '@/utils/formatters';

export interface BudgetStatusProps {
  spentKobo: number;
  limitKobo: number;
  showNormalState?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Non-color-only budget status badge ("On track", "Near limit", "Over by ₦X").
 */
export function BudgetStatus({
  spentKobo,
  limitKobo,
  showNormalState = true,
  style,
}: BudgetStatusProps) {
  const { theme } = useTheme();
  const level = getBudgetStatusLevel(spentKobo, limitKobo);

  if (level === 'normal' && !showNormalState) {
    return null;
  }

  const overKobo = calculateOverAmountKobo(spentKobo, limitKobo);

  const configMap: Record<
    'normal' | 'warning' | 'exceeded',
    { icon: AppIconName; label: string; bg: string; text: string }
  > = {
    normal: {
      icon: 'checkmark-circle',
      label: 'On track',
      bg: theme.colors.successBg,
      text: theme.colors.success,
    },
    warning: {
      icon: 'warning-outline',
      label: '90%+ of limit used',
      bg: theme.colors.warningBg,
      text: theme.colors.text,
    },
    exceeded: {
      icon: 'alert-circle',
      label: overKobo > 0 ? `Over by ${formatNaira(overKobo)}` : 'Limit reached',
      bg: theme.colors.dangerBg,
      text: theme.colors.dangerText,
    },
  };
  const config = configMap[level];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.bg,
          borderRadius: theme.radius.pill,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: 4,
        },
        style,
      ]}
    >
      <Ionicons name={config.icon} size={14} color={config.text} />
      <Text
        maxFontSizeMultiplier={1.3}
        style={[theme.typography.caption, styles.label, { color: config.text }]}
      >
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
  },
  label: {
    fontWeight: '700',
  },
});
