import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { AmountText } from '@/components/common/AmountText';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { SummaryCard } from '@/components/common/SummaryCard';
import { useTheme } from '@/hooks/useTheme';
import type { RecurringBill } from '@/types';
import { formatShortDate } from '@/utils/date';
import { formatFrequencyLabel, getCategoryIconName } from '@/utils/formatters';

export interface BillCardProps {
  bill: RecurringBill;
  onPress?: (bill: RecurringBill) => void;
  onMarkPaid?: (bill: RecurringBill) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Detailed recurring bill card with due date, amount, and "Mark Paid" action (FR-CB-05).
 */
export function BillCard({
  bill,
  onPress,
  onMarkPaid,
  style,
}: BillCardProps) {
  const { theme } = useTheme();

  return (
    <SummaryCard onPress={onPress ? () => onPress(bill) : undefined} style={style}>
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconChip,
            { backgroundColor: theme.colors.soft, borderRadius: theme.radius.sm },
          ]}
        >
          <Ionicons
            name={getCategoryIconName(bill.category?.icon ?? 'bolt')}
            size={20}
            color={bill.category?.color ?? theme.colors.text}
          />
        </View>

        <View style={styles.meta}>
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.sectionTitle, { color: theme.colors.text }]}
          >
            {bill.name}
          </Text>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.caption, { color: theme.colors.textMuted }]}
          >
            {formatFrequencyLabel(bill.frequency)} · Due {formatShortDate(bill.nextDueAt)}
          </Text>
        </View>

        <AmountText amountKobo={bill.amountKobo} size="section" />
      </View>

      {onMarkPaid ? (
        <View style={[styles.footer, { marginTop: theme.spacing.md }]}>
          <SecondaryButton
            label="Mark as Paid"
            onPress={() => onMarkPaid(bill)}
          />
        </View>
      ) : null}
    </SummaryCard>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconChip: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  footer: {
    width: '100%',
  },
});
