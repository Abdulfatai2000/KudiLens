import React from 'react';
import { StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { SummaryCard } from '@/components/common/SummaryCard';
import { useTheme } from '@/hooks/useTheme';
import { formatNaira } from '@/utils/currency';

export interface SpendingInsightCardProps {
  label: string;
  valueText?: string;
  amountKobo?: number;
  detail?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Analytics stat card for metrics like Highest Day and Daily Average.
 */
export function SpendingInsightCard({
  label,
  valueText,
  amountKobo,
  detail,
  style,
}: SpendingInsightCardProps) {
  const { theme } = useTheme();
  const formattedAmount = typeof amountKobo === 'number' ? formatNaira(amountKobo) : undefined;

  return (
    <SummaryCard label={label} subtitle={detail} style={[styles.card, style]}>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.3}
        style={[
          theme.typography.sectionTitle,
          styles.value,
          { color: theme.colors.text },
        ]}
      >
        {valueText ?? formattedAmount ?? '₦0'}
      </Text>
    </SummaryCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  value: {
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
});
