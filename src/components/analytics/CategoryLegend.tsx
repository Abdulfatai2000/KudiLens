import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { formatNaira } from '@/utils/currency';
import { formatPercentage } from '@/utils/formatters';
import type { SpendingChartSlice } from './SpendingChart';

export interface CategoryLegendProps {
  slices: SpendingChartSlice[];
  showAmounts?: boolean;
  showPercentages?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Accessible text legend pairing category color, name, percentage, and Naira amount.
 */
export function CategoryLegend({
  slices,
  showAmounts = true,
  showPercentages = true,
  compact = false,
  style,
}: CategoryLegendProps) {
  const { theme } = useTheme();
  const totalKobo = slices.reduce((sum, item) => sum + Math.max(0, item.amountKobo), 0);

  return (
    <View style={[styles.list, { gap: compact ? 8 : 10 }, style]}>
      {slices.map((slice) => {
        const pct =
          totalKobo > 0 ? Math.round((Math.max(0, slice.amountKobo) / totalKobo) * 100) : 0;

        return (
          <View key={slice.id} style={styles.row}>
            <View style={styles.left}>
              <View style={[styles.dot, { backgroundColor: slice.color }]} />
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
                style={[theme.typography.caption, { color: theme.colors.text }]}
              >
                {slice.label}
              </Text>
            </View>

            <View style={styles.right}>
              {showPercentages ? (
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[
                    theme.typography.caption,
                    styles.tabular,
                    { color: theme.colors.textMuted },
                  ]}
                >
                  {formatPercentage(pct)}
                </Text>
              ) : null}
              {showAmounts ? (
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[
                    theme.typography.caption,
                    styles.tabular,
                    styles.bold,
                    { color: theme.colors.text },
                  ]}
                >
                  {formatNaira(slice.amountKobo)}
                </Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  bold: {
    fontWeight: '700',
  },
});
