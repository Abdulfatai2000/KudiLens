import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { SummaryCard } from '@/components/common/SummaryCard';
import { useTheme } from '@/hooks/useTheme';
import { CategoryLegend } from './CategoryLegend';
import { SpendingChart, type SpendingChartSlice } from './SpendingChart';

export interface CategoryBreakdownProps {
  title?: string;
  slices: SpendingChartSlice[];
  layout?: 'side-by-side' | 'stacked';
  chartVariant?: 'donut' | 'pie';
  chartSize?: number;
  showSliceLabels?: boolean;
  showAmounts?: boolean;
  emptyMessage?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Breakdown card pairing SpendingChart with CategoryLegend.
 * Supports Home's side-by-side donut and Analytics' stacked pie/donut.
 */
export function CategoryBreakdown({
  title = 'Monthly Categories',
  slices,
  layout = 'side-by-side',
  chartVariant = 'donut',
  chartSize,
  showSliceLabels = false,
  showAmounts = true,
  emptyMessage = 'Add a few expenses to see your breakdown.',
  style,
}: CategoryBreakdownProps) {
  const { theme } = useTheme();
  const totalKobo = slices.reduce((sum, item) => sum + Math.max(0, item.amountKobo), 0);
  const resolvedSize = chartSize ?? (layout === 'side-by-side' ? 128 : 180);

  return (
    <SummaryCard style={style}>
      <Text
        maxFontSizeMultiplier={1.3}
        style={[theme.typography.sectionTitle, { color: theme.colors.text }]}
      >
        {title}
      </Text>

      {totalKobo <= 0 ? (
        <Text
          maxFontSizeMultiplier={1.3}
          style={[
            theme.typography.body,
            { color: theme.colors.textMuted, marginTop: theme.spacing.md },
          ]}
        >
          {emptyMessage}
        </Text>
      ) : layout === 'side-by-side' ? (
        <View style={[styles.sideRow, { marginTop: theme.spacing.lg, gap: theme.spacing.lg }]}>
          <SpendingChart
            slices={slices}
            variant={chartVariant}
            size={resolvedSize}
            showSliceLabels={showSliceLabels}
          />
          <View style={styles.legendFlex}>
            <CategoryLegend
              slices={slices}
              showAmounts={showAmounts}
              compact
            />
          </View>
        </View>
      ) : (
        <View style={[styles.stackedCol, { marginTop: theme.spacing.lg, gap: theme.spacing.lg }]}>
          <SpendingChart
            slices={slices}
            variant={chartVariant}
            size={resolvedSize}
            showSliceLabels={showSliceLabels}
          />
          <CategoryLegend slices={slices} showAmounts={showAmounts} />
        </View>
      )}
    </SummaryCard>
  );
}

const styles = StyleSheet.create({
  sideRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendFlex: {
    flex: 1,
  },
  stackedCol: {
    alignItems: 'center',
  },
});
