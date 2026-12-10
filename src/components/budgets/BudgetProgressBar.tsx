import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { clampPercentage, getBudgetStatusLevel } from '@/utils/calculations';

export interface BudgetProgressBarProps {
  spentKobo: number;
  limitKobo: number;
  percentage?: number;
  accentColor?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * 8px progress bar (radius 4). Turns danger color at >= 90% per BR-02 / FR-BU-04.
 */
export function BudgetProgressBar({
  spentKobo,
  limitKobo,
  percentage,
  accentColor,
  height = 8,
  style,
}: BudgetProgressBarProps) {
  const { theme } = useTheme();
  const computedPct =
    typeof percentage === 'number'
      ? percentage
      : limitKobo > 0
        ? Math.round((spentKobo / limitKobo) * 100)
        : 0;
  const clamped = clampPercentage(computedPct);
  const status = getBudgetStatusLevel(spentKobo, limitKobo);

  const fillColor =
    status === 'warning' || status === 'exceeded'
      ? theme.colors.danger
      : accentColor ?? theme.colors.primary;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: clamped }}
      style={[
        styles.track,
        {
          height,
          borderRadius: theme.radius.progress,
          backgroundColor: theme.colors.soft,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${clamped}%`,
            borderRadius: theme.radius.progress,
            backgroundColor: fillColor,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
